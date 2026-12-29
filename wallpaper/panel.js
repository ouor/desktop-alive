'use strict';
const el=id=>document.getElementById(id);
const opt={trainspeed:100,motion:100,paper:60,clockmode:2,scene:0,showdate:1,weather:1,province:'seoul',coords:districtDefaults.seoul,music:1,stats:1,controls:0,sensorport:8085,events:1,doze:1,phone:1,seasons:1,interactive:1};
const districts={...districtDefaults};
let paused=false;
// Wallpaper Engine only reports the user's FPS setting; scene.js has to apply it.
let fpsLimit=60;
let wx=null,reading=null,battery=null,track={},playing=false,timeline=null,requestId=0,weatherTimer;
const conditions={0:'맑음',1:'대체로 맑음',2:'구름 조금',3:'흐림',45:'안개',48:'안개'};
function describe(code){
 return conditions[code]|| (code>=95?'뇌우':code>=85||code>=71&&code<=77?'눈':code>=80?'소나기':code>=51?'비':'');
}
function weatherFx(){
 if(!wx||!opt.weather)return [0,0,0,0];
 const code=wx.weather_code,kind=describe(code);
 return [Math.max(wx.cloud_cover/100,code>3?.85:0),['비','소나기','뇌우'].includes(kind)?(code===51?.45:1):0,kind==='눈'?1:0,kind==='안개'?1:0];
}
async function updateWeather(){
 const id=++requestId;
 clearTimeout(weatherTimer);
 const parts=opt.coords.split(',').map(x=>x.trim());
 if(!opt.weather||parts.length!==2||parts.some(x=>!x||!Number.isFinite(+x))||Math.abs(parts[0])>90||Math.abs(parts[1])>180)return;
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
 let delay=900000;
 try{
  const url='https://api.open-meteo.com/v1/forecast?latitude='+Number(parts[0])+'&longitude='+Number(parts[1])+'&current=temperature_2m,weather_code,cloud_cover';
  const result=await fetch(url,{signal:controller.signal,credentials:'omit'});
  if(!result.ok)throw Error('weather');
  const {current}=await result.json();
  if(![current.temperature_2m,current.weather_code,current.cloud_cover].every(Number.isFinite))throw Error('weather data');
  if(id===requestId)wx={...current,received:Date.now()};
 }catch(e){delay=300000;if(id===requestId&&wx&&Date.now()-wx.received>3600000)wx=null}
 finally{clearTimeout(timer);if(id===requestId)weatherTimer=setTimeout(updateWeather,delay)}
}
window.wallpaperPropertyListener={applyGeneralProperties(props){
 if(props.fps>0)fpsLimit=props.fps;
},applyUserProperties(props){
 const connection=[opt.sensorport,opt.stats,opt.controls,opt.music].join();
 const old=opt.coords+'|'+opt.weather;
 for(const key of Object.keys(districts)){
  const selection=props['district'+key];
  if(selection)districts[key]=String(selection.value);
 }
 if(Object.hasOwn(districts,props.province?.value))opt.province=props.province.value;
 opt.coords=districts[opt.province];
 for(const k in opt)if(props[k]&&typeof opt[k]==='number')opt[k]=Number(props[k].value);
 if(connection!==[opt.sensorport,opt.stats,opt.controls,opt.music].join()){
  pollVersion++;clearTimeout(pollTimer);reading=null;mediaToken=null;pollTimer=setTimeout(poll,400);
 }
 if(old!==opt.coords+'|'+opt.weather){wx=null;requestId++;clearTimeout(weatherTimer);weatherTimer=setTimeout(updateWeather,800)}
 panel();
}};
function register(){
 window.wallpaperRegisterMediaPropertiesListener?.(e=>{track=e;timeline=null;panel()});
 window.wallpaperRegisterMediaPlaybackListener?.(e=>{
  const now=performance.now();
  if(timeline){if(playing)timeline.position+=(now-timeline.at)/1000;timeline.at=now}
  playing=e.state===1;paused=e.state===2;
  if(!playing&&!paused)timeline=null;
  panel();
 });
 window.wallpaperRegisterMediaTimelineListener?.(e=>{timeline={position:e.position,duration:e.duration,at:performance.now()};panel()});
 window.wallpaperRegisterMediaStatusListener?.(e=>{if(!e.enabled){track={};playing=paused=false;timeline=null;panel()}});
}
window.addEventListener('load',()=>{
 register();panel();setInterval(panel,1000);

 clearTimeout(weatherTimer);weatherTimer=setTimeout(updateWeather,500);
 clearTimeout(pollTimer);pollTimer=setTimeout(poll,800);
});
