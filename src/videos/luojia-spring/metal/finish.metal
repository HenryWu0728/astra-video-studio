float depthAt(texture2d<half,access::read> src,int2 p,constant View& c){
  return float(src.read(uint2(clamp(p,int2(0),int2(c.image.xy)-1))).w);
}
float occlusion(texture2d<half,access::read> src,int2 pixel,float d,constant View& c,float phase){
  float span=c.image.y/(2*c.up.w*max(1.,d));
  float radius=clamp(span*.73,3.,65.);
  float sum=0;
  for(int i=0;i<6;i++){
    float angle=phase+2.39996*i;
    int2 delta=int2(round(float2(cos(angle),sin(angle))*(1.+radius*sq((i+.39)/6.))));
    float depthL=depthAt(src,pixel-delta,c),depthR=depthAt(src,pixel+delta,c);
    float2 dz=d-float2(depthL,depthR);
    float range=length(float2(delta))/span;
    float2 v=dz*rsqrt(range*range+dz*dz+.00035);
    float2 valid=saturate(1.-abs(dz)/max(.71,range*4.));
    float a=dot(v,valid);
    sum+=clamp(a-.062,0.,1.);
  }
  return 1.-.65*sum/6.;
}
kernel void air(constant View& c [[buffer(0)]],texture2d<half,access::read> src [[texture(0)]],
  texture2d<float,access::read_write> hdr [[texture(1)]],texture2d<half> sky [[texture(3)]],depth2d<float> shadows [[texture(4)]],uint2 pixel [[thread_position_in_grid]]){
  float2 uv=(float2(pixel)+.5)/c.image.xy;
  float3 dir=screenDir(uv,c),ray=normalize(dir);
  float4 sample=float4(src.read(pixel));
  float d=sample.w;
  float phase=fract(hash(float2(pixel))+.618*c.image.z);
  float3 col=sample.xyz;
  float sn=saturate(dot(c.light.xyz,ray));
  bool sunset=c.dir.w>=8;
  if(d==0.){
    d=620;
    col=heavens(ray,c,sky);
  }else{
    col*=occlusion(src,int2(pixel),d,c,phase*tau);
    float3 mist=sunset?mix(float3(.63,.355,.451),float3(2.42,.92,.38),powr(sn,5.)):
                       mix(float3(.629,.836,1.197),float3(1.96,1.56,1.17),powr(sn,5.));
    float fog=1.-exp(-c.air.x*max(0.,d-2.)-.00142*max(0.,d-148.));
    col=mix(col,mist,fog*.964);
  }
  if(c.dir.w<8||c.dir.w==10){
    float dist=min(d,c.shadow.w*1.32);
    float sum=0;
    float3 origin=lightMap(c.eye.xyz,c),step=(lightMap(c.eye.xyz+dir*dist,c)-origin)/19;
    for(int i=0;i<19;i++){
      float3 p=origin+step*(float(i)+phase);
      if(max(abs(p.x),abs(p.y))<1.){
        float tr=shadows.sample_compare(shadowS,p.xy*float2(.5,-.5)+.5,p.z);
        sum+=tr;
      }
    }
    float intensity=.019+.24*powr(sn,5.)+.54*powr(sn,36.);
    col+=c.key.xyz*intensity*c.air.z*(sum/19)*min(.64,c.air.x*dist)*.63;
  }
  if(c.image.z!=0)col+=hdr.read(pixel).rgb;
  hdr.write(float4(col,1.),pixel);
}
kernel void isolate(constant View& c [[buffer(0)]],texture2d<float,access::read> hdr [[texture(1)]],texture2d<half,access::write> glow [[texture(2)]],uint2 pixel [[thread_position_in_grid]]){
  float3 col=hdr.read(pixel).xyz/c.image.w;
  float l=max(col.r,max(col.g,col.b));
  glow.write(half4(half3(col*smoothstep(.64,2.4,l)),1),pixel);
}
float3 film(float3 color){
  float3 x=max(color,0.);
  float3 v=(x*(2.22*x+.192))/(x*(2.18*x+1.16)+.237);
  return saturate(v);
}
constexpr sampler bloomS(coord::normalized,address::clamp_to_edge,filter::linear,mip_filter::linear);
kernel void printFilm(constant View& c [[buffer(0)]],device uchar4 *output [[buffer(1)]],
  texture2d<float,access::read> hdr [[texture(1)]],texture2d<half> glow [[texture(2)]],uint2 pixel [[thread_position_in_grid]]){
  float2 uv=(float2(pixel)+.5)/c.image.xy;
  float3 col=hdr.read(pixel).xyz/c.image.w;
  float3 bloom=0;
  for(int i=0;i<6;i++){
    float lod=2.5+i+log2(c.image.x/1920.);
    float2 radius=exp2(lod)/c.image.xy;
    for(int j=0;j<5;j++){
      float a=j*tau*.2+i*.73;
      float2 off=float2(cos(a),sin(a))*radius*.81;
      bloom+=float3(glow.sample(bloomS,uv+off,level(lod)).rgb)/30.;
    }
  }
  col+=bloom*float3(.208,.16,.143);
  if(c.dir.w==2.){
    float4 center=project(float3(-.142,1.204,.036),c);
    float2 q=(uv-.5-center.xy/center.w*float2(.5,-.5))*float2(1.777778,1.);
    float k=exp(-sq((c.right.w-.194)*14.));
    float shine=exp(-length(q)*39.)+.76*exp(-33.*abs(q.x)-460.*abs(q.y))+.66*exp(-24.*abs(q.y)-828.*abs(q.x));
    col+=k*float3(3.73,2.45,1.11)*shine;
    float4 edge=project(float3(-.107,1.224,.021),c);
    float2 star=(uv-.5-edge.xy/edge.w*float2(.5,-.5))*float2(1.77778,1.);
    float flash=exp(-sq((c.right.w-.103)*23.));
    col+=flash*float3(2.33,1.49,.68)*(exp(-length(star)*49.)+.53*exp(-62.*abs(star.x+star.y)-661.*abs(star.x-star.y)));
    col+=float3(.429,.205,.091)*exp(-2.66*length((uv-float2(.027,.071))*float2(1.78,1)));
  }
  if(c.dir.w==0.){
    float3 exposed=col;
    float2 center=float2(.121-.36*c.right.w,.052);
    float2 q=(uv-center)*float2(1.77778,1.);
    float lengthQ=length(q);
    float a=atan2(q.y,q.x);
    float ray=.35+.6*noise(float2(a*19.,3.46))+.24*noise(float2(a*4.,7.3));
    float edge=exp(-4.88*lengthQ);
    float glare=.296*edge+.29*powr(ray,2.)*exp(-2.8*lengthQ)+1.78*exp(-19.*lengthQ);
    col+=float3(1.,.619,.251)*glare;
    float line=q.x*.72-q.y*.705;
    float radial=exp(-abs(line)*4.7)*exp(-lengthQ*2.);
    float streak=(.232+.71*sq(ray))*(.49+.51*noise(float2(a*83.,1.073)));
    col+=float3(1.184,.716,.274)*radial*streak;
    col+=float3(1.7,1.45,.81)*(exp(-483.*abs(q.y)-14.*abs(q.x))+
      exp(-185.*abs(q.x)-22.*abs(q.y))+exp(-244.*abs(q.y+.535*q.x)-17.*lengthQ));
    col=mix(exposed,col,smoothstep(-.49,-.02,c.dir.y));
  }
  if(c.dir.w==1.||c.dir.w==4.){
    float4 source=project(c.eye.xyz+c.light.xyz,c);
    float2 at=c.dir.w==1.?float2(.159-.196*c.right.w,-.071):.5+source.xy/source.w*float2(.5,-.5);
    float2 q=(uv-at)*float2(1.78,1.);
    float a=atan2(q.y,q.x);
    float ray=(.23+.77*noise(float2(a*23.,14.51+c.eye.w*.15)))*(.59+.49*noise(float2(a*64.,2.11)));
    float scatter=exp(-3.78*length(q))*(.4+1.81*ray)*(c.dir.w==4.?.32:.65);
    col+=float3(1.511,.854,.378)*scatter*smoothstep(-.389,-.025,c.dir.y);
  }
  float2 d=uv-.5;
  float4 sp=project(c.eye.xyz+c.light.xyz,c);
  if(sp.w>.0){
    float2 sun=sp.xy/sp.w*float2(.5,-.5);
    float2 r=(sun-d)*float2(1.77778,1.);
    float strength=1.-smoothstep(.35,.86,max(abs(sun.x),abs(sun.y)));
    float3 orig=float3(glow.sample(bloomS,.5+sun,level(4.)).rgb);
    strength*=smoothstep(.94,6.,orig.r);
    float3 flare=c.key.xyz*(.22*exp(-3.1*length(r))+.132*exp(-69.*abs(r.y)-2.*abs(r.x)));
    for(int j=0;j<6;j++){
      float factor=.31+j*.237+.15*sin(31.71*j);
      float k=length((d+factor*sun)*float2(1.7778,1.))/(.018+.081*hash(float2(43,j)));
      flare+=mix(float3(.062,.112,.118),float3(.15,.047,.027),hash(float2(81,j)))*
        (.37*exp(-k*k)+.12*exp(-29.*abs(k-1.)));
    }
    col+=strength*flare*(c.dir.w==9.?.65:1.);
  }
  float vin=1.-.36*dot(d,d)*1.68;
  if(c.dir.w<=7){
    col*=float3(1.006,1.013,1.048);
    col=powr(max(col,.0),float3(1.083,1.063,1.058));
  }
  col=film(col*vin*c.light.w*.73);
  col=col*1.117-.0192;
  col=max(0.27*max(float3(0.),col+.019),col);
  float grey=dot(col,float3(.264,.649,.087));
  col=mix(float3(grey),col,1.181);
  col=powr(saturate(col),float3(.475,.468,.452));
  col=col*float3(1.007,.996,.965)+float3(.009,.013,.031);
  col+=.012*(hash(float2(pixel)+float2(13.7,18.39)*floor(c.air.w+.5))-.5);
  output[pixel.y*uint(c.image.x)+pixel.x]=uchar4(uchar3(saturate(col)*255.+.5),255);
}
