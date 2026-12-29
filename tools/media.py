"""Cut the README pictures from out/showcase-1920.mp4 (tools/showcase.py --width 1920 --out out/showcase-1920.mp4)."""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import av
from PIL import Image
root=Path(__file__).resolve().parents[1]
# name: start, end, crop box, size, frames taken every n, milliseconds shown, quality
cuts={
 'showcase':(0,48,(0,0,1920,1080),(800,450),3,83,50),
 'rain':(17.8,21.2,(340,0,1240,600),(480,320),2,83,60),
 'snow':(24.4,27.4,(340,0,1240,600),(480,320),2,83,60),
 'live':(28,36,(1130,0,1910,520),(480,320),2,83,60),
 'tunnel':(36.4,42.8,(215,0,1385,780),(480,320),2,83,60),
}
def cut(name):
 start,end,box,size,step,ms,quality=cuts[name]
 frames=[]
 with av.open(str(root/'out/showcase-1920.mp4')) as f:
  for i,frame in enumerate(f.decode(video=0)):
   if i>=end*24:break
   if i>=start*24 and i%step==0:frames.append(frame.to_image().crop(box).resize(size,Image.LANCZOS))
 out=root/f'docs/{name}.webp'
 # Whole frames only: partial updates leave visible blocks on the flat poster.
 frames[0].save(out,save_all=True,append_images=frames[1:],duration=ms,loop=0,quality=quality,method=4,kmin=0,kmax=1)
 return name,len(frames),round(out.stat().st_size/1e6,2)
if __name__=='__main__':
 with ProcessPoolExecutor(3) as pool:
  for result in pool.map(cut,sys.argv[1:] or cuts):print(*result,'MB',flush=True)
