constant float pi=3.14159265;
constant float tau=6.2831853;
constant float3 white=float3(1.);
float sq(float x){return x*x;}
float hash(float2 p){
  float3 h=fract(float3(p.xyx)*float3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);return fract((h.x+h.y)*h.z);
}
float noise(float2 p){
  float2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+float2(1,0)),u.x),mix(hash(i+float2(0,1)),hash(i+1),u.x),u.y);
}
float fbm(float2 p){
  float f=0,w=.52;
  for(int i=0;i<6;i++){f+=noise(p)*w;p=float2(1.65*p.x-1.239*p.y,1.239*p.x+1.65*p.y)+21.78;w*=.49;}
  return f;
}
float lattice(float3 p){
  float3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  float2 xy=i.xy+float2(37,29)*i.z;
  float2 r=xy+float2(37,29);
  float a=mix(mix(hash(xy),hash(xy+float2(1,0)),f.x),mix(hash(xy+float2(0,1)),hash(xy+1),f.x),f.y);
  float b=mix(mix(hash(r),hash(r+float2(1,0)),f.x),mix(hash(r+float2(0,1)),hash(r+1),f.x),f.y);
  return mix(a,b,f.z);
}
float density(float3 p){
  float3 coord=p*float3(.74,1.13,.83)+float3(2.5,3.4,5.23);
  float cloud=.513*lattice(coord)+.256*lattice(coord*2.07+19.32)+.128*lattice(coord*4.24+53.1)
    +.066*lattice(coord*8.7)+.035*lattice(coord*17.2)+.018*lattice(coord*34.6);
  return cloud-.506-.187*abs(p.y-.77)-.055*max(0.,p.y-.96);
}
float3 clouds(float3 ray,constant View& c){
  bool dusk=c.dir.w>=8;
  float3 sun=c.light.xyz;
  float h=max(.00001,ray.y);
  float sn=saturate(dot(ray,sun)),l=length(sun-ray);
  float3 horizon=dusk?mix(float3(1.48,.547,.399),float3(3.25,1.21,.43),powr(sn,9.)):
    mix(float3(1.26,1.595,1.926),float3(2.59,1.99,1.33),powr(sn,13.));
  float3 zenith=dusk?float3(.032,.077,.231):float3(.03,.14,.536);
  float3 mid=dusk?float3(.299,.297,.671):float3(.094,.482,1.02);
  float3 sky=mix(mix(horizon,mid,1.-exp(-h*6.5)),zenith,1.-exp(-h*1.73));
  float2 uv=ray.xz/(h+.05);
  float cirrus=fbm(uv*float2(.86,3.1)+fbm(uv*1.6)*1.3);
  sky+=smoothstep(.422,.82,cirrus)*float3(.45,.41,.38)*(.34+.66*sn);
  float3 radiance=0;
  float T=1;
  float a=.64/(h+.001),b=min(32.,2.19/(h+.001));
  float stepSize=clamp((b-a)/65.,.032,.17);
  float t=a;
  for(int i=0;i<98 && t<b && T>.011;i++){
    float3 pos=ray*t;pos.y-=.64;
    float v=density(pos)-(c.dir.w==6||c.dir.w==7?.058:0.);
    if(v>.0){
      float shadow=3.9*max(0.,density(pos+.115*sun))+2.1*max(0.,density(pos+.346*sun))+1.4*max(0.,density(pos+.689*sun));
      float tr=exp(-2.8*shadow);
      float3 cool=dusk?mix(float3(.327,.163,.332),float3(.841,.432,.489),saturate(pos.y*.67)):
                         mix(float3(.367,.635,.958),float3(1.,1.32,1.59),saturate(pos.y*.68));
      float3 lit=cool+c.key.xyz*(tr*1.38*(.81+powr(sn,11.)*1.65)+.2);
      float alpha=1.-exp(-47.*v*stepSize);
      radiance+=lit*alpha*T;
      T*=1.-alpha;
    }
    t+=stepSize*(v<-.09?2.:1.);
  }
  sky=mix(sky,sky*T+radiance,smoothstep(.04,.174,h));
  float3 solar=dusk?float3(1,.492,.128):float3(1,.781,.56);
  sky+=solar*((dusk?.017:.022)/(.005+l*l)+.281*powr(sn,16.))*(.56+.44*T);
  return sky;
}
kernel void makeSky(constant View& c [[buffer(0)]],texture2d<half,access::write> dest [[texture(0)]],uint2 i [[thread_position_in_grid]]){
  float2 uv=(float2(i)+.5)/float2(dest.get_width(),dest.get_height());
  float angle=(uv.x-.5)*tau,h=uv.y*pi*.5;
  float3 dir=float3(sin(angle)*cos(h),sin(h),-cos(angle)*cos(h));
  dest.write(half4(half3(clouds(dir,c)),1),i);
}
constexpr sampler skyS(coord::normalized,s_address::repeat,t_address::clamp_to_edge,filter::linear);
float3 heavens(float3 ray,constant View& c,texture2d<half> sky){
  float2 uv=float2(.5+atan2(ray.x,-ray.z)/tau,asin(clamp(ray.y,0.,1.))*(2./pi));
  uv.x+=.00049*c.eye.w;
  float3 col=float3(sky.sample(skyS,uv).rgb);
  float3 sun=c.light.xyz;
  float d=length(ray-sun);
  float r=c.dir.w>=8?.045:.018;
  float3 disk=c.dir.w>=8?float3(19.3,8.69,2.22):float3(27,22,15);
  col+=disk*((1.-smoothstep(r-.001,r+.001,d))+.14*exp(-d*32));
  return col;
}
float3 screenDir(float2 uv,constant View& c){
  float2 a=((uv*2-1)*float2(1.7777778,-1.)-2*c.shake.xy*float2(1.7777778,1)/c.image.xy)*c.up.w-c.shake.zw;
  return c.dir.xyz+a.x*c.right.xyz+a.y*c.up.xyz;
}
float4 project(float3 p,constant View& c){
  float3 rel=p-c.eye.xyz;
  float z=dot(c.dir.xyz,rel);
  float2 xy=(float2(dot(rel,c.right.xyz),dot(rel,c.up.xyz))+c.shake.zw*z)*float2(.5625,1.)/c.up.w;
  return float4(xy+2*c.shake.xy*z/c.image.xy,z-.061,z);
}
float3 lightMap(float3 pos,constant View& c){
  float3 n=c.light.xyz,r=normalize(cross(float3(0,1,0),n)),up=cross(n,r);
  float3 p=pos-c.shadow.xyz;
  return float3(dot(p,r)/c.shadow.w,dot(p,up)/c.shadow.w,.5-dot(p,n)/640.);
}
constexpr sampler shadowS(coord::normalized,address::clamp_to_edge,filter::linear,compare_func::less_equal);
float visibility(float3 p,float3 normal,constant View& c,depth2d<float> shadowMap){
  float bias=c.shadow.w/float(shadowMap.get_width());
  float3 s=lightMap(p+normal*(bias*2.1)+c.light.xyz*bias*.95,c);
  if(max(abs(s.x),abs(s.y))>1.)return 1;
  float2 uv=s.xy*float2(.5,-.5)+.5;
  float step=1.42/float(shadowMap.get_width());
  float a=0;
  for(int j=0;j<6;j++){
    float angle=(j+c.image.z*.344)*2.39996;
    a+=shadowMap.sample_compare(shadowS,uv+float2(cos(angle),sin(angle))*step*sqrt(.24*(j+.5)),s.z);
  }
  return a/6;
}
