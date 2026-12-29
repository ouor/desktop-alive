"""Browser integration test with synthetic Libre Hardware Monitor and Beefweb replies."""
import os
from pathlib import Path
os.chdir(Path(__file__).resolve().parents[1])
from playwright.sync_api import sync_playwright
def sensor(name,value,path):
 return dict(Text=name,Type='Load',SensorId=path,Value=value,Children=[])
fixture={'Children':[{'Children':[
 sensor('CPU Core #1','88 %','/intelcpu/0/load/1'),
 sensor('CPU Total','14,7 %','/intelcpu/0/load/0'),
 sensor('GPU Memory','89 %','/gpu-nvidia/0/load/3'),
 sensor('GPU Core','9.4 %','/gpu-nvidia/0/load/0'),
 sensor('Memory','81 %','/vram/load/1'),
 sensor('Memory','55 %','/ram/load/0')]}]}
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport={'width':1672,'height':941})
 errors=[];requests=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route('https://api.open-meteo.com/**',lambda r:r.fulfill(json={'current':{'temperature_2m':-3,'weather_code':0,'cloud_cover':0}}))
 p.route('http://127.0.0.1:8085/data.json',lambda r:r.fulfill(json=fixture,headers={'Access-Control-Allow-Origin':'*'}))
 def player(route):
  requests.append((route.request.method,route.request.url))
  route.fulfill(status=200,body='{}')
 p.route('http://127.0.0.1:8880/**',player)
 p.goto(Path('wallpaper/index.html').resolve().as_uri())
 p.wait_for_selector('canvas[data-ready]',timeout=15000)
 p.wait_for_function('reading?.cpu===15',timeout=8000)
 assert p.evaluate('[reading.cpu,reading.gpu,reading.ram]')==[15,9,55]
 p.evaluate("wallpaperPropertyListener.applyUserProperties({controls:{value:'1'}})")
 for id in ['toggle','next']:
  p.locator('#'+id).click()
 p.wait_for_timeout(400)
 assert requests==[('POST','http://127.0.0.1:8880/api/player/'+cmd) for cmd in ['play-pause','next']],requests
 assert p.evaluate("parseSensors({Children:[]})")=={'cpu':None,'gpu':None,'ram':None}
 assert not errors,errors
 print('OK',requests,p.evaluate('reading'))
 b.close()
