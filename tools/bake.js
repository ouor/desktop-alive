'use strict';
// Runs only inside bake.py. Turns the source paintings into the textures scene.js uploads.
// Range-weighted smoothing preserves ink outlines and removes paper speckle.
function soften(img){
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const x=c.getContext('2d');x.drawImage(img,0,0);
 const pixels=x.getImageData(0,0,c.width,c.height),src=pixels.data.slice(),dst=pixels.data;
 const weight=Float32Array.from({length:766},(_,i)=>Math.exp(-i*i/4300));
 const offsets=[];
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)if(x*x+y*y<=5)offsets.push(4*(x+y*c.width));
 for(let i=8*c.width;i<src.length-8*c.width;i+=4){
  let r=0,g=0,b=0,sum=0;
  for(let k=0;k<offsets.length;k++){
   const j=i+offsets[k],w=weight[Math.abs(src[i]-src[j])+Math.abs(src[i+1]-src[j+1])+Math.abs(src[i+2]-src[j+2])];
   r+=src[j]*w;g+=src[j+1]*w;b+=src[j+2]*w;sum+=w;
  }
  dst[i]=r/sum;dst[i+1]=g/sum;dst[i+2]=b/sum;
 }
 x.putImageData(pixels,0,0);return c;
}
function bake(train,city,fittings){
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
 layer.width=1672;layer.height=941;const art=soften(train);ctx.drawImage(art,0,0);
 // Translate the original jamb, retaining the seal, bevel and sill.
 ctx.drawImage(art,1417,0,121,537,1124,0,121,537);
 ctx.drawImage(art,1200,0,217,17,907,0,217,17);
 ctx.save();
 ctx.clip(new Path2D('M1040 495 H1124 V537 H1074 Q1049 516 1040 495Z'));
 ctx.drawImage(art,1280,495,84,42,1040,495,84,42);ctx.restore();
 // Continue the painted carriage wall behind the inset passenger display.
 const tile=document.createElement('canvas');tile.width=120;tile.height=240;
 const coat=tile.getContext('2d');
 for(const h of [1,-1])for(const w of [1,-1]){
  coat.setTransform(w,0,0,h,w<0?120:0,h<0?240:0);
  coat.drawImage(art,1540,350,60,120,0,0,60,120);
 }
 ctx.fillStyle=ctx.createPattern(tile,'repeat');ctx.fillRect(1245,0,395,537);
 const paint=ctx.createLinearGradient(0,0,0,537);
 paint.addColorStop(0,'#583f4135');paint.addColorStop(.35,'#ffe1be32');paint.addColorStop(.92,'#745a5614');paint.addColorStop(1,'#f9d5ad55');
 ctx.fillStyle=paint;ctx.fillRect(1245,0,395,537);
 for(const [y,height] of [[3,232],[259,195]]){
  for(const [d,stroke] of [[0,'#775f6180'],[2,'#fff1cfaa'],[6,'#8668636b']]){
   ctx.strokeStyle=stroke;ctx.lineWidth=1.7;ctx.beginPath();
   ctx.roundRect(1238+d,y+d,392-2*d,height-2*d,9);ctx.stroke();
  }
 }
 // The nearby support is in front of the wall.
 ctx.drawImage(art,1600,478,46,40,1600,478,46,40);
 ctx.drawImage(art,1634,0,38,19,1634,0,38,19);
 ctx.save();
 ctx.imageSmoothingQuality='high';
 ctx.shadowOffsetY=5;ctx.shadowBlur=6;ctx.shadowColor='rgba(55,38,48,.47)';
 ctx.drawImage(fittings,507,140,1367,587,1248,30,372,174);
 ctx.restore();
 ctx.fillStyle='#000';ctx.globalCompositeOperation='destination-out';
 ctx.fill(new Path2D('M262 17 H1125 Q1184 18 1184 78 V434 Q1184 495 1123 495 H1036 Q1025 444 1005 433 L986 408 L981 401 Q998 407 993 381 Q989 373 972 382 Q994 357 951 310 Q925 248 890 224 Q863 181 846 211 Q809 208 777 241 Q732 240 749 281 Q721 360 747 386 L751 386 Q752 409 770 421 L770 430 L753 436 L759 456 L767 455 L748 495 H262 Q202 495 202 435 V78 Q202 17 262 17 Z M748 317 Q729 367 748 383 Z'));
 const strap=document.createElement('canvas'),pen=strap.getContext('2d');
 strap.width=348;strap.height=464;pen.scale(2,2);
 pen.imageSmoothingQuality='high';
 pen.drawImage(fittings,34,46,425,710,26,-12,122,204);
 return {train:layer.toDataURL('image/png'),city:soften(city).toDataURL('image/png'),strap:strap.toDataURL('image/png')};
}
