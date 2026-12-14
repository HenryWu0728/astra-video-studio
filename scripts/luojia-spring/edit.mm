#include "pixels.h"
#include <vector>
#include <cstdlib>

static void loadPlate(NSString* path,id<MTLTexture> tex,std::vector<unsigned char>& pixels){
  auto source=CGImageSourceCreateWithURL((__bridge CFURLRef)[NSURL fileURLWithPath:path],nullptr);
  if(!source){fprintf(stderr,"Missing plate: %s\n",path.fileSystemRepresentation);exit(1);}
  auto frame=CGImageSourceCreateImageAtIndex(source,0,nullptr);
  int w=int(tex.width),h=int(tex.height);
  if(!frame||CGImageGetWidth(frame)!=w||CGImageGetHeight(frame)!=h){
    fprintf(stderr,"Invalid plate: %s\n",path.fileSystemRepresentation);exit(1);
  }
  auto space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  auto ctx=CGBitmapContextCreate(pixels.data(),w,h,8,w*4,space,kCGImageAlphaPremultipliedLast);
  CGContextSetBlendMode(ctx,kCGBlendModeCopy);
  CGContextDrawImage(ctx,CGRectMake(0,0,w,h),frame);
  [tex replaceRegion:MTLRegionMake2D(0,0,w,h) mipmapLevel:0 withBytes:pixels.data() bytesPerRow:w*4];
  CGContextRelease(ctx);CGColorSpaceRelease(space);
  CGImageRelease(frame);CFRelease(source);
}
int main(int argc,const char** argv){
 @autoreleasepool{
  if(argc!=6){fprintf(stderr,"edit shader rawFolder outputFolder width editList\n");return 1;}
  auto dev=MTLCreateSystemDefaultDevice();
  if(!dev){fprintf(stderr,"Local Metal device unavailable\n");return 1;}
  auto queue=[dev newCommandQueue];NSError* err=nil;
  auto source=[NSString stringWithContentsOfFile:@(argv[1]) encoding:NSUTF8StringEncoding error:&err];fail(err);
  auto lib=[dev newLibraryWithSource:source options:nil error:&err];if(!lib)fail(err);
  auto kernel=[dev newComputePipelineStateWithFunction:[lib newFunctionWithName:@"composite"] error:&err];fail(err);
  int w=atoi(argv[4]),h=w*9/16;
  auto desc=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:MTLPixelFormatRGBA8Unorm width:w height:h mipmapped:NO];
  auto a=[dev newTextureWithDescriptor:desc],b=[dev newTextureWithDescriptor:desc];
  auto out=[dev newBufferWithLength:w*h*4 options:MTLResourceStorageModeShared];
  std::vector<unsigned char> tmp(w*h*4);
  NSString* raw=@(argv[2]);NSString* dest=@(argv[3]);
  FILE* list=fopen(argv[5],"r");
  if(!list)return 1;
  int f,left,right,type,first,last;
  while(fscanf(list,"%d %d %d %d %d %d",&f,&left,&right,&type,&first,&last)==6)@autoreleasepool{
    auto name=[dest stringByAppendingFormat:@"/%04d.png",f];
    if([[NSFileManager defaultManager] fileExistsAtPath:name])continue;
    loadPlate([raw stringByAppendingFormat:@"/%04d.png",left],a,tmp);
    loadPlate([raw stringByAppendingFormat:@"/%04d.png",right],b,tmp);
    float params[]={float(f-first)/(last-first),float(type),float(f),float(last-first+1)};
    auto cmd=[queue commandBuffer];
    auto pass=[cmd computeCommandEncoder];[pass setComputePipelineState:kernel];
    [pass setTexture:a atIndex:0];[pass setTexture:b atIndex:1];
    [pass setBytes:params length:sizeof(params) atIndex:0];
    [pass setBuffer:out offset:0 atIndex:1];
    [pass dispatchThreads:MTLSizeMake(w,h,1) threadsPerThreadgroup:MTLSizeMake(16,8,1)];
    [pass endEncoding];submit(cmd);save(out,w,h,name);
    if(f%20==0)fprintf(stderr,"Transition %d at frame %d\n",type,f);
  }
  fclose(list);
 }
}
