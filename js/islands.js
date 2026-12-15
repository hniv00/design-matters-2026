// High-resolution plate coordinates. Each crop is drawn at source resolution.
const plates={
 museum:[22,0,1498,425],studio:[58,438,687,286],talks:[786,435,688,289],
 post:[50,744,635,271],info:[762,735,755,281]
}
export const placesImage=()=>document.getElementById('places')
export function buildingsIn(root){
 const paint=()=>{
  root.querySelectorAll('[data-building]').forEach(el=>{
   const r=plates[el.dataset.building]
   el.width=r[2];el.height=r[3]
   el.getContext('2d').drawImage(placesImage(),...r,0,0,r[2],r[3])
  })
 }
 if(placesImage().naturalWidth)paint()
 else placesImage().addEventListener('load',paint,{once:true})
}
const ground={
 studio:[-153,2,305,127],talks:[-162,4,326,137],museum:[636,481,544,155],
 post:[-149,1,295,126],info:[-158,4,316,118]
}
function torn(poly){
 let seed=737
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296-.5}
 let d='M'+poly[0].join(' ')
 function cut(a,b){
  const [x,y]=a,dx=b[0]-x,dy=b[1]-y,len=Math.hypot(dx,dy)
  if(len<2.6){d+='L'+b.map(v=>v.toFixed(1)).join(' ');return}
  const jitter=rand()*Math.min(.4,12/len)
  const m=[x+dx/2+dy*jitter,y+dy/2-dx*jitter]
  cut(a,m);cut(m,b)
 }
 poly.forEach((v,i)=>cut(v,poly[(i+1)%poly.length]))
 return d+'Z'
}
const routes=[
 'M628 32 C685 168 793 84 736 304 M1186 133 C1251 220 1076 187 1122 360 M864 738 C775 881 618 749 610 952 M913 740 C960 886 1235 790 1184 1012',
 'M318 241 C516 190 424 448 617 436 M1517 266 C1330 241 1409 485 1211 471 M357 838 C571 714 735 897 864 738 M901 743 C1075 891 1233 705 1491 858'
]
function harbour(){
 return '<g fill="#282521"><path d="M845 745L918 744 920 752 846 754Z M849 752h4v11h-4z M911 750h5v14h-5z M891 714h5v50h-5z M887 711h13v5h-13Z"/><path stroke="#b09b85" d="M846 747h71 M894 716v47"/></g>'+
 '<g class="tender" fill="#faf0dc" stroke="#181716" stroke-width="1"><path d="M714 736L825 735 814 749 725 751Z M728 725H804L810 735H726Z M750 717H796L800 725H743Z M770 716V704"/><path d="M731 730H804 M750 721H795" stroke-width="5" stroke-dasharray="4 2"/><path fill="#f7401b" stroke="none" d="M720 741L820 740 817 744 723 746Z M770 706L781 710H770Z"/><path stroke="#fff4e3" d="M703 752L830 751 M726 756H811"/></g>'
}
export function geography(coasts,offsets,bounds,wide){
 const [x,y,w,h]=bounds
 const islets=wide?[[907,110,1.3],[432,580,.68],[1363,634,.93],[1133,947,.84],[572,138,.79]]:[[460,164,1.05],[1324,777,.72],[932,1250,.91],[468,811,.86],[960,-126,.8]]
 let land=coasts.map(p=>'<path d="'+torn(p)+'"/>').join('')
 for(const [a,b,size] of islets){
  land+='<path d="'+torn([[0,0],[22,-7],[43,-17],[71,-10],[60,-2],[42,4],[33,2],[8,11]].map(([u,v])=>[a+u*size,b+v*size]))+'"/>'
 }
 const buildings=Object.entries(ground).map(([id,[a,b,d,e]],i)=>{
  const left=a-x+offsets[i][0],top=b-e-y+offsets[i][1]
  return '<canvas class="local-photo" data-building="'+id+'" style="left:'+left+'px;top:'+top+'px;width:'+d+'px;height:'+e+'px"></canvas>'
 })
 return '<svg class="sea" aria-hidden="true" viewBox="'+bounds.join(' ')+'"><path stroke="#fff2dc" stroke-width="3.7" fill="none" stroke-dasharray="14 10" d="'+routes[+wide]+'"/><g fill="#f8eddd">'+land+'</g>'+harbour()+'<g transform="translate(1147 510) skewY(-4)" fill="#291e19"><path d="M4 3H92L90 10H6ZM5 13H90L89 20H6ZM0 25H95V33H0ZM8 29H15L12 48H5ZM79 30H86L90 48H83Z"/><path stroke="#271e16" stroke-width="4" d="M11 3L13 28M83 3L81 28"/></g></svg>'+buildings.join('')
}
