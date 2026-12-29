'use strict';
// Every symbol shares the same 16 × 16 pixel grid as the typeface.
const pictograms={
 cpu:'M3 3H13V13H3ZM5 5V11H11V5ZM6 6H10V10H6ZM5 0H7V3H5ZM9 0H11V3H9ZM5 13H7V16H5ZM9 13H11V16H9ZM0 5H3V7H0ZM0 9H3V11H0ZM13 5H16V7H13ZM13 9H16V11H13Z',
 gpu:'M0 2H1V3H16V13H11V15H4V13H1V15H0ZM2 6V10H3V11H6V10H7V6H6V5H3V6ZM9 6V10H10V11H13V10H14V6H13V5H10V6ZM4 7H5V9H4ZM11 7H12V9H11Z',
 ram:'M0 3H16V12H0ZM2 5V10H5V5ZM7 5V10H9V5ZM11 5V10H14V5ZM1 12H3V14H1ZM4 12H6V14H4ZM7 12H9V14H7ZM10 12H12V14H10ZM13 12H15V14H13Z',
 note:'M5 3H9V2H15V12H14V13H10V12H9V10H10V9H13V5H10V6H7V14H6V15H2V14H1V12H2V11H5Z',
 play:'M3 2H5V3H7V4H9V5H11V6H13V7H15V9H13V10H11V11H9V12H7V13H5V14H3Z',
 pause:'M3 2H7V14H3ZM10 2H14V14H10Z',
 next:'M1 2H2V3H4V4H6V5H8V6H10V7H11V9H10V10H8V11H6V12H4V13H2V14H1ZM12 2H15V14H12Z',
 sun:'M7 0H9V3H7ZM7 13H9V16H7ZM0 7H3V9H0ZM13 7H16V9H13ZM2 2H4V4H2ZM12 2H14V4H12ZM2 12H4V14H2ZM12 12H14V14H12ZM6 4H10V5H11V6H12V10H11V11H10V12H6V11H5V10H4V6H5V5H6Z',
 moon:'M6 1H9V3H7V7H8V9H10V10H15V12H13V14H11V15H5V14H3V12H2V10H1V6H2V4H4V2H6Z',
 cloud:'M1 11V6H3V5H5V3H7V2H11V3H13V6H15V7H16V11ZM3 9H14V8H12V7H11V5H10V4H7V5H6V7H4V8H3Z',
 fog:'M1 3H11V5H1ZM5 7H16V9H5ZM0 11H13V13H0Z',
 snow:'M7 0H9V6H11V4H13V2H15V5H13V7H11V9H13V11H15V14H13V12H11V10H9V16H7V10H5V12H3V14H1V11H3V9H5V7H3V5H1V2H3V4H5V6H7Z'
};
pictograms.rain=pictograms.cloud+'M3 12H5V15H3ZM7 12H9V16H7ZM11 12H13V15H11Z';
function icon(id,key){
 const i=el(id);if(i.dataset.key===key)return;
 i.dataset.key=key;i.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="'+pictograms[key]+'"/></svg>';
}
// A title wider than its slot rests at the start, then scrolls one font pixel at a time.
const roll={clock:0,travel:0,x:0};
function showTitle(text){
 const song=el('song');
 if(song.textContent!==text){song.textContent=text;roll.clock=0}
 const em=parseFloat(getComputedStyle(song).fontSize),width=song.getBoundingClientRect().width;
 const travel=width>el('title').clientWidth+1?width/em+2:0;
 el('again').textContent=travel?text:'';
 if(!travel)roll.clock=0;
 roll.travel=travel;
}
function marquee(dt){
 if(roll.travel){roll.clock+=dt;if((roll.clock-2)*1.6>=roll.travel)roll.clock=0}
 const x=Math.floor(Math.max(0,roll.clock-2)*1.6*16)/16;
 if(x!==roll.x){roll.x=x;el('roll').style.transform='translateX('+-x+'em)'}
}
function panel(){
 const date=new Date(),[a,b,f]=lighting(date,opt.scene);
 document.documentElement.style.setProperty('--power',1-.12*((a===1?1-f:0)+(b===1?f:0)));
 const pad=n=>String(n).padStart(2,'0');
 el('date').textContent=pad(date.getMonth()+1)+'/'+pad(date.getDate())+' '+'일월화수목금토'[date.getDay()];
 el('time').textContent=date.toTimeString().slice(0,5);
 for(const [id,flag] of [['date',opt.showdate],['time',opt.clockmode],['weather',opt.weather],['music',opt.music],['pc',opt.stats]])el(id).style.visibility=flag?'visible':'hidden';
 const kind=wx?describe(wx.weather_code):'';
 const sky=kind==='맑음'||kind==='대체로 맑음'?(date.getHours()<6||date.getHours()>=20?'moon':'sun'):kind==='안개'?'fog':kind==='눈'?'snow':['비','뇌우','소나기'].includes(kind)?'rain':'cloud';
 icon('sky',sky);el('sky').style.opacity=wx?1:.38;
 el('temp').textContent=(wx?Math.round(wx.temperature_2m):'--')+'°C';
 el('weather').title=kind;
 for(const id of ['cpu','gpu','ram']){
  icon(id+'Icon',id);
  const n=reading?.[id];el(id).textContent=Number.isFinite(n)&&n>=0&&n<=100?n+'%':'--%';
 }
 const hasSong=(playing||paused)&&track.title&&!['video','image'].includes(track.contentType);
 showTitle(hasSong?track.title:'재생 대기');
 el('title').title=hasSong?track.title:'';
 icon('note','note');icon('mark',playing?'pause':'play');icon('skip','next');
 for(const key of ['toggle','next']){
  const active=opt.controls===1||opt.controls===2&&mediaToken&&mediaCan[key]!==false;
  el(key).title=active?(key==='next'?'다음 곡':playing?'일시 정지':'재생'):opt.controls===2&&mediaToken?'지금 플레이어가 지원하지 않습니다':'';
  el(key).disabled=!active;
 }
}
async function transport(action){
 try{
  if(opt.controls===1){
   const command=action==='next'?'next':'play-pause';
   await fetch('http://127.0.0.1:8880/api/player/'+command,{method:'POST',mode:'no-cors',credentials:'omit'});
   return;
  }
  if(opt.controls!==2||!mediaToken)return;
  const r=await fetch('http://127.0.0.1:47836/'+action,{method:'POST',headers:{'X-Yasiro':mediaToken},credentials:'omit',redirect:'error'});
  if(!r.ok)throw Error();
 }catch{
  el('board').classList.add('failed');
  setTimeout(()=>el('board').classList.remove('failed'),800);
 }
}
for(const action of ['toggle','next'])el(action).onclick=()=>transport(action);
