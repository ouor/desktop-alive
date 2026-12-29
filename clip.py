import av
with av.open('showcase.mp4') as src,av.open('tunnel.mp4','w',options={'movflags':'+faststart'}) as out:
 stream=out.add_stream('libx264',rate=24)
 stream.width=1280;stream.height=720;stream.pix_fmt='yuv420p'
 stream.options={'crf':'17','preset':'veryfast'}
 for i,f in enumerate(src.decode(video=0)):
  if i<36*24:continue
  if i>=43*24:break
  f.pts=i-36*24; f.time_base=__import__("fractions").Fraction(1,24)
  for p in stream.encode(f):out.mux(p)
 for p in stream.encode():out.mux(p)
with av.open('tunnel.mp4') as src:
 print('clip',src.duration, sum(1 for frame in src.decode(video=0)))
