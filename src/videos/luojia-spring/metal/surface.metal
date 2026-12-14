struct Vertex {float4 p,n,action;};
struct Hit {float4 position [[position]];float3 p,n;float2 uv;float3 data [[flat]];};
bool plant(int mat){return mat==Leaf||mat==Blossom||mat==FineLeaf;}
bool masked(int mat){return plant(mat)||mat==Inscription||mat==SealText;}
constexpr sampler atlasS(coord::normalized,address::clamp_to_edge,filter::linear,mip_filter::linear);
float4 mask(Hit h,texture2d<half> atlas){
  int index=int(h.data.z+.5);
  float2 uv=(float2(index%4,index/4)+clamp(h.uv,.004,.996))*.25;
  float4 ink=float4(atlas.sample(atlasS,uv));
  if(ink.a<.36)discard_fragment();
  return ink/max(.32,ink.a);
}
float3 motion(float3 p,int mat,float4 a,constant View& c){
  if(plant(mat)){
    float s=c.eye.w;
    float pulse=sin(s*2.48+p.z*.52+p.x*.67)+.39*sin(s*5.6+a.w);
    p.x+=.055*pulse;p.y+=.032*sin(a.w+3*s+p.z);
  }
  if(a.w>=14.&&a.w<=24.){
    float signX=a.w>=20.?-1.:1.;
    int part=int(a.w)-(signX<0.?6:0);
    float time=c.dir.w==10.?c.right.w*5.:c.eye.w-16.;
    float phase=time*5.81+3.88*a.x;
    float3 pivot=a.xyz;
    if(part<18){
      float side=part%2==0?1.:-1.;
      float angle=signX*side*(part>=16?-.346:.412)*sin(phase);
      float2 r=p.xy-pivot.xy;
      p.xy=pivot.xy+r*cos(angle)+float2(-r.y,r.x)*sin(angle);
    }
    p.x+=signX*1.25*(time-2.);
    p.y+=.021-.021*cos(phase*2.);
  }
  if(a.w==26.){
    p.z+=(a.y-p.y)*.16*sin(c.eye.w*4.36+p.x*2.19);
  }
  if(a.w==12.){
    float angle=.28-.43*smoothstep(.02,.53,c.right.w)+.053*sin(7.*c.right.w);
    float3 axis=float3(.4,0.,.9165);
    float3 r=p-a.xyz;
    p=a.xyz+r*cos(angle)+cross(axis,r)*sin(angle)+axis*dot(axis,r)*(1.-cos(angle));
  }
  if(a.w==13.){
    p.x+=.043*sin(c.eye.w*4.92+3.7*p.y+1.6*p.z);
    p.z+=.032*sin(c.eye.w*4.05+5.2*p.x);
  }
  return p;
}
Hit world(Vertex a,constant View& c){
  int mat=int(a.p.w+.5);
  float3 p=motion(a.p.xyz,mat,a.action,c),n=a.n.xyz;
  if(a.action.w>=34&&a.action.w<=44){
    p=motion(a.p.xyz,mat,float4(a.action.xyz,a.action.w-20),c);
    p-=c.light.xyz*((p.y-13.52)/c.light.y);
  }
  if(a.action.w==10){
    float3 r=c.wing.xyz,u=cross(r,c.nose.xyz),b=-c.nose.xyz;
    float3x3 model=float3x3(r,u,b);
    p=c.flyer.xyz+model*p*c.flyer.w;n=model*n;
  }
  if(a.action.w==11){
    float3 destination=a.action.xyz;
    float u=c.right.w;
    float k=hash(destination.xz),phase=hash(destination.yz+9.6);
    float3 center,vel;
    if(c.dir.w==9.){
      float k1=4.73+phase*1.6,side=sign(destination.x)*(.85+k*.36);
      float vx=side*34.2,vy=destination.y-.73,vz=-25.-5.1*k;
      center=destination+float3(vx*sq(1.-u),vy*(powr(saturate(u),k1)-1.),vz*(u-1.));
      vel=float3(-vx*(.14+.97*(1.-u)),vy*k1*powr(saturate(u),k1-1.),vz);
    }else{
      float w=u-.526667;
      vel=float3(34.+39.*k,9.+15.*phase,-39.+16.*phase);
      center=destination+w*vel+float3(1.51*cos(phase*tau+u*4.),1.763*sin(k*18.+u*5.),0);
    }
    float3 nose=normalize(vel);
    float angle=.774*sin(tau*phase+u*4.98)+.15;
    float3 base=normalize(cross(nose,float3(0,1,0)));
    float3 right=cos(angle)*base+sin(angle)*cross(base,nose);
    float3x3 model=float3x3(right,cross(right,nose),-nose);
    p=center+model*p;n=model*n;
  }
  float index=a.action.z+((mat==Inscription||mat==SealText)?6.f:0.f);
  return {project(p,c),p,n,a.action.xy,float3(a.p.w,a.n.w,index)};
}
vertex Hit surface(uint i [[vertex_id]],constant View& c [[buffer(0)]],device const Vertex *data [[buffer(1)]]){
  return world(data[i],c);
}
vertex Hit mirrored(uint i [[vertex_id]],constant View& c [[buffer(0)]],device const Vertex *data [[buffer(1)]]){
  Hit h=world(data[i],c);h.position=project(h.p*float3(1,-1,1),c);
  int mat=int(h.data.x+.5);
  if(mat==Lake||mat==Terrace||mat==Scatter)h.position=float4(2.,2.,2.,1.);
  return h;
}
vertex Hit caster(uint i [[vertex_id]],constant View& c [[buffer(0)]],device const Vertex *data [[buffer(1)]]){
  Vertex a=data[i];Hit h=world(a,c);
  h.position=float4(lightMap(a.p.xyz,c),1);
  if((a.action.w>=10&&a.action.w<=24)||a.action.w>=34||a.p.w==Lake)h.position=float4(2,2,2,1);
  return h;
}
fragment void silhouette(Hit h [[stage_in]],texture2d<half> atlas [[texture(0)]]){
  if(masked(int(h.data.x+.5)))mask(h,atlas);
}
float3 paint(int mat){
  switch(mat){
    case Limestone:return float3(.848,.779,.638);
    case Trim:return float3(.873,.777,.642);
    case Granite:return float3(.342,.304,.29);
    case Mortar:return float3(.461,.378,.276);
    case Stucco:return float3(.78,.615,.42);
    case DarkStone:return float3(.167,.141,.147);
    case WallBrick:return float3(.424,.317,.235);
    case Terrace:return float3(.246,.245,.254);
    case Road:return float3(.181,.175,.163);
    case Walk:return float3(.409,.364,.335);
    case Porcelain:return float3(.021,.243,.233);
    case Celadon:return float3(.012,.098,.112);
    case Gold:return float3(.953,.474,.104);
    case Copper:return float3(.415,.189,.041);
    case Garnet:return float3(.371,.051,.036);
    case Rosewood:return float3(.201,.051,.042);
    case Charcoal:return float3(.038,.026,.026);
    case Bronze:return float3(.135,.067,.029);
    case Window:return float3(.032,.071,.089);
    case Glass:return float3(.082,.189,.238);
    case Inscription:return float3(.002,.001,.002);
    case SealText:return float3(.242,.025,.018);
    case StreetLight:return float3(.061,.086,.088);
    case Paint:return float3(.93,.735,.473);
    case Enamel:return float3(.025,.422,.489);
    case Rubber:return float3(.018,.014,.014);
    case Steel:return float3(.454,.441,.466);
    case Leather:return float3(.288,.086,.029);
    case Basket:return float3(.684,.399,.151);
    case Bark:return float3(.111,.058,.041);
    case Leaf:return float3(.144,.318,.054);
    case FineLeaf:return float3(.034,.209,.089);
    case Blossom:return float3(1.27,.767,.958);
    case Flower:return float3(1.,.671,.784);
    case Blush:return float3(1.,.163,.311);
    case Filament:return float3(.996,.586,.437);
    case Pollen:return float3(1.,.56,.066);
    case Sepal:return float3(.464,.127,.051);
    case Lawn:return float3(.167,.342,.082);
    case Hill:return float3(.043,.122,.131);
    case Skyline:return float3(.26,.321,.427);
    case CityGlass:return float3(.143,.261,.352);
    case Pier:return float3(.23,.167,.148);
    case Paper:return float3(1.04,.051,.027);
    case Underside:return float3(.62,.023,.033);
    case Fold:return float3(1.46,.783,.234);
    case GoldPaper:return float3(1.43,.617,.09);
    case Ivory:return float3(1.17,.937,.699);
    case Pin:return float3(.061,.074,.091);
    case Cotton:return float3(.97,.912,.722);
    case Navy:return float3(.022,.034,.077);
    case Skin:return float3(.68,.354,.198);
    case Hair:return float3(.021,.007,.009);
    case Ochre:return float3(.792,.269,.043);
    case Indigo:return float3(.023,.064,.23);
    case Sage:return float3(.085,.26,.198);
    case Denim:return float3(.104,.161,.253);
    case Lamp:return float3(1,.64,.313);
    case Scatter:return float3(1.15,.528,.717);
    default:return float3(.043,.029,.038);
  }
}
float3 shade(Hit h,constant View& c,texture2d<half> atlas,depth2d<float> shadowMap,bool mirror){
  float3 p=h.p,v=normalize(c.eye.xyz*(mirror?float3(1,-1,1):white)-p);
  float3 n=normalize(h.n),sun=c.light.xyz;
  int mat=int(h.data.x+.5);
  bool foliage=plant(mat),tile=mat==Celadon||mat==Porcelain;
  float3 base=paint(mat)*h.data.y;
  if(masked(mat)){
    float4 a=mask(h,atlas);
    if(foliage)base*=a.rgb;
  }
  if(!foliage)n=faceforward(n,-v,n);
  float d=distance(p,c.eye.xyz);
  float light=visibility(p,n,c,shadowMap);
  float nl=dot(n,sun);
  float2 st=abs(n.y)>.66?p.xz:float2(abs(n.z)>.707?p.x:p.z,p.y);
  float grain=noise(st*86.)*.4+noise(st*15.)*.34+noise(st*3.7)*.26;
  float3 r=reflect(-v,n);
  float fres=powr(1-saturate(dot(n,v)),4.);
  float spec=powr(saturate(dot(r,sun)),76.);
  if(mat<=Walk||mat==Pier){
    base*=.786+.316*grain+.114*noise(st*1.47);
    if(mat==WallBrick||mat==Terrace||mat==Walk||mat==Mortar||mat==Granite||mat==Pier){
      float2 grid=st/(mat==WallBrick?float2(.36,.132):mat==Mortar?float2(.852,.47):
                        mat==Granite?float2(1.14,.45):mat==Pier?float2(2.2,.86):float2(1.228,.762));
      grid.x+=.5*fmod(floor(grid.y),2.);
      float2 q=abs(fract(grid)-.5);
      float edge=max(q.x,q.y);
      float gap=(mat==WallBrick?.054:.012);
      float fade=1.-smoothstep(mat==WallBrick?13.:28.,mat==WallBrick?32.:86.,d);
      base*=.837+.242*hash(floor(grid))+.067*noise(st*.315);
      base*=1.-.56*smoothstep(.5-gap,.5,edge)*fade;
      base+=.068*fade*smoothstep(.5-2*gap,.5-gap,edge)*(1.-smoothstep(.5-gap,.5,edge));
    }
  }
  if(mat==Stucco||mat==Limestone||mat==Trim){
    float age=fbm(st*float2(4.18,.741)+.233*noise(st*3.8));
    float stain=smoothstep(.43,.86,age);
    base*=1.04-stain*float3(.119,.144,.156);
    if(abs(n.y)<.5){
      float line=abs(fract(p.y*1.27)-.5);
      base*=1.-.101*smoothstep(.49,.5,line)*(1.-smoothstep(21.,55.,d));
    }
  }
  if(mat==Bark){
    float2 xy=float2(p.x+p.z*.71,p.y*.18);
    base*=.368+1.28*noise(xy*14)+.193*grain;
    base*=.601+.44*smoothstep(0.,1.54,p.y);
  }
  if(mat==Skyline||mat==CityGlass){
    float2 grid=st/float2(2.5,3.57);
    float2 cell=abs(fract(grid)-.5);
    float lit=hash(floor(grid));
    if(cell.x<.372&&cell.y<.292){
      base*=.26+.73*lit;
      if(c.dir.w>=8&&lit>.83)base+=float3(2.55,1.3,.57);
    }
  }
  float hemi=.48+.42*n.y;
  float3 ambient=c.ambient.rgb*(.367+.53*hemi);
  ambient+=float3(.25,.165,.126)*max(0.,-n.y);
  float3 direct=c.key.rgb*max(nl,0.)*light;
  if(foliage){
    float thin=mat==Blossom?.92:.27;
    direct=c.key.rgb*(.18+.86*max(0.,nl)+thin*max(0.,-nl))*(.12+.88*light);
    ambient*=mat==Blossom?float3(1.07,.91,1.04):float3(.583,.66,.616);
    base*=mat==Blossom?1.02:.92;
  }
  float3 col=base*(ambient+direct);
  if(mat==Blossom){
    col*=float3(1.12,1.07,.992)*(.98+.109*noise(p.zy*2.87));
    float rim=powr(saturate(dot(v,-sun)),3.)*.55+.18;
    col+=float3(.671,.38,.195)*light*rim;
  }
  if(tile){
    float patina=.874+.236*noise(st*2.5)+.19*noise(p.xz*float2(.96,.82));
    col*=patina*float3(.89,.864,.9);
    col*=1.-.237*max(.0,1.-abs(fract(p.y*6.45)-.5)*13.);
  }
  if(mat==Window||mat==Glass){
    float k=h.data.y;
    float ref=saturate(r.y*.83+.37);
    col=base*.72+float3(.12,.224,.312)*ref+float3(.221,.21,.196)*fres;
    col*=.63+noise(st*2.1)*.61;
    if(k>1.09)col+=float3(1,.46,.13)*(c.dir.w>=8?2.1:.51)*k*(.46+.59*noise(st*2.24));
    col+=c.key.xyz*3.4*spec*light;
  }
  if(tile||mat==Gold||mat==Steel||mat==Copper||mat==Enamel||mat==Bronze){
    float3 specTint=mat==Gold||mat==Bronze||mat==Copper?float3(1,.629,.27):white;
    float stripe=smoothstep(-.06,.327,r.y)*(1.-smoothstep(.29,.64,r.y));
    float shine=mat==Steel?1.:tile?.27:.63;
    float3 sky=c.ambient.xyz*(.091+.53*stripe+.48*fres+.22*saturate(r.y));
    float3 reflected=sky+c.key.xyz*light*(2.43*spec+6.7*powr(saturate(dot(r,sun)),456.));
    col+=specTint*shine*reflected;
    if(tile)col+=float3(.23,.364,.48)*saturate(n.y)*light*powr(saturate(dot(r,sun)),7.)*.65;
    if(mat==Steel){
      float mottled=fbm(r.xy*5+r.z*3.46);
      float3 environment=mix(float3(.049,.031,.019),float3(.449,.268,.099),smoothstep(-.48,-.13,r.y));
      environment=mix(environment,mix(float3(.048,.069,.064),float3(1.31,.77,.843),smoothstep(.45,.67,mottled)),smoothstep(-.19,.02,r.y));
      environment=mix(environment,float3(1.26,1.81,1.96),smoothstep(.45,.81,r.y+.68*(mottled-.5)));
      col=col*.29+environment*.86+c.key.xyz*powr(saturate(dot(r,sun)),184.)*6;
    }
  }
  if(mat==Paper||mat==Underside||mat==Fold||mat==Ivory||mat==GoldPaper){
    col=base*(.43+.48*n.y+.69*abs(nl)+float3(.16,.149,.135));
    col+=base*c.key.xyz*(.29*max(0.,nl)+.185*fres);
    if(mat==Paper)col.g+=.024;
    if(c.dir.w>=8&&mat==Paper)col*=float3(1.38,.545,.419);
    if(c.dir.w>=8){
      if(mat==Fold||mat==Ivory)col+=base*(1.26*abs(nl)+.387);
      float glint=(mat==Paper||mat==Underside?.36:2.88)*powr(saturate(dot(r,sun)),45.)+.119*fres;
      col+=glint*float3(1.,.602,.247);
      col+=float3(.184,.116,.189)*sq(saturate(-nl));
      float haze=smoothstep(5.,31.,d)*(c.dir.w==10&&distance(p,c.flyer.xyz)<4.?.016:.183);
      col=mix(col,float3(2.13,.977,.617),haze);
    }
  }
  if(mat==Flower||mat==Blush||mat==Scatter||mat==Filament||mat==Pollen)
    col+=base*c.key.xyz*(.38*light*max(0.,-nl)+.13);
  if(mat==Lamp)col=base*2.71;
  if(mat==Swallow)col=float3(.078,.081,.128);
  if(mat==Hill)col=base*(.68+.52*fbm(p.xy*.731));
  if(c.dir.w==8&&mat>=Pin&&mat<=Denim){
    float rim=powr(saturate(fres),.69)*(.15+.85*saturate(nl+.19));
    col=col*.213+c.key.xyz*rim*.26;
  }
  if(mat==Road){
    float2 local=p.xz;
    float dapple=smoothstep(.41,.615,fbm(local*float2(.742,1.022)+noise(local*3.15)*.25));
    col+=c.key.rgb*base*dapple*(.58+.42*sin(local.x*1.5+local.y*.73));
    col+=float3(.069,.084,.103)*fres;
  }
  if(mat==Road||mat==Lawn||mat==Terrace||mat==Walk||mat==Pier){
    col+=c.key.xyz*light*spec*(.112+.146*grain);
    if(mat==Lawn)col*=.55+.71*grain;
  }
  return col;
}
fragment half4 reflection(Hit h [[stage_in]],constant View& c [[buffer(0)]],texture2d<half> atlas [[texture(0)]],depth2d<float> shadows [[texture(1)]]){

  float3 col=shade(h,c,atlas,shadows,true);
  return half4(half3(col),1);
}
constexpr sampler linearS(coord::normalized,address::clamp_to_edge,filter::linear);
float wave(float2 p,float t){
  float2 a=p*float2(.85,4.84);
  return .36*noise(a+float2(1.32,.82)*t)+.31*noise(a*2.17-float2(.82,2.33)*t)
      +.176*noise(a*4.34+float2(1.43,3.5)*t)+.12*noise(p*float2(.57,.96)-.65*t);
}
fragment half4 light(Hit h [[stage_in]],constant View& c [[buffer(0)]],texture2d<half> atlas [[texture(0)]],depth2d<float> shadows [[texture(1)]],texture2d<half> sky [[texture(2)]],texture2d<half> reflected [[texture(3)]]){
  int mat=int(h.data.x+.5);
  float3 p=h.p,rel=p-c.eye.xyz;
  float d=dot(c.dir.xyz,rel);
  float3 col=shade(h,c,atlas,shadows,false);
  if((mat==Terrace&&c.air.y==1&&p.y<.009)||mat==Lake){
    float3 ray=normalize(rel);
    bool lake=mat==Lake;
    float2 uv=h.position.xy/c.image.xy;
    float2 w=p.xz;
    float2 off;
    float cover=1;
    if(lake){
      float time=c.eye.w;
      float a=wave(w,time);
      off=float2(wave(w+float2(.036,0),time)-a,wave(w+float2(0,.008),time)-a)*float2(1.6,2.73);
      off+=float2(noise(w*.65+time*.19),noise(w*1.27-time*.31))*.084-.042;
      off*=1.-.95*smoothstep(18.,85.,d);
    }else{
      off=(float2(noise(w*18.64),noise(w*14.53))-.5)*.024;
      cover=smoothstep(.34,.56,fbm(w*float2(.59,1.25))+.032);
    }
    float3 normal=normalize(float3(off.x,1,off.y));
    float3 r=reflect(ray,normal);
    float3 env=heavens(r,c,sky);
    float2 pos=uv+off*float2(.37,.62);
    float4 obj=float4(reflected.sample(linearS,pos));
    float3 bounce=obj.rgb+(lake?env:float3(.32,.47,.73))*(1.-obj.a);
    if(lake){
      bounce=mix(bounce,env*.35,.81*smoothstep(18.,75.,d));
      bounce*=float3(.665,.643,.782);
    }
    float fr=powr(1.-saturate(-dot(ray,normal)),4.);
    if(lake){
      col=mix(float3(.023,.091,.173),bounce,.166+.664*fr);
      col+=c.key.xyz*(powr(saturate(dot(c.light.xyz,r)),923.)*2.77);
    }else col=mix(col,bounce,(.175+.46*fr)*(.25+.75*cover));
  }
  return half4(half3(col),half(d));
}
