"""Run python showcase.py to record an offline, deterministic 48-second tour."""
from pathlib import Path
import argparse, av, cv2, numpy as np, time
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
args=argparse.ArgumentParser()
args.add_argument('--fps',type=int,default=24)
args.add_argument('--width',type=int,default=1280)
args.add_argument('--out',default='showcase.mp4')
opts=args.parse_args()
w=opts.width;h=round(w*9/32)*2
fps=opts.fps
# Only this headless recording page sees the accelerated clock and demo data.
init="""window.requestAnimationFrame=()=>0;
window.setInterval=()=>0;
window.wallpaperRegisterMediaPropertiesListener=f=>window.mediaInfo=f;
window.wallpaperRegisterMediaPlaybackListener=f=>window.playState=f;
window.wallpaperRegisterMediaTimelineListener=f=>window.trackTime=f;"""
setup="""async ()=>{
 await document.fonts.load('20px Neo');
 clearTimeout(weatherTimer); opt.stats=0;
 const Actual=Date;
 let stamp=0;
 window.Date=class extends Actual{constructor(){super(stamp)}};
 mediaInfo({title:'한강의 노을',artist:'Yasiro  /  Demo',contentType:'music'});
 const times=[[0,337],[3,345],[7,375],[14,640],[21,750],[29,905],[30,945],[34,975],[42,1185],[46,1215],[48,1260]];
 window.renderDemo=t=>{
   const i=Math.max(1,times.findIndex(row=>row[0]>=t));
   const [a,m]=times[i-1],[b,n]=times[i];
   stamp=new Actual(2026,11,29,0,0,0,Math.round(60000*(m+(t-a)*(n-m)/(b-a)))).getTime();
   const ramp=(x,len=1)=>{const v=Math.max(0,Math.min(1,(t-x)/len));return v*v*(3-2*v)};
   const pulse=(x,y,d=1)=>ramp(x,d)-ramp(y,d);
   const weather=[pulse(14,27,2),pulse(17,21),pulse(24,27),pulse(21,24)];
   const code=t<15?0:t<17.5?3:t<21.5?63:t<24.5?45:t<27.5?73:0;
   wx={cloud_cover:weather[0]*100,weather_code:code,temperature_2m:code===73?-3:code===63?4:code===45?1:Math.round(3-4*Math.cos(t*.16))};
   opt.stats=1;opt.controls=1;
   reading={cpu:13+Math.round(3*Math.sin(Math.floor(t))),gpu:16+Math.round(4*Math.sin(Math.floor(t/2))),ram:57,};
   playState({state:t>=7&&t<29||t>=34&&t<46?1:t>=29&&t<34?2:0});
   trackTime({position:Math.floor(70+Math.min(t,29)+Math.max(0,t-34)),duration:207});
   const [oldScene,newScene,blend]=lighting(new Date(),0);
   const night=(oldScene===1?1-blend:0)+(newScene===1?blend:0);
   const ev=eventsAt(t);
   const uniforms={oldScene,newScene,blend,t,travel:t*.016,movement:1,paper:.6,season:t<8?0:t<15?1:t<22?2:t<28?0:3,
      nod:ev.nod,phone:eventsAt(t+31).phone,passing:eventsAt(t+26).passing,passExit:Number(t>=13),
      tunnel:Math.max(0,Math.min(1,(t-36.5)/2.1,(42.7-t)/2.1)),tunnelExit:Number(t>=39.5)};
   for(const k in uniforms)gl.uniform1f(loc(k),uniforms[k]);
   const kick=x=>x<0?0:Math.exp(-1.55*x)*Math.sin(8*x);
   gl.uniform3f(loc('impulse'),kick(t-9.5),kick(t-10.1),kick(t-34.2));
   gl.uniform4fv(loc('weather'),weather);
   gl.drawArrays(gl.TRIANGLES,0,3);
 };
}"""
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
 page=browser.new_page(viewport={'width':w,'height':h},offline=True)
 page.on('pageerror',lambda e:print('JS',e,flush=True))
 page.add_init_script(init)
 page.goto((root/'wallpaper/index.html').as_uri())
 page.wait_for_selector('canvas[data-ready]',timeout=15000)
 page.evaluate(setup)
 start=time.monotonic()
 with av.open(str(root/opts.out),'w',options={'movflags':'+faststart'}) as output:
  video=output.add_stream('libx264',rate=fps)
  video.width=w;video.height=h;video.pix_fmt='yuv420p'
  video.options={'crf':'17','preset':'veryfast'}
  for frame in range(48*fps):
   page.evaluate('t=>renderDemo(t)',frame/fps)
   jpg=page.screenshot(type='jpeg',quality=95)
   im=cv2.imdecode(np.frombuffer(jpg,np.uint8),cv2.IMREAD_COLOR)
   if frame%fps==0:
    print(frame//fps,round(time.monotonic()-start,1),flush=True)
   for packet in video.encode(av.VideoFrame.from_ndarray(im,format='bgr24')):output.mux(packet)
  for packet in video.encode():output.mux(packet)
 browser.close()
