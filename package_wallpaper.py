"""Only distribute the wallpaper and user instructions."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
root=Path(__file__).resolve().parent
files=['index.html','design.css','assets.js','locations.js','panel.js','display.js','sensors.js','scene.js','project.json','preview.jpg','NeoDunggeunmoPro.woff','OFL.txt']
archive=root/'yasiro-wallpaper.zip'
with ZipFile(archive,'w',ZIP_DEFLATED) as z:
 for name in files:
  z.write(root/'wallpaper'/name,'wallpaper/'+name)
 for name in ['README.md','media/YasiroMedia.cs','media/build.cmd']:z.write(root/name,name)
with ZipFile(archive) as z:
 assert z.testzip() is None
 print(z.namelist())
