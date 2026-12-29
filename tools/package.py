"""Zip the wallpaper as one folder to drop into Wallpaper Engine's projects/myprojects."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parents[1]
files=['index.html','design.css','assets.js','locations.js','panel.js','display.js','sensors.js','stream.js','scene.js','project.json','preview.jpg','NeoDunggeunmoPro.woff','OFL.txt']
archive=root/'out/yasiro-train.zip'
archive.parent.mkdir(exist_ok=True)
with ZipFile(archive,'w',ZIP_DEFLATED) as z:
 for name in files:
  z.write(root/'wallpaper'/name,'yasiro-train/'+name)
with ZipFile(archive) as z:
 assert z.testzip() is None
 print(z.namelist())
