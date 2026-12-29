// The whole picture of a saved video drawn by the graphics chip in one go: scene, shade, soft backing, verse. Looks the same as Movie.paint, with far fewer steps.
import { W, H, Renderer } from './scene.js?v=23';
const VS = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`; // v: 0,0 is the top left
const HEAD = `precision highp float;varying vec2 v;float ss(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}
uniform float dark,end;float sh(float y){float k=y<480.?.55+.45*ss(y/480.):y<end?1.:1.-ss((y-end)/400.);return 1.-dark*k;}
vec4 fb(sampler2D t,vec2 p){return texture2D(t,vec2(p.x,1.-p.y));}`; // drawn textures are stored upside down
const SMALL = HEAD + `uniform sampler2D S;void main(){vec3 c=vec3(0.);for(int j=0;j<5;j++)for(int i=0;i<5;i++){vec2 p=v+(vec2(float(i),float(j))-2.)*4./vec2(1080.,1920.);c+=fb(S,p).rgb*sh(p.y*1920.);}gl_FragColor=vec4(c/25.,1.);}`;
const BLUR = HEAD + `uniform sampler2D S;vec3 q(float x,float y){return fb(S,v-vec2(x,y)/vec2(54.,96.)).rgb;}void main(){gl_FragColor=vec4((q(0.,0.)+q(1.,0.)+q(-1.,0.)+q(0.,1.)+q(0.,-1.)+q(1.4,1.4)+q(-1.4,1.4)+q(1.4,-1.4)+q(-1.4,-1.4)+q(2.4,0.)+q(-2.4,0.)+q(0.,2.4)+q(0.,-2.4))/13.,1.);}`;
const SOFT = HEAD + `uniform sampler2D S,V0,V1,V2;uniform vec3 w;
vec3 cub(vec2 p){vec2 z=vec2(54.,96.),q=p*z-.5,f=fract(q);q-=f;vec2 a=f*f,b=a*f,w0=(1.-3.*f+3.*a-b)/6.,w1=(4.-6.*a+3.*b)/6.,w3=b/6.,w2=1.-w0-w1-w3,g0=w0+w1,g1=w2+w3,h0=(q-.5+w1/g0)/z,h1=(q+1.5+w3/g1)/z;
return (fb(S,h0).rgb*g0.x+fb(S,vec2(h1.x,h0.y)).rgb*g1.x)*g0.y+(fb(S,vec2(h0.x,h1.y)).rgb*g0.x+fb(S,h1).rgb*g1.x)*g1.y;}
void main(){gl_FragColor=vec4(cub(v)*.74,min(1.,texture2D(V0,v).a*w.x+texture2D(V1,v).a*w.y+texture2D(V2,v).a*w.z));}`;
const LAST = HEAD + `uniform sampler2D S,B,T0,T1,T2;uniform float al,on1,on2,e,wipe,out_;uniform float gone;
void over(inout vec3 c,vec4 t,float k){c=c*(1.-t.a*k)+t.rgb*k;}
void main(){vec3 c=fb(S,v).rgb*sh(v.y*1920.);vec4 b=fb(B,v);c=mix(c,b.rgb,b.a);over(c,texture2D(T0,v),al);float x=(v.x*1080.-e)/300.;
if(wipe>0.)over(c,texture2D(T2,v),out_*(1.-ss(x*2.)));if(on1>0.)over(c,texture2D(T1,v),out_*(wipe>0.?ss(x*2.-1.):1.));gl_FragColor=vec4(c*(1.-gone),1.);}`;
const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export class Painter extends Renderer {
  constructor() {
    super(); const g = this.g;
    const prog = (fs, names) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('link ' + g.getProgramInfoLog(p)); const u = {}; for (const n of ['dark', 'end', 'w', 'al', 'on1', 'e', 'wipe', 'out_', 'gone']) u[n] = g.getUniformLocation(p, n); g.useProgram(p); names.forEach(([n, i]) => g.uniform1i(g.getUniformLocation(p, n), i)); return { p, u }; };
    this.P = { small: prog(SMALL, [['S', 2]]), blur: prog(BLUR, [['S', 3]]), soft: prog(SOFT, [['S', 4], ['V0', 6], ['V1', 7], ['V2', 5]]), last: prog(LAST, [['S', 2], ['B', 3], ['T0', 6], ['T1', 7], ['T2', 5]]) };
    const tex = (w, h) => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + 2); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); if (w) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); return t; };
    this.F = Object.fromEntries([['scene', W, H], ['a', 54, 96], ['b', 54, 96], ['soft', 216, 384]].map(([n, w, h]) => { const t = tex(w, h), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw new Error('fb'); return [n, { t, f, w, h }]; }));
    this.S = new Map(); this.tex = tex; g.useProgram(this.p); g.bindFramebuffer(g.FRAMEBUFFER, null);
  }
  bind(unit, t) { const g = this.g; g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); }
  up(unit, c) { // text pictures go to the chip once; only the few in use stay there
    const g = this.g; let t = this.S.get(c); if (t) { this.S.delete(c); this.S.set(c, t); return this.bind(unit, t); }
    if (this.S.size >= 8) { const [k, old] = this.S.entries().next().value; g.deleteTexture(old); this.S.delete(k); }
    t = this.tex(); this.bind(unit, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); this.S.set(c, t);
  }
  go(n, to) { const g = this.g, q = this.P[n]; g.bindFramebuffer(g.FRAMEBUFFER, to ? to.f : null); g.viewport(0, 0, to ? to.w : W, to ? to.h : H); g.useProgram(q.p); return q.u; }
  paint(m, t, b) { // m: the Movie; same timing rules as Movie.paint
    const g = this.g, { p, look } = m, D = p.dur, F = this.F, tri = () => g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindFramebuffer(g.FRAMEBUFFER, F.scene.f); g.viewport(0, 0, W, H); g.useProgram(this.p); this.draw({ ...b, cy: look.cy, shade: look.shade });
    const al = Math.min(1, Math.max(0, (D - .5 - t) / .5)), now = p.segs.findIndex(s => t >= s.t0 && t < s.t1), u = now > 0 ? Math.min(1, (t - p.segs[now].t0) / .6) : 1, out = now === p.segs.length - 1 ? Math.min(1, (p.segs[now].t1 - t) / .24) : 1, v = ease(u);
    const Bt = i => m.lay[Math.max(0, i)].bottom, low = now < 0 ? Bt(m.lay.length - 1) : v < 1 ? Bt(now - 1) + (Bt(now) - Bt(now - 1)) * v : Bt(now), end = Math.min(1500, low + 60);
    const n1 = Math.max(0, now), n2 = v < 1 ? now - 1 : n1, shade = q => { g.uniform1f(q.dark, m.dark * al); g.uniform1f(q.end, end); };
    this.bind(2, F.scene.t); shade(this.go('small', F.a)); tri();
    this.bind(3, F.a.t); this.go('blur', F.b); tri();
    this.bind(4, F.b.t); this.up(6, m.tv); this.up(7, m.veils[n1]); this.up(5, m.veils[n2]); let q = this.go('soft', F.soft); g.uniform3f(q.w, al * .5, now < 0 ? 0 : v * out, v < 1 ? 1 - v : 0); tri();
    this.bind(3, F.soft.t); this.up(6, m.title.c); this.up(7, m.lay[n1].c); this.up(5, m.lay[n2].c); this.bind(2, F.scene.t); q = this.go('last', null); shade(q);
    const L = m.lay[n1], O = m.lay[n2], x0 = Math.min(L.x0, O.x0), x1 = Math.max(L.x1, O.x1);
    g.uniform1f(q.al, al); g.uniform1f(q.on1, now < 0 ? 0 : 1); g.uniform1f(q.wipe, now >= 0 && u < 1 ? 1 : 0); g.uniform1f(q.e, x1 + 60 - u * (x1 - x0 + 420)); g.uniform1f(q.out_, Math.max(0, out)); g.uniform1f(q.gone, 1 - Math.min(1, Math.max(0, (D - t) / .6))); tri();
    return this.c;
  }
}
