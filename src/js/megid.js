/* megid.js: the Megid logo, with its sounds. The same file opens every Megid game; the
   master copy is in ~/Desktop/megid-logo. Plain WebGL 2 and Web Audio, no libraries,
   opens from a file. One global, Megid:
     Megid.play({ sound: fn, stay: true })  show it over the page (stay: never leave, a tap replays)
     Megid.on    true while it covers the page: games hold their clock, keys and music
     Megid.over  a promise, kept as the logo begins to fade
   Browsers allow no sound before a touch, so where they insist on it a small blue flame waits to
   be touched; a second touch skips the rest. It plays once a session, not on every reload, and
   where there is no WebGL 2 it steps aside at once. Every picture and every sound is worked out
   from the time in seconds: stage.draw(t), score(ctx, out, start). */
var Megid = (function () {
'use strict';
/* ---- the clock of the piece (seconds) ---- */
var T = {
  flash: 0.35,            // the flame is struck
  fly: 1.75,              // the first panel appears
  near: 3.15,             // all twenty hang just short of closing
  shut: 3.55,             // they close: captured
  weld: 3.95,             // the sparks set off from the top
  leg: 0.50,              // time along one ring of seams
  name: 6.55,             // sparks reach the letters
  leave: 9.5              // a game takes over
};
var SMALL = .8;           // how large everything stands on the screen (1 fills a phone from side to side)
var CORNERS = null, LAST = 0, LETTERS = null;   // when the seams and letters are done, for the sounds

/* ==== the picture ==== */
function Stage(cv) {
var gl = cv.getContext('webgl2', { alpha: false, antialias: false });
if (!gl) throw new Error('no WebGL 2');
var HDR = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
gl.getExtension('OES_texture_float_linear');

var DIST = 6;             // camera distance

/* ---- small vector helpers ---- */
function add(a, b, k) { k = k === undefined ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
function mix(a, b, k) { return a + (b - a) * k; }
function mix3(a, b, k) { return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; }
function sat(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
function ss(a, b, x) { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); }
function rnd(n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function turn(v, ax, a) {   // about any axis
  var c = Math.cos(a), s = Math.sin(a), k = dot(v, ax) * (1 - c), x = cross(ax, v);
  return [v[0] * c + x[0] * s + ax[0] * k, v[1] * c + x[1] * s + ax[1] * k, v[2] * c + x[2] * s + ax[2] * k];
}

/* ---- the icosahedron, a corner at the top ---- */
var V = [[0, 1, 0]], F = [], E = [], i, j;
for (i = 0; i < 5; i++) V.push([Math.cos(i * 1.2566371) * 0.894427, 0.447214, Math.sin(i * 1.2566371) * 0.894427]);
for (i = 0; i < 5; i++) V.push([Math.cos((i + .5) * 1.2566371) * 0.894427, -0.447214, Math.sin((i + .5) * 1.2566371) * 0.894427]);
V.push([0, -1, 0]);
for (i = 0; i < 5; i++) {
  j = (i + 1) % 5;
  F.push([0, 1 + i, 1 + j], [1 + i, 1 + j, 6 + i], [6 + i, 6 + j, 1 + j], [11, 6 + i, 6 + j]);
}
// the seams, each with when its spark sets off and lands
function seam(a, b, step, slip) { var t0 = T.weld + step * T.leg * 0.86 + slip; E.push({ a: a, b: b, t0: t0, t1: t0 + T.leg }); }
for (i = 0; i < 5; i++) {
  j = (i + 1) % 5;
  seam(0, 1 + i, 0, i * .02);
  seam(1 + i, 1 + j, 1.1, i * .02);
  seam(1 + i, 6 + i, 1.7, i * .02);
  seam(1 + j, 6 + i, 1.9, i * .02);
  seam(6 + i, 6 + j, 2.9, i * .02);
  seam(6 + i, 11, 3.7, i * .02);
}
var LIT = V.map(function (_, k) {   // when each corner is first reached
  var t = 99; E.forEach(function (e) { if (e.a === k) t = Math.min(t, e.t0); if (e.b === k) t = Math.min(t, e.t1); }); return t;
});
var DONE = LIT[11];                 // the last seams meet at the foot
E.forEach(function (e) { if (e.b === 11) DONE = Math.max(DONE, e.t1); });
CORNERS = LIT; LAST = DONE;

/* ---- the name, cut from straight lines like the solid ---- */
var GLYPH = {
  M: [1.0, [[0, 0], [0, 1], [.5, .34], [1, 1], [1, 0]]],
  E: [.72, [[.72, 1], [0, 1], [0, 0], [.72, 0]], [[0, .52], [.58, .52]]],
  G: [.94, [[.92, .80], [.66, 1], [.26, 1], [0, .74], [0, .26], [.26, 0], [.66, 0], [.92, .24], [.92, .5], [.55, .5]]],
  I: [0, [[0, 1], [0, 0]]],
  D: [.90, [[0, 0], [0, 1], [.52, 1], [.90, .68], [.90, .32], [.52, 0], [0, 0]]]
};
var NAME = [], heads = [];
(function () {
  var h = .34, gap = .27, w = 0, word = 'MEGID', k;
  for (k = 0; k < 5; k++) w += GLYPH[word[k]][0] * h + (k ? gap : 0);
  var x = -w / 2;
  for (k = 0; k < 5; k++) {
    var g = GLYPH[word[k]], s, p, len, at, t0 = T.name + Math.abs(k - 2) * .07;
    for (s = 1; s < g.length; s++) {
      var L = g[s]; len = 0; at = 0;
      for (p = 1; p < L.length; p++) len += Math.hypot(L[p][0] - L[p - 1][0], L[p][1] - L[p - 1][1]);
      var start = t0 + (s - 1) * .3, dur = s > 1 ? .3 : .85, run = [];
      for (p = 1; p < L.length; p++) {
        var d = Math.hypot(L[p][0] - L[p - 1][0], L[p][1] - L[p - 1][1]);
        var q = { a: [x + L[p - 1][0] * h, L[p - 1][1] * h - 1.60, 0], b: [x + L[p][0] * h, L[p][1] * h - 1.60, 0],
                  t0: start + dur * at / len, t1: start + dur * (at + d) / len };
        NAME.push(q); run.push(q); at += d;
      }
      heads.push({ run: run, t0: start, t1: start + dur });
    }
    x += g[0] * h + gap;
  }
  LETTERS = heads.map(function (q) { return [q.t0, q.t1, q.run[0].a[0]]; });
})();

/* ---- shaders ---- */
var COMMON = `#version 300 es
precision highp float;
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
// a dark room with a few soft lamps, for the glass and the gold to mirror
vec3 room(vec3 d){
 vec3 c=mix(vec3(.004,.006,.016),vec3(.03,.045,.10),d.y*.5+.5);
 c+=vec3(1.,.97,.92)*1.5*smoothstep(.80,.97,dot(d,normalize(vec3(-.55,.75,.45))));
 c+=vec3(.45,.62,1.)*.55*smoothstep(.12,.02,abs(d.x-.62+d.y*.25))*smoothstep(-.7,.2,d.y);
 c+=vec3(1.,.78,.5)*.35*smoothstep(.75,.98,dot(d,normalize(vec3(.7,-.5,.4))));
 return c;}
`;
var QUADV = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`;

var FLAMEF = COMMON + `
in vec2 uv;out vec4 o;
uniform vec2 half_;uniform float t,oy,size,wild,cage,power,crush;
mat2 R(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float fbm(vec3 p){return vn(p)*.55+vn(p*2.13+7.)*.29+vn(p*4.4+3.)*.16;}
float body(vec3 p,out float h){
 p/=size*vec3(1.,mix(1.08,1.22,wild),1.);
 p.y+=mix(0.,.16,wild);
 h=(p.y+.62)/mix(1.48,2.0,wild);
 if(h<0.||h>1.)return -1.;
 // the whole flame leans and wanders, more toward the tip
 p.x+=sin(t*2.1+p.y*2.6)*.13*h*(1.+wild);p.z+=cos(t*1.7+p.y*2.2)*.13*h*(1.+wild);
 p.xz=R(p.y*mix(2.6,3.6,wild)-t*mix(2.2,5.2,wild))*p.xz;
 float r=length(p.xz),a=atan(p.z,p.x);
 float w=sqrt(h)*pow(1.-h,mix(.95,.70,wild))*mix(1.36,1.42,wild);
 // three tongues wound round each other: the twist above turns them into a spiral
 w*=.70+mix(.30,.60,wild)*smoothstep(.05,.6,h)*cos(a*3.)*smoothstep(0.,.16,r);
 float n=fbm(vec3(p.x*3.9,p.y*1.55-t*2.7,p.z*3.9));
 return w+(n-.55)*mix(.70,1.05,wild)*(.22+h*1.15)-r;
}
void main(){
 vec2 q=(uv*2.-1.)*half_;
 vec3 ro=vec3(0,-oy,6.),rd=normalize(vec3(q.x,q.y,-6.));
 float b=dot(ro,rd),rad=mix(1.05,1.95,wild)*size,c=dot(ro,ro)-rad*rad,D=b*b-c;
 vec3 col=vec3(0);
 if(D>0.&&power>.001){
  D=sqrt(D);float s0=-b-D,st=2.*D/46.;
  s0+=st*fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*.6;
  float thick=0.;
  for(int i=0;i<46;i++){
   vec3 p=ro+rd*(s0+st*float(i));float h;
   p.y=(p.y)/(1.-crush*.35);p.xz*=1.-crush*.25;
   float d=body(p,h);
   if(d>0.){
    float e=smoothstep(0.,.16,d),k=smoothstep(mix(.06,.16,wild),mix(.34,.62,wild),d+(.35-h)*mix(.16,.30,wild));
    vec3 g=mix(vec3(.02,.10,1.05),vec3(.05,.50,1.25),e);
    g=mix(g,vec3(.62,1.05,1.35),k);
    g+=vec3(.10,.02,.42)*(1.-e)*h;                 // violet along the licking edges
    float rim=smoothstep(0.,.05,d)*smoothstep(.16,.05,d);
    col+=g*(e*.42+rim*.95+k*mix(5.2,1.9,wild))*st/size*exp(-thick*.7);thick+=e*st*2.4;
   }}
 }
 col*=power;
 float r=length(q-vec2(0,oy));
 col+=vec3(.02,.09,.34)*power*.16*exp(-r*r/(size*size)*1.1);
 o=vec4(col,1);
}`;

var BACKF = COMMON + `
in vec2 uv;out vec4 o;uniform sampler2D flame;uniform vec2 half_;uniform float oy,power,flash,wave,warm;
void main(){
 vec2 q=(uv*2.-1.)*half_;float r=length(q-vec2(0,oy));
 vec3 c=mix(vec3(.010,.013,.030),vec3(.0015,.002,.006),smoothstep(0.,2.6,r));
 c+=vec3(.005,.016,.050)*power*exp(-r*1.1);
 c+=vec3(.05,.028,.008)*warm*exp(-length((q-vec2(0,-1.43))*vec2(.8,2.2))*1.7);
 c+=texture(flame,uv).rgb;
 // the strike: a burst with thin rays, and one ring running outward
 float a=atan(q.y-oy,q.x),ray=vn(vec3(cos(a)*7.,sin(a)*7.,3.));
 c+=vec3(.42,.72,1.3)*flash*(3.2*exp(-r*r*7.)+.75*exp(-r*1.6)*(.25+ray*ray*1.6));
 c+=vec3(.18,.45,1.2)*exp(-pow((r-wave)*mix(34.,13.,min(1.,wave/3.)),2.))*pow(max(0.,1.-wave/2.9),1.6)*.75*step(.01,wave);
 o=vec4(c,1);}`;

var GLASSV = `#version 300 es
precision highp float;
in vec3 pos,nor,bar,d0,d1,d2;in vec2 fx;
uniform vec2 half_;out vec3 P,N,B,D0,D1,D2;out vec2 X;
void main(){P=pos;N=nor;B=bar;D0=d0;D1=d1;D2=d2;X=fx;float w=(6.-pos.z)/6.;gl_Position=vec4(pos.xy/half_,0,w);}`;
var GLASSF = COMMON + `
in vec3 P,N,B,D0,D1,D2;in vec2 X;out vec4 o;
uniform sampler2D scene;uniform vec2 res;uniform float front,power,oy,small;
void main(){
 vec3 V=normalize(vec3(0,0,6)-P),n=normalize(N);
 vec3 e=B*.91;float m=min(e.x,min(e.y,e.z));
 vec3 od=m==e.x?D0:(m==e.y?D1:D2);
 float bev=1.-smoothstep(.030,.050,m);
 float aa=fwidth(m);
 n=normalize(n+od*bev*.85);
 n=normalize(n+(vec3(vn(P*5.),vn(P*5.+9.),vn(P*5.+17.))-.5)*.035);
 if(dot(n,V)<0.)n=-n;
 float nv=max(dot(n,V),0.),fr=.045+.955*pow(1.-nv,5.);
 vec3 refl=room(reflect(-V,n));
 vec3 L=vec3(0,oy,0)-P;float ld=length(L);L/=ld;
 // the flame seen again in the inner faces, and light caught in the cut edges
 vec3 R=reflect(-V,n);float inner=pow(max(dot(R,L),0.),6.)*.5+pow(max(dot(-R,L),0.),10.)*.25;
 vec3 blue=vec3(.12,.42,1.15)*power/(1.+ld*ld*.8);
 vec3 c=refl*(fr*1.5+bev*.30+.035)+blue*(inner*.45+bev*.26+.018);
 float line=1.-smoothstep(.006,.006+aa*1.5,m);
 c+=vec3(.45,.68,1.)*line*(.20+power*.12);
 c+=vec3(.55,.80,1.25)*X.y*(line*1.6+bev*.7+.10);          // the ring as it closes
 if(front>.5){
  vec2 s=gl_FragCoord.xy/res,f=-n.xy*(.016+bev*.055)*small*vec2(res.y/res.x,1.);
  vec3 b=vec3(texture(scene,s+f*.90).r,texture(scene,s+f).g,texture(scene,s+f*1.12).b);
  c+=b*vec3(.90,.95,.98);
  o=vec4(c*X.x+texture(scene,s).rgb*(1.-X.x),1);
 }else o=vec4(c*.75*X.x,0);
}`;

var SEGV = `#version 300 es
precision highp float;
in vec3 a,b;in vec2 k;in vec4 c;in vec3 q;uniform vec2 half_;
out vec2 L;out float len;out vec4 C;out vec3 A3,B3;out vec2 T2;out vec3 dir;
vec3 pr(vec3 p){float s=6./(6.-p.z);return vec3(p.xy*s,s);}
void main(){vec3 u=pr(a),v=pr(b);float r=q.x*(u.z+v.z)*.5;vec2 d=v.xy-u.xy;float l=length(d);
 d=l>1e-5?d/l:vec2(1,0);vec2 n=vec2(-d.y,d.x);
 float g=1.25;vec2 p=mix(u.xy,v.xy,k.x)+d*(k.x*2.-1.)*r*g+n*k.y*r*g;
 L=vec2(k.x*l/r+(k.x*2.-1.)*g,k.y*g);len=l/r;C=c;A3=a;B3=b;T2=q.yz;dir=vec3(d,0);
 gl_Position=vec4(p/half_,0,1);}`;
// gold: a round bead of metal, white hot behind the spark and cooling
var GOLDF = COMMON + `
in vec2 L;in float len;in vec4 C;in vec3 A3,B3;in vec2 T2;in vec3 dir;out vec4 o;uniform float t,power,oy,sweep;
void main(){
 float x=clamp(L.x,0.,len),u=len>0.?x/len:0.;vec2 e=vec2(L.x-x,L.y);float r=length(e),aa=fwidth(r);
 float al=1.-smoothstep(1.-aa*1.4,1.,r);if(al<=0.)discard;
 float when=mix(T2.x,T2.y,u),age=t-when;if(age<0.)discard;
 vec3 side=vec3(-dir.y,dir.x,0);
 vec3 n=normalize(dir*(e.x+C.x*.07*sin(L.x*2.2+L.y*L.y*1.8))+side*e.y+vec3(0,0,sqrt(max(0.,1.-r*r))+.05));
 vec3 P=mix(A3,B3,u),V=normalize(vec3(0,0,6)-P),R=reflect(-V,n);
 vec3 gold=vec3(1.,.66,.24);
 float fr=pow(1.-max(dot(n,V),0.),4.);
 vec3 c=mix(gold,vec3(1.,.9,.7),fr)*(room(R)*1.55+vec3(.10,.085,.07)+.16*max(0.,n.y));
 vec3 F=vec3(0,oy,0)-P;float fd=length(F);
 c+=gold*vec3(.30,.75,2.6)*power*.55*max(0.,dot(n,F/fd)*.7+.3)/(1.+fd*fd*2.2)*C.y;
 c*=C.z;
 float sw=exp(-pow((P.x+P.y*.35-sweep)*5.,2.));c+=vec3(1.,.82,.5)*sw*(.25+max(0.,n.y))*.9;
 float hot=exp(-age*2.6);
 vec3 fire=mix(vec3(.9,.09,.01),vec3(1.,.42,.06),smoothstep(.05,.4,hot));fire=mix(fire,vec3(1.,.90,.70),smoothstep(.4,.95,hot));
 c=mix(c,c*.35,hot)+fire*hot*(1.2+hot*2.6);
 o=vec4(c*al,al);
}`;
// light: sparks, motes and the arc itself
var LIGHTF = COMMON + `
in vec2 L;in float len;in vec4 C;in vec3 A3,B3;in vec2 T2;in vec3 dir;out vec4 o;
void main(){float x=clamp(L.x,0.,len);float r=length(vec2(L.x-x,L.y));
 float g=max(0.,1.-r);float f=T2.x>.5?g*g*g*g*1.0+pow(g,18.)*5.:smoothstep(0.,.8,g);
 o=vec4(C.rgb*C.a*f*(len>0.?mix(.15,1.,x/len):1.),0);}`;

var BLURF = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D s;uniform vec2 d;uniform float cut;
void main(){vec3 c=vec3(0);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);vec3 v=texture(s,uv+d*float(i)).rgb;
 float m=max(v.r,max(v.g,v.b));if(cut>0.)v*=smoothstep(cut,cut*2.6,m);c+=min(v,vec3(12.))*k;w+=k;}o=vec4(c/w,1);}`;
var LASTF = COMMON + `
in vec2 uv;out vec4 o;uniform sampler2D s,b1,b2;uniform float fade;uniform vec2 res;
void main(){vec3 c=texture(s,uv).rgb+texture(b1,uv).rgb*.36+texture(b2,uv).rgb*.26;
 vec2 q=uv-.5;c*=1.-dot(q,q)*.55;c*=fade;
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 c+=(h31(vec3(gl_FragCoord.xy,1.))-.5)/200.;                 // keeps the dark from banding
 o=vec4(c,1);}`;

function prog(v, f, attrs) {
  var p = gl.createProgram();
  [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) {
    var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
    gl.attachShader(p, o);
  });
  (attrs || []).forEach(function (a, i) { gl.bindAttribLocation(p, i, a); });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
  return { p: p, u: u };
}
function use(P, vals) {
  gl.useProgram(P.p); var unit = 0;
  for (var k in vals) {
    var u = P.u[k], v = vals[k]; if (!u) continue;
    if (u[1] === gl.SAMPLER_2D) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, v.tex); gl.uniform1i(u[0], unit++); }
    else if (u[1] === gl.FLOAT_VEC2) gl.uniform2f(u[0], v[0], v[1]);
    else gl.uniform1f(u[0], v);
  }
}
var SEGA = ['a', 'b', 'k', 'c', 'q'], SEGN = [3, 3, 2, 4, 3];
var pFlame, pBack, pGlass, pGold, pLight, pBlur, pLast, empty, vGlass, vSeg;
function mesh(sizes) {
  var o = { vao: gl.createVertexArray(), buf: gl.createBuffer(), n: 0, w: sizes.reduce(function (a, b) { return a + b; }) }, at = 0;
  gl.bindVertexArray(o.vao); gl.bindBuffer(gl.ARRAY_BUFFER, o.buf);
  sizes.forEach(function (s, i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, s, gl.FLOAT, false, o.w * 4, at * 4); at += s; });
  return o;
}
function put(m, data) {
  gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW); m.n = data.length / m.w;
  if (m.n) gl.drawArrays(gl.TRIANGLES, 0, m.n);
}
function setup() {
  pFlame = prog(QUADV, FLAMEF); pBack = prog(QUADV, BACKF);
  pGlass = prog(GLASSV, GLASSF, ['pos', 'nor', 'bar', 'd0', 'd1', 'd2', 'fx']);
  pGold = prog(SEGV, GOLDF, SEGA); pLight = prog(SEGV, LIGHTF, SEGA);
  pBlur = prog(QUADV, BLURF); pLast = prog(QUADV, LASTF);
  empty = gl.createVertexArray(); vGlass = mesh([3, 3, 3, 3, 3, 3, 2]); vSeg = mesh(SEGN);
}
setup();

/* ---- pictures drawn into on the way to the screen ---- */
var W = 0, H = 0, half_ = [1, 1], tx = {};
function target(w, h) {
  var o = { w: Math.max(2, w | 0), h: Math.max(2, h | 0), tex: gl.createTexture(), fb: gl.createFramebuffer() };
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.tex);
  if (HDR) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, o.w, o.h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, o.w, o.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
    .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
  gl.bindFramebuffer(gl.FRAMEBUFFER, o.fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, o.tex, 0);
  return o;
}
function size(w, h) {
  if (w === W && h === H) return;
  W = cv.width = w; H = cv.height = h;
  for (var k in tx) { gl.deleteTexture(tx[k].tex); gl.deleteFramebuffer(tx[k].fb); }
  var f = Math.min(1, 620 / Math.min(w, h)), s = Math.min(1, 540 / Math.min(w, h));
  tx = { flame: target(w * f * .8, h * f * .8), a: target(w, h), b: target(w, h),
         g1: target(w * s / 2, h * s / 2), g2: target(w * s / 2, h * s / 2), h1: target(w * s / 6, h * s / 6), h2: target(w * s / 6, h * s / 6) };
  var asp = w / h, hh = Math.max(1.98, 1.42 / asp) / SMALL; half_ = [hh * asp, hh];
}
function into(o) { gl.bindFramebuffer(gl.FRAMEBUFFER, o ? o.fb : null); gl.viewport(0, 0, o ? o.w : W, o ? o.h : H); }
function quad(P, v) { use(P, v); gl.bindVertexArray(empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }

function seg(out, a, b, r, c, q1, q2) {
  [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]].forEach(function (k) {
    out.push(a[0], a[1], a[2], b[0], b[1], b[2], k[0], k[1], c[0], c[1], c[2], c[3], r, q1, q2);
  });
}

/* ---- where the solid stands ---- */
function lift(t) { return .46 * ss(5.7, 7.0, t); }
var TILT = norm([1, 0, 0]);
function place(v, t) {
  var a = .30 + .34 * t, c = Math.cos(a), s = Math.sin(a);
  return turn([v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c], TILT, .30);
}
function up(v, y) { return [v[0], v[1] + y, v[2]]; }

/* ---- sparks: each is a throw worked out from its birth ---- */
var ARC = [.75, .88, 1.3], SPARK = [1, .56, .16];
function sparks(out, t, t0, t1, n, seed, at, away, speed, small) {
  if (t < t0 || t > t1 + 1.1) return;
  for (var i = 0; i < n; i++) {
    var s = seed * 97 + i, born = mix(t0, t1, (i + rnd(s)) / n), life = .22 + .75 * rnd(s + .31) * rnd(s + .77), age = t - born;
    if (age < 0 || age > life) continue;
    var p = at(born), d = norm([rnd(s + .1) - .5, rnd(s + .2) - .42, rnd(s + .3) - .5]);
    d = norm(add(d, away(born), .75));
    var v = speed * (.35 + 1.5 * rnd(s + .4) * rnd(s + .5)), g = 2.6;
    var f = function (x) { var k = (1 - Math.exp(-x * 1.5)) / 1.5; return [p[0] + d[0] * v * k, p[1] + d[1] * v * k - g * x * x / 2, p[2] + d[2] * v * k]; };
    var k = 1 - age / life, col = mix3([1, .30, .05], [1, .86, .58], k);
    seg(out, f(Math.max(0, age - .035)), f(age), (small ? .006 : .0085) * (.6 + rnd(s + .6)), [col[0], col[1], col[2], 5 * k * (.6 + .4 * rnd(s + Math.floor(t * 30)))], 0, 0);
  }
}
function arc(out, p, t, big) {   // the bright point doing the work
  var fl = .75 + .45 * rnd(Math.floor(t * 40) + big * 7);
  seg(out, p, p, .30 * big, [ARC[0], ARC[1], ARC[2], 1.0 * fl], 1, 0);
}

/* ---- one moment ---- */
// ember: seconds the small flame has been waiting; struck: the piece began from it
function draw(t, ember, struck) {
  var oy = lift(t), i, k;
  var born = ss(T.flash - .06, T.flash + .30, t);
  var shut = ss(T.near - .3, T.shut, t), hit = t > T.shut ? Math.exp(-(t - T.shut) * 4.5) : 0;
  var wild = 1 - ss(T.fly + .5, T.shut, t);
  var power = born * (1 + .10 * Math.sin(t * 9.1) + .06 * Math.sin(t * 23.7) + hit * .8);
  var fsize = mix(.92, .74, shut) * mix(.25, 1, ss(T.flash - .05, T.flash + .55, t));
  var flash = t > T.flash ? Math.exp(-(t - T.flash) * 5) : ss(T.flash - .1, T.flash, t) * .6;
  // a second strike as the swirl opens out
  flash += .28 * Math.exp(-Math.pow((t - 1.15) * 9, 2)) + .16 * Math.exp(-Math.pow((t - 1.62) * 11, 2));
  flash += hit * .28 + (t > DONE ? Math.exp(-(t - DONE) * 5) * .35 : 0);
  var wave = t < T.flash ? 0 : (t - T.flash) * 2.6;
  if (t > T.shut) wave = (t - T.shut) * 2.6;
  var warm = ss(T.name, T.name + 1.2, t), sweep = mix(-2.6, 2.6, sat((t - 7.75) / 1.3));
  if (t > 11) sweep = mix(-2.6, 2.6, sat((((t - 11) % 6)) / 1.6));

  var small = ember !== undefined ? 1 : struck ? 1 - ss(.26, .46, t) : 0, ft = t;
  if (small) {
    ft = t + (ember !== undefined ? ember : struck);
    power = Math.max(power, small * (.62 + .10 * Math.sin(ft * 2.2) + .05 * Math.sin(ft * 11)));
    fsize = Math.max(fsize * born, .26 * small); if (ember !== undefined) { wild = 0; flash = 0; }
  }
  gl.disable(gl.BLEND);
  into(tx.flame); quad(pFlame, { half_: half_, t: ft, oy: oy - .03, size: fsize, wild: wild, power: power, crush: hit * .8 });
  into(tx.a); quad(pBack, { flame: tx.flame, half_: half_, oy: oy, power: power, flash: flash, wave: wave, warm: warm });

  /* blue motes caught up in the swirl, drawn in as the glass closes */
  gl.enable(gl.BLEND);
  var L = [];
  for (i = 0; i < 64; i++) {
    var per = 1.1 + rnd(i) * 1.3, ph = (t - T.flash) / per + rnd(i + .5), n = Math.floor(ph), f = ph - n, bt = t - f * per;
    if (bt < T.flash - .02 || t < T.flash) continue;
    var reach = mix(1.25, .42, ss(T.fly + .4, T.shut, t)), calm = mix(1, .35, ss(T.shut, T.shut + 1, t));
    var pos = function (g) {
      var a0 = rnd(i * 3 + n) * 6.283, a = a0 + g * (5 + 4 * rnd(i + .2)), r = reach * (.18 + .85 * Math.sin(Math.min(1, g * 1.1) * 2.6)) * (.45 + .6 * rnd(i + .9));
      return [Math.cos(a) * r, oy + (mix(-.75, 1.35, g) * (.7 + .5 * rnd(i + .7))) * mix(1, .5, shut), Math.sin(a) * r];
    };
    seg(L, pos(Math.max(0, f - .045)), pos(f), (.0045 + .005 * rnd(i + .4)) * mix(1, .7, shut), [.16, .50, 1.3, 2.8 * calm * Math.sin(f * 3.1416)], 0, 0);
  }
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  use(pLight, { half_: half_ }); put(vSeg, L);

  /* the twenty panels */
  var back = [], front = [];
  if (t > T.fly) F.forEach(function (fc, n) {
    var p = fc.map(function (v) { return place(V[v], t); }), c = [0, 0, 0];
    p.forEach(function (v) { c = add(c, v, 1 / 3); });
    var out = norm(c), r1 = rnd(n + .13), r2 = rnd(n + .57), r3 = rnd(n + .91);
    var s = T.fly + r1 * .45, k = sat((t - s) / (T.near - s)), e = 1 - Math.pow(1 - k, 2.6);
    var gap = .20 * (1 - Math.pow(ss(T.near - .05, T.shut, t), 2)), far = (1 - e) * (3.6 + r2 * 1.6) + gap;
    var ax = norm([r2 - .5, r3 - .5, r1 - .5]), sp = (1 - e) * (5 + 5 * r3) * (r2 > .5 ? 1 : -1);
    // they sweep in on a curve, not straight down the line
    var bend = turn(out, [0, 1, 0], (1 - e) * 1.1), mid = add(c, bend, far);
    p = p.map(function (v) { return add(mid, turn(add(v, c, -1), ax, sp)); });
    var nn = norm(cross(add(p[1], p[0], -1), add(p[2], p[0], -1))); if (dot(nn, turn(out, ax, sp)) < 0) nn = nn.map(function (x) { return -x; });
    if (p.some(function (v) { return v[2] > 4.8; })) return;
    var vis = ss(0, .35, k) * ss(4.4, 2.6, mid[2]);
    var ring = hit * (.6 + .4 * r2) + .35 * Math.exp(-Math.pow((t - s - (T.near - s) * .5) * 6, 2));
    var ds = p.map(function (v) { return norm(add(mid, v, -1)); }), o = [];
    p.forEach(function (v, i) {
      o.push(v[0], v[1] + oy, v[2], nn[0], nn[1], nn[2], i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0);
      ds.forEach(function (d) { o.push(d[0], d[1], d[2]); }); o.push(vis, ring);
    });
    // whichever side of the flame it is on decides whether we look through it
    var facing = dot(nn, norm([-mid[0], -mid[1], DIST - mid[2]])) , infront = far > .5 ? mid[2] > 0 : facing > 0;
    (infront ? front : back).push({ z: mid[2], o: o });
  });
  function flat(l) { l.sort(function (a, b) { return a.z - b.z; }); var r = []; l.forEach(function (x) { r = r.concat(x.o); }); return r; }
  var gu = { half_: half_, res: [W, H], power: power, oy: oy, small: SMALL, scene: tx.b, front: 0 };
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null);
  use(pGlass, gu); put(vGlass, flat(back));

  /* gold: the far seams now, the near ones after the near glass */
  var gb = [], gf = [], pv = V.map(function (v) { return up(place(v, t), oy); });
  if (t > T.weld) {
    E.forEach(function (e) {
      var m = mix3(pv[e.a], pv[e.b], .5), near = (m[2] + (m[1] - oy) * 0) > -.02;
      seg(near ? gf : gb, pv[e.a], pv[e.b], .030, [1, 1, near ? 1 : .55, 0], e.t0, e.t1);
    });
    pv.forEach(function (p, i) { var near = p[2] > -.02; seg(near ? gf : gb, p, p, .054, [0, 1, near ? 1 : .55, 0], LIT[i], LIT[i]); });
  }
  var gold = { half_: half_, t: t, power: power, oy: oy, sweep: sweep };
  use(pGold, gold); put(vSeg, gb);

  /* look through the near glass at everything so far */
  gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, tx.a.fb); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, tx.b.fb);
  gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);
  into(tx.a); gu.front = 1; use(pGlass, gu); put(vGlass, flat(front));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  if (t > T.name - .1) NAME.forEach(function (e) { seg(gf, e.a, e.b, .0255, [0, .35, 1.7, 0], e.t0, e.t1); });
  use(pGold, gold); put(vSeg, gf);

  /* the arcs and everything they throw off */
  L = [];
  E.forEach(function (e, n) {
    var at = function (s) { return up(place(mix3(V[e.a], V[e.b], sat((s - e.t0) / (e.t1 - e.t0))), s), lift(s)); };
    var away = function (s) { var p = at(s); return norm([p[0], p[1] - lift(s), p[2]]); };
    if (t >= e.t0 && t <= e.t1) { var h = at(t); arc(L, h, t, h[2] > -.05 ? 1 : .62); }
    sparks(L, t, e.t0, e.t1, 34, n + 1, at, away, 1.5, false);
  });
  if (t > DONE) {   // all the sparks meet at the foot, and fall to write the name
    var foot = function (s) { return up(place(V[11], s), lift(s)); }, down = function () { return [0, -.35, .2]; };
    sparks(L, t, DONE - .02, DONE + .05, 90, 71, foot, down, 2.1, false);
    if (t < DONE + .5) seg(L, foot(t), foot(t), .75, [1, .80, .50, 1.6 * Math.exp(-(t - DONE) * 7)], 1, 0);
  }
  heads.forEach(function (h, n) {
    var at = function (s) { for (var i = 0; i < h.run.length; i++) { var q = h.run[i]; if (s <= q.t1 || i === h.run.length - 1) return mix3(q.a, q.b, sat((s - q.t0) / (q.t1 - q.t0))); } };
    // a drop of fire carries each letter's spark down from the solid
    var d0 = h.t0 - .42, from = up(place(V[11], DONE), lift(DONE)), to = h.run[0].a;
    if (t > d0 && t < h.t0) {
      var fall = function (s) { var k = sat((s - d0) / (h.t0 - d0)); return [mix(from[0], to[0], k), mix(from[1], to[1], k) + .32 * Math.sin(k * 3.1416) * (Math.abs(to[0]) * .6 + .1), .1 * (1 - k)]; };
      if (d0 >= DONE - .05) { seg(L, fall(t - .05), fall(t), .014, [1, .75, .4, 5], 0, 0); arc(L, fall(t), t, .4); }
    }
    if (t >= h.t0 && t <= h.t1) arc(L, at(t), t, .5);
    sparks(L, t, h.t0, h.t1, h.t1 - h.t0 > .5 ? 46 : 18, 200 + n, at, function () { return [0, .1, .3]; }, .8, true);
  });
  // a last glint as the light passes over the crown
  var gl0 = Math.exp(-Math.pow((t - 8.35) * 5, 2)); if (gl0 > .01) {
    var tp = pv[0], c = [1, .93, .8, 1.6 * gl0], z = .34 * gl0;
    seg(L, tp, tp, .3 * gl0, c, 1, 0);
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { seg(L, [tp[0] + d[0] * z, tp[1] + d[1] * z, tp[2]], tp, .009, [1, .93, .8, 2.4 * gl0], 0, 0); });
  }
  gl.blendFunc(gl.ONE, gl.ONE);
  use(pLight, { half_: half_ }); put(vSeg, L);

  /* the bloom, then the screen */
  gl.disable(gl.BLEND);
  into(tx.g1); quad(pBlur, { s: tx.a, d: [1.2 / tx.g1.w, 0], cut: .55 });
  into(tx.g2); quad(pBlur, { s: tx.g1, d: [0, 1.2 / tx.g1.h], cut: 0 });
  into(tx.h1); quad(pBlur, { s: tx.g2, d: [1.5 / tx.h1.w, 0], cut: 0 });
  into(tx.h2); quad(pBlur, { s: tx.h1, d: [0, 1.5 / tx.h1.h], cut: 0 });
  into(null); quad(pLast, { s: tx.a, b1: tx.g2, b2: tx.h2, fade: ember !== undefined ? ss(0, 1.4, ember) : struck ? 1 : ss(0, .2, t), res: [W, H] });
}

return { draw: draw, size: size, free: function () { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
}

/* ==== the sounds ==== all made here, from noise and sine waves */
function score(c, out, at) {
  var R = c.sampleRate, seed = 7;
  function rn() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  function buf(sec, f) { var b = c.createBuffer(1, Math.ceil(R * sec), R), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = f(i / R, i); return b; }
  var hiss = buf(2.5, function () { return rn() * 2 - 1; });
  // crackle: a scatter of tiny snaps, each dying away at once
  function snaps(sec, per, hard) { var v = 0, k = 1; return buf(sec, function () { if (rn() < per / R) { v = .25 + .75 * rn() * rn(); k = Math.exp(-1 / (R * (hard * (.4 + rn())))); } v *= k; return v * (rn() * 2 - 1); }); }

  var main = c.createGain(), dry = c.createGain(), wet = c.createGain(), hall = c.createConvolver(), press = c.createDynamicsCompressor();
  var ir = c.createBuffer(2, Math.ceil(R * 2.8), R);
  for (var ch = 0; ch < 2; ch++) { var d = ir.getChannelData(ch), lp = 0; for (var i = 0; i < d.length; i++) { var x = i / R; lp += ((rn() * 2 - 1) - lp) * Math.max(.08, .75 - x * .35); d[i] = lp * Math.exp(-x * 2.4) * Math.min(1, x * 90); } }
  hall.buffer = ir; wet.gain.value = .38; press.threshold.value = -14; press.ratio.value = 3.5; press.attack.value = .004; press.release.value = .18;
  dry.connect(main); dry.connect(hall); hall.connect(wet); wet.connect(main); main.connect(press); press.connect(out); main.gain.value = .74;
  function pan(p) { if (!c.createStereoPanner) return dry; var n = c.createStereoPanner(); n.pan.value = p; n.connect(dry); return n; }
  function env(points, to) {   // [time, level] pairs, eased between
    var g = c.createGain(); g.gain.setValueAtTime(.0001, at);
    points.forEach(function (p, i) { var v = Math.max(.0001, p[1]); if (i) g.gain.exponentialRampToValueAtTime(v, at + p[0]); else g.gain.setValueAtTime(v, at + p[0]); });
    g.connect(to || dry); return g;
  }
  function noise(b, t0, t1, type, freqs, q, g) {   // noise through a moving filter
    var s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = type; f.Q.value = q;
    freqs.forEach(function (p, i) { f.frequency[i ? 'exponentialRampToValueAtTime' : 'setValueAtTime'](p[1], at + p[0]); });
    s.connect(f); f.connect(g); s.start(at + t0, rn() * 1.5); s.stop(at + t1); return f;
  }
  function tone(t0, len, f0, f1, loud, to, type, att) {
    var o = c.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, at + t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, at + t0 + len * .8);
    o.connect(env([[t0, .0001], [t0 + (att || .004), loud], [t0 + len, .0001]], to)); o.start(at + t0); o.stop(at + t0 + len + .02);
  }
  function ring(t0, f, loud, len, parts, p) { var to = pan(p || 0); parts.forEach(function (q) { tone(t0, len * q[2], f * q[0], f * q[0], loud * q[1], to); }); }
  var GLASS = [[1, 1, 1], [2.32, .55, .7], [4.25, .32, .45], [6.63, .16, .28], [9.38, .08, .16]];
  var METAL = [[1, 1, 1], [2.0, .4, .8], [2.76, .55, .6], [5.4, .28, .35], [8.9, .12, .18]];
  var BELL = [[.5, .55, 1.15], [1, 1, 1], [1.2, .55, .8], [1.5, .30, .7], [2, .55, .6], [2.67, .22, .45], [3.01, .22, .4], [4.1, .14, .28], [5.4, .08, .18]];

  /* the strike: a breath in, then the flame catches */
  noise(hiss, .12, .37, 'bandpass', [[.12, 500], [.36, 2600]], 1.2, env([[.12, .0001], [.34, .10], [.37, .0001]]));
  noise(hiss, .33, 2.0, 'lowpass', [[.33, 300], [.40, 5200], [.75, 900], [2.0, 260]], .5, env([[.33, .0001], [.37, .95], [.62, .34], [2.0, .0001]]));
  tone(.34, 1.1, 120, 38, .85);
  tone(.34, .16, 320, 90, .30, dry, 'triangle');

  /* the swirl: a roar going round and round the listener, shut away behind glass at the end */
  (function () {
    var go = c.createStereoPanner ? c.createStereoPanner() : c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), beat = c.createOscillator(), bg = c.createGain(), shake = c.createGain();
    go.connect(dry); if (go.pan) { lfo.frequency.value = .83; lg.gain.value = .75; lfo.connect(lg); lg.connect(go.pan); lfo.start(at + .4); lfo.stop(at + 12); }
    shake.gain.value = .72; beat.frequency.value = 2.49; bg.gain.value = .28; beat.connect(bg); bg.connect(shake.gain); beat.start(at + .4); beat.stop(at + 12); shake.connect(go);
    var g = env([[.4, .0001], [.8, .62], [1.6, .75], [3.2, .66], [3.52, .80], [3.62, .20], [6, .10], [9.3, .08], [11.4, .0001]], shake);
    noise(hiss, .4, 11.4, 'bandpass', [[.4, 260], [1.2, 620], [2.2, 480], [3.45, 980], [3.62, 230], [9, 210]], .8, g);
    noise(snaps(2.5, 26, .004), .5, 11.4, 'bandpass', [[.5, 1700], [3.5, 2100], [3.65, 700]], .7, env([[.5, .0001], [.9, .55], [3.4, .5], [3.65, .16], [9.3, .12], [11.4, .0001]], go));
    [[1.15, .34, -.5], [1.62, .24, .5]].forEach(function (w) { noise(hiss, w[0] - .22, w[0] + .5, 'bandpass', [[w[0] - .22, 300], [w[0], 1500], [w[0] + .5, 350]], 1, env([[w[0] - .22, .0001], [w[0], w[1]], [w[0] + .5, .0001]], pan(w[2]))); });
  })();

  /* the panels: twenty small rushes of air with a touch of glass in each */
  for (i = 0; i < 20; i++) {
    var t0 = T.fly + .12 + i / 20 * 1.02, p = rn() * 1.7 - .85, hi = 1400 + rn() * 2400;
    noise(hiss, t0, t0 + .36, 'bandpass', [[t0, hi * .5], [t0 + .16, hi * 1.6], [t0 + .36, hi * .6]], 2.4, env([[t0, .0001], [t0 + .16, .20], [t0 + .36, .0001]], pan(p)));
    ring(t0 + .17, [1174.7, 1318.5, 1568, 1760, 2093, 2349.3][i % 6] * (i % 4 === 3 ? 1.5 : 1), .042 + .026 * i / 20, .7, GLASS, p);
  }

  /* closing: the air drawn in, then one clear stroke of glass */
  noise(hiss, 3.05, 3.56, 'highpass', [[3.05, 5200], [3.54, 1600]], .7, env([[3.05, .0001], [3.53, .17], [3.56, .0001]]));
  tone(3.55, .5, 95, 46, .55);
  noise(hiss, 3.55, 3.63, 'highpass', [[3.55, 2500], [3.63, 4000]], .7, env([[3.55, .30], [3.63, .0001]]));
  [[587.3, .20, 0], [880, .15, -.3], [1174.7, .13, .35], [1760, .07, -.55], [2349.3, .05, .6]].forEach(function (q, n) { ring(3.55 + n * .012, q[0], q[1], 2.4, GLASS, q[2]); });

  /* the welding: a buzzing arc, spitting; a ting of metal at every corner it reaches */
  (function () {
    var bz = c.createGain(), t0 = T.weld, t1 = LAST, b = c.createWaveShaper(), curve = new Float32Array(257);
    for (var i = 0; i < 257; i++) { var x = i / 128 - 1; curve[i] = Math.tanh(x * 5); } b.curve = curve;
    [100, 100.7, 201.3].forEach(function (f) { var o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.connect(bz); o.start(at + t0); o.stop(at + t1 + .1); });
    bz.gain.value = .3; bz.connect(b); var hp = c.createBiquadFilter(); hp.type = 'bandpass'; hp.frequency.value = 2300; hp.Q.value = .5; b.connect(hp);
    // the arc is never steady
    var g = c.createGain(); g.gain.setValueAtTime(0, at + t0); for (var t = t0; t < t1; t += .035) g.gain.linearRampToValueAtTime((.022 + .085 * rn() * rn()) * (t1 - t < .1 ? .3 : 1), at + t); g.gain.linearRampToValueAtTime(0, at + t1 + .05); hp.connect(g); g.connect(dry);
    [-.55, .55].forEach(function (p) { noise(snaps(2.4, 95, .0025), t0, t1 + .5, 'highpass', [[t0, 1500], [t1, 2300]], .6, env([[t0, .0001], [t0 + .06, .50], [t1 - .3, .62], [t1, .5], [t1 + .5, .0001]], pan(p))); });
    noise(hiss, t0, t1 + .3, 'highpass', [[t0, 4200], [t1, 6500]], .6, env([[t0, .0001], [t0 + .08, .030], [t1, .036], [t1 + .3, .0001]]));
  })();
  [293.7, 440, 523.3, 587.3, 659.3, 698.5, 587.3, 659.3, 698.5, 784, 880].forEach(function (f, n) { ring(CORNERS[n], f, .055, 1.0, METAL, [0, -.6, -.3, .3, .6, .1, -.6, -.3, .3, .6, .1][n]); });

  /* the last corner: a hammer stroke, and drops of fire falling to the letters */
  ring(LAST, 293.7, .20, 1.7, METAL, 0); tone(LAST, .5, 130, 55, .40);
  noise(hiss, LAST, LAST + .5, 'lowpass', [[LAST, 7000], [LAST + .5, 500]], .5, env([[LAST, .30], [LAST + .5, .0001]]));
  tone(LAST + .05, .42, 1500, 420, .030, dry, 'sine', .08);

  /* the name: a finer sizzle, a note as each letter is closed, then the low bell */
  LETTERS.forEach(function (l) { noise(snaps(1.2, 120, .0018), l[0], l[1] + .15, 'highpass', [[l[0], 2600], [l[1], 3600]], .6, env([[l[0], .0001], [l[0] + .04, .32], [l[1], .26], [l[1] + .15, .0001]], pan(l[2] * .55))); });
  [293.7, 440, 587.3, 698.5, 880].forEach(function (f, n) { ring(T.name + .30 + n * .16, f, .075, 1.6, METAL, n * .3 - .6); });
  var toll = T.name + 1.12;
  ring(toll, 146.8, .30, 4.2, BELL, 0); tone(toll, 1.6, 73.4, 72, .30);
  [[73.4, .10], [110, .07], [146.8, .06], [220, .045], [293.7, .03], [349.2, .022]].forEach(function (q, n) { [-1, 1].forEach(function (s) { tone(toll - .1, 4.0, q[0] * (1 + s * .0016), q[0] * (1 + s * .0016), q[1], pan(s * .5), 'sine', 1.1); }); });

  /* the glint on the crown */
  [2349.3, 3520, 4698.6].forEach(function (f, n) { ring(8.28 + n * .045, f, .030, 1.3, GLASS.slice(0, 2), n * .4 - .4); });
  return main;
}

/* ==== putting the two together ==== */
var api = { on: false, over: null, T: T, Stage: Stage, score: score, play: play }, tell;
api.over = new Promise(function (ok) { tell = ok; });
function play(o) {
  o = o || {};
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, box, cv, cue, stage, ctx = null, vol = null, main = null;
  function seen(v) { try { if (v) sessionStorage.setItem('megid', '1'); else return sessionStorage.getItem('megid') === '1'; } catch (e) { return false; } }
  if (!o.stay && seen()) { tell(); return; }
  box = document.createElement('div'); cv = document.createElement('canvas'); cue = document.createElement('p');
  box.setAttribute('role', 'button'); box.tabIndex = 0; box.setAttribute('aria-label', 'Megid. Touch the flame');
  box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#03040a;cursor:pointer;opacity:1;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;outline:none';
  cv.style.cssText = 'display:block;width:100%;height:100%;image-rendering:auto';
  cue.style.cssText = 'position:absolute;left:0;right:0;bottom:22%;margin:0;text-align:center;font-family:inherit;font-style:italic;font-weight:400;font-size:18px;line-height:1.3;letter-spacing:.06em;color:#c9a75c;opacity:0;transition:opacity 1.2s;pointer-events:none';
  cue.textContent = 'Touch the flame'; box.append(cv, cue); document.body.appendChild(box);
  api.on = true;

  var phase = 'wait', t = 0, waited = 0, struck = 0, last = 0, scale = Math.min(2, window.devicePixelRatio || 1), slow = 0, begun = 0, gone = false, timer = 0;
  try { stage = Stage(cv); } catch (e) { end(0); return; }
  var wants = function () { return !o.sound || o.sound(); };
  function context() {
    if (ctx || !wants()) return; var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { ctx = new A(); vol = ctx.createGain(); vol.connect(ctx.destination); } catch (e) { ctx = null; }
  }
  function start(from) {
    if (phase !== 'wait') return; phase = 'play'; cue.style.opacity = 0; struck = waited > .3 ? waited : 0; t = from; if (!o.stay) seen(true);
    if (!ctx) return;
    var c = ctx, go = function () { if (phase !== 'play' || begun) return; if (t > 1.2) return; begun = c.currentTime + .03 - t; vol.gain.value = 1; main = score(c, vol, begun); };
    if (c.state === 'running') go(); else { var p = c.resume(); if (p) p.then(go, function () {}); }
  }
  function end(sec) {
    if (gone) return; gone = true; phase = 'gone'; api.on = false; clearTimeout(timer);
    removeEventListener('keydown', key, true); document.removeEventListener('visibilitychange', away);
    box.style.pointerEvents = 'none'; box.style.transition = 'opacity ' + sec + 's ease'; box.style.opacity = 0; tell();
    var tail = sec < .8 ? .5 : 2.2;
    if (ctx) { vol.gain.setTargetAtTime(0, ctx.currentTime + (sec < .8 ? 0 : .5), tail / 4); setTimeout(function () { ctx.close(); }, tail * 1000 + 600); }
    setTimeout(function () { phase = 'over'; box.remove(); if (stage) stage.free(); }, sec * 1000 + 60);
  }
  function touch() {
    if (calm) { if (!o.stay) end(.4); return; }
    if (phase === 'wait') { context(); start(.2); }
    else if (phase === 'play' && o.stay) { if (main) main.disconnect(); main = null; begun = 0; phase = 'wait'; waited = 0; context(); start(.2); }
    else if (phase === 'play') end(.45);
  }
  function key(e) { if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return; e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) touch(); }
  function away() { if (!ctx || phase !== 'play') return; if (document.hidden) ctx.suspend(); else ctx.resume(); }
  box.addEventListener('click', function (e) { e.stopPropagation(); touch(); });
  addEventListener('keydown', key, true); document.addEventListener('visibilitychange', away);
  cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); if (!gone) end(0); });

  function frame(now) {
    if (phase === 'over') return;
    requestAnimationFrame(frame);
    var dt = last ? Math.min(.1, (now - last) / 1000) : 0;
    // a slow phone gets fewer pixels, never a slower story
    if (last && now - last > 27 && now - last < 200) { if (++slow > 14 && scale > .8) { scale *= .8; slow = 0; } } else if (slow) slow -= .25;
    last = now; stage.size(Math.max(2, Math.round(cv.clientWidth * scale)), Math.max(2, Math.round(cv.clientHeight * scale)));
    if (calm) { waited += dt; stage.draw(9.6); if (waited > 3 && !o.stay && !gone) end(.8); return; }
    if (phase === 'wait') { waited += dt; stage.draw(0, waited); if (waited > 1.6) cue.style.opacity = .85; return; }
    t += dt;
    if (begun && ctx && ctx.state === 'running') { var off = ctx.currentTime - begun - t; t += Math.abs(off) > .12 ? off : off * .06; }   // the picture follows the sound
    stage.draw(t, undefined, struck);
    if (t > T.leave && !o.stay && !gone) end(1.1);
  }
  requestAnimationFrame(frame);
  // where sound is allowed from the start (an installed app), or is switched off, nothing has to be touched
  if (!calm) { if (!wants()) start(0); else { context(); if (!ctx) start(0); else timer = setTimeout(function () { if (ctx.state === 'running') start(0); }, 350); } }
}
return api;
})();
