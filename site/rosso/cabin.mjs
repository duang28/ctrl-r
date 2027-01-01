// PBR trim with filtered fabric and twill microstructure.
function finishCabin458(root,kit){
 const seen=new Set();
 root.traverse(o=>{
   if(!o.isMesh)return;
   o.userData.part=0;
   const m=o.material;
   if(seen.has(m))return;
   seen.add(m);
   m.side=2;
   const kind=m.name;
   m.customProgramCacheKey=()=> '458/'+kind;
   m.onBeforeCompile=g=>{
    g.vertexShader='varying vec3 trimPos;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrimPos=position;');
    g.uniforms.seatKit458=kit;
    g.fragmentShader='uniform float seatKit458; varying vec3 trimPos;\n'+g.fragmentShader.replace('#include <tonemapping_fragment>',`
     vec2 weave=vec2(trimPos.x+.58*trimPos.z,trimPos.y+.69*trimPos.z);
     float scale=length(fwidth(weave));
     float detail=1.-smoothstep(.001,.004,scale);
     float sheen=pow(max(0.,1.-abs(dot(normalize(normal),normalize(vViewPosition)))),3.);
     vec3 baseTrim=diffuseColor.rgb;
     vec3 softLight=vec3(dot(outgoingLight,vec3(.24,.58,.18)));
     outgoingLight=mix(outgoingLight,softLight,.49)*vec3(.23,.32,.43)+baseTrim*vec3(.48,.59,.78);
     ${/Giallo|Rosso/.test(kind)?'outgoingLight=baseTrim*(.56+.58*softLight);':''}
     ${/Recess|suede|Nappa/.test(kind)?'outgoingLight=min(outgoingLight,.013+baseTrim*2.7);':''}
     ${kind==='Carbon'?`
      // Two over, two under. Fade individual bundles before they alias.
      vec2 tw=weave*295.;
      float over=step(2.,mod(floor(tw.x)+floor(tw.y),4.));
      float tow=mix(fract(tw.x),fract(tw.y),over);
      float roll=sin(tow*3.14159);
      vec3 reflection=reflect(-normalize(vViewPosition),normalize(normal));
      float band=pow(max(.0,1.-abs(reflection.y-.22*reflection.x-.51)),8.);
      float thread=roll*(.54+.46*mix(.5+.5*reflection.x,.5-.5*reflection.y,over));
      outgoingLight=(outgoingLight*.59+baseTrim*.23)*(1.+(thread-.49)*detail);
      outgoingLight+=vec3(.055,.067,.081)*(sheen+.77*band);`:''}
     ${kind==='Titanium'?`
      vec3 ray458=reflect(-normalize(vViewPosition),normalize(normal));
      float highlight=pow(max(0.,1.-abs(ray458.y-.29*ray458.x-.42)),6.);
      float brush=sin(weave.y*3400.)*detail*.019;
      outgoingLight=mix(outgoingLight,vec3(.69,.74,.79)*(.12+.15*ray458.y+.53*highlight+.21*sheen+brush),.66);`:''}
     ${kind==='Seat insert'||kind==='Door inlay'?`
      float facing458=clamp(dot(normalize(normal),normalize(vec3(-.45,.8,1.))),0.,1.);
      float relief=clamp(softLight.r*.63,0.,.33)+.46*facing458+.26;
      outgoingLight=baseTrim*relief+vec3(.043,.031,.03)*sheen;
      float holes=1.-smoothstep(.1,.26,length(fract(weave*178.)-.5));
      outgoingLight*=1.-.64*holes*detail;`:''}
     ${/Nappa|suede|Wheel grip|Seat edge|Bridge leather/.test(kind)?`
       float wrap458=dot(normalize(normal),normalize(vec3(-.55,.81,.54)))*.45+.61;
       float pebble=fract(sin(dot(floor(weave*810.),vec2(12.43,3.57)))*23657.)-.5;
       float gloss458=pow(max(0.,dot(normalize(normal),normalize(normalize(vViewPosition)+vec3(-.51,.75,.26)))),18.);
       outgoingLight=baseTrim*(.32+wrap458)+min(vec3(.043),softLight*.13)+vec3(.049,.046,.047)*sheen;
       outgoingLight+=vec3(.033,.036,.042)*gloss458;
       outgoingLight*=1.+.29*detail*pebble;`:''}
     ${kind==='Contrast thread'?'outgoingLight=baseTrim*.83;':''}
     ${/^Rosso /.test(kind)?`
       vec3 nSeat=inverseTransformDirection(normalize(normal),viewMatrix);
       float keyLight=.5+.5*dot(nSeat,normalize(vec3(-.66,.71,.29)));
       float shade=mix(.67,1.,smoothstep(.28,.98,trimPos.y));
       float fibre=fract(sin(dot(floor(weave*1460.),vec2(52.23,12.75)))*35123.);
       float lateral=abs(abs(trimPos.x)-.352);
       float lumbar=1.-smoothstep(.515,.836,trimPos.y);
       float inset=1.-smoothstep(.13,.205,lateral);
       float join=smoothstep(.0,.08,abs(trimPos.y-.4));
       float occ=mix(.42,1.,join)*mix(1.,.69,lumbar*inset);
       float outline=pow(max(0.,dot(nSeat,normalize(vec3(-.12,.82,-.56)))),9.);
       float pile=sin(84.*trimPos.x+6.*sin(trimPos.y*9.))*sin(50.*trimPos.y+trimPos.z*12.);
       outgoingLight=baseTrim*shade*occ*(.105+.72*pow(keyLight,2.6)+.15*(fibre-.5)*detail+.012*pile)+vec3(.026,.017,.018)*sheen;
       outgoingLight+=vec3(.046,.016,.012)*outline+vec3(.015,.006,.011)*pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.);
       outgoingLight*=mix(.62,1.,smoothstep(.0,.028,abs(trimPos.y-.826)));
       outgoingLight+=vec3(.033,.017,.019)*pow(keyLight,19.);
       ${kind==='Rosso cushion'||kind==='Rosso webbing'?`
       if(seatKit458>.5){
         float dx=abs(trimPos.x)-.352;
         float aa=max(fwidth(dx)*.6,.00045);
         float reach=max(1.-smoothstep(.43,.6,trimPos.y),smoothstep(-.06,.145,trimPos.z));
         float stripe=1.-smoothstep(.059-aa,.059+aa,abs(dx)-.086*reach);
         vec3 fabric=seatKit458<1.5?vec3(1.,.66,.006):vec3(.014,.094,.36);
         vec3 piping=vec3(.009,.009,.012);
         if(seatKit458>1.5){
           piping=mix(vec3(.003,.34,.113),vec3(.98),smoothstep(-.004-aa,-.004+aa,dx));
           piping=mix(piping,vec3(.82,.012,.012),smoothstep(.004-aa,.004+aa,dx));
         }
         fabric=mix(fabric,piping,1.-smoothstep(.009-aa,.009+aa,abs(dx)));
         float perforation=1.-smoothstep(.12,.32,length(fract(weave*162.)-.5));
         outgoingLight=mix(outgoingLight,fabric*(.47+.55*keyLight+.09*fibre*detail)*(1.-.36*detail*perforation),stripe);
       }`:''}
     `:''}
     ${kind==='Centre welt'?`
       if(seatKit458>1.5 && abs(abs(trimPos.x)-.352)<.014 && trimPos.y<.83){
         float x=abs(trimPos.x)-.352;
         outgoingLight=mix(vec3(.002,.32,.1),vec3(.94),smoothstep(-.005,-.003,x));
         outgoingLight=mix(outgoingLight,vec3(.78,.01,.01),smoothstep(.003,.005,x));
       }`:''}
     ${kind==='Graphite shell'?'outgoingLight=baseTrim*.34+softLight*.19+vec3(.09,.105,.13)*sheen;':''}
     gl_FragColor.rgb=max(vec3(0.),outgoingLight);
     #include <tonemapping_fragment>`);
   };
 });
 return seen;
}

// Named Blender material slots. Preserve instrument, warning and badge colours.
const trim458={
 'Rosso hide':['#b50813','#921426','#781326','#232327'],
 'Rosso cushion':['#990914','#171619','#641424','#f2c028'],
 'Rosso webbing':['#c51321','#b21117','#812433','#ddb526'],
  'Seat insert': ['#bb1828','#1c1c20','#661526','#e8b626'],
  'Seat edge': ['#171719','#a91020','#6c1424','#262733'],
  'Wheel grip':['#19191b','#871121','#211a1d','#181a20'],
  'Door inlay':['#971522','#202025','#641525','#30343e'],
  'Bridge leather':['#78111a','#19191d','#58131e','#181922'],
  'Contrast thread':['#e73337','#eb3236','#d89a7a','#e5b946'],
  'Graphite suede':['#28282c','#232427','#241f21','#2b3039'],
  'Carbon':['#26272b','#212125','#211e20','#243352'],
  'Nappa':['#161619','#121216','#191517','#191924']
};
function applyTrim458(materials,index){
 for(const mat of materials) if(trim458[mat.name])mat.color.set(trim458[mat.name][index]);
}

export function fitCabin(root,{C,doors,parts,redraw}){
 const kit={value:0},materials=finishCabin458(root,kit)
 root.rotation.y=-Math.PI/2
 root.scale.setScalar(4.53/4.5236)
 root.position.y=.025
 C[0].add(root)
 root.updateWorldMatrix(true,true)
 for(const {side,hinge,id} of doors){
   if(id!==0)continue
   const card=root.getObjectByName(side>0?'DoorL':'DoorR')
   hinge.attach(card)
   card.userData.doorSide=side
 }
 for(const part of parts)if(part.name.includes('_mm_cab_'))part.visible=false
 const buttons=[...document.querySelectorAll('[data-trim]')]
 function trim(i){
   kit.value=0
   applyTrim458(materials,i)
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }

 trim(0)
 let manual=0
 buttons.forEach((b,i)=>b.onclick=()=>{manual=i;trim(i);redraw()})
 return paint=>{
   if(paint!==1&&paint!==2){trim(manual);return}
   trim(3)
   kit.value=paint
   const colors={'Rosso cushion':'#1b1c21','Rosso webbing':paint===1?'#f6ba00':'#162e56','Contrast thread':paint===1?'#ffd444':'#c33829','Seat insert':'#171920'}
   for(const m of materials)if(colors[m.name])m.color.set(colors[m.name])
 }
}
