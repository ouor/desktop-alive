from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1])
Path('out/checks').mkdir(parents=True,exist_ok=True)
from playwright.sync_api import sync_playwright
import cv2, numpy as np
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':1280,'height':720})
 errors=[]
 page.on("pageerror",lambda e: errors.append(str(e)))
 page.add_init_script("""window.requestAnimationFrame=fn=>window.nextFrame=fn;
 const LocalDate=Date;window.Date=class extends LocalDate{constructor(){super(2026,11,29,0,window.minute||0)}};""")
 page.goto(Path('wallpaper/index.html').resolve().as_uri())
 page.wait_for_selector('canvas[data-ready]',timeout=9000)
 page.evaluate('fpsLimit=Infinity')
 page.add_style_tag(content='aside{transition:none!important}')
 def render(minute,travel):
  clock=page.evaluate("""([m,x])=>{window.minute=m;opt.weather=0;panel();nextFrame(0);gl.uniform1f(loc('travel'),x);gl.drawArrays(gl.TRIANGLES,0,3);return el('time').textContent}""",[minute,travel])
  assert clock==f'{minute//60:02}:{minute%60:02}'
  return cv2.imdecode(np.frombuffer(page.screenshot(),np.uint8),1)
 for m,x in [(0,.15),(360,.24),(660,.65),(1075,.4),(1215,.03)]:
  cv2.imwrite(f'out/checks/{m}.jpg',render(m,x))
 for m in [0,720,1080]:
  a,b1,c=[render(m,x) for x in [.905,.0,.005]]
  for l,r in [(a,b1),(b1,c)]:
   dx,dy=cv2.phaseCorrelate(*[cv2.cvtColor(im[276:332,186:525],cv2.COLOR_BGR2GRAY).astype('float32') for im in [l,r]])[0]
   print(m,dx,dy)
   assert -7<dx<-4
  assert np.abs(render(m,.909999).astype(float)-b1).mean()<.1
 print(page.evaluate('gl.getError()'),errors)
 assert not errors
 b.close()
