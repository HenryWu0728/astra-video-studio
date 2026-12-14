#pragma once

// A Hermite bridge preserves the location and velocity on both sides of a moving cut.
template <class Left,class Right>
inline V connectPath(float f,float a,float b,Left left,Right right){
  float t=sat((f-a)/(b-a));
  V v0=(left(a+.1f)-left(a-.1f))*(5.f*(b-a));
  V v1=(right(b+.1f)-right(b-.1f))*(5.f*(b-a));
  return lerp(left(a),right(b),t*t*(3-2*t))+(v0*(1-t)-v1*t)*t*(1-t);
}
inline void connectShots(float f,int cut,V& eye,V& target,V& plane,V& nose,float& roll,float& fov,float& bank,float& span,float& focus,float& aperture){
  auto tilt=[&](float a){
    V direction=target-eye;
    V ground=unit(v(direction.x,0,direction.z));
    float angle=asinf(unit(direction).y)+a;
    target=eye+len(direction)*(cosf(angle)*ground+sinf(angle)*Y);
  };
  if(cut<=1){
    // Look down onto the reflection, cross the stone slabs, then lift into the canopy.
    float amount=ease(101,120,f)*(1-ease(119.4f,144,f));
    float pitch=asinf(unit(target-eye).y);
    tilt((-1.192f-pitch)*amount);
    fov=mix(fov,57,amount);
    roll=mix(roll,.047f,amount);
    focus=mix(focus,2.38f,amount);
    if(cut==0){float push=1.04f*ease(102,127,f);eye.z-=push;target.z-=push;}
  }
  if(cut==1&&f>190){
    float t=sq(ease(190,218,f));
    V d=target-eye;
    target=eye+rotate(d,-.537f*t);
    roll+=.091f*t;
    aperture+=.084f*t;
  }
  if(cut==2&&f<215){
    float t=1-ease(200,215,f);
    target=eye+rotate(target-eye,.151f*t*t);
    roll=-.061f*t;
    focus+=.275f*t;
  }
  if(cut==2&&f>257){
    float t=ease(257,278,f);
    tilt(.356f*t);roll-=.048f*t;
  }
  if(cut==3&&f<283){
    float t=1-ease(259,283,f);
    tilt(-.406f*t);roll-=.078f*t;
  }
  if((cut==3||cut==4)&&f>=344&&f<=377){
    auto left=[](float frame){
      float u=(frame-270)/90,s=ease(0,1,u);
      return v(-2.42f+2.42f*s,1.06f+1.42f*s,25.4f-22.6f*(.56f*u+.44f*u*u));
    };
    auto right=[](float frame){
      float u=(frame-360)/60;
      return v(.5f*sinf(u*5.7f),2.48f+9*u,-21*u);
    };
    float t=ease(344,377,f);
    eye=connectPath(f,344,377,left,right);
    auto lookA=[&](float frame){
      float u=(frame-270)/90;
      return unit(v(.2f,10.42f-6.89f*ease(.325f,.964f,u),-1-4*u)-left(frame));
    };
    auto lookB=[](float frame){return unit(v(-.33f,3.26f,-7));};
    target=eye+unit(connectPath(f,344,377,lookA,lookB))*mix(8.17f,7.73f,t);
    auto path=[](float k){
      return connectPath(k,344,377,[](float a){return paperPath(3,(a-270)/90);},[](float b){return paperPath(4,(b-360)/60);});
    };
    plane=path(f);nose=unit(path(f+.022f)-path(f-.022f));
    bank=mix(.51f*sinf((f-270)*7/90+.4f),.51f*sinf((f-360)*7/60+.4f),t);
    fov=mix(58,55,t);
    roll=mix(.06f*(1-ease(270,360,f)),-.05f*sinf((f-360)*5.3f/60),t);
  }
  if(cut==4)tilt(.271f*ease(404,426,f));
  if(cut==5){
    tilt(-.307f*(1-ease(412,435,f)));
    float spin=ease(462,491,f);
    target=eye+rotate(target-eye,-.372f*spin);
    roll+=.076f*spin;
  }
  if(cut==6&&f<499){
    float spin=1-ease(469,499,f);
    target=eye+rotate(target-eye,.331f*spin);
    roll-=.087f*spin;
  }
  if((cut==6||cut==7)&&f>=557&&f<=623){
    // A single arcing dolly carries the wide establishing view up to the tower.
    auto left=[](float frame){
      float u=(frame-480)/120;
      return v(-41+24*u,18.f+23.8f*ease(0,1,u)+8*u,54-47*u);
    };
    auto right=[](float frame){
      float u=(frame-600)/90,a=-.859f+1.57f*u;
      return v(34.7f*sinf(a),30.6f+15.87f*u,-72+34.7f*cosf(a));
    };
    auto lookA=[](float frame){
      float u=(frame-480)/120,s=ease(0,1,u);
      return v(-7+9*u,17+7.1f*s,-33-28*s);
    };
    auto lookB=[](float frame){return v(0,35.36f+1.05f*ease(600,690,frame),-72);};
    float t=ease(557,623,f),arc=sq(sinf((f-557)*kPi/66));
    eye=connectPath(f,557,623,left,right)+v(-4.03f,1.43f,0)*arc;
    target=connectPath(f,557,623,lookA,lookB);
    auto path=[](float k){
      return connectPath(k,557,623,[](float a){return paperPath(6,(a-480)/120);},[](float b){return paperPath(7,(b-600)/90);})+
        v(.92f,2.85f,0)*sq(sinf((k-557)*kPi/66));
    };
    plane=path(f);nose=unit(path(f+.022f)-path(f-.022f));
    fov=mix(43.1f+1.84f*ease(480,600,f),40,t);
    roll=mix(.074f*(1-(f-480)/120)-.026f,-.042f+.06f*ease(600,690,f),t)-.067f*arc;
    bank=mix(.51f*sinf((f-480)*7/120+.4f),.51f*sinf((f-600)*7/90+.4f),t);
    span=mix(1.38f,1.22f,t);
  }
  if(cut==8||cut==9){
    // A shallower echo of the gate tilt skims the surface without a frozen frame.
    float t=ease(756,781,f)*(1-ease(779,801,f));
    float pitch=asinf(unit(target-eye).y);
    tilt((-.723f-pitch)*t);
    roll=mix(roll,.068f,t);
    fov=mix(fov,45,t);
    aperture=mix(aperture,.008f,t);
    if(t>0)focus=mix(focus>0?focus:len(target-eye),1.79f,t);
  }
  if(cut==10){
    float high=1-ease(862,897,f);
    tilt(.563f*high);roll=-.064f*high;
  }
}
