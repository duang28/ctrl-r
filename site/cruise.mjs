// Free drive uses one sparse, same-direction stream across the outside lanes. The middle stays available for passing.
// Keep absolute stations across lap boundaries so a car never jumps at the seam.
const clamp=(a,l,h)=>Math.min(h,Math.max(a,l))
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const fleets={
 lake:[
  ['sedan',0x93b8c8,15],['coupe',0xf5aa34,23],['sedan',0x38516b,17],
  ['sedan',0xdfd9ce,16],['sedan',0x832630,15],['coupe',0x3776c3,25]
 ],
 hk:[
  ['taxi',0xce2026,14],['bus',0xdba44d,12],['sedan',0x314664,16],
  ['taxi',0xd62228,13],['sedan',0xe7e5dc,17],['bus',0xb7322d,12]
 ],
 sh:[
  ['saloon',0x343147,16],['coupe',0xe4ae63,23],['saloon',0xe7e8e9,18],
  ['saloon',0x193044,17],['coupe',0x9f2e42,22],['sedan',0x847374,16]
 ]
}
// Metres between groups. Leave clear stretches between pairs of tail lights.
const spacing={lake:[365,536,224,585,326,452],hk:[180,260,142,322,138,202],sh:[217,357,172,365,205,320]}
export const trafficKey='ctrl-r.free.traffic'

// Fade only when paths overlap. A side-by-side pass should stay fully visible.
export function passVisibility(car,gap,lateral){
 const along=ease((Math.abs(gap)-car.half-2.65)/6)
 const across=ease((Math.abs(lateral)-(car.kind==='bus'?2.32:2.1))/.85)
 return Math.max(along,across)
}
export function createCruise(route,station,obstacles){
 const city=route.hk?'hk':route.sh?'sh':'lake',lane=route.hk?-1:1
 const gaps=spacing[city],fleet=fleets[city]
 let blocks=obstacles.filter(e=>e.kind==='block'),serial=0
 const cars=[]
 function laneAt(d,side){
  let width=4.78
  for(const b of blocks){
   let offset=d-b.d
   if(!route.sprint)offset-=route.L*Math.round(offset/route.L)
   if(Math.abs(offset)>74 || side*b.x<=0)continue
   const inner=b.x*side-b.half
   width-=ease((74-Math.abs(offset))/61)*Math.max(0,4.78-inner+1.59)
  }
  return side*width
 }
 function append(d){
  if(route.sprint&&d>=route.L-15)return false
  const i=serial++,side=i%2?-lane:lane
  const [kind,paint,speed]=fleet[i%fleet.length]
  const half=kind==='bus'?4.75:kind==='saloon'?2.53:2.33
  const pace=Math.min(18,speed)
  cars.push({id:'road-'+i,dir:1,kind,paint,half,side,d,x:laneAt(d,side),pace,vel:pace,
   braking:false,turn:0,passing:false,progress:0})
  return true
 }
 // Spawn beyond the fog and keep absolute stations through the lap seam.
 function fill(d){
  // Re-seed out of sight after waiting at the roadside.
  if(cars.length && cars[0].d>d+750)cars.length=0
  if(!cars.length&&!append(d+(serial?355:city==='hk'?75:94)))return
  while(cars[cars.length-1].d<d+355){
   if(!append(cars[cars.length-1].d+gaps[(serial-1)%gaps.length]))break
  }
 }
 fill(station)
 function step(dt,{d,next,x,vel}){
  let pass=null
  if(dt<=0)return {pass}
  for(let i=cars.length-1;i>=0;i--){
   const c=cars[i],gap=c.d-d
   const bend=Math.abs(route.sample(c.d+26).k)
   const targetLane=laneAt(c.d,c.side)
   const shift=Math.abs(laneAt(c.d+39,c.side)-targetLane)
   let target=Math.min(c.pace*(1-.26*ease(shift/3.5)),Math.sqrt(3.8/Math.max(.0001,bend)))
   // Keep slow traffic spaced apart even when the player parks or cruises slowly.
   const lead=cars[i+1]
   if(lead)target=Math.min(target,Math.max(0,lead.vel+(lead.d-c.d-105)*.22))
   const move=clamp(targetLane-c.x,-dt*3.9,dt*3.9)
   c.turn+=(Math.atan2(move,dt*Math.max(8,c.vel))-c.turn)*Math.min(1,dt*6)
   c.x+=move
   c.braking=c.vel>target+.65
   c.vel+=clamp(target-c.vel,-dt*7,dt*2.1)
   c.d+=c.vel*dt
   c.progress+=c.vel*dt
   const clear=c.half+2.52
   if(gap>clear+.8)c.passing=true
   if(c.passing&&next-c.d>clear){
    c.passing=false
    const relative=vel-c.vel
    if(relative>3&&vel>5){
     const amount=clamp(relative/48,.13,1)*clamp(1.22-Math.abs(x-c.x)*.105,.22,1)
     pass={amount,side:Math.sign(c.x-x)||c.side,overtake:true}
    }
   }
   if(c.d-d< -215||(route.sprint&&c.d>route.L+18))cars.splice(i,1)
  }
  fill(next)
  return {pass}
 }
 return {cars,step,layout(events){blocks=events.filter(e=>e.kind==='block')}}
}
