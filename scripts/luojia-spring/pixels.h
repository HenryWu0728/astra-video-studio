#pragma once
#import <Foundation/Foundation.h>
#import <Metal/Metal.h>
#import <ImageIO/ImageIO.h>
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
static void submit(id<MTLCommandBuffer> cmd){
  [cmd commit];[cmd waitUntilCompleted];fail(cmd.error);
}
