#pragma once
#include "camera.h"
#include "gate.h"

inline void fleet(Mesh& m,int cut){
  Rng g{31879};
  const bool home=cut==10;
  View shot=camera(home?949.f:870.f,cut,1920,1080,0,1,0,0);
  auto add=[&](float x,float y,float distance,float width,int color){
    V ray=shot.dir.xyz+shot.up.w*(shot.right.xyz*(1.77778f*(2*x-1))+shot.up.xyz*(1-2*y));
    V center=shot.eye.xyz+ray*distance;
    float scale=distance*width*2*1.77778f*shot.up.w;
    size_t next=m.a.size();
    planeShape(m,11,O,-Z,X,scale,color);
    for(size_t j=next;j<m.a.size();j++)m.a[j].action=q(center,11);
  };
  if(home){
    add(.718f,.139f,33,.083f,Ivory);
    add(.843f,.224f,36,.079f,Paper);
    add(.568f,.309f,40,.049f,GoldPaper);
    add(.086f,.236f,65,.044f,Paper);
    add(.792f,.436f,57,.046f,Ivory);
    add(.902f,.027f,66,.04f,GoldPaper);
    add(.469f,.117f,52,.038f,Ivory);
    for(int j=0;j<47;j++){
      float x=g(-.21,1.23),y=g(-.072,.313)+.217f*(.5f-x);
      add(x,y,g(53,123),g(.008,.024),j%3==1?Ivory:j%3==0?Paper:GoldPaper);
    }
    for(int j=0;j<8;j++){
      float x=g(.59,1.22),y=g(.31,.51)-.21f*(x-.6f);
      add(x,y,g(32,72),g(.013,.032),j%2?Ivory:Paper);
    }
  }else{
    add(.181,.293,8.57,.089,Ivory);
    add(.799,.446,8.8,.081,GoldPaper);
    add(.339,.693,9.66,.063,Paper);
    add(.879,.237,11.9,.065,Paper);
    add(.114,.788,12.1,.068,GoldPaper);
    add(.24,.531,17.2,.067,Ivory);
    add(.657,.161,18.6,.049,Ivory);
    add(.591,.804,18.65,.059,Paper);
    for(int j=0;j<44;j++){
      float x=g(-.195f,1.195f),y=g(-.1f,1.19f);
      if(x>.345f&&x<.678f&&y<.61f)continue;
      add(x,y,g(15,35),g(.008,.028),j%3==0?GoldPaper:j%3==1?Ivory:Paper);
    }
  }
}
