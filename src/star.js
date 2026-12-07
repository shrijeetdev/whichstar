// One fragment shader draws all sixteen kinds of star. No libraries.
const FRAG = `precision highp float;
uniform vec2 res, pos; uniform float t, rad, boil, mode, seed, birth; uniform vec3 col;
float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.1;a*=.5;}return s;}
float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 field(vec2 u){vec3 c=vec3(0);for(float k=0.;k<3.;k++){vec2 g=u*(16.+k*15.)+k*31.+seed,i=floor(g),f=fract(g)-.5;float r=hh(i);
 if(r>.86){vec2 o=(vec2(hh(i+3.),hh(i+9.))-.5)*.7;float d=length(f-o),b=pow(hh(i+5.),5.);
 c+=mix(vec3(1.,.82,.68),vec3(.72,.84,1.),hh(i+1.))*(.15+b)*smoothstep(.05+.05*b,0.,d)*(.8+.2*sin(t*1.3+r*90.));}}return c;}
mat2 rot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
vec3 ball(vec2 p,float R,vec3 c){
 float d=length(p);vec3 o=vec3(0);
 float an=atan(p.y,p.x);
 if(d<R){vec3 q=vec3(p,sqrt(R*R-d*d))/R;float mu=q.z;q.xz=rot(t*.05)*q.xz;q.xy=rot(.3)*q.xy;
  vec3 s=q*(3.2+boil*1.5)+seed;
  float w=fbm(s+vec3(0,0,t*.06));float g=fbm(s*2.2+w*2.4+vec3(t*.09,0,0));float fine=n(s*13.+g*3.+t*.25);
  float v=smoothstep(.22,.78,g*.82+fine*.18);float spot=smoothstep(.36,.24,fbm(q*2.1+seed+4.));
  vec3 deep=c*c*mix(vec3(.72,.4,.3),vec3(.2,.38,.8),step(c.r,c.b));
  o=mix(deep,c*1.12,v)+pow(v,4.)*.42*(c*.4+.6);
  o=mix(o,deep*.32,spot*.75*(1.-smoothstep(.0,2.2,boil)));
  o*=.42+.68*pow(mu,.55);o+=c*pow(1.-mu,5.)*.7;
 }
 float e=max(d-R,0.)/R;float ray=fbm(vec3(cos(an)*2.4,sin(an)*2.4,d/R*1.4-t*.12)+seed);
 float out1=smoothstep(R*.985,R*1.01,d);
 o+=out1*c*(exp(-e*(9.-boil*2.))*.95+exp(-e*2.6)*(.12+ray*.42)+exp(-e*1.05)*.1*(1.+boil));
 return o;}
vec3 hole(vec2 p,float R,out float shade){
 // Light bends: march a photon through a Schwarzschild field and collect glow where it crosses the disc.
 vec3 ro=vec3(0,1.15,-11.),rd=normalize(vec3(p/R*.262,1.));rd.yz=rot(.104)*rd.yz;
 vec3 x=ro,v=rd,o=vec3(0);float h2=dot(cross(x,v),cross(x,v));shade=1.;float al=1.;
 for(int i=0;i<150;i++){float r=length(x);if(r<1.){shade=0.;break;}if(r>14.)break;
  float dt=clamp(r*.09,.045,.5);vec3 nx=x+v*dt;v+=-1.5*h2*x/pow(r,5.)*dt;
  if(x.y*nx.y<0.){vec3 q=mix(x,nx,x.y/(x.y-nx.y));float d=length(q.xz);
   if(d>2.3&&d<7.5){float a=atan(q.z,q.x);float w=t*1.6/pow(d,1.5)*2.;vec2 k=rot(w)*q.xz;
    float s=fbm(vec3(k*.9,d*3.4))*.65+n(vec3(d*9.,k*.6))*.45;
    float b=smoothstep(2.3,2.8,d)*pow(smoothstep(7.5,2.5,d),1.7);float dop=1.+.62*(-q.x/d);
    vec3 c=mix(vec3(1.,.36,.1),vec3(1.,.86,.66),smoothstep(5.8,2.5,d)*dop*.8);
    o+=al*c*b*s*2.5*dop*dop;al*=1.-.55*b;}}
  x=nx;}
 return o;}
void main(){
 vec2 u=(gl_FragCoord.xy-.5*res)/min(res.x,res.y);vec2 p=u-pos;float d=length(p),R=rad*(.82+.18*birth);vec3 c=vec3(0);vec2 bg=u;
 if(mode==1.)bg=u-p*pow(R*1.5/max(d,R*.6),2.);
 c=field(bg);
 if(mode==1.){float s;vec3 o=d<R*7.?hole(p,R,s):vec3(0);if(d>=R*7.)s=1.;c=c*s+o;c+=vec3(1.,.45,.16)*.1*exp(-d/R*.8)*s;}
 else if(mode==3.){vec3 q=vec3(p*2.6/max(R*3.,.1),t*.03)+seed;float w=fbm(q*1.4),a=fbm(q*1.6+w*2.2),b=fbm(q*2.1-w*2.+9.);
  float m=smoothstep(R*4.6,0.,d);c*=1.-.6*m*a;c+=m*m*(vec3(.95,.2,.36)*pow(a,2.6)*3.2+vec3(.16,.5,.9)*pow(b,3.)*3.6+vec3(1.,.75,.5)*pow(a*b,2.4)*9.);}
 else if(mode==4.){float an=atan(p.y,p.x);vec3 q=vec3(p/R*.62,t*.04)+seed;float w=fbm(q*1.5);float rr=d/R*(1.+.5*(w-.5))*mix(2.6,1.,birth);float f=fbm(q*3.+w*3.);
  float sh=exp(-pow((rr-2.55)*2.9,2.)),in1=exp(-pow((rr-1.7)*1.7,2.));float fil=pow(1.-abs(2.*f-1.),7.);
  c+=sh*(vec3(1.,.3,.12)*(.22+fil*2.2)+vec3(1.,.75,.4)*fil*fil)+in1*vec3(.22,.42,1.)*(.16+fil*1.3)+vec3(.5,.68,1.)*smoothstep(2.6,0.,rr)*.14;
  c+=vec3(.75,.86,1.)*(.0016/(d*d+.0004)*.16+exp(-d/R*3.2)*.65);}
 else{c*=smoothstep(R*.98,R,d);
  if(mode==5.){vec2 q=p-vec2(0);float f=fbm(vec3(q/R*1.6-normalize(q)*t*.25,t*.05)+seed);c+=col*smoothstep(R*4.2,R,d)*pow(f,2.2)*1.7*step(R,d);}
  if(mode==6.){vec2 q=rot(.42)*p;float a=length(vec2(q.x,q.y*5.5));float g=fbm(vec3(a/R*3.,atan(q.y*5.5,q.x)*1.2+t*.12,seed));
   float disk=smoothstep(R*1.4,R*1.7,a)*smoothstep(R*4.2,R*1.6,a)*g;vec3 b=ball(p,R,col);c+=b*(q.y<0.?1.-.75*step(R*1.4,a)*smoothstep(0.,.2,disk):1.)+vec3(1.,.42,.17)*disk*1.5;}
  else c+=ball(p,R,col);
  if(mode==2.){for(float s=-1.;s<2.;s+=2.){float a=t*1.1;vec3 ax=normalize(vec3(cos(a)*.75,.8,sin(a)*.75))*s;vec2 k=ax.xy;float L=length(k);k/=L;float al=dot(p,k),ac=abs(dot(p,vec2(-k.y,k.x)));
   float w=R*.22+al*.085;c+=col*step(0.,al)*smoothstep(R*.4,R*1.2,al)*exp(-pow(ac/w,2.)*2.)*(.95/(1.+al*1.9))*(.55+.9*max(0.,-ax.z));}}
 }
 c*=birth;c=1.-exp(-c*1.45);c=pow(c,vec3(.94));c+=(hh(gl_FragCoord.xy+t)-.5)/160.;gl_FragColor=vec4(c,1.);}`;

// mode: 0 star, 1 black hole, 2 pulsar, 3 nebula, 4 supernova, 5 stellar wind, 6 disc
const LOOK = { nebula: [3, 0.13, 0], protostar: [6, 0.13, 0.6], browndwarf: [0, 0.13, 0], reddwarf: [0, 0.17, 0.15], sunlike: [0, 0.24, 0.5], bluestar: [0, 0.27, 1.2], wolfrayet: [5, 0.19, 1.8], redgiant: [0, 0.38, 0.3], bluegiant: [0, 0.36, 1.3], redsuper: [0, 0.56, 0.35], bluesuper: [0, 0.48, 1.5], pulsar: [2, 0.05, 1.8], whitedwarf: [0, 0.07, 1], neutron: [0, 0.035, 1.8], supernova: [4, 0.13, 1], blackhole: [1, 0.13, 0] };

export function mountStar(canvas) {
  const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['res', 'pos', 't', 'rad', 'boil', 'mode', 'seed', 'birth', 'col'].map(k => [k, gl.getUniformLocation(pr, k)]));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let star = null, born = 0, visible = true, scale = Math.min(devicePixelRatio || 1, 1.5), slow = 0, last = 0, raf = 0, clock = 20;

  function draw(w, h, pos, birth) {
    const [mode, rad, boil] = LOOK[star.type];
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U.res, w, h); gl.uniform2f(U.pos, ...pos); gl.uniform1f(U.t, clock); gl.uniform1f(U.rad, rad); gl.uniform1f(U.boil, boil);
    gl.uniform1f(U.mode, mode); gl.uniform1f(U.seed, star.id % 97); gl.uniform1f(U.birth, birth); gl.uniform3f(U.col, ...star.rgb.map(v => (v / 255) ** 1.25));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const where = (w, h) => w / h > 1.05 ? [w / h * 0.24 + Math.max(0, LOOK[star.type][1] - 0.3) * 0.7, 0.03] : [0, h / w * 0.2];
  function frame(now) {
    raf = 0;
    if (!star) return;
    const dt = Math.min(now - last, 100); last = now; clock += dt / 1000;
    // Slow GPU? Drop resolution instead of frames.
    slow = slow * 0.95 + dt * 0.05;
    if (slow > 30 && scale > 0.5) { scale *= 0.8; slow = 16; }
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const b = still.matches ? 1 : Math.min(1, (now - born) / 1600);
    draw(w, h, where(w, h), 1 - (1 - b) ** 3);
    if (visible && !still.matches) kick();
  }
  const kick = () => { raf ||= requestAnimationFrame(frame); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); if (visible) kick(); }).observe(canvas);
  addEventListener('resize', kick);
  return {
    show(o) { star = o; born = last = performance.now(); kick(); },
    snapshot(w, h, pos) {
      canvas.width = w; canvas.height = h; draw(w, h, pos, 1);
      const c = new OffscreenCanvas(w, h); c.getContext('2d').drawImage(canvas, 0, 0); kick(); return c;
    },
  };
}
