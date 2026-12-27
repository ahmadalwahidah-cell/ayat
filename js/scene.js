// Moving pictures: a still photo comes alive on the graphics chip (clouds, water, fog, stars, rain, light).
const root = new URL('../', import.meta.url);
export const W = 1080, H = 1920;
// kind = which movement; st = how much the picture is darkened behind the verses
export const SCENES = [
  { id: 'stream', name: 'جنة وجدول', kind: 4, st: 1.36 }, { id: 'milkyway', name: 'مجرة وصحراء', kind: 2, st: 1.18 }, { id: 'shore', name: 'شاطئ وغروب', kind: 1, st: 1.34 },
  { id: 'valley', name: 'وادٍ وضباب', kind: 3, st: 1.3 }, { id: 'rainlight', name: 'مطر ونور', kind: 5, st: 1.26 }];
export const LIKE = { dawn: ['valley', 'shore'], night: ['milkyway'], sea: ['shore'], rain: ['rainlight'], desert: ['milkyway'], garden: ['stream'], clouds: ['shore', 'valley', 'rainlight'] };

const VS = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float T,mixB,cy,shade,seed,fl;uniform int K;uniform vec4 za,zb;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return (n(p)+.5*n(p*2.03+7.1)+.25*n(p*4.1+3.7))/1.75;}
float band(float y,float a,float b,float f){return clamp((y-a)/f,0.,1.)*clamp((b-y)/f,0.,1.);}
vec2 S=vec2(1080.,1920.);
vec3 tx(vec2 p){return texture2D(A,clamp(p/S,.0005,.9995)).rgb;}
void main(){
 vec2 q=v*S;if(fl>.5&&K>0)q.x=1080.-q.x;vec3 c;
 if(K==0){vec2 a=(q-za.xy)/za.z+za.xy,b=(q-zb.xy)/zb.z+zb.xy;c=texture2D(A,clamp(a/S,.0005,.9995)).rgb;if(mixB>0.)c=mix(c,texture2D(B,clamp(b/S,.0005,.9995)).rgb,mixB);}
 else{
  vec2 p=(q-za.xy)/za.z+za.xy,F=vec2(0.),D=vec2(0.);float y=p.y,x=p.x;vec2 r=vec2(x/150.,y/42.);float s=seed;
  if(K==1){float sun=1.-exp(-(pow((x-540.)/170.,2.)+pow((y-1110.)/120.,2.)));float m=band(y,-200.,1075.,140.)*sun;F=vec2(11.*m,-1.2*m);float w=band(y,1165.,1575.,50.);F.y+=band(y,1190.,1500.,70.)*7.;float k=w*(1.2+3.2*clamp((y-1150.)/330.,0.,1.));D=vec2(fb(r+vec2(T*.42,s))-fb(r-vec2(T*.36,s+9.)),fb(r+vec2(T*.5,s+21.))-fb(r-vec2(T*.31,s+33.)))*k*2.6;}
  if(K==3){F.x=band(y,-200.,730.,150.)*9.;}
  if(K==4){float t=clamp((y-1120.)/780.,0.,1.);float L=y<1330.?mix(420.,300.,clamp((y-1100.)/230.,0.,1.)):mix(300.,540.,clamp((y-1330.)/230.,0.,1.));float R=y<1330.?mix(660.,900.,clamp((y-1100.)/230.,0.,1.)):mix(880.,1040.,clamp((y-1440.)/160.,0.,1.));
   float w=band(y,1105.,1960.,40.)*clamp((x-L)/40.,0.,1.)*clamp((R-x)/40.,0.,1.);D=vec2(fb(r+vec2(T*.42,s))-fb(r-vec2(T*.36,s+9.)),fb(r+vec2(T*.5,s+21.))-fb(r-vec2(T*.31,s+33.)))*w*(2.+4.6*t)*2.4;
   float g=band(y,-200.,1050.,200.)*clamp(abs(x-560.)/300.-.35,0.,1.);D+=vec2(fb(p/150.+vec2(T*.28,s))-.5,.5*(fb(p/150.-vec2(T*.22,s+5.))-.5))*g*7.;}
  if(K==5){float m=band(y,-200.,1050.,130.);F=vec2(m*(x-540.)*.014+m*5.,m*(y-1080.)*.012);D=vec2(fb(p/150.+vec2(T*.3,s))-.5,0.)*band(y,1430.,2100.,120.)*7.;}
  float ph=fract(T/7.),wt=1.-abs(2.*ph-1.);
  if(K==2)c=tx(p+D);else c=mix(tx(p+D-F*(fract(ph+.5)-.5)*7.),tx(p+D-F*(ph-.5)*7.),wt);
  if(K==2){float b=band(y,-100.,1390.,50.);vec3 e=(tx(p+vec2(5.,0.))+tx(p-vec2(5.,0.))+tx(p+vec2(0.,5.))+tx(p-vec2(0.,5.)))*.25;vec3 hi=max(c-e,0.)*b;float k=clamp((n(p/15.+vec2(T*.9,s))-.3)*2.2,0.,1.);c+=hi*(k*1.9-.55);
   float f=smoothstep(.38,.8,fb(vec2(x/420.+T*.035,y/120.+s)))*exp(-pow((y-1330.)/70.,2.))*.10;c=mix(c,vec3(.59,.55,.43),f);}
  if(K==3){float lum=dot(c,vec3(.3,.59,.11));float g=.35+.65*clamp((lum-.42)/.25,0.,1.)*band(y,860.,1960.,60.);
   float f1=smoothstep(.36,.76,fb(vec2(x/330.-T*.075,y/150.+s)))*exp(-pow((y-1210.)/270.,2.))*.80,f2=smoothstep(.36,.76,fb(vec2(x/300.+T*.055,y/120.+s+17.)))*exp(-pow((y-1010.)/140.,2.))*.66,f3=smoothstep(.36,.76,fb(vec2(x/360.-T*.1,y/170.+s+31.)))*exp(-pow((y-1690.)/210.,2.))*.62;
   float a=(1.-(1.-f1)*(1.-f2)*(1.-f3))*g;c=mix(c,vec3(.88,.9,.92),a);}
  float gl=clamp(fb(vec2(p.x/260.-T*.05,p.y/420.+s))*1.6-.5,0.,1.);
  if(K==1)c+=vec3(1.,.93,.74)*gl*exp(-pow((x-540.)/70.,2.))*band(y,1150.,1800.,60.)*.16;
  if(K==4){c+=vec3(1.,.93,.74)*gl*exp(-pow((x-560.-(y-120.)*.12)/(150.+.35*y),2.))*band(y,60.,1000.,200.)*.22;
   for(int i=0;i<16;i++){float j=float(i)+s;vec2 o=vec2(fract(h(vec2(j,1.))+T*.006*(h(vec2(j,4.))-.5))*1080.,fract(h(vec2(j,2.))-T*(.004+.008*h(vec2(j,3.))))*1500.);float R=2.+3.5*h(vec2(j,3.));c+=vec3(1.,.93,.68)*(.5+.5*sin(T*(.5+h(vec2(j,4.)))+j*6.))*.5*smoothstep(R,R*.3,length(p-o));}}
  if(K==5){c+=vec3(1.,.93,.74)*gl*exp(-pow((x-560.)/330.,2.))*band(y,1080.,1360.,60.)*.22;
   for(int i=0;i<2;i++){float I=float(i);vec2 cs=vec2(I<.5?15.:37.,I<.5?330.:620.);vec2 u=q+vec2(q.y*.07,0.);float col=floor(u.x/cs.x);float yy=u.y-T*(I<.5?1500.:2100.)-h(vec2(col,I+s))*cs.y*7.;float ro=floor(yy/cs.y);float e=h(vec2(col,ro+I*50.));vec2 f=vec2(fract(u.x/cs.x)-.2-.6*e,fract(yy/cs.y));float ln=(I<.5?.13:.15)*(.6+.6*e);float a=smoothstep((I<.5?.07:.045),0.,abs(f.x))*smoothstep(0.,ln*.5,f.y)*smoothstep(ln,ln*.6,f.y)*step(.35,e);c+=vec3(.9,.95,1.)*a*(.10+.16*e);}}
 }
 float Y=v.y*1920.;float k=(shade-1.)*.38+.30;float g=max(exp(-pow(abs(Y-cy)/300.,3.))*k,exp(-pow(abs(Y-364.)/170.,3.))*k*.8);c*=1.-min(g,.62);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

export class Renderer {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H;
    const g = this.g = this.c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }); if (!g) throw new Error('هذا الجهاز لا يدعم الرسوم المطلوبة');
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('link ' + g.getProgramInfoLog(p)); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['A', 'B', 'T', 'mixB', 'cy', 'shade', 'seed', 'fl', 'K', 'za', 'zb']) this.u[n] = g.getUniformLocation(p, n);
    this.tx = [0, 1].map(i => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); return { t, src: null }; });
    g.uniform1i(this.u.A, 0); g.uniform1i(this.u.B, 1); g.viewport(0, 0, W, H);
  }
  put(i, src, live) { const s = this.tx[i]; if (s.src === src && !live) return; const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, s.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); s.src = src; }
  draw(o) {
    const g = this.g, u = this.u; this.put(0, o.a, o.live); if (o.b) this.put(1, o.b, o.live);
    g.uniform1f(u.T, o.t); g.uniform1f(u.mixB, o.b ? o.mix : 0); g.uniform1f(u.cy, o.cy); g.uniform1f(u.shade, o.shade); g.uniform1f(u.seed, o.seed || 0); g.uniform1f(u.fl, o.flip ? 1 : 0); g.uniform1i(u.K, o.kind || 0);
    g.uniform4f(u.za, ...(o.za || [540, 960, 1, 0])); g.uniform4f(u.zb, ...(o.zb || [540, 960, 1, 0])); g.drawArrays(g.TRIANGLES, 0, 3); return this.c;
  }
}
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export function fit(src, sw, sh, out) { // tall pictures fill the frame; wide ones sit whole over their own blur
  const c = out || canvas(W, H), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; const r = sw / sh;
  if (r <= .86) { const s = Math.max(W / sw, H / sh); x.drawImage(src, (W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s); }
  else {
    // a very soft backdrop made from the picture's own colours
    const m = fit.m ||= canvas(54, 96), y = m.getContext('2d'), l = fit.l ||= canvas(7, 12), q0 = l.getContext('2d'); y.imageSmoothingQuality = q0.imageSmoothingQuality = 'high'; const s = Math.max(54 / sw, 96 / sh); y.drawImage(src, (54 - sw * s) / 2, (96 - sh * s) / 2, sw * s, sh * s); q0.drawImage(m, 0, 0, 7, 12); y.drawImage(l, 0, 0, 54, 96); y.globalAlpha = .5; for (const k of [3, 2, 1]) for (const [a, b] of [[k, 0], [-k, 0], [0, k], [0, -k]]) y.drawImage(m, a, b); y.globalAlpha = 1; y.fillStyle = 'rgba(0,0,0,.34)'; y.fillRect(0, 0, 54, 96);
    x.drawImage(m, 0, 0, W, H);
    const h = Math.min(1000, Math.max(W / r, 760)), w = h * r, k = Math.max(1, 1), X = (W - w * k) / 2, Y = 1180 - h / 2 < 640 ? 640 : 1180 - h / 2; x.drawImage(src, X, Y, w, h);
    // soft joins with the background
    const E = 150, e = fit.e ||= canvas(W, E), z = e.getContext('2d'); for (const top of [1, 0]) { const y0 = top ? Y : Y + h - E; z.globalCompositeOperation = 'copy'; z.drawImage(m, 0, y0 / H * 96, 54, E / H * 96, 0, 0, W, E); z.globalCompositeOperation = 'destination-in'; const q = z.createLinearGradient(0, top ? 0 : E, 0, top ? E : 0); for (let k = 0; k <= 6; k++) { const u = k / 6; q.addColorStop(u, `rgba(0,0,0,${1 - u * u * (3 - 2 * u)})`); } z.fillStyle = q; z.fillRect(0, 0, W, E); x.drawImage(e, 0, y0); }
  }
  return c;
}
export function measure(c, wide) { // how bright and busy the verse area is
  if (wide) return { cy: 500, shade: 1.25 };
  const m = canvas(54, 96), x = m.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, 54, 96); let best = null;
  for (const cy of [820, 700, 1180, 1000]) { const d = x.getImageData(8, Math.round((cy - 190) / 20), 38, 19).data; let l = 0, e = 0, p = null; for (let i = 0; i < d.length; i += 4) { const y = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; l += y; if (p != null) e += Math.abs(y - p); p = y; } const n = d.length / 4; l /= n; e /= n; const k = e * 2.2 + .6 * l + .05 * Math.abs(cy - 820) / 400; if (!best || k < best.k - .02) best = { k, cy, shade: 1 + Math.min(.9, Math.max(0, l - .25) * 1.5 + Math.min(.4, e * 2.5)) }; }
  return best;
}
export async function loadImg(src) { const i = new Image(); i.src = src; await i.decode(); return i; }
export async function readyScene(s) { const i = await loadImg(new URL(`photos/${s.id}.jpg`, root).href); return fit(i, i.naturalWidth, i.naturalHeight); }
