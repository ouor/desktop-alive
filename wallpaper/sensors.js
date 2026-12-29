'use strict';
// Libre Hardware Monitor's tree contains both groups and live sensors.
// Prefer overall load, never a GPU's memory/video-engine percentage.
function parseSensors(root){
 const out={cpu:null,gpu:null,ram:null},rank={cpu:0,gpu:0,ram:0};
 function visit(node){
  if(!node||typeof node!=='object')return;
  const id=String(node.SensorId||'').toLowerCase(),text=String(node.Text||'').toLowerCase().trim();
  const raw=node.RawValue??node.Value;
  const n=parseFloat(String(raw).replace(',','.'));
  function keep(key,score){
   if(score>rank[key]||score===rank[key]&&n>out[key]){rank[key]=score;out[key]=n}
  }
  if(n>=0&&n<=100&&(id.includes('/load/')||node.Type==='Load'||String(raw).includes('%'))){
   if(text==='cpu total'||text==='total cpu usage')keep('cpu',3);
   else if(/^\/(?:amd|intel|generic)cpu\/\d+\/load\/0$/.test(id))keep('cpu',2);
   // Total and virtual memory both name their load sensor "Memory".
   else if(text==='physical memory'||/^\/(?:ram|memory)\/load\/0$/.test(id))keep('ram',3);
   else if(text==='memory'&&!id.startsWith('/vram/'))keep('ram',2);
   else if(/^gpu (?:core|load|usage|total|utilization)$/.test(text))keep('gpu',3);
   else if(/gpu/.test(id)&&/^(?:d3d )?3d(?: |$)/.test(text))keep('gpu',2);
   else if(/^\/gpu(?:-nvidia|-amd)\/\d+\/load\/0$/.test(id)&&!/(memory|video|bus)/.test(text))keep('gpu',1);
  }
  if(Array.isArray(node.Children))node.Children.forEach(visit);
 }
 visit(root);
 return Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v===null?null:Math.round(v)]));
}
let mediaToken=null,mediaCan={},pollTimer,pollVersion=0;
async function localJSON(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3000);
 try{
  const res=await fetch(url,{signal:controller.signal,cache:'no-store',credentials:'omit',redirect:'error'});
  return res.ok?await res.json():null;
 }catch{return null}finally{clearTimeout(timer)}
}
async function poll(){
 clearTimeout(pollTimer);
 const version=++pollVersion;
 const port=opt.sensorport;
 const [data,media]=await Promise.all([
  opt.stats&&Number.isInteger(port)&&port>=1&&port<=65535?localJSON('http://127.0.0.1:'+port+'/data.json'):null,
  opt.music&&opt.controls===2?localJSON('http://127.0.0.1:47836/status'):null
 ]);
 if(version!==pollVersion)return;
 reading=data?parseSensors(data):null;
 mediaToken=media?.token||null;mediaCan=media||{};
 panel();
 if(opt.stats||opt.controls===2)pollTimer=setTimeout(poll,data||media?4000:15000);
}
