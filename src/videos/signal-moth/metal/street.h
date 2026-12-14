#pragma once
#include "geometry.h"

// All three sockets share a spun brass rim, weather hood and recessed reflector.
inline void streetSignal(Mesh &m){
  Rng r{5291};
  m.action.w=0;
  V center=-Y*2.58f;
  m.box(center-Z*.44f,2.94,7.66,.89,Paint);
  m.box(center-Z*.44f,2.55,8.05,.89,Paint);
  m.box(center-Z*.83f,2.74,7.66,.6,Black);
  for(float s:{-1.f,1.f}){
    for(float t:{-1.f,1.f}){
      V p=center+X*s*1.275f+Y*t*3.83f;
      m.cyl(p-Z*.885f,p,.195,Paint,16);
    }
    m.cyl(center-X*1.4f+Y*s*3.91f,center+X*1.4f+Y*s*3.91f,.043,Copper);
    m.cyl(center+X*s*1.38f-Y*3.9f,center+X*s*1.38f+Y*3.9f,.045,Copper);
    m.cyl(center+Y*s*3.6f-Z*.78f,center+Y*s*4.52f-Z*.78f,.3,Steel,20);
    m.cyl(center+Y*s*4.3f-Z*.78f,center+Y*s*4.51f-Z*.78f,.42,Copper,24);
  }
  m.cyl(center+Y*4.54f-Z*.78f,center+Y*5.1f-Z*.78f,.17,Steel);
  m.cyl(v(-40,2.5,-.78),v(40,2.5,-.78),.19,Steel,24);
  m.cyl(v(0,-7,-.78),v(0,-24,-.78),.22,Steel,24);
  for(int i=0;i<3;i++){
    V o=-Y*(2.58f*i);
    m.box(o,2.57,2.49,.098,Black);
    m.box(o+Z*.05f,2.49,2.42,.09,Paint);
    m.cyl(o+Z*.1f,o+Z*.14f,1.175,Steel,96);
    m.band(o+Z*.18f,Z,1.145,1.01,.16,Copper,112);
    m.band(o+Z*.23f,Z,1.097,.956,.18,Black,112);
    m.ball(o+Z*.158f,v(.996,.996,.24),Lens,80,i);
    for(int j=0;j<16;j++){
      V a=o+polar(tau*(j+.5f)/16)*1.11f;
      m.cyl(a+Z*.25f,a+Z*.285f,.023,Steel,6);
    }
    for(float s:{-1.f,1.f}){
      for(float t:{-1.f,1.f}){
        V a=o+X*1.138f*s+Y*1.09f*t;
        m.cyl(a+Z*.09f,a+Z*.14f,.063,Copper,6);
        m.cyl(a+Z*.14f,a+Z*.148f,.04,Black,12);
        m.box(a+Z*.15f,.048,.012,.005,Steel);
      }
      for(int j=0;j<2;j++){
        V h=o+X*1.26f*s+Y*(j-.5f)*1.42f+Z*.06f;
        m.cyl(h-Y*.24f,h+Y*.24f,.077,Steel,12);
        m.cyl(h-Y*.036f,h+Y*.036f,.092,Copper,12);
      }
    }
    auto lip=[&](float t,float k,float rad){
      return o+polar(t)*rad+Z*(.15f+k*(.09f+1.14f*powf(sat((sinf(t)+.43f)/1.43f),.62f)));
    };
    for(int j=0;j<84;j++){
      float a=-.43f+(kPi+.86f)*j/84,b=a+(kPi+.86f)/84;
      for(float d:{1.17f,1.207f})
        m.smooth(lip(a,0,d),lip(a,1,d),lip(b,1,d),lip(b,0,d),polar(a),polar(b),d>1.18f?Paint:Black);
      m.quad(lip(a,1,1.17f),lip(b,1,1.17f),lip(b,1,1.207f),lip(a,1,1.207f),Steel);
      if(r()<.43f){
        auto p=lip(a,r(.4,1),1.21f);float size=r(.009,.027);
        m.ball(p,v(size,size*1.42f,size),Steel,6);
      }
    }
  }
  for(int i=0;i<7;i++){
    V o=v(r(-3,4),r(-10,13),r(-28,-5));
    float k=r(.001,.009),b=r(-.46,.46);
    auto cable=[&](float x){return o+X*x+Y*x*(b+x*k);};
    for(int j=-16;j<16;j++)m.cyl(cable(3*j),cable(3*j+3),.044,Black,5);
  }
  m.action.w=2;
  for(int i=0;i<84;i++){
    float w=r(4,14),h=r(16,70);
    V p=v(r(-95,95),-98,r(-110,-26));
    m.box(p+Y*((h+64)*.5f),w,h+64,8,Face,r());
    m.cyl(p+Y*(h+64),p+Y*(h+69),.078,Steel,5);
    m.ball(p+Y*(h+69),v(.095,.095,.095),Red,6);
    if(i%3==0)m.box(p+Z*4.1f+Y*(64+h*.72f),w*.07,h*.44,.15,i%2?Cyan:Amber);
  }
}
