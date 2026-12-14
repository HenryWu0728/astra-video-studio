#pragma once
#include "geometry.h"
struct View {Q eye,right,up,dir,image,shake,glass;};
inline View camera(float f,int cut,int w,int h,int sample,int count,float dx,float dy){
  float roll=0,fov=40,aperture=.01f,focus=0;
  V eye={},target={};
  if(cut==0||cut==4){
    float a=cut==0?f:f-1080;
    float t=ease(-36,70,a),close=ease(55,119,a);
    float seek=ease(780,929,f);
    eye=v(5.5f-4.5f*t+2.1f*close,-4.5f+4.26f*t,18.9f-12.85f*t+1.65f*close);
    target=v(2.85f*(1-t)+1.37f*close,-3.24f+3.19f*t,.24f+2.56f*close);
    fov=35+3*close;roll=.086f-.146f*t;
    aperture=.092f-.055f*close;
    if(cut==4){
      float k=1-ease(948,1027,f);
      V closeEye=v(4.7f-3.5f*seek,1.7f-1.2f*seek,23-17.8f*seek);
      V closeAim=v(2.7f*(1-seek),-.68f+.33f*seek,.42f+10*(1-seek));
      eye=eye*(1-k)+closeEye*k;
      target=target*(1-k)+closeAim*k;
      fov=mix(fov,41-8*seek,k);
      roll=mix(roll,-.38f+.43f*seek,k);
      aperture=mix(aperture,.06f,k);
    }
  }else if(cut==1){
    float t=(f-120)/120, bend=ease(235,340,f),lift=ease(303,472,f),arc=ease(423,565,f);
    float z=189-146*t+72*sq(std::max(0.f,t-.77f));
    z=mix(z,47,ease(231,294,f));
    float x=1.47f*sinf(t*5.6f)*ease(1.2f,.75f,t);
    float st=ease(237,285,f)*ease(351,294,f);
    auto twist=[&](V p){
      float phase=(f-240)*.056f-p.z*.025f;
      float angle=st*(.56f*sinf(phase)+.53f);
      return polar(angle)*p.x+polar(angle,Y,-X)*p.y+v(9*sinf(phase*.96f)*st,(8-8*cosf(phase))*st,p.z);
    };
    float climb=ease(287,375,f);
    float altitude=1.72f-1.12f*sinf(t*3.15f)*ease(1.32f,.84f,t)+5.7f*bend+213*lift+27*arc;
    eye=twist(v(x,altitude,z+13*sinf(lift*kPi)-15*lift+25*arc));
    eye.x+=-40*arc;
    target=twist(v(x*.6f,1.56f+1.74f*bend,eye.z-26-18*bend));
    target=target*(1-climb)+v(0,4,-7-11*arc)*climb;
    roll=-.094f*sinf(t*5.6f)*ease(1.2f,.8f,t)+.43f*st+.07f*sinf(lift*tau)-.18f*arc;
    fov=62-16*bend-3*lift+6*sinf(lift*kPi);aperture=.022f;
  }else if(cut==2){
    float t=(f-540)/90;
    float phase=(f-482)*tau/61;
    float ang=.125f+.47f*sinf(phase-.012f*(66-32*t)+.011f*22)+.105f*sinf(f*.042f);
    ang=mix(ang,.1f+.06f*sinf(phase)+.105f*sinf(f*.042f),ease(528,552,f)*ease(641,616,f));
    auto track=[&](V p){
      float tilt=.112f*sinf(f*.061f)+.06f;
      V a=polar(ang)*p.x+polar(ang,Y,-X)*p.y+Z*p.z;
      return X*a.x+polar(tilt,Y,Z)*a.y+polar(tilt,Z,-Y)*a.z;
    };
    eye=track(v(92-54*t,22-8*sinf(kPi*t)+12*t*t,6-14*t));
    target=track(v(65-40*t,2,-23-4*t));
    roll=.18f-.38f*t+.46f*ang;fov=52-10*t;aperture=.07;
  }else{
    float t=(f-630)/150,ang=-1.18f+1.42f*t;
    float dist=209-24*sinf(kPi*t)-35*t*t;
    eye=v(sinf(ang)*dist*.92f,dist*(.47f+.37f*sinf(kPi*t)),cosf(ang)*dist*.92f);
    target=v(-11+9*t,3,-4-4*t);roll=.19f*cosf(tau*t);fov=44+9*t;
  }
  // Leave room for the high side of each bank without tracking individual beats.
  auto arcWeight=[&](float center,float width){return expf(-sq((f-center)/width));};
  if(cut==1){
    fov+=6.2f*arcWeight(500,31)+1.4f*arcWeight(449,34);
    roll+=.092f*arcWeight(500,37);
    target.z+=1.3f*arcWeight(525,60);
  }
  if(cut==3){
    fov+=3.9f*arcWeight(674,24);
    target.y+=17.7f*arcWeight(674,19)+8.4f*arcWeight(757,17);
  }
  if(cut==4){
    fov+=6.9f*arcWeight(810,25);
    target.y+=1.19f*arcWeight(808,15)-.41f*arcWeight(849,19);
  }
  V d=unit(target-eye),r=unit(cross3(d,Y)),u=unit(cross3(r,d));
  float rad=sqrtf((sample+.5f)/count)*aperture,theta=sample*2.39996323f;
  focus=simd::length(target-eye);
  return {simd_make_float4(eye,f/30),simd_make_float4(polar(roll,r,u),focus),
    simd_make_float4(polar(roll,u,-r),tanf(fov*kPi/360)),simd_make_float4(d,float(cut)),
    {float(w),float(h),float(sample),float(count)},{dx,dy,f,0},{rad*cosf(theta),rad*sinf(theta),0,0}};
}
