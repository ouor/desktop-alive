from pathlib import Path
import os
os.chdir(Path(__file__).resolve().parents[1])
Path('out/checks').mkdir(parents=True,exist_ok=True)
import av,cv2,numpy as np
frames=[]
with av.open("out/showcase.mp4") as f:
 print(f.duration, f.streams.video[0].average_rate)
 for i,frame in enumerate(f.decode(video=0)):
  if i in [round(t*24) for t in [0,5,8,10,13,16,20.7,23,26,32,35.4,37.45,41.7,44,47]]:
   img=frame.to_ndarray(format='bgr24')
   frames.append(cv2.resize(img,(384,216),interpolation=cv2.INTER_AREA))
   if i==192:cv2.imwrite('out/checks/music.jpg',img)
 print(i+1)
 assert i==1151
cv2.imwrite('out/checks/reel.jpg',np.vstack([np.hstack(frames[i:i+3]) for i in range(0,len(frames),3)]))
