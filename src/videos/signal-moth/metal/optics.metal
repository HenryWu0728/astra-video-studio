struct Drop {float4 p [[position]];float2 uv;float4 color;};
vertex Drop airborne(uint id [[vertex_id]],uint j [[instance_id]],constant View &v [[buffer(0)]]){
  float2 uv=float2(id==0||id==3||id==5?-1:1,id==0||id==1||id==3?-1:1);
  if(id==3)uv=float2(-1,-1);
  float f=v.shake.z,t=v.eye.w;
  float a=hash21(float2(j,21)),b=hash21(float2(17,j)),c=hash21(float2(j,174));
  float open=sm(271,427,f)*sm(956,777,f);
  float lamp=float(f<120||f>=780);
  float h=mix(41.,19.,lamp);
  float z=(.04+sq(c))*h*mix(1.,3.6,open);
  float2 q=fract(float2(a,b)+float2(3+floor(c*4),-24.-floor(5*a))*t/36.)-.5;
  float3 p=v.eye.xyz+v.dir.xyz*z+z*v.up.w*2.26*(q.x*1.78*v.right.xyz+q.y*v.up.xyz);
  float4 cp=project(p,v);
  float depth=1.-c;
  float speed=(.006+.022*pow(depth,5.))*(.32+.7*a);
  float alpha=mix(.077,.17,b)*sm(.98,.54,c);
  float4 col=float4(mix(ice,pearl,a),alpha);
  float2 extent=rot(uv*float2(.00054+.00072*sq(depth),speed),-.153);
  if(j>6000)col.a=0;
  if(a<open*.97){
    q=fract(float2(a,b)+float2(.057*sin(t*1.86+c*8),-.073*t*(1+c)))-.5;
    cp=float4(q*2.3*z,z-.048,z);
    extent=rot(uv*float2(.0015,.0041)*(1+2*depth),a*58+t*2);
    col=float4(mix(ice,brass*2.6,b),.24*sm(.84,.37,c));
    if(j>1050)col.a=0;
  }
  if(j<1900&&f>=63&&f<372){
    float age=pow(a,1.4)*min(34.,f<120?f-60:f-120);
    float3 center=ember(f-age);
    float3 d=float3(cos(33*b+age*.21),sin(33*b+age*.21),c-.5);
    center+=d*(.04+.035*age)*(.1+c)*(f<120?.38:1.);
    cp=project(center,v);
    float size=(f<120?.019:.065)*(.18+.51*c);
    extent=uv*size/max(.01,cp.w);
    col=float4(float3(3,.076,.005),sm(1,.05,a)*sm(63,100,f)*sm(365,257,f));
  }
  if(j>=2100&&j<8100&&f>436&&f<780){
    // Advect embers away from earlier wing-tip positions. Their long exposure
    // records the left and right beats independently in camera space.
    float side=j%2?-1.:1.;
    float age=fract(a+f*.019);
    float lag=age*44.;
    float lane=floor(b*3);
    float3 root=float3(side*(42.6+lane*.41),-1.8,58.);
    if(b>.68)root=float3(side*103.8,0,-47.);
    float3 trail=fly(root,f-lag);
    trail.z+=age*158.;
    float spread=age*(1.7+14.*pow(c,6.));
    trail.xy+=spread*float2(sin(b*386+age*4.),cos(b*514+age*7.));
    trail.x+=side*(11.*sin(age*4.+f*.051)+15.)*age;
    cp=project(trail,v);
    extent=rot(uv*float2(.34,.87)*(.33+c),-.56*side)/max(.1,cp.w);
    col=float4(mix(float3(4.1,1.37,.31),ice*3.3,step(.68,b)),.84*sm(1.,.02,age)*sm(437,485,f)*sm(539,514,f));
    if(f>540)col.a=.84*sm(.94,.04,age)*sm(619,648,f)*sm(779,746,f);
    if(cp.w<1)col.a=0;
  }
  cp.xy+=extent*float2(.5625,1)*cp.w;
  return {cp,uv,col};
}
fragment float4 particle(Drop d [[stage_in]]){
  return float4(d.color.rgb,d.color.a*sm(1.,.13,dot(d.uv,d.uv)));
}
float cloudNoise(float2 p){
  float n=0,am=.505;
  for(int i=0;i<6;i++){
    n+=am*noise(p);p=rot(p*2.091,.78)+13.71;am*=.51;
  }
  return n;
}
float3 sky(float3 r,float f,float2 uv){
  float t=(f>943?f-1080:f)/30;
  float day=sm(327,492,f)*sm(938,770,f);
  float glow=sm(493,677,f)*sm(920,788,f);
  float2 q=r.xz/(.32+abs(r.y));
  q+=float2(t*.034,-.19*t);
  float x=cloudNoise(q*2.7);
  float z=cloudNoise(q*4.67+x*.89);
  float sun=exp(-sq((uv.x-.74)*3.05)-sq((uv.y-.26)*2.75));
  float a=sm(.31,.73,x*.66+z*.34);
  float3 sea=mix(float3(.006,.021,.053),float3(.057,.2,.245),a);
  float3 land=mix(float3(.088,.065,.134),float3(.86,.37,.145),a);
  float3 c=mix(sea,land,.18+.82*glow);
  c+=day*sun*(.35+.85*z)*mix(float3(.17,.36,.42),float3(.78,.36,.18),glow);
  c+=float3(.047,.093,.16)*sq(1-uv.y);
  if(day>.001&&f<780){
    // Two wind fields slide at different speeds. Sample the height in the
    // direction of the sun for a soft, forward-scattering silver lining.
    float2 world=r.xz/(max(.14,-r.y)+.14);
    float3 shade=mix(float3(.008,.032,.075),float3(.094,.051,.102),glow);
    float3 light=mix(float3(.33,.71,.71),float3(1.48,.64,.24),glow);
    float2 wind=float2(.14,-.33)*t;
    for(int j=0;j<2;j++){
      float2 p=world*(1.91+1.6*j)+wind*(1.1+.65*j)+j*9.;
      float height=cloudNoise(p);
      float lighting=cloudNoise(p+float2(.042,.061));
      float edge=sm(.48+.07*j,.605+.07*j,height);
      float sheen=saturate(.49+5.7*(height-lighting));
      float3 cloud=shade+light*(.06+sheen*sheen)*(.34+.66*sun);
      cloud+=light*.32*sm(.11,0.,abs(height-.535-.07*j));
      c=mix(c,cloud,.72*edge*sm(-.04,-.52,r.y)*sm(773,752,f));
    }
    float2 v=(uv-float2(.81,.02))*float2(1.78,1.);
    float alpha=atan2(v.y,v.x);
    float rays=.65*noise(float2(alpha*21,t*.13))+.35*noise(float2(alpha*67,t*.21));
    c+=sun*light*(.074+.31*pow(rays,3.))*sm(405,493,f);
  }
  float3 rain=mix(float3(.011,.034,.068),float3(.071,.205,.28),sm(-.65,.71,r.y)*(.69+.31*x));
  rain+=exp(-sq(r.y*4.2))*float3(.027,.055,.064);
  return mix(rain,c,day);
}
kernel void air(uint2 id [[thread_position_in_grid]],constant View &v [[buffer(0)]],
  texture2d<float,access::read> col [[texture(0)]],texture2d<float,access::read_write> hdr [[texture(1)]]){
  float2 uv=(float2(id)+.5)/v.image.xy;
  float3 r=ray(uv,v);
  float f=v.shake.z;
  float4 a=col.read(id);float depth=a.w;
  float k=sm(296,434,f)*sm(959,760,f);
  float3 c=a.rgb;
  if(depth<.0001)c+=sky(r,f,uv);
  else{
    float fog=f<120||f>=780?.016:mix(.0173,.00075,sm(270,433,f));
    float haze=1.-exp(-fog*max(0.,depth-(f<120||f>=780?7.:3.)));
    float3 air=mix(float3(.009,.056,.081),float3(.026,.074,.105),k);
    if(f>=120&&f<370)air+=float3(.033,.103,.13)*exp(-sq(r.y*6.7)-sq(r.x*6))*sm(310,243,f);
    c=mix(c,air,haze);
    // Screen-space contact shadows hold tiny mechanical details together.
    float occ=0;
    for(int i=0;i<10;i++){
      float2 offset=rot(float2(1.8+1.22*i,0),i*2.39996)*v.image.x/1280;
      float d=col.read(uint2(clamp(float2(id)+offset,float2(0),v.image.xy-1))).w;
      float diff=(depth-d)/depth;
      occ+=sm(.002,.017,diff)*sm(.23,.046,diff);
    }
    c*=1-.061*occ;
  }
  if(f>736&&f<866){
    float k=sm(736,780,f)*sm(866,797,f);
    float2 flow=uv*float2(3.4,2.4)+float2(-.008,.01)*(f-780);
    float density=cloudNoise(flow);
    float3 bank=mix(float3(.232,.113,.159),float3(1.48,.75,.34),sm(.11,.82,density));
    float base=(f<779.5?(depth<.1?1.:0.):(depth<.1?1.:sm(13.,21.,depth)));
    c=mix(c,bank,k*min(1.,base+.39*sm(.42,.79,density)));
  }
  if(f<404||f>961){
    float3 b=(f<404?ember(f):float3(0,0,.19))-v.eye.xyz;
    float d=length(b),ang=length(r-b/d)*d;
    float vis=(depth==0||depth>d-1.4)?1.:0.;
    float s=f<120||f>=780?.95:.69+3.25*sm(199,339,f);
    float amp=vis*(sm(404,350,f)+sm(969,987,f));
    float flare=(.26*exp(-1.62*ang/s)+.041*exp(-.51*ang/s));
    float2 du=uv-float2(.5)-.5*float2(.5625,-1)*float2(dot(b,v.right.xyz),dot(b,v.up.xyz))/(v.up.w*dot(b,v.dir.xyz));
    flare+=.12*exp(-abs(du.y)*290-abs(du.x)*5);
    c+=float3(1.29,.014,.006)*amp*flare;
  }
  float3 sum=v.image.z<.5?float3(0):hdr.read(id).rgb;
  hdr.write(float4(sum+min(float3(18),max(c,float3(0)))/v.image.w,1),id);
}
kernel void isolate(uint2 id [[thread_position_in_grid]],texture2d<float,access::read> hdr [[texture(1)]],texture2d<float,access::write> bloom [[texture(2)]]){
  float3 c=hdr.read(id).rgb;
  bloom.write(float4(c*sm(.21,1.19,max(c.x,max(c.y,c.z))),1),id);
}
float3 rollOff(float3 a){
  return saturate((a*(2.51*a+.03))/(a*(2.43*a+.59)+.14));
}
kernel void printFilm(uint2 id [[thread_position_in_grid]],constant View &v [[buffer(0)]],texture2d<float,access::read> hdr [[texture(1)]],texture2d<float> bloom [[texture(2)]], device uchar4 *out [[buffer(1)]]){
  constexpr sampler s(filter::linear,mip_filter::linear,address::clamp_to_edge);
  float2 uv=(float2(id)+.5)/v.image.xy;
  float3 c=hdr.read(id).rgb;
  float3 glow=0;
  for(int i=0;i<5;i++){
    float l=2.5+i*1.35+log2(v.image.x/1920.);
    glow+=bloom.sample(s,uv,level(l)).rgb*(.056-.006*i);
  }
  c+=glow;
  c*=mix(.57,1.,sm(297,459,v.shake.z)*sm(901,784,v.shake.z));
  float vig=dot(uv-.5,uv-.5);
  c*=1.-.84*vig;
  c=pow(rollOff(max(c-.0045,float3(0))*.93),float3(.45455));
  float grain=hash21(float2(id)+floor(v.shake.z+.5)*float2(71.4,1.8))-.5;
  c+=.021*grain;
  out[id.y*uint(v.image.x)+id.x]=uchar4(uchar3(saturate(c)*255.+.5),255);
}
