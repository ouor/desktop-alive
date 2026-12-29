"""Offline regression checks for problems found in the 2026-12-29 review."""
from pathlib import Path
import base64,sys
import numpy as np
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'wallpaper/index.html').as_uri()
manual="window.requestAnimationFrame=f=>window.frame=f;window.setInterval=()=>0;performance.now=()=>0;"
def fps(page):
 """Count draws over ten simulated seconds for display rate / FPS setting pairs."""
 page.evaluate("window.now=0;window.draws=0;const d=gl.drawArrays.bind(gl);gl.drawArrays=(...a)=>{draws++;d(...a)};0")
 for hz,limit,expected in [(144,30,30),(144,60,60),(60,60,60),(60,30,30),(144,144,144)]:
  n=page.evaluate("""([hz,limit])=>{wallpaperPropertyListener.applyGeneralProperties({fps:limit});draws=0;
   for(let i=0;i<hz*10;i++)frame(now+=1000/hz);return draws/10}""",[hz,limit])
  assert abs(n-expected)<=1,(hz,limit,n)
def context(page):
 """A lost WebGL context comes back with the same picture and settings."""
 grab="()=>{frame(0);const a=new Uint8Array(4*canvas.width*canvas.height);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,a);return Array.from(a)}"
 page.evaluate("fpsLimit=Infinity;opt.scene=2;panel()")
 before=page.evaluate(grab)
 page.evaluate("""async()=>{const x=gl.getExtension('WEBGL_lose_context');
  x.loseContext();await new Promise(f=>setTimeout(f,200));frame(0);
  const back=new Promise(f=>canvas.addEventListener('webglcontextrestored',f));x.restoreContext();
  await Promise.race([back,new Promise((_,f)=>setTimeout(()=>f(Error('not restored')),3000))])}""")
 after=page.evaluate(grab)
 assert len(set(before))>50 and before==after
 assert page.evaluate('opt.scene')==2 and page.evaluate('gl.getError()')==0
def precipitation(page):
 """Fading rain leaves no drops behind, and does not change the snow that follows it."""
 page.set_viewport_size({'width':960,'height':540})
 page.evaluate("fpsLimit=Infinity;resize()")
 def shot(*weather,t=21):
  a=page.evaluate("""([t,w])=>{opt.scene=3;frame(0);gl.uniform1f(loc('t'),t);gl.uniform4fv(loc('weather'),w);gl.drawArrays(gl.TRIANGLES,0,3);
   const a=new Uint8Array(4*canvas.width*canvas.height);gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,a);
   let s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)}""",[t,weather])
  return np.frombuffer(base64.b64decode(a),np.uint8).astype(int)
 dry,snow,rain,drizzle=shot(.9,0,0,0),shot(.9,0,1,0),shot(.9,1,0,0),shot(.9,.45,0,0)
 peak=lambda a,b:np.abs(a-b).max()
 assert peak(rain,dry)>25 and peak(snow,dry)>25
 assert peak(shot(.9,.01,0,0),dry)<=8,'drops linger after rain'
 assert peak(shot(.9,.003,1,0),snow)<=8,'snow falls like rain'
 # Whatever moves within 50 ms is falling water: same streaks, only fainter.
 a,b=[(now-shot(.9,w,0,0,t=21.05)).ravel() for now,w in [(rain,1),(drizzle,.45)]]
 match=np.corrcoef(a,b)[0,1]
 print('drizzle/rain match',round(match,3))
 assert match>.8,('drizzle is not a lighter rain',match)
def proportions(page):
 """Every screen shape keeps the picture's proportions and the display on screen."""
 for w,h in [(1920,1080),(1280,800),(1280,1024),(1024,1024),(1080,1920),(1440,2560),(2560,1080),(3840,1080)]:
  page.set_viewport_size({'width':w,'height':h})
  sx,sy,box=page.evaluate("resize();[camera.sx,camera.sy,el('board').getBoundingClientRect().toJSON()]")
  assert abs(sx/sy-1)<1e-6,(w,h,sx/sy)
  assert box['left']>=0 and box['top']>=0 and box['right']<=w and box['bottom']<=h,(w,h,box)
def taps(page):
 """One click swings a strap once, even after the animation clock wraps at an hour."""
 hits=page.evaluate("""()=>{fpsLimit=Infinity;let swing,n=0;const set=gl.uniform3fv.bind(gl);
  gl.uniform3fv=(l,v)=>{swing=Math.abs(v[0]);set(l,v)};gl.drawArrays=()=>{};
  const step=()=>{frame(n+=100);return swing>.05};
  for(let i=0;i<100;i++)if(step())throw Error('moved before the click');
  canvas.onpointerdown({clientX:(110-camera.x)*camera.sx,clientY:(121-camera.y)*camera.sy});
  const hits=[];for(let i=0;i<37000;i++)if(step())hits.push(i/10);return hits}""")
 assert hits and hits[-1]<5,(hits[:1],hits[-1:])
def readings(page):
 """Digits never move the units or icons, and nothing overflows its reserved width."""
 page.evaluate("document.fonts.load('31px Neo')")
 for w,h in [(1920,1080),(1280,720),(2560,1440)]:
  page.set_viewport_size({'width':w,'height':h})
  seen=set()
  for n,temp in [(5,2),(42,28),(100,-15),(None,None)]:
   seen.add(page.evaluate("""([n,t])=>{resize();reading={cpu:n,gpu:n,ram:n};wx=t===null?null:{weather_code:0,temperature_2m:t,cloud_cover:0};panel();
    const ids=['cpu','gpu','ram','temp'];
    if(ids.some(k=>el(k).scrollWidth>el(k).clientWidth+1))throw Error('overflow '+n);
    return JSON.stringify([...ids,'cpuIcon','gpuIcon','ramIcon','sky','time'].map(k=>{const r=el(k).getBoundingClientRect();return [r.left,r.right]}))}""",[n,temp]))
  assert len(seen)==1,(w,h,seen)
def title(page):
 """Long titles rest, scroll through once and start over; short ones stay still."""
 page.evaluate("document.fonts.load('31px Neo')")
 page.set_viewport_size({'width':1280,'height':720})
 show="s=>{resize();playing=true;track={title:s};panel();return roll.travel}"
 assert page.evaluate(show,'밤편지')==0
 travel=page.evaluate(show,'달빛 아래 한강을 건너며 부르는 노래')
 assert travel>10
 xs=page.evaluate("Array.from({length:600},()=>{marquee(.05);return roll.x})")
 assert xs[30]==0 and max(xs)>travel-.2 and max(xs)<=travel and xs[xs.index(max(xs))+2]==0
 assert page.evaluate(show,'밤편지')==0 and page.evaluate("marquee(.05);roll.x")==0
def stream(page):
 """The poster follows the channel, and announces a start once."""
 page.evaluate("document.fonts.load('31px Neo')")
 page.evaluate("fpsLimit=Infinity;window.n=0;gl.drawArrays=()=>{};playing=true;track={title:'노래'};panel();0")
 song=lambda:page.evaluate("el('song').textContent")
 tick=lambda s:page.evaluate("s=>{for(let i=0;i<s*10;i++)frame(n+=100)}",s)
 page.evaluate("showStream({live:true,title:'이미 방송 중'})");tick(1)
 assert song()=='노래','a stream that was already live is not news'
 page.evaluate("showStream({live:false})");tick(1)
 page.evaluate("showStream({live:true,title:'제목'})");tick(1)
 assert song()=='방송 시작 · 제목'
 page.evaluate("showStream({live:true,title:'제목'})");tick(40)
 assert song()=='노래','the notice leaves'
 at=lambda live,time:page.evaluate("([live,time])=>showStream({live,title:'제목',checkedAt:`2026-01-01T10:${time}:00.000Z`})",[live,time])
 at(False,'01');at(True,'04');tick(40)
 at(False,'02');assert page.evaluate('stream.live'),'an older answer is ignored'
 at(True,'04');tick(1);assert song()=='노래','the same start is not announced again'
 at(False,'06');assert not page.evaluate('stream.live'),'a newer answer counts'
 at(True,'05');tick(1);assert not page.evaluate('stream.live') and song()=='노래','an ended stream stays off'
 page.evaluate("wallpaperPropertyListener.applyUserProperties({stream:{value:false}})")
 assert page.evaluate('stream') is None
checks=[fps,context,precipitation,proportions,taps,readings,title,stream]
# Name checks on the command line to run only those, for example in parallel.
checks=[c for c in checks if not sys.argv[1:] or c.__name__ in sys.argv[1:]]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for check in checks:
  page=b.new_page(viewport={'width':320,'height':180},offline=True)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script(manual)
  page.goto(url);page.wait_for_selector('canvas[data-ready]',timeout=8000)
  check(page)
  assert not errors,errors
  print('OK',check.__name__);page.close()
 b.close()
