#include <metal_stdlib>
using namespace metal;
constant float PI=3.14159265, TAU=6.28318531;
enum Mat { Steel, Paint, Copper, Black, Amber, Cyan, White, Red, Lens, Bulb, Face, Roof, Sign, Pavement, Road, Wing, WingEdge, Shell, Pupil, Gold, Trail };
struct View {float4 eye,right,up,dir,image,shake,glass;};
struct Vertex {float4 p,n,action;};
struct Vary {
  float4 pos [[position]];
  float3 p,raw,n,goal;
  float kind [[flat]], tint [[flat]],g [[flat]];
};
float sm(float a,float b,float x){float t=saturate((x-a)/(b-a));return t*t*(3-2*t);}
float sq(float x){return x*x;}
float hash(float x){return fract(sin(x)*4353.543);}
float hash21(float2 a){
  float3 p=fract(a.xyx*float3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
}
float noise(float2 p){
  float2 i=floor(p),u=fract(p);u*=u*(3.-2.*u);
  return mix(mix(hash21(i),hash21(i+float2(1,0)),u.x),mix(hash21(i+float2(0,1)),hash21(i+1),u.x),u.y);
}
float2 rot(float2 p,float a){float s=sin(a),c=cos(a);return float2(c*p.x-s*p.y,s*p.x+c*p.y);}
float4 project(float3 p,constant View &v){
  float3 d=p-v.eye.xyz;float z=dot(d,v.dir.xyz);
  float2 ndc=(float2(dot(d,v.right.xyz),dot(d,v.up.xyz))+v.glass.xy*(z/v.right.w-1))/v.up.w;
  ndc.x*=.5625;
  ndc+=2.*v.shake.xy/v.image.xy*z;
  return float4(ndc,z-.048,z);
}
float3 ray(float2 uv,constant View &v){
  float2 plane=(uv*2-1)*float2(1.77777778,-1)*v.up.w;
  return normalize(v.dir.xyz+plane.x*v.right.xyz+plane.y*v.up.xyz);
}
float3 twist(float3 p,float f){
  float k=sm(237,285,f)*sm(351,294,f);
  float z=p.z;
  float phase=(f-240)*.056-z*.025;
  p.xy=rot(p.xy,k*(.56*sin(phase)+.53));
  p.xy+=float2(9*sin(phase*.96),8-8*cos(phase)) * k;
  return p;
}
float morph(float f){return sm(292,447,f);}
// Flight function
float3 ember(float f){
  if(f<119.5){
    float k=sm(43,79,f),r=sm(70,107,f),z=sm(89,124,f);
    return float3(2.37*r+.23*sin(r*PI)+.38*z,-.52*sin(PI*r)+.1*r-.43*z,.19+1.63*k+1.46*r+4.69*z);
  }
  float t=(f-120)/120;
  float z=189-146*t+72*sq(max(0.f,t-.77));
  z=mix(z,47.f,sm(231,294,f));
  float3 b=float3(2.17*sin(t*5.6)*sm(1.22,.84,t),1.91-.69*sin(t*3.15)*sm(1.32,.84,t)+.35*sin(17*t),z-.69-1.97*sm(119,129,f)-12*sm(120,205,f)-40*sm(202,285,f));
  b.y-=.19*(1-sm(120,129,f));
  b.y+=sm(247,337,f)*12.;
  return mix(twist(b,f),fly(float3(0,4.3,-29),f),morph(f));
}
vertex Vary surface(uint id [[vertex_id]],constant View &v [[buffer(0)]],device const Vertex* buf [[buffer(1)]]){
  Vertex a=buf[id];float3 p=a.p.xyz;float f=v.shake.z;
  int g=int(a.action.w);float3 to=a.action.xyz;
  if(g==1&&f>779.5){
    p*=.948*sm(975,990,f);p.z=p.z*.22+.19;
  }else if(g==1){
    float size=f<119.5?.948-.28*sm(48,99,f):.67+3.25*sm(199,339,f);
    p*=size;
    if(f<119.5)p.z*=.22+.78*sm(44,79,f);
    p+=ember(f);
    if(f>350) {
      float3 goal=fly(float3(0,6,-29),f);
      p=mix(p,goal+float3(0,6,-5)+a.p.xyz*4.,sm(350,387,f));
      p=mix(p,goal,sm(399,429,f));
    }
  }else if(g>=3){
    float k=morph(f);
    if(g==5){
      float s=sm(346,418,f);
      p=to*s;
      p.y-=12*(1-s);
      p=fly(p,f);
    }else {
      float wave=sm(305,370,f)*sm(443,380,f);
      p=mix(p,to,k);
      p.y+=wave*(abs(p.x)*.23+7*sin(.07*p.z+.053*f))*sm(1,24,abs(p.x));
      p=fly(twist(p,f),f);
    }
  }
  float4 pos=project(p*float3(1,1-2*v.shake.w,1),v);
  if(v.shake.w>.5&&(g==4||a.p.w==Wing))pos=float4(0,0,-1,1);
  if((g==1&&f>779.5&&f<975)||(g==5&&f<350)||(g>=3&&f>978))pos=float4(0,0,-1,1);
  return {pos,p,a.p.xyz,a.n.xyz,to,a.p.w,a.n.w,float(g)};
}
