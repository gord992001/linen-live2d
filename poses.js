// Rebuild the native K2D layer table and texture payload for each outfit.
let atlas
export async function pose(bytes,coat,pocket){
 const view=new DataView(bytes),start=8+view.getUint32(4,true)
 const model=JSON.parse(new TextDecoder().decode(bytes.slice(8,start)))
 const layers=model.layers,parts=layers.map(l=>bytes.slice(start+l.off,start+l.off+l.len))
 if(!atlas){
  const res=await fetch('./wardrobe.txt')
  if(!res.ok)throw Error('服裝素材載入失敗')
  atlas=await createImageBitmap(new Blob([Uint8Array.from(atob((await res.text()).trim()),v=>v.charCodeAt(0))],{type:'image/png'}))
 }
 const original=async i=>createImageBitmap(new Blob([parts[i]],{type:layers[i].mime}))
 const ctx=(x,y,w,h)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h
  let g=c.getContext('2d');g.translate(-x,-y);g.imageSmoothingQuality='high';return g
 }
 async function replace(i,g,x,y){
  const c=g.canvas
  parts[i]=await (await new Promise(r=>c.toBlob(r,'image/png'))).arrayBuffer()
  Object.assign(layers[i],{x,y,w:c.width,h:c.height,mime:'image/png'})
 }
 function cut(g,path,draw){g.save();g.clip(new Path2D(path));draw();g.restore()}
 function shape(g,path,fill,stroke='#895f49',width=1.6){
  const p=new Path2D(path);g.fillStyle=fill;g.fill(p);g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)
 }
 if(!coat){
  for(const i of [4,9])await replace(i,ctx(0,0,layers[i].w,layers[i].h),layers[i].x,layers[i].y)
  const g=ctx(746,255,600,658)
  // Leave the neck visible through the crew neckline.
  cut(g,'M745 269H972 Q979 347 1044 349 Q1111 349 1111 269 H1344V912H745Z',()=>{
   g.drawImage(atlas,0,50,305,414,760,280,568,616)
  })
  g.globalCompositeOperation='destination-out'
  g.fill(new Path2D('M1280 269H1346V594L1324 582L1313 481L1308 390Z'))
  await replace(6,g,746,255)
 }
 for(const i of [7,8]){
  const left=i===7,arm=await original(i),l=layers[i],x0=left?670:1110
  const g=ctx(x0,310,300,920)
  const wrist=left?773:1297
  const skin=(x,y,w)=>{
   let s=g.createLinearGradient(x,y,x+w,y)
   ;['#bb7856','#f4ba8f','#ffcfab','#f8c49f','#d99974'].forEach((v,j)=>s.addColorStop([0,.16,.45,.8,1][j],v));return s
  }
  if(!coat){
   // Upper arms sit just beneath the short sleeve hems.
   const path=left?'M777 596 Q773 643 764 680 Q757 713 773 780 L835 787 Q850 729 852 695 L864 606 Q831 617 777 596Z':'M1222 610 L1232 713 L1214 791 L1280 816 Q1317 740 1312 688 L1312 599 Q1265 616 1222 610Z'
   shape(g,path,skin(left?764:1215,0,95))
  }
  if(pocket){
   const pocketEdge=left?'M789 979 Q803 925 875 874':'M1151 858 Q1216 895 1231 980'
   const mask=left?'M710 310 H910 V865 Q806 908 789 979 L710 990Z':'M1120 310 H1370 V1020 H1239 Q1225 887 1120 854Z'
   cut(g,mask,()=>{
    if(coat)g.drawImage(arm,l.x,l.y)
    else{
     const y=left?760:788
     const grad=g.createLinearGradient(0,y,0,y+30);grad.addColorStop(0,'#0000');grad.addColorStop(1,'#000')
     const tmp=ctx(x0,310,300,920)
     tmp.drawImage(arm,l.x,l.y);tmp.globalCompositeOperation='destination-in';tmp.fillStyle=grad;tmp.fillRect(x0,y,300,400)
     g.drawImage(tmp.canvas,x0,310)
    }
   })
   g.lineWidth=2;g.strokeStyle='#704832a6';g.stroke(new Path2D(pocketEdge))
  }else{
   // Align the new relaxed wrist and fingers with the sleeve opening.
   const elbow=left?806:1267
   const fore=left?'M771 758 Q766 804 757 852 L749 962 L798 961 Q831 839 839 758Z':'M1228 775 Q1228 845 1273 962 L1321 962 Q1312 838 1297 778Z'
   shape(g,fore,skin(elbow-42,0,81))
   const tmp=ctx(x0,310,300,920)
   const sx=left?296:410,mid=left?331:471
   tmp.drawImage(atlas,sx,169,96,288,wrist+(sx-mid)*1.07,849,96*1.07,288*1.04)
   tmp.globalCompositeOperation='destination-in'
   const fade=tmp.createLinearGradient(0,850,0,946);fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000')
   tmp.fillStyle=fade;tmp.fillRect(x0,849,300,370)
   g.drawImage(tmp.canvas,x0,310)
   if(coat){
    cut(g,left?'M700 310H904V755L845 757 Q808 718 772 761 L770 798 L700 810Z':'M1120 310 H1370 V832 L1294 822 Q1295 765 1242 760 Q1220 763 1206 793 L1120 795Z',()=>g.drawImage(arm,l.x,l.y))
   }
   if(!left){
    g.save();g.translate(wrist,952);g.rotate(-.39);g.scale(.93,.93)
    cut(g,'M-34 -12 Q-16 -20 25 -12 Q43 -25 44 5 Q43 37 22 28 L16 18 Q-13 9 -36 9Z',()=>g.drawImage(arm,-60,-554))
    g.restore()
   }
   model.limbs.arms.find(a=>a.side===(left?-1:1)).tip=[wrist,1060]
  }
  await replace(i,g,x0,310)
 }
 let offset=0
 layers.forEach((l,i)=>{l.off=offset;l.len=parts[i].byteLength;offset+=l.len})
 const head=new TextEncoder().encode(JSON.stringify(model)),prefix=bytes.slice(0,8)
 new DataView(prefix).setUint32(4,head.length,true)
 return new Blob([prefix,head,...parts]).arrayBuffer()
}