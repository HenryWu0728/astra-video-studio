// Frame queue and PNG writer adapted from the local Northbound renderer.
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#import <ImageIO/ImageIO.h>
#include "camera.h"
#include "street.h"
#include "wings.h"
#include <chrono>
#include <string>

static void fail(NSError* err){
  if(err){fprintf(stderr,"%s\n",err.localizedDescription.UTF8String);exit(1);}
}
static void save(id<MTLBuffer> b, int w,int h, NSString* file){
  auto space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  auto data=CGDataProviderCreateWithData(nil,b.contents,w*h*4,nil);
  auto im=CGImageCreate(w,h,8,32,w*4,space,kCGImageAlphaNoneSkipLast,data,nil,false,kCGRenderingIntentDefault);
  auto tmp=[file stringByAppendingString:@".part"];
  auto dest=CGImageDestinationCreateWithURL((__bridge CFURLRef)[NSURL fileURLWithPath:tmp],CFSTR("public.png"),1,nil);
  CGImageDestinationAddImage(dest,im,nil);
  if(!CGImageDestinationFinalize(dest)){fprintf(stderr,"PNG export failed\n");exit(1);}
  CFRelease(dest);CGImageRelease(im);CGDataProviderRelease(data);CGColorSpaceRelease(space);
  if(rename(tmp.fileSystemRepresentation,file.fileSystemRepresentation)){perror("rename frame");exit(1);}
}
int main(int argc,const char **argv){
 @autoreleasepool{
  if(argc<8){fprintf(stderr,"signal-moth shader output width samples first last step\n");return 1;}
  auto dev=MTLCreateSystemDefaultDevice();
  if(!dev){fprintf(stderr,"Local Metal device unavailable\n");return 1;}
  auto queue=[dev newCommandQueue];
  NSError *err=nil;
  NSString *source=[NSString stringWithContentsOfFile:@(argv[1]) encoding:NSUTF8StringEncoding error:&err];fail(err);
  auto lib=[dev newLibraryWithSource:source options:nil error:&err];if(!lib)fail(err);
  int width=atoi(argv[3]),height=width*9/16,passes=atoi(argv[4]),start=atoi(argv[5]),end=atoi(argv[6]),stride=atoi(argv[7]);
  NSString* folder=@(argv[2]);
  [[NSFileManager defaultManager] createDirectoryAtPath:folder withIntermediateDirectories:YES attributes:nil error:&err];
  if(!lib || !queue)return 1;
  auto depthDesc=[MTLDepthStencilDescriptor new];
  depthDesc.depthCompareFunction=MTLCompareFunctionLess;
  depthDesc.depthWriteEnabled=YES;auto opaque=[dev newDepthStencilStateWithDescriptor:depthDesc];
  depthDesc.depthWriteEnabled=NO;auto particle=[dev newDepthStencilStateWithDescriptor:depthDesc];
  auto renderPipe=[&](NSString* vs,NSString *fs,bool blend){
    auto d=[MTLRenderPipelineDescriptor new];
    d.vertexFunction=[lib newFunctionWithName:vs];d.fragmentFunction=[lib newFunctionWithName:fs];
    d.depthAttachmentPixelFormat=MTLPixelFormatDepth32Float;
    auto c=d.colorAttachments[0];c.pixelFormat=MTLPixelFormatRGBA16Float;
    if(blend){
      c.blendingEnabled=YES;c.sourceRGBBlendFactor=MTLBlendFactorSourceAlpha;
      c.destinationRGBBlendFactor=MTLBlendFactorOneMinusSourceAlpha;
      c.sourceAlphaBlendFactor=MTLBlendFactorZero;c.destinationAlphaBlendFactor=MTLBlendFactorOne;
    }
    NSError *e=nil;
    auto p=[dev newRenderPipelineStateWithDescriptor:d error:&e];fail(e);return p;
  };
  auto geo=renderPipe(@"surface",@"light",false),flurry=renderPipe(@"airborne",@"particle",true);
  auto compute=[&](NSString* name){
    NSError *e=nil;auto p=[dev newComputePipelineStateWithFunction:[lib newFunctionWithName:name] error:&e];
    fail(e);return p;
  };
  auto atm=compute(@"air"),glow=compute(@"isolate"),grade=compute(@"printFilm");
  auto tex=[&](MTLPixelFormat type,bool rt,bool mips){
    auto d=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:type width:width height:height mipmapped:mips];
    d.storageMode=MTLStorageModePrivate;
    d.usage=MTLTextureUsageShaderRead | (rt?MTLTextureUsageRenderTarget:MTLTextureUsageShaderWrite);
    return [dev newTextureWithDescriptor:d];
  };
  auto depth=tex(MTLPixelFormatDepth32Float,true,false);
  auto col=tex(MTLPixelFormatRGBA16Float,true,false);
  auto mirror=tex(MTLPixelFormatRGBA16Float,true,false);
  auto hdr=tex(MTLPixelFormatRGBA16Float,false,false);
  auto bloom=tex(MTLPixelFormatRGBA16Float,false,true);
  auto group=dispatch_group_create();auto slots=dispatch_semaphore_create(3);
  auto clockStart=std::chrono::steady_clock::now();
  auto elapsed=[&](){return std::chrono::duration<double>(std::chrono::steady_clock::now()-clockStart).count();};
  fprintf(stderr,"%s | %d x %d | %d exposures\n",dev.name.UTF8String,width,height,passes);
  int batch=-1;id<MTLBuffer> points=nil;
  for(int f=start;f<=end;f+=stride)@autoreleasepool {
    auto name=[folder stringByAppendingFormat:@"/%04d.png",f];
    if([[NSFileManager defaultManager] fileExistsAtPath:name])continue;
    int cut=f<120?0:f<540?1:f<630?2:f<780?3:4;
    int region=cut==4?3:cut==0?0:cut==1?1:2;
    if(batch!=region){
      batch=region;Mesh mesh;mesh.a.reserve(1200000);
      if(region==0 || region==3) streetSignal(mesh);
      if(region!=0) metropolis(mesh,region==1);
      { mesh.action.w=1;mesh.ball({},v(1,1,1),Bulb,80); }
      points=[dev newBufferWithBytes:mesh.a.data() length:mesh.a.size()*sizeof(Vertex) options:MTLResourceStorageModeShared];
      if(!points)return 1;
      fprintf(stderr,"%zu triangles\n",mesh.a.size()/3);
    }
    auto out=[dev newBufferWithLength:width*height*4 options:MTLResourceStorageModeShared];
    auto cmd=[queue commandBuffer];
    for(int sample=0;sample<passes;sample++){
      float shutter=cut==1?.39f:.42f;
      float sub=(sample+.5f)/passes-.5f;
      float dx=passes==1?0:fmodf(.5f+sample*.75487766f,1)-.5f;
      float dy=passes==1?0:fmodf(.5f+sample*.56984029f,1)-.5f;
      auto view=camera(f+sub*shutter,cut,width,height,sample,passes,dx,dy);
      [cmd pushDebugGroup:@"Exposure"];
      auto renderScene=[&](bool reflection){
        view.shake.w=reflection?1:0;
        auto d=[MTLRenderPassDescriptor renderPassDescriptor];auto c=d.colorAttachments[0];
        c.texture=reflection?mirror:col;c.loadAction=MTLLoadActionClear;c.storeAction=MTLStoreActionStore;
        c.clearColor=MTLClearColorMake(0,0,0,0);
        d.depthAttachment.texture=depth;d.depthAttachment.loadAction=MTLLoadActionClear;
        d.depthAttachment.clearDepth=1.;d.depthAttachment.storeAction=MTLStoreActionDontCare;
        auto e=[cmd renderCommandEncoderWithDescriptor:d];
        [e setVertexBytes:&view length:sizeof(view) atIndex:0];[e setFragmentBytes:&view length:sizeof(view) atIndex:0];
        [e setFragmentTexture:reflection?hdr:mirror atIndex:0];
        [e setVertexBuffer:points offset:0 atIndex:1];
        [e setDepthStencilState:opaque];[e setRenderPipelineState:geo];
        [e drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:points.length/sizeof(Vertex)];
        if(!reflection){
          [e setDepthStencilState:particle];[e setRenderPipelineState:flurry];
          [e drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:6 instanceCount:8200];
        }
        [e endEncoding];
      };
      if(f>=120&&f<=256)renderScene(true);
      renderScene(false);
      auto run=[&](id<MTLComputePipelineState> pipe){
        auto a=[cmd computeCommandEncoder];
        [a setComputePipelineState:pipe];[a setBytes:&view length:sizeof(view) atIndex:0];
        [a setTexture:col atIndex:0];[a setTexture:hdr atIndex:1];[a setTexture:bloom atIndex:2];
        [a setBuffer:out offset:0 atIndex:1];
        [a dispatchThreads:MTLSizeMake(width,height,1) threadsPerThreadgroup:MTLSizeMake(16,8,1)];[a endEncoding];
      };
      run(atm);
      [cmd popDebugGroup];
      if(sample==passes-1){
        run(glow);
        auto blit=[cmd blitCommandEncoder];[blit generateMipmapsForTexture:bloom];[blit endEncoding];
        run(grade);
      }
    }
    [cmd commit];[cmd waitUntilCompleted];fail(cmd.error);
    dispatch_semaphore_wait(slots,DISPATCH_TIME_FOREVER);
    dispatch_group_async(group,dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^{
      @autoreleasepool{save(out,width,height,name);dispatch_semaphore_signal(slots);}
    });
    if(f%20==0||f==start||f==end)fprintf(stderr,"Frame %d/%d | %.2fs\n",f,end,elapsed());
  }
  dispatch_group_wait(group,DISPATCH_TIME_FOREVER);
 }
}
