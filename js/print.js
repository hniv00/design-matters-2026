// The art director's contact sheet. Use the actual trim of each photograph.
const trims={
 bikes:[10,45,300,259],'yellow-pumpkin':[322,31,293,276],'red-pumpkin':[629,45,304,258],'heart-hut':[945,44,302,265],
 oni:[68,320,191,308],'ogi-cat':[340,321,226,311],'port-cat':[627,349,312,268],vending:[993,325,213,303],
 lighthouse:[31,631,267,322],torii:[312,666,308,276],'old-olive':[612,637,327,310],tea:[939,661,310,282],
 bike:[7,994,306,222],boat:[315,1041,314,151],boot:[641,1003,297,207],can:[1020,974,170,260]
}
export const objects=()=>document.getElementById('objects')
export function drawObject(c,id,x,y,w,h){
 const frame=trims[id]
 c.drawImage(objects(),...frame,x,y,w,h||w*frame[3]/frame[2])
}
export function printIcons(root){
 const render=()=>{
  for(const el of root.querySelectorAll('[data-art]')){
   const id=el.dataset.art
   el.width=trims[id][2];el.height=trims[id][3]
   drawObject(el.getContext('2d'),id,0,0,el.width)
  }
 }
 if(objects().naturalWidth)render()
 else objects().addEventListener('load',render,{once:true})
}

export function seaTile(photo){
 const tile=document.createElement('canvas')
 tile.width=136;tile.height=68
 const c=tile.getContext('2d')
 c.drawImage(photo,649,1096,68,34,0,0,68,34)
 c.scale(-1,1);c.drawImage(tile,0,0,68,34,-136,0,68,34)
 c.scale(-1,-1);c.drawImage(tile,0,0,136,34,0,-68,136,34)
 return tile
}
export function printWorld(photo,ocean){
 const tile=seaTile(photo)
 ocean.style.backgroundImage='url('+tile.toDataURL()+')'
 ocean.closest('#app').style.setProperty('--ocean',ocean.style.backgroundImage)
}
