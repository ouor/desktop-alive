"""Offline regression checks for problems found in the 2026-12-29 review."""
from pathlib import Path
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parent/'wallpaper/index.html').as_uri()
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
checks=[fps,context]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for check in checks:
  page=b.new_page(viewport={'width':320,'height':180},offline=True)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.add_init_script(manual)
  page.goto(url);page.wait_for_selector('canvas[data-ready]',timeout=15000)
  check(page)
  assert not errors,errors
  print('OK',check.__name__);page.close()
 b.close()
