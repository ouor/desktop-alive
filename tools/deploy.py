"""Copy the wallpaper into Wallpaper Engine's local projects. Links do not show up in its list."""
import re,shutil,winreg
from pathlib import Path
source=Path(__file__).resolve().parents[1]/'wallpaper'
with winreg.OpenKey(winreg.HKEY_CURRENT_USER,r'Software\Valve\Steam') as k:steam=Path(winreg.QueryValueEx(k,'SteamPath')[0])
paths=re.findall(r'"path"\s+"([^"]+)"',(steam/'steamapps/libraryfolders.vdf').read_text(encoding='utf-8'))
engine=next(p for p in (Path(x.replace('\\\\','\\'))/'steamapps/common/wallpaper_engine' for x in [str(steam),*paths]) if p.is_dir())
target=engine/'projects/myprojects/yasiro-train'
assert target.resolve()!=source,'yasiro-train is a link to this folder; remove the link first'
assert (source/'assets.js').is_file(),'run tools/bake.py first'
target.mkdir(parents=True,exist_ok=True)
files={p.name for p in source.iterdir() if p.is_file()}
for name in files:
 a,b=source/name,target/name
 if not b.exists() or a.read_bytes()!=b.read_bytes():shutil.copyfile(a,b);print('copied',name)
for old in target.iterdir():
 if old.is_file() and old.name not in files:print('extra file left in place:',old.name)
print(target)
