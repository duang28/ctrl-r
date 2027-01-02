import test from 'node:test'
import assert from 'node:assert/strict'
import {createCruise,passVisibility} from '../site/cruise.mjs'
import {coachwork} from '../site/city-cars.mjs'
import {layout} from '../site/challenges.mjs'
import {course} from '../site/course.mjs'
import {locateLights} from '../site/night-lights.mjs'

const keys=['lake','port','central','crossing','bund','xuhui']
function trip(key,speed,seconds,x=0){
 const route=course(false,key),road=createCruise(route,0,layout(key)),seen=new Set()
 let passes=0,opposing=0,d=0,lap=0,pool=0,brakes=0
 for(let frame=0;frame<seconds*90;frame++){
  const player={d,x,next:d+speed/90,vel:speed,dx:0}
  const {pass}=road.step(1/90,player)
  if(pass?.overtake)passes++
  else if(pass)opposing++
  assert.ok(player.next>=d && Number.isFinite(player.x) && Math.abs(player.x)<=6.68)
  d=player.next
  if(route.sprint&&d>=route.L)break
  if(d>=(lap+1)*route.L)road.layout(layout(key,++lap))
  pool=Math.max(pool,road.cars.length)
  for(const car of road.cars){
   assert.equal(car.dir,1)
   seen.add(car.kind)
   if(car.braking)brakes++
   assert.ok(Math.abs(car.x)<6.68&&Number.isFinite(car.turn)&&car.vel>=0)
   if(route.sprint)assert.ok(car.d<=route.L+18)
  }
 }
 return {seen,passes,opposing,d,pool,brakes,lap}
}
test('city fleets stay on the local driving side and start outside the blind spot',()=>{
 for(const key of keys){
  const route=course(false,key)
  for(const start of [0,route.practice??0]){
   const road=createCruise(route,start,layout(key))
   assert.ok(road.cars.length>=2)
   for(const car of road.cars){
    assert.ok(Math.abs(car.d-start)>=55)
    if(!start&&car===road.cars[0])assert.equal(Math.sign(car.x),route.hk?-1:1)
   }
  }
 }
})
test('separate city fleets, same-direction overtakes, long-run and sprint continuity',()=>{
 const [lake,port,hk,crossing,bund,xuhui]=keys.map(key=>trip(key,52,182))
 for(const run of [lake,port,hk,crossing,bund,xuhui]){
  assert.ok(run.passes>3&&run.opposing===0)
  assert.ok(run.pool<=6)
 }
 assert.ok(hk.brakes>0)
 assert.ok(hk.passes>bund.passes&&bund.passes>lake.passes)
 assert.ok(hk.seen.has('taxi')&&hk.seen.has('bus')&&crossing.seen.has('bus'))
 assert.ok(!lake.seen.has('bus')&&lake.seen.has('coupe')&&bund.seen.has('saloon'))
 assert.ok(lake.lap>0&&hk.lap>1&&crossing.lap===0)
})
test('waiting at the roadside cannot accumulate an unbounded stream or score a pass',()=>{
 for(const key of ['central','bund','lake']){
  const run=trip(key,0,270,key==='central'?-4.7:4.7)
  assert.ok(run.pool<=6)
  assert.equal(run.passes+run.opposing,0)
 }
})
test('sparse encounters at 144 km/h, with no oncoming vehicles',()=>{
 for(const key of keys){
  const {passes,opposing}=trip(key,40,60)
  assert.ok(passes>=3&&passes<=9,key)
  assert.equal(opposing,0)
 }
})
test('passing directly through a car never alters steering, velocity or progress',()=>{
 for(const key of keys){
  const road=createCruise(course(false,key),0,layout(key))
  const car=road.cars[0]
  let count=0,overlap=false
  for(let d=car.d-30,end=d+100;d<end;d+=70/90){
   const player=Object.freeze({d,next:d+70/90,x:car.x,vel:70,dx:.02})
   const {hit,pass}=road.step(1/90,player)
   assert.ok(!hit)
   if(Math.abs(d-car.d)<.5)overlap=true
   if(pass?.overtake)count++
  }
  assert.ok(overlap)
  assert.equal(count,1)
 }
})
test('hide a road car during overlap, retain adjacent traffic and restore after passing',()=>{
 for(const car of [{kind:'sedan',half:2.33},{kind:'bus',half:4.75}]){
  assert.equal(passVisibility(car,0,0),0)
  assert.equal(passVisibility(car,0,4.78),1)
  let prev=0
  for(let gap=0;gap<20;gap+=.25){
   const v=passVisibility(car,gap,0)
   assert.ok(v>=prev&&v<=1&&v-prev<.1)
   assert.equal(v,passVisibility(car,-gap,0))
   prev=v
  }
  assert.equal(prev,1)
 }
})
test('street vehicle meshes have finite vertices, wheel hubs, lamps and valid indices',()=>{
 for(const kind of ['sedan','taxi','saloon','bus','coupe']){
  const {positions,indices,details,hubs}=coachwork(kind)
  assert.ok(positions.every(Number.isFinite)&&indices.every(i=>i<positions.length/3))
  assert.ok(details.includes(4)&&details.includes(5)&&hubs.some(v=>v>0))
  assert.equal(details.length,positions.length/3)
  assert.equal(hubs.length,details.length*2)
  for(const lamp of [4,5]){
   const lamps=details.flatMap((v,i)=>v===lamp?[i]:[])
   assert.ok(lamps.every(i=>hubs[2*i+1]===0),'lamps must not roll with wheels')
   assert.ok(lamps.some(i=>positions[3*i]>0)&&lamps.some(i=>positions[3*i]<0))
  }
  assert.ok(indices.length<12000)
 }
})
test('wet-road lighting reverses for oncoming vehicles and follows braking',()=>{
 const route=course(false,'lake')
 const lights={beams:{value:[]},rearLight:{value:[]},beamCount:{}}
 locateLights(lights,{rotation:{y:0},position:{x:0,z:0}},false,0,
  [{d:35,x:4.7,dir:1,turn:0,braking:true},{d:55,x:-4.7,dir:-1,turn:0}],route,0,true)
 assert.equal(lights.beamCount.value,3)
 assert.equal(lights.rearLight.value[1],1)
 assert.ok(lights.beams.value[6]>.99&&lights.beams.value[10]<-.99)
})
