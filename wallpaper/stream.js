'use strict';
// The channel poster under the display. It lights up while the channel is live.
// CHZZK refuses requests from other pages, so a small relay (space/streamer-status) asks for us.
const channel={
 name:'야시로',
 id:'d6e680f5b17eba0b078f978dd722c0f3',
 relay:'https://streamer-status.ouor.workers.dev/v1/chzzk/'
};
let stream=null,streamTimer,streamRequest=0,posterStale=true;
let notice=null; // {text,age}: shown once on the display when a stream starts.
async function updateStream(){
 clearTimeout(streamTimer);
 const id=++streamRequest;
 if(!opt.stream)return;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 let delay=120000;
 try{
  const result=await fetch(channel.relay+channel.id,{signal:controller.signal,credentials:'omit'});
  if(!result.ok)throw Error('stream');
  const now=await result.json();
  if(typeof now.live!=='boolean')throw Error('stream data');
  if(id===streamRequest)showStream(now);
 }catch{
  delay=300000;
  // After a quarter of an hour without news, stop claiming that the channel is live.
  if(id===streamRequest&&stream&&Date.now()-stream.received>900000){stream=null;posterStale=true}
 }finally{clearTimeout(timer);if(id===streamRequest)streamTimer=setTimeout(updateStream,delay)}
}
function showStream(now){
 const text=v=>typeof v==='string'?v.replace(/\s+/g,' ').trim():'';
 const next={live:now.live,title:text(now.title),category:text(now.category),checked:Date.parse(now.checkedAt),received:Date.now()},before=stream;
 // Each relay location keeps its own copy for a few minutes, so an answer can be older than the last one.
 if(before&&next.checked<before.checked)return;
 stream=next;
 if(!before||['live','title','category'].some(k=>before[k]!==next[k]))posterStale=true;
 if(before&&!before.live&&next.live){notice={text:'방송 시작'+(next.title?' · '+next.title:''),age:0};panel()}
}
function restartStream(){
 clearTimeout(streamTimer);streamRequest++;stream=notice=null;posterStale=true;
 if(opt.stream)streamTimer=setTimeout(updateStream,800);
}
// Runs every frame. Returns the glow of the phone in the bag.
function ageStream(dt){
 if(!notice)return 0;
 notice.age+=dt;
 // The notice leaves after one pass of its text.
 if(notice.age>Math.max(12,2+roll.travel/1.6)){notice=null;panel();return 0}
 return notice.age<4.5?Math.max(0,Math.sin(notice.age*Math.PI/.75))*.9:0;
}
const poster={x:1245,y:266,w:379,h:182};
function wrap(g,text,width,limit){
 const lines=[''];
 for(const word of text.split(' ')){
  const joined=lines.at(-1)?lines.at(-1)+' '+word:word;
  if(g.measureText(joined).width<=width){lines[lines.length-1]=joined;continue}
  if(lines.at(-1))lines.push('');
  for(const c of word){
   if(g.measureText(lines.at(-1)+c).width>width)lines.push('');
   lines[lines.length-1]+=c;
  }
 }
 if(lines.length>limit){
  lines.length=limit;
  while(lines[limit-1]&&g.measureText(lines[limit-1]+'…').width>width)lines[limit-1]=[...lines[limit-1]].slice(0,-1).join('').trimEnd();
  lines[limit-1]+='…';
 }
 return lines;
}
const sheet=document.createElement('canvas');
// Drawn in scene units, then lit by the shader like everything else in the carriage.
function drawPoster(scale){
 sheet.width=Math.round(poster.w*scale);sheet.height=Math.round(poster.h*scale);
 const g=sheet.getContext('2d'),live=Boolean(stream?.live);
 g.scale(sheet.width/poster.w,sheet.height/poster.h);
 const ink=live?'#43323b':'#5f4a50',soft=live?'#8d6b70':'#806669';
 g.beginPath();g.roundRect(0,0,poster.w,poster.h,8);g.clip();
 g.fillStyle=live?'#fff5e4':'#dcc3b4';g.fillRect(0,0,poster.w,poster.h);
 // A paw print, like the charm on the bag.
 g.fillStyle=live?'#fbe5d2':'#d0b4a6';
 for(const [x,y,a,b,turn] of [[290,104,43,33,0],[234,60,14,20,-.45],[270,38,15,22,-.13],[312,38,15,22,.13],[347,60,14,20,.45]]){
  g.beginPath();g.ellipse(x,y,a,b,turn,0,7);g.fill();
 }
 g.textBaseline='top';
 const write=(text,x,y,size,color)=>{g.font=size+'px Neo, sans-serif';g.fillStyle=color;g.fillText(text,x,y)};
 if(live){
  g.fillStyle='#e2483d';g.beginPath();g.roundRect(22,20,54,26,5);g.fill();
  write('LIVE',33,25,16,'#fff8ec');
  write(channel.name,88,25,16,ink);
  g.font='20px Neo, sans-serif';
  wrap(g,stream.title||channel.name,335,3).forEach((line,i)=>write(line,22,58+i*26,20,ink));
  g.font='16px Neo, sans-serif';
  if(stream.category)write(wrap(g,stream.category,335,1)[0],22,145,16,soft);
 }else{
  write(channel.name,22,58,48,ink);
  write('CHZZK',24,145,16,soft);
 }
 return sheet;
}
window.addEventListener('load',()=>{
 restartStream();
 document.fonts.load('20px Neo').then(()=>{posterStale=true});
});
