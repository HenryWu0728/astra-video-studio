#pragma once
#include "architecture.h"
#include "garden.h"
inline void arch(Mesh& m,int lod){
  float radius=2.44f,spring=7.93f,thick=7.4f;
  for(float s:{1.f,-1.f}){
    m.box(v(s*5.64f,7.54f,-3.7f),6.4f,15.08f,thick,Stucco);
    m.box(v(s*5.64f,.57f,-3.72f),6.405f,1.154f,7.55f,Mortar);
    m.box(v(s*3.94f,7.555f,.06f),2.96f,15.11f,.174f,Limestone,.881);
    m.box(v(s*5.37f,7.5f,.235f),.38f,15,.49f,Trim,.945);
    m.box(v(s*5.37f,.864f,.263f),.56f,1.73f,.56f,Mortar);
    m.box(v(s*7.76f,7.42f,.052f),2.24f,14.84f,.134f,Stucco);
    m.box(v(s*6.01f,7.54f,.005f),1.322f,15,.107f,WallBrick);
    for(int i=0;i<4;i++)casement(m,v(s*6.043f,2.66f+3.43f*i,.074f),1.025f,1.563f,3,4,lod);
    casement(m,v(s*1.77f,12.464f,.133f),.754f,1.46f,2,4,lod);
    if(lod)meander(m,v(7.743f*s,14.22f,.14f),2.19f,.432f);
    m.box(v(s*8.587f,7.48f,-.039f),.51f,15,.55f,Trim,.926f);
  }
  m.box(v(0,12.75f,-3.7f),4.901f,4.66f,thick,Limestone,.88);
  for(float dir:{1.f,-1.f}){
    V offset=v(0,0,dir==1?.139f:-7.467f);
    auto point=[&](float j,float r){
      float t=kPi*j/38;
      return v(-cosf(t)*r,spring+sinf(t)*r,0);
    };
    for(int i=0;i<38;i++){
      V a=point(i,radius),b=point(i+1,radius);
      V x=a,y=b;x.y=y.y=10.46f;
      m.quad(a+offset,x+offset,y+offset,b+offset,Limestone,.885f);
      V c=point(i,radius+.54f),d=point(i+1,radius+.54f);
      V p=offset+Z*dir*.047f;
      m.quad(p+a,p+c,p+d,p+b,Trim,i%2?.921f:.87f);
      m.quad(a+p,b+p,b+offset,a+offset,Granite);
      if(dir==1)m.quad(a+p,a-Z*7.515f,b-Z*7.515f,b+p,Mortar);
      m.cyl(p+a,p+b,.102f,Trim,8);
      m.cyl(p+c,p+d,.053f,Mortar,7);
      if(lod){
        V mid=p+(a+b+c+d)*.25f;
        m.gem(mid,unit(b-a)*.167f,unit(c-a)*.156f,Z*dir*.092f,Trim);
      }
    }
  }
  m.box(v(0,12.73f,.053f),4.91f,4.71f,.16f,Limestone,.891f);
  for(float s:{1.f,-1.f}){
    V p=v(s*2.468f,3.971f,.144f);
    m.box(p,.254f,8,.235f,Trim);
    m.box(v(s*2.522f,.68f,.19f),.384f,1.36f,.34f,Mortar);
    m.box(v(s*2.514f,7.85f,.19f),.62f,.242f,.482f,Trim);
    m.beam(v(0,11.36f,.241f),v(s*2.56f,9.83f,.235f),.113f,.129f,Trim);
    m.box(v(s*2.432f,4.28f,-3.74f),.12f,8.54f,7.4f,WallBrick);
  }
  m.oval(v(0,12.56f,.145f),v(.354f,.354f,.072f),Granite);
  m.band(v(0,12.56f,.212f),Z,.375,.283,.11,Trim);
  m.box(v(0,14.96,-3.74),17.95,.311,7.94,Trim);
  m.box(v(0,15.204,-3.74),17.79,.19,7.74,Granite);
  m.box(v(0,16.68,-3.69),11.826,3.42,7.76,Stucco);
  m.box(v(0,16.51,.236),11.698,2.5,.153,WallBrick);
  for(int i=-2;i<=2;i++){
    casement(m,v(i*2.266f,16.444,.344f),1.985f,1.956f,5,4,lod,X,Z,i==1?1.12f:.87f);
    m.box(v(i*2.266f+1.11f,16.64,.424f),.247f,2.86f,.422f,Trim);
  }
  m.box(v(-5.623f,16.64,.424f),.282f,2.86f,.422f,Trim);
  m.box(v(0,17.73f,.379f),12.04f,.46f,.371f,Mortar);
  if(lod)meander(m,v(0,17.663f,.573f),11.464f,.286f);
  brackets(m,v(0,17.84f,.412f),11.9f,X,Z,.82f);
  brackets(m,v(0,17.84f,-7.692f),11.9f,X,-Z,.82f);
  for(float s:{-1.f,1.f}){
    brackets(m,v(5.88f*s,17.87,-3.69),7.63f,Z,X*s,.8f);
    for(int j=0;j<3;j++)casement(m,v(5.914f*s,16.622f,-1.22f-j*2.44f),1.91f,1.78f,5,4,lod,Z,X*s);
  }
  roof(m,v(0,18.39f,-3.69f),15.61f,10.49f,3.92f,lod);
}
inline void hall(Mesh& m,int lod){
  m.box(v(0,6.29,-4.14),30.8,12.59,6.96,WallBrick);
  for(int j=-5;j<=5;j++){
    float x=j*2.772f;
    for(int i=0;i<3;i++){
      V p=v(x,3.74f+3.473f*i,-.627f);
      casement(m,p,1.304f,i?.1f+1.73f:2.17f,4,5,lod,X,Z,(i+j*9)%5==1?1.27f:.93f);
      if(lod)for(float d:{-1.f,1.f}){
        if(j%3==0&&i==1)continue;
        V hinge=p+X*.731f*d+Z*.167f;
        V dir=unit(v(.632f*d,0,((i+j)%3?1.f:.231f)));
        m.block(hinge+dir*.259f,dir*.266f,Y*.915f,unit(cross3(dir,Y))*.034f,Rosewood);
        for(int l=0;l<7;l++)m.block(hinge+dir*.257f+Y*((l-3)*.24f)+Z*.048f,dir*.248f,Y*.028f,Z*.027f,Garnet);
      }
    }
    m.box(v(x+1.367f,6.27,-.628f),.293f,12.55f,.228f,Stucco);
  }
  m.box(v(0,1.13f,-.708f),30.81f,2.27f,.38f,Mortar);
  for(int i=0;i<4;i++)m.box(v(0,2.24f+i*3.413f,-.61f),30.82f,.238f,.319f,Trim,.88f);
  m.box(v(0,12.636f,-3.99f),30.79f,.23f,7.12f,Trim);
  for(int j=0;j<145;j++){
    float x=-15.33f+j*.212f;
    V a=v(x,13.341f,-1.513f),b=v(x,12.368f,.172f);
    m.beam(a,b,.11f,.218f,Celadon,X);
    m.cyl(a+Y*.078f,b+Y*.071f,.081f,Porcelain,6);
  }
  m.box(v(0,13.36,-1.52),30.72,.206,.255,Trim);
  m.box(v(0,12.38,.016),30.72,.179,.28,Trim);
}
inline void passage(Mesh& m,int lod){
  for(int j=0;j<4;j++){
    V p=v(0,0,-7.49f-j*6.473f);
    for(float s:{1.f,-1.f}){
      V o=p+v(s*5.61f,7.336f,-3.168f);
      m.box(o,5.7f,14.661f,6.447f,WallBrick);
      m.box(o+v(0,7.33,0),6.033f,.217f,6.5f,Trim);
      m.box(o+v(0,7.62,0),5.811f,.382f,6.49f,Limestone);
      m.box(o+v(-s*2.811f,0,-3.135f),.365f,14.65f,.38f,Stucco);
      for(int k=0;k<4;k++){
        float level=2.678f+3.024f*k;
        m.box(v(s*2.762f,level-.03f,o.z),.26f,.243f,6.46f,Trim,.86f);
        if(k<=j&&!(j==3&&k==3))continue;
        for(int i=0;i<2;i++){
          V a=v(s*2.735f,level+1.69f,o.z+1.53f-i*3.08f);
          if(j==3){
            casement(m,a+Y*.663f,1.514f,.588f,4,2,lod,Z,-X*s);
            continue;
          }
          casement(m,a,1.474f,1.91f,4,5,lod,Z,-X*s,i==j%3?1.13f:.877f);
          if(i==0){
            m.box(a-Z*1.49f,.24f,3.42f,.32f,Limestone,.831f);
            m.box(a-Z*1.49f-Y*1.144f-X*.244f*s,.423f,.533f,.29f,Bronze);
            V lantern=a-Z*1.49f-Y*1.144f-X*.261f*s;
            for(float t:{-1.f,1.f})m.box(lantern+Y*(.229f*t),.507f,.054f,.391f,Bronze);
            m.frustum(lantern+Y*.254f,lantern+Y*.41f,.309f,.132f,StreetLight,4,false,1,true,kPi*.25f);
            m.cyl(lantern+Y*.39f,lantern+Y*.488f,.034f,Gold,6);
            m.box(a-Z*1.49f-Y*1.144f-X*.261f*s,.447f,.41f,.32f,Lamp,.72f);
            for(float dir:{1.f,-1.f})m.box(a-Z*(1.49f+dir*.153f)-Y*1.144f-X*.47f*s,.044f,.451f,.043f,Bronze);
          }
        }
      }
    }
  }
  Rng g{19821};
  for(int j=0;j<90;j++){
    float z=3.46f-j*.33f-(j/15)*1.01f;
    float h=(j+1)*.15f;
    m.box(v(0,h-.137f,z),6.02f,.274f,.339f,Granite,.86f+.135f*sinf(j*11.7f));
    m.box(v(0,h-.034f,z+.159f),6.05f,.067f,.053f,Trim,.73f);
    for(float s:{1.f,-1.f})debris(m,g,v(s*2.14f,h+.006f,z),1.13f,.31f,21);
    debris(m,g,v(0,h+.006f,z),3.24f,.29f,6);
    if(j%15==14)m.box(v(0,h-.125f,z-.664f),6.01f,.248f,1.033f,Walk);
    if(j%15==0)for(float side:{1.f,-1.f}){
      V p=v(side*(j<30?2.26f:2.506f),h+.106f,z+.22f);
      V b=p+v(0,2.26f,-4.962f);
      m.beam(p,b,.383f,.236f,Mortar,X);
      m.beam(p+Y*.187f,b+Y*.187f,.068f,.274f,Trim,X);
      if(j<75){
        m.box(b-Z*.491f,.264f,.378f,1.066f,Mortar);
        m.box(b-Z*.491f+Y*.181f,.281f,.067f,1.07f,Trim);
      }
    }
  }
  m.box(v(0,12.67f,-34.564f),21,1.637f,7.3f,Walk);
  m.box(v(0,13.337f,-38.511f),12,.315f,4,Granite);
}
inline void dorm(Mesh& m,int lod,bool panorama=false){
  arch(m,lod);
  passage(m,lod);
  for(float s:{1.f,-1.f}){
    m.place(X*24.17f*s);hall(m,lod);
    if(panorama){
      m.place(X*48.34f*s);arch(m,1);
      m.place(X*72.51f*s);hall(m,0);
      for(float step:{24.17f,72.51f}){
        m.place(X*s*step-Z*16.6f);hall(m,0);
        m.place(X*s*step-Z*29.5f);hall(m,0);
      }
      m.place();
      m.box(v(48.34f*s,7,-20),17.306f,14,25.4f,WallBrick);
      m.box(v(48.34f*s,14.84,-20),17.62f,.4f,25.5f,Trim);
      m.box(v(88.f*s,7,-17),7.481,14,34.38,Stucco);
      m.box(v(88.f*s,14,-17),7.84,.428,34.48,Trim);
    }
  }
  m.place();
}
