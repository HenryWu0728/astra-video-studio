#pragma once
#include "garden.h"

inline void bicycle(Mesh& m,int frameColor,bool close){
  const float span=.306f;
  auto tube=[&](V p,V dest,float r,int mat){m.cyl(p,dest,r,mat,close?18:8);};
  for(float z:{-.182f,.914f}){
    V hub=v(0,.339f,z);
    m.band(hub,X,.346f,.311f,.039f,Rubber,48);
    m.band(hub,X,.317f,.293f,.032f,Steel,48);
    tube(hub-X*.087f,hub+X*.087f,.034f,Steel);
    for(int j=0;j<32;j+=close?1:2)
      tube(hub+X*(j%2?.062f:-.062f),hub+polar(tau*j/32,Y,Z)*.298f,close?.0016f:.0048f,Steel);
  }
  V head=v(0,.801f,-.054f),pedal=v(0,.316f,.463f),seat=v(0,.868f,.596f);
  tube(head,head+v(0,-.225,-.07),.029f,frameColor);
  tube(head-Y*.067f,seat-Y*.15f,.021f,frameColor);
  tube(head-v(0,.206,.06),pedal,.026f,frameColor);
  tube(pedal,seat,.027f,frameColor);
  m.oval(seat,v(.123,.043,.19),Leather,16,7);
  for(float s:{-1.f,1.f}){
    V hub=v(s*.052f,.339f,.914f);
    tube(hub,seat-Y*.125f,.014f,frameColor);
    tube(hub,pedal,.014f,frameColor);
    tube(v(s*.043f,.339f,-.182f),head-v(0,.195f,.054f),.017f,frameColor);
  }
  // Crank, chain and stand. The negative X face is visible from the jetty.
  V chainwheel=pedal-X*.094f, sprocket=v(-.082f,.339f,.914f);
  m.band(chainwheel,X,.105f,.08f,.017f,Steel,24);
  m.band(sprocket,X,.054f,.026f,.015f,Charcoal,18);
  tube(pedal-X*.14f,pedal+X*.14f,.034f,Charcoal);
  for(int j=0;j<5;j++){
    V end=chainwheel+polar(tau*j/5,Y,Z)*.094f;
    tube(chainwheel,end,.009f,StreetLight);
  }
  for(float side:{-1.f,1.f}){
    tube(chainwheel+Y*side*.106f,sprocket+Y*side*.055f,.008f,Charcoal);
    V p=pedal+X*side*.119f;
    V tip=p+side*v(0,.127f,.083f);
    tube(p,tip,.017f,Steel);
    m.box(tip+X*side*.053f,.124f,.03f,.084f,Rubber);
    m.box(tip+X*side*.115f,.006f,.013f,.065f,Ochre);
    tube(v(side*.088f,.746f,.629f),v(side*.088f,.746f,1.161f),.012f,StreetLight);
    tube(v(side*.07f,.342f,.916f),v(side*.088f,.746f,1.118f),.011f,StreetLight);
    tube(v(side*.07f,.342f,.916f),v(side*.088f,.746f,.761f),.011f,StreetLight);
    tube(v(side*.088f,.746f,.675f),seat-Y*.114f,.012f,frameColor);
    V fork=v(side*.032f,.273f,.605f);
    tube(pedal,fork,.016f,StreetLight);
    tube(fork,v(side*.196f,.016f,.739f),.011f,StreetLight);
    m.box(v(side*.196f,.014f,.739f),.044f,.025f,.051f,Rubber);
  }
  for(int j=0;j<5;j++)tube(v(-.088f,.746f,.651f+j*.126f),v(.088f,.746f,.651f+j*.126f),.009f,Steel);
  m.box(v(0,.718f,1.163f),.092f,.058f,.024f,Garnet);
  for(float z:{-.182f,.914f}){
    V center=v(0,.339f,z);
    for(int j=0;j<21;j++){
      float start=z<0?-.86f:-1.55f;
      V p=center+polar(start+j*.117f,Y,Z)*.364f;
      V q=center+polar(start+(j+1)*.117f,Y,Z)*.364f;
      m.beam(p,q,.014f,.066f,frameColor,X);
    }
  }
  V stem=v(0,1.105f,0);
  tube(head,stem,.021f,Steel);
  m.band(head+Y*.033f,Y,.027f,.019f,.031f,Charcoal,16);
  for(float s:{-1.f,1.f}){
    auto curve=[&](float t){return v(span*s*t,1.105f+.074f*ease(.19,.72,t),.093f*sq(t));};
    int rings=close?72:13,sides=close?48:9;
    auto sample=[&](int i,int j){
      float t=float(i)/rings;
      V axis=unit(curve(t+.0005f)-curve(t-.0005f));
      V n=unit(cross3(axis,Z)),u=cross3(axis,n);
      V normal=polar(j*tau/sides,n,u);
      m.vert(curve(t)+normal*.014f,normal,Steel);
    };
    for(int i=0;i<rings;i++)for(int j=0;j<sides;j++){
      sample(i,j);sample(i+1,j);sample(i+1,j+1);sample(i+1,j+1);sample(i,j+1);sample(i,j);
    }
    V prev=curve(1);
    V dir=unit(v(s,0,.41f)),a=prev-dir*.126f;
    tube(a,prev,.019f,Leather);
    for(int i=0;i<19;i++){
      V p=a+dir*(i*.0066f);
      tube(p,p+dir*.0012f,.01942f,Bronze);
    }
    tube(a-dir*.008f,a,.021f,Steel);
    tube(prev,prev+dir*.006f,.021f,Steel);
    tube(a-dir*.033f,a-dir*.019f,.019f,Charcoal);
    V lever=a-Z*.069f;
    tube(a-dir*.025f,lever,.011f,Bronze);
    tube(lever,lever+dir*.103f,.0066f,Steel);
    m.oval(lever+dir*.103f,v(.01,.01,.01),Steel);
    V f=lever;
    for(int i=0;i<26;i++){
      float t=(i+1)/26.f;
      V q=lerp(lever,head-Y*.13f,t)-v(.172f*s,.01f,.181f)*sinf(t*kPi);
      tube(f,q,.0031f,Rubber);f=q;
    }
  }
  tube(stem-X*.034f,stem+X*.034f,.026f,Steel);
  m.oval(stem+Y*.021f,v(.014,.011,.014),Bronze);
  V bell=v(-.123f,1.168f,.015f);
  tube(bell-Y*.052f,bell,.011f,Steel);
  tube(bell-Y*.009f,bell,.045f,Bronze);
  tube(bell,bell+Y*.003f,.044f,Gold);
  int sides=close?80:14;
  tube(bell-v(.008f,.005f,0),bell+v(.052f,-.01f,.024f),.0031f,Bronze);
  int steps=close?32:5;
  auto dome=[&](int x,int y){
    V n=polar(kPi*.5f*y/steps,polar(tau*x/sides,X,Z),Y);
    m.vert(bell+Y*.003f+n*v(.045,.041,.045),unit(n*v(1,1.097f,1)),Steel);
  };
  for(int i=0;i<sides;i++)for(int j=0;j<steps;j++){
    dome(i,j);dome(i+1,j);dome(i,j+1);dome(i,j+1);dome(i+1,j);dome(i+1,j+1);
  }
  m.oval(bell+v(.052,-.01,.024),v(.018,.008,.014),Rubber,22,9);
  for(int j=-2;j<=2;j++){
    V p=bell+v(.052f+j*.0043f,-.008f,.024f);
    tube(p-Z*.011f,p+Z*.011f,.0011f,Charcoal);
  }
  m.cyl(bell+Y*.043f,bell+Y*.047f,.009f,Bronze,20);
  m.cyl(bell+Y*.046f,bell+Y*.049f,.006f,Gold,20);
  V basket=v(0,.94f,-.274f);
  m.box(basket-Y*.122f,.353,.013,.236,Leather);
  for(int i=0;i<16;i++){
    float t=i/15.f;
    V a=basket+Y*(.227f*t-.118f);
    V x=X*(.174f+.052f*t),z=Z*(.115f+.028f*t);
    for(float s:{1.f,-1.f}){
      tube(a-x+z*s,a+x+z*s,.006f,Basket);
      tube(a-z+x*s,a+z+x*s,.006f,Basket);
    }
  }
  for(float s:{-1.f,1.f}){
    for(int j=-9;j<=9;j++)
      tube(basket+v(j*.019f,-.119f,.116f*s),basket+v(j*.025f,.108f,.141f*s),.004f,Leather);
    for(int j=-6;j<=6;j++)
      tube(basket+v(.171f*s,-.119f,j*.019f),basket+v(.225f*s,.108f,j*.024f),.004f,Leather);
  }
  if(close){
    m.block(basket+v(.058,.084,-.013),v(.102,-.018,0),v(.024,.135,-.026),v(0,.005,.021),Ivory);
    for(float s:{-1.f,1.f})m.block(basket+v(.058,.084+s*.0055,-.013+s*.023),v(.105,-.018,0),v(.024,.139,-.026),v(0,.00051,.0022),Enamel);
    Rng g{107};
    spray(m,g,basket+v(.102,.034,0),basket+v(.228,.41,.022),.026,10);
    spray(m,g,basket+v(.011,.05,0),basket+v(.062,.278,-.033),.031,7);
    spray(m,g,basket-v(.04,.01,0),basket+v(-.132,.204,-.078),.023,7);
  }
}
