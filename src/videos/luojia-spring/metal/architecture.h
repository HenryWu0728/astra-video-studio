#pragma once
#include "mesh.h"

// Ribbed glazed surface. Local frames let the long eaves turn the corner at each hip.
inline void roof(Mesh& m,V o,float width,float depth,float height,int lod=1,bool cross=false){
  float w=width*.5f,b=depth*.5f;
  float seam=.36f,reach=std::min(b*.95f,w*.46f),g=w-seam*reach;
  float rise=std::min(height*.314f,1.087f),rim=std::clamp(height*.054f,.102f,.29f);
  auto level=[&](float t){return height*(.318f*t+.682f*t*t);};
  auto edge=[&](float x){return sq(sat((fabsf(x)-w+reach*1.18f)/(reach*1.18f)));};
  auto peak=[&](float t){return rise*sq(sat(1-t/seam));};
  auto point=[&](float x,float t,float side){
    float e=edge(x);
    float y=level(t)+peak(t)*e+.128f*rise*e*t;
    return o+v(x,y,side*b*(1-t));
  };
  auto fall=[&](float x,float z,float side){
    float e=sq(sat((fabsf(z)-b+b*1.18f)/(b*1.18f)));
    float t=(w-x)/reach;
    V a=point(x,t,1);
    float d=level(t)+peak(t)*e;
    float hipT=sat(1.f-((1-t)*b-fabsf(z))/(b*seam));
    float h=mix(d,a.y-o.y,hipT);
    return o+v(x*side,h,z);
  };
  int count=lod>=2?12:lod==1?8:5;
  int n=ceilf(w/(lod>=2?.093f:lod==1?.128f:.197f));
  auto strip=[&](V p,V q,V a,V b,int mat,float k){
    m.quad(p,q,a,b,mat,k);
  };
  auto ridge=[&](V a,V b,float size,int mat){
    m.frustum(a,b,size,size,mat,lod>=2?9:6,true,1,false);
  };
  for(float side:{-1.f,1.f}){
    for(int i=0;i<count;i++){
      float t=i<=4?i*seam/4:mix(seam,1,(i-4.f)/(count-4)),s=i<4?(i+1)*seam/4:mix(seam,1,(i-3.f)/(count-4));
      float u=w-std::min(seam,t)*reach,l=w-std::min(seam,s)*reach;
      for(int j=0;j<24;j++){
        float x=j/12.f-1,y=(j+1)/12.f-1;
        V p=point(x*u,t,side),q=point(y*u,t,side);
        V a=point(y*l,s,side),c=point(x*l,s,side);
        strip(p,q,a,c,Celadon,1);
        m.quad(p-Y*rim,q-Y*rim,a-Y*rim,c-Y*rim,Rosewood,.57);
        if(i==0){
          m.quad(p,q,q-Y*rim,p-Y*rim,Trim,.83);

          ridge(p-Y*rim*.71f,q-Y*rim*.71f,rim*.234f,Celadon);
        }
      }
    }
    for(int j=-n;j<n;j++){
      float x=w*(j+.5f)/n;
      float end=fabsf(x)>g?(w-fabsf(x))/reach:1.f;
      float k=.86f+.106f*cosf(j*85.51f)+.075f*cosf(j*193.6f);
      float r=w/n*.364f;
      int slices=std::max(1,int(count*end+.5f));
      V p=point(x,0,side);
      for(int i=0;i<slices;i++){
        float t=end*(i+1)/slices;
        V dest=point(x,t,side);
        if(lod>=1)m.frustum(p,dest,r,r*.936f,Porcelain,lod>=2?8:5,true,k,false);
        else m.quad(p-X*r-Y*.032f,p+X*r+Y*.032f,dest+X*r+Y*.032f,dest-X*r-Y*.032f,Porcelain,k);
        p=dest;
      }
      V a=point(x,0,side);
      if(lod>0){
        m.cyl(a-Z*side*.076f,a+Z*side*.042f,r*1.11f,Porcelain,8,k);
        m.cyl(a+Z*side*.043f,a+Z*side*.055f,r*.606f,Celadon,7,k);
        m.box(a-Y*rim*.956f,r*1.12f,.074f,.146f,Trim,.83);
      }
    }
    for(int j=0;j<24;j++){
      float a=j/12.f-1,c=(j+1)/12.f-1;
      for(int i=0;i<4;i++){
        float t=seam*i/4,s=seam*(i+1)/4;
        V p=fall(w-t*reach,a*b*(1-t),side),q=fall(w-t*reach,c*b*(1-t),side);
        V r=fall(w-s*reach,c*b*(1-s),side),u=fall(w-s*reach,a*b*(1-s),side);
        m.quad(p,q,r,u,Celadon);
        m.quad(p-Y*rim,q-Y*rim,r-Y*rim,u-Y*rim,Rosewood,.57);
        if(i==0){
          m.quad(p,q,q-Y*rim,p-Y*rim,Trim,.83);

          ridge(p-Y*rim*.71f,q-Y*rim*.71f,rim*.234f,Celadon);
        }
      }
    }
    for(int j=-int(n*b/w);j<int(n*b/w);j++){
      float z=(j+.5f)*w/n;
      float end=std::min(seam,1-fabsf(z)/b);
      for(int i=0;i<3;i++){
        V a=fall(w-reach*end*i/3,z,side),c=fall(w-reach*end*(i+1)/3,z,side);
        ridge(a,c,w/n*.351f,Porcelain);
        if(i==0&&lod>0)m.cyl(a-X*.083f*side,a+X*.051f*side,w/n*.408f,Porcelain,8);
      }
    }
    if(!cross){
      V base=o+v(g*side,level(seam)-.046f,0);
      for(float dir:{-1.f,1.f}){
        for(int i=0;i<9;i++){
          float a=mix(seam,1,i/9.f),c=mix(seam,1,(i+1)/9.f);
          V p=point(g*side,a,dir),q=point(g*side,c,dir);
          m.tri(base,p,q,Stucco);
          m.quad(p,q,q+Y*.168f,p+Y*.168f,Trim);
          ridge(p+Y*.156f,q+Y*.156f,rim*.56f,Trim);
          ridge(p-Y*rim*.87f,q-Y*rim*.87f,rim*.34f,Mortar);
        }
        V h=base+v(.032f*side,height*.218f,dir*b*.129f);
        m.cyl(h-X*.077f*side,h+X*.011f*side,height*.046f,Charcoal,12);
        m.band(h,X,height*.058f,height*.046f,.068f,Trim,12);
      }
      m.box(base-Y*level(seam)*.48f,.226f,level(seam),b*1.28f,Stucco);
      m.box(base,.329f,rim*.81f,b*1.29f,Trim);
    }
    for(float end:{-1.f,1.f}){
      auto hip=[&](float a){return point(end*(w-reach*a),a,side)+Y*(rim*.5f);};
      for(int j=0;j<8;j++){
        V p=hip(j*seam/8),q=hip((j+1)*seam/8);
        ridge(p,q,rim*.85f,Trim);ridge(p+Y*rim*.82f,q+Y*rim*.82f,rim*.46f,Granite);
        if(lod&&j>0&&j<6){
          V peak=p+Y*(rim*1.78f);
          m.frustum(p+Y*rim,peak,rim*.55f,rim*.19f,Trim,5);
          m.cyl(peak,peak+Z*side*rim*.48f,rim*.315f,Trim,5);
        }
      }
      V p=hip(0);
      m.frustum(p,p+v(end*.125f,.387f,side*.188f),rim*.83f,.037f,Trim,8);
    }
  }
  V crest=o+Y*(height+.056f);
  m.box(crest,g*2,.33f,rim*1.8f,Trim);
  ridge(crest-X*g+Y*.192f,crest+X*g+Y*.192f,rim*.71f,Mortar);
  for(float s:{-1.f,1.f}){
    V p=crest+X*g*s;
    m.box(p+Y*.205f,rim*1.81f,height*.174f,rim*1.876f,Trim);
    for(int i=0;i<4;i++){
      V b=p+v(-s*rim*i*.87f,.359f+rim*.55f*sinf(i*.95f),0);
      m.frustum(b-Y*.34f,b,rim*.68f,rim*.49f,Trim,7);
      m.cyl(b-Z*rim*.64f,b+Z*rim*.64f,rim*.64f,Granite,9);
    }
  }
}
inline void brackets(Mesh& m,V o,float w,V axis=X,V out=Z,float scale=1){
  int n=std::max(2,int(w/(.99f*scale)));
  for(int j=0;j<n;j++){
    V p=o+axis*(w*((j+.5f)/n-.5f));
    for(int l=0;l<3;l++){
      m.block(p+out*scale*(.162f*l)+Y*scale*(l*.179f),axis*scale*(.153f+l*.087f),Y*.084f*scale,out*scale*(.175f+.123f*l),l==2?Bronze:Mortar);
      for(float s:{1.f,-1.f})m.block(p+out*scale*(.162f*l+.148f)+Y*scale*(l*.179f+.093f)+axis*scale*s*(.121f+l*.085f),
          axis*scale*.077f,Y*scale*.065f,out*scale*.112f,Trim,.8);
    }
  }
}
inline void casement(Mesh& m,V p,float w,float h,int panes,int rows,int lod=1,V dir=X,V front=Z,float k=.93f){
  auto block=[&](float x,float y,float z,float W,float H,float D,int mat,float tone=1.f){
    m.block(p+dir*x+Y*y+front*z,dir*W*.5f,Y*H*.5f,front*D*.5f,mat,tone);
  };
  block(0,0,.01f,w+.132f,h+.187f,.134f,Mortar);
  V o=p+front*.096f;
  m.quad(o-dir*w*.5f-Y*h*.5f,o+dir*w*.5f-Y*h*.5f,o+dir*w*.5f+Y*h*.5f,o-dir*w*.5f+Y*h*.5f,Window,k);
  block(0,-h*.5f-.055f,.116f,w+.287f,.135f,.26f,Trim);
  for(int j=0;j<=panes;j++){
    float x=w*(float(j)/panes-.5f);
    bool end=j==0||j==panes;
    float size=end?.098f:j%2?.038f:.068f;
    if(lod||end||j%2==0)block(x,0,.112f,size,h+.085f,.079f,end?Garnet:Rosewood);
  }
  for(int i=0;i<=rows;i++){
    bool end=i==0||i==rows;
    float y=(float(i)/rows-.5f)*h;
    if(lod||end||i==rows-1)block(0,y,.118f,w+.065f,end?.094f:.037f,.062f,end?Garnet:Rosewood);
  }
}
inline void meander(Mesh& m,V center,float length,float h){
  int n=std::max(1,int(length/(h*.96f)));
  float dx=length/n;
  m.box(center,length,h,.045f,Mortar,.77f);
  for(int i=0;i<n;i++){
    V p=center+X*dx*((i+.5f)-n*.5f)+Z*.029f;
    float a=.36f*dx,b=.365f*h;
    V coords[]={v(-a,-b,0),v(-a,b,0),v(a,b,0),v(a,-b,0),v(-.077f*dx,-b,0),v(-.077f*dx,.055f*h,0),v(.118f*dx,.055f*h,0)};
    for(int n=0;n<6;n++)m.beam(p+coords[n],p+coords[n+1],h*.115f,.052f,Trim,Z,.81f);
  }
}
