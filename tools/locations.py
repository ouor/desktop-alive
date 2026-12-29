"""Build local Wallpaper Engine dependent dropdowns from Korean district centers."""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
data=json.loads((root/'tools/regions.json').read_text(encoding="utf-8"))
data['대구광역시']['군위군']=data['경상북도'].pop('군위군')
ic=data['인천광역시']
for obsolete in ['남구','서구','동구','중구']: ic.pop(obsolete,None)
# Approximate representative points after Incheon's July 2026 reorganization.
ic.update(제물포구=[126.634,37.477],영종구=[126.505,37.491],검단구=[126.675,37.603],서해구=[126.661,37.536])
project=root/'wallpaper/project.json'
meta=json.loads(project.read_text(encoding='utf-8'))
p=meta['general']['properties']
p.pop('coords',None)
names='seoul busan daegu incheon gwangju daejeon ulsan sejong gyeonggi gangwon chungbuk chungnam jeonbuk jeonnam gyeongbuk gyeongnam jeju'.split()
preferred='중구 부산진구 중구 남동구 광산구 서구 남구 세종특별자치시 수원시 춘천시 청주시 천안시 전주시 목포시 안동시 창원시 제주시'.split()
p['province']=dict(type='combo',order=8,text='날씨 - 시, 도',value='seoul',condition='weather.value',options=[])
defaults={}
for idx,((prov,areas),key,initial) in enumerate(zip(data.items(),names,preferred,strict=True)):
 label={'강원도':'강원특별자치도','전라북도':'전북특별자치도'}.get(prov,prov)
 p['province']['options'].append(dict(label=label,value=key))
 choices=[]
 for area,(lon,lat) in sorted(areas.items()):
  assert 33<=lat<39 and 124<lon<132,(area,lat,lon)
  value=f'{lat:.5f},{lon:.5f}'
  choices.append(dict(label=area,value=value))
  if area==initial:defaults[key]=value
 p['district'+key]=dict(type='combo',order=9+idx,text='날씨 - 시, 군, 구',value=defaults[key],condition=f"weather.value && province.value === '{key}'",options=choices)
for i,k in enumerate(['stream','music','stats','events','doze','phone','interactive','seasons']):p[k]['order']=26+i
project.write_text(json.dumps(meta,ensure_ascii=False,indent=2),encoding='utf-8')
(root/'wallpaper/locations.js').write_text('const districtDefaults='+json.dumps(defaults,indent=2)+';\n',encoding='utf-8')
print(len(defaults),sum(len(areas) for areas in data.values()))
