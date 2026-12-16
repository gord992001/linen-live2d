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
 if(!coat||!pocket){
  const pants=await original(5),p=ctx(780,814,452,1230)
  cut(p,'M840 815 H1170 Q1215 914 1206 1050 L1232 1100 V2044 H780 V1070 L813 1040 Q803 955 840 815Z',()=>p.drawImage(pants,780,814))
  if(!pocket){
   p.strokeStyle='#936d5288';p.lineWidth=2.6
   p.stroke(new Path2D('M881 886 Q858 941 811 982 M1133 882 Q1163 948 1204 981'))
  }
  await replace(5,p,780,814)
 }
 if(!coat){
  for(const i of [4,9])await replace(i,ctx(0,0,layers[i].w,layers[i].h),layers[i].x,layers[i].y)
  const g=ctx(746,255,600,658)
  // Leave the neck visible through the crew neckline.
  cut(g,'M745 269H972 Q979 347 1044 349 Q1111 349 1111 269 H1330V552L1218 563 L1240 912H745Z',()=>{
   g.drawImage(atlas,0,50,305,414,760,280,568,616)
  })
  g.globalCompositeOperation='destination-out'
  g.fill(new Path2D('M1280 269H1346V594L1324 582L1313 481L1308 390Z'))
  await replace(6,g,746,255)
 }
 for(const i of [7,8]){
  const left=i===7,arm=await original(i),l=layers[i],x0=left?670:1110
  const g=ctx(x0,310,300,920)
  const wrist=left?844:1206
  const skin=(x,y,w)=>{
   let s=g.createLinearGradient(x,y,x+w,y)
   ;['#bb7856','#f4ba8f','#ffcfab','#f8c49f','#d99974'].forEach((v,j)=>s.addColorStop([0,.16,.45,.8,1][j],v));return s
  }
  if(!coat){
   const path=left?'M781 507 Q770 600 764 680 Q760 712 774 785 L786 844 L837 844 Q840 777 852 695 L867 503Z':'M1217 505 L1229 692 Q1227 750 1206 847 L1259 847 Q1317 749 1312 688 L1309 509Z'
   shape(g,path,skin(left?764:1215,0,95))
   g.globalCompositeOperation='destination-in';const blend=g.createLinearGradient(0,811,0,843);blend.addColorStop(0,'#000');blend.addColorStop(1,'#0000');g.fillStyle=blend;g.fillRect(x0,310,300,920);g.globalCompositeOperation='source-over'
  }
  if(pocket){
   const pocketEdge=left?'M796 977 Q806 929 858 899':'M1161 904 Q1207 940 1220 991'
   const mask=left?'M710 310 H910 V865 Q806 908 789 979 L710 990Z':'M1120 310 H1370 V1020 H1221 Q1199 932 1120 888Z'
   cut(g,mask,()=>{
    if(coat)g.drawImage(arm,l.x,l.y)
    else{
     const y=left?779:787
     const grad=g.createLinearGradient(0,y,0,y+30);grad.addColorStop(0,'#0000');grad.addColorStop(1,'#000')
     const tmp=ctx(x0,310,300,920)
     cut(tmp,left?'M771 792H858V980H770Z':'M1190 800 H1289 L1242 989 H1130Z',()=>tmp.drawImage(arm,l.x,l.y));tmp.globalCompositeOperation='destination-in';tmp.fillStyle=grad;tmp.fillRect(x0,y,300,400)
     g.drawImage(tmp.canvas,x0,310)
    }
   })
   if(left){g.lineWidth=1.8;g.strokeStyle='#70483299';g.stroke(new Path2D(pocketEdge))}
  }else{
   // Align the new relaxed wrist and fingers with the sleeve opening.
   const elbow=left?806:1267
   const armTone=g.createLinearGradient(elbow-37,761,elbow+37,left?745:785)
   ;['#bb7856','#f4ba8f','#ffcfab','#f8c49f','#d99974'].forEach((v,j)=>armTone.addColorStop([0,.16,.45,.8,1][j],v))
   const fore=left?'M768 734 Q778 818 822 943 L865 933 Q843 837 839 731Z':'M1224 744 Q1216 816 1185 928 L1227 943 Q1286 821 1297 745Z'
   if(coat)shape(g,fore,armTone)
   else {
    const path=left?'M781 491 Q774 587 764 680 Q759 710 769 750 Q781 824 822 943 L865 933 Q839 811 852 695 L867 503Z':'M1217 505 L1229 692 Q1220 811 1185 928 L1227 943 Q1303 787 1312 688 L1309 509Z'
    g.clearRect(x0,310,300,920)
    shape(g,path,armTone)
   }
   const tmp=ctx(x0,310,300,920)
   // Align the carpus and middle metacarpal along the forearm axis.
   const mid=left?332:471, dir=left?1:-1
   tmp.save()
   tmp.translate(wrist,930)
   tmp.rotate(left?-.115:.205)
   tmp.scale(.89,.88)
   tmp.translate(-mid,-253)
   const bounds=left?'M304 205 H361 L365 268 L392 315 V457 H295 V287 L305 270Z':'M440 205 H501 L507 305 V457 H409 V315 L440 266Z'
   cut(tmp,bounds,()=>tmp.drawImage(atlas,0,0))
   tmp.restore()
   // Match each palm to the adjacent forearm before adding the watch.
   const pixels=tmp.getImageData(0,580,300,270),rgba=pixels.data
   const sample=g.getImageData(wrist-8-x0,594,16,10).data
   const median=(a,k)=>Array.from(a.filter((v,i)=>i%4===k&&a[i-k+3]>230)).sort((a,b)=>a-b)
   const palm=tmp.getImageData(wrist-8-x0,612,16,10).data
   const delta=[0,1,2].map(k=>{
    const a=median(sample,k),b=median(palm,k)
    return a.length&&b.length?Math.max(-18,Math.min(24,a[a.length>>1]-b[b.length>>1])):0
   })
   for(let j=0;j<rgba.length;j+=4){
    if(!rgba[j+3])continue
    const strength=Math.min(1,Math.max(0,(rgba[j]-85)/125))
    for(let k=0;k<3;k++)rgba[j+k]+=delta[k]*strength
   }
   tmp.putImageData(pixels,0,580)
   tmp.globalCompositeOperation='destination-in'
   const fade=tmp.createLinearGradient(0,899,0,932);fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000')
   tmp.fillStyle=fade;tmp.fillRect(x0,890,300,330)
   g.drawImage(tmp.canvas,x0,310)
   if(coat){
    cut(g,left?'M700 310H904V755L845 757 Q808 718 772 761 L770 798 L700 810Z':'M1120 310 H1370 V832 L1294 822 Q1295 765 1242 760 Q1220 763 1206 793 L1120 795Z',()=>g.drawImage(arm,l.x,l.y))
   }
   if(!left){
    g.save();g.translate(wrist,924);g.rotate(-.06);g.scale(.83,.9)
    cut(g,'M-34 -12 Q-16 -20 25 -12 Q43 -25 44 5 Q43 37 22 28 L16 18 Q-13 9 -36 9Z',()=>g.drawImage(arm,-60,-554))
    g.restore()
   }
   model.limbs.arms.find(a=>a.side===(left?-1:1)).tip=[wrist+dir*23,1030]
  }
  if(!coat){
   // Put the corresponding sleeve in front of the upper arm, following the same rig.
   cut(g,left?'M754 455 H863 L877 578 H754Z':'M1214 455 H1327 V572 H1214Z',()=>{
    g.drawImage(atlas,0,50,305,414,760,280,568,616)
   })
  }
  await replace(i,g,x0,310)
 }
 if(pocket){
  // Bake the pocket rims, jacket, watch and arms into one continuous torso mesh.
  // Keep a strip of trouser overlap so the leg mesh cannot open a seam.
  const torso=ctx(666,252,750,804)
  for(const i of [4,5,6,7,8,9]){
   const layer=layers[i],img=await original(i)
   torso.drawImage(img,layer.x,layer.y)
   if(i===5){
    const lower=ctx(780,1012,452,1032)
    lower.drawImage(img,layer.x,layer.y)
    await replace(i,lower,780,1012)
   }
   img.close()
  }
  await replace(6,torso,666,252)
  for(const i of [4,7,8,9]){
   const l=layers[i]
   await replace(i,ctx(0,0,l.w,l.h),l.x,l.y)
   delete l.limbSide
   l.path='上半身'
   l.name='spare_'+i
  }
  model.limbs.arms=[]
 }
 let offset=0
 layers.forEach((l,i)=>{l.off=offset;l.len=parts[i].byteLength;offset+=l.len})
 const head=new TextEncoder().encode(JSON.stringify(model)),prefix=bytes.slice(0,8)
 new DataView(prefix).setUint32(4,head.length,true)
 return new Blob([prefix,head,...parts]).arrayBuffer()
}