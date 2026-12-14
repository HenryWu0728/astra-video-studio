#include <metal_stdlib>
#include <metal_raytracing>
using namespace metal;
using namespace raytracing;
struct Surface {float3 normal;float4 attr;};
struct Scene {
  float3 eye,look,right,up;
  float4 lens,state,image;
};
constant float PI2=6.28318530718f;
float sq(float x){return x*x;}
float gauss(float x){return exp(-x*x);}
float stripe(float d,float w,float aa){return 1.-smoothstep(w-aa,w+aa,abs(d));}
float rand01(uint a){
  a^=a>>16;a*=0x7feb352du;a^=a>>15;a*=0x846ca68bu;a^=a>>16;
  return float(a>>8)*(1.f/16777216.f);
}

// Softboxes and flags are seen in reflections even when outside the camera gate.
float3 studio(float3 d,float3 p,float day,float s){
  float3 v=normalize(d+p*.081);
  float angle=.21*s;
  float x=v.x*cos(angle)+v.z*sin(angle),z=v.z*cos(angle)-v.x*sin(angle),y=v.y;
  float3 blue=float3(.082,.29,1.);
  float3 ice=float3(.71,.89,1.);
  float3 pearl=float3(1.,.88,.73);
  float3 sky=mix(float3(.002,.006,.022),float3(.048,.098,.208),day);
  sky+=ice*(.068+day*.43)*smoothstep(.05,.72,y);
  sky+=float3(.06,.12,.38)*gauss((y+.42)*4.);
  sky+=float3(.48,.57,.67)*day*smoothstep(.64,.98,-y);
  float key=stripe(y-.63+.23*x,.18,.13)*smoothstep(-.82,.0,z);
  sky+=float3(.94,.97,1.)*key*(2.4+day*1.1);
  sky+=ice*stripe(x+.31*y-.62,.062,.029)*smoothstep(.05,.42,-z)*3.5;
  sky+=blue*stripe(x+.62*y+.25,.28,.17)*smoothstep(-.4,.42,z)*1.38;
  sky+=pearl*stripe(y-.16-.30*x,.016,.012)*smoothstep(.1,.6,x)*5.;
  sky+=ice*stripe(y+.62+.30*z,.029,.024)*smoothstep(.0,.5,-x)*2.7;
  sky+=float3(.4,.18,.95)*gauss((y+.11+x*.32)*6.)*smoothstep(.1,.68,-z)*.66;
  sky*=1.-.93*stripe(y+.24-.21*z,.099,.073)*smoothstep(-.85,.18,x);
  sky+=ice*pow(saturate(dot(v,normalize(float3(-.8,.1,.62)))),160.f)*7.;
  return sky;
}

float3 cyclorama(float2 uv,constant Scene &cam){
  float s=cam.state.x,day=cam.state.y;
  float2 xy=uv-float2(cam.lens.w,cam.state.w);
  float vignette=exp(-dot(xy*float2(.88,1.3),xy*float2(.88,1.3)));
  float light=gauss((uv.y+.04+.19*uv.x)*2.45);
  float3 dark=float3(.0011,.0026,.0095)+float3(.009,.026,.092)*vignette*light;
  dark+=float3(.004,.021,.052)*gauss((uv.x+.56)*3.)*gauss((uv.y-.24)*4.);
  float3 dayBG=mix(float3(.33,.47,.77),float3(2.24,2.35,2.68),
    saturate(.08+.14*vignette+.32*uv.x+.6*light-.51*uv.y));
  dayBG+=float3(.82,.66,.52)*gauss((uv.x-.59)*2.+.29)*gauss((uv.y-.30)*3.);
  float shadowY=-.402+.037*smoothstep(14.6,17.35,s);
  float sx=xy.x+.04;
  float ao=gauss(sx*2.8)*gauss((uv.y-shadowY)*17.);
  float cast=gauss((sx-.03)*4.8)*gauss((uv.y-shadowY)*39.);
  dayBG*=1.-cam.state.z*(float3(.64,.57,.42)*ao+float3(.23,.245,.24)*cast);
  return mix(dark,dayBG,day);
}

float3 radiance(ray r,float2 uv,constant Scene &cam,primitive_acceleration_structure geometry,
  device const Surface *surfaces,device const uint *indices){
  intersector<triangle_data> hitTest;
  hitTest.assume_geometry_type(geometry_type::triangle);
  hitTest.force_opacity(forced_opacity::opaque);
  float3 energy=1.,result=0.;
  float s=cam.state.x,day=cam.state.y;
  float3 tint=1.;
  bool inside=false;
  for(int bounce=0;bounce<7;bounce++) {
    auto hit=hitTest.intersect(r,geometry);
    if(hit.type==intersection_type::none) {
      float3 env=bounce==0?cyclorama(uv,cam):studio(r.direction,r.origin,day,s);
      result+=energy*env;break;
    }
    float2 bc=hit.triangle_barycentric_coord;
    float3 weights=float3(1.-bc.x-bc.y,bc);
    uint j=hit.primitive_id*3;
    Surface a=surfaces[indices[j]],b=surfaces[indices[j+1]],c=surfaces[indices[j+2]];
    float4 attr=a.attr*weights.x+b.attr*weights.y+c.attr*weights.z;
    float3 n=normalize(a.normal*weights.x+b.normal*weights.y+c.normal*weights.z);
    float3 v=r.direction;
    float3 p=r.origin+hit.distance*v;
    n=dot(v,n)>0.?-n:n;
    float facing=saturate(-dot(n,v));
    float3 reflectDir=reflect(v,n);
    float3 direct=studio(reflectDir,p,day,s);
    int id=int(attr.x+.5);
    float u=attr.y,x=attr.z,edginess=1.-abs(attr.w);
    float phase=3.*u-2.8*s;
    float wave=pow(.5+.5*cos(phase),16.f);
    float glow=(1.-smoothstep(10.,12.3,s));
    float3 hot=float3(1.,.39,.085);
    float3 rim=float3(.16,.51,1.);
    float narrow=1.-smoothstep(5.55,8.,s);
    if(inside)energy*=exp(-tint*hit.distance);
    if(id==3){
      result+=energy*(hot*(.225+.17*edginess+wave*5.8+.56*glow)+direct*float3(.75,.4,.17));
      break;
    }
    if(id==0||id==6||id==2||id==4){
      float coating=.046+.954*pow(1.-facing,5.f);
      float3 trans=refract(v,n,inside?1.49f:1.f/1.49f);
      tint=id==0||id==6 ? float3(.88,.44,.14) : float3(6.8,2.9,.46);
      if(dot(trans,trans)<.1){
        r.direction=reflectDir;energy*=.96;
      }else{
        float3 thinFilm=.87+.13*cos(float3(0.,2.,4.)+facing*11.+u*3.);
        result+=energy*direct*thinFilm*coating;
        energy*=(1.-coating)*.99;
        r.direction=normalize(trans);inside=!inside;
      }
      result+=energy*(rim*(.011+.11*glow)*(wave+.19)*(.4+edginess)+rim*narrow*(.15+wave*.6));
    }else{
      float metallic=sin(u*3.-s*.78+1.4*x);
      float3 blue=mix(float3(.012,.044,.61),float3(.067,.51,.90),smoothstep(-.55,1.,metallic));
      float3 foil=mix(blue,float3(.89,.93,.99),smoothstep(-.66,.74,cos(3.*u-.64*s-1.63*x)));
      float enamel=stripe(x-.86,.03,.006)+stripe(x+.88,.012,.005);
      foil=mix(foil,float3(.94,.87,.67),enamel);
      float grooves=.5+.5*sin(x*380.);
      float3 spec=mix(foil,float3(.95),pow(1.-facing,3.f));
      float diffuse=(.04+.13*day)*(.41+.59*saturate(n.y));
      result+=energy*(foil*diffuse+direct*spec*(.14+.027*grooves)+(.046+.19*wave)*rim*glow);
      result+=energy*(.36+wave*1.4)*hot*enamel;
      energy*=spec*.81;
      r.direction=reflectDir;
    }
    r.origin=p+r.direction*.00035f;
    if(max(energy.x,max(energy.y,energy.z))<.016)break;
  }
  return clamp(result*mix(.58,.89,day),0.,7.);
}

kernel void trace(constant Scene &cam [[buffer(0)]],primitive_acceleration_structure geometry [[buffer(1)]],
  device const Surface *surfaces [[buffer(2)]],device const uint *indices [[buffer(3)]],
  texture2d<half,access::read_write> tex [[texture(0)]],uint2 pos [[thread_position_in_grid]]){
  uint index=pos.y*uint(cam.image.x)+pos.x;
  float4 seed=float4(rand01(index),rand01(index+29097u),rand01(index+16905u),rand01(index+387702u));
  float3 total=0.;
  for(int i=0;i<int(cam.image.z);i++){
    float4 seq=fract(seed+(float(i)+cam.image.w*cam.image.z)*float4(.75487766,.56984029,.438579,.82907));
    float2 uv=(float2(pos)+seq.xy-.5*cam.image.xy)/cam.image.y;
    uv.y=-uv.y;
    float2 xy=uv-float2(cam.lens.w,cam.state.w);
    float3 pinhole=cam.look+(cam.right*xy.x+cam.up*xy.y)*cam.lens.x;
    float3 delta=(cam.right*cos(seq.z*PI2)+cam.up*sin(seq.z*PI2))*sqrt(seq.w)*cam.lens.z;
    ray r;
    r.origin=cam.eye+delta;r.direction=normalize(pinhole*cam.lens.y-delta);
    r.min_distance=.00016f;r.max_distance=100.f;
    total+=radiance(r,uv,cam,geometry,surfaces,indices);
  }
  float3 previous=cam.image.w==0.?float3(0.):float3(tex.read(pos).rgb);
  float3 average=(previous*cam.image.w+total/cam.image.z)/(cam.image.w+1.);
  tex.write(half4(half3(average),1.h),pos);
}

float3 grade(float3 v){
  v=(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14);
  return mix(v*12.92,1.055*pow(max(v,.00001),1./2.4)-.055,step(.0031308,v));
}
kernel void finish(constant Scene &cam [[buffer(0)]],device uchar4 *out [[buffer(1)]],
  texture2d<half,access::sample> tex [[texture(0)]],uint2 pos [[thread_position_in_grid]]){
  constexpr sampler bilinear(coord::normalized,address::clamp_to_edge,filter::linear);
  float2 uv=(float2(pos)+.5)/cam.image.xy;
  float3 c=float3(tex.read(pos).rgb);
  // Restrict the reconstruction filter to out-of-focus, high-variance close-ups.
  float macro=1.-smoothstep(8.75,11.5,cam.state.x);
  if(macro>.01) {
    float3 denoised=0.;float norm=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
      float3 tap=float3(tex.sample(bilinear,uv+float2(x,y)/cam.image.xy).rgb);
      float3 diff=(tap-c)/(.08+c);
      float weight=exp(-1.45*dot(diff,diff)-.43*float(x*x+y*y));
      norm+=weight;denoised+=tap*weight;
    }
    c=mix(c,denoised/max(norm,.01),.94*macro);
  }
  float3 bloom=0.;
  for(int i=1;i<=40;i++){
    float angle=float(i)*2.3999632;
    float2 offset=float2(cos(angle),sin(angle))*(.0005+.042*sq(float(i)/40.))*float2(.5625,1.);
    float3 col=float3(tex.sample(bilinear,uv+offset).rgb);
    bloom+=max(col-.75,0.);
  }
  c=grade(c+bloom*(.005-.0037*cam.state.y));
  uint j=pos.y*uint(cam.image.x)+pos.x;
  float grain=(rand01(j*3u)-rand01(j*3u+1u))*1.45;
  out[j]=uchar4(uchar3(clamp(c*255.+.5+grain,0.,255.)),255);
}
