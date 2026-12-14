#pragma once
#include "mesh.h"
constexpr int cuts[]={0,120,210,270,360,420,480,600,690,780,870,1020};
inline int sceneFor(int f){return std::upper_bound(cuts,cuts+11,f)-cuts-1;}
inline V paperPath(int cut,float u){
  switch(cut){
    case 0:return v(-3.8f+4*u+2.33f*sinf(4.89f*u-2.05f),1.9f+1.44f*sinf(4*u-1.12f),22.46f-30.06f*u+3.2f*sinf(u*3.14159f));
    case 1:return v(1.429f*cosf(u*4.99f+.43f),1.82f+.82f*sinf(u*5.2f+.15f),32-26*u);
    case 2:return v(4.91f*u-3.46f,1.51f+.11f*sinf(u*6),-2.25f+1.17f*u);
    case 3:return v(-1.72f+u*1.72f+1.49f*sinf(tau*u),6.07f-2.37f*u+1.24f*sinf(tau*u),15.5f-19*u);
    case 4:return v(.9f*sinf(u*6.5f-1.6f),3.7f+8.7f*u,-4-21*u);
    case 5:return v(-7.6f+17.3f*u,19.33f+2.68f*u,2.47f-2.13f*u);
    case 6:return v(-21.8f+10.5f*u+6.1f*sinf(u*5.06f),20.1f+13.5f*u+1.66f*sinf(u*7),27-70*u);
    case 7:return v(-29+57*u,32.3f+7.5f*u+1.65f*sinf(u*6),-54+3*sinf(u*4));
    case 8:return v(-9+26.5f*u,2.9f-2.2f*u+.93f*sinf(u*3.36f),6-11*u);
    case 9:return v(.87f*sinf(5.5f*u-1.2f)+2.19f*powf(std::max(0.f,u),9.86f),.84f-.54f*sinf(u*kPi)+8*u*u*u*u,-23*u+2.84f*powf(std::max(0.f,u),8.06f));
    default:return v(-3+23*u,39.3f+15.8f*u,24.8f-36*u);
  }
}
#include "joins.h"
inline View camera(float f,int cut,int w,int h,int sample,int passes,float dx,float dy){
  float u=(f-cuts[cut])/(cuts[cut+1]-cuts[cut]),s=ease(0,1,u);
  if(cut==0){u+=.099f*ease(.437f,.951f,u);s=ease(0,1,u);}
  if(cut==9&&u>1)u=1.f+.034f*(1.f-expf((1.f-u)/.034f));
  float roll=0,fov=42,focus=0,aperture=.033f,ev=1,haze=.005,water=0,shaft=.7;
  V eye=O,target=-Z,sun=v(-.64f,.68f,-.6f),area=v(0,7,0);
  float radius=39;
  V plane=paperPath(cut,u);
  float span=.75f,bank=.51f*sinf(u*7+.4f);
  switch(cut){
    case 0:{
      float z=22.46f-7.66f*u-17.3f*u*u*u;
      eye=v(-3.6f+5.4f*u-1.9f*u*u,1.08f+1.27f*s+.83f*sinf(u*3),z);
      target=v(0,5.13f-2.88f*ease(.31f,.94f,u),-1-13*u*u*u);
      fov=36.5f+14*ease(.2f,1,u);roll=-.026f+.082f*s;
      sun=v(-.535f,.725f,.967f);water=1;radius=37;shaft=.49;focus=std::max(7.f,z);aperture=.0171f;haze=.00396;
      break;
    }
    case 1:{
      eye=v(.18f+.57f*cosf(u*4.99f-.15f),1.48f+.53f*sinf(u*5.2f),35-26*u);
      target=lerp(plane,v(0,2.4f,25-26*u),.6f);
      roll=.107f*cosf(u*5);fov=50;sun=v(-.8f,.73f,-.38f);area=v(0,6,18);radius=35;
      shaft=1.21;aperture=.017;focus=5;break;
    }
    case 2:{
      eye=v(-.528f+.71f*u,1.291f+.024f*s,.658f+.334f*u);
      target=v(-.033f,1.174f+.164f*ease(.32,.918,u),-.034f);fov=19.6f+4*s;sun=v(-.69f,.62f,-.72f);radius=19;
      aperture=.008;focus=len(eye-v(-.123f,1.186f,.015f))+.24f*ease(.2,.45,u)+1.134f*ease(.47,.657,u)+9.f*ease(.78,1,u);span=.361f;break;
    }
    case 3:{
      eye=v(-2.42f+2.42f*s,1.06f+1.42f*s,25.4f-22.6f*(.56f*u+.44f*u*u));
      target=v(.2f,10.42f-6.89f*ease(.325f,.964f,u),-1-4*u);fov=58;
      sun=v(-.73f,.56f,.48f);radius=44;roll=.06f*(1-s);break;
    }
    case 4:{
      eye=v(.5f*sinf(u*5.7f),2.48f+9*u,-21*u);
      target=eye+v(-.33f,3.26f,-7);fov=55;roll=-.05f*sinf(u*5.3f);sun=v(.096f,.761f,-1);
      area=v(0,10,-16);radius=37;shaft=2;break;
    }
    case 5:{
      eye=v(-11.7f+17.64f*u,19.32f+2.71f*u,4.43f-1.46f*u);
      target=eye+v(6.71f,0.181f-.3f*u,-4.168f);fov=44;roll=-.13f+.199f*s;
      sun=v(-.3f,.51f,.82f);area=v(0,16,-5);radius=46;aperture=.012f;focus=4.9f;break;
    }
    case 6:{
      eye=v(-41+24*u,18.f+23.8f*s+8*u,54-47*u);
      target=v(-7+9*u,17+7.1f*s,-33-28*s);fov=43.1f+1.84f*s;roll=.074f*(1-u)-.026f;
      sun=v(-.791f,.519f,.413f);area=v(0,15,-44);radius=113;haze=.001798;
      span=1.38f;break;
    }
    case 7:{
      float a=-.859f+1.57f*u;
      eye=v(34.7f*sinf(a),30.6f+15.87f*u,-72+34.7f*cosf(a));
      target=v(0,35.36f+1.05f*s,-72);fov=40;roll=-.042f+.06f*s;
      sun=v(-.791f,.519f,.413f);area=v(0,15,-44);radius=113;haze=.001798;span=1.22;break;
    }
    case 8:{
      eye=v(-14+9*u,2.3f-.93f*u,21-5*u);
      target=v(1.61f+3.11f*u,2.11f,-1.9f);fov=23.4f;
      sun=v(.986f,.122f,-1);water=2;area=v(0,0,0);radius=63;haze=.004;break;
    }
    case 9:{
      bank-=.73f*ease(.79f,1,u);
      eye=v(.47f*sinf(u*5-.8f),.55f+3.34f*u*u*u,-23*u+3.55f+2.59f*powf(std::max(0.f,u),5.16f));
      target=lerp(plane,eye+v(.35f,1.67f*u*u+2.32f*sq(u*u*u),-6),.32f);roll=.109f*cosf(u*5);
      sun=v(.18f,.124f,-1);water=2;area=v(0,0,-4);radius=88;haze=.004;aperture=.013;break;
    }
    case 10:{
      eye=v(46-35*u,36+10*u,27+34*u);
      target=v(-30+1*u,29+5*u,-56);fov=39;
      sun=v(-.65f,.192f,-1);area=v(0,15,-42);radius=116;haze=.00163f;span=4.76f;bank=.516f+.32f*sinf(7.68f*u-1.2f);shaft=.24;break;
    }
  }
  V nose=unit(paperPath(cut,u+.0008f)-paperPath(cut,u-.0008f));
  connectShots(f,cut,eye,target,plane,nose,roll,fov,bank,span,focus,aperture);
  V d=unit(target-eye),r=unit(cross3(d,Y)),b=unit(cross3(r,d)),right=polar(roll,r,b),up=polar(roll,b,-r);
  V wing=unit(cross3(nose,Y));wing=polar(bank,wing,cross3(wing,nose));
  float theta=sample*2.3999632f,rad=passes<=1?0:sqrtf((sample+.5f)/passes)*aperture;
  float ax=rad*cosf(theta),ay=rad*sinf(theta);
  if(!focus)focus=len(target-eye);
  V key=v(2.35f,1.88f,1.45f),amb=v(.49f,.66f,.94f);
  if(cut==0){key=v(2.98,2.19,1.47);amb=v(.435,.616,.977);}
  if(cut==1){amb=v(.694,.794,.936);key=v(2.7,2.04,1.51);ev=1.2f;}
  if(cut==2){amb=v(.786,.796,.973);key=v(2.96,2.04,1.51);ev=1.121f;}
  if(cut==4){amb=v(.434,.531,.874);key=v(2.84,1.93,1.13);}
  if(cut==5){key=v(2.63,1.916,1.283);amb=v(.359,.597,.891);}
  if(cut==6||cut==7){amb=v(.42,.552,.803);key=v(2.83,2.18,1.616);}
  if(cut>=8){key=v(3.6f,1.68f,.74f);amb=v(.46f,.446f,.715f);}
  if(cut==8||cut==9){ev=.604f;key=v(3.59f,1.399f,.471f);}
  if(cut==10){amb=v(.495f,.471f,.779f);ev=.87f;}
  return {q(eye+ax*right+ay*up,f/30),q(right,u),q(up,tanf(fov*kPi/360)),q(d,cut+0.f),
    {float(w),float(h),float(sample),float(passes)},{dx,dy,ax/focus,ay/focus},
    q(unit(sun),ev),q(area,radius),{haze,water,shaft,f},q(key),q(amb),{focus,aperture,0,0},
    q(plane,span),q(nose),q(wing)};
}
