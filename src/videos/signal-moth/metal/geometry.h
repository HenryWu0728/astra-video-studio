// Primitive builders adapted from the local Northbound mesh utilities.
#pragma once
#include <simd/simd.h>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdint>
using V = simd::float3;
using Q = simd::float4;
constexpr float kPi=M_PI, tau=2*kPi;
constexpr V X={1,0,0},Y={0,1,0},Z={0,0,1};
inline V v(float x,float y,float z){return {x,y,z};}
inline float sat(float a){return std::clamp(a,0.f,1.f);}
inline float ease(float a,float b,float x){float t=sat((x-a)/(b-a));return t*t*(3-2*t);}
inline float mix(float a,float b,float t){return a+(b-a)*t;}
inline float sq(float x){return x*x;}
inline V unit(V a){return a/sqrtf(std::max(simd::dot(a,a),1.e-16f));}
inline V cross3(V a,V b){return simd::cross(a,b);}
inline V polar(float t,V a=X,V b=Y){return a*cosf(t)+b*sinf(t);}
struct Rng {
  uint32_t state;
  float operator()(float a=0,float b=1){state=1664525u*state+1013904223u;return mix(a,b,(state>>8)/16777216.f);}
};
enum Mat { Steel, Paint, Copper, Black, Amber, Cyan, White, Red, Lens, Bulb, Face, Roof, Sign, Pavement, Road, Wing, WingEdge, Shell, Pupil, Gold, Trail };
struct Vertex { Q p,n,action; };
struct Mesh {
  std::vector<Vertex> a;
  Q action={0,0,0,0};
  V origin={},fitted={},factor={1,1,1};
  void link(V a,V b,V size,float group=3){
    origin=a;fitted=b;factor=size;action.w=group;
  }
  void mapped(V p,V n,int mat,float tint,V goal){
    a.push_back({simd_make_float4(p,float(mat)),simd_make_float4(n,tint),simd_make_float4(goal,action.w)});
  }
  void ball(V o,V r,int m,int N=24,float k=1){
    auto point=[&](int i,int j){float t=kPi*(2.f*j/N-.5f);V n=polar(i*tau/N,X,Z)*cosf(t)+Y*sinf(t);vert(o+n*r,unit(n/r),m,k);};
    for(int j=0;j<N/2;j++)for(int i=0;i<N;i++){
      point(i,j);point(i+1,j);point(i,j+1);point(i+1,j);point(i+1,j+1);point(i,j+1);
    }
  }
  void vert(V p,V n,int mat,float tint=1){mapped(p,n,mat,tint,fitted+(p-origin)*factor);}
  void tri(V a,V b,V c,int mat,float tint=1){
    V n=unit(cross3(b-a,c-a));
    vert(a,n,mat,tint);vert(b,n,mat,tint);vert(c,n,mat,tint);
  }
  void quad(V a,V b,V c,V d,int mat,float tint=1){
    tri(a,b,c,mat,tint);tri(c,d,a,mat,tint);
  }
  void smooth(V a,V b,V c,V d,V n,V u,int mat,float tint=1){
    vert(a,n,mat,tint);vert(b,n,mat,tint);vert(c,u,mat,tint);
    vert(c,u,mat,tint);vert(d,u,mat,tint);vert(a,n,mat,tint);
  }
  void block(V o,V x,V y,V z,int mat,float k=1){
    for(float s:{-1.f,1.f}){
      V h=o+x*s;quad(h-y-z,h+y-z,h+y+z,h-y+z,mat,k);
      h=o+y*s;quad(h-x-z,h+x-z,h+x+z,h-x+z,mat,k);
      h=o+z*s;quad(h-x-y,h+x-y,h+x+y,h-x+y,mat,k);
    }
  }
  void box(V p,float w,float h,float d,int m,float k=1){
    block(p,X*(w*.5f),Y*(h*.5f),Z*(d*.5f),m,k);
  }
  void beam(V a,V b,float w,float h,int m,V z=Z,float k=1){
    V d=(b-a)*.5f;V n=unit(cross3(z,d));
    block((a+b)*.5f,d,n*(.5f*w),unit(cross3(d,n))*(.5f*h),m,k);
  }
  void frustum(V a,V b,float r,float s,int m,int N=12,bool round=true,float k=1,bool capped=true,float angle=0){
    V d=unit(b-a),i=unit(cross3(d,fabs(d.y)>.9?Z:Y)),j=cross3(d,i);
    float slope=(r-s)/std::max(.00001f,simd::length(b-a));
    V p=polar(angle,i,j);
    for(int l=1;l<=N;l++){
      V q=polar(angle+tau*l/N,i,j);
      V e=a+p*r,f=b+p*s,g=b+q*s,h=a+q*r;
      if(round)smooth(e,f,g,h,unit(p+d*slope),unit(q+d*slope),m,k);
      else quad(e,f,g,h,m,k);
      if(capped){if(r>0)tri(a,e,h,m,k);if(s>0)tri(b,g,f,m,k);}
      p=q;
    }
  }
  void cyl(V a,V b,float r,int m,int N=12,float k=1){frustum(a,b,r,r,m,N,true,k);}
  void band(V o,V axis,float r,float r2,float depth,int m,int N=36,float k=1){
    V i=unit(cross3(axis,fabs(axis.y)>.9?Z:Y)),j=cross3(axis,i),u=axis*(depth*.5f);
    V p=i;
    for(int l=1;l<=N;l++){
      V q=polar(tau*l/N,i,j);
      smooth(o+p*r-u,o+p*r+u,o+q*r+u,o+q*r-u,p,q,m,k);
      smooth(o+p*r2-u,o+p*r2+u,o+q*r2+u,o+q*r2-u,-p,-q,m,k);
      for(float s:{1.f,-1.f})quad(o+p*r+u*s,o+p*r2+u*s,o+q*r2+u*s,o+q*r+u*s,m,k);
      p=q;
    }
  }
};
