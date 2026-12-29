"""Checks the wallpaper's buttons against a dry-running media/YasiroMedia.exe. Never touches a real player."""
import subprocess,urllib.request,urllib.error
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
base='http://127.0.0.1:47836'
def call(path,method='GET',**headers):
 try:
  with urllib.request.urlopen(urllib.request.Request(base+path,method=method,headers=headers),timeout=3) as r:return r.status
 except urllib.error.HTTPError as e:return e.code
 except (OSError,ValueError):return None
assert call('/status') is None,'Stop the running YasiroMedia first: media\\YasiroMedia.exe stop'
helper=subprocess.Popen([root/'media/YasiroMedia.exe','dry'],stdout=subprocess.PIPE,text=True)
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
  p=b.new_page(viewport={'width':1280,'height':720})
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.route('https://api.open-meteo.com/**',lambda r:r.abort())
  p.goto((root/'wallpaper/index.html').as_uri())
  p.wait_for_function('mediaToken',timeout=9000)
  for id in ['toggle','next']:
   with p.expect_response(base+'/'+id,timeout=4000) as r:p.locator('#'+id).click()
   assert r.value.status==200
  p.evaluate("mediaCan.next=false;panel()")
  assert p.locator('#next').is_disabled() and p.locator('#toggle').is_enabled()
  assert not errors,errors
  b.close()
 assert call('/status',Origin='https://example.com') is None,'a web site got an answer'
 assert call('/next','POST')==403
finally:
 subprocess.run([root/'media/YasiroMedia.exe','stop'],check=True)
out=helper.communicate(timeout=5)[0].split()
assert out==['toggle','next'],out
print('OK',out)
