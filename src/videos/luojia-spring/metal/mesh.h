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
#include "materials.h"
inline Q q(V p,float w=0){return simd_make_float4(p,w);}
inline V lerp(V a,V b,float f){return a+(b-a)*f;}
inline V rotate(V p,float a){return v(p.x*cosf(a)+p.z*sinf(a),p.y,p.z*cosf(a)-p.x*sinf(a));}
inline float len(V p){return simd::length(p);}
constexpr V O={0,0,0};
struct Vertex { Q p,n,action; };
struct Mesh {
  std::vector<Vertex> a;
  Q action={0,0,0,0};
  V offset=O;
  float yaw=0;
  void place(V p=O,float angle=0){offset=p;yaw=angle;}
  void patch(V a,V b,V c,V d,int m,float k=1,int id=0){
    V n=unit(cross3(b-a,c-a));
    Q old=action;
    auto uv=[&](V p,float s,float t){ action={s,t,float(id),0};vert(p,n,m,k); };
    uv(a,0,1);uv(b,1,1);uv(c,1,0);uv(c,1,0);uv(d,0,0);uv(a,0,1);
    action=old;
  }
  void oval(V o,V size,int m,int N=16,int M=9,float k=1){
    auto point=[&](int i,int j){float t=kPi*(float(j)/M-.5f);return Y*sinf(t)+polar(tau*i/N,X,Z)*cosf(t);};
    for(int i=0;i<N;i++)for(int j=0;j<M;j++){
      V a=point(i,j),b=point(i,j+1),c=point(i+1,j+1),d=point(i+1,j);
      for(V l:{a,b,c,c,d,a})vert(o+l*size,unit(l/size),m,k);
    }
  }

  void vert(V p,V n,int mat,float tint=1){if(yaw!=0){p=rotate(p,yaw);n=rotate(n,yaw);}a.push_back({q(p+offset,float(mat)),q(n,tint),action});}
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
  void gem(V o,V w,V h,V peak,int mat,float k=1){
    for(float s:{-1.f,1.f})for(float t:{-1.f,1.f})tri(o+w*s,o+h*t,o+peak,mat,k);
  }
};
