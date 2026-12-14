#pragma once
#include "hill.h"
#include "figures.h"

inline void concreteJetty(Mesh& m,V at,float yaw,float length,float width=1.41f){
  m.place(at,yaw);
  m.box(v(0,.456f,0),length,.258f,width,Pier);
  m.box(v(0,.586f,0),length,.029f,width+.013f,Granite);
  for(int j=0;j<=int(length/1.66f);j++){
    float x=(length*.5f-.21f)*(2*j/float(int(length/1.66f))-1);
    m.box(v(x,.083f,0),.31f,.68f,width*.96f,Pier,.52);
    m.box(v(x,.296f,0),.387f,.099f,width*.968f,Pier,.799);
  }
  m.place();
}

inline void eastLake(Mesh& m,int cut){
  Rng g{794};
  m.box(v(0,-.24f,-460),2214,.48,1242,Lake);
  ridge(m,g,v(0,-.58,-465),1890,24,51,680,Hill);
  ridge(m,g,v(0,-.23,-288),1390,12.71,23,805,Hill);
  ridge(m,g,v(0,-.36,-171),866,5.53,12,887,Hill);
  skyline(m,g,v(0,0,-376),1533,2,.282f);
  for(int j=-54;j<54;j++){
    float w=g(1,6),x=j*5.2f;
    V p=v(x,g(.19,.79),g(-164,-149));
    m.box(p,w,.152f,.212f,DarkStone);
    if(j%3==0)m.oval(p,v(.187f,.132f,.157f),Lamp,5,3,.54f);
  }
  if(cut!=8)return;
  concreteJetty(m,v(-7.38f,0,0),0,18.74f);
  concreteJetty(m,v(-6.66f,0,-9.03f),kPi*.5f,16.66f,1.17f);
  concreteJetty(m,v(4.063f,0,-17.92f),0,22.61f,1.13f);
  concreteJetty(m,v(14.84f,0,-9.03f),kPi*.5f,16.66f,1.13f);
  concreteJetty(m,v(19.843f,0,0),0,11.144f,1.41f);
  for(float x:{-6.6f,-3.08f,1.83f}){
    V p=v(x,.608f,.713f);
    m.cyl(p,p+Y*.243f,.067f,Pin,8);
    m.cyl(p+Y*.223f,p+Y*.256f,.095f,Pin,8);
  }
  for(float x:{-4.26f,-3.68f}){
    V p=v(x,.6f,.48f),q=p+Z*.43f;
    V a=p+Y*.381f;
    m.cyl(p,a,.031f,Steel,9);
    for(int i=1;i<=12;i++){
      float angle=kPi*i/12;
      V b=p+Y*.381f+Z*.215f+polar(angle,-Z,Y)*.215f;
      m.cyl(a,b,.031f,Steel,9);
      a=b;
    }
    m.cyl(a,q-Y*.75f,.031f,Steel,9);
  }
  for(int j=0;j<4;j++)m.cyl(v(-4.26f,.608f-j*.21f,.91f),v(-3.68f,.608f-j*.21f,.91f),.026f,Steel,8);
  m.place(v(-2.151f,.612f,.116f),-1.48f);bicycle(m,Enamel,false);m.place();
  student(m,v(-1.191f,.603f,-.226f),2.42f,1.031f,Indigo,Navy,Watching,false,true);
  student(m,v(-.531f,.603f,-.347f),2.103f,.952f,Cotton,Denim,Pointing,true);
  student(m,v(1.812f,.603f,.139f),1.647f,.97f,Ochre,Navy,Resting,true);
  student(m,v(-5.99f,.602f,.29f),2.26f,1.02f,Ochre,Denim,Camera,false);



  student(m,v(2.1f,.603f,-18.198f),3.14f,1.03f,Sage,Navy,Perched,false);
  student(m,v(1.24f,.603f,-18.251f),2.91f,.961f,Cotton,Navy,Resting,true);
  student(m,v(14.748f,.603f,-12.57f),1.73f,.971f,Cotton,Navy,Camera,true,true);
}
