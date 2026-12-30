// Live theme backgrounds. Event Horizon, Topo Drift, Paper Tide and White Sakura are GPU
// versions of the scenes in XylarBlox/src/components/scenery.
export const VERT = /* glsl */ `void main(){ gl_Position = vec4(position.xy, 0., 1.); }`;

const HEAD = /* glsl */ `
precision highp float;
uniform vec2 uRes;    // size of the target in pixels
uniform vec2 uCss;    // size of the viewport in CSS pixels
uniform float uTime;
uniform vec2 uMouse;  // -1..1
uniform sampler2D uTree;
out vec4 o;
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec3 h3(vec3 p){ p = fract(p*vec3(.1031,.1030,.0973)); p += dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx)*2.-1.; }
float gn(vec3 p){
  vec3 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.);
  #define C(a) dot(h3(i+a),f-a)
  return mix(mix(mix(C(vec3(0,0,0)),C(vec3(1,0,0)),u.x),mix(C(vec3(0,1,0)),C(vec3(1,1,0)),u.x),u.y),
             mix(mix(C(vec3(0,0,1)),C(vec3(1,0,1)),u.x),mix(C(vec3(0,1,1)),C(vec3(1,1,1)),u.x),u.y),u.z);
}
float fbm(vec3 p,int n){ float t=0.,a=1.; for(int i=0;i<n;i++){ t+=a*gn(p); p*=2.; a*=.5; } return t; }
float dither(){ return (h1(gl_FragCoord.xy+fract(uTime))-.5)/255.; }
#define UV (vec2(gl_FragCoord.x, uRes.y-gl_FragCoord.y)/uRes)
`;

const scene = (body) => HEAD + body;

export const SCENES = {
  monochrome: {
    scale: 1,
    frag: scene(/* glsl */ `
    void main(){
      vec2 p = UV*uCss/300.;
      float t = uTime*.03;
      vec2 w = vec2(gn(vec3(p*.6,t)), gn(vec3(p*.6+7.,t)))*1.5;
      float f = gn(vec3((p+w)*.55, t*.7))*13.;
      float d = abs(fract(f)-.5)/max(length(vec2(dFdx(f),dFdy(f))),1e-4);
      float strong = step(.5, h1(vec2(floor(f),3.)));
      float along = gn(vec3(p*.5+20., uTime*.08));
      float line = smoothstep(1.25,.1,d) * mix(.10,.62,strong) * smoothstep(-.28,.34,along);
      o = vec4(vec3(.018+line*.8+dither()),1.);
    }`),
  },
  tahoe: {
    scale: 1,
    frag: scene(/* glsl */ `
    void main(){
      vec2 uv=UV, px=uv*uCss;
      vec3 c = mix(vec3(.95,.95,.97), vec3(.60,.61,.64), smoothstep(0.,1.,dot(uv,vec2(.45,.55))));
      vec2 m = (uMouse*vec2(.5,-.5)+.5)*uCss;
      float near = exp(-dot(px-m,px-m)/60000.);
      vec2 g = abs(fract(px/64.)-.5)*64.;
      float line = max(step(31.25,g.x), step(31.25,g.y));
      c -= line*(.07+.10*near);
      c += near*.06 + .02*sin(uTime*.4+uv.x*4.);
      o = vec4(c+dither(),1.);
    }`),
  },
  noctalia: {
    scale: .5,
    frag: scene(/* glsl */ `
    void main(){
      vec2 uv=UV; uv.x*=uCss.x/uCss.y; float a=uCss.x/uCss.y, t=uTime*.12;
      vec3 c = vec3(.055,.066,.098);
      vec2 w = vec2(gn(vec3(uv*1.1,t)),gn(vec3(uv*1.1+5.,t)))*.5;
      c += vec3(.02,.13,.26)*exp(-2.6*dot(uv+w-vec2(.22*a,.18),uv+w-vec2(.22*a,.18)));
      c += vec3(.21,.09,.26)*exp(-2.4*dot(uv-w-vec2(.9*a,.95),uv-w-vec2(.9*a,.95)));
      c += vec3(.14,.12,.32)*exp(-5.*dot(uv+w-vec2(.68*a,.35),uv+w-vec2(.68*a,.35)))*.7;
      o = vec4(c+dither(),1.);
    }`),
  },
  topo: {
    scale: 1,
    frag: scene(/* glsl */ `
    float height(vec2 q){ float d=uTime*.045; return fbm(vec3(q.x/235.+d*.35, q.y/235., d+4.),2)*9.; }
    void main(){
      vec2 p=UV*uCss; float e=1.;
      vec2 m=(uMouse*vec2(.5,-.5)+.5)*uCss;
      float hill=exp(-dot(p-m,p-m)/42000.)*1.6;
      float h=height(p);
      vec2 g=vec2(height(p+vec2(e,0.))-h, height(p+vec2(0.,e))-h) - hill*(p-m)/21000.;
      h+=hill;
      float d=abs(h-round(h))/max(length(g),1e-3);
      float major = step(.5,1.-step(.5,abs(mod(round(h),4.))));
      float l=clamp((major>.5?1.5:1.1)-d,0.,1.)*mix(.42,.8,major);
      o=vec4(vec3(l*vec3(.93,.97,1.)),1.);
    }`),
  },
  sakura: {
    scale: 1,
    frag: scene(/* glsl */ `
    const float WATER=372.;
    vec4 tree(vec2 p){ if(p.x<0.||p.x>1000.||p.y<0.) return vec4(0.); return texture(uTree, vec2(p.x/1000., 1.-min(p.y,WATER-1.)/WATER)); }
    void main(){
      // cover-fit a 1000 x 625 picture, anchored to the tree on narrow screens
      float s=max(uCss.x/1000., uCss.y/625.);
      vec2 p=UV*uCss/s; p.y+=(625.-uCss.y/s)*.45; p.x+=max(0.,min(1000.-uCss.x/s, 60.));
      if(uCss.x>980.) p.x=uCss.x/s-p.x+10.;
      p.x += uMouse.x*3.;
      float v; 
      if(p.y<WATER){
        float hi=1.-p.y/WATER;
        float cl=fbm(vec3(p.x/210.-uTime*.012,p.y/95.,3.3),4)*1.5;
        v=17.+30.*smoothstep(0.,1.,hi*1.2)+34.*cl*(.35+hi)+46.*exp(-hi*WATER/20.);
        float wind=sin(uTime*.7+p.y*.012)+.5*sin(uTime*1.3-p.y*.03);
        vec4 t=tree(p-vec2(3.2*pow(hi,1.5)*wind,0.));
        v=mix(max(v,5.),t.r/max(t.a,.001)*255.,t.a);
      } else {
        float d=p.y-WATER, shore=exp(-d/34.);
        float banks=.5+fbm(vec3((p.x+uTime*(3.+d*.05))/150., d/42., uTime*.03),4)*1.4;
        v=20.+40.*shore+62.*max(banks,0.)*(.3+shore);
        float rip=(.8+d*.022)*(sin(d*.55-uTime*1.9)+.6*sin(d*.21+uTime*1.1));
        vec4 t=vec4(0.); float r=1.+d/40.;
        for(int i=-2;i<=2;i++) t+=tree(vec2(p.x+rip+float(i)*r, WATER-1.-d/.86));
        t/=5.; float a=t.a*(.86-d/480.);
        v=mix(v,t.r/max(t.a,.001)*255.*.86,a);
      }
      for(int i=0;i<44;i++){
        float k=float(i); vec4 q=vec4(h1(vec2(k,1.)),h1(vec2(k,2.)),h1(vec2(k,3.)),h1(vec2(k,4.)));
        float spin=.5+1.2*q.z;
        vec2 c=vec2(mod(q.x*1000.+(8.+18.*q.w)*uTime+14.*sin(uTime*spin*.6+k),1000.), mod(q.y*625.+(9.+15.*q.z)*uTime,625.));
        vec2 dv=p-c; float an=uTime*spin+k;
        dv=vec2(dv.x*cos(an)+dv.y*sin(an),(dv.y*cos(an)-dv.x*sin(an))/(.35+.5*abs(sin(uTime*spin*1.7+k))));
        float size=1.5+2.7*q.w;
        v=mix(v,130.+110.*q.x,smoothstep(.6,-.4,length(dv)-size)*.9);
      }
      o=vec4(vec3(v/255.)+dither(),1.);
    }`),
  },
  horizon: {
    scale: .6,
    frag: scene(/* glsl */ `
    const float IN=2.7, OUT=10.5;
    float ring(float r,float a){
      float t=uTime*.42*pow(IN/r,1.5);
      float k=(r-IN)/(OUT-IN)*256.;
      vec2 c=vec2(cos(a+t),sin(a+t));
      float bands=fbm(vec3(c*.5+40.,k*.16),3)*1.5;
      float wisps=fbm(vec3(c*5.+40.,k*.2+90.),2)*1.4;
      return pow(max(.62+.75*bands+.6*wisps,.06),1.6);
    }
    void main(){
      vec2 uv=UV; float asp=uCss.x/uCss.y;
      vec2 c=vec2(asp>1.?.70:.62,.33);
      float ax=(uv.x-c.x)*asp, dn=uv.y-c.y;
      float zoom=(asp>1.?.92:1.25);
      const float R=1.12; float T=.17+uMouse.y*.018, Y=uMouse.x*.03;
      float rt=(ax*cos(R)-dn*sin(R))*zoom, up=-(ax*sin(R)+dn*cos(R))*zoom;
      vec3 pos=vec3(0.,17.*sin(T),-17.*cos(T));
      vec3 dir=normalize(vec3(rt+Y,up*cos(T)-sin(T),cos(T)+up*sin(T)));
      vec3 mo=cross(pos,dir); float bend=-1.5*dot(mo,mo);
      float light=0., tr=1., closest=99.; bool fell=false;
      for(int i=0;i<150;i++){
        float r=length(pos); closest=min(closest,r);
        if(r<1.02){ fell=true; break; }
        if(r>11.&&dot(pos,dir)>0.) break;
        float st=r>11.8?.8:min(r*.085,.42);
        float r2=r*r; vec3 pv=pos;
        dir+=pos*bend/(r2*r2*r)*st; pos+=dir*st;
        if(pv.y*pos.y<0.){
          vec3 h=mix(pv,pos,pv.y/(pv.y-pos.y)); float d=length(h.xz);
          if(d>IN&&d<OUT){
            float k=(d-IN)/(OUT-IN);
            float edge=smoothstep(0.,.06,k)*smoothstep(0.,.55,1.-k);
            float ap=(h.x*dir.z-h.z*dir.x)/d;
            float bo=pow(1.+.45*sqrt(.5/(d-1.))*ap,3.);
            light+=5.2*pow(IN/d,2.1)*edge*bo*tr*ring(d,atan(h.z,h.x));
            tr*=1.-.75*edge;
          }
        }
      }
      float glow=fell?0.:.10*exp(-abs(closest-2.6)*.5);
      light+=glow+.012;
      if(!fell){ 
        vec2 q=uv*uCss/74., cell=floor(q); vec3 s=h3(vec3(cell,7.3))*.5+.5, s2=h3(vec3(cell,19.1))*.5+.5;
        float d=length(q-cell-(.08+.84*s.xy))*74.;
        light+=step(.45,s.z)*smoothstep(mix(.7,1.7,s2.x*s2.x),0.,d)*mix(.15,1.1,s2.y*s2.y)*tr*(.75+.25*sin(uTime*.8+s2.z*40.));
      }
      float v=light/(.38+light)*.95;
      o=vec4(v*mix(vec3(1.,.95,.89),vec3(1.),v)+dither(),1.);
    }`),
  },
  paper: {
    scale: 1,
    frag: scene(/* glsl */ `
    float edgeH(float l,float a){
      float sw=uTime*(.16+.025*l), di=mod(l,2.)<.5?1.:-1.;
      return 17.*sin(a/27.+l*2.1+sw*di)+15.*sin(a/49.+l*4.7-sw*.8)+13.*sin(a/93.+l*1.3+sw*.6);
    }
    void main(){
      float k=clamp(uCss.x/900.,.8,1.7); vec2 size=uCss/k, p=UV*size;
      float depth=dot(size,vec2(.5,.87)), down=dot(p,vec2(.5,.87));
      float along=dot(p,vec2(.87,-.5))+24.*sin(down/34.+uTime*.11);
      float T[7]=float[7](146.,114.,86.,61.,41.,25.,11.);
      float E[6]=float[6](.13,.27,.43,.60,.76,.90);
      float tone=T[0]; 
      for(int i=0;i<6;i++){
        float l=float(i), h=edgeH(l,along), s=edgeH(l,along+1.)-h;
        float d=(down-E[i]*depth-h-uMouse.y*l*1.4)/sqrt(1.+s*s);
        float lit=T[i+1]*(1.-.55*exp(-max(d,0.)/15.));
        tone=mix(tone,lit,clamp(d*k*1.4+.5,0.,1.));
      }
      o=vec4(vec3(tone/255.)*vec3(1.,.99,.97)+dither(),1.);
    }`),
  },
};

// Crossfades two theme pictures through the mark's own tilted square.
export const COMPOSITE = /* glsl */ `
precision highp float;
uniform sampler2D uA, uB; uniform vec2 uRes; uniform float uMix, uAlpha; out vec4 o;
float box(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){
  vec2 uv=gl_FragCoord.xy/uRes, p=(gl_FragCoord.xy-uRes*.5)/uRes.y;
  float a=.2374; p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;
  float s=uMix*(uRes.x/uRes.y+1.)*.75;
  float d=box(p,vec2(s),s*.24);
  float m=uMix>=1.?1.:uMix<=0.?0.:smoothstep(.002,-.002,d);
  vec3 c=mix(texture(uA,uv).rgb, texture(uB,uv).rgb, m);
  c+=(1.-smoothstep(0.,.006,abs(d)))*.5*step(.001,uMix)*(1.-uMix);
  o=vec4(c*uAlpha,uAlpha);
}`;
