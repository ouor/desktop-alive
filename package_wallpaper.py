"""Only distribute the wallpaper and user instructions."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent
files=['index.html','design.css','assets.js','fittings.js','locations.js','panel.js','display.js','sensors.js','scene.js','project.json','preview.jpg','NeoDunggeunmoPro.woff','OFL.txt']
archive=root/'yasiro-wallpaper.zip'
with ZipFile(archive,'w',ZIP_DEFLATED) as z:
 for name in files:
  z.write(root/'wallpaper'/name,'wallpaper/'+name)
 z.write(root/'README.md','README.md')
with ZipFile(archive) as z:
 assert z.testzip() is None
 print(z.namelist())
