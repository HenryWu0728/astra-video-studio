#pragma once
#include "mesh.h"

// Cluster cards have independent orientations, local shading normals and a fixed wind phase.
inline void bouquet(Mesh& m,V o,V direction,float size,float k,int kind,Rng& g){
  V tangent=polar(g(0,tau),X,Z), side=polar(g(-1.08f,1.08f),Y,cross3(tangent,Y));
  float spin=g(-1.1f,1.1f);
  V r=size*polar(spin,tangent,side),t=size*polar(spin,side,-tangent);
  float atlas=kind==Blossom?float(int(g(0,4))):kind==FineLeaf?5:4;
  V n=unit(direction+v(g(-.66,.66),g(-.53,.53),g(-.66,.66)));
  Q save=m.action;
  float phase=g(0,tau);
  auto point=[&](float a,float b){m.action={a,b,atlas,phase};m.vert(o+r*(a*2-1)+t*(1-2*b),n,kind,k);};
  point(0,0);point(0,1);point(1,1);
  point(1,1);point(1,0);point(0,0);m.action=save;
}
inline void crown(Mesh& m,Rng& g,V o,V spread,int foliage,int density,float k){
  for(int i=0;i<density;i++){
    V p=unit(v(g(-1,1),g(-1,1),g(-1,1)))*g(.34,1.03);
    V n=unit(p+Y*.17f);
    float contrast=.67f+.34f*p.y+.15f*len(p);
    float size=spread.x*g(.29f,.56f)*sqrtf(39.f/density);
    bouquet(m,o+p*spread,n,size,contrast*k*g(.79,1.16),foliage,g);
  }
}
inline void wood(Mesh& m,V a,V b,float r,float s,float k=1){
  m.frustum(a,b,r,s,Bark,r>.13f?9:r>.042f?6:4,true,k,false);
}
inline void tree(Mesh& m,Rng& g,V base,float h,float width,int kind,int detail,V lean=O){
  bool bloom=kind==Blossom;
  V trunk=base;
  float tone=g(.76f,1.17f),r=h*(bloom?.029f:.033f);
  V fork=base+Y*(h*g(.26f,.435f))+lean*.36f+v(g(-.33,.33),0,g(-.33,.33));
  int limbs=detail>0?8:5;
  if(detail>=0){
    V foot=base+v(.16f,h*.142f,-.05f)+lean*.12f;
    wood(m,base-Y*.17f,foot,r*1.42f,r,tone);wood(m,foot-Y*.072f,fork,r*1.05f,r*.84f,tone);
    if(detail>0)for(int i=0;i<6;i++){
      V end=base+polar(i*1.047f,X,Z)*r*g(1.6f,3.35f);
      wood(m,base+Y*r*1.88f,end-Y*.19f,r*.6f,.022f,tone);
    }
    m.oval(fork,v(r,r,r)*.95f,Bark,8,5,tone);
  }
  for(int i=0;i<limbs;i++){
    V d=polar(i*2.4f+g(-.54f,.54f),X,Z);
    float q=float(i)/limbs;
    V end=base+Y*h*(.595f+q*.39f+g(-.05,.07))+d*width*(.885f-.44f*q)+lean;
    V elbow=lerp(fork,end,.434f)+v(g(-.37,.33),g(-.4,.17),g(-.35,.4));
    V tip=lerp(elbow,end,.62f)+Y*g(-.26,.42);
    if(detail>=0){
      wood(m,fork,elbow,r*.59f,r*.34f,tone);
      wood(m,elbow-d*.045f,tip,r*.354f,r*.171f,tone);
      wood(m,tip-d*.026f,end,r*.188f,r*.018f,tone);
    }
    int limbs2=detail==2?6:detail==1?4:detail==0?2:1;
    for(int j=0;j<limbs2;j++){
      V side=polar(g(-1.47,1.47),d,cross3(d,Y));
      V start=j<2?tip:lerp(elbow,tip,g(-.24,1));
      V stop=lerp(start,end,g(.28f,1.1f))+side*width*g(.12,.46)+v(0,h*g(-.066f,.166f),0);
      V joint=lerp(start,stop,.51f)+Y*g(-.28f,.17f);
      float l=width*g(.19,.35)*(detail>0?1:1.46f);
      if(detail>0){
        wood(m,start,joint,r*.177f,r*.087f,tone);
        wood(m,joint,stop,r*.092f,.012f,tone);
        if(detail>1)for(int n=0;n<5;n++){
          V twig=lerp(joint,stop,g(-.42,1));
          V far=stop+v(g(-l,l),g(-l*.46f,l*.7f),g(-l,l));
          wood(m,twig,far,.019f,.005f,tone);
          for(int z=0;z<3;z++)bouquet(m,lerp(twig,far,g(.48,1.13)),Y+d*.6f,g(.115f,.26f),tone,kind,g);
        }
      }
      V spread=v(l,l*(bloom?.67f:.94f),l);
      int density=detail==2?73:detail==1?40:detail==0?24:13;
      crown(m,g,stop,spread,kind,density,tone*(.68f+.37f*q+g(-.06f,.19f)));
    }
  }
}
inline void grove(Mesh& m,Rng& g,float x,float y,float z,float w,float d,int n,int kind,float h){
  for(int i=0;i<n;i++){
    float height=h*g(.54,1.28),r=height*g(.24f,.48f);
    V o=v(x+w*g(-.5,.5),y+height*.62f,z+d*g(-.5,.5));
    crown(m,g,o,v(r,height*.37f,r),kind,26,g(.59f,1.03f));
  }
}
inline void debris(Mesh& m,Rng& g,V o,float w,float d,int n){
  for(int i=0;i<n;i++){
    float yaw=g(0,tau),r=g(.011f,.037f);
    V a=polar(yaw,X,Z)*r,b=polar(yaw+kPi*.5f,X,Z)*r*.6f;
    V p=o+v(w*g(-.5,.5),g(.001,.008),d*g(-.5,.5));
    float k=g(.49,1.1);
    m.tri(p-a,p-b,p+a*.7f,Scatter,k);
    m.tri(p-a,p+b,p+a*.7f,Scatter,k);
  }
}
inline void gateGarden(Mesh& m){
  Rng g{43334};
  for(float s:{-1.f,1.f}){
    for(int i=0;i<13;i++){
      float z=13-i*6.43f;
      float x=i<4?12.69f:9.79f;
      tree(m,g,v(x*s,.08f,z),g(7.93f,10.3f),g(3.6f,4.73f),i%4==3?Leaf:Blossom,i<3?2:i<7?1:0,v(-s*(i==0?2.6f:1.76f),0,0));
      for(int j=0;j<4;j++)crown(m,g,v(12.93f*s,.57f,z-j*1.6f),v(1.15f,.73f,.9f),FineLeaf,42,.93f);
    }
    grove(m,g,s*22,0,-22,12,73,100,Leaf,15);
    grove(m,g,s*30,0,-27,16,76,60,FineLeaf,19);
    debris(m,g,v(s*9,.003f,8),6,29,2600);
  }
  grove(m,g,0,0,-65,73,23,100,Leaf,18);
  grove(m,g,0,0,-47,55,15,67,Blossom,9);
  grove(m,g,0,-3,-71,136,31,187,Leaf,16);
  m.box(v(0,1,-79),235,4,3,Hill);
  for(float s:{-1.f,1.f})m.box(v(s*39,1,-42),14,4,120,Hill);
  for(float side:{1.f,-1.f})grove(m,g,27*side,-3,-25,22,97,142,FineLeaf,9);
  debris(m,g,v(0,.002f,5),17,40,2450);
}

inline void flower(Mesh& m,Rng& g,V p,V axis,float size){
  axis=unit(axis);
  V t=unit(cross3(axis,X)),b=unit(cross3(axis,t));
  float spin=g(0,tau),tint=g(.87f,1.12f);
  for(int j=0;j<5;j++){
    float angle=spin+j*tau/5;
    V dir=polar(angle,t,b),side=polar(angle+kPi*.5f,t,b);
    float reach=size*g(.92f,1.06f),crown=g(.14,.52);
    auto petal=[&](int i,int j){
      float u=i/4.f,f=j/3.f;
      float a=std::max(.014f,sinf(f*2.53f))*(2*u-1)*.358f;
      float h=1.04f-.48f*sq(u-.5f)-(i==2?.115f:0.f);
      return p+reach*(dir*(f*h)+side*a+axis*(crown*f*f+.925f*a*a));
    };
    for(int i=0;i<4;i++)for(int j=0;j<3;j++)
      m.quad(petal(i,j),petal(i+1,j),petal(i+1,j+1),petal(i,j+1),j?Flower:Blush,tint);
  }
  for(int i=0;i<14;i++){
    V end=p+size*(polar(i*2.4f,t,b)*g(.1,.36)+axis*g(.27f,.45f));
    m.tri(p-t*.012f*size,p+t*.012f*size,end,Filament);
    m.gem(end,t*size*.047f,b*size*.039f,axis*size*.038f,Pollen);
  }
}
inline void spray(Mesh& m,Rng& g,V start,V end,float size,int n){
  V a=start;
  for(int i=0;i<n;i++){
    float t=float(i+1)/n;
    V b=lerp(start,end,t)+size*v(g(-.39f,.39f),g(-.73f,.53f),g(-.44f,.44f));
    wood(m,a,b,size*(.168f-.091f*t),size*(.145f-.109f*t));
    for(int j=0;j<4;j++){
      V dir=unit(v(g(-1,1),g(-1,1),g(.01f,1.f)));
      V p=b+dir*size*g(1,2.24f);
      m.cyl(b,p,size*.045f,Sepal,4);
      flower(m,g,p,dir+Z*.35f,size*g(.71,1.18));
    }
    a=b;
  }
}
inline void foreground(Mesh& m){
  Rng g{496};
  spray(m,g,v(-5.8,3.68,18.22),v(-4.12,2.88,18.11),.078,12);
  spray(m,g,v(-5.52,3.56,18.21),v(-4.67,2.46,18.04),.088,10);
  spray(m,g,v(-.29,3.74,17.28),v(-1.19,2.54,17.66),.084,9);
  spray(m,g,v(-.2,3.41,17.37),v(-1.9,3.2,17.31),.102,14);
}
