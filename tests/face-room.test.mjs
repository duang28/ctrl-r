import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createFaceRoom,readRoom} from '../site/online/face-room.mjs'
import {createMatch} from '../site/online/match.mjs'

function fixture(route) {
  let time=1000,state
  const room=createFaceRoom(()=>time,m=>{
    state=readRoom(m)
    assert.ok(state,'host publishes a valid two-seat state')
  },undefined,route)
  const send=(slot,type,extra={})=>room.receive(slot,{type,revision:state.revision,round:state.round,...extra})
  function start() {
    assert.ok(send(0,'ready',{ready:true}))
    assert.ok(send(1,'ready',{ready:true}))
    assert.ok(send(0,'start'))
  }
  room.refresh()
  return {room,send,start,get state(){return state},tick(ms){time+=ms;room.tick()}}
}
test('direct races always begin with two humans, one casual lap and no service invitations',()=>{
  const f=fixture()
  assert.deepEqual(f.state.rules,{route:'port',level:'casual',laps:1})
  assert.deepEqual(f.state.grid,[true,true,false,false])
  assert.equal(f.state.players.filter(Boolean).length,2)
  assert.equal(f.state.invite,undefined)
  assert.ok(!f.send(1,'rules',{rules:{route:'lake',laps:3,level:'expert'}}))
  assert.ok(!f.send(0,'rules',{rules:{route:'unknown',laps:1,level:'standard'}}))
  assert.ok(!f.send(0,'start'))
  assert.ok(!f.send(2,'ready',{ready:true}))
  assert.ok(f.send(0,'ready',{ready:true}))
  assert.ok(f.send(0,'rules',{rules:{route:'lake',laps:2,level:'standard',manual:true}}))
  assert.deepEqual(f.state.rules,{route:'lake',laps:2,level:'standard'})
  assert.ok(!f.state.players[0].ready)
  assert.ok(!f.send(1,'ready',{ready:true,revision:1}))
  assert.ok(!f.send(1,'start'))
  f.start()
  assert.equal(f.state.phase,'loading')
  assert.ok(!f.send(1,'loaded',{round:0}))
  assert.ok(f.send(0,'loaded'))
  assert.ok(f.send(1,'background',{hidden:true}))
  assert.ok(f.send(1,'loaded'))
  assert.equal(f.state.phase,'loading')
  assert.ok(f.send(1,'background',{hidden:false}))
  assert.equal(f.state.phase,'race')
  assert.equal(f.state.green-f.state.now,3750)
})
test('cancelled and timed-out grids return to a fresh readiness barrier',()=>{
  const f=fixture()
  f.start()
  assert.ok(f.send(1,'cancel'))
  assert.equal(f.state.phase,'lobby')
  assert.equal(f.state.reason,'loading')
  f.start()
  assert.equal(f.state.round,2)
  assert.ok(!f.send(0,'loaded',{round:1}))
  f.tick(60001)
  assert.equal(f.state.phase,'lobby')
  assert.equal(f.state.revision,3)
  assert.ok(!f.state.players[0].ready)
})
test('temporary loss and a hidden host freeze the countdown, a guest away only requests autopilot',()=>{
  const f=fixture()
  f.start()
  f.send(0,'loaded')
  f.send(1,'loaded')
  const green=f.state.green
  f.send(1,'background',{hidden:true})
  assert.ok(f.state.players[1].away&&!f.state.hold)
  f.send(1,'background',{hidden:false})
  f.send(0,'background',{hidden:true})
  assert.ok(f.state.hold)
  f.tick(1200)
  f.room.pause(true)
  f.send(0,'background',{hidden:false})
  assert.ok(f.state.hold)
  f.tick(600)
  f.room.pause(false)
  assert.equal(f.state.green,green+1800)
  assert.equal(f.state.hold,false)
  f.send(0,'away',{away:true})
  assert.ok(f.state.players[0].away&&!f.state.hold)
})
test('the existing referee alone supplies the final ranking and both votes are needed to replay',()=>{
  const f=fixture()
  f.start()
  f.send(0,'loaded')
  f.send(1,'loaded')
  const {rules,grid,round}=f.state
  const race=createMatch(rules,grid,round)
  for(let seq=1;!race.result&&seq<=33000;seq++) {
    if(seq%5===1)for(const slot of [0,1])race.input(slot,{type:'input',round,seq,tick:race.tick,mask:1})
    race.step()
  }
  const rows=race.result
  assert.ok(rows?.filter(r=>r.slot<2).every(r=>r.time>0&&!r.assisted))
  assert.ok(!f.send(1,'finish',{rows}))
  assert.ok(!f.send(0,'finish',{rows:rows.slice(1)}))
  assert.ok(f.send(0,'finish',{rows:rows.slice().reverse()}))
  assert.deepEqual(f.state.result,rows)
  assert.equal(f.state.phase,'finished')
  assert.ok(!f.send(0,'again',{round:round-1}))
  assert.ok(f.send(1,'again'))
  assert.equal(f.state.phase,'finished')
  assert.ok(!f.send(1,'again'))
  assert.ok(f.send(0,'again'))
  assert.equal(f.state.phase,'lobby')
  assert.equal(f.state.result,null)
  assert.deepEqual(f.state.rules,rules)
  f.start()
  assert.equal(f.state.round,round+1)
})
test('a guest rejects bad state and never passes unrelated remote room controls to the UI',()=>{
  const {state}=fixture()
  for(const diff of [{type:'rooms'},{phase:'other'},{hold:1},{players:[]},{players:Array(4).fill(state.players[0])},
    {players:[null,null,null,null]},{round:-1},{revision:0},{rules:{route:'port',laps:0,level:'expert'}},
    {phase:'finished',round:1,result:[]},{phase:'race',round:1,green:1e12},{grid:[true,true,true,true]}])
    assert.equal(readRoom({...state,...diff}),null)
  const direct=readRoom({...state,public:true,invite:{token:'x'},pending:{},standings:{}})
  assert.deepEqual(direct,state)
  assert.equal(readRoom({...state,phase:'loading',round:3},state),null)
  assert.equal(readRoom({...state,rules:{...state.rules,laps:2}},state),null)
  assert.equal(readRoom(state,{...state,revision:2}),null)
  assert.equal(readRoom({...state,now:1},state),null)
  assert.equal(readRoom({...state,round:1},state),null)
  assert.equal(readRoom({...state,phase:'loading',round:1,revision:2},state),null)
  const loading=readRoom({...state,phase:'loading',round:1},state)
  assert.ok(loading)
  assert.equal(readRoom({...loading,phase:'lobby'},loading),null)
  assert.ok(readRoom({...loading,phase:'lobby',revision:2},loading))
})

test('all six host tracks synchronize and validate the exact finish distance',()=>{
  for(const [route,length] of Object.entries({central:1860,crossing:7200,xuhui:5600,bund:4800,lake:8000,port:4200})){
    const f=fixture(route)
    const before=f.state
    assert.equal(before.rules.route,route)
    assert.ok(!f.send(1,'rules',{rules:{...before.rules,route:'lake'}}))
    if(route==='crossing')assert.ok(!f.send(0,'rules',{rules:{...before.rules,laps:2}}))
    const laps=route==='crossing'?1:2
    assert.ok(f.send(0,'rules',{rules:{route,laps,level:'casual'}}))
    assert.equal(readRoom(f.state,before).rules.route,route)
    f.start()
    f.send(0,'loaded')
    f.send(1,'loaded')
    const {rules,grid,round}=f.state
    const race=createMatch(rules,grid,round)
    for(let i=0;i<530;i++)race.step()
    assert.ok(race.frame().cars.flat().every(Number.isFinite))
    const rows=[0,1,2,3].map(slot=>({slot,time:160+slot,metres:length*laps,assisted:false}))
    assert.ok(!f.send(0,'finish',{rows:rows.map(r=>({...r,metres:r.metres+1}))}))
    assert.ok(f.send(0,'finish',{rows}))
    assert.deepEqual(f.state.result,rows)
  }
})
test('a map change invalidates previous readiness and honours only the latest host revision',()=>{
  const f=fixture('lake'),before=f.state
  for(const i of [0,1])f.send(i,'ready',{ready:true})
  f.send(0,'rules',{rules:{route:'central',laps:1,level:'casual'}})
  for(const i of [0,1])f.send(i,'ready',{ready:true,revision:before.revision})
  assert.ok(f.state.players.slice(0,2).every(p=>!p.ready))
  assert.equal(f.state.rules.route,'central')
  f.start()
  assert.equal(f.state.phase,'loading')
})
