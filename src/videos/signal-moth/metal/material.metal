constant float3 ice=float3(.21,1.23,1.31),brass=float3(1.55,.67,.18),pearl=float3(1.35,1.22,.89),scarlet=float3(4.35,.022,.006);
float3 environment(float3 r){
  float a=abs(r.y);
  float3 c=mix(float3(.008,.013,.024),float3(.047,.21,.25),sm(-.3,.9,r.y));
  c+=exp(-15*a)*ice*.19;
  c+=exp(-32*abs(r.y-.48))*pearl*.61;
  c+=exp(-18*abs(r.y+.35))*brass*.14;
  c+=sm(.82,.96,dot(r,normalize(float3(-1,.5,1))))*ice*1.7;
  c+=sm(.82,.97,dot(r,normalize(float3(.91,.4,-1))))*brass*2.1;
  float2 uv=float2(atan2(r.x,r.z)*28,r.y*58);
  c+=float(r.y<.65)*sm(.84,.88,hash21(floor(uv)))*pearl*1.12;
  return c;
}
float3 ripple(float2 p,float t,float m){
  float2 k=floor(p),a=fract(p)-.5;
  float phase=hash21(k);
  a-=(float2(phase,hash21(k+3))-.5)*.66;
  float r=length(a);
  float b=fract(t*.79+phase);
  float val=sin((r-b*.36)*71)*sm(.125,.0,abs(r-b*.36))*(1-b)*m;
  return float3(a.x*val,0,a.y*val);
}
float3 streetPaint(float3 raw,float3 p,float3 view,float3 n,float f){
  float x=abs(raw.x),z=raw.z,t=f/30,k=morph(f);
  float grit=noise(raw.xz*42)+.45*noise(raw.xz*137);
  float xy=noise(raw.xz*float2(4,27));
  float oil=noise(raw.xz*.74)+.24*grit;
  float m=sm(.23,.8,oil);
  float3 bumps=float3(grit-.77,0,xy-.5)*(.24-.14*m)+ripple(raw.xz*1.47,t,1.1)+ripple(raw.xz*2.7,t,1.);
  float3 r=reflect(-view,normalize(n+bumps));
  float3 c=float3(.006,.011,.018)*grit;
  float line=1-sm(.063,.085,abs(x-.18));
  float dashed=sm(2.1,2.04,abs(fract(z/8)-.5)*8)*(1-sm(.067,.085,abs(x-3.24)));
  float crosswalk=sm(2.23,2.17,abs(fract((z+11)/46)-.5)*46);
  float zebra=sm(.55,.49,abs(fract(x*.76)-.5)*1.85)*crosswalk;
  float edge=1-sm(.035,.079,abs(x-6.18));
  float stops=sm(.19,.16,abs(fract((z+7.6)/46)-.5)*46);
  float paint=max(zebra,max(edge,max(dashed,stops)));
  paint*=sm(6.11,5.98,x);
  c+=mix(float3(.34,.38,.34),float3(.84,.73,.52),k)*paint*(.42+.68*sm(.25,.69,grit));
  c+=brass*line*(.33+.55*k);
  float3 spec=environment(r)*.32;
  float2 q=raw.xz+bumps.xz*float2(2,19);
  spec+=ice*exp(-sq((abs(q.x)-4.84)*1.67))*(.25+.64*sq(cos(q.y*.13)));
  spec+=brass*exp(-sq((abs(q.x)-5.91)*1.97))*.76;
  spec+=float3(.16,.61,.81)*exp(-.47*abs(q.x))*.43;
  float3 b=ember(f);float dist=length(p-b);
  float red=exp(-sq((q.x-b.x)/(.23+.038*abs(p.z-b.z))))*sm(37,0,abs(p.z-b.z));
  spec+=scarlet*(red*.11+1.08/(1+dist*dist));
  c+=mix(spec*(.09+.31*m),ice*.036,k);
  c+=k*(line+edge)*(.17+.47*sq(sin(z*.22+f*.2)))*brass;
  return c;
}
float3 lampGlass(float3 p,float3 n,float3 view,float i,float f,float active){
  float2 q=p.xy;
  float r=length(q);
  float2 cell=q*16;cell.x+=.5*step(.5,fract(floor(cell.y)*.5));
  float2 d=fract(cell)-.5;
  float led=sm(.46,.29,length(d));
  float dotLight=led*(.5+.52*hash21(floor(cell)));
  float rings=.5+.5*cos(155*r);
  float fres=.6+.4*pow(saturate(1-r),.33);
  float3 refl=environment(reflect(-view,normalize(n+float3(.038*d,0))));
  float3 tint=i<.5?float3(1,.009,.003):i<1.5?float3(1,.46,.03):float3(.013,.93,.52);
  float3 c=tint*(.016+.025*rings+.026*led)*(.14+.86*sm(.72,-.18,p.y));
  c+=refl*(.041+.028*rings+.031*led+.32*pow(1-saturate(dot(view,n)),3.));
  c+=tint*active*(.69+.48*rings+2.78*dotLight+1.6*exp(-5*r*r))*fres;
  c+=float3(1,.062,.013)*active*(.12+1.2*led)*exp(-3.28*r*r);
  c+=.15*pearl*sm(.043,0.,abs(r-.915))*(.47+active);
  return c;
}
float3 windows(float3 p,float3 n,float k,float f,float g){
  float face=step(abs(n.x),abs(n.z));
  float2 coord=float2(mix(p.z,p.x,face),p.y);
  float2 q=coord*float2(.81,.57)+k*47;
  float2 cell=floor(q);
  float2 dist=abs(fract(q)-.5);
  float2 w=min(float2(.4),.41*fwidth(q)+.022);
  float2 mask=1-smoothstep(float2(.38,.292)-w,float2(.38,.292)+w,dist);
  float win=mask.x*mask.y;
  float slats=.75+.25*sm(.02,.07,abs(fract(q.y*5)-.5));
  float blind=sm(.06,.0,abs(fract(q.x)-.52));
  win*=mix(slats*(1.-.86*blind),1.,sm(.013,.12,w.x));

  float h=hash21(cell+k);
  float band=hash21(float2(cell.y,k));
  float3 warm=mix(brass,pearl,.6*h);
  float3 cold=mix(float3(.074,.35,.48),ice,h);
  float3 tint=mix(cold,warm,step(.54,k+.18*band));
  float on=sm(.57,.62,h*.72+band*.33);
  float3 c=mix(float3(.003,.008,.014),float3(.026,.066,.091),k)*(.47+.57*band);
  c*=.47+.43*noise(coord*.48);
  c+=tint*win*(.043+on*(.065+.94*sq(h)))*(.34+.66*band);
  c+=.018*ice*float(dist.x>.44);
  c+=float(dist.y>.455)*.018*pearl;
  c*=.54+.46*sm(.024,.056,abs(fract(coord.x*.31)-.5));
  c+=.049*ice*sm(.85,.92,k)*sm(.22,.11,dist.y);

  if(g==2)c*=.52;
  if(g!=2)c+=sm(8,1,p.y)*(.06*ice+.042*brass);
  return c;
}
float3 inlay(float3 q,float sign,float f){
  float x=abs(q.x),z=q.z;
  float t=f/30;
  float d=length(float2(x-61,(z+27)*1.11));
  float s=length(float2(x-36,(z-25)*1.08));
  float a=atan2(z+17,x);
  float v=sin(14*a+5*cos(x*.068))+cos(x*.21+z*.16);
  float3 base=mix(float3(.002,.013,.04),float3(.017,.26,.31),.5+.5*cos(.104*x+.119*z+v));
  float stripe=sm(.88,1.,sin(.46*x+.17*z+v));
  base+=stripe*brass*.17;
  float key=sign<0?s:d;
  float oc=sm(16,14,key);
  float ring=.5+.5*sin(key*2.4);
  base=mix(base,mix(float3(.01,.006,.019),brass*.69,ring),oc);
  base+=sm(.7,0.,abs(key-14.2))*pearl*.95;
  base+=sm(.24,.04,abs(fract(key*.26+t*.11)-.5))*ice*.056;
  base+=sm(.045,.01,abs(fract(atan2(z+27,x-61)*16)-.5))*oc*brass*.67;
  if(sign<0)base=mix(base,scarlet*.95,sm(6,4.5,s));
  return base;
}
fragment float4 light(Vary a [[stage_in]],constant View &v [[buffer(0)]],texture2d<float> mirror [[texture(0)]]){
  float3 p=a.p,raw=a.raw,goal=a.goal;
  float f=v.shake.z, k=a.tint,t=f/30;
  float3 view=normalize(v.eye.xyz-p);
  float3 n=normalize(a.n);
  float3 ng=cross(dfdx(p),dfdy(p));
  if(a.g>=3&&dot(ng,ng)>1e-19)n=normalize(ng);
  if(dot(n,view)<0)n=-n;
  float3 r=reflect(-view,n);
  int m=int(a.kind);
  float dist=length(v.eye.xyz-p);
  float3 c=0;
  float lit=sm(976,986,f)+sm(54,40,f);
  float3 key=normalize(float3(-.6,.82,-.53));
  float facing=saturate(dot(n,key))*.88+.14;
  float rim=pow(1-saturate(dot(n,view)),3.);
  float3 env=environment(r);
  float3 metal=env*(.24+.76*rim);
  float grain=hash21(floor(raw.xy*247)+floor(raw.z*89));
  if(m==Face)c=windows(raw,a.n,k,f,a.g);
  else if(m==Lens)c=lampGlass((raw+float3(0,2.58*k,0)),n,view,k,f,k<.5?lit*.75:0.);
  else if(m==Bulb){
    float3 q=raw;
    if(f>119.5&&f<780)q=normalize(q);
    c=lampGlass(q,n,view,0,f,.89+.11*cos((f>780?f-1080:f)*.42));
    c+=float3(.98,.009,.003)*sm(58,81,f)*sm(981,969,f)*(1+rim);
  }
  else if(m==Road){
    c=streetPaint(raw,p,view,n,f);
    if(f<256&&v.shake.w<.5){
      // Project the second, reflected city through water of varying roughness.
      constexpr sampler sampleMirror(filter::linear,address::clamp_to_edge);
      float2 uv=a.pos.xy/v.image.xy;
      float2 q=raw.xz;
      float wet=sm(.34,.69,noise(q*.51)+.25*noise(q*2.17));
      float2 bump=float2(noise(q*float2(17,41)),noise(q*float2(9,67)))-.5;
      bump+=ripple(q*1.47,t,2.3).xz+.15*(noise(q*132)-.5);
      uv+=bump*float2(.014,.14)*(.95-.66*wet);
      float3 reflection=mirror.sample(sampleMirror,uv).rgb;
      c+=min(reflection,3.)*(.15+.56*wet)*sm(256,232,f);
    }
  }
  else if(m==Wing)c=mix(float3(.009,.014,.019),inlay(goal,k,f),sm(297,434,f));
  else if(m==Sign){
    float2 u=raw.xy*float2(.91,.91)+k*7;
    float2 q=fract(u*float2(1,1));
    float cell=hash21(floor(u));
    float l=min(abs(q.x-.42),min(abs(q.y-.68),abs(q.y-.32)));
    float line=sm(.057,.028,l)*sm(.39,.34,length(q-.5));
    float ring=sm(.065,.02,abs(length(q-.5)-.31));
    float mask=mix(line,ring,step(.55,cell));
    if(k<.22)mask=sm(.075,.018,abs(length((q-.5)*float2(.7,1))-.31));
    else if(k<.46)mask=sm(.046,.02,abs(q.y-.5+abs(q.x-.5)))*sm(.45,.3,abs(q.x-.5));
    else if(k<.74)mask=sm(.15,.08,length(q-.5));
    else mask=sm(.061,.022,abs(abs(q.x-.5)+abs(q.y-.5)-.33));

    c=(k>.46?ice:brass)*(.11+mask*2.6);
  }
  else if(m==Pupil){
    c=scarlet*(.49+1.2*rim)+float3(.81,.11,.016)*pow(saturate(dot(view,n)),8.);
    c+=.49*metal;
    c*=.77+.23*cos(23*raw.y);
  }
  else if(m==Roof){
    float2 q=fract(raw.xz*1.24);
    c=(.24+.61*k)*float3(.064,.15,.18)+metal*.25+float(min(q.x,q.y)<.09)*.08;
    c+=sm(.83,.85,k)*brass*.27;
  }
  else if(m==Shell)c=metal*.71+float3(.007,.035,.047)+.31*brass*sm(.08,.01,abs(fract(raw.z*.4)-.5));
  else if(m==Red)c=scarlet*1.18;
  else if(m==White)c=pearl*k*3.4;
  else if(m==Amber)c=brass*k*1.87;
  else if(m==Cyan)c=ice*k*1.21;
  else if(m==Gold)c=brass*(.77+.52*sq(sin(t*5+raw.x*.27)))+.47*metal;
  else {
    float wear=.54*noise(raw.xy*63)+.29*noise(raw.yz*31)+.17*grain;
    float3 base=m==Steel?float3(.098,.155,.17):m==Paint?float3(.017,.076,.081):m==Copper?float3(.37,.151,.042):float3(.008,.013,.019);
    c=base*(.34+facing)*(.49+wear*.7);
    c+=metal*(.54+.49*wear)*(m==Copper?float3(.91,.47,.18):m==Steel?float3(.52):float3(.136));
    c+=.08*ice*rim;
    if(a.g==0){
      c*=.64+.36*sm(.0,.18,abs(abs(raw.x)-1.19));
      float2 uv=m==Paint?raw.xy:raw.xz;
      float rain=sm(.051,.0,abs(length(fract(uv*15)-.5)-.096))*step(.74,hash21(floor(uv*15)));
      c+=rain*(.23+grain*.47)*ice;
    }
  }
  if(a.g==0){
    float3 b=f<120?ember(f):float3(0,0,.19);
    float power=f<120?1:sm(950,988,f);
    c+=float3(.47,.015,.002)*power*(.096+.57*max(0.,dot(n,normalize(b-p))))/(.32+dot(b-p,b-p));
  }
  if(a.g>=3&&m!=Road){
    float turn=morph(f);
    float3 b=ember(f)-p;
    if(f<420)c+=scarlet*(.24+.56*saturate(dot(normalize(b),n)))*6./(4.+dot(b,b));
    if(m==Face||m==Roof){
      c*=mix(1.,.72,turn);
      c+=turn*inlay(goal,goal.z>3?-1:1,f)*(.46+.54*facing);
      c+=turn*pearl*sm(.94,.997,cos(.155*abs(goal.x)-.114*f))*.21;
      float ignition=sm(360,392,f)*sm(468,414,f);
      c+=ignition*exp(-sq((abs(goal.x)-(f-386)*1.59)/8.))*float3(2.4,.54,.086);

    }
    c+=rim*turn*float3(.025,.062,.083);
  }
  if(m==Bulb&&(f<48||f>973)){
    // The emitter briefly shows a four-lobed afterimage at each relay pulse.
    float frame=f>973?f-1080:f;
    float flash=exp(-sq((frame-7.)/4.))+exp(-sq((frame-36.)/4.))+exp(-sq((frame+12.)/5.));
    float2 uv=float2(abs(raw.x),raw.y)*1.54;
    float2 w=rot(uv-float2(.43,.19),-.57);
    float2 b=rot(uv-float2(.31,-.24),.6);
    float sigil=sm(1.,.83,min(length(w/float2(.49,.21)),length(b/float2(.34,.22))));
    sigil=max(sigil,sm(.056,.03,uv.x)*sm(.44,.36,abs(uv.y)));
    c=mix(c,c*.06,flash*sigil*.93);
  }
  if(a.g<3&&f>=779.5&&f<894){
    float fog=sm(796,884,f);
    float3 mist=mix(float3(.34,.125,.076),float3(1.36,.63,.21),noise(p.xy*.042+.04*t));
    c=mix(mist,c,fog);
  }
  if(m==Steel&&a.g==5&&abs(raw.x)>42&&raw.z<-8){
    float2 xz=float2(abs(raw.x)-61.,(raw.z+27.)/.9);
    float lane=round((length(xz)-6.8)/1.37);
    float flow=(fract(lane*.5)<.25?1.:-1.)*.021;
    float light=sm(.114,.018,abs(fract(atan2(xz.y,xz.x)*2.865+flow*f*1.85+lane*.49)-.5));
    c+=light*(lane>1.5?scarlet*.52:pearl*1.37);
  }
  return float4(c,dist);
}
