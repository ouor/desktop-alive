"""Bake train.webp, city.webp and interior.webp into wallpaper/assets.js. Run after changing a painting."""
import base64
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
sources=['data:image/webp;base64,'+base64.b64encode((root/name).read_bytes()).decode() for name in ['train.webp','city.webp','interior.webp']]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome')
 p=b.new_page(offline=True)
 p.add_script_tag(path=root/'bake.js')
 baked=p.evaluate("""async urls=>bake(...await Promise.all(urls.map(async src=>{const i=new Image();i.src=src;await i.decode();return i})))""",sources)
 b.close()
(root/'wallpaper/assets.js').write_text(''.join(f"const {name}URL='{url}';\n" for name,url in baked.items()),encoding='utf-8',newline='\n')
print({name:len(url) for name,url in baked.items()})
