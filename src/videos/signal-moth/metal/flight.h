// Shared by the GPU deformation and the offline framing check.
#ifdef __METAL_VERSION__
using V=float3;
constant float tau=TAU;
inline V point(float x,float y,float z){return float3(x,y,z);}
#else
#pragma once
#include "geometry.h"
inline float sm(float a,float b,float f){return ease(a,b,f);}
inline V point(float x,float y,float z){return v(x,y,z);}
inline float sign(float x){return (x>0)-(x<0);}
inline simd::float2 rot(simd::float2 p,float a){
  return {p.x*cosf(a)-p.y*sinf(a),p.x*sinf(a)+p.y*cosf(a)};
}
#endif
inline V fly(V p,float f){
  float span=fabs(p.x);
  float t=sm(394,465,f);
  float end=sm(780,928,f);
  float a=sm(431,487,f);
  float phase=(f-482)*tau/61+sm(637,760,f)*tau*.8+sm(780,975,f)*tau*3.;
  float ang=mix(.61,.125+.47*sin(phase-.012*span-.011*p.z),a);
  ang=mix(ang,.1+.06*sin(phase),sm(528,552,f)*sm(641,616,f));
  ang*=t*sm(2,17,span);
  ang+=sm(924,969,f)*1.15*sm(2,17,span);
  p.xy=rot(p.xy,sign(p.x)*ang);
  p.y+=t*(.044*span*sin(.11*p.z+phase-.012*span)+1.36*cos(phase)+.82*sin(p.z*.1+phase));
  float bank=.105*sin(f*.042)+.29*sin((f-636)*.048)*sm(622,667,f)*(1.-.64*sm(780,802,f));
  p.xy=rot(p.xy,bank*t);
  p.yz=rot(p.yz,(.112*sin(f*.061)+.06)*t);
  if(f>=779.5){
    float u=sm(780,924,f),k=sm(923,978,f);
    p.yz=rot(p.yz,.94+.36*end);
    p.xy=rot(p.xy,-.31+.39*end);
    p*=mix(.050,.009,u)*(1.f-.997f*k);
    p+=point(2.7,-1.15,11)*(1.f-u)+point(.12,-.23,1.77)*u;
    p+=point(1.74*sin(u*tau),1.1*sin(u*tau*1.5),0)*(1.f-u);
    p+=k*point(-.12,.23,-1.44);
  }
  return p;
}
