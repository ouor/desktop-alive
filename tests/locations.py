from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1])
Path('out/checks').mkdir(parents=True,exist_ok=True)
import json
from playwright.sync_api import sync_playwright
opts=json.loads(Path('wallpaper/project.json').read_text(encoding='utf8'))['general']['properties']
def pick(region,label):
 return next(x['value'] for x in opts['district'+region]['options'] if x['label']==label)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1672,'height':941})
 p.on('pageerror',lambda err:print(err))
 p.add_init_script("window.requestAnimationFrame=f=>window.frame=f")
 p.goto(Path('wallpaper/index.html').resolve().as_uri())
 p.wait_for_selector('canvas[data-ready]')
 p.evaluate('fpsLimit=Infinity')
 def apply(props):
  return p.evaluate("props=>{wallpaperPropertyListener.applyUserProperties(props);return opt.coords}",{k:dict(value=v) for k,v in props.items()})
 for region in opts['province']['options']:
  key=region['value']
  for district in opts['district'+key]['options']:
   assert apply({'weather':False,'province':key,'district'+key:district['value']})==district['value']
 gangnam=pick('seoul','강남구')
 goyang=pick('gyeonggi','고양시')
 assert apply(dict(province='seoul',districtseoul=gangnam))==gangnam
 with p.expect_response('https://api.open-meteo.com/**',timeout=15000) as r:
  assert apply(dict(weather=True,province='gyeonggi',districtgyeonggi=goyang))==goyang
 print(r.value.url,r.value.status)
 p.wait_for_function("wx!==null",polling=100,timeout=6000)
 p.evaluate("panel();frame(0)")
 assert '고양' not in p.locator('#board').inner_text()
 assert apply(dict(province='seoul'))==gangnam
 print('230 selections OK, restored',gangnam)
 b.close()
