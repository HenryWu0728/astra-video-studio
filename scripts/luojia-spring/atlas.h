#pragma once
#import <CoreText/CoreText.h>
#include "mesh.h"

// A set of small, physically scattered blossom sprays, twig silhouettes and inscription masks.
inline id<MTLTexture> atlas(id<MTLDevice> gpu,id<MTLCommandQueue> queue){
  constexpr int cell=512,w=cell*4,h=cell*4;
  std::vector<unsigned char> buffer(w*h*4);
  auto space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  auto c=CGBitmapContextCreate(buffer.data(),w,h,8,w*4,space,kCGImageAlphaPremultipliedLast);
  auto color=[&](V p){CGContextSetRGBFillColor(c,p.x,p.y,p.z,1);};
  auto stroke=[&](V p,float lw){CGContextSetRGBStrokeColor(c,p.x,p.y,p.z,1);CGContextSetLineWidth(c,lw);};
  auto dot=[&](float x,float y,float r){CGContextFillEllipseInRect(c,CGRectMake(x-r,y-r,r*2,r*2));};
  auto font=CTFontCreateWithName(CFSTR("Kaiti TC"),460,nullptr);
  auto ps=CTFontCopyPostScriptName(font);
  fprintf(stderr,"Inscription %s\n",[(__bridge NSString*)ps UTF8String]);
  CFRelease(ps);
  NSString *text=@"學大漢武立國圖書館";
  Rng g{202612};
  for(int i=0;i<15;i++){
    CGContextSaveGState(c);
    CGContextTranslateCTM(c,cell*(.5+i%4),h-cell*(.5+i/4));
    CGContextClipToRect(c,CGRectMake(-255,-255,510,510));
    if(i>=6){
      UniChar ch=[text characterAtIndex:i-6];CGGlyph glyph;
      if(!CTFontGetGlyphsForCharacters(font,&ch,&glyph,1)){
        fprintf(stderr,"Missing inscription glyph: %d\n",int(ch));exit(1);
      }
      auto path=CTFontCreatePathForGlyph(font,glyph,nil);
      auto rect=CGPathGetBoundingBox(path);
      CGContextTranslateCTM(c,-CGRectGetMidX(rect),-CGRectGetMidY(rect));
      color(v(1,1,1));CGContextAddPath(c,path);CGContextFillPath(c);
      CGPathRelease(path);
    }else if(i<4){
      int branches=12;
      for(int j=0;j<branches;j++){
        float angle=j*2.399f+g(-.31,.31);
        V dir=polar(angle),axis=polar(angle+kPi*.5f);
        float r=g(95,194);
        V a=dir*r;
        stroke(v(.32,.17,.14),g(2,4));
        CGContextMoveToPoint(c,0,0);CGContextAddQuadCurveToPoint(c,a.x*.6f,a.y*.24f,a.x,a.y);CGContextStrokePath(c);
        for(int b=0;b<7;b++){
          V o=dir*(g(.22f,1.09f)*r)+axis*g(-38,38);
          float z=g(11,38)*(i==3?.69f:1);
          CGContextSaveGState(c);CGContextTranslateCTM(c,o.x,o.y);
          CGContextRotateCTM(c,g(-3.14,3.14));
          CGContextScaleCTM(c,z,z*g(.56,1.05));
          float l=g(.65,1),tone=g(.25,1);
          for(int k=0;k<5;k++){
            CGContextRotateCTM(c,tau*.2f);
            V fill=v(1,.6f+tone*.4f,.77f+.23f*tone)*l*g(.91,1.064);
            color(fill);
            CGContextMoveToPoint(c,0,0);
            CGContextAddCurveToPoint(c,-.76,.81,-.31,1.25,-.018,1.04);
            CGContextAddCurveToPoint(c,.15,1.27,.85,.93,0,0);
            CGContextFillPath(c);
            color(v(.92,.24,.43)*l);
            CGContextMoveToPoint(c,-.05,0);CGContextAddLineToPoint(c,-.063,.56);
            CGContextAddLineToPoint(c,.06,0);CGContextFillPath(c);
          }
          color(v(.83,.19,.32));dot(0,0,.256);
          for(int k=0;k<9;k++){
            V end=polar(k*2.4f)*g(.13f,.44f);
            stroke(v(1,.68,.58),.02f);CGContextMoveToPoint(c,0,0);
            CGContextAddLineToPoint(c,end.x,end.y);CGContextStrokePath(c);
            color(v(1,.84,.4));dot(end.x,end.y,.059);
          }
          CGContextRestoreGState(c);
        }
      }
    }else{
      for(int j=0;j<19;j++){
        float angle=j*2.4f+g(-.21,.21);
        float r=g(98,197);
        CGContextSaveGState(c);CGContextRotateCTM(c,angle);
        stroke(v(.35,.29,.23),g(1,4));
        CGContextMoveToPoint(c,0,0);CGContextAddLineToPoint(c,0,r);CGContextStrokePath(c);
        for(int z=0;z<14;z++){
          CGContextSaveGState(c);CGContextTranslateCTM(c,0,g(0,r));
          CGContextRotateCTM(c,g(.37,1.57)*(z%2?-1:1));
          float size=g(30.f,78.f);
          CGContextScaleCTM(c,size*(i==4?.97f:.56f),size);
          V fill=v(g(.5,1.12),1,g(.53,.99))*g(.43,1);
          color(fill);CGContextMoveToPoint(c,0,0);
          CGContextAddCurveToPoint(c,-.44,.3,-.27,.75,0,1);
          CGContextAddCurveToPoint(c,.24,.53,.49,.39,0,0);CGContextFillPath(c);
          color(fill*.69f);CGContextMoveToPoint(c,0,0);CGContextAddLineToPoint(c,0,1);
          CGContextAddCurveToPoint(c,.24,.53,.49,.39,0,0);CGContextFillPath(c);
          CGContextRestoreGState(c);
        }
        CGContextRestoreGState(c);
      }
    }
    CGContextRestoreGState(c);
  }
  CFRelease(font);
  CGContextRelease(c);CGColorSpaceRelease(space);
  auto d=[MTLTextureDescriptor texture2DDescriptorWithPixelFormat:MTLPixelFormatRGBA8Unorm width:w height:h mipmapped:YES];
  d.usage=MTLTextureUsageShaderRead;
  auto tex=[gpu newTextureWithDescriptor:d];
  [tex replaceRegion:MTLRegionMake2D(0,0,w,h) mipmapLevel:0 withBytes:buffer.data() bytesPerRow:w*4];
  auto cmd=[queue commandBuffer];auto b=[cmd blitCommandEncoder];[b generateMipmapsForTexture:tex];[b endEncoding];[cmd commit];[cmd waitUntilCompleted];
  return tex;
}
