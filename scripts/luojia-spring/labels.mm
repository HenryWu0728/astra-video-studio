// Draw only the captions outside the two pictures in the optional proof movie.
#import <Foundation/Foundation.h>
#import <CoreText/CoreText.h>
#include <vector>

int main(int argc, const char **argv){
 @autoreleasepool{
  if(argc<3)return 1;
  constexpr int w=1920, h=198;
  std::vector<unsigned char> pixels(w*h*4);
  auto space=CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  auto c=CGBitmapContextCreate(pixels.data(),w,h,8,w*4,space,kCGImageAlphaPremultipliedLast);
  auto fill=[&](int rgb){
    CGContextSetRGBFillColor(c,((rgb>>16)&255)/255.,((rgb>>8)&255)/255.,(rgb&255)/255.,1);
  };
  auto text=[&](int x,int y,NSString *content,NSString *name,int size,int color,bool right=false){
    auto font=CTFontCreateWithName((__bridge CFStringRef)name,size,nil);
    auto attrs=@{(__bridge NSString*)kCTFontAttributeName:(__bridge id)font,
                 (__bridge NSString*)kCTForegroundColorFromContextAttributeName:@YES};
    auto string=[[NSAttributedString alloc]initWithString:content attributes:attrs];
    auto line=CTLineCreateWithAttributedString((__bridge CFAttributedStringRef)string);
    double delta=right?CTLineGetTypographicBounds(line,nil,nil,nil):0;
    fill(color);CGContextSetTextPosition(c,x-delta,h-y);CTLineDraw(line,c);
    CFRelease(line);CFRelease(font);
  };
  NSString *face=@"PingFangSC-Medium",*number=@"Menlo";
  constexpr int pearl=0xfff7e9,accent=0xff9582,muted=0xb1bdc9;
  for(int j=1;j<argc;j+=2){
    int i=(j-1)/2;
    fill(0x121b26);CGContextFillRect(c,CGRectMake(0,0,w,h));
    for(int k=0;k<2;k++){
      int x=k==0?24:968;
      fill(k?accent:muted);
      CGContextFillRect(c,CGRectMake(x,h-57,4,30));
      text(x+19,52,k?@"B":@"A",number,28,k?accent:muted);
      text(x+55,53,k?@"新版":@"初剪",face,30,pearl);
    }
    text(1896,53,@"珞珈起风   /   转场对照",face,25,muted,true);
    text(24,145,[NSString stringWithFormat:@"%02d",i+1],number,32,accent);
    text(73,144,[NSString stringWithFormat:@"/ %02d",(argc-1)/2],number,24,muted);
    fill(0x4a5360);CGContextFillRect(c,CGRectMake(161,h-146,2,27));
    text(190,145,@(argv[j+1]),face,30,pearl);
    text(1896,145,[NSString stringWithFormat:@"转场点    %02d 秒",atoi(argv[j])],face,27,muted,true);
    if(fwrite(pixels.data(),1,pixels.size(),stdout)!=pixels.size())return 1;
  }
  CGContextRelease(c);CGColorSpaceRelease(space);
 }
}
