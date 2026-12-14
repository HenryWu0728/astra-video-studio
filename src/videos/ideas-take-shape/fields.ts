// All distances use the screen height as one unit. The last view looks along
// the seven layers of the first ray-traced frame. No previous frames are read.
export const field = /* glsl */ `
uniform float seconds;
const float TAU=6.283185307;
float sq(float x) {return x*x;}
float gauss(float x){return exp(-x*x);}
float pulse(float t,float center,float scale){return gauss((t-center)/scale);}
float ramp(float a,float b){return smoothstep(a,b,seconds);}
float turn(){
  return .16*ramp(.34,2.3)-.48*ramp(2.3,3.63)+1.8907963*ramp(3.21,4.92);
}
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float spread(){return ramp(1.72,3.92);}
float head(){
  return -.04-.18*ramp(.1,1.24)+.49*ramp(1.02,2.57)+.91*ramp(2.35,3.55);
}
float contour(float u,float layer){
  float s=seconds;
  float a=ramp(.4,2.68),b=ramp(1.82,3.45);
  float align=ramp(3.61,4.905);
  float center=a*(.15*sin(4.9*u-2.99*s+.93)+.045*sin(7.*u+2.*s));
  float v=layer/3.;
  float organic= v*.29*spread()*cos(3.1*u-1.93*s+.35*v)
    +b*.11*v*sin(4.4*u+1.31*s)+b*.052*sin(6.21*u-2.*s+.8*v);
  // Match x at three heights on each physical layer. Continue its velocity
  // through the blend so there is no doubled image when the surfaces appear.
  const vec3 rails[7]=vec3[7](
    vec3(740.,716.,659.),vec3(635.,624.,592.),vec3(548.,551.,539.),
    vec3(462.,480.,481.),vec3(381.,416.,430.),vec3(313.,361.,390.),vec3(240.,309.,345.));
  const vec3 velocities[7]=vec3[7](
    vec3(-1.4,-3.8,-9.2),vec3(-.6,-1.85,-4.3),vec3(-.3,-.87,-2.),
    vec3(.2,0.,-.2),vec3(.4,.57,1.),vec3(.76,1.6,1.9),vec3(1.14,2.,3.2));
  int k=int(layer+3.);
  vec3 rail=rails[k]+velocities[k]*max(-6.,30.*(s-5.));
  float px=rail.y+(rail.z-rail.x)*u+2.*(rail.x+rail.z-2.*rail.y)*u*u;
  float target=(480.-px)/540.;
  return mix(center+organic,target,align);
}
vec3 cold=vec3(.22,.52,1.);
vec3 warm=vec3(1.,.46,.124);
`;

export const screenVertex = /* glsl */ `
varying vec2 panel;
void main(){
  panel=position.xy*vec2(.8888889,.5);
  gl_Position=vec4(position.xy,0.,1.);
}`;

export const filaments =
  field +
  /* glsl */ `
varying vec2 panel;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec3 flare(vec2 d,float power){
  float r=length(d);
  vec3 col=vec3(1.,.9,.62)*gauss(r/.009)*2.4;
  col+=warm*(.87*gauss(r/.026)+.36*gauss(r/.087)+.13*gauss(r/.24));
  col+=warm*(.6*gauss(d.y/.00135)*gauss(d.x/.127)+.24*gauss(d.x/.0011)*gauss(d.y/.053));
  return col*power;
}
void main(){
  float t=seconds;
  float angle=turn();
  vec2 st=spin(-angle)*panel;
  float tip=head();
  vec2 light=vec2(tip,contour(tip,0.));
  vec2 d=st-light;
  float ignition=.49+1.05*ramp(.0,.34)-.59*ramp(.4,1.15)+.51*pulse(t,1.25,.11)+.85*pulse(t,2.5,.16);
  float wake=ramp(.1,1.55);
  float flow=ramp(1.45,2.81);
  float finalTurn=ramp(4.05,5.);
  vec3 bg=vec3(.006,.015,.047);
  bg+=vec3(.014,.06,.143)*exp(-dot(panel, panel)*2.74);
  bg+=vec3(.016,.04,.074)*gauss((st.y+.18*sin(3.*st.x-t))/.36)*gauss((st.x+.45)/.58);
  vec3 radiance=vec3(0.);
  for(int i=-3;i<=3;i++){
    float id=float(i);
    bool core=i==0;
    float y=st.y-contour(st.x,id);

    float behind=tip-st.x;
    float on=core?wake:flow*(.7+.3*abs(id)/3.);
    float tail=mix(.073,.94,ramp(.43,2.33));
    float trail=(1.-smoothstep(-.023,.008,-behind+.036*abs(id)))*
       mix(gauss(behind/tail),1.,ramp(1.66,3.53));
    float w=mix(.00107,.0068,finalTurn)*(core?1.3:.85);
    vec3 color=core?warm:mix(cold,vec3(.56,.81,1.),.46+.44*sin(id*13.4));
    float pattern=.64+.35*sin(5.2*st.x-5.6*t+id);
    float wave=gauss((st.x-(t-3.4)*1.68+.23*id)/.22)+gauss((st.x-(t-4.82)*2.51+.048*id)/.32);
    float strength=core?1.:.5+.44*pattern;
    vec3 spec=color*(.53+.56*pattern+wave*.77);
    float bright=gauss(y/w);
    vec3 beam=(spec+vec3(.42,.57,.62)*(.71+.49*wave))*bright;
    beam+=spec*(.29*gauss(y/(3.77*w))+.166*gauss(y/.032)+.076*gauss(y/.10));
    // Fine spectral lines open into a spread of parallel fibers, then fuse.
    for(int side=1;side<=6;side++){
      float k=float(side)-3.5;
      float echo=y-.0029*k*(2.+sin(10.*st.x+id+t*2.));
      float variation=gauss((st.x-.56*sin(k+2.*t+id))/.33);
      beam+=color*gauss(echo/.00091)*variation*.44*(1.-finalTurn)*flow;
    }
    radiance+=beam*strength*on*trail;
  }
  radiance+=flare(d,ignition);
  vec2 comet=vec2((t-4.89)*3.34,0.);
  comet.y=contour(comet.x,0.);
  radiance+=flare(st-comet,ramp(4.62,4.91)*1.15);
  radiance+=cold*.06*flow*gauss((st.y-contour(st.x,1.))/.21);
  vec3 col=bg+1.-exp(-radiance);
  col+=.009*(hash(gl_FragCoord.xy)-.5);
  gl_FragColor=vec4(col,1.);
}`;

export const motesVertex =
  field +
  /* glsl */ `
varying vec3 energy;
varying float softness;
uniform float resolution;
void main(){
  float a=position.x,b=position.y,c=position.z;
  float t=seconds;
  float k=ramp(.36,2.83);
  float settle=ramp(3.91,5.08);
  float layer=floor(a*7.)-3.;
  float offset=fract(a*7.)-.5;
  float u=(b-.5)*2.82+.24*t-.51;
  float z=1.34*(c-.5);
  float radius=.035+.19*(1.-k)+.078*sin(3.5*u+t*2.)*spread();
  float y=contour(u,layer);
  float phase=offset*6.28+u*5.-t*1.99+layer;
  float blur=abs(z+.26*sin(u*3.+t));
  float size=1.16+pow(c,8.)*2.8+blur*blur*4.;
  float dust=step(.91,c);
  vec2 p;
  if(dust>.5){
    z=(c-.91)*13.-.48;
    p=vec2((b-.5)*2.52+.09*t-.26,(a-.5)*1.54+.065*sin(2.1*t+9.*b));
    size=1.6+24.*pow(abs(z),4.);
    p/=1.+z*.4;
    blur=abs(z);
    energy=mix(cold,warm,step(.57,a))*(.31+.23*sin(t*2.8+340.*c))*(1.-.83*blur);
  }else{
    float h=head();
    float behind=h-u;
    float trail=smoothstep(.0,.13,behind)*mix(gauss(behind/.42),1.,k);
    float power=.36*trail*smoothstep(.29,2.04,t);
    float curl=cos(phase)*radius*z;
    float fan=offset*.14*cos(3.*u+1.64*t);
    p=vec2(u,y+(curl+fan)*smoothstep(0.,.43,behind));
    p*=1./(1.+z*.23);
    p=spin(turn())*p;
    energy=mix(cold,warm,1.-step(.5,abs(layer)))*power*(1.32-.91*blur)*(.37+.63*sq(sin(a*680.+3.8*t)));
    size*=.96+.44*sin(16.*a+2.*t);
    // A cool halo of points converges on the first note.
    float orbit=1.-ramp(.78,2.);
    float ring=(.048+.26*a+.025*sin(8.*a-t*3.))*(1.+.56*gauss((t-.5)/.34));
    vec2 focus=vec2(h,contour(h,0.));
    vec2 orb=vec2(cos(b*TAU),sin(b*TAU))*ring;
    orb.y*=.18+.8*a;
    p=mix(p,spin(turn())*focus+spin(t*.55+a*1.1)*orb,orbit);
    energy+=mix(warm,cold,a)*.48*orbit*sq(cos(c*52.+t*2.4))*(1.-a)*(.35+.65*k);
  }
  softness=blur;
  energy*=1.-settle;
  gl_PointSize=max(1.,size*resolution/1080.);
  gl_Position=vec4(p*vec2(1.125,2.),0.,1.);
}`;
export const motesFragment = /* glsl */ `
varying vec3 energy;
varying float softness;
void main(){
 float r=length(gl_PointCoord-.5)*2.;
 float alpha=exp(-r*r*3.)+.26*softness*(1.-smoothstep(.65,1.,r));
 gl_FragColor=vec4(energy*alpha,1.);
}`;
