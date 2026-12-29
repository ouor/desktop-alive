'use strict';
const canvas=document.querySelector('canvas');
const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
function shader(type,source){
 const s=gl.createShader(type);
 gl.shaderSource(s,source);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
 return s;
}
let program;
const vertexSource=`
attribute vec2 p;
varying vec2 uv;
void main(){uv=vec2(.5+.5*p.x,.5-.5*p.y);gl_Position=vec4(p,0.,1.);}`;
const fragmentSource=`
precision highp float;
varying vec2 uv;
uniform sampler2D train,city,grain,strap;
uniform vec2 crop,board;
uniform float pan;
uniform vec4 weather;
uniform vec3 impulse;
uniform float season;
uniform float passExit,tunnelExit,t,tunnel,passing,nod,phone;
float hash(vec2 p){return fract(sin(dot(p,vec2(43.37,75.63)))*17843.27);}
float flakes(vec2 p,float size,float rate,float rain){
 vec2 z=p/size+vec2(rate*t*.76,-rate*t);
 if(rain>.5)z.y*=.26;
 vec2 cell=floor(z);
 vec2 center=.15+.7*vec2(hash(cell),hash(cell+3.));
 vec2 d=fract(z)-center;
 if(rain>.5)d.x+=2.9*d.y;
 else d.x+=.085*sin(2.*t+center.y*32.);
 return 1.-smoothstep(.006,.042,length(d));
}
vec3 carriage(vec2 p){
 float x=mod(p.x+2200.*t,860.);
 float door=1.-smoothstep(100.,121.,abs(x-430.));
 float y=p.y;
 float glass=(1.-smoothstep(137.,159.,abs(y-248.)))*smoothstep(20.,52.,min(x,860.-x));
 glass*=smoothstep(10.,39.,abs(x-430.))*smoothstep(7.,24.,abs(abs(x-430.)-112.));
 vec3 wall=mix(vec3(.54,.59,.65),vec3(.33,.39,.47),door);
 wall*=.78+.19*sin(y*.009);
 wall=mix(wall,vec3(.13,.29,.39),1.-smoothstep(17.,24.,abs(y-445.)));
 vec3 interior=mix(vec3(.99,.83,.58),vec3(.31,.33,.41),smoothstep(120.,385.,y));
 interior+=.31*(1.-smoothstep(6.,17.,abs(y-150.)));
 for(int i=0;i<4;i++){
   float n=float(i);
   float dx=x-(97.+n*213.+24.*sin(n*5.));
   float y0=281.+25.*sin(n*4.);
   float head=length(vec2(dx*.95,(y-y0)*.83))-32.;
   float coat=length(vec2(dx*.78,(y-y0-108.)*.54))-47.;
   interior*=.47+.53*smoothstep(-9.,13.,min(head,coat));
 }
 interior+=.09*(1.-smoothstep(2.,8.,abs(mod(x,190.)-95.)));
 return mix(wall,interior,glass);
}
uniform float blend,travel,oldScene,newScene,movement,paper;
float sat(float x){return clamp(x,0.,1.);}
float noise(vec2 p,float n){return texture2D(grain,p*n).r-.5;}
float bell(vec2 p){return exp(-dot(p,p));}
// Signed distance along the track. The portal and gallery slide right to left.
vec3 tunnelView(vec3 outside,vec2 p,float night){
 float side=tunnelExit<.5?p.x-1184.:200.-p.x;
 float x=side+2574.*tunnel-1130.;
 if(x< -1120.)return outside;
 float y=p.y;
 float wallX=p.x+1225.71*t;
 float lightX=mod(wallX,1790.)-895.;
 float seam=abs(mod(wallX,510.)-255.);
 float cable=abs(mod(y-320.,23.)-11.5);
 vec3 wall=vec3(.054,.068,.116)+vec3(.044,.049,.072)*bell(vec2(0.,(y-214.)/130.));
 wall*=.83+.17*smoothstep(4.,13.,seam);
 wall*=1.-.41*(1.-smoothstep(2.,6.,cable))*smoothstep(295.,310.,y)*(1.-smoothstep(373.,385.,y));
 wall+=vec3(.028,.038,.046)*(1.-smoothstep(3.,8.,abs(y-289.)));
 vec2 bulb=vec2(lightX,y-167.);
 wall+=vec3(.52,.32,.15)*bell(bulb/vec2(232.,123.));
 wall+=vec3(.67,.51,.26)*bell(bulb/vec2(178.,28.));
 wall+=vec3(.56,.52,.46)*(1.-smoothstep(6.,14.,abs(bulb.y)))*(1.-smoothstep(62.,103.,abs(lightX)));
 // Warm light leaking through the mouth of the tunnel.
 wall+=vec3(.36,.26,.16)*(1.-night*.73)*(1.-smoothstep(-100.,440.,x));
 if(x>12.)return wall;
 float bay=mod(x+1110.,510.)-255.;
 float ring=length(vec2(bay,min(0.,y-245.)))-199.;
 float aperture=max(ring,y-449.);
 float jamb=abs(x+64.);
 float frame=max(1.-smoothstep(-5.,5.,aperture),0.);
 vec3 stone=mix(vec3(.49,.44,.43),vec3(.22,.24,.32),night);
 stone*=.77+.15*smoothstep(5.,150.,y)+.09*cos(.015*bay);
 stone*=1.-.4*smoothstep(-920.,10.,x);
 stone*=.9+.1*smoothstep(1.,5.,abs(mod(y,86.)-43.));
 stone+=vec3(.16,.13,.09)*(1.-smoothstep(1.,6.,abs(aperture-16.)));
 stone*=.6+.4*smoothstep(1.,10.,abs(aperture));
 stone*=.78+.22*smoothstep(0.,22.,abs(y-444.));
 float lip=1.-smoothstep(7.,22.,abs(x+15.));
 stone+=vec3(.23,.19,.13)*lip;
 float marker=(1.-smoothstep(19.,24.,jamb))*smoothstep(183.,192.,y)*(1.-smoothstep(365.,375.,y));
 float stripe=smoothstep(-.24,.24,sin((y+x*.68)*.15));
 stone=mix(stone,mix(vec3(.14,.125,.13),vec3(.95,.63,.19),stripe),marker);
 vec3 gallery=mix(stone,outside,frame*(1.-smoothstep(-130.,-110.,x)));
 gallery=mix(outside,gallery,smoothstep(-1115.,-1095.,x));
 return mix(gallery,wall,smoothstep(-6.,10.,x));
}
vec3 lightMix(float s){
 return vec3(1.-step(.5,s),1.-step(.5,abs(s-1.)),step(1.5,s));
}
vec3 grade(vec3 c,float s,vec2 p,float wash){
 float night=1.-step(.5,abs(s-1.)), day=step(1.5,s);
 float face=bell((p-vec2(862.,365.))/vec2(162.,164.));

 float ray=p.x+.86*p.y+movement*8.*sin(t*1.0472);
 float light=smoothstep(1480.,1500.,ray)*(1.-smoothstep(1820.,1860.,ray));
 light*=1.-.87*smoothstep(660.,784.,p.y)*(1.-smoothstep(110.,215.,abs(p.x-906.)));
 float seat=smoothstep(520.,555.,p.y)*(1.-smoothstep(600.,728.,p.x)+smoothstep(1090.,1310.,p.x));
 float rim=texture2D(train,(p+vec2(6.,-3.))/vec2(1672.,941.)).a;
 float glint=(1.-rim)*smoothstep(750.,1030.,p.x);
 float rod=exp(-pow(abs(abs(p.x-839.)-813.)*.19,2.));

 float left=bell((p-vec2(235.,380.))/vec2(410.,450.));
 vec3 dusk=c*vec3(1.04,.87,.85)+vec3(.025,.003,.05);
 dusk+=vec3(.35,.20,.065)*light*(.22+c.g)+vec3(.07,.02,.01)*left;
 dusk+=vec3(1.,.62,.24)*(.35*glint+.18*rod+.12*bell((p-vec2(1230.,510.))/vec2(380.,65.)));
 dusk*=1.-.24*seat*(1.-light);
 vec3 blue=c*vec3(.45,.59,.87)+vec3(.006,.035,.11);
 blue=mix(blue,vec3(.075,.129,.22)+.42*blue,seat);
 blue+=vec3(.41,.68,1.)*(.27*glint+.15*rod+.12*bell((p-vec2(500.,510.))/vec2(590.,51.)));
 blue+=face*c*vec3(.39,.28,.17)+light*vec3(.009,.018,.03);
 vec3 morning=c*vec3(.98,1.03,1.09)+vec3(.01,.019,.023);
 morning+=vec3(.14,.135,.104)*(glint+rod+.74*smoothstep(945.,977.,p.x-.44*p.y));
 vec3 result=mix(mix(dusk,blue,night),morning,day);
 return mix((result-.46)*1.22+.43,result*.94+.072,wash);
}
// Fade the last 9% over the start of the panorama before wrapping.
vec3 strip(float s,vec2 q){
 vec2 st=vec2(q.x,(s+.012+.976*clamp(q.y,0.,1.))/3.);
 vec3 rgb=texture2D(city,st).rgb;
 if(s<.5){
   // Remove the baked sun and its bright reflection from the moving layer.
   float r=length((q-vec2(.863,.705))*vec2(5.36,1.));
   float disk=1.-smoothstep(.068,.112,r);
   float beam=(1.-smoothstep(.012,.058,abs(q.x-.863)))*smoothstep(.73,.84,q.y);
   rgb=mix(rgb,texture2D(city,st+vec2(.084,0.)).rgb,max(disk,beam));
 }
 return rgb;
}
vec3 view(float s,vec2 q){
 vec2 moving=vec2(mod(q.x+travel,.91),q.y);
 vec3 sky=strip(s,moving);
 if(moving.x<.09) sky=mix(strip(s,moving+vec2(.91,0.)),sky,smoothstep(0.,.09,moving.x));
 if(s==1. && q.y<.33){
   vec2 dist=(q-vec2(.148,.185))*vec2(1412.,482.);
   q.x-=.46*dist.x/1412.*(1.-smoothstep(32.,95.,length(dist)));
   sky=mix(strip(s,q),sky,smoothstep(.24,.33,q.y));
 }
 return sky;
}
void main(){
 vec2 u=(uv-.5)*crop+.5+vec2(pan,(crop.y-1.)*.5);
 vec2 p=u*vec2(1672.,941.);
 float a=t*1.04719755;
 float rock=sin(a)+.32*sin(2.5*a+.7);
 float breath=sin(1.5*a+.6);
 // Pin the hands, window frame and seat while the head pivots around the neck.
 vec2 d=p-vec2(891.,470.);
 float head=(1.-smoothstep(122.,238.,length((p-vec2(862.,332.))*vec2(1.,.83))))*(1.-smoothstep(425.,514.,p.y));
 float body=bell((p-vec2(901.,511.))/vec2(123.,135.));
 float tips=bell((p-vec2(695.,682.))/vec2(54.,107.))+.7*bell((p-vec2(1100.,614.))/vec2(54.,69.));
 vec2 offset=head*(vec2(-d.y,d.x)*(.017*rock)+vec2(1.8*rock,2.1*breath));
 offset+=head*(vec2(-d.y,d.x)*.065+vec2(1.,-14.))*nod;
 offset+=body*vec2(2.,-4.)*nod;
 offset+=body*vec2(1.6*rock-.009*d.x*breath,2.9*breath);
 offset.x+=tips*(3.6*sin(a-.9)+1.5*sin(3.*a));
 float charm=1.-smoothstep(11.,23.,length(p-vec2(1152.,787.)));
 offset.x+=charm*(p.y-755.)*.073*sin(a*3.+.6);
 offset.x+=charm*(p.y-755.)*impulse.z*.18;
 vec2 v=u+movement*offset/vec2(1672.,941.);
 vec4 base=texture2D(train,v);
 // On portrait screens the passenger display hangs from the window instead of the wall.
 vec2 lit=p;
 float hung=0.,shadow=0.;
 if(board.x>0.){
   vec2 s=p-board;
   vec2 e=abs(s-vec2(186.,87.))-vec2(176.,77.);
   hung=1.-smoothstep(9.,10.5,length(max(e,0.)));
   shadow=1.-smoothstep(2.,22.,length(max(abs(s-vec2(186.,94.))-vec2(176.,77.),0.)));
   if(hung>0.){lit=s+vec2(1248.,30.);base=mix(base,vec4(texture2D(train,lit/vec2(1672.,941.)).rgb,1.),hung);}
 }
 vec2 g=u*vec2(1.78,1.);
 float cloud=noise(g,.019)*.58+noise(g,.049)*.29+noise(g,.10)*.13;
 float fine=noise(g,2.1);
 float f=blend;
 float wash=paper;
 vec3 weights=mix(lightMix(oldScene),lightMix(newScene),f);
 vec3 c=mix(grade(base.rgb,oldScene,lit,wash),grade(base.rgb,newScene,lit,wash),f);
 float shade=weather.x;
 vec3 tone=vec3(.69,.78,.9);
 c=mix(c,c*tone,shade*.65);
 float shadeFront=tunnelExit<.5?p.x-1184.:200.-p.x;
 float occlusion=smoothstep(-700.,295.,shadeFront+2574.*tunnel-1130.);
 float dark=max(tunnel*.38+occlusion*.62,passing*.62);
 c=mix(c,c*vec3(.44,.54,.74)+vec3(.024,.028,.061),dark);
 c+=phone*vec3(.26,.46,.53)*bell((p-vec2(1156.,706.))/vec2(70.,24.));
 if(base.a<1.){
   vec2 q=(p-vec2(200.,16.))/vec2(984.,482.);
   float paneX=q.x;
   q.x=.044+.65*q.x;
   float water=smoothstep(.876,.907,q.y);
   q.y+=water*.002*sin(p.y*1.87+3.*a+p.x*.03)*movement;
   vec3 sky=view(oldScene,q);
   if(f>0.) sky=mix(sky,view(newScene,q),f);
   vec2 solar=p-vec2(843.,128.);
   float disc=1.-smoothstep(23.,25.,length(solar));
   sky=mix(sky,vec3(1.,.99,.83),weights.x*disc);
   float glitter=.65+.35*sin(1.3*p.y+.12*p.x+3.*a*movement);
   sky+=weights.x*water*vec3(.54,.36,.17)*glitter*exp(-solar.x*solar.x/3600.);
   float foliage=smoothstep(.48,.64,q.y)*(1.-smoothstep(.72,.81,q.y))*weights.z;
   vec3 seasonal=season<.5?vec3(.81,.81,.93):season<1.5?vec3(.95,.64,.71):season<2.5?vec3(.25,.57,.36):vec3(.92,.48,.21);
   if(season>=0.)sky=mix(sky,seasonal,foliage*.22);
   float lum=dot(sky,vec3(.299,.587,.114));
   vec3 overtone=mix(vec3(.43,.49,.59),vec3(.84,.86,.89),q.y)*(1.-.68*weights.y);
   overtone+=.13*noise(g+vec2(travel,0.),.014);
   sky=mix(sky,mix(vec3(lum)*tone,overtone,.82*(1.-smoothstep(.34,.76,q.y))),shade*.87);
   sky=mix(sky,vec3(.76,.805,.84)*(1.-.62*weights.y),weather.w*(.85-.33*q.y));
   float trainCover=smoothstep(.0,.115,passing-.885*(passExit<.5?1.-paneX:paneX));
   if(trainCover>0.)sky=mix(sky,carriage(p)*(1.-.22*weights.y),trainCover);
   if(tunnel>0.)sky=tunnelView(sky,p,weights.y);
   if(weather.y+weather.z>.004){
     float rain=weather.y;
     // Rain and snow fade independently, so one never borrows the other's shape or speed.
     float fall=0.;
     if(rain>.004)fall+=.22*sqrt(rain)*(flakes(p,42.,16.,1.)+.6*flakes(p,64.,13.,1.));
     if(weather.z>.004)fall+=.53*weather.z*(flakes(p,42.,1.9,0.)+.6*flakes(p,64.,2.2,0.));
     sky+=vec3(.8,.9,1.)*fall*(1.-dark);
     if(rain>.004){
       float wet=smoothstep(.004,.4,rain);
       vec2 z=p/vec2(61.,95.);
       float r=hash(floor(z));
       vec2 delta=fract(z)-vec2(.17+.66*r,.44+.25*sin(t*(.25+r*.5)+r*43.));
       float drop=length(delta);
       sky*=1.-.19*wet*(1.-smoothstep(.03,.055,drop));
       sky+=vec3(.72,.84,1.)*.39*wet*(1.-smoothstep(.005,.023,length(delta-vec2(.014,.018))));
     }
   }
   float pane=abs(mod(p.x+18.,428.)-214.);
   float ceiling=(1.-smoothstep(119.,137.,pane))*(1.-smoothstep(3.,10.,abs(p.y-53.)));
   vec4 reflected=texture2D(train,vec2(1.-v.x+.035,v.y+.034));
   float glass=bell((p-vec2(830.,280.))/vec2(309.,230.));
   sky+=vec3(.72,.87,1.)*(.023+.092*weights.y)*(ceiling+.4*glass);
   sky=mix(sky,reflected.rgb*vec3(.77,.85,1.),glass*reflected.a*(.06+.18*weights.y+.39*tunnel));
   sky+=(1.-dark)*water*.025*sin(p.y*.8+p.x*.12+4.*a)*movement;
   sky=mix(sky,sky*.84+vec3(.135,.121,.13),wash);
   c=mix(sky,c,base.a);
 }
 c*=1.-.34*shadow*(1.-hung);
 float dusk=mix(1.-step(.5,oldScene),1.-step(.5,newScene),f);
 vec2 sun=p-vec2(843.,128.);
 c+=dusk*(1.-dark)*(1.-shade)*vec3(1.,.55,.21)*(.26*bell(sun/vec2(220.,185.))+.12*bell(sun/vec2(430.,38.)));

 // Foreground straps share the carriage acceleration, with a slight phase lag.
 vec2 h=vec2(p.x-(p.x<836.?110.:1064.),p.y);
 if(abs(h.x)<106. && h.y<222.){
   float lag=p.x<836.?0.:.19;
   float angle=movement*(.072*sin(a*1.5-lag)+.022*sin(a*3.5-lag)+.013*sin(a*4.+.5));
   angle+=.21*(p.x<836.?impulse.x:impulse.y);
   h=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*h;
   vec2 st=(h+vec2(87.,12.))/vec2(174.,232.);
   vec4 handle=texture2D(strap,st);
   vec3 tint=weights.x*vec3(1.11,.87,.67)+weights.y*vec3(.54,.68,.96)+weights.z*vec3(1.,1.,1.04);
   c=mix(c,handle.rgb*tint*(1.-.31*dark),handle.a);
 }

 vec2 border=min(uv,1.-uv)*vec2(1.78,1.);
 float edge=min(border.x,border.y)+.024*cloud+.002*fine;
 c=mix(c,vec3(1.,.982,.952),wash*.63*(1.-smoothstep(-.005,.015,edge)));
 gl_FragColor=vec4(c,1.);
}`;
const locations=new Map();
function loc(k){if(!locations.has(k))locations.set(k,gl.getUniformLocation(program,k));return locations.get(k);}
// Everything the GPU holds. Runs again after a driver reset drops the context.
function build(layers){
 program=gl.createProgram();locations.clear();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const attr=gl.getAttribLocation(program,'p');
 gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
 ['train','city','grain','strap'].forEach((name,i)=>texture(name,i,layers[name],name==='grain'));
}
function texture(name,i,img,repeat=false){
 gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.uniform1i(loc(name),i);
}
let camera;
function resize(){
 if(!innerWidth||!innerHeight)return;
 const scale=Math.min(devicePixelRatio,2560/Math.max(innerWidth,innerHeight),1600/Math.min(innerWidth,innerHeight));
 canvas.width=Math.round(innerWidth*scale);canvas.height=Math.round(innerHeight*scale);
 gl.viewport(0,0,canvas.width,canvas.height);
 const ratio=innerWidth/innerHeight*941/1672;
 // Crop, never stretch: wide screens lose the floor, narrow ones the left side.
 const cw=Math.min(1,ratio),ch=Math.min(1,1/ratio);
 // Too narrow for both the passenger and the wall display: follow the passenger.
 const hung=cw<.62,left=hung?Math.min(862/1672+cw/2,1240/1672)-cw:1-cw;
 const at=hung?[left*1672+10,14]:[1248,30];
 gl.uniform2f(loc('crop'),cw,ch);gl.uniform1f(loc('pan'),left-(1-cw)*.5);
 gl.uniform2f(loc('board'),hung?at[0]:-1,at[1]);
 const sx=innerWidth/(1672*cw),sy=innerHeight/(941*ch);
 camera={sx,sy,x:left*1672,y:0};
 const pitch=Math.min(sx,sy);
 const sign=el('board');
 sign.style.setProperty('--pitch',pitch+'px');
 Object.assign(sign.style,{display:'block',width:372*sx+'px',height:174*sy+'px',left:(at[0]-camera.x)*sx+'px',top:(at[1]-camera.y)*sy+'px'});
}
// Range-weighted smoothing preserves ink outlines and removes paper speckle.
function soften(img){
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const x=c.getContext('2d');x.drawImage(img,0,0);
 const pixels=x.getImageData(0,0,c.width,c.height),src=pixels.data.slice(),dst=pixels.data;
 const weight=Float32Array.from({length:766},(_,i)=>Math.exp(-i*i/4300));
 const offsets=[];
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x*x+y*y<=5)offsets.push(4*(x+y*c.width));
 for(let i=8*c.width;i<src.length-8*c.width;i+=4){
  let r=0,g=0,b=0,sum=0;
  for(let k=0;k<offsets.length;k++){
   const j=i+offsets[k],w=weight[Math.abs(src[i]-src[j])+Math.abs(src[i+1]-src[j+1])+Math.abs(src[i+2]-src[j+2])];
   r+=src[j]*w;g+=src[j+1]*w;b+=src[j+2]*w;sum+=w;
  }
  dst[i]=r/sum;dst[i+1]=g/sum;dst[i+2]=b/sum;
 }
 x.putImageData(pixels,0,0);return c;
}
// Reference boundaries in local time, with a 30-minute transition.
function lighting(date,override){
 if(override) return [override-1,override-1,0];
 const minute=date.getHours()*60+date.getMinutes()+date.getSeconds()/60+date.getMilliseconds()/60000;
 for(const [center,from,to] of [[360,1,2],[960,2,0],[1200,0,1]]){
   if(minute<center-15)return [from,from,0];
   if(minute<center+15){
     const x=(minute-center+15)/30;
     return [from,to,x*x*(3-2*x)];
   }
 }
 return [1,1,0];
}
function eventsAt(t){
 function pulse(x,start,up,hold,down){
  const u=Math.max(0,Math.min(1,(x-start)/up,(start+up+hold+down-x)/down));
  return u*u*(3-2*u);
 }
 const moving=opt.events&&opt.trainspeed>0;
 return {passExit:Number(t%90>=39),tunnelExit:Number(t%180>=109),tunnel:moving?Math.max(0,Math.min(1,(t%180-105)/2.1,(114.2-t%180)/2.1)):0,
 passing:moving?pulse(t%90,38,.56,1.45,.56):0,
 nod:opt.doze?pulse(t%48,19,1.84,.42,.64):0,
 phone:opt.phone?pulse(t%144,66,.15,.3,.86)+.62*pulse(t%144,67.4,.12,.2,.6):0};
}
async function start(){
 const [train,city,fittings]=await Promise.all([trainURL,cityURL,fittingURL].map(async src=>{const i=new Image();i.src=src;await i.decode();return i;}));
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
 layer.width=1672;layer.height=941;const art=soften(train);ctx.drawImage(art,0,0);
 // Translate the original jamb, retaining the seal, bevel and sill.
 ctx.drawImage(art,1417,0,121,537,1124,0,121,537);
 ctx.drawImage(art,1200,0,217,17,907,0,217,17);
 ctx.save();
 ctx.clip(new Path2D('M1040 495 H1124 V537 H1074 Q1049 516 1040 495Z'));
 ctx.drawImage(art,1280,495,84,42,1040,495,84,42);ctx.restore();
 // Continue the painted carriage wall behind the inset passenger display.
 const tile=document.createElement('canvas');tile.width=120;tile.height=240;
 const coat=tile.getContext('2d');
 for(const h of [1,-1])for(const w of [1,-1]){
  coat.setTransform(w,0,0,h,w<0?120:0,h<0?240:0);
  coat.drawImage(art,1540,350,60,120,0,0,60,120);
 }
 ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(1245,0,395,537);
 const paint=ctx.createLinearGradient(0,0,0,537);
 paint.addColorStop(0,'#583f4135');paint.addColorStop(.35,'#ffe1be32');paint.addColorStop(.92,'#745a5614');paint.addColorStop(1,'#f9d5ad55');
 ctx.fillStyle=paint;ctx.fillRect(1245,0,395,537);
 for(const [y,height] of [[3,232],[259,195]]){
  for(const [d,stroke] of [[0,'#775f6180'],[2,'#fff1cfaa'],[6,'#8668636b']]){
   ctx.strokeStyle=stroke;ctx.lineWidth=1.7;ctx.beginPath();
   ctx.roundRect(1238+d,y+d,392-2*d,height-2*d,9);ctx.stroke();
  }
 }
 // The nearby support is in front of the wall.
 ctx.drawImage(art,1600,478,46,40,1600,478,46,40);
 ctx.drawImage(art,1634,0,38,19,1634,0,38,19);
 ctx.save();
 ctx.imageSmoothingQuality='high';
 ctx.shadowOffsetY=5;ctx.shadowBlur=6;ctx.shadowColor='rgba(55,38,48,.47)';
 ctx.drawImage(fittings,507,140,1367,587,1248,30,372,174);
 ctx.restore();
 ctx.fillStyle='#000';ctx.globalCompositeOperation='destination-out';
 ctx.fill(new Path2D('M262 17 H1125 Q1184 18 1184 78 V434 Q1184 495 1123 495 H1036 Q1025 444 1005 433 L986 408 L981 401 Q998 407 993 381 Q989 373 972 382 Q994 357 951 310 Q925 248 890 224 Q863 181 846 211 Q809 208 777 241 Q732 240 749 281 Q721 360 747 386 L751 386 Q752 409 770 421 L770 430 L753 436 L759 456 L767 455 L748 495 H262 Q202 495 202 435 V78 Q202 17 262 17 Z M748 317 Q729 367 748 383 Z'));
 const strap=document.createElement('canvas'),pen=strap.getContext('2d');
 strap.width=348;strap.height=464;pen.scale(2,2);
 pen.imageSmoothingQuality='high';
 pen.drawImage(fittings,34,46,425,710,26,-12,122,204);
 const data=new ImageData(1024,1024);
 let seed=847;
 for(let i=0;i<data.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data.data[i]=seed>>>24;data.data[i+3]=255;}
 const layers={train:layer,city:soften(city),grain:data,strap};
 build(layers);resize();window.onresize=resize;
 // Without preventDefault the browser never sends the restored event.
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 canvas.addEventListener('webglcontextrestored',()=>{build(layers);resize()});
 let last=performance.now(),elapsed=0,travel=0;
 const climate=[0,0,0,0];
 const taps=[9,9,9]; // Seconds since each strap or charm was clicked.
 canvas.onpointerdown=e=>{
  if(!opt.interactive)return;
  const x=e.clientX/camera.sx+camera.x,y=e.clientY/camera.sy+camera.y;
  [[110,121,83],[1064,121,83],[1152,787,39]].forEach(([a,b,r],i)=>{
   if(Math.hypot(x-a,y-b)<r)taps[i]=0;
  });
 };
 function draw(now){
   if(gl.isContextLost())return;
   const dt=Math.max(0,Math.min(.1,(now-last)/1000));last=now;
   elapsed=(elapsed+dt)%3600;
   travel=(travel+dt*.016*Math.max(0,opt.trainspeed)/100)%.91;
   const date=new Date();
   const [from,to,blend]=lighting(date,opt.scene);
   gl.uniform3fv(loc('impulse'),taps.map((age,i)=>{
    taps[i]=age+dt;
    return age<5?Math.sin(age*(i===2?13:8))*Math.exp(-1.55*age):0;
   }));
   gl.uniform1f(loc('season'),opt.seasons?Math.floor(((date.getMonth()+1)%12)/3):-1);
   const target=weatherFx();
   for(let i=0;i<4;i++)climate[i]+=(target[i]-climate[i])*(1-Math.exp(-dt*.9));
   gl.uniform4fv(loc('weather'),climate);
   const uniforms={blend,travel,t:elapsed,oldScene:from,newScene:to,movement:opt.motion/100,paper:opt.paper/100,...eventsAt(elapsed)};
   for(const k in uniforms)gl.uniform1f(loc(k),uniforms[k]);
   gl.drawArrays(gl.TRIANGLES,0,3);
   if(!canvas.dataset.ready)canvas.dataset.ready='true';
 }
 let tick=last,due=0;
 function loop(now){
  requestAnimationFrame(loop);
  const interval=1000/fpsLimit;
  due+=Math.max(0,now-tick);tick=now;
  // Allow 1 ms of jitter so a limit equal to the refresh rate keeps every frame.
  if(due<interval-1)return;
  due=due<interval?0:due%interval;
  draw(now);
 }
 draw(last);requestAnimationFrame(loop);
}
start();
