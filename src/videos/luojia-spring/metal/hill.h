#pragma once
#include "library.h"
#include "square.h"

inline void ridge(Mesh& m,Rng& g,V center,float width,float height,float depth,int count,int material){
  float phase=g(0,tau);
  auto point=[&](int j){
    float x=width*(float(j)/count-.5f);
    float h=height*(.61f+.19f*sinf(.047f*x+phase)+.172f*sinf(x*.021f+1.7f*phase)
      +.061f*sinf(.085f*x+3.31f)+.052f*sinf(.147f*x+phase)+g(-.037,.037));
    return center+v(x,h,depth*(.16f*sinf(x*.08f)+g(-.13,.13)));
  };
  V last=point(0);
  for(int j=1;j<=count;j++){
    V p=point(j);
    for(float d:{1.f,-1.f}){
      V a=v(last.x,center.y-3,center.z+d*depth),b=v(p.x,center.y-3,center.z+d*depth);
      m.quad(last,p,b,a,material,g(.943,1.001));
    }
    last=p;
  }
}
inline void skyline(Mesh& m,Rng& g,V center,float width,int rows,float scale){
  for(int j=0;j<rows;j++){
    for(float x=-width*.5f;x<width*.5f;){
      float w=g(8,21)*scale,d=g(9,19)*scale;
      float k=.68+.32*cosf(x*.051f+j*.948f);
      float h=scale*(g(12,25)+k*g(13,46)+sq(g())*22);
      V p=center+v(x,h*.5f,g(-11,11)-26.f*j);
      int mat=g()<.53?Skyline:CityGlass;
      float tone=g(.47,1.03);
      m.box(p,w,h,d,mat,tone);
      if(g()>.43){
        float r=g(.12,.27)*w;
        m.box(p+Y*(h*.5f),w*.74f,r*2,d*.75f,mat,.65f*tone);
        if(g()>.67)m.cyl(p+Y*h*.5f,p+Y*(h*.5f+12.f*scale),.197f*scale,Bronze,5);
      }else{
        for(float side:{-1.f,1.f})m.box(p+X*(w*.479f*side),w*.098f,h*1.03,d*1.032,Stucco,.42f*tone);
      }
      x+=w+g(3,29)*scale;
    }
  }
}
inline void luojia(Mesh& m,int cut){
  dorm(m,0,true);
  library(m,1);
  Rng g{59336};
  m.box(v(0,5,-82),252,16.87,96,Lawn);
  m.box(v(0,13.38f,-39.2f),188,.232f,12.36f,Walk);
  m.box(v(0,13.417f,-45),34,.099f,4.87f,Walk);
  m.box(v(0,13.442f,-63),88,.072f,2.73f,Walk);
  for(float side:{-1.f,1.f}){
    academy(m,v(side*62,13.43f,-61),side*-.10f);
    for(int j=0;j<6;j++){
      float x=(16.2f+j*9.9f)*side;
      V p=v(x,13.5f,-42.9f);
      m.box(p,7.8f,.551f,3.911f,Mortar);
      m.box(p+Y*.239f,8.06f,.116f,4.073f,Trim);
      m.box(p+Y*.289f,7.62f,.172f,3.56f,Lawn);
      tree(m,g,p+Y*.35f,g(6.7,9.6),g(3.3f,4.3f),j%2?Leaf:Blossom,0);
      lamp(m,p+v(-side*4.74f,0,1.8f));
      for(int k=0;k<11;k++)crown(m,g,p+v(g(-3.7,3.7),.76f,g(-1.53,1.53)),v(1.1,.62,.97),FineLeaf,20,.82);
    }
    for(int j=0;j<24;j++){
      V o=v(g(34,43)*side,13.42f,g(-100,-51));
      bool cedar=g()>.62;
      tree(m,g,o,cedar?g(13,18):g(7,12),cedar?g(1.87,3.1):g(3.4,5.2),cedar?FineLeaf:g()>.29?Leaf:Blossom,0);
    }
    for(float x:{23.f,27.f,31.f})tree(m,g,v(x*side,13.44f,g(-56,-48)),g(9,12.4),g(1.58,2.3),FineLeaf,1);
    for(float x:{30.f,60.f,86.f})academy(m,v(x*side,10.2f,-124),side*g(-.1,.2));
    grove(m,g,side*98,6,-39,39,129,272,Leaf,23);
    grove(m,g,side*84,3,-27,27,106,134,Blossom,17);
  }
  {
    publicSquare(m);
    m.box(v(0,-.25f,13),198,.423f,33,Road);
    for(float z:{3.9f,15.4f})for(int i=-13;i<=13;i++){
      if(i==0&&z<6)continue;
      tree(m,g,v(i*6.94f,0,z),g(7.2,11.28),g(3.7,5.417),g()>.91?Leaf:Blossom,0);
    }
    grove(m,g,0,-1,23,187,12,368,Blossom,13);
    grove(m,g,0,-1,32,184,9,183,Leaf,8);
    for(int j=-13;j<=13;j++){
      tree(m,g,v(j*6.91f,-.1f,g(33,38)),g(10.8f,14.7f),g(4,5.3),Blossom,abs(j+5)<4?1:0);
    }
  }
  grove(m,g,0,4,-127,342,51,658,Leaf,21);
  for(int j=-22;j<=22;j++)tree(m,g,v(j*5.81f,10.3f,g(-111,-99)),g(13.f,21.87f),g(3.84f,5.213f),j%3==0?FineLeaf:Leaf,0);
  grove(m,g,0,3,-103,256,33,399,FineLeaf,17);
  grove(m,g,0,10,-101,153,13,164,Blossom,12);
  ridge(m,g,v(0,2,-182),745,21,45,738,Hill);
  ridge(m,g,v(0,-1,-274),1330,22,20,435,Hill);
  skyline(m,g,v(0,2,-379),1520,3,.69);
  ridge(m,g,v(0,1,-440),1900,47,67,816,Hill);
  m.box(v(0,-.65,-230),1500,1.2f,487,Glass);
}
