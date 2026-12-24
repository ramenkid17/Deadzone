import * as THREE from "three";
export function createSurfaceTexture(kind="asphalt") {
  const size=256,canvas=document.createElement("canvas");
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext("2d");
  const base=kind==="grass"?[83,91,72]:[54,57,55];
  ctx.fillStyle=`rgb(${base.join(",")})`;ctx.fillRect(0,0,size,size);
  const image=ctx.createImageData(size,size);
  for(let i=0;i<size*size;i++){
    const n=(Math.random()-.5)*(kind==="grass"?52:34);
    const offset=i*4;
    image.data[offset]=Math.max(0,Math.min(255,base[0]+n));
    image.data[offset+1]=Math.max(0,Math.min(255,base[1]+n));
    image.data[offset+2]=Math.max(0,Math.min(255,base[2]+n));
    image.data[offset+3]=255;
  }
  ctx.putImageData(image,0,0);
  if(kind==="asphalt"){
    for(let i=0;i<90;i++){
      const x=Math.random()*size,y=Math.random()*size;
      ctx.fillStyle=Math.random()>.5?"#171b1a55":"#a1a39a22";
      ctx.fillRect(x,y,1+Math.random()*3,1);
    }
  }else{
    for(let i=0;i<180;i++){
      ctx.fillStyle=Math.random()>.5?"#303c2c55":"#b3a98722";
      ctx.beginPath();ctx.arc(Math.random()*size,Math.random()*size,.5+Math.random()*1.7,0,Math.PI*2);ctx.fill();
    }
  }
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return texture;
}
