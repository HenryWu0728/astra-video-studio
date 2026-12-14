#include <metal_stdlib>
using namespace metal;
constexpr sampler plate(coord::normalized,address::mirrored_repeat,filter::linear);
float hash(float2 p){
  float3 h=fract(float3(p.xyx)*float3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);return fract((h.x+h.y)*h.z);
}
float noise(float2 p){
  float2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+float2(1,0)),u.x),mix(hash(i+float2(0,1)),hash(i+1),u.x),u.y);
}
float3 exposure(texture2d<float> src,float2 uv,float2 velocity,float aperture,float phase){
  float3 color=0;
  float weight=0;
  // A triangular shutter combined with a golden-angle aperture. Integrate in linear light.
  for(int i=0;i<36;i++){
    float t=(float(i)+phase)/36.-.5;
    float a=2.399963*i+6.283185*phase;
    float2 offset=float2(.5625*cos(a),sin(a))*sqrt(fract(.236067*i+phase))*aperture;
    float w=.26+.74*(1.-4.*t*t);
    float3 v=src.sample(plate,uv+velocity*t+offset).xyz;
    color+=w*v*v;weight+=w;
  }
  return color/weight;
}
float2 pan(float2 uv,float2 axis,float p){
  return uv-abs(axis)*p*(uv-.5)*1.98+axis*p;
}
kernel void composite(constant float4& s [[buffer(0)]],device uchar4 *dest [[buffer(1)]],
  texture2d<float> left [[texture(0)]],texture2d<float> right [[texture(1)]],uint2 pixel [[thread_position_in_grid]]){
  float2 uv=(float2(pixel)+.5)/float2(left.get_width(),left.get_height());
  float t=s.x,p=smoothstep(0.,1.,t),arc=4.*p*(1.-p),peak=arc*arc;
  float2 offset=uv-.5;
  float2 a=uv,b=uv,velocity=0;
  float aperture=0,blend=p;
  float3 light=0;
  int cut=int(s.y);
  if(cut==120){
    // The gate reflection occupies the first half. Road markings flow down through the frame.
    float v=p-.294*offset.y*arc;
    blend=smoothstep(.08,.92,v);
    velocity=float2(offset.x*.043,-.139+offset.y*.052)*peak;
    aperture=.013*arc;
    light=float3(.169,.081,.091)*peak*(.4+.6*uv.y);
  }else if(cut==210||cut==480){
    // Whip pan: coordinated yaw in 3D with a travelling, feathered change of focus.
    float strength=cut==210?.137:.095;
    float2 axis=normalize(float2(1.,cut==210?.162:-.18));
    a=pan(uv,axis,strength*p*p);
    b=pan(uv,-axis,strength*(1.-p)*(1.-p));
    velocity=-axis*arc*(cut==210?.307:.213);
    velocity+=offset*peak*.066;
    blend=smoothstep(.15,.85,p+arc*dot(offset,axis)*.49);
    aperture=(cut==210?.053:.021)*peak;
    if(cut==480)light=peak*float3(.168,.102,.081);
  }else if(cut==270){
    // Lift through a close, softly focused spray of petals into the arch.
    float travel=p+.357*arc*(.5-uv.y+.18*offset.x);
    blend=smoothstep(.12,.88,travel);
    velocity=float2(.115,.197)*peak;
    aperture=.068*arc;
    float2 center=float2(1.09-1.32*p,.49+.62*(p-.5));
    for(int j=0;j<6;j++){
      float2 d=(uv-center-float2(.428*sin(j*3.21+2.),.47*sin(j*1.9)))*float2(1.78,1);
      float radius=.116+.092*sin(3.5+j*2.41);
      light+=float3(.53,.264,.354)*(1.-smoothstep(radius*.36,radius+.194,length(d)))*peak;
    }
    light+=float3(.433,.193,.253)*peak;
  }else if(cut==360){
    // The camera and paper plane are continuous. Only exposure and shadows need to meet.
    blend=smoothstep(.01,.99,t-.19*offset.y*arc);
    velocity=offset*.021*peak;aperture=.0011*arc;
  }else if(cut==420){
    float v=p-arc*(.186*offset.x+.201*offset.y);
    blend=smoothstep(.108,.894,v);
    velocity=peak*float2(.043,-.124);
    aperture=.026*arc;
    float glow=exp(-1.8*length(float2(1.778,1.)*(uv-float2(.593,.239+.468*p))));
    light=float3(1.87,1.338,.999)*peak*(.42+glow);
  }else if(cut==690){
    // Warm light leak: the sun grazes the roof before the lake becomes visible.
    float2 flare=float2(1.208-.702*p,.18+.165*p);
    float r=length((uv-flare)*float2(1.78,1));
    float location=p+arc*(.229*offset.x-.118*offset.y);
    blend=smoothstep(.054,.948,location);
    aperture=.058*peak;
    velocity=peak*(float2(.018,.0)+(uv-flare)*.083);
    float strength=peak*(.392+1.38*exp(-1.765*r)+.27*exp(-abs(uv.y-flare.y)*15.));
    light=float3(1.43,.82,.426)*strength;
  }else if(cut==780){
    float v=p-.168*arc*offset.y;
    blend=smoothstep(.03,.97,v);
    velocity=peak*float2(.064,-.083);
    aperture=.015*peak;
    light=float3(.166,.105,.077)*peak;
  }else if(cut==870){
    // A bank of luminous cloud travels with the pitch change.
    float2 q=uv*float2(4.4,4.)+float2(-.67*p,p);
    float cloud=.61*noise(q)+.29*noise(q*2.036)+.1*noise(q*6.778);
    float local=p+arc*(.49*offset.y-.129*offset.x+.366*(cloud-.5));
    blend=smoothstep(.12,.88,local);
    float veil=exp(-21.*(local-.5)*(local-.5))*arc;
    light=float3(1.81,1.48,1.345)*veil*(.61+.66*cloud);
    velocity=peak*(offset*.104-float2(.019,.048));
    aperture=.039*peak;
  }
  float phase=hash(float2(pixel));
  float3 c0=exposure(left,a,velocity,aperture,phase);
  float3 c1=exposure(right,b,velocity,aperture,phase);
  float3 col=sqrt(max(float3(0),mix(c0,c1,blend)));
  col=1.-(1.-col)*exp(-light);
  col+=(phase-.5)*arc*.0042;
  dest[pixel.y*left.get_width()+pixel.x]=uchar4(uchar3(saturate(col)*255.+.5),255);
}
