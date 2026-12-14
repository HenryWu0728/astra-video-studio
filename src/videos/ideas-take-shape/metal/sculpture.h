#pragma once
#include <simd/simd.h>
#include <vector>
#include <cmath>

using V = simd_float3;
using V4 = simd_float4;
using I = simd_uint3;
using namespace std;
constexpr float tau = M_PI*2;
inline V unit(V v) {return simd_normalize(v);}
inline V cross3(V a, V b){return simd_cross(a,b);}
inline float ramp(float start,float end,float time) {
  float x=clamp((time-start)/(end-start),0.f,1.f);
  return x*x*(3-2*x);
}
inline float mix1(float a, float b, float x){return a+(b-a)*x;}
inline V mix3(V a,V b,float x){return a+(b-a)*x;}

struct Surface {
  V normal;
  V4 attr;
};
struct Scene {
  V eye, look, right, up;
  V4 lens;   // gate, focus, aperture, horizontal offset
  V4 state;  // seconds, day, shadow, vertical offset
  V4 image;  // width, height, spatial samples, temporal pass
};
struct Mesh {
  vector<V> points;
  vector<Surface> attrs;
  vector<unsigned> indices;
};

// The two harmonics wind once and twice in opposite directions.
// The third harmonic lifts alternate crossings clear of each other.
inline V path(float u){
  return {2*sinf(2*u)+1.08f*sinf(u),2*cosf(2*u)-1.08f*cosf(u),1.12f*sinf(3*u)};
}
struct Basis {V p,t,w,h;};
inline Basis section(float u,float s) {
  V t=unit(V{4*cosf(2*u)+1.08f*cosf(u),-4*sinf(2*u)+1.08f*sinf(u),3.36f*cosf(3*u)});
  V x=unit(cross3(V{0,0,1},t)), y=cross3(t,x);
  float twist=0.32f+0.92f*sinf(3*u-0.38f*s+0.74f)+0.25f*cosf(6*u+0.35f*s);
  V w=x*cosf(twist)+y*sinf(twist);
  return {path(u),t,w,cross3(t,w)};
}

inline V local(Basis b,float across,float height) {
  return b.p+b.w*across+b.h*height;
}
inline void ribbon(Mesh &mesh,float s,int id) {
  constexpr int N=1080, bevel=6, cuts=11, half=2*(bevel+1)+cuts, sides=2*half;
  unsigned base=mesh.points.size();
  const float thickness[7]={.062,.022,.041,.013,.041,.022,.062};
  const float offset[7]={-.256,-.163,-.091,0,.091,.163,.256};
  const float width[7]={.60,.581,.561,.59,.561,.581,.60};
  for(int i=0;i<=N;i++){
    float u=tau*i/N;
    Basis b=section(u,s);
    float melt=ramp(5.65f,9.70f,s+0.43f*sinf(3*u-1.75f*s)-abs(id-3)*.10f);
    float gap=1-ramp(7.60f,11.2f,s+0.22f*sinf(3*u-1.7f*s));
    float f=offset[id]+(id-3)*gap*.163f;
    float w=mix1(.014f,width[id],melt);
    float h=mix1(.008f,thickness[id],melt);
    float r=min(w*.92f,h*.77f);
    for(int j=0;j<sides;j++) {
      int region=j%half;
      int corner=(j/half)*2+(region>bevel);
      bool broad=region>bevel&&region<=bevel+cuts;
      float angle=broad ? 0.f : float(region>bevel?region-bevel-cuts-1:region)/bevel;
      float a=(corner+angle)*tau*.25f;
      float nx=cosf(a), ny=sinf(a);
      float x=(corner==0||corner==3 ? w-r:r-w)+r*nx;
      float y=(corner<2?h-r:r-h)+r*ny;
      if(broad) x=(1.f-2.f*(region-bevel)/(cuts+1))*(w-r)*(j<half?1.f:-1.f);
      // Round the two broad faces just enough to carry long softbox highlights.
      y+=.028f*melt*(1-x*x/(w*w))*(id==6?1.f:id==0?-1.f:0.f);
      float slope=.056f*melt*x/(w*w)*(id==6?1.f:id==0?-1.f:0.f);
      V v=local(b,x,f+y);
      V tangent=local(section(u+.0005f,s),x,f+y)-local(section(u-.0005f,s),x,f+y);
      V n=b.w*(nx+slope*ny)+b.h*ny;
      V tn=unit(tangent);
      n=unit(n-tn*simd_dot(tn,n));
      mesh.points.push_back(v);
      mesh.attrs.push_back({n,{float(id),u,x/w,ny}});
      if(i<N){
        unsigned k=base+i*sides+j,l=base+i*sides+(j+1)%sides;
        mesh.indices.insert(mesh.indices.end(),{k,l,k+sides,l,l+sides,k+sides});
      }
    }
  }
}

inline Scene camera(float s,int width,int height,int samples) {
  float day=ramp(10.15f,12.6f,s);
  float pull=ramp(8.9f,12.58f,s);
  float side=ramp(14.62f,17.35f,s);
  float slide=ramp(5,10.85f,s);
  float u=3.83f-.50f*slide-.064f*(s-5);
  Basis b=section(u,s);
  V center=mix3(b.p,V{0,.22f,0},pull);
  float yaw=-.94f+1.25f*ramp(5,12.95f,s)-.56f*ramp(12.25f,18.45f,s)-.027f*(s-17);
  float pitch=.48f-.65f*ramp(5,9.66f,s)+.36f*ramp(9.66f,14.95f,s)-.13f*side;
  float roll=.46f-.91f*ramp(5,10,s)+.57f*ramp(10,15,s)-.18f*side+.02f*(s-17);
  V toward=unit(V{sinf(yaw)*cosf(pitch),sinf(pitch),cosf(yaw)*cosf(pitch)});
  V right0=unit(cross3(V{0,1,0},toward)),up0=cross3(toward,right0);
  V right=right0*cosf(roll)+up0*sinf(roll),up=cross3(toward,right);
  float gate=.50f;
  float distance=3.2f+1.25f*slide+12.6f*pull+2.15f*side+.06f*(s-13.f);
  float focus=distance-.23f*(1-pull);
  float aperture=mix1(.012f,.002f,pull);
  return {center+toward*distance,-toward,right,up,
    {gate,focus,aperture,.372f*side},{s,day,pull,.017f*pull},
    {float(width),float(height),float(samples),1.f}};
}
