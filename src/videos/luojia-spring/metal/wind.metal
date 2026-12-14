float random1(uint x){
  x=(x^61u)^(x>>16u);x*=9u;x=x^(x>>4u);x*=0x27d4eb2du;x=x^(x>>15u);
  return float(x)/4294967296.f;
}
vertex Hit airborne(uint i [[vertex_id]],uint j [[instance_id]],constant View& c [[buffer(0)]]){
  float t=c.eye.w;
  uint id=j*19+310;
  int cut=int(c.dir.w);
  float3 s=float3(random1(id),random1(id+1),random1(id+2));
  float a=random1(id+3),b=random1(id+4),q=random1(id+5);
  float3 center=float3(0,5,2),spread=float3(34,13,52);
  float size=.011+.029*powr(a,2.);
  if(cut==1)center.z=17;
  if(cut==2){center=float3(0,2,-1);spread=float3(8,6,10);size*=.57;}
  if(cut==3)center=float3(0,7,13);
  if(cut==4){center=float3(0,8,-13);spread=float3(9,19,41);}
  if(cut==5)center=float3(0,18,1);
  if(cut==6||cut==7||cut==10){center=float3(0,28,-5);spread=float3(122,54,137);size*=2.04;}

  if(cut==8||cut==9){center=float3(0,3,-3);spread=float3(36,11,58);size*=.75;}
  float speed=.78+.87*b,cycle=t*speed+q*tau;
  s=fract(s+float3(2.*speed,-.71*(.65+q),-.68*speed)*t/spread);
  float3 p=(s-.5)*spread+center;
  p+=float3(.51*sin(cycle*2.+p.y),.85*sin(cycle+.42*p.x),1.26*cos(cycle*1.23+p.z*.53));
  float3 toPlane=p-c.flyer.xyz;
  float wake=exp(-.318*dot(toPlane.xy,toPlane.xy))*smoothstep(0.,2.,toPlane.z)*(1.-smoothstep(2.,8.,toPlane.z));
  p.xy+=wake*float2(cos(cycle*1.1),sin(cycle))*1.31;
  float theta=cycle*3.14,phi=t*3.4+tau*a;
  float3 tangent=float3(cos(theta),sin(theta),0.);
  float3 crossAxis=float3(-sin(theta)*cos(phi),cos(theta)*cos(phi),sin(phi));
  float3 n=normalize(cross(tangent,crossAxis));
  const float2 outline[12]={float2(0,-1),float2(-.347,-.564),float2(-.61,.071),
    float2(-.637,.543),float2(-.481,.877),float2(-.192,.994),float2(.018,.831),
    float2(.221,1.018),float2(.495,.884),float2(.662,.538),float2(.612,.036),float2(.33,-.611)};
  float2 x=i%3==0?float2(0,.13):outline[(i/3+i%3-1)%12];
  size*=smoothstep(.196,cut==2?.43:.86,distance(p,c.eye.xyz));
  p+=size*(tangent*x.x+crossAxis*x.y+n*(.71*x.x*x.x+.116*x.y*x.y));

  return {project(p,c),p,n,x,float3(float(Scatter),.73+.41*b,0.)};
}
fragment half4 pollen(Hit h [[stage_in]],constant View& c [[buffer(0)]]){
  float3 view=h.p-c.eye.xyz;
  float d=dot(c.dir.xyz,view);
  float k=h.data.y;
  float3 pigment=mix(float3(.994,.122,.282),float3(1,.709,.799),smoothstep(-.89,.43,h.uv.y)*k);
  float3 light=float3(.732,.583,.73)+c.key.xyz*(.37+.62*abs(dot(h.n,c.light.xyz)));
  float gloss=.56+.43*smoothstep(-.6,.51,h.uv.x)+.115*abs(h.uv.y);
  float3 highlight=c.key.rgb*.46*sq(saturate(dot(h.n,normalize(view))));
  return half4(half3((light*pigment*gloss+highlight)*k),half(d));
}
