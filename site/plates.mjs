// Keep editor styles isolated from the driving HUD and friend dialogs.
const template = `<style>
*{box-sizing:border-box}:host{color-scheme:dark;font:15px/1.4 -apple-system,BlinkMacSystemFont,"PingFang SC",system-ui,sans-serif;color:#fbfaff}
button,input{font:inherit;color:inherit;-webkit-appearance:none;appearance:none}button{cursor:pointer;font-weight:650;border:0;background:none;padding:0;touch-action:manipulation}
button:focus-visible,input:focus-visible{outline:2px solid #cbb1ff;outline-offset:3px}button:hover{filter:brightness(1.14)}button:active{transform:scale(.98)}button:disabled{opacity:.45;cursor:default}
a{color:#ddceff;text-decoration:none}h1,h2,h3,p{margin:0}header,.row,nav,.switch,.foot,.swatches{display:flex;align-items:center;justify-content:space-between;gap:10px}
nav,.glass,.close,.switch{border:1px solid #eeefff42;background:linear-gradient(160deg,#afbdda36,#292c443a 50%,#8e7abb3b);box-shadow:inset 0 1px 3px #ffffff29,inset 0 -2px 7px #a992fc22,0 2px 8px #05030a44;border-radius:100px}
nav{gap:0;padding:4px;max-width:100%}nav button,.switch button{padding:11px 18px;white-space:nowrap;border-radius:100px;font-size:14px}
[aria-pressed=true]{background:linear-gradient(151deg,#fff 0%,#dce7ff 36%,#dac9ff 70%,#ae8ceb);color:#17132a;box-shadow:inset 0 1px 4px white,0 1px 15px #b694f459}
.panel,.editor{border:1px solid #fff3;border-radius:22px;background:linear-gradient(129deg,#302640db,#17152ad9 62%,#130f21eb);box-shadow:inset 0 1px 2px #eef1ff27,0 19px 60px #04030d75;backdrop-filter:blur(28px) saturate(125%);-webkit-backdrop-filter:blur(28px) saturate(125%);padding:19px}
h2{font-size:20px;letter-spacing:-.02em}.close{width:37px;height:37px;font:400 25px/33px sans-serif}
.editor{width:min(392px,100%);padding:22px;max-width:100%;min-width:0}.editor small{font-size:13px;display:block;margin-top:2px}
.plate{width:min(85%,260px);aspect-ratio:3/1;position:relative;display:grid;padding:4px;border-radius:8px;background:linear-gradient(155deg,#bbbcc5,#404760 30%,#dcdfde 68%,#555763);font-size:37px;box-shadow:0 7px 16px #05061499,0 1px 0 #fff8 inset;--stone:6px}
#preview{margin:19px auto 24px;container-type:inline-size}
.face{display:flex;align-items:center;justify-content:center;gap:1%;flex-direction:column;line-height:1;position:relative;background:linear-gradient(150deg,#1851bd,#0a2d86 75%,#193893);border-radius:5px;border:2px solid #f3f5f6;color:white;font-family:'Arial Narrow','PingFang SC',sans-serif;font-weight:700;letter-spacing:.015em}
.letter{white-space:nowrap;transform:scaleX(.91)}#preview .letter{font-size:16cqw}
.tag .face{background:linear-gradient(145deg,#f4f3e8,#d6d9d3);border-color:#ebece3;color:#273137;font-weight:600}.tag .letter{font-style:italic}
.brand{font:700 4.3cqw/1.35 Arial,sans-serif;letter-spacing:.18em;margin-bottom:1%}.brand:empty{display:none}
.gem{background:conic-gradient(from 45deg,#aca5e1,#fff 14%,#9ca5c7 28%,#e7f1ff 44%,#fff 51%,#9483af 72%,#e5d9ff 90%,#aca5e1) 0 0/var(--stone) var(--stone);box-shadow:0 0 20px #e9cdff6e,0 0 0 1px #e7d9ff;padding:6px}
.gem:before,.gem:after{content:"";position:absolute;z-index:1;background:white;clip-path:polygon(50% 0,56% 42%,100% 50%,56% 56%,50% 100%,43% 56%,0 50%,43% 43%);width:30px;height:30px;top:-13px;left:18%}.gem:after{top:auto;left:auto;bottom:-9px;right:12%;width:21px;height:21px}
label,legend{font-size:14px;font-weight:600;color:#d7d4e8;display:block;margin:0 0 8px}input{width:100%;min-width:0;background:#0b0b19a3;border:1px solid #ffffff36;border-radius:13px;padding:12px 14px;font-size:17px;color:white;font-weight:600;letter-spacing:.05em}
#clear{font-size:13px;color:#dccbff;margin-bottom:8px}.switch{display:grid;grid-template-columns:1fr 1fr;gap:0;padding:3px}.switch button{padding:9px 3px}
fieldset{margin:15px 0 19px;border:none;padding:0;min-width:0}.foot button{flex:1;min-height:46px;font-size:16px;border-radius:60px}
#modal{--accent-ink:#21192e;--accent-glass:linear-gradient(160deg,#fff,#e1cffd 60%,#c7a4f8)}
.apply{color:var(--accent-ink);background:var(--accent-glass);box-shadow:0 0 14px #ae7cf145,inset 0 1px 2px white}
dialog{border:0;background:none;padding:0;color:white;max-width:94vw;width:392px;max-height:94dvh;border-radius:22px}
dialog::backdrop{background:#050614a8;backdrop-filter:blur(9px)}
.editor{background-color:#121026ed}
#preview{--stone:7px}.photo .gem{padding:2px;--stone:3px}
#modal .switch{
 --slot:0;isolation:isolate;position:relative;display:grid;grid-template-columns:repeat(3,1fr);padding:4px;gap:0;
 background:radial-gradient(ellipse 64% 120% at 14% -48%,#d6dfff56,transparent 78%),
  radial-gradient(ellipse 60% 85% at 90% 128%,#c1abff52,transparent 75%),
  linear-gradient(120deg,#adabff15 12%,#f7fdff18 19%,transparent 31%,transparent 62%,#fff1 71%,transparent 79%),
  linear-gradient(176deg,#403956aa,#201b35c9 58%,#332948aa);
 border:0;box-shadow:inset 0 1px 1px #fcffff40,inset 0 4px 8px -3px #e4dbff66,
  inset 0 -1px 1.5px #d9ceff50,inset 0 -4px 9px -3px #ac96ff55,inset 0 -6px 8px -1px #100d2185,0 5px 13px -2px #09041070;
}
#modal .switch::after{
 content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;
 background:linear-gradient(139deg,#fff,#e5e6ffdf 9%,#d9ceff2b 26%,#fafdff77 39%,#dfd8ff47 53%,#c9c6f722 73%,#b39cffcf 93%,#ffffffed);
 -webkit-mask:linear-gradient(white 0 0) content-box,linear-gradient(white 0 0);-webkit-mask-composite:xor;mask-composite:exclude;
}
#modal .switch::before{
 content:"";position:absolute;left:4px;width:calc((100% - 8px)/3);inset-block:4px;box-sizing:border-box;
 border-radius:99px;border:1px solid #f4efff9e;pointer-events:none;
 background:radial-gradient(ellipse 39% 11% at 33% 4%,#fffffffa,#fff0),
  radial-gradient(ellipse 47% 17% at 68% 101%,#fff,#fff0),
  radial-gradient(ellipse 48% 80% at 18% 120%,#99dcffb5,transparent 90%),
  linear-gradient(126deg,#cee0ffc2,#e3ddffc9 21%,#faf1ffdf 39%,#eedaffc2 63%,#aba0f4cf 99%);
 box-shadow:inset 0 1px 2px #fffe,inset 0 -1px 1px #ffffff89,inset -1px -4px 4px #af89ff9c,0 2px 5px #0005,0 0 12px #a68bff4d;
 transform:translateX(calc(100% * var(--slot)));z-index:-1
}
#modal .switch button{font-weight:700;min-height:38px;padding:0;font-size:15px;letter-spacing:.04em;color:#fcfaff;background:none;box-shadow:none;outline-offset:-2px}
#modal .switch button[aria-pressed=true]{color:#160f29;filter:none}
#modal .switch button[aria-pressed=false]:hover{color:#eee5ff}
@media(prefers-reduced-motion:no-preference){#modal[open] .switch::before{transition:transform .24s cubic-bezier(.22,.76,.22,1)}}
#plateStage{display:grid;place-items:center;min-height:142px;margin:8px auto 10px}
#pair{width:min(100%,288px);display:grid;gap:10px;container-type:inline-size}
#pair div{display:grid;grid-template-columns:34px 1fr;align-items:center;gap:9px;color:#c9c5dc;font-size:13px;white-space:nowrap}
#pair strong,.hk .face{color:#111013;font-family:"Helvetica Neue",Arial,sans-serif;font-weight:750;font-variant-numeric:tabular-nums;letter-spacing:.045em;background:linear-gradient(168deg,#ffdc4c,#ffbc05);border-color:#f6bb0a}
#pair strong{display:flex;align-items:center;justify-content:center;height:clamp(40px,18cqw,51px);border-radius:5px;font-size:clamp(21px,11.6cqw,33px);box-shadow:inset 0 1px 1px #ffffffd0,inset 0 -1px 2px #07061545,0 0 0 2px #11101c,0 4px 9px #0a091764;line-height:1}
#pair strong:first-letter{font-size:inherit}
#pair #front{background:linear-gradient(165deg,#fff,#e6e8ec)}
#pair.long strong{font-size:10cqw}
#modal .editor{width:100%}
#modal{width:404px}
#modal #preview{margin:0}
#modal #preview.rx{aspect-ratio:2/1;width:min(68%,221px);padding:3px}
#modal #preview.rx .letter{font-size:23cqw}
#modal #preview.rx .brand{font-size:6cqw;margin-bottom:3%}
#modal #preview.rx .face{color:#183e37;background:linear-gradient(157deg,#fffef5,#e5e6dd)}
#modal #preview.rx .brand{letter-spacing:.14em}
#modal #preview.rx.gem{padding:6px}
#modal #preview .face{min-width:0}
#modal #preview .letter{max-width:100%;text-align:center}
#modal .close{display:grid;place-items:center}
#restore,#clear{min-height:32px}
#modal .apply{font-weight:700}
#plateStage [hidden]{display:none!important}
@media(max-height:500px){
 #modal .editor{padding:12px 16px}
 #modal fieldset,#modal .foot{margin-top:8px}
 #modal #plateStage{min-height:100px;margin:4px auto}
 #pair{width:245px;gap:6px}
 #pair strong{height:41px}
 #modal #preview{max-width:224px}
 #modal .switch button{min-height:32px}
 #modal input{padding:8px 12px}
 #modal .foot button{min-height:40px}
}
@media(max-height:410px) and (min-width:580px){
 #modal{width:min(96vw,680px)}
 #modal .editor{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:18px}
 #modal .editor>.row:first-child,#modal fieldset{grid-column:1/-1}
 #modal #plateStage{grid-column:1;grid-row:3/6;width:100%;margin-top:10px}
 #modal .editor>.row:not(:first-child){margin-top:8px}
}
#restore{font-size:13px;color:#ddc8ff;font-weight:500}
#modal .foot{margin-top:22px}
#modal fieldset{margin:18px 0 0}

#modal .close{flex:none}
#modal .row h2{margin-right:auto}
#modal .row>div:first-child{margin-right:auto}
#modal legend{position:absolute;clip-path:inset(50%)}
:host{display:contents}
#modal{overscroll-behavior:contain;touch-action:pan-y}
#modal input{font-size:16px;touch-action:auto}
@media(max-height:500px){#modal .foot,#modal fieldset{margin-top:6px}}
</style><dialog id="modal" aria-labelledby="plateTitle"><form class="editor" id="editor"><div class="row"><div><h2 id="plateTitle">上牌</h2><small id="model"></small></div><button id="restore" type="button">恢复默认</button><button type="button" class="close" aria-label="取消编辑" id="cancel">×</button></div>
<fieldset>
<legend>车牌样式</legend>
<div class="switch">
<button type="button" id="plain">默认</button>
<button type="button" id="gem">水钻</button>
<button type="button" id="hk">港区</button>
</div>
</fieldset>
<div id="plateStage" aria-live="polite" aria-atomic="true">
 <div class="plate" id="preview"><div class="face"><span class="brand"></span><span class="letter"></span></div></div>
 <div id="pair" hidden><div>车头<strong id="front"></strong></div><div>车尾<strong id="back"></strong></div></div>
</div>
<div class="row"><label for="number">车牌内容</label><button id="clear" type="button">清空</button></div>
<input id="number" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="输入车牌号" maxlength="11" required>
<div class="foot"><button type="submit" class="apply">应用</button></div>
</form></dialog>`
export function createPlates({Mesh,Plane,Material,Texture,srgb,redraw}){
const host=document.createElement('div')
document.body.append(host)
const root=host.attachShadow({mode:'open'})
root.innerHTML=template
const $=s=>root.querySelector(s)
const trigger=document.getElementById('editPlate')
const cars=[
['458 Italia','苏E·QE688',''],
['SF90 Spider','SF90','FERRARI'],
['Huracán','Huracán','LAMBORGHINI'],
['Urus SE','沪G·LB113',''],
['RX-7 FD','RX-7','MAZDA　300']]
const hkExamples=['QE 688','SF 90','LP 610','LB 113','RX 7']
const original=i=>({value:cars[i][1],mode:i===3?'gem':'plain',hk:hkExamples[i]})
const saved=cars.map((_,i)=>{
 try{
   const old=JSON.parse(localStorage.getItem('ctrl-r-plate-'+i))
   if(old?.value && typeof old.value==='string' && old.value.length<=9 && typeof old.hk==='string' && old.hk.length<=8)return {...original(i),value:old.value,mode:['plain','gem','hk'].includes(old.mode)?old.mode:old.gem?'gem':'plain',hk:old.hk||hkExamples[i]}
 }catch{}
 return original(i)
})
const numberFor=data=>data.mode==='hk'?data.hk:data.value
let index=0,draft
const style=(b,on)=>b.setAttribute('aria-pressed',String(on))
function draw(el,data){
 const model=data.mode!=='hk' && cars[index][2] && data.value===cars[index][1]
 const text=numberFor(data)
 el.className='plate '+data.mode+(model?' tag':'')+(model&&index===4?' rx':'')
 el.querySelector('.brand').textContent=model?'• '+cars[index][2]+' •':''
 const letter=el.querySelector('.letter')
 letter.textContent=text||'—'
 const units=Array.from(text).reduce((a,ch)=>a+(/[一-鿿]/.test(ch)?1:/[MW]/.test(ch)?.9:/[ ·]/.test(ch)?.32:.69),0)
 letter.style.transform='scaleX('+Math.min(.99,(5.85)/Math.max(1,units))+')'
}
const all=s=>[...root.querySelectorAll(s)],modal=$('#modal')
const modes=all('.switch button')
function render(){
 const isHK=draft.mode==='hk'
 $('#preview').hidden=isHK
 $('#pair').hidden=!isHK
 if(isHK){
   $('#front').textContent=$('#back').textContent=draft.hk||'—'
   $('#pair').classList.toggle('long',draft.hk.length>=8)
 }else draw($('#preview'),draft)
 modes.forEach(b=>style(b,b.id===draft.mode))
 $('.switch').style.setProperty('--slot',modes.findIndex(b=>b.id===draft.mode))
 $('.apply').disabled=!numberFor(draft).trim()
}
function syncField(){
 const field=$('#number')
 field.placeholder=draft.mode==='hk'?'输入英文字母或数字':'输入车牌号'
 field.value=numberFor(draft)
 render()
}
function openEditor(){
 draft={...saved[index]}
 $('#model').textContent=cars[index][0]
 syncField()
 modal.showModal()
 modal.scrollTop=0
 $('#'+draft.mode).focus({preventScroll:true})
}
function closeEditor(){modal.close()}
$('#cancel').onclick=closeEditor
function readField(e){
 if(e.isComposing)return
 const field=e.target
 if(draft.mode==='hk'){
   const raw=field.value.toUpperCase().replace(/[^A-Z0-9 ]/g,'').replace(/ +/g,' ').trimStart().slice(0,8)
   if(raw!==field.value)field.value=raw
   draft.hk=raw.trim()
 }else{
   let raw=field.value.trim().replace(/[^0-9a-zA-ZÀ-ž一-鿿-]/g,'').slice(0,8)
   if(raw.toUpperCase()===cars[index][1].replace('·','').toUpperCase())raw=cars[index][1]
   else{
     raw=raw.toUpperCase()
     if(/^[一-鿿][A-Z]./.test(raw))raw=raw.slice(0,2)+'·'+raw.slice(2)
   }
   draft.value=raw
 }
 render()
}
$('#number').oninput=readField
$('#number').oncompositionend=readField
$('#number').onblur=()=>$('#number').value=numberFor(draft)
$('#clear').onclick=()=>{const f=$('#number');f.value='';readField({target:f});f.focus()}
$('#restore').onclick=()=>{draft=original(index);syncField()}
modes.forEach((b,i)=>{
 b.onclick=()=>{draft.mode=b.id;syncField()}
 b.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const next=modes[(i+(e.key==='ArrowLeft'?2:1))%3]
   next.focus();next.click()
 }
})
$('#editor').onsubmit=e=>{
 e.preventDefault()
 if(!numberFor(draft).trim())return
 draft.value ||= saved[index].value
 draft.hk ||= saved[index].hk
 saved[index]={...draft}

 try{localStorage.setItem('ctrl-r-plate-'+index,JSON.stringify(draft))}catch{}
 update(index)
 select(index)
 redraw()
 closeEditor()
}
for(const key of ['keydown','keyup','pointerdown','click'])modal.addEventListener(key,e=>e.stopPropagation())
function select(id){
 index=id
 trigger.querySelector('span').textContent=numberFor(saved[id])
}
trigger.onclick=openEditor
select(0)

// Local coordinates measured on each bumper. The garage and race copies
// share maps, so an edit doesn't require rebuilding the vehicle.
const mounts=[
 [[-2.273,.444,-.07],[2.255,.532,-.26],.44],
 [[-2.337,.445,0],[2.295,.475,0],.408],
 [[-2.282,.367,-.44],[2.296,.438,0],.43],
 [[-2.466,.566,-.045],[2.397,.582,-.22],.46],
 [[-1.796,.39,-.06],[2.111,.426,0],.292]
]
const maps=new Map()
function mount(parent,id){
 const [front,rear,width]=mounts[id]
 const pair=[front,rear].map(([x,y,tilt],i)=>{
  const canvas=document.createElement('canvas')
  canvas.width=768
  canvas.height=id===4&&i?384:256
  const map=new Texture(canvas)
  map.colorSpace=srgb
  map.anisotropy=4
  const material=new Material({map,toneMapped:false})
  material.name='custom-plate'
  const mesh=new Mesh(new Plane(width,width*canvas.height/canvas.width),material)
  mesh.rotation.order='YXZ'
  mesh.rotation.y=i?Math.PI/2:-Math.PI/2
  mesh.rotation.x=tilt
  mesh.position.set(x,y,0)
  parent.add(mesh)
  return map
 })
 maps.set(id,pair)
 update(id)
}
function update(id){
 const data=saved[id],hk=data.mode==='hk',gem=data.mode==='gem'
 const tag=!hk&&cars[id][2]&&data.value===cars[id][1]
 maps.get(id)?.forEach((map,rear)=>{
  const c=map.image.getContext('2d'),w=c.canvas.width,h=c.canvas.height
  c.fillStyle='#191927'
  c.fillRect(0,0,w,h)
  const inset=gem?23:10
  if(gem){
   const facets=['#fdfbff','#ccaefc','#a4b6ed','#fefcff','#dcd9fa','#887eb8','#fff','#c0c5eb']
   for(let y=0;y<h;y+=20)for(let x=0;x<w;x+=20){
    if(x>=20&&x<w-28&&y>=20&&y<h-28)continue
    for(let j=0;j<8;j++){
     c.fillStyle=facets[(j+x/10+y/20)%8]
     c.beginPath();c.moveTo(x+10,y+10)
     c.arc(x+10,y+10,11,j*Math.PI/4,(j+1)*Math.PI/4)
     c.fill()
    }
   }
  }
  c.fillStyle=hk?(rear?'#ffcb22':'#fafafa'):tag?'#eceee7':'#1144bb'
  c.fillRect(inset,inset,w-2*inset,h-2*inset)
  c.fillStyle=hk?'#100f12':tag?'#193831':'white'
  if(!hk&&!tag){c.strokeStyle='white';c.lineWidth=4;c.strokeRect(inset+6,inset+6,w-2*inset-12,h-2*inset-12)}
  c.textAlign='center'
  c.textBaseline='middle'
  if(tag){
   c.font='bold '+Math.round(h*.17)+'px Arial'
   c.fillText('•  '+cars[id][2]+'  •',w/2,h*.215,w*.8)
  }
  c.font='bold '+Math.round(h*(tag?.53:.69))+'px Arial, "PingFang SC", sans-serif'
  c.fillText(numberFor(data),w/2,h*(tag?.646:.54),w-2*inset-44)
  map.needsUpdate=true
 })
}
return {mount,select}
}
