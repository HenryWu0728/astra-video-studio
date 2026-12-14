#pragma once
#include "mesh.h"

// Heights are in metres. The local +Z axis faces the horizon.
enum Pose { Watching, Pointing, Perched, Resting, Camera, Talking, Walking };
inline void student(Mesh& m,V at,float facing,float scale,int top,int pants,Pose pose,bool longHair,bool backpack=false,bool distant=false){
  m.place(at,facing);
  bool sitting=pose==Perched||pose==Resting;
  int sides=distant?6:12;
  auto ball=[&](V p,V r,int mat,float tone=1.f){
    m.oval(p*scale,r*scale,mat,sides,distant?4:7,tone);
  };
  auto joint=[&](V p,V r,float a,float b,int mat,float k=1.f){
    m.frustum(p*scale,r*scale,a*scale,b*scale,mat,sides,true,k,false);
  };
  auto garment=[&](V p,V r,V a,V b,int mat){
    for(int j=0;j<sides;j++){
      V n=polar(tau*j/sides,X,Z),t=polar(tau*(j+1)/sides,X,Z);
      m.smooth((p+a*n)*scale,(r+b*n)*scale,(r+b*t)*scale,(p+a*t)*scale,n,t,mat);
    }
  };
  V hip=Y*(sitting?.092f:.929f);
  V chest=hip+v(0,.387f,pose==Resting?-.138f:sitting?.041f:pose==Camera?.066f:.017f);
  V neck=chest+v(0,.154f,.009f),head=neck+v(0,.141f,.035f);
  float width=longHair?.161f:.185f;
  auto swing=[&](V pivot,int code,float side){
    if(pose==Walking)m.action=q(rotate(pivot*scale,facing)+at,code+(side>0?1.f:0.f)+(facing<0?6.f:0.f));
  };
  swing(hip,18,-1);
  for(float d:{1.f,-1.f}){
    swing(hip,14,d);
    V a=hip+X*d*.09f;
    V knee=a+v(.035f*d,-.416f,.016f+d*.078f);
    V ankle=v(d*(pose==Camera?.21f:.139f),.087f,d*(pose==Camera?.167f:.099f));
    if(sitting){
      knee=a+v(.039f*d,-.031f+.047f*d,.423f);
      ankle=knee+v(.017f*d,-.413f,.102f+d*.107f);
    }
    joint(a,knee,.107f,.081f,pants);
    ball(knee,v(.081f,.093f,.087f),pants);
    joint(knee,ankle+Y*.067f,.083f,.063f,pants);
    joint(ankle+Y*.096f,ankle,.048f,.043f,Cotton);
    ball(ankle+v(0,-.029f,.048f),v(.064f,.056f,.142f),Navy);
    ball(ankle+v(0,-.063f,.046f),v(.068f,.025f,.147f),Cotton,.73);
    if(!distant)joint(ankle+Y*.116f,ankle+Y*.061f,.072f,.065f,pants,.832f);
  }
  swing(hip,18,-1);
  ball(hip,v(.172f,.137f,.131f),pants);
  V waist=lerp(hip,chest,.429f);
  garment(hip-Y*.066f,waist,v(.212f,1,.155f),v(.164f,1,.118f),top);
  garment(waist,chest,v(.164f,1,.118f),v(width+.019f,1,.147f),top);
  garment(chest,chest+Y*.104f,v(width+.019f,1,.147f),v(.184f,1,.122f),top);
  ball(chest+Y*.081f,v(width+.046f,.085f,.127f),top);
  joint(neck-Y*.061f,neck+Y*.139f,.073f,.058f,Skin);
  joint(neck-Y*.021f,neck+Y*.032f,.104f,.096f,top,.84);
  if(backpack){
    V bag=chest+v(0,-.131f,-.19f);
    ball(bag,v(.18f,.266f,.122f),pants);
    ball(bag+v(0,-.099f,-.074f),v(.159f,.115f,.069f),Leather);
    for(float d:{-1.f,1.f}){
      V loop=chest+v(.127f*d,.149f,.013f);
      joint(loop,bag+v(.109f*d,.137f,0),.022f,.019f,Leather);
      joint(loop,chest+v(.139f*d,-.131f,.081f),.023f,.019f,pants);
    }
  }
  ball(head,v(.096f,.124f,.104f),Skin);
  ball(head+v(0,-.047f,.039f),v(.083f,.081f,.075f),Skin);
  ball(head+v(0,-.006f,.106f),v(.018f,.021f,.021f),Skin);
  ball(head+v(0,.037f,-.019f),v(.111f,.115f,.129f),Hair);
  ball(head+v(0,-.023f,-.053f),v(.103f,.098f,.087f),Hair);
  if(longHair){
    ball(head+v(0,-.093f,-.093f),v(.134f,.174f,.093f),Hair);
    V tie=head+v(0,.004f,-.134f);
    if(pose!=Walking)m.action={0,0,0,13};
    for(int i=0;i<7;i++){
      V a=tie+X*((i-3)*.017f);
      for(int j=1;j<=6;j++){
        float t=j/6.f;
        V b=tie+v((i-3)*.017f+.196f*t*t,-.362f*sq(t)+.035f*t*sinf(i*6.57f),-.229f*t+.044f*sinf(t*4+i*.43f));
        joint(a,b,.028f-.013f*t,.027f-.021f*t,Hair,.89f+i*.034f);a=b;
      }
    }
    m.action={0,0,0,0};
  }
  for(float d:{-1.f,1.f}){
    V shoulder=chest+v(width*d,.073f,0);
    V elbow=shoulder+v(.079f*d,-.304f,-.063f),wrist=elbow+v(-.047f*d,-.247f,.083f);
    swing(shoulder,16,d);
    bool pointing=pose==Pointing&&d<0;
    if(pointing){
      elbow=shoulder+v(-.144f,.082f,.267f);wrist=elbow+v(-.096f,.157f,.208f);
      m.action=q(rotate(shoulder*scale,facing)+at,12);
    }else if(pose==Perched){
      elbow=shoulder+v(.069f*d,-.254f,.196f);wrist=elbow+v(-.082f*d,-.109f,.239f);
    }else if(pose==Resting){
      elbow=shoulder+v(.084f*d,-.276f,-.113f);wrist=elbow+v(.049f*d,-.224f,-.089f);
    }else if(pose==Camera){
      elbow=shoulder+v(.104f*d,-.146f,.25f);wrist=head+v(.102f*d,-.049f,.221f);
    }else if(pose==Talking&&d>0){
      elbow=shoulder+v(.106f,-.276f,.062f);wrist=elbow+v(.025f,.114f,.226f);
    }
    V hand=wrist+unit(wrist-elbow)*(pose==Resting?.021f:.064f);
    ball(shoulder,v(.085f,.079f,.089f),top);
    joint(shoulder,elbow,.084f,.066f,top);
    ball(elbow,v(.069f,.072f,.065f),top);
    joint(elbow,wrist,.067f,.047f,top);
    ball(hand,v(.043f,.055f,.055f),Skin);
    if(pointing)joint(hand,hand+unit(wrist-elbow)*.134f,.016f,.01f,Skin);
    m.action={0,0,0,0};
  }
  if(pose==Camera){
    V p=head+Z*.219f;
    m.box(p*scale,scale*.218f,scale*.137f,scale*.096f,Navy);
    joint(p,p+Z*.162f,.054f,.063f,Charcoal);
  }
  m.place();
}
