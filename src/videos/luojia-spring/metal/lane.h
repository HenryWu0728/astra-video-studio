#pragma once
#include "dorm.h"
#include "cycle.h"
inline void lamp(Mesh& m,V o){
  m.frustum(o,o+Y*.74f,.198,.128,StreetLight);
  m.cyl(o,o+Y*3.88f,.071f,StreetLight,10);
  for(float y:{.19f,.63f,.77f,3.52f,3.652f,3.81f})m.cyl(o+Y*y,o+Y*(y+.045f),y<2?.143:.108,Bronze);
  V a=o+Y*3.84f;
  m.frustum(a,a+Y*.16f,.111f,.211f,StreetLight,6);
  m.frustum(a+Y*.156f,a+Y*.611f,.166f,.241f,Lamp,6,false,.68);
  m.frustum(a+Y*.62f,a+Y*.776f,.307f,.03f,StreetLight,6,false);
  m.cyl(a+Y*.698f,a+Y*.902f,.027f,Gold);
  for(int i=0;i<6;i++){
    V d=polar(i*tau/6,X,Z);
    m.cyl(a+Y*.145f+d*.169f,a+Y*.62f+d*.244f,.018f,StreetLight,4);
  }
}
inline void bench(Mesh& m,V o){
  for(float s:{1.f,-1.f}){
    V leg=o+X*.68f*s;
    for(float z:{-.183f,.21f})m.box(leg+v(0,.23f,z),.084f,.46f,.077f,StreetLight);
    m.box(leg+Y*.422f,.086f,.071f,.568f,StreetLight);
    m.cyl(leg+v(0,.403,-.202),leg+v(0,.939,-.335),.041,StreetLight,7);
  }
  for(int j=0;j<4;j++)m.box(o+v(0,.491f,j*.133f-.184f),1.833f,.058f,.117f,Leather,.81+.08*j);
  for(int j=0;j<3;j++)m.box(o+v(0,.65f+j*.112f,-.214f-j*.026f),1.832f,.098f,.064f,Leather,.853+.08*j);
}
inline void avenue(Mesh& m,bool chase){
  Rng g{4485};
  m.box(v(0,-.107f,18),235,.212f,77,Road);
  m.box(v(0,-.24f,32),249,.326f,115,Lawn);
  for(float z:{2.33f,16.83f}){
    float d=z<6?1.f:-1.f;
    m.box(v(0,.028f,z),231,.066f,5.129f,Walk);
    m.box(v(0,.066f,z+d*2.55f),231,.132f,.213f,Granite);
    for(float side:{-1.f,1.f}){
      m.box(v(54*side,.112f,z+d*1.24f),97,.231f,1.582f,Mortar);
      m.box(v(54*side,.24f,z+d*1.24f),97,.069f,1.672f,Trim);
    }
    for(int j=-10;j<=10;j++){
      float x=j*6.7f+3.5f;
      if(fabsf(x)<4.f&&d>0)continue;
      if(!chase&&fabsf(x)<9.8f&&d<0)continue;
      float at=z+d*1.22f;
      int l=chase?x>6&&x<54?2:0:fabsf(x)<24?2:0;
      float h=g(6.97,9.51);
      tree(m,g,v(x,.26f,at),h,g(3.16,4.17),j%7==2?Leaf:Blossom,l,v(g(-1,1),0,d*g(1.1,2.83)));
      if(j%2==0)lamp(m,v(x+2.7f,.26f,at+d*.27f));
      else if(d>0)bench(m,v(x+2.71f,.032f,5.475f));
      for(int i=0;i<5;i++)crown(m,g,v(x+(i-2)*1.24f,.62f,at),v(.72f,.476f,.75f),FineLeaf,28,.88f);
    }
    debris(m,g,v(0,.008f,z+3.54f*d),128,2.47f,13788);
  }
  grove(m,g,0,-2,37,173,13,221,FineLeaf,16);
  grove(m,g,0,-2,49,172,19,220,Leaf,28);
  grove(m,g,0,-2,chase?21:30,157,5,219,Leaf,5);
  grove(m,g,-82,-2,9,36,28,132,Leaf,15);
  debris(m,g,v(0,.005f,10),134,9,12445);
}
inline void turnStreet(Mesh& m,V shift,float angle){
  auto spin=[&](V p){return rotate(p,angle);};
  for(auto& pt:m.a){
    pt.p=q(spin(pt.p.xyz)+shift,pt.p.w);pt.n=q(spin(pt.n.xyz),pt.n.w);
  }
}
inline void street(Mesh& m,int cut){
  if(cut==1||cut==2){
    dorm(m,1,true);avenue(m,true);
    turnStreet(m,v(cut==2?6.38f:9.5f,0,-18),-kPi*.5f);
    for(int j=0;j<6;j++){
      m.place(v(cut==2?.53f:3.61f,.012f,6.43f*j+1),.45f*j-.96f);
      bicycle(m,j%2?Enamel:Garnet,false);
    }
    if(cut==2){
      m.place();bicycle(m,Enamel,true);
    }
  }else{
    dorm(m,2,cut==5);
    if(cut==5){
      Rng back{854};grove(m,back,65,9,-48,156,34,316,Leaf,14);
      for(int j=0;j<20;j++){
        float h=back(12,20);
        tree(m,back,v(8+j*4.39f,12,-38.51f),h,back(3.42f,5.2f),j%4?Leaf:Blossom,1);
      }
      grove(m,back,83,2,6,56,19,141,Blossom,11);
      m.box(v(0,10,-94),392,6,111,Hill);
    }
    if(cut==3||cut==5)avenue(m,false);
    if(cut==3||cut==4||cut==5){
      Rng g{823};
      for(float s:{-1.f,1.f})tree(m,g,v(8*s,13,-38),10,4,Blossom,2,v(-1.76f*s,0,0));
    }
  }
}
