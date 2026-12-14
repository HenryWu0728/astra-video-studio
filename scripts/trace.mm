// Local macOS renderer. Each invocation can compute any inclusive frame interval.
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#import <ImageIO/ImageIO.h>
#ifdef PRODUCT_RENDER
#include "product.h"
#else
#include "sculpture.h"
#endif
#include <chrono>

static void check(NSError *e) {
  if(e) {fprintf(stderr,"%s\n",e.localizedDescription.UTF8String);exit(1);}
}
static void save(id<MTLBuffer> rgba,int w,int h,NSString *file) {
  CGColorSpaceRef space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  CGDataProviderRef provider=CGDataProviderCreateWithData(nil,rgba.contents,w*h*4,nil);
  CGImageRef image=CGImageCreate(w,h,8,32,w*4,space,kCGImageAlphaNoneSkipLast,provider,nil,false,kCGRenderingIntentDefault);
  NSString *temporary=[file stringByAppendingString:@".part"];
  CGImageDestinationRef out=CGImageDestinationCreateWithURL((__bridge CFURLRef)[NSURL fileURLWithPath:temporary],CFSTR("public.png"),1,nil);
  CGImageDestinationAddImage(out,image,nil);
  if(!CGImageDestinationFinalize(out)){fprintf(stderr,"Failed to save image\n");exit(1);}
  CFRelease(out); CGImageRelease(image); CGDataProviderRelease(provider); CGColorSpaceRelease(space);
  if(rename(temporary.fileSystemRepresentation,file.fileSystemRepresentation)!=0){perror("rename frame");exit(1);}
}

int main(int argc,const char **argv) {
  @autoreleasepool {
    if(argc<8) {fprintf(stderr,"usage: trace shader outDir width samples first last stride\n");return 1;}
    id<MTLDevice> gpu=MTLCreateSystemDefaultDevice();
    if(!gpu.supportsRaytracing){fprintf(stderr,"Requires a Mac with Metal ray tracing. Run locally outside sandbox.\n");return 1;}
    id<MTLCommandQueue> queue=[gpu newCommandQueue];
    NSError *err=nil;
    NSString *src=[NSString stringWithContentsOfFile:@(argv[1]) encoding:NSUTF8StringEncoding error:&err];
    check(err);
    id<MTLLibrary> library=[gpu newLibraryWithSource:src options:nil error:&err]; check(err);
    auto pipeline=[&](NSString *name){
      NSError *error=nil;
      id<MTLComputePipelineState> pipe=[gpu newComputePipelineStateWithFunction:[library newFunctionWithName:name] error:&error];
      check(error);return pipe;
    };
    auto trace=pipeline(@"trace"),finish=pipeline(@"finish");
    NSString *outDir=@(argv[2]);
    [[NSFileManager defaultManager] createDirectoryAtPath:outDir withIntermediateDirectories:YES attributes:nil error:&err];
    check(err);
    int w=atoi(argv[3]),h=w*9/16,samples=atoi(argv[4]),start=atoi(argv[5]),last=atoi(argv[6]),stride=atoi(argv[7]);
    auto t0=chrono::steady_clock::now();
    auto buffer=[&](NSUInteger n){return [gpu newBufferWithLength:n options:MTLResourceStorageModeShared];};
    auto texDesc=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:MTLPixelFormatRGBA16Float width:w height:h mipmapped:NO];
    texDesc.usage=MTLTextureUsageShaderRead|MTLTextureUsageShaderWrite;
    texDesc.storageMode=MTLStorageModePrivate;
    auto tex=[gpu newTextureWithDescriptor:texDesc];
    auto workers=dispatch_group_create();
    auto slots=dispatch_semaphore_create(3);
    Mesh mesh;
    fprintf(stderr,"%s | %d x %d | %d spp\n",gpu.name.UTF8String,w,h,samples);
    for(int f=start;f<=last;f+=stride) @autoreleasepool {
      auto filename=[outDir stringByAppendingFormat:@"/%04d.png",f];
      if([[NSFileManager defaultManager] fileExistsAtPath:filename])continue;
      auto pixels=buffer(w*h*4);
      // Short, interval-centred exposures for the fast macro move. Rebuild the
      // actual geometry at every subframe, before mixing in linear light.
      #ifdef PRODUCT_RENDER
      int passes=exposures(f,w);
      #else
      int passes=f<375 ? (w>=1920?6:4) : 1;
      #endif
      for(int pass=0;pass<passes;pass++) @autoreleasepool {
      #ifdef PRODUCT_RENDER
      float shutter=.32f;
      #else
      float shutter=.28f*(1.f-ramp(336,375,f));
      #endif
      float s=(f+shutter*((pass+.5f)/passes-.5f))/30.f;
      mesh.points.clear();mesh.attrs.clear();mesh.indices.clear();
      #ifdef PRODUCT_RENDER
      product(mesh,s);
      #else
      for(int j=0;j<7;j++)ribbon(mesh,s,j);
      #endif
      Scene view=camera(s,w,h,samples/passes);
      view.image.w=float(pass);
      auto upload=[&](const auto &arr){return [gpu newBufferWithBytes:arr.data() length:arr.size()*sizeof(arr[0]) options:MTLResourceStorageModeShared];};
      auto pos=upload(mesh.points),attr=upload(mesh.attrs),indices=upload(mesh.indices);
      auto geo=[MTLAccelerationStructureTriangleGeometryDescriptor descriptor];
      geo.vertexBuffer=pos;geo.vertexStride=sizeof(V);geo.vertexFormat=MTLAttributeFormatFloat3;
      geo.indexBuffer=indices;geo.indexType=MTLIndexTypeUInt32;geo.triangleCount=mesh.indices.size()/3;geo.opaque=YES;
      auto desc=[MTLPrimitiveAccelerationStructureDescriptor descriptor];desc.geometryDescriptors=@[geo];
      auto sizes=[gpu accelerationStructureSizesWithDescriptor:desc];
      auto accel=[gpu newAccelerationStructureWithSize:sizes.accelerationStructureSize];
      auto scratch=[gpu newBufferWithLength:sizes.buildScratchBufferSize options:MTLResourceStorageModePrivate];
      id<MTLCommandBuffer> cmd=[queue commandBuffer];
      auto build=[cmd accelerationStructureCommandEncoder];
      [build buildAccelerationStructure:accel descriptor:desc scratchBuffer:scratch scratchBufferOffset:0];
      [build endEncoding];
      auto dispatch=[&](id<MTLComputePipelineState> p,bool isFinal){
        auto enc=[cmd computeCommandEncoder];
        [enc setComputePipelineState:p];
        [enc setBytes:&view length:sizeof(view) atIndex:0]; [enc setTexture:tex atIndex:0];
        if(!isFinal){
          [enc setAccelerationStructure:accel atBufferIndex:1];
          [enc setBuffer:attr offset:0 atIndex:2];[enc setBuffer:indices offset:0 atIndex:3];
        }else{[enc setBuffer:pixels offset:0 atIndex:1];}
        [enc dispatchThreads:MTLSizeMake(w,h,1) threadsPerThreadgroup:MTLSizeMake(16,8,1)];
        [enc endEncoding];
      };
      dispatch(trace,false);if(pass==passes-1) dispatch(finish,true);
      [cmd commit];[cmd waitUntilCompleted];check(cmd.error);
      }
      dispatch_semaphore_wait(slots,DISPATCH_TIME_FOREVER);
      dispatch_group_async(workers,dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^{
        @autoreleasepool {save(pixels,w,h,filename);dispatch_semaphore_signal(slots);}
      });
      if(f==start||f%15==0||f==last) fprintf(stderr,"Frame %d/%d | %.2fs\n",f,last,chrono::duration<double>(chrono::steady_clock::now()-t0).count());
    }
    dispatch_group_wait(workers,DISPATCH_TIME_FOREVER);
  }
}
