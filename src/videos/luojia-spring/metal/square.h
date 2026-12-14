#pragma once
#include "figures.h"
#include "lane.h"

inline void dryingLines(Mesh& m,Rng& g,V p){
  constexpr int cloth[]={Cotton,Indigo,Cotton,Ochre,Sage,Garnet,Denim,Cotton};
  for(int j=0;j<2;j++){
    V a=p+X*(j*9.78f);
    m.cyl(a,a+Y*1.57f,.039f,StreetLight,5);
    m.cyl(a+Y*1.43f,a+Y*1.49f,.088f,Steel,5);
  }
  m.cyl(p+Y*1.43f,p+Y*1.43f+X*9.78f,.017f,StreetLight,4);
  for(int j=0;j<12;j++){
    if(g()<.31)continue;
    V at=p+v(j*.792f+.516f,1.431f,0);
    float h=g(.69f,1.14f),w=g(.43f,.69f),r=g();
    int mat=cloth[int(g(0,7.99))];
    m.action=q(at,26);
    for(int i=0;i<4;i++){
      float u=i*.25f;
      auto point=[&](float a,float b){
        return at+v(w*(a-.5f)+b*.065f,-h*b,b*(.09f*sinf(a*9.8f+r*3)-.105f));
      };
      m.quad(point(u,0),point(u+.25f,0),point(u+.25f,1),point(u,1),mat,.82f+r*.241f);
    }
    m.action={0,0,0,0};
  }
}
inline void movingShadows(Mesh& m,size_t start){
  size_t end=m.a.size();
  for(size_t i=start;i<end;i++){
    Vertex pt=m.a[i];
    pt.action.w+=20;
    pt.p.w=Swallow;
    m.a.push_back(pt);
  }
}
inline void publicSquare(Mesh& m){
  Rng g{56322};
  for(float side:{-1.f,1.f}){
    for(float x:{24.17f,72.51f}){
      float o=x*side;
      for(float z:{-7.41f,-17.85f,-23.94f,-30.28f}){
        V at=v(o,12.953f,z);
        m.box(at,30.72f,.471f,.213f,Stucco);
        m.box(at+Y*.248f,30.84f,.072f,.269f,Trim);
        for(int i=-6;i<=6;i++)m.box(at+X*(i*2.49f),.181f,.552f,.36f,Trim);
      }
      if(side>0||x<30)dryingLines(m,g,v(o-11.52f,12.79f,-4.31f));
      if(side<0)dryingLines(m,g,v(o+1.54f,12.79f,-4.29f));
    }
    for(float z:{-36.215f,-40.48f}){
      V o=v(3.6f*side,13.505f,z);
      m.box(o,1.08f,.42f,.611f,Trim);
      m.box(o+Y*.236f,1.23f,.138f,.69f,Mortar);
    }
  }
  const int tint[]={Cotton,Ochre,Garnet,Navy,Sage,Indigo};
  for(int j=0;j<10;j++){
    float side=j%2?1:-1;
    float x=(j-4.5f)*9.389f+side*1.79f;
    int n=j%3?2:1;
    for(int i=0;i<n;i++){
      size_t start=m.a.size();
      student(m,v(x+g(-.428,.421),13.51f,-37.63f+side*1.071f+i*.831f),
        side*kPi*.5f,g(.91f,1.079f),tint[(j*5+i+2)%6],i?Navy:Denim,Walking,(j+i)%2,j%3!=0,true);
      movingShadows(m,start);
    }
  }
  student(m,v(-4.99f,13.54f,-42.94f),3.55f,1.015f,Indigo,Navy,Camera,false,true,true);
  student(m,v(-8.69f,15.074f,-47.991f),.56f,.928f,Cotton,Sage,Talking,true,false,true);
  student(m,v(-9.54f,15.074f,-47.991f),.71f,.972f,Garnet,Denim,Watching,true,false,true);
  student(m,v(11.535f,13.53f,-41.79f),-1.52f,.977f,Sage,Navy,Watching,true,false,true);
  student(m,v(10.318f,13.53f,-41.67f),1.39f,1.047f,Ochre,Navy,Talking,false,true,true);
  for(float side:{1.f,-1.f}){
    for(int j=0;j<5;j++){
      m.place(v(side*(12.42f+j*.644f),13.537f,-40.863f),side*.19f);
      bicycle(m,j%2?Garnet:Enamel,false);
    }
  }
  m.place();
}
