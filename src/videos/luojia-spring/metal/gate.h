#pragma once
#include "mesh.h"
inline void pillar(Mesh& m,V o,float h,float w,float carving,bool brace){
  float foot=brace?.48f:.24f;
  m.box(o+Y*(h-carving)*.5f,w,h-carving,w,Limestone);
  m.box(o+Y*.08f,w+.17f,.16f,w+.17f,Trim);
  m.box(o+Y*foot,w+.08f,foot,w+.08f,Limestone,.91);
  float start=h-carving;
  m.frustum(o+Y*(start-.02f),o+Y*(start+.05f),w*.708f,w*.536f,Trim,8,false,1,true,kPi*.125f);
  for(int tier=0;tier<3;tier++){
    float b=start+carving*tier/3;
    m.cyl(o+Y*b,o+Y*(b+carving/3),w*.473f,Granite,32);
    m.cyl(o+Y*(b+.015f),o+Y*(b+.049f),w*.54f,Trim,32);
    m.cyl(o+Y*(b+carving/3-.028f),o+Y*(b+carving/3),w*.52f,Trim,32);
    for(int i=0;i<14;i++){
      float a=tau*i/14+tier*.15f;
      V out=polar(a,X,Z),t=polar(a+kPi/2,X,Z);
      V center=o+out*w*.499f+Y*(b+carving/6);
      V top=center+Y*carving*.129f,bot=center-Y*carving*.127f;
      for(float s:{-1.f,1.f}){
        V edge=center+t*w*.086f*s;
        m.tri(edge,top,center+out*w*.104f,Trim);m.tri(edge,bot,center+out*w*.104f,Limestone);
      }
    }
  }
  if(brace)for(float s:{-1.f,1.f}){
    V a=o+Z*s*w*.487f;
    V profile[]={a+Z*s*.88f,a+Z*s*.84f+Y*.39f,a+Z*s*.76f+Y*.50f,a+Z*s*.62f+Y*1.34f,
      a+Z*s*.56f+Y*1.48f,a+Z*s*.33f+Y*1.68f,a+Z*s*.235f+Y*1.86f,a+Z*s*.204f+Y*2.21f,a+Y*2.33f};
    V off=X*w*.32f;
    for(int j=0;j<8;j++){
      V b=profile[j],c=profile[j+1];
      m.quad(b-off,c-off,c+off,b+off,Limestone);
      for(float t:{1.f,-1.f})m.tri(a+t*off,b+t*off,c+t*off,Trim);
    }
  }
}
inline void gateRoof(Mesh& m,float x,float y,float w,int count){
  m.box(v(x,y-.08f,0),w-.38f,.16f,1.1f,Trim);
  m.box(v(x,y+.006f,0),w-.19f,.081f,1.45f,Granite);
  m.box(v(x,y+.078f,0),w,.084f,1.66f,Trim);
  for(float s:{-1.f,1.f}){
    V a=v(x,y+.78f,.208f*s),b=v(x,y+.135f,.888f*s);
    m.beam(a,b,.055f,w,Celadon,X);
    for(int j=0;j<count;j++){
      V off=X*w*((j+.5f)/count-.5f);
      float k=.93f+.071f*sinf(5.35f*j),r=.35f*w/count;
      m.cyl(a+off,b+off+Z*s*.035f,r,Porcelain,14,k);
      for(int i=1;i<4;i++){
        V p=lerp(a,b,.25f*i)+off;
        m.cyl(p,p+unit(b-a)*.021f,r+.008f,Celadon,12);
      }
      V cap=b+off+Z*s*.062f;
      m.cyl(cap-Z*s*.095f,cap,r*1.04f,Porcelain,18);
      m.cyl(cap,cap+Z*s*.014f,r*.7f,Celadon,16);
      m.cyl(cap,cap+Z*s*.025f,r*.22f,Trim,8);
      for(int f=0;f<6;f++){
        V o=cap+polar(f*tau/6)*r*.44f;
        m.cyl(o,o+Z*s*.027f,r*.155f,Porcelain,6);
      }
      m.box(b+off-v(0,.112f,.062f*s),w/count*.72f,.086f,.13f,Trim);
    }
  }
}
inline void archway(Mesh& m){
  for(float s:{-1.f,1.f}){
    pillar(m,X*s*4.53f,10.54f,.873f,1.51f,true);
    pillar(m,X*s*8.398f,9.89f,.838f,1.43f,true);
    float mid=s*6.45f;
    m.box(v(mid,6.67f,0),3.48f,3.53f,.596f,Limestone);
    gateRoof(m,mid,6.7f,3.78f,11);
    for(int k=0;k<9;k++)pillar(m,v(11.27f*s,0,1.5f-5.88f*k),4.43f,.427f,1.02f,false);
  }
  m.box(v(0,7.21f,0),8.4f,3.02f,.616f,Limestone);
  m.box(v(0,5.72f,0),8.34f,.105f,.672f,Trim);
  gateRoof(m,0,7.49f,9.12f,26);
  for(int k=0;k<6;k++){
    V p=v(1.361f*(k-2.5f),6.49f,.317f),x=X*.568f,y=Y*.568f;
    m.patch(p-x-y,p+x-y,p+x+y,p-x+y,Inscription,1,k);
  }
  m.box(v(0,-.106f,-4),160,.21f,184,Terrace);
  for(float s:{-1.f,1.f}){
    m.box(v(27*s,.004f,-5),30,.144f,158,Lawn);
    m.box(v(12.03f*s,.048f,-5),.22f,.19f,158,Granite);
  }
}
inline void planeShape(Mesh& m,int code,V pos=O,V forward=-Z,V width=X,float scale=1,int paint=Paper){
  m.action={0,0,0,float(code)};
  V top=pos+forward*.67f*scale,mid=pos-forward*.51f*scale,down=unit(cross3(forward,width))*scale;
  V keel=mid+down*.22f;
  for(float s:{-1.f,1.f}){
    V side=s*scale*width;
    V edge=mid+side*.065f;
    V tail=mid+side*.5f-down*.14f;
    m.tri(top,keel,edge,paint==Paper?Underside:paint,.72f);
    m.tri(top,edge,tail,paint,s>0?1.f:.86f);
    m.tri(top,tail,tail+side*.014f+down*.054f,paint,.7f);
    V e=tail-edge;
    auto pattern=[&](float x,float y,float d){
      return lerp(top,edge+e*x,y)+down*d;
    };
    for(float d:{-.002f,.002f}){
      for(float a:{.91f,.93f}){
        m.quad(pattern(.0f,a,d),pattern(1,a,d),pattern(1,a+.008f,d),pattern(0,a+.008f,d),Fold);
      }
      m.quad(pattern(.91f,.174f,d),pattern(.91f,.915f,d),pattern(.94f,.915f,d),pattern(.94f,.174f,d),Fold);
      if(s>0)for(int j=0;j<5;j++){
        float f=tau*j/5;
        V center=pattern(.54f,.73f,d);
        V a=e*.16f*cosf(f)+forward*scale*.056f*sinf(f);
        V b=-e*.047f*sinf(f)+forward*scale*.019f*cosf(f);
        m.quad(center,center+a*.58f+b,center+a,center+a*.58f-b,Fold);
      }
    }
    m.quad(top,edge,edge+side*.014f,top-down*.001f,paint,1.24f);
  }
  m.action={0,0,0,0};
}
