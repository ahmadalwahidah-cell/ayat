// Moving pictures: a still photo comes alive on the graphics chip (clouds, water, fog, stars, rain, light).
const root = new URL('../', import.meta.url);
export const W = 1080, H = 1920;
// kind = which movement; st = how much the picture is darkened behind the verses
// c = group in the picker; g = moods it suits; mv = movement: sk sky [top, bottom, drift, twinkle], wt water [top, bottom, amount, rain], fg mist [centre, half, amount, light], sw sway [top, bottom, amount]
// m = outlines (on a 1449 px wide picture): w water, n still things inside it, f falling water; fix = never mirrored
export const GROUPS = [['sea', 'بحر وماء'], ['sky', 'سماء وليل'], ['land', 'جبال وصحراء'], ['green', 'أشجار وزهور']];
export const SCENES = [
  { id: 'stream', name: 'جنة وجدول', c: 'green', g: 'garden', kind: 4, st: 1.36 }, { id: 'milkyway', name: 'مجرة وصحراء', c: 'sky', g: 'night desert', kind: 2, mv: { ex: [.9, 0, 0, 0] }, st: 1.18 }, { id: 'shore', name: 'شاطئ وغروب', c: 'sea', g: 'dawn sea clouds', kind: 1, st: 1.34 },
  { id: 'valley', name: 'وادٍ وضباب', c: 'land', g: 'dawn clouds', kind: 3, st: 1.3 }, { id: 'rainlight', name: 'مطر ونور', c: 'sky', g: 'rain clouds', kind: 5, st: 1.26 },
  { id: 'waterfall', name: 'شلال', c: 'sea', g: 'garden', st: 1.25, mv: { wt: [1640, 2100, 1.2, 0], fg: [1560, 170, .42, 0], sw: [1080, 1700, 3, 0] }, m: { w: [[430, 2230, 560, 2190, 940, 2190, 950, 2290, 860, 2330, 820, 2400, 700, 2460, 510, 2420, 510, 2330]], f: [[668, 1660, 818, 1660, 818, 1950, 800, 2130, 672, 2130]] } },
  { id: 'crescent', name: 'هلال', c: 'sky', g: 'night desert', st: 1.05, fix: 1, mv: { sk: [-200, 1150, 0, 1], ex: [.9, 0, 0, 0] } },
  { id: 'palms', name: 'نخيل', c: 'land', g: 'desert dawn', st: 1.22, mv: { sw: [1080, 1760, 17, 1] } },
  { id: 'sunrays', name: 'أشعة وسحاب', c: 'sky', g: 'clouds dawn', st: 1.12, mv: { sk: [930, 1540, 9, 0], ry: [544, 1345, .5, 900], sw: [1680, 2100, 9, 0] } },
  { id: 'roses', name: 'ورد', c: 'green', g: 'garden', st: 1.15, mv: { sw: [1080, 2100, 11, 0], ex: [0, 2, 0, 0] } },
  { id: 'moonsea', name: 'قمر وبحر', c: 'sea', g: 'night sea', st: 1.05, fix: 1, mv: { wt: [1352, 2100, 1.3, 0], sk: [1370, 2100, 0, .8], ex: [.7, 0, 0, 0] } },
  { id: 'sunforest', name: 'غابة ونور', c: 'green', g: 'garden dawn', st: 1.22, mv: { fg: [900, 300, .34, .06], ry: [276, 1118, .6, 800], sw: [1500, 2100, 8, 0], ex: [0, 1, 0, 0] } },
  { id: 'waves', name: 'موج وصخور', c: 'sea', g: 'sea rain', st: 1.18, mv: { wt: [1350, 2100, 1.7, 0], fg: [1330, 100, .3, 0] }, m: { w: [[0, 1812, 1240, 1815, 1240, 1850, 1040, 1885, 1010, 1950, 1060, 1995, 1230, 2030, 1210, 2080, 960, 2080, 850, 2045, 740, 2055, 330, 2115, 420, 2145, 650, 2160, 690, 2230, 700, 2265, 1180, 2310, 1120, 2370, 800, 2400, 590, 2400, 520, 2355, 330, 2430, 520, 2520, 290, 2576, 0, 2576]] } },
  { id: 'nebula', name: 'سديم', c: 'sky', g: 'night', st: 1.05, mv: { sk: [-200, 2100, 0, 1], fg: [0, 1, 0, .2], ex: [.8, 0, 0, 0] } },
  { id: 'canyon', name: 'أخدود', c: 'land', g: 'desert dawn', st: 1.35, mv: { wt: [1370, 2100, .9, 0], fg: [1210, 90, .2, .2] }, m: { w: [[770, 1905, 830, 1865, 800, 1915, 770, 1960, 740, 2020, 720, 2090, 740, 2200, 800, 2310, 860, 2410, 950, 2500, 1060, 2576, 920, 2576, 840, 2480, 750, 2350, 715, 2280, 685, 2190, 665, 2070, 705, 2000]] } },
  { id: 'aurora', name: 'شفق', c: 'sky', g: 'night', st: 1.05, mv: { sk: [-200, 950, 0, 1], au: [880, 1420, 1, 0], ex: [.8, 0, 0, 0] } },
  { id: 'river', name: 'نهر', c: 'sea', g: 'garden', st: 1.22, mv: { wt: [1330, 2100, 1.2, 0], sw: [860, 1420, 9, 1] }, m: { w: [[440, 1800, 840, 1772, 700, 1802, 690, 1830, 900, 1885, 1060, 1935, 1449, 1995, 1449, 2576, 570, 2576, 480, 2400, 420, 2250, 310, 2190, 420, 2090, 430, 2010, 310, 1965, 250, 1930, 310, 1850]], n: [[280, 2025, 412, 2025, 412, 2098, 280, 2098], [318, 1880, 418, 1880, 418, 1928, 318, 1928], [438, 1880, 514, 1880, 514, 1915, 438, 1915], [748, 1892, 816, 1892, 816, 1925, 748, 1925], [1128, 1962, 1224, 1962, 1224, 2008, 1128, 2008], [890, 2220, 1025, 2220, 1025, 2294, 890, 2294], [412, 2250, 592, 2250, 592, 2340, 412, 2340], [484, 2412, 562, 2412, 562, 2478, 484, 2478]] } },
  { id: 'mistmount', name: 'جبال زرقاء', c: 'land', g: 'dawn clouds', st: 1.2, mv: { fg: [1430, 200, .72, 0] } },
  { id: 'turquoise', name: 'شاطئ هادئ', c: 'sea', g: 'sea dawn', st: 1.6, mv: { wt: [1108, 1960, 1.3, 0] } },
  { id: 'aboveclouds', name: 'فوق السحاب', c: 'sky', g: 'clouds dawn', st: 1.12, mv: { sk: [1350, 2200, 10, 0] } },
  { id: 'olive', name: 'زيتون', c: 'green', g: 'garden dawn', st: 1.4, mv: { sw: [1080, 1640, 12, 1] } },
  { id: 'snowpeak', name: 'جبل وثلج', c: 'land', g: 'dawn', st: 1.3, mv: { fg: [1640, 130, .36, .12], ex: [0, 3, 0, 0] } },
  { id: 'stars', name: 'نجوم وبحيرة', c: 'sky', g: 'night', st: 1.08, mv: { sk: [-200, 1420, 0, 1], wt: [1540, 2100, .8, 0], ex: [1, 0, 0, 0] }, m: { n: [[0, 2160, 285, 2215, 90, 2295, 0, 2295], [1250, 2385, 1449, 2385, 1449, 2576, 1330, 2576], [980, 2435, 1136, 2435, 1136, 2530, 980, 2530], [225, 2505, 385, 2505, 385, 2576, 225, 2576], [150, 2405, 218, 2405, 218, 2464, 150, 2464]] } },
  { id: 'widefall', name: 'شلالات', c: 'sea', g: 'garden', st: 1.4, mv: { wt: [1360, 2000, 1, 0], fg: [1235, 100, .4, 0] }, m: { w: [[390, 1920, 600, 1860, 850, 1838, 880, 1900, 1100, 1950, 940, 1955, 700, 1955, 390, 2010], [520, 2275, 760, 2190, 1100, 2200, 1110, 2250, 1010, 2300, 1110, 2400, 1240, 2430, 1220, 2480, 870, 2380, 610, 2370]], f: [[340, 2045, 468, 2045, 508, 2250, 355, 2262], [517, 2028, 730, 1994, 755, 2170, 545, 2255, 522, 2200], [778, 1984, 868, 1984, 868, 2165, 782, 2165], [958, 1972, 1098, 1980, 1098, 2185, 972, 2170], [1104, 1988, 1154, 1984, 1148, 2175, 1106, 2180]] } },
  { id: 'lavender', name: 'خزامى', c: 'green', g: 'garden dawn', st: 1.38, mv: { sw: [1230, 2200, 13, 0], fg: [0, 1, 0, .08] } },
  { id: 'sunrise', name: 'بحر وشروق', c: 'sea', g: 'sea dawn clouds', st: 1.18, mv: { sk: [-200, 1270, 9, 0], wt: [1288, 2100, 1.4, 0] } },
  { id: 'alplake', name: 'بحيرة وجبال', c: 'sea', g: 'garden clouds', st: 1.3, mv: { wt: [1305, 2100, 1, 0], fg: [1110, 100, .38, 0] }, m: { w: [[0, 1762, 470, 1747, 1449, 1747, 1449, 2576, 560, 2576, 480, 2450, 430, 2330, 230, 2250, 80, 2130, 0, 2085]], n: [[695, 2180, 870, 2180, 870, 2245, 695, 2245], [585, 2390, 716, 2390, 716, 2485, 585, 2485], [838, 2335, 1026, 2335, 1026, 2465, 838, 2465], [60, 2040, 172, 2040, 172, 2105, 60, 2105]] } },
  { id: 'pinkclouds', name: 'سحاب وردي', c: 'sky', g: 'clouds dawn', st: 1.12, mv: { sk: [1080, 2200, 8, 0] } },
  { id: 'foggypine', name: 'غابة وضباب', c: 'green', g: 'garden rain', st: 1.28, mv: { fg: [1080, 300, .5, .1], ex: [0, 1, 0, 0] } },
  { id: 'wheat', name: 'سنابل', c: 'green', g: 'garden dawn', st: 1.4, mv: { sw: [1290, 2200, 15, 0], fg: [0, 1, 0, .08] } },
  { id: 'raindrops', name: 'مطر وبحيرة', c: 'sea', g: 'rain sea', st: 1.4, mv: { sk: [-200, 1060, 10, 0], wt: [1282, 2100, 1, 1], fg: [1150, 110, .36, 0] } },
  { id: 'bamboo', name: 'خيزران', c: 'green', g: 'garden', st: 1.42, mv: { sw: [780, 1800, 14, 1], sk: [-200, 760, 6, 0] } },
  { id: 'wetleaves', name: 'أوراق وندى', c: 'green', g: 'garden rain', st: 1.05, mv: { sw: [1040, 2200, 9, 0], wt: [0, 0, 0, .9] } }];
for (const s of SCENES) s.kind ||= 6;
export const LIKE = Object.fromEntries('dawn night sea rain desert garden clouds'.split(' ').map(k => [k, SCENES.filter(s => s.g.split(' ').includes(k)).map(s => s.id)]));

const VS = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;
const FS = `precision highp float;varying vec2 v;uniform sampler2D A,B;uniform float T,mixB,cy,shade,seed,fl;uniform int K;uniform vec4 za,zb,sk,wt,fg,sw,au,ex,ry;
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
  vec2 p=(q-za.xy)/za.z+za.xy,F=vec2(0.),D=vec2(0.);vec2 M=K==6||K==3?texture2D(B,clamp(p/S,.0005,.9995)).rg:vec2(1.,0.);float y=p.y,x=p.x;vec2 r=vec2(x/150.,y/42.);float s=seed,sl=0.,gu=0.,fw=0.;
  if(K==1){float sun=1.-exp(-(pow((x-540.)/170.,2.)+pow((y-1110.)/120.,2.)));float m=band(y,-200.,1075.,140.)*sun;F=vec2(11.*m,-1.2*m);float w=band(y,1165.,1575.,50.);F.y+=band(y,1190.,1500.,70.)*7.;float k=w*(1.2+3.2*clamp((y-1150.)/330.,0.,1.));D=vec2(fb(r+vec2(T*.42,s))-fb(r-vec2(T*.36,s+9.)),fb(r+vec2(T*.5,s+21.))-fb(r-vec2(T*.31,s+33.)))*k*2.6;}
  if(K==3){F.x=band(y,-200.,730.,150.)*14.;fw=M.r;float fd=smoothstep(.55,1.,fw);F+=vec2(9.,-1.)*fd;D+=(vec2(fb(p/150.+vec2(T*.2,s)),fb(p/150.+vec2(s,T*.24)))-.5)*20.*fd;}
  if(K==4){float t=clamp((y-1120.)/780.,0.,1.);float L=y<1330.?mix(420.,300.,clamp((y-1100.)/230.,0.,1.)):mix(300.,540.,clamp((y-1330.)/230.,0.,1.));float R=y<1330.?mix(660.,900.,clamp((y-1100.)/230.,0.,1.)):mix(880.,1040.,clamp((y-1440.)/160.,0.,1.));
   float w=band(y,1105.,1960.,40.)*clamp((x-L)/40.,0.,1.)*clamp((R-x)/40.,0.,1.);D=vec2(fb(r+vec2(T*.42,s))-fb(r-vec2(T*.36,s+9.)),fb(r+vec2(T*.5,s+21.))-fb(r-vec2(T*.31,s+33.)))*w*(2.+4.6*t)*2.4;
   float g=band(y,-200.,1050.,200.)*clamp(abs(x-560.)/300.-.35,0.,1.);D+=vec2(fb(p/150.+vec2(T*.28,s))-.5,.5*(fb(p/150.-vec2(T*.22,s+5.))-.5))*g*7.;}
  if(K==6){vec2 nz=vec2(fb(r+vec2(T*.42,s))-fb(r-vec2(T*.36,s+9.)),fb(r+vec2(T*.5,s+21.))-fb(r-vec2(T*.31,s+33.)));
   float cl=band(y,sk.x,sk.y,130.)*sk.z;F.x+=cl*1.7;if(sk.z>0.)D+=(vec2(fb(p/190.+vec2(T*.11,s)),fb(p/190.+vec2(s,T*.13)))-.5)*cl*3.;
   float wb=M.r*band(y,wt.x,wt.y,45.)*wt.z,dp=max(y-wt.x,0.);D+=nz*wb*(.8+2.6*clamp(dp/max(wt.y-wt.x,1.),0.,1.))*2.8;
   if(wt.z>0.){sl=sin(15.*log(dp+70.)-T*1.7+3.*n(vec2(x/330.+T*.08,dp/240.+s)))*wb;D.y+=sl*(1.2+dp*.012);}
   if(sw.z>0.){float up=sw.w>.5?clamp((sw.y-y)/(sw.y-sw.x),0.,1.):.45+.75*clamp((y-sw.x)/(sw.y-sw.x),0.,1.);gu=smoothstep(.3,.78,n(vec2(x/520.-T*.42,y/800.+s)))*band(y,sw.x-60.,sw.y,sw.w>.5?90.:150.)*(sw.w>.5?up:1.);
    D.x+=(gu*(1.1+.8*sin(T*2.3+x/85.+y/130.))+.25*sin(T*1.3+x/120.)*band(y,sw.x,sw.y,150.)*up)*sw.z*up;D+=vec2(fb(p/70.+vec2(T*.5,s))-.5,.6*(fb(p/70.-vec2(T*.4,s+5.))-.5))*gu*sw.z*1.1;}
   if(au.z>0.){float ab=band(y,au.x,au.y,150.);D+=vec2(46.*(n(vec2(y/210.-T*.16,s))-.5)+60.*(n(vec2(x/310.+T*.17,s+3.))-.5),58.*(n(vec2(x/150.-T*.33,s+7.))-.5)+26.*sin(x/120.+T*.8))*ab*au.z;}
   float eg=clamp(min(x,1080.-x)/45.,0.,1.);D.x*=eg;F.x*=eg;D.y*=clamp((1920.-y)/45.,0.,1.);}
  if(K==5){float m=band(y,-200.,1050.,130.);F=vec2(m*(x-540.)*.014+m*5.,m*(y-1080.)*.012);D=vec2(fb(p/150.+vec2(T*.3,s))-.5,0.)*band(y,1430.,2100.,120.)*7.;}
  float ph=fract(T/7.),wm=1.-abs(2.*ph-1.);
  if(K==2)c=tx(p+D);else c=mix(tx(p+D-F*(fract(ph+.5)-.5)*7.),tx(p+D-F*(ph-.5)*7.),wm);
  if(K==2){float b=band(y,-100.,1390.,50.);vec3 e=(tx(p+vec2(5.,0.))+tx(p-vec2(5.,0.))+tx(p+vec2(0.,5.))+tx(p-vec2(0.,5.)))*.25;vec3 hi=max(c-e,0.)*b;float k=clamp((n(p/15.+vec2(T*.9,s))-.3)*2.2,0.,1.);c+=hi*(k*2.5-.8);
   float f=smoothstep(.38,.8,fb(vec2(x/420.+T*.035,y/120.+s)))*exp(-pow((y-1330.)/70.,2.))*.10;c=mix(c,vec3(.59,.55,.43),f);}
  if(K==3){float lum=dot(c,vec3(.3,.59,.11));float g=.5+.5*clamp((lum-.42)/.25,0.,1.)*band(y,860.,1960.,60.);
   float f1=smoothstep(.36,.76,fb(vec2(x/330.-T*.24,y/150.+s)))*exp(-pow((y-1210.)/270.,2.))*.95,f2=smoothstep(.36,.76,fb(vec2(x/300.+T*.19,y/120.+s+17.)))*exp(-pow((y-1010.)/140.,2.))*.85,f3=smoothstep(.36,.76,fb(vec2(x/360.-T*.3,y/170.+s+31.)))*exp(-pow((y-1690.)/210.,2.))*.9;
   float a=(1.-(1.-f1)*(1.-f2)*(1.-f3))*g;c=mix(c,vec3(.88,.9,.92),a);float bl=smoothstep(.34,.7,fb(vec2(x/240.-T*.26,y/95.+T*.05+s+41.)));float b2=smoothstep(.4,.72,fb(vec2(x/150.-T*.36,y/70.-T*.06+s+63.)));c=mix(c,c*vec3(.60,.65,.73),fw*(1.-bl)*.85);c+=fw*b2*bl*.07;}
  if(K==6){
   if(M.g>.01){float g1=fract(T/1.5+.13),g2=fract(g1+.5);vec2 d=vec2(0.,120.);c=mix(c,mix(tx(p-d*(g2-.5)+D),tx(p-d*(g1-.5)+D),1.-abs(2.*g1-1.)),M.g);}
   if(wt.z>0.)c*=1.+sl*.09;if(gu>0.)c*=1.+gu*.07;
   if(sk.w>0.){vec3 e=(tx(p+vec2(5.,0.))+tx(p-vec2(5.,0.))+tx(p+vec2(0.,5.))+tx(p-vec2(0.,5.)))*.25;vec3 hi=max(c-e,0.)*band(y,sk.x,sk.y,50.);float k=clamp((n(p/15.+vec2(T*.9,s))-.3)*2.2,0.,1.);c+=hi*(k*2.7-.85)*sk.w;}
   if(fg.z>0.){float f1=smoothstep(.36,.76,fb(vec2(x/330.-T*.23,y/150.+s)))*exp(-pow((y-fg.x)/fg.y,2.)),f2=smoothstep(.36,.76,fb(vec2(x/300.+T*.18,y/120.+s+17.)))*exp(-pow((y-fg.x+fg.y*.5)/(fg.y*.7),2.))*.8;float lm=dot(c,vec3(.3,.59,.11));c=mix(c,mix(vec3(.88,.9,.92),c/max(lm,.02)*.8,.25)*(.45+.55*smoothstep(.1,.6,lm)),(1.-(1.-f1)*(1.-f2))*fg.z);}
   if(fg.w>0.){float q0=fb(vec2(p.x/260.-T*.05+p.y/900.,p.y/420.+s));c*=1.+fg.w*(clamp(q0*1.6-.5,0.,1.)-.45)*band(y,-100.,1500.,250.);}
   if(wt.w>0.){for(int i=0;i<2;i++){float I=float(i);vec2 cs=vec2(I<.5?15.:37.,I<.5?330.:620.);vec2 u=q+vec2(q.y*.07,0.);float col=floor(u.x/cs.x);float yy=u.y-T*(I<.5?1500.:2100.)-h(vec2(col,I+s))*cs.y*7.;float ro=floor(yy/cs.y);float e=h(vec2(col,ro+I*50.));vec2 f=vec2(fract(u.x/cs.x)-.2-.6*e,fract(yy/cs.y));float ln=(I<.5?.13:.15)*(.6+.6*e);float a=smoothstep((I<.5?.07:.045),0.,abs(f.x))*smoothstep(0.,ln*.5,f.y)*smoothstep(ln,ln*.6,f.y)*step(.35,e);c+=vec3(.9,.95,1.)*a*(.10+.16*e)*wt.w;}}
  }
  if(au.z>0.){float ab=band(y,au.x,au.y,110.),w=smoothstep(.03,.2,c.g-max(c.r,c.b*.72))*ab;float ra=n(vec2(x/38.+4.*n(vec2(x/200.,T*.2))+T*.5,s))*.6+n(vec2(x/110.-T*.38,s+11.))*.9;c*=1.+w*(ra*.85-.3)*(1.+.3*sin(T*.7+x/260.));}
  if(ry.z>0.){vec2 o=p-ry.xy;float an=atan(o.x,o.y);float k=n(vec2(an*11.+T*.12,T*.22+s))+.5*n(vec2(an*27.-T*.2,s+4.));c*=1.+ry.z*(k-.72)*smoothstep(.12,.5,dot(c,vec3(.3,.59,.11)))*smoothstep(ry.w>850.?-3000.:-40.,120.,o.y)*smoothstep(30.,200.,length(o))*exp(-length(o)/ry.w);}
  if(ex.x>0.){float P=8.5,tt=T+fract(s*.37)*5.+1.5,id=floor(tt/P),f=(tt-id*P)/.95;if(f<1.){float a1=h(vec2(id,s)),a2=h(vec2(id+7.,s));float dr=a1<.5?1.:-1.;vec2 o=vec2(540.-dr*(120.+300.*a2),90.+130.*h(vec2(id+3.,s))),dn=normalize(vec2(dr,.38+.25*a2));vec2 hd=o+dn*f*620.,g=q-hd;float al=dot(g,dn),pe=abs(dot(g,vec2(-dn.y,dn.x)));float tl=smoothstep(-210.,0.,al)*step(al,2.);c+=vec3(.92,.96,1.)*(tl*tl*exp(-pe*pe/(1.2+3.2*tl))+.9*exp(-dot(g,g)/14.))*sin(3.1416*min(1.,f*1.02))*ex.x;}}
  if(ex.y>0.){for(int i=0;i<18;i++){float j=float(i)+floor(s);float a1=h(vec2(j,1.)),a2=h(vec2(j,2.)),a3=h(vec2(j,3.)),a4=h(vec2(j,4.));
    if(ex.y<1.5){vec2 o=vec2(fract(a1+T*.008*(a4-.5)+.012*sin(T*.5+j))*1080.,520.+fract(a2-T*(.006+.012*a3))*1350.);float R=2.+3.6*a3;c+=vec3(1.,.92,.62)*(.35+.65*sin(T*(.8+a4*1.3)+j*6.))*step(0.,sin(T*(.8+a4*1.3)+j*6.)+.54)*.6*(1.-smoothstep(.18,.5,dot(c,vec3(.3,.59,.11))))*smoothstep(R*1.8,0.,length(q-o));}
    else{float sn=step(2.5,ex.y);float v=mix(.028+.022*a3,.02+.03*a3,sn);vec2 o=vec2(fract(a1+T*.012*(a4+.3))*1160.-40.+34.*sin(T*(.6+a4*.7)+j*4.),fract(a2+T*v)*2000.-40.);vec2 g=q-o;float th=T*(.5+a3)+j*2.;g=mat2(cos(th),-sin(th),sin(th),cos(th))*g;float R=mix(9.+9.*a3,2.2+2.6*a3,sn);g.y*=mix(1.25+.9*abs(sin(T*.9+j)),1.,sn);float in0=smoothstep(R,R*.62,length(g+vec2(0.,(1.-sn)*g.x*g.x*.02)));c=mix(c,mix(mix(vec3(.95,.78,.8),vec3(1.,.95,.93),a4)*(.72+.3*g.y/R),vec3(1.),sn),in0*mix(.8,.75,sn)*(.55+.45*a3)*(1.-.55*exp(-pow((o.y-cy)/230.,4.))));}}}
  float gl=clamp(fb(vec2(p.x/260.-T*.05,p.y/420.+s))*1.6-.5,0.,1.);
  if(K==1)c+=vec3(1.,.93,.74)*gl*exp(-pow((x-540.)/70.,2.))*band(y,1150.,1800.,60.)*.16;
  if(K==4){c+=vec3(1.,.93,.74)*gl*exp(-pow((x-560.-(y-120.)*.12)/(150.+.35*y),2.))*band(y,60.,1000.,200.)*.22;
   for(int i=0;i<16;i++){float j=float(i)+s;vec2 o=vec2(fract(h(vec2(j,1.))+T*.006*(h(vec2(j,4.))-.5))*1080.,fract(h(vec2(j,2.))-T*(.004+.008*h(vec2(j,3.))))*1500.);float R=2.+3.5*h(vec2(j,3.));c+=vec3(1.,.93,.68)*(.5+.5*sin(T*(.5+h(vec2(j,4.)))+j*6.))*.5*smoothstep(R,R*.3,length(p-o));}}
  if(K==5){c+=vec3(1.,.93,.74)*gl*exp(-pow((x-560.)/330.,2.))*band(y,1080.,1360.,60.)*.22;
   for(int i=0;i<2;i++){float I=float(i);vec2 cs=vec2(I<.5?15.:37.,I<.5?330.:620.);vec2 u=q+vec2(q.y*.07,0.);float col=floor(u.x/cs.x);float yy=u.y-T*(I<.5?1500.:2100.)-h(vec2(col,I+s))*cs.y*7.;float ro=floor(yy/cs.y);float e=h(vec2(col,ro+I*50.));vec2 f=vec2(fract(u.x/cs.x)-.2-.6*e,fract(yy/cs.y));float ln=(I<.5?.13:.15)*(.6+.6*e);float a=smoothstep((I<.5?.07:.045),0.,abs(f.x))*smoothstep(0.,ln*.5,f.y)*smoothstep(ln,ln*.6,f.y)*step(.35,e);c+=vec3(.9,.95,1.)*a*(.10+.16*e);}}
 }
 float Y=v.y*1920.;float k=(shade-1.)*.38+.30;float g=max(exp(-pow(abs(Y-cy)/300.,3.))*k,exp(-pow(abs(Y-364.)/170.,3.))*k*.8);if(K==6)g=smoothstep(20.,420.,Y)*(1.-smoothstep(cy+130.,cy+640.,Y))*k;c*=1.-min(g,.62)*(K==6||K==0?0.:.25);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`;

export class Renderer {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = W; this.c.height = H;
    const g = this.g = this.c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }); if (!g) throw new Error('هذا الجهاز لا يدعم الرسوم المطلوبة');
    const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
    const p = this.p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error('link ' + g.getProgramInfoLog(p)); g.useProgram(p);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); g.vertexAttribPointer(g.getAttribLocation(p, 'a'), 2, g.FLOAT, false, 0, 0);
    this.u = {}; for (const n of ['A', 'B', 'T', 'mixB', 'cy', 'shade', 'seed', 'fl', 'K', 'za', 'zb', 'sk', 'wt', 'fg', 'sw', 'au', 'ex', 'ry']) this.u[n] = g.getUniformLocation(p, n);
    this.tx = [0, 1].map(i => { const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, a, b); return { t, src: null }; });
    g.uniform1i(this.u.A, 0); g.uniform1i(this.u.B, 1); g.viewport(0, 0, W, H);
  }
  put(i, src, live) { const s = this.tx[i]; if (s.src === src && !live) return; const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, s.t); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src); s.src = src; }
  draw(o) {
    const g = this.g, u = this.u; this.put(0, o.a, o.live); if (o.b || o.m) this.put(1, o.b || o.m, o.b && o.live);
    g.uniform1f(u.T, o.t); g.uniform1f(u.mixB, o.b ? o.mix : 0); g.uniform1f(u.cy, o.cy); g.uniform1f(u.shade, o.shade); g.uniform1f(u.seed, o.seed || 0); g.uniform1f(u.fl, o.flip ? 1 : 0); g.uniform1i(u.K, o.kind || 0);
    const m = o.mv || {}; for (const k of ['sk', 'wt', 'fg', 'sw', 'au', 'ex', 'ry']) g.uniform4f(u[k], ...(m[k] || [0, 0, 0, 0])); g.uniform4f(u.za, ...(o.za || [540, 960, 1, 0])); g.uniform4f(u.zb, ...(o.zb || [540, 960, 1, 0])); g.drawArrays(g.TRIANGLES, 0, 3); return this.c;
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
export function mask(m = {}) { // red = water that ripples, green = water that falls
  const c = canvas(108, 192), x = c.getContext('2d'), k = 108 / 1449; const fill = (list, col) => { x.fillStyle = col; for (const p of list || []) { x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i] * k, p[i + 1] * k); x.fill(); } };
  fill([[0, 0, 1449, 0, 1449, 2577, 0, 2577]], m.w || m.f ? '#000' : '#f00'); fill(m.w, '#f00'); fill(m.n, '#000'); fill(m.f, '#0f0'); return c;
}
// a soft, feathered shape around a block of text
const VW = 108, VH = 192;
export function veil(l) {
  const c = canvas(VW, VH), x = c.getContext('2d'), d = x.createImageData(VW, VH), cx = (l.x0 + l.x1) / 2, cy = (l.top + l.bottom) / 2, A = (l.x1 - l.x0) / 2 + 210, B = (l.bottom - l.top) / 2 + 190;
  for (let j = 0; j < VH; j++) for (let i = 0; i < VW; i++) { const r = (Math.abs((i * 10 + 5 - cx) / A) ** 2.3 + Math.abs((j * 10 + 5 - cy) / B) ** 2.3) ** (1 / 2.3), u = Math.min(1, Math.max(0, (1 - r) / .72)); d.data[(j * VW + i) * 4 + 3] = 255 * u * u * u * (u * (u * 6 - 15) + 10); }
  x.putImageData(d, 0, 0); return c;
}
let V = null;
export function backing(x, src, parts, dark, low, al) { // the sky falls gently into shade as far as the verse reaches, and the picture blurs behind the text
  if (al > 0) { const g = x.createLinearGradient(0, 0, 0, H), k = v => { const n = Math.round(255 * (1 - dark * al * v)); return `rgb(${n},${n},${n})`; }, end = Math.min(1500, low + 60); for (let i = 0; i <= 8; i++) { const u = i / 8; g.addColorStop(u * .25, k(.55 + .45 * u * u * (3 - 2 * u))); } g.addColorStop(end / H, k(1)); for (let i = 1; i <= 8; i++) { const u = i / 8; g.addColorStop((end + 400 * u) / H, k(1 - u * u * (3 - 2 * u))); } x.globalCompositeOperation = 'multiply'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
  V ||= [canvas(270, 480), canvas(54, 96), canvas(54, 96), canvas(216, 384), canvas(VW, VH)].map(c => { const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; return q; });
  const [a, b, e, q, m] = V; a.globalCompositeOperation = b.globalCompositeOperation = 'copy'; a.drawImage(src, 0, 0, 270, 480); // already shaded
  b.drawImage(a.canvas, 0, 0, 54, 96);
  let k = 0; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1.4, 1.4], [-1.4, 1.4], [1.4, -1.4], [-1.4, -1.4], [2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4]]) { e.globalAlpha = 1 / ++k; e.drawImage(b.canvas, dx, dy); }
  m.globalCompositeOperation = 'copy'; m.globalAlpha = 0; m.fillRect(0, 0, VW, VH); m.globalCompositeOperation = 'lighter'; for (const [v, w] of parts) if (w > 0) { m.globalAlpha = Math.min(1, w); m.drawImage(v, 0, 0); }
  q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.drawImage(e.canvas, 0, 0, 216, 384); q.globalCompositeOperation = 'multiply'; const n = Math.round(255 * .74); q.fillStyle = `rgb(${n},${n},${n})`; q.fillRect(0, 0, 216, 384); q.globalCompositeOperation = 'destination-in'; q.drawImage(m.canvas, 0, 0, 216, 384);
  x.drawImage(q.canvas, 0, 0, W, H);
}
export function fogmap(img) { // where a picture is fog: bright areas, kept clear of the trees, soft at the edge
  const w = 108, h = 192, c = canvas(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), sm = v => { v = Math.min(1, Math.max(0, v)); return v * v * (3 - 2 * v); };
  let a = new Float32Array(w * h); for (let i = 0; i < a.length; i++) { const y = Math.floor(i / w) * 10; a[i] = sm(((d.data[i * 4] * .3 + d.data[i * 4 + 1] * .59 + d.data[i * 4 + 2] * .11) / 255 - .42) / .2) * sm((y - 850) / 90); }
  const pass = (n, f) => { for (let k = 0; k < n; k++) { const b = new Float32Array(a.length); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const L = []; for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) L.push(a[Math.min(h - 1, Math.max(0, j + v)) * w + Math.min(w - 1, Math.max(0, i + u))]); b[j * w + i] = f(L); } a = b; } };
  pass(2, L => Math.min(...L)); pass(7, L => L.reduce((p, q) => p + q, 0) / 5); for (let i = 0; i < a.length; i++) { d.data[i * 4] = 255 * Math.min(1, a[i] * 1.25); d.data[i * 4 + 1] = d.data[i * 4 + 2] = 0; d.data[i * 4 + 3] = 255; } x.putImageData(d, 0, 0); return c;
}
export async function readyScene(s) { const i = await loadImg(new URL(`photos/${s.id}.jpg`, root).href); return fit(i, i.naturalWidth, i.naturalHeight); }
