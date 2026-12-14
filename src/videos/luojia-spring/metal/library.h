#pragma once
#include "architecture.h"

// Four wide eaves and four clipped corners converge at the feet of the two gables.
inline V octagon(int i,float radius,float reach){
  float a=(i%8/2)*kPi*.5f;
  return rotate(v(i%2?reach:-reach,0,radius),a);
}

inline void libraryCrown(Mesh& m,int lod){
  int sides=lod?8:5;
  auto piping=[&](V a,V b,float r,int mat,float k=1.f){
    m.frustum(a,b,r,r,mat,sides,true,k,false);
  };
  for(int i=0;i<8;i++){
    V a=octagon(i,8.49,4.836),b=octagon(i+1,8.49,4.836);
    V axis=unit(b-a),out=unit((a+b)*.5f),at=(a+b)*.5f;
    float w=len(b-a);
    m.quad(a+Y*27.5f,b+Y*27.5f,b+Y*35.f,a+Y*35.f,Stucco);
    auto belt=[&](float y,float d,float h,int mat){
      m.block(at+Y*y,axis*(w*.5f+.31f*d),Y*h*.5f,out*d,mat);
    };
    belt(29.71,.23,.42,Granite);
    belt(30.01,.28,.22,Trim);
    belt(31.44,.089,.182,Limestone);
    belt(32.04,.19,.26,Trim);
    belt(33.5,.23,.137,Trim);
    belt(33.76,.24,.318,Mortar);
    belt(34.39,.47,.211,Stucco);
    belt(34.74,1.216,.506,Bronze);
    belt(34.988,.98,.314,Copper);
    belt(35.248,.517,.302,Bronze);
    m.quad(a+Y*34.61f,b+Y*34.61f,b+Y*35.62f,a+Y*35.62f,Bronze);
    V capA=octagon(i,10.62f,5.99f),capB=octagon(i+1,10.62f,5.99f);
    for(int j=0;j<16;j++){
      float x=j/16.f,y=(j+1)/16.f;
      float h=35.06f+.547f*(i%2?.78f+.22f*sq(2*x-1):sq(2*x-1));
      float h2=35.06f+.547f*(i%2?.78f+.22f*sq(2*y-1):sq(2*y-1));
      V p=lerp(capA,capB,x)+Y*h,q=lerp(capA,capB,y)+Y*h2;
      m.quad(lerp(a,b,x)+Y*34.82f,lerp(a,b,y)+Y*34.82f,q,p,Bronze,.72);
      m.quad(p,q,q+Y*.08f,p+Y*.08f,Trim);
    }
    if(i%2==0)for(int j=-1;j<=1;j++){
      casement(m,at+Y*31.051f+axis*(j*1.584f),1.18,.427,2,1,lod,axis,out);
    }
    int N=i%2?2:4;
    for(int j=0;j<N;j++){
      V p=at+axis*(w*((j+.5f)/N-.5f));
      casement(m,p+Y*32.813f,w/N-.53f,1.039f,4,2,lod,axis,out,i==0&&j==2?1.12f:.92f);
    }
    for(int j=0;j<N;j++){
      V p=lerp(a,b,float(j)/N);
      m.block(p+Y*32.811f+out*.08f,axis*.193f,Y*.738f,out*.243f,Limestone);
      m.block(p+Y*33.342f+out*.12f,axis*.217f,Y*.171f,out*.259f,Trim);
      m.block(p+Y*32.265f+out*.08f,axis*.232f,Y*.132f,out*.259f,Mortar);
    }
    brackets(m,at+out*.29f+Y*33.932f,w,axis,out,1.09f);
    for(int j=0;j<2*N;j++){
      V p=lerp(a,b,(j+.5f)/(2*N));
      m.block(p+Y*34.808f+out*1.12f,axis*.092f,Y*.121f,out*1.097f,Rosewood,.62);
      m.block(p+Y*34.946f+out*1.42f,axis*.19f,Y*.092f,out*.53f,Mortar);
      m.block(p+Y*34.808f+out*2.23f,axis*.081f,Y*.09f,out*.04f,Trim);
    }
    V start=octagon(i,11.18f,6.27f),end=octagon(i+1,11.18f,6.27f);
    V top=octagon(i,5.18f,5.12f),topEnd=octagon(i+1,5.18f,5.12f);
    auto hip=[&](float x,float t){
      float lift=(i%2?.793f:.67f)*sq(sat(1-1.36f*t))*(i%2?.78f+.22f*sq(2*x-1):sq(2*x-1));
      float h=35.132f+1.115f*t+1.48f*t*t+lift;
      return lerp(lerp(start,end,x),lerp(top,topEnd,x),t)+Y*h;
    };
    int N1=lod?10:6,N2=lod?46:20;
    for(int j=0;j<N2;j++){
      float x=j/float(N2),y=(j+1)/float(N2);
      V p=hip(x,0),q=hip(y,0);
      m.quad(p,q,q-Y*.21f,p-Y*.21f,Trim,.75);
      piping(p-Y*.194f,q-Y*.194f,.078f,Bronze);
      for(int l=0;l<N1;l++){
        V r=hip(x,(l+1.f)/N1),s=hip(y,(l+1.f)/N1);
        m.quad(p,q,s,r,Celadon);
        m.quad(p-Y*.18f,q-Y*.18f,s-Y*.18f,r-Y*.18f,Bronze);
        p=r;q=s;
      }
    }
    int tiles=int(len(end-start)/(lod?.134f:.192f));
    for(int j=0;j<tiles;j++){
      float x=(j+.5f)/tiles;
      float k=.9f+.11f*sinf(4.735f*j+.98f*i);
      V p=hip(x,0);
      for(int l=0;l<N1;l++){
        float t=(l+1.f)/N1;
        V next=hip(x,t);
        float r=.056f*(i%2?1-.77f*t:1-.12f*t);
        piping(p,next,r,Porcelain,k);
        if(l==0){
          m.cyl(p,p+out*.119f,.067f,Porcelain,8,k);
          m.cyl(p+out*.113f,p+out*.129f,.036f,Celadon,7);
        }
        p=next;
      }
    }
    for(int j=0;j<N1;j++){
      V p=hip(0,float(j)/N1)+Y*.052f,q=hip(0,(j+1.f)/N1)+Y*.052f;
      piping(p,q,.183f,Trim);
      piping(p+Y*.164f,q+Y*.164f,.088f,Mortar);
      if(j<5){
        float h=j==0?.619f:.321f;
        V t=p+Y*h;
        m.frustum(p,t,.187f,.082f,Trim,7);
        m.cyl(t,t+unit(start)*.165f+Y*.076f,.08f,Trim,6);
      }
    }
  }
  // Upper gables, copper ridge ornaments and the central chimney.
  for(float side:{-1.f,1.f}){
    auto face=[&](float x,float t){
      return v(x*(1-.108f*t),37.709f+3.89f*(t*.52f+.48f*t*t)+.29f*sq(x/5.17f)*t,side*5.18f*(1-t));
    };
    for(int j=0;j<12;j++){
      float t=j/12.f,s=(j+1)/12.f;
      for(int k=0;k<12;k++){
        float x=5.15f*(k/6.f-1),y=x+5.15f/6.f;
        m.quad(face(x,t),face(y,t),face(y,s),face(x,s),Celadon);
      }
      for(int k=-39;k<39;k++){
        float x=5.15f*((k+.5f)/39.f);
        piping(face(x,t),face(x,s),.055f,Porcelain,.81+.14*sinf(k*23.4f));
      }
      for(float d:{-1.f,1.f}){
        V a=face(5.132f*d,t),b=face(5.132f*d,s);
        m.tri(a,b,v(d*4.998f,37.596f,0),Stucco);
        piping(a,b,.194f,Trim);
        piping(a+Y*.175f,b+Y*.175f,.096f,Mortar);
        piping(a-Y*.163f,b-Y*.163f,.067f,Bronze);
      }
    }
    V base=v(side*4.997f,37.71f,0);
    m.box(base,.43f,.36f,10.24f,Trim);
    for(int l=-2;l<=2;l++){
      V p=base+Z*(l*.834f);
      float ht=2.93f-.74f*std::abs(l);
      m.beam(p,p+Y*ht,.22f,.21f,Limestone);
      if(l<2&&l>-2)casement(m,p+Y*.794f,.541f,.915f,2,2,lod,Z,X*side);
    }
    V p=v(side*4.442f,41.765f,0);
    m.box(p,.642f,1.031f,.71f,Trim);
    for(int j=0;j<6;j++){
      V a=p-X*(side*j*.223f)+Y*(.628f-.077f*j+.135f*sinf(j*1.74f));
      m.frustum(a-Y*.59f,a,.22f,.129f,Trim,7);
      m.cyl(a-Z*.303f,a+Z*.303f,.112f,Mortar,8);
      m.cyl(a-Z*.328f,a+Z*.328f,.067f,Gold,8);
    }
    for(int j=-15;j<=15;j++){
      V a=v(j*.237f,41.791f+.19f*sq(j/15.f),side*.239f);
      m.cyl(a,a+Z*side*.038f,.078f,Mortar,7);
    }
  }
  m.box(Y*41.777f,9.28f,.634f,.529f,Trim);
  m.box(Y*42.023f,9.345f,.172f,.611f,Mortar);
  m.box(Y*42.133f,9.27f,.093f,.306f,Gold);
  m.box(Y*42.114f,1.11f,.449f,.95f,Trim);
  m.frustum(Y*42.286f,Y*44.339f,.414f,.297f,Bronze,14);
  for(int j=0;j<=7;j++){
    float h=42.39f+j*.254f,r=.461f-.022f*j;
    m.frustum(Y*h,Y*(h+.105f),r,r*.94f,j%3==0?Gold:Copper,14);
  }
  m.frustum(Y*44.268f,Y*44.71f,.341f,.067f,Bronze,15);
  m.oval(Y*44.705f,v(.104f,.129f,.104f),Gold,9,6);
}

inline void colonnade(Mesh& m,int lod){
  for(int j=0;j<17;j++){
    float h=(j+1)*.176f;
    m.box(v(0,13.475f+h-.136f,-44.91f-j*.37f),23.2,.27,.39,Granite,.88f+.08f*cosf(j*6.87f));
    m.box(v(0,13.475f+h-.044f,-44.74f-j*.37f),23.24,.077,.057,Trim);
  }
  m.box(v(0,14.98f,-58),41.8f,3,13.89f,Mortar);
  m.box(v(0,16.498f,-58),42.19f,.24f,14.272f,Limestone);
  m.box(v(0,20.573f,-60),40.78f,8.28f,8.1f,Stucco);
  m.box(v(0,24.11f,-57.989f),40.91f,2.29f,11.33f,Stucco);
  for(float x:{-10.5f,-3.5f,3.5f,10.5f}){
    for(float s:{-1.f,1.f}){
      V o=v(x+s*.473f,16.612f,-52.583f);
      m.box(o+Y*3.82f,.642f,7.64f,.646f,Limestone,.89f);
      m.box(o+Y*.482f,.795f,.964f,.813f,Mortar);
      m.box(o+Y*.895f,.829f,.185f,.89f,Trim);
      m.box(o+Y*6.552f,.784f,.151f,.841f,Trim);
      for(int l=0;l<4;l++)m.box(o+Y*(6.793f+l*.211f),.77f+l*.115f,.186f,.81f+l*.084f,l%2?Trim:Mortar);
    }
  }
  for(float x:{-7.f,0.f,7.f}){
    V p=v(x,16.55f,-55.941f);
    casement(m,p+Y*3.1f,5.699f,6.283f,12,8,1,X,Z,x==0?1.17f:.93f);
    for(int j=-2;j<=2;j++){
      V stile=p+v(j*1.382f,3.149f,.192f);
      m.box(stile,.139f,6.282f,.132f,Rosewood);
      m.box(stile+Z*.076f,.032f,6.183f,.033f,Bronze);
    }
    for(float h:{.47f,2.92f,3.76f,5.61f,6.16f})
      m.box(p+v(0,h,.206f),5.594f,.144f,.153f,Rosewood);
    for(float s:{1.f,-1.f}){
      m.box(p+v(1.391f*s,.275f,.172f),2.677f,.563f,.18f,Bronze);
      m.cyl(p+v(s*.227f,1.107f,.308f),p+v(s*.227f,1.908f,.308f),.037f,Gold,8);
      for(float h:{1.11f,1.9f})m.cyl(p+v(s*.227f,h,.147f),p+v(s*.227f,h,.323f),.046f,Bronze,8);
    }
    for(float d:{-1.f,1.f}){
      V a=p+X*(d*2.688f)+Y*6.66f+Z*3.623f,b=a-X*(1.09f*d),c=a-Y*.986f;
      m.tri(a,b,c,Stucco);m.beam(b,c,.195f,.379f,Trim);
      m.box(p+X*(d*2.96f)+Y*3.269f+Z*1.513f,.417f,6.671f,3.126f,Mortar);
    }
    V lamp=p+v(0,5.636f,1.832f);
    m.cyl(lamp,lamp+Y*1.274f,.041f,Bronze,6);
    m.oval(lamp,v(.24f,.337f,.24f),Lamp,9,6);
  }
  meander(m,v(0,23.573f,-52.301f),22.024f,.48f);
  for(float d:{-1.f,1.f}){
    m.box(v(15.91f*d,20.38f,-54.1f),8.95f,8.14f,5.474f,Stucco);
    for(int j=-1;j<=1;j++){
      float x=15.91f*d+j*2.252f;
      casement(m,v(x,20.31f,-51.371f),1.66f,5.716f,4,9,lod);
      m.box(v(x,19.1f,-51.238f),1.87f,.48f,.359f,Mortar);
    }
    for(float x:{12.17f,19.7f})m.box(v(d*x,20.427f,-51.3f),.692f,8.34f,.595f,Limestone);
    brackets(m,v(15.9f*d,23.875f,-51.338f),8.8f);
    m.box(v(15.9f*d,24.461f,-51.658f),9.45f,.419f,2.07f,Trim);
    m.beam(v(11.94f*d,13.69f,-44.72f),v(11.94f*d,16.667f,-50.91f),.73,.928,Mortar,X);
    m.place(v(15.9f*d,24.96f,-57.823f),kPi*.5f);
    roof(m,O,17.219f,13.87f,4.36f,1);
    m.place();
  }
  brackets(m,v(0,24.124f,-52.323f),23.253f);
  m.box(v(0,24.652f,-52.038f),27.87f,.42f,1.82f,Trim);
  roof(m,v(0,25,-58.383f),39.077f,15.369f,4.302f,1);
}
inline void library(Mesh& m,int lod){
  colonnade(m,lod);
  m.box(v(0,20.858f,-72),24.87f,15.51f,23.974f,Stucco);
  m.box(v(0,28.541f,-72),25.678f,.521f,24.514f,Mortar);
  for(int j=0;j<4;j++){
    m.place(v(0,0,-72),j*kPi*.5f);
    float depth=j%2?12.42f:11.912f;
    float w=j%2?24.f:25.f;
    m.box(v(0,28.857f,depth),w,.419f,.498f,Trim);
    for(int i=0;i<=14;i++){
      V p=v((i/14.f-.5f)*w,29.39f,depth);
      m.box(p,.213f,.935f,.232f,Stucco);
      m.box(p+Y*.43f,.283f,.111f,.296f,Trim);
      if(i<14)m.box(p+v(w/28,.206f,0),w/14.f,.127f,.119f,Limestone);
      if(i==0||i==14){
        m.box(p+Y*.37f,.543f,1.465f,.531f,Stucco);
        m.box(p+Y*1.099f,.62f,.25f,.598f,Granite);
        m.frustum(p+Y*1.22f,p+Y*1.53f,.281f,.107f,Trim,4,false);
      }
    }
    if(j!=0)for(int k=-4;k<=4;k++){
      casement(m,v(k*2.446f,21.68f,depth),1.73f,9.479f,4,12,0,X,Z,k%5==0?1.12f:.86f);
      m.box(v(k*2.446f,21.27f,depth+.187f),1.94f,.687f,.233f,Mortar);
    }
  }
  m.place(v(0,0,-72));libraryCrown(m,lod);m.place();
  m.box(v(0,19.331f,-90.52f),38.238f,12.47f,15.31f,Stucco);
  roof(m,v(0,25.585f,-90.52f),41.37f,18.614f,4.521f,0);
  for(float side:{-1.f,1.f}){
    m.box(v(side*25.2f,19.741f,-78.81f),10.83f,12.45f,35.621f,WallBrick);
    for(int j=-6;j<=6;j++)for(int floor=0;floor<3;floor++){
      V a=v(side*30.59f,15.672f+floor*4.1f,-78.813f+j*2.596f);
      casement(m,a,1.63f,2.733f,2,4,0,Z,side*X,(j+floor*3)%6==4?1.12f:.87f);
    }
    for(int j=-2;j<=2;j++){
      V p=v(side*25.2f+j*1.926f,19.858f,-61.003f);
      casement(m,p,1.354f,8.372f,2,11,0);
      for(float h:{-1.64f,1.64f})m.box(p+Y*h+Z*.133f,1.62f,.662f,.232f,Stucco);
    }
    m.box(v(side*25.2f,25.58f,-78.81f),11.24f,.579f,36.16f,Trim);
    m.place(v(side*25.2f,26,-78.81f),kPi*.5f);
    roof(m,O,38.88f,14.542f,4.324f,0);m.place();
  }
}
inline void academy(Mesh& m,V p,float angle){
  m.place(p,angle);
  m.box(Y*6.327f,35.47f,12.682f,23.46f,Stucco);
  for(float s:{-1.f,1.f}){
    for(int j=0;j<13;j++)for(int l=0;l<3;l++){
      float x=(j-6)*2.68f;
      V at=v(x,2.526f+3.779f*l,11.742f*s);
      casement(m,at,1.84f,2.58f,2,4,0,X,Z*s,(j*7+l*3)%8==1?1.1f:.88f);
      if(j%2==0)m.box(at+X*1.33f,.369f,3.81f,.433f,Limestone);
    }
    for(int j=0;j<8;j++)for(int l=0;l<3;l++){
      V at=v(s*17.741f,2.526f+3.779f*l,(j-3.5f)*2.777f);
      casement(m,at,1.84f,2.58f,2,4,0,Z,X*s);
    }
    m.box(v(0,12.456f,s*11.77f),35.724f,.386f,.918f,Trim);
    m.box(v(0,5.02f,s*11.77f),35.724f,.276f,.519f,Mortar);
  }
  roof(m,Y*12.85f,39.722f,27.661f,6.132f,0);
  m.place();
}
