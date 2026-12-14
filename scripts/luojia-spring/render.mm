#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#import <ImageIO/ImageIO.h>
#include "campus.h"
#include "atlas.h"
#include <chrono>
#include <string>

#include "pixels.h"
static float fract(float x){return x-floorf(x);}
int main(int argc,const char **argv){
 @autoreleasepool{
  if(argc<8){fprintf(stderr,"luojia shader output width samples first last stride [frames...]\n");return 1;}
  auto dev=MTLCreateSystemDefaultDevice();
  if(!dev){fprintf(stderr,"Local Metal device unavailable\n");return 1;}
  auto queue=[dev newCommandQueue];NSError *err=nil;
  NSString *source=[NSString stringWithContentsOfFile:@(argv[1]) encoding:NSUTF8StringEncoding error:&err];fail(err);
  auto lib=[dev newLibraryWithSource:source options:nil error:&err];if(!lib)fail(err);
  int width=atoi(argv[3]),height=width*9/16,passes=atoi(argv[4]),start=atoi(argv[5]),end=atoi(argv[6]),stride=atoi(argv[7]);
  NSString* folder=@(argv[2]);
  [[NSFileManager defaultManager] createDirectoryAtPath:folder withIntermediateDirectories:YES attributes:nil error:&err];fail(err);
  if(!lib || !queue)return 1;
  auto depthDesc=[MTLDepthStencilDescriptor new];
  depthDesc.depthCompareFunction=MTLCompareFunctionLess;
  depthDesc.depthWriteEnabled=YES;auto opaque=[dev newDepthStencilStateWithDescriptor:depthDesc];
  auto renderPipe=[&](NSString* vs,NSString *fs,bool color=true){
    auto d=[MTLRenderPipelineDescriptor new];
    d.vertexFunction=[lib newFunctionWithName:vs];d.fragmentFunction=[lib newFunctionWithName:fs];
    d.depthAttachmentPixelFormat=MTLPixelFormatDepth32Float;
    if(color)d.colorAttachments[0].pixelFormat=MTLPixelFormatRGBA16Float;
    NSError *e=nil;
    auto p=[dev newRenderPipelineStateWithDescriptor:d error:&e];fail(e);return p;
  };
  auto geo=renderPipe(@"surface",@"light"),petals=renderPipe(@"airborne",@"pollen");
  auto depthPipe=renderPipe(@"caster",@"silhouette",false),lake=renderPipe(@"mirrored",@"reflection");
  auto compute=[&](NSString* name){
    NSError *e=nil;auto p=[dev newComputePipelineStateWithFunction:[lib newFunctionWithName:name] error:&e];fail(e);return p;
  };
  auto atm=compute(@"air"),glow=compute(@"isolate"),grade=compute(@"printFilm"),panorama=compute(@"makeSky");
  auto tex=[&](MTLPixelFormat type,bool rt,bool mips,int w=0,int h=0){
    auto d=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:type width:w?w:width height:h?h:height mipmapped:mips];
    d.storageMode=MTLStorageModePrivate;
    d.usage=MTLTextureUsageShaderRead | (rt?MTLTextureUsageRenderTarget:MTLTextureUsageShaderWrite);
    return [dev newTextureWithDescriptor:d];
  };
  auto depth=tex(MTLPixelFormatDepth32Float,true,false);
  auto col=tex(MTLPixelFormatRGBA16Float,true,false),reflection=tex(MTLPixelFormatRGBA16Float,true,false);
  auto hdr=tex(MTLPixelFormatRGBA32Float,false,false);
  auto bloom=tex(MTLPixelFormatRGBA16Float,false,true);
  int resolution=width>=1600?8192:5120;
  auto shadows=tex(MTLPixelFormatDepth32Float,true,false,resolution,resolution);
  int skySize=width>=1600?7200:4096;
  auto sky=tex(MTLPixelFormatRGBA16Float,false,false,skySize,skySize/4);
  auto icons=atlas(dev,queue);
  auto group=dispatch_group_create();auto slots=dispatch_semaphore_create(3);
  auto clockStart=std::chrono::steady_clock::now();
  auto elapsed=[&](){return std::chrono::duration<double>(std::chrono::steady_clock::now()-clockStart).count();};
  fprintf(stderr,"%s | %d x %d | %d exposures\n",dev.name.UTF8String,width,height,passes);
  int batch=-1;id<MTLBuffer> points=nil;
  std::vector<int> frames;
  if(argc>8)for(int j=8;j<argc;j++)frames.push_back(atoi(argv[j]));
  else for(int f=start;f<=end;f+=stride)frames.push_back(f);
  // Extra frames carry an explicit shot number so the two cameras move simultaneously.
  auto cameraIndex=[](int code){return code<10000?sceneFor(code):code/10000-1;};
  std::stable_sort(frames.begin(),frames.end(),[&](int a,int b){
    int i=cameraIndex(a),j=cameraIndex(b);
    return i==j?a%10000<b%10000:i<j;
  });
  for(int code:frames)@autoreleasepool {
    auto name=[folder stringByAppendingFormat:@"/%04d.png",code];
    if([[NSFileManager defaultManager] fileExistsAtPath:name])continue;
    int cut=cameraIndex(code);
    int f=code%10000;
    const int samples=cut==2?passes*2:passes;
    auto raster=[&](id<MTLCommandBuffer> cmd,const View& view,int mode){
      auto d=[MTLRenderPassDescriptor renderPassDescriptor];
      if(mode!=0){
        auto c=d.colorAttachments[0];c.texture=mode==1?reflection:col;
        c.loadAction=MTLLoadActionClear;c.storeAction=MTLStoreActionStore;
        c.clearColor=MTLClearColorMake(0,0,0,0);
      }
      d.depthAttachment.texture=mode==0?shadows:depth;d.depthAttachment.loadAction=MTLLoadActionClear;
      d.depthAttachment.clearDepth=1.;d.depthAttachment.storeAction=mode==0?MTLStoreActionStore:MTLStoreActionDontCare;
      auto e=[cmd renderCommandEncoderWithDescriptor:d];
      [e setVertexBytes:&view length:sizeof(view) atIndex:0];[e setFragmentBytes:&view length:sizeof(view) atIndex:0];
      [e setVertexBuffer:points offset:0 atIndex:1];[e setFragmentTexture:icons atIndex:0];
      if(mode!=0)[e setFragmentTexture:shadows atIndex:1];
      if(mode==2){[e setFragmentTexture:sky atIndex:2];[e setFragmentTexture:reflection atIndex:3];}
      [e setDepthStencilState:opaque];[e setRenderPipelineState:mode==0?depthPipe:mode==1?lake:geo];
      [e drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:points.length/sizeof(Vertex)];
      if(mode==2){
        [e setRenderPipelineState:petals];
        int count[]={7150,6500,680,5100,1620,4600,19100,19100,735,662,23423};
        [e drawPrimitives:MTLPrimitiveTypeTriangle vertexStart:0 vertexCount:36 instanceCount:count[cut]];
      }
      [e endEncoding];
    };
    if(batch!=cut){
      batch=cut;
      Mesh mesh;mesh.a.reserve(1700000);
      build(mesh,cut);
      points=[dev newBufferWithBytes:mesh.a.data() length:mesh.a.size()*sizeof(Vertex) options:MTLResourceStorageModeShared];
      if(!points)return 1;
      fprintf(stderr,"Scene %d | %zu triangles\n",cut,mesh.a.size()/3);
      auto cmd=[queue commandBuffer];
      auto firstView=camera(cuts[cut],cut,width,height,0,1,0,0);
      raster(cmd,firstView,0);
      auto a=[cmd computeCommandEncoder];[a setComputePipelineState:panorama];
      [a setBytes:&firstView length:sizeof(firstView) atIndex:0];[a setTexture:sky atIndex:0];
      [a dispatchThreads:MTLSizeMake(sky.width,sky.height,1) threadsPerThreadgroup:MTLSizeMake(16,8,1)];
      [a endEncoding];submit(cmd);
    }
    auto out=[dev newBufferWithLength:width*height*4 options:MTLResourceStorageModeShared];
    auto cmd=[queue commandBuffer];
    for(int sample=0;sample<samples;sample++){
      float shutter=cut==5||cut==1?.4f:.48f;
      int order=(sample%2==0?sample/2:samples-1-sample/2);
      float sub=(order+.5f)/samples-.5f;
      float dx=passes==1?0:fract(.5f+sample*.75487766f)-.5f;
      float dy=passes==1?0:fract(.5f+sample*.56984029f)-.5f;
      auto view=camera(f+sub*shutter,cut,width,height,sample,samples,dx,dy);
      if(view.air.y>0)raster(cmd,view,1);
      raster(cmd,view,2);
      auto run=[&](id<MTLComputePipelineState> pipe){
        auto a=[cmd computeCommandEncoder];
        [a setComputePipelineState:pipe];[a setBytes:&view length:sizeof(view) atIndex:0];
        [a setTexture:col atIndex:0];[a setTexture:hdr atIndex:1];[a setTexture:bloom atIndex:2];
        [a setTexture:sky atIndex:3];[a setTexture:shadows atIndex:4];[a setBuffer:out offset:0 atIndex:1];
        [a dispatchThreads:MTLSizeMake(width,height,1) threadsPerThreadgroup:MTLSizeMake(16,8,1)];[a endEncoding];
      };
      run(atm);
      if(sample==samples-1){
        run(glow);
        auto blit=[cmd blitCommandEncoder];[blit generateMipmapsForTexture:bloom];[blit endEncoding];
        run(grade);
      }
      if((sample+1)%12==0&&sample+1<samples){submit(cmd);cmd=[queue commandBuffer];}
    }
    submit(cmd);
    dispatch_semaphore_wait(slots,DISPATCH_TIME_FOREVER);
    dispatch_group_async(group,dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^{
      @autoreleasepool{save(out,width,height,name);dispatch_semaphore_signal(slots);}
    });
    if(f%10==0||f==start||f==end||frames.size()<30)fprintf(stderr,"Frame %d | %.2fs\n",f,elapsed());
  }
  dispatch_group_wait(group,DISPATCH_TIME_FOREVER);
 }
}
