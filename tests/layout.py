from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1])
Path('out/checks').mkdir(parents=True,exist_ok=True)
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1672,'height':941},offline=True)
 p.on('pageerror',lambda e:print(e))
 p.add_init_script("window.requestAnimationFrame=f=>window.frame=f; window.setInterval=()=>0;")
 p.goto(Path('wallpaper/index.html').resolve().as_uri())
 p.wait_for_selector('canvas[data-ready]',timeout=8000)
 p.evaluate("fpsLimit=Infinity;document.fonts.load('31px Neo')")
 for w in [1672,1920,1280,800]:
  p.set_viewport_size({'width':w,'height':round(w*941/1672)})
  for i in [0,1,2]:
   gaps,upper,lower=p.evaluate("""i=>{
    resize();opt.scene=3;frame(0);
    reading={cpu:[37,100,1][i],gpu:[12,100,9][i],ram:[55,100,7][i]};
    wx={weather_code:0,temperature_2m:[-4,-17,28][i],cloud_cover:0};
    playing=i!==2;paused=!playing;opt.controls=1;track={title:'한강의 노을'};panel();
    const r=k=>el(k).getBoundingClientRect();
    const gaps=['cpu','gpu','ram'].map(k=>r(k).left-r(k+'Icon').right);
    const mid=k=>r(k).top+r(k).height/2;
    for(const k of ['mark','skip']){
     const a=r(k),b=r('music');
     if(a.left<b.left||a.top<b.top||a.right>b.right||a.bottom>b.bottom)throw Error('clipping');
    }
    return [gaps,mid('gpu')-mid('time'),mid('title')-mid('gpu')];
   }""",i)
   print(w,i,gaps,upper,lower)
   assert max(gaps)-min(gaps)<.05 and abs(upper-lower)<.05
   if w==1672 and i==0:p.screenshot(path='out/checks/wide.png')
   p.locator('#board').screenshot(path=f'out/checks/sign{w}-{i}.png')
 b.close()
