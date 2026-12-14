#pragma once
#include "geometry.h"

// A common street plan and two families of wing lobes. The same parcel
// carries a building and all of its roof fittings through the entire fold.
inline V lobe(float u,float t,bool rear,float side){
  float a,b,x,d=std::sqrt(sat(1-u*u));
  if(!rear){
    x=4+101*u+1.1f*sinf(5*kPi*t)*u*u;
    a=-17-40*sinf(u*1.45f)+8*powf(u,11);
    b=a+(23+26*sinf(kPi*.84f*u)+12*u)*d+1.3f*sinf(11*kPi*u);
  }else{
    x=4+75*u-18*t*u;
    a=1-13*u;
    b=a+(25+35*sinf(kPi*.93f*u))*d+2*sinf(9*kPi*u)+24*expf(-sq((u-.66f)/.065f));
  }
  return v(side*x,rear?-1.8f:0,mix(a,b,t));
}
inline void district(Mesh &m,float side,bool rear,bool full){
  Rng r{rear?623u:2449u};
  float low=rear?9:-226,high=rear?234:9;
  auto street=[&](float u,float t){return v(side*(7.4f+158*u),-.18f,mix(low,high,t));};
  m.action.w=3;
  for(int i=0;i<96;i++)for(int j=0;j<22;j++){
    auto dot=[&](int a,int b){
      float s=a/96.f,t=b/22.f;
      m.mapped(street(s,t),Y,Wing,rear?-1:1,lobe(s,t,rear,side));
    };
    dot(i,j);dot(i+1,j);dot(i,j+1);dot(i+1,j);dot(i+1,j+1);dot(i,j+1);
  }
  for(int i=0;i<22;i++)for(int j=0;j<19;j++){
    float u=(i+.5f)/22,t=(j+.5f)/19;
    V a=street(u,t)+Y*.18f,b=lobe(u,t,rear,side);
    float w=r(4.3,6.8),h=r(12,55)*(i>1&&r()<.26?1.86f:1),d=r(7,11.9),k=r();
    float dist=simd::length((b-v(side*61,0,-27))*v(1,0,1.11));
    float clear=rear?ease(5,14,simd::length((b-v(side*36,0,25))*v(1,0,1))):ease(10,15,dist);
    float stripe=.42f+.58f*sq(sinf((u*.6+t)*10));
    float size=std::max(.028f,clear*(rear?.64f:1.f)*(.6f+.4f*sinf(t*kPi))*ease(1,.83f,u));
    float scaleY=(.036f+.079f*r())*size*stripe;
    m.link(a,b,v(.53f*size,scaleY,.158f*size));
    m.box(a+Y*h*.5f,w,h,d,Face,k);
    m.box(a+Y*h,w+.14f,.45f,d+.14f,Roof,k);
    m.box(a+Y*(h+.7f),.58f*w,1.1f,.65f*d,Face,.23f+k);
    if(i<3||k>.72){
      m.box(a+Y*(h+1.23f),.6f*w,.2f,.66f*d,k>.88?Amber:Steel);
      m.cyl(a+Y*h,a+Y*(h+6.1f),.093,Steel,5);
      m.box(a+Y*(h+6.1f),.24,.28,.24,Red);
      m.box(a+Y*(h*.5f)+X*(w*.501f)*side+Z*(d*.45f),.23,h,.21,k>.6f?Amber:Cyan,.64);
    }
    if(i<2 && full){
      for(int l=0;l<int(h/4);l++){
        m.box(a+Y*(l*4+.42f),w+.08f,.17f,d+.1f,Steel);
      }
      V door=a-X*side*w*.5f;
      m.box(door+Y*3.94f,.87,.45,d,Steel);
      m.box(door+Y*3.56f-X*side*.36f,.1,.22,d-.2f,k>.48?Amber:Cyan);
      m.box(door+Y*2.06f,.4,3.8,d-.18f,Black);
      m.box(door+Y*3.19f-X*side*.68f,1.72,.18,d*.79f,Black);
      m.box(door+Y*3.13f-X*side*1.45f,.21,.37,d*.79f,k>.58?Copper:Paint);
      for(int l=-4;l<=4;l++){
        m.box(door+Y*2.77f-X*side*.36f+Z*d*.097f*l,.24,.3,.24,White,.6);
      }
      for(int l=-3;l<=3;l++){
        m.box(door-X*side*.26f+Y*1.65f+Z*l*d*.125f,.1,2.65,.91f,k>.46f?Cyan:Amber,.1f+.15f*r());
        m.box(door-X*side*.4f+Y*1.36f+Z*l*d*.125f,.1,.072,.944f,Black);
      }
      V sign=door-X*side*.83f+Z*(d*.29f)+Y*r(7,12);
      m.box(sign,1.5,5.58,.36,Black);
      m.box(sign+Z*.19f,1.37,5.44,.12,Sign,k);
      m.box(sign+Z*.27f+Y*2.81f,1.56,.087,.26,k>.45?White:Amber);
      for(int j=0;j<5;j++){
        V p=door+Y*(5.2f+j*2.5f)-Z*(d*.32f);
        m.box(p,1,.81,1.4,Steel);
        m.cyl(p-X*.55f*side,p-X*.56f*side,.34,Black,8);
        m.cyl(p-X*.4f*side+Z*1.01f,p-X*.4f*side+Z*1.01f+Y*2.55f,.095,Copper,6);
      }
    }
  }
  // Tram power lines and elevated slip roads turn into the raised wing veins.
  m.link({},{},v(1,1,1),5);
  for(int j=0;j<=10;j++){
    float t=j/10.f;
    auto line=[&](float s){
      float p=t+.076f*sinf(kPi*s)*sinf(t*4);
      return lobe(s,p,rear,side)+Y*(.27f+.38f*sinf(kPi*s));
    };
    for(int i=0;i<42;i++){
      float u=i/42.f;
      V a=line(u),b=line(u+1/42.f);
      float w=(j==0||j==10)?.52f:.19f;
      m.cyl(a,b,w,Black,5);
      m.cyl(a+Y*w,b+Y*w,w*.34f,j%3?Gold:Cyan,5);
    }
  }
  if(!rear){
    V c=v(side*61,2.4f,-27);
    for(int l=0;l<4;l++){
      float radius=6.8f+1.37f*l;
      auto path=[&](float t){return c+v(radius*cosf(t)*side,sinf(t*2+l)*.72f,radius*.9f*sinf(t));};
      for(int j=0;j<88;j++){
        V a=path(tau*j/88),b=path(tau*(j+1)/88);
        m.beam(a,b,1.21f,.57f,Steel,Y);
        m.cyl(a+Y*.31f,b+Y*.31f,.105f,l%2?Gold:White,5);
        if(j%4==0)m.cyl(a,a-Y*4,.21,Copper,5);
      }
    }
    m.ball(c-Y*.61f,v(7.5,1.69,6.7),Black,40);
    m.ball(c,v(5.41,2.47,4.87),Pupil,48);
  }
}
inline void boulevard(Mesh &m,bool full){
  Rng r{14881};
  for(float s:{-1.f,1.f}){
    m.action.w=4;
    for(int j=0;j<144;j++)for(int i=0;i<8;i++){
      auto dot=[&](int l,int k){
        float t=l/144.f,u=k/8.f;
        V from=v(s*u*7.48f,0,-226+460*t);
        float z=-33+85*t;
        float rad=3.8f+3.41f*sinf(kPi*powf(t,.57f))-2.96f*powf(t,4);
        V to=v(s*rad*sinf(u*1.68f),rad*cosf(1.68f*u)+.4f,z);
        m.mapped(from,Y,Road,1,to);
      };
      dot(j,i);dot(j+1,i);dot(j,i+1);dot(j+1,i);dot(j+1,i+1);dot(j,i+1);
    }
    for(int j=-9;j<=9;j++){
      V o=v(6.75f*s,0,j*24+5),p=o+Y*7.64f;
      V tail=v(s*5.7f*(1-.73f*ease(5,10,j)),2.7f,o.z*.18f+9);
      m.link(o,tail,v(.66,.4,.19),3);
      m.cyl(o,p,.095,Steel,7);
      m.cyl(o,o+Y*1.61f,.164,Black,8);
      m.cyl(o+Y*.67f,o+Y*1.12f,.165,Amber,8);
      m.cyl(p,p-X*1.7f*s+Y*.4f,.079,Steel,7);
      m.box(p-X*1.93f*s+Y*.4f,1.33,.19,.42,Black);
      m.box(p-X*1.93f*s+Y*.29f,1.21,.09,.38,White,2);
      if(!full)continue;
      m.box(o+Y*3.2f,.32,.52,.22,Black);
      for(int k=-1;k<=1;k++)m.box(o+Y*(3.2f+k*.12f)+Z*.12f,.22,.037,.04,Cyan);
      if(j%2==0){
        m.box(o+Y*4.88f-X*1.1f*s,2.25,1.06,.22,Black);
        for(int k=0;k<3;k++) {
          V a=o+Y*4.88f-X*(.43f+k*.66f)*s+Z*.14f;
          m.cyl(a,a+Z*.04f,.255f,k==0?Red:Steel,16);
        }
      }
      for(int l=0;l<3;l++){
        auto cable=[&](float t){
          V a=p+Y*(1.15f+l*.32f);
          return a-X*13.5f*s*t-Y*(.74f+.22f*l)*sinf(kPi*t);
        };
        if(s>0)for(int k=0;k<18;k++)m.cyl(cable(k/18.f),cable((k+1)/18.f),.025,Black,4);
        m.cyl(p,p+Y*2,.057,Steel,5);
      }
    }
    if(full)for(int j=-45;j<=45;j++){
      V o=v(7.58f*s,0,j*5.f);
      float taper=1-.76f*ease(23,45,j);
      m.link(o,v(5.4f*s*taper,1,j*.92f+9),v(.32,.17,.175),3);
      m.box(o,2.07,.37,4.96,Pavement);
      for(float dir:{-1.f,1.f}){
        V pole=o-X*.94f*s+Z*1.55f*dir;
        m.cyl(pole+Y*.21f,pole+Y*1.04f,.055,Steel,6);
        m.cyl(pole+Y*.92f,pole+Y*1.01f,.059,White,6);
      }
      if(j%4)for(float y:{.51f,.98f})m.cyl(o-X*.94f*s+Y*y-Z*1.55f,o-X*.94f*s+Y*y+Z*1.55f,.039,Steel,6);

      m.box(o-X*s,.21,.51,4.92,Steel);
      if(j%3)m.box(o-X*1.11f*s+Y*.17f,.05,.089,3.85,Amber);
      if(r()<.4f) {
        m.box(o+Y*.74f,.9,1.28,.82,Paint);
        m.box(o+Y*1.34f,1,.14,.95,Copper);
      }
    }
  }
}
inline void thorax(Mesh &m){
  m.link({},{},v(1,1,1),5);
  m.ball(v(0,0,-14),v(8.6,6.31,14),Shell,40);
  m.ball(v(0,.7,-28),v(6.35,5.85,7.66),Steel,36);
  m.ball(v(0,4.3,-29),v(5.62,4.2,5.71),Pupil,48);
  for(int j=0;j<12;j++){
    float t=j/11.f;
    V o=v(0,0,-4+t*52),r=v(6,5.02f,5.14f)*(1.11f-.66f*t*t);
    m.ball(o,r,Shell,20);
  }
  for(float s:{-1.f,1.f}){
    m.ball(v(5.12f*s,2,-31),v(1.91f,3.39f,3.52f),Pupil,24);
    auto antenna=[&](float t){
      return v(s*(3+26*t+5*sinf(t*4.71f)),3+8*t+4*sinf(kPi*t),-31-34*t+6*t*t);
    };
    for(int j=0;j<44;j++){
      float t=j/44.f;V a=antenna(t),b=antenna(t+1/44.f);
      m.frustum(a,b,.64f-.44f*t,.63f-.44f*t,Copper,7);
      m.cyl(a+Y*.46f,b+Y*.46f,.117f,Gold,5);
      for(float side:{-1.f,1.f}){
        V tip=a+v(side*s*4.2f,1,-5-side*1.7f)*sinf(kPi*t);
        if(j>2)m.frustum(a,tip,.195f,.045f,side>0?Gold:Cyan,5);
      }
    }
    m.ball(antenna(1),v(.86,.86,.86),White,10);
    for(int j=0;j<3;j++){
      V a=v(4*s,-1,-22+6*j),b=a+v(6*s,-6,-7+4*j),c=b+v(6*s,-2,-8+8*j);
      m.cyl(a,b,.56f,Steel,8);m.cyl(b,c,.31f,Copper,8);
      m.cyl(c,c+v(1*s,-3,3),.18f,Gold,6);
    }
  }
}
inline void metropolis(Mesh &m,bool full){
  boulevard(m,full);
  for(float side:{-1.f,1.f}){
    district(m,side,false,full);district(m,side,true,full);
  }
  thorax(m);
}
