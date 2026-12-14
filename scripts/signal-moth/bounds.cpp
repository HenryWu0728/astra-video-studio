// Measure the wing membrane and antenna envelope in the three wide shots.
#include "camera.h"
#include "wings.h"
#include "flight.h"
#include <cstdio>
int main() {
  std::vector<V> samples;
  for(float side:{-1.f,1.f}) {
    for(int i=0;i<=128;i++) for(int j=0;j<=32;j++)
      for(bool rear:{true,false})samples.push_back(lobe(i/128.f,j/32.f,rear,side));
    samples.push_back(v(side*24,11,-59));
  }
  printf("frame,left,top,right,bottom\n");
  for(int f=448;f<964;f++){
    if(f>=540&&f<630)continue;
    auto c=camera(f,f<540?1:f<780?3:4,1920,1080,0,1,0,0);
    float l=1,r=0,t=1,b=0;
    for(V p:samples){
      V q=fly(p,f)-c.eye.xyz;
      float depth=simd::dot(q,V(c.dir.xyz));
      float x=.5+.28125*simd::dot(q,V(c.right.xyz))/(depth*c.up.w);
      float y=.5-.5*simd::dot(q,V(c.up.xyz))/(depth*c.up.w);
      l=std::min(l,x);r=std::max(r,x);t=std::min(t,y);b=std::max(b,y);
    }
    printf("%d,%.5f,%.5f,%.5f,%.5f\n",f,l,t,r,b);
  }
}
