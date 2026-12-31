/* Brings the rendered San Francisco picture to life: moving water, clouds, fog, traffic, a ferry, and rooms that switch on and off.
   The five front buildings are a chart, so nothing here ever changes their windows. Returns a stop function, or null if WebGL is not available. */
const VERT=`attribute vec2 a;varying vec2 p;uniform vec4 view;void main(){p=vec2(view.x+(a.x*.5+.5)*view.z,view.y+(.5-a.y*.5)*view.w);gl_Position=vec4(a,0.,1.);}`;
const FRAG=`precision highp float;varying vec2 p;uniform sampler2D lit,off,dep,boat;uniform float t,rise,px;
const vec2 S=vec2(2400.,1091.);const float WL=894.,BASE=851.;
float h1(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 q){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*ns(q);q=mat2(1.6,1.2,-1.2,1.6)*q+3.1;a*=.5;}return s;}
vec3 sky(vec2 q){float y=clamp(q.y/BASE,0.,1.);
  vec3 c=mix(vec3(.125,.215,.375),vec3(.285,.40,.56),smoothstep(0.,.42,y));c=mix(c,vec3(.60,.53,.57),smoothstep(.30,.64,y));c=mix(c,vec3(.90,.625,.47),smoothstep(.54,.86,y));
  float pr=1./(1.15-y*.75);vec2 u=vec2((q.x-1000.)*.0011*pr+t*.0075,pr*2.1);
  float n=fbm(u*vec2(1.,3.4)+fbm(u*2.+t*.004)*.7),d=smoothstep(.47,.80,n)*smoothstep(.98,.60,y);
  float under=fbm(u*vec2(1.,3.4)+vec2(.05,.22));vec3 cl=mix(vec3(.42,.42,.54),vec3(.96,.66,.55),smoothstep(.08,.62,y)*.75+.35*(under-.4));
  c=mix(c,cl,d*.72);
  vec2 g=floor(q/3.);float st=step(.9988,h1(g))*smoothstep(.30,.0,y)*(1.-d);c+=st*(.35+.35*sin(t*1.7+h1(g+7.)*40.));return c;}
float spot(vec2 q,vec2 c,float r){q-=c;return exp(-dot(q,q)/(r*r));}
// a line of cars. dir is the direction they travel
vec3 cars(vec2 q,float y,float gap,float sp,float r,vec3 col,float seed){float x=q.x-sp*t,k=floor(x/gap);float o=(h1(vec2(k,seed))-.5)*gap*.6;if(h1(vec2(k,seed+3.))<.35)return vec3(0.);
  float cx=(k+.5)*gap+o;return col*(spot(vec2(x,q.y),vec2(cx-r*1.3,y),r)+spot(vec2(x,q.y),vec2(cx+r*1.3,y),r)+.22*spot(vec2(x,q.y)*vec2(.4,1.),vec2(cx*.4,y),r*3.));}
vec3 base(vec2 q,out float a,out float d){vec2 uv=q/S;vec4 L=texture2D(lit,uv),O=texture2D(off,uv);float line=BASE-rise*690.;line=floor(line/23.6)*23.6;float on=q.y>BASE?step(q.y-BASE,rise*300.):step(line,q.y);
  a=L.a;d=texture2D(dep,uv).r;return mix(O.rgb,L.rgb,on);}
vec3 scene(vec2 q){float a,d;vec3 c=base(q,a,d),s=sky(q);
  if(q.y>BASE+10.)return c;
  if(a>.5){
    // rooms switching on and off, a few at a time
    float lum=dot(c,vec3(.3,.6,.1));vec2 cell=floor(q/vec2(9.,9.));float ph=h1(cell)*200.,per=16.+h1(cell+9.)*30.;float w=smoothstep(.0,.06,sin((t+ph)*6.2832/per)+.55);
    float room=smoothstep(.34,.55,lum)*smoothstep(.29,.36,d)*step(h1(cell+4.),.5)*smoothstep(.06,.12,c.r-c.b);c=mix(c,vec3(.10,.115,.16),room*(1.-w)*.85);
    // air: distance turns blue, then warm near the ground
    float air=smoothstep(.20,1.,d);vec3 hz=mix(vec3(.40,.44,.56),vec3(.83,.61,.51),smoothstep(420.,800.,q.y));c=mix(c,hz,air*.60);c*=1.+.25*air;c=mix(c,s*vec3(.78,.78,.86),smoothstep(.88,.96,d)*.8);
  }
  c=mix(s,c,a);
  // fog comes in off the ocean, behind the front row
  float far=a>.5?smoothstep(.30,.72,d):1.;
  float bank=fbm(vec2(q.x*.0024-t*.018,q.y*.0075+t*.006)+fbm(vec2(q.x*.005-t*.03,q.y*.012))*.8);float low=smoothstep(505.,800.,q.y+(bank-.5)*230.);
  c=mix(c,mix(vec3(.60,.58,.66),vec3(.86,.70,.63),smoothstep(560.,800.,q.y)),far*low*smoothstep(.30,.70,bank)*.80);
  // traffic on the bridge and along the waterfront
  if(q.x<512.&&q.y>712.&&q.y<748.){float e=smoothstep(512.,470.,q.x);c+=e*cars(q,726.,46.,17.,1.7,vec3(1.,.86,.62),1.);c+=e*cars(q,739.,52.,-15.,1.6,vec3(1.,.16,.08),2.);}
  if(q.y>832.&&q.y<868.){c+=cars(q,853.,150.,46.,2.6,vec3(1.,.88,.66),5.)*.95;c+=cars(q,848.,185.,-40.,2.2,vec3(1.,.13,.06),6.)*.9;}
  // aircraft lights on the tall towers, and one plane
  float bl=pow(.5+.5*sin(t*2.1),6.);c+=vec3(1.,.12,.08)*bl*(spot(q,vec2(646.,220.),4.)+spot(q,vec2(1789.,363.),4.));c+=vec3(1.,.14,.1)*pow(.5+.5*sin(t*2.1+2.),6.)*spot(q,vec2(773.,152.),4.);
  float k=mod(t+14.,75.);vec2 pl=vec2(2450.-k*42.,96.+k*1.6);c+=vec3(1.)*(.55+.45*step(.9,fract(t*.9)))*spot(q,pl,2.6)+vec3(1.,.2,.1)*step(.5,fract(t*.7))*spot(q,pl+vec2(7.,1.),2.);
  return c;}
vec4 ferry(vec2 q,vec2 o,float w){vec2 u=(q-o)/vec2(w,w*150./420.);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture2D(boat,u);}
void main(){vec2 q=p;vec3 c;float bw=235.,bx=mod(t*15.+520.,2900.)-300.,by=858.+sin(t*.8)*1.3;
  if(q.y<WL)c=scene(q);
  else{ // ripples get longer and larger toward the viewer
    float z=(q.y-WL)/(S.y-WL),f=26./(z*z*3.+z*1.6+.10);vec2 w=vec2(q.x*.010*(1.25-z*.75),f);
    float n1=ns(vec2(w.x*2.2+t*.35,w.y*2.4-t*1.5)),n2=ns(vec2(w.x*5.5-t*.55,w.y*5.+t*1.1)),n=(n1-.5)+.55*(n2-.5);
    vec2 r=vec2(q.x+n*(5.+46.*z),clamp(q.y+n*(4.+30.*z),WL+2.,S.y-2.));float a,d;c=base(r,a,d);
    float gl=smoothstep(.27,.60,n);c+=vec3(.50,.36,.30)*gl*.20*(1.-z*.3);c*=1.-.20*smoothstep(-.10,-.55,n);
    vec2 m=vec2(q.x+n*16.,2.*(by+77.)-(q.y+n*18.));vec4 f2=ferry(m,vec2(bx,by),bw);c=mix(c,f2.rgb*.62+vec3(.02,.03,.06),f2.a*.66*smoothstep(1.,.25,z));
    float wk=(q.y-(by+78.));float tr=(bx+20.)-q.x;if(tr>0.)c+=vec3(.42,.42,.48)*exp(-tr/190.)*exp(-abs(wk-tr*.035)/3.2)*(.35+n)*.8;}
  vec4 b=ferry(q,vec2(bx,by),bw);c=mix(c,b.rgb,b.a);
  c+=(h1(q+fract(t))-.5)*.012;gl_FragColor=vec4(c,1.);}`;
const load=(src)=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
export async function start(cv,view,{still=false}={}){
  const gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:still});if(!gl)return null;
  const imgs=await Promise.all(['lit','off','depth','ferry'].map(n=>load(`./img/${n}.webp`)));
  const sh=(k,src)=>{const s=gl.createShader(k);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VERT));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FRAG));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link');gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  const U=(n)=>gl.getUniformLocation(pr,n);['lit','off','dep','boat'].forEach((n,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,imgs[i]);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.uniform1i(U(n),i)});
  const ut=U('t'),ur=U('rise');gl.uniform4f(U('view'),...view);
  let q=1;const size=()=>{const d=Math.min(devicePixelRatio||1,1.5)*q,w=Math.min(2400,Math.round(cv.clientWidth*d)),h=Math.round(w*view[3]/view[2]);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}};
  const draw=(t,r)=>{size();gl.uniform1f(ut,t);gl.uniform1f(ur,r);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  if(still){draw(20,1);return()=>{}}
  let on=true,seen=true,id=0,t0=null,last=0,clock=20,slow=0;const io=new IntersectionObserver(e=>{seen=e[0].isIntersecting});io.observe(cv);
  const loop=(now)=>{if(!on)return;id=requestAnimationFrame(loop);if(!seen||document.hidden){last=now;return}if(now-last<30)return;slow=now-last>70?slow+1:Math.max(0,slow-1);if(slow>25&&q>.45){q*=.75;slow=0}clock+=Math.min(.1,last?(now-last)/1000:0);last=now;t0??=now;const s=(now-t0)/1000-.5;draw(clock,Math.max(0,Math.min(1,s/2.6)));cv.style.opacity=1};
  id=requestAnimationFrame(loop);return()=>{on=false;cancelAnimationFrame(id);io.disconnect();gl.getExtension('WEBGL_lose_context')?.loseContext()};
}
