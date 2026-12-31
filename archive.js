'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)),E=window.ENTRIES, by=Object.fromEntries(E.map(a=>[a.id,a]));
const icons={
share:'M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3',
scroll:'M5 4h13a3 3 0 0 1 3 3v2h-4M8 7a3 3 0 0 0-6 0v10a3 3 0 0 0 3 3h14a2.5 2.5 0 0 0 0-5H8v2.4a2.6 2.6 0 0 1-5 1M17 15V7a3 3 0 0 1 1-3M8 7v8',
tree:'M9 3h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 8v4M5 16v-4h14v4',
book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
download:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
minus:'M5 12h14',plus:'M5 12h14M12 5v14',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',
fit:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5M7 9h10v6H7z',
home:'M3 11l9-8 9 8M5 10v11h5v-7h4v7h5V10',
locate:'M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
hand:'M6.8 12V5a1.6 1.6 0 0 1 3.2 0v6-8a1.6 1.6 0 0 1 3.2 0v8-6.6a1.6 1.6 0 0 1 3.2 0v7.2V7a1.6 1.6 0 0 1 3.2 0v8a7 7 0 0 1-7 7c-3 0-5-2-6.4-4L2 12a1.9 1.9 0 0 1 3-2l1.8 2Z',
pin:'M6 3h12l-2 3v5l3 3H5l3-3V6zM12 14v8',
cursor:'M4 3l16 8-7 2-2 7z',
rings:'M13 12a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0M22 12a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0',
person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2c0-7 16-7 16 0v2',
};
const icon=(name,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
$$('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'), clamp=(v,l,h)=>Math.min(h,Math.max(l,v));
const viewer=$('#viewer'),sheet=$('#sheet'),canopy=$('#canopy'),reading=$('#reading'),atlas=$('#atlas'),mini=$('#minimap'),frame=$('#window'),marks=$('#marks'),card=$('#card'),q=$('#q'),results=$('#results');
const W=26280,H=2440;let mode='scroll',selected=by.george,peek=null,scale=1,cx=W/2,cy=H/2,width=W,height=H,opening=true,positions={},expanded=new Set(['george','peter']),zoomBase=1;
const children=a=>a.children.map(k=>by[k]),related=a=>a.related.map(k=>by[k]), label=a=>a.type==='document'?'Manuscript':a.type==='marriage'?'Marriage note':'Generation '+a.generation;
const dates=a=>{if(a.type!=='entry'||a.id==='george')return '';const born=a.text.match(/\bborn\b[^\n]*?([12]\d{3}(?:\[\?\])?)/i)?.[1],died=a.text.match(/(?:^|\n|\. )(?:He )?Died\b[^\n]*?([12]\d{3}(?:\[\?\])?)/i)?.[1];return a.id==='peter'?'1776–1838':born&&died?born+'–'+died:born?'Born '+born:died?'Died '+died:''};
const secondary=a=>a.type==='document'?'':a.id==='l39'?'Died 1850':a.spouses.length?'Married '+a.spouses.join(', '):dates(a)||a.text.split('\n').slice(1)[0]||'';
const entryLink=a=>'<button class="row" data-id="'+a.id+'"><span>'+esc(a.name)+(secondary(a)?'<small>'+esc(secondary(a))+'</small>':'')+'</span>'+icon('right',16)+'</button>';
function group(title,rows,symbol='tree'){
 if(!rows.length)return '';
 return '<div class="group">'+icon(symbol,16)+esc(title)+'</div><div class="genealogy">'+rows.map(entryLink).join('')+'</div>'
}
function connections(a){
 const kids=children(a),parent=by[a.parent],sib=parent?children(parent).filter(k=>k!==a&&k.type==='entry'):[];
 let html=parent?group(a.type==='marriage'?'Marriage of':parent.type==='marriage'?'From the marriage of':a.id==='adopted'?'Adoptive family':'Parent on the scroll',[parent],'person'):'';
 if(a.id==='peter')html+='<div class="group">'+icon("person",16)+'Mary Sweazy’s father</div><div class="genealogy"><div class="row">Richard Sweazy</div></div>';
 if(a.id==='joseph')html+='<div class="group">'+icon("person",16)+'Elizabeth Wardan’s parents</div><div class="genealogy"><div class="row">Nathaniel and Lana[?] Wardan</div></div>';
 if(a.spouses.length)html+='<div class="group">'+icon('rings',17)+(a.spouses.length>1?'Spouses':'Spouse')+'</div><div class="genealogy">'+a.spouses.map(n=>'<div class="row">'+esc(n)+'</div>').join('')+'</div>';
 let descendants=kids.filter(k=>k.type==='entry');
 html+=group('Children · '+descendants.length,descendants)+group('Later marriage',kids.filter(k=>k.type==='marriage'),'rings');
 if(a.twin)html+=group('Twin',[by[a.twin]],'person');
 if(sib.length&&a.type==='entry')html+='<details><summary>Siblings on this branch ('+sib.length+')</summary><div class="genealogy">'+sib.map(entryLink).join('')+'</div></details>';
 html+=group('Also on the scroll',related(a),'book');return html;
}
const inspector=$('#inspector'),compact=matchMedia('(max-width:815px)'),coarse=matchMedia('(any-pointer:coarse)');
function foldDetails(closed){
 inspector.classList.toggle('closed',closed);
 $('#fold').setAttribute('aria-expanded',String(!closed));
}
function showSection(links){
 inspector.classList.toggle('show-links',links);
 $('#entryTab').setAttribute('aria-pressed',String(!links));
 $('#linksTab').setAttribute('aria-pressed',String(links));
 card.scrollTop=0;
}
$('#entryTab').onclick=()=>{foldDetails(false);showSection(false)};
$('#linksTab').onclick=()=>{foldDetails(false);showSection(true)};
function details(a){
 $('#state').innerHTML=icon(peek?'cursor':'pin',15)+(peek?'Preview':'Selected entry');
 const conn=connections(a);
 const summary=[...(a.parent?[by[a.parent].name]:[]),...children(a).map(b=>b.name),...related(a).map(b=>b.name)];
 const brief=peek&&summary.length?'<div class="previewlinks"><strong>Connected to</strong> '+esc(summary.join(' · '))+'</div>':'';
 const cleanText=a.text.startsWith(a.name+'\n')?a.text.slice(a.name.length+1):a.text===a.name?'':a.text;
 card.innerHTML='<div class="eyebrow">'+label(a)+'</div><h1>'+esc(a.name)+'</h1>'+brief+'<div class="bodytext">'+esc(cleanText)+'</div>'+(a.note?'<p class="callout">'+esc(a.note)+'</p>':'')+'<button id="jump">'+icon('locate',17)+(mode==='scroll'?'Focus on scroll':'View on scroll')+'</button>'+(conn?'<div class="connections"><h2>Connections</h2>'+conn+'</div>':'');
 $('#jump').onclick=()=>select(a,'scroll',true);
 if(!peek&&conn){
  const family=[],parent=by[a.parent],count=children(a).filter(k=>k.type==='entry').length;
  if(parent){
   const role=a.type==='marriage'?'Marriage of':parent.type==='marriage'?'From':a.id==='adopted'?'Adoptive family':'Parent';
   family.push(role+' · '+parent.name);
  }
  if(count)family.push(count+(count===1?' child':' children'));
  if(family.length){
   $('#jump').insertAdjacentHTML('beforebegin','<button id="familySummary">'+icon('tree',16)+'<span>'+esc(family.join(' · '))+'</span>'+icon('right',16)+'</button>');
   $('#familySummary').onclick=()=>showSection(true);
  }
 }
 if(!peek&&navigator.share&&location.protocol==='https:'){
  $('#jump').insertAdjacentHTML('afterend','<button id="shareEntry" aria-label="Share this entry">'+icon('share',17)+'Share</button>');
  $('#shareEntry').onclick=async()=>{
   const url=location.href;
   try{await navigator.share({title:document.title,url})}
   catch(error){if(error.name!=='AbortError')window.prompt('Copy the link to this entry',url)}
  };
 }
 $('#linksTab').hidden=!conn;
 showSection(false);drawMarks();
}
card.addEventListener('click',e=>{const id=e.target.closest('[data-id]')?.dataset.id;if(id)select(by[id],mode)});
const hits=[...E].sort((a,b)=>a.rect[2]*a.rect[3]-b.rect[2]*b.rect[3]);
// Sampled along the manuscript's ruled lines in the full JPEG coordinate system.
const strokes={
 george:[[13906,483],[14450,496],[15322,510]],
 peter:[[56,680],[24350,680]],
 l2:[[336,891],[1260,884],[2290,883]],
 l3:[[260,1015],[825,1005],[1820,985]],
 l6:[[246,1126],[990,1115]],l7:[[1144,1142],[1750,1128]],l8:[[1670,1101],[2590,1080],[3250,1074]],
 l29:[[2680,820],[3390,824]],
 joseph:[[1090,1288],[1975,1261],[2600,1250],[3530,1266],[4500,1261],[5540,1239],[6250,1220],[7200,1235],[8650,1263],[9850,1280],[10600,1286],[12350,1271]],
 l33:[[775,1494],[1510,1483]],lross:[[1689,1709],[2010,1680],[2430,1680],[3240,1670],[4020,1689],[5084,1671]],
 l42:[[1806,1887],[2390,1872]],l44:[[2920,2046],[3690,1998]],l45:[[3800,1944],[4600,1937]],
 msamantha:[[5340,1489],[6212,1453]],mnora:[[5270,1674],[6030,1630],[6890,1631]],
 mclarissa:[[6900,1440],[8800,1451]],mmarthaelizabeth:[[7020,1624],[7590,1620]],mannetta:[[7660,1624],[8520,1628]],
 mcineas:[[8990,1475],[10000,1498],[11400,1496],[11600,1480]],mclyde:[[9970,1640],[10900,1645],[11270,1637]],mannalee:[[11340,1602],[11760,1593]],
 mpriscilla:[[11790,1517],[12520,1516]],mhannah:[[10620,777],[11270,781]],
 mjacob:[[12290,816],[13030,820],[13700,812],[14500,813],[15290,825],[15960,836],[17200,839]],
 richard:[[12748,918],[13210,915],[13950,900],[14510,886],[15162,894]],
 carrie:[[13590,994],[13936,988]],charles:[[14273,1001],[14696,997]],elsie:[[14510,1107],[14880,1105]],
 bertha:[[15022,1000],[15320,1011]],richardb:[[15034,1094],[15320,1110]],
 jared:[[15410,915],[15900,922],[16390,922],[16728,910]],martha:[[16902,978],[17200,976]],
 abram:[[17354,839],[18220,844],[18900,842],[20295,831]],maryel:[[17323,954],[18070,963]],theodore:[[18143,960],[18532,969]],
 donald:[[17590,1139],[17950,1144]],rpenn:[[18598,988],[19105,980]],rjohn:[[19270,951],[19780,937]],
 rrichard:[[20490,792],[21945,792],[22800,789],[23880,782],[24730,775],[26190,778]],
 rclay:[[20380,869],[20940,869]],rmarshall:[[21050,868],[22120,876],[22560,875]],rscott:[[22620,875],[23120,870]],
 rmarvin:[[23450,881],[23780,875]],rdee:[[23190,984],[23560,992]],relisha:[[24115,851],[25020,845]],rgeorge:[[24050,965],[24550,963]],
 raddie:[[25000,857],[26200,858]],rray:[[24695,1004],[25440,1002]],rolive:[[25465,937],[25794,936]]
};
function lineHit(x,y){
 const tol=clamp(6/scale,6,23);let nearest=tol,best;
 if(Math.abs(x-5917)<tol&&y>940&&y<1230)return by.joseph
 if(y>548&&y<604&&x>14800&&x<15280)return by.nothing
 for(const [id,points] of Object.entries(strokes)){
  for(let i=1;i<points.length;i++){
   const [l,v]=points[i-1],[r,u]=points[i];
   if(x<l||x>r)continue;
   const diff=Math.abs(y-v-(u-v)*(x-l)/(r-l));if(diff<nearest){best=by[id];nearest=diff}
  }
 }
 return best
}

function hit(x,y,touch=false){
 const exact=hits.find(({rect:[l,t,w,h]})=>x>=l&&x<=l+w&&y>=t&&y<=t+h);
 if(exact)return exact;
 // Resolve near misses by distance, so a larger touch target never masks another name.
 let best,dist=touch?Math.min(56,15/scale):Math.min(10,3/scale);
 for(const a of hits){
  const [l,t,w,h]=a.rect,d=Math.hypot(x-clamp(x,l,l+w),y-clamp(y,t,t+h));
  if(d<dist){dist=d;best=a}
 }
 return best||lineHit(x,y)
}
function drawMarks(){
 if(mode!=='scroll')return;
 const a=peek||selected;
 function mark(item,cls){if(!item)return '';const [x,y,w,h]=item.rect,p=clamp(4/scale,2,10);return '<div class="'+cls+'" style="left:'+(x-p)+'px;top:'+(y-p)+'px;width:'+(w+p*2)+'px;height:'+(h+p*2)+'px"></div>'}
 marks.style.setProperty('--bw',Math.min(7,1.9/scale)+'px');
 const path=strokes[a.id];let trace='';
 const showRelated=peek||(!opening&&(compact.matches||coarse.matches));
 if(showRelated&&path){let left=path[0][0],right=path.at(-1)[0];
 trace='<svg style="position:absolute;top:0;left:'+left+'px;overflow:visible" width="'+(right-left)+'" height="1200"><polyline fill="none" stroke="#a6671c" stroke-linecap="round" stroke-width="'+Math.min(17,3.8/scale)+'" opacity=".68" points="'+path.map(([x,y])=>(x-left)+','+y).join(' ')+'"/></svg>'}
 marks.innerHTML=trace+(showRelated?[by[a.parent],...children(a),...related(a),by[a.twin]].filter(Boolean).map(b=>mark(b,'linked')).join(''):'')+mark(a,peek?'preview':'');
}
function hover(a){
 if(a===selected)a=null;
 if(a!==peek){peek=a;details(a||selected)}
 viewer.style.cursor=a?'pointer':'grab';
}
let loaded=new Map()
function render(){
 const w=viewer.clientWidth,h=viewer.clientHeight;if(!w||!h||mode==='text')return;
 if(mode==='scroll'){
 cx=clamp(cx,Math.min(W/2,w/scale/2),W-Math.min(W/2,w/scale/2));cy=clamp(cy,0,H);
 if(H*scale<=h)cy=H/2;else cy=clamp(cy,h/scale*.5,H-h/scale*.5);
 }else{cx=clamp(cx,0,width);cy=clamp(cy,0,height)}
 const x=w/2-cx*scale,y=h/2-cy*scale;
 (mode==='scroll'?sheet:canopy).style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
 $('#percent').textContent=Math.round(100*scale/zoomBase)+'%';
 if(mode!=='scroll')return;
 const l=Math.max(0,cx-w/scale/2),r=Math.min(W,cx+w/scale/2),t=Math.max(0,cy-h/scale/2),b=Math.min(H,cy+h/scale/2);
 Object.assign(frame.style,{left:l/W*100+'%',width:(r-l)/W*100+'%',top:t/H*100+'%',height:(b-t)/H*100+'%'});
 mini.setAttribute('aria-valuenow',Math.round(cx/W*100));
 for(let i=0;i<18;i++){
  const need=scale>.125&&(i+1)*1460>=l-100&&i*1460<=r+100;
  if(need&&!loaded.has(i)){let img=new Image();img.alt='';img.draggable=false;img.style.left=(1460*i)+'px';img.src='images/'+i+'.webp';$('#tiles').append(img);loaded.set(i,img)}
  else if(!need&&loaded.has(i)){loaded.get(i).remove();loaded.delete(i)}
 }
 drawMarks()
}
const fitScale=()=>Math.min(viewer.clientWidth/width,viewer.clientHeight/height),limit=s=>clamp(s,fitScale(),mode==='tree'?1.7:3.4)
function startView(){
 const w=viewer.clientWidth,h=viewer.clientHeight;
 if(mode==='scroll'){
  cx=14660;cy=632;scale=Math.min(Math.max(w/2420,.30),h/(compact.matches?1020:1280));zoomBase=1
 }else if(mode==='tree'){
  scale=Math.max(.73,Math.min(1,w/width,h/height));cx=Math.min(width*.5,w/scale*.5);cy=height/2;zoomBase=1
 }
 render()
}
function focusOn(a,close=false){
 const w=viewer.clientWidth,h=viewer.clientHeight;
 if(mode==='scroll'){
  const [x,y,ww,hh]=a.rect;cx=x+ww/2;cy=y+hh/2;
  scale=limit(Math.min(w/(ww+70),h/(hh+140),close?1.52:Math.max(.77,scale)));
 }else if(mode==='tree'){
  const pos=positions[a.id];if(!pos)return;
  cx=pos[0]+118;cy=pos[1]+41;scale=clamp(scale,.72,1.14)
 }else{
  $$('.record.sel').forEach(r=>r.classList.remove('sel'));const row=$('#rec-'+a.id);row.classList.add('sel');
  reading.scrollTop=row.offsetTop-24
 }
 render()
}
function zoom(f,x=viewer.clientWidth/2,y=viewer.clientHeight/2){
 opening=false;const s=limit(scale*f);cx+=(x-viewer.clientWidth/2)*(1/scale-1/s);cy+=(y-viewer.clientHeight/2)*(1/scale-1/s);scale=s;render()
}
function buildTree(){
 positions={};let nextLeaf=57,maxDepth=0;let lines='',nodes='';
 function layout(a,d){
  const x=36+d*296;maxDepth=Math.max(maxDepth,d);
  const kids=expanded.has(a.id)?children(a):[],ys=kids.map(k=>layout(k,d+1));
  // Reserve a row for each visible leaf, then center each parent on its children.
  const y=ys.length?(ys[0]+ys.at(-1))/2:nextLeaf;
  if(!ys.length)nextLeaf+=96;
  positions[a.id]=[x,y-41];
  ys.forEach(z=>lines+='<path d="M'+(x+236)+' '+y+' C'+(x+277)+' '+y+' '+(x+252)+' '+z+' '+(x+296)+' '+z+'"/>');
  const fold=a.children.length?'<button class="branch" aria-expanded="'+expanded.has(a.id)+'" aria-label="'+(kids.length?'Collapse ':'Expand ')+esc(a.name)+'" data-toggle="'+a.id+'">'+(kids.length?'−':'+')+'</button>':'';
  nodes+='<div tabindex="0" role="button" class="person '+(selected===a?'sel':'')+'" data-id="'+a.id+'" style="left:'+x+'px;top:'+(y-41)+'px"><span>'+esc(a.name)+'<small>'+esc(secondary(a)||label(a))+'</small></span>'+fold+'</div>';
  return y
 }
 layout(by.george,0);width=maxDepth*296+312;height=nextLeaf-37;
 canopy.innerHTML='<svg width="'+width+'" height="'+height+'" fill="none" stroke="#829987" stroke-width="1.7">'+lines+'</svg>'+nodes
}
function reveal(a){let n=a;while(n){expanded.add(n.id);n=by[n.parent]}buildTree()}
function buildText(){
 reading.innerHTML='<div id="paper"><div class="eyebrow">February 1942</div><h1>Full transcript</h1><p>Entries follow each branch of the family. A dash can mark a blank. Search for [?] to see uncertain readings. Family connections follow the lines and placement on the scroll. Select an entry to see its connections and notes.</p>'+E.map(a=>'<button class="record" id="rec-'+a.id+'" data-id="'+a.id+'"><small>'+label(a)+(a.parent?' &nbsp; / &nbsp; '+esc(by[a.parent].name):'')+'</small><span>'+esc(a.text)+'</span></button>').join('')+'</div>'
}
reading.addEventListener('click',e=>{const id=e.target.closest('[data-id]')?.dataset.id;if(id)select(by[id],'text',false,true)});
function select(a,view=mode,close=false,stay=false){
 if(!a)return;
 if(view==='tree'&&a.type==='document')view='scroll';
 selected=a;peek=null;opening=false;foldDetails(false);closePanels();q.value="";const changed=view!==mode;
 setView(view);if(view==='tree'){reveal(a);if(changed)scale=.92}
 if(stay&&view==='text'){$$('.record.sel').forEach(r=>r.classList.remove('sel'));$('#rec-'+a.id).classList.add('sel')}
 else if(!stay)focusOn(a,close);else render();
 details(a);history.replaceState(null,'','#'+view+'/'+a.id);
}
function setView(v){
 mode=v;$('#work').className=v;sheet.hidden=atlas.hidden=v!=='scroll';canopy.hidden=v!=='tree';
 viewer.hidden=$('#tools').hidden=$('#hint').hidden=v==='text';reading.hidden=v!=='text';
 if(v==='scroll'){width=W;height=H}viewer.setAttribute('aria-label',v==='tree'?'Family tree. Use the plus buttons to expand each branch.':'Scroll viewer. Use arrow keys to pan, plus and minus to zoom.');
 $('#hint span').textContent=v==='tree'?'Drag to move · Use + to open a branch':coarse.matches||compact.matches?'Tap a name to read · Pinch to zoom':'Drag to move · Hover to read · Click to select';
 $('#hint').style.opacity=opening?'1':'0';
 $$('nav button').forEach(b=>{b.classList.toggle('active',b.dataset.view===v);b.setAttribute('aria-pressed',b.dataset.view===v)});
}
function home(v='scroll'){
 foldDetails(false);
 if(v==='tree')expanded=new Set(['george','peter']);
 q.value='';selected=by.george;peek=null;opening=true;setView(v);if(v==='tree')buildTree();
 startView();details(selected);history.replaceState(null,'','#'+v+'/george')
}
$$('nav button').forEach(b=>b.onclick=()=>{const v=b.dataset.view;if(v===mode)return;
 if(v==='tree'&&(selected.type==='document'||selected===by.george)){home(v);return}
 if(v==='scroll'&&selected===by.george){home();return}
 if(v==='text'&&selected===by.george){select(by.title,v);reading.scrollTop=0;return}
 select(selected,v);
});
$('#brand').onclick=()=>home();$('#home').onclick=()=>home(mode);$('#percent').onclick=()=>zoom(1/scale);
$('#plus').onclick=()=>zoom(1.45);$('#minus').onclick=()=>zoom(1/1.45);
$('#fit').onclick=()=>{opening=false;cx=width/2;cy=height/2;scale=fitScale();render()};
$('#fold').onclick=()=>foldDetails(!inspector.classList.contains('closed'));
function next(step){let list=mode==='tree'?E.filter(a=>a.type!=='document'):E;select(list[(list.indexOf(selected)+step+list.length)%list.length])}
$('#prev').onclick=()=>next(-1);$('#next').onclick=()=>next(1);
const pointers=new Map();let moved=false,pick=null;
function local(e,el=viewer){const r=el.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function atPoint(x,y,touch){return hit(cx+(x-viewer.clientWidth/2)/scale,cy+(y-viewer.clientHeight/2)/scale,touch)}
function mid(){let [a,b]=[...pointers.values()];return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]}
viewer.onpointerdown=e=>{
 if(e.button!==0)return;viewer.setPointerCapture(e.pointerId);const p=local(e);
 if(!pointers.size){moved=false;pick=e.target.closest('[data-toggle],[data-id]')}
 pointers.set(e.pointerId,p);
 if(pointers.size>1)moved=true;
}
viewer.onpointermove=e=>{
 const [x,y]=local(e);
 if(!pointers.has(e.pointerId)){
  if(e.pointerType==='mouse'&&mode==='scroll'&&!pointers.size){let a=atPoint(x,y);hover(a||null);viewer.style.cursor=a?'pointer':'grab'}return
 }
 const old=pointers.get(e.pointerId);let dx=x-old[0],dy=y-old[1];
 if(!moved&&Math.hypot(dx,dy)<(e.pointerType==='touch'?10:4))return;
 moved=true;opening=false;viewer.classList.add('dragging');hover(null);$('#hint').style.opacity='0';
 if(pointers.size>1){
  let a=mid();pointers.set(e.pointerId,[x,y]);let b=mid();dx=b[0]-a[0];dy=b[1]-a[1];
  zoom(b[2]/(a[2]||1),a[0],a[1])
 }else pointers.set(e.pointerId,[x,y]);
 cx-=dx/scale;cy-=dy/scale;render()
};
function toggleBranch(id){
 $('#hint').style.opacity='0';
 const p=positions[id];if(expanded.has(id))expanded.delete(id);else expanded.add(id);
 buildTree();cy+=positions[id][1]-p[1];
 if(expanded.has(id)){
   const right=positions[id][0]+566;cx=Math.max(cx,right-viewer.clientWidth/scale/2);
   const first=positions[by[id].children[0]];
   cy=Math.min(positions[id][1]+41,first[1]+viewer.clientHeight/scale/2-14)
 }
 opening=false;render()
}
viewer.onpointerup=e=>{
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);viewer.classList.remove('dragging');
 if(moved||pointers.size)return;
 const touch=e.pointerType!=='mouse';
 if(mode==='tree'&&pick){
  if(pick.dataset.toggle)toggleBranch(pick.dataset.toggle);
  else select(by[pick.dataset.id],mode,false,!touch)
 }
 else if(mode==='scroll'){
  const a=atPoint(...local(e),touch);
  if(a){
   const refocus=touch&&(inspector.classList.contains('closed')||scale<.16);
   select(a,'scroll',false,!refocus);
   $('#hint').style.opacity='0'
  }
 }
}
viewer.onpointercancel=()=>{pointers.clear();viewer.classList.remove('dragging')};
viewer.onpointerleave=()=>{if(!pointers.size)hover(null)};
viewer.ondblclick=e=>{if(mode==='scroll'&&!e.sourceCapabilities?.firesTouchEvents&&!coarse.matches)zoom(1.65,...local(e))};
viewer.addEventListener('wheel',e=>{
 e.preventDefault();hover(null);opening=false;$('#hint').style.opacity='0';
 if(e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)&&!e.ctrlKey){cx+=(e.deltaX||e.deltaY)/scale;render()}
 else zoom(Math.exp(-clamp(e.deltaY*(e.ctrlKey?.012:.0025),-.65,.65)),...local(e))
},{passive:false});
canopy.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();if(e.target.dataset.toggle)toggleBranch(e.target.dataset.toggle);else if(e.target.dataset.id)select(by[e.target.dataset.id],'tree')}};
function seek(e){
 const [x,y]=local(e,mini);cx=W*clamp(x/mini.clientWidth,0,1);cy=H*clamp(y/mini.clientHeight,0,1);
 if(scale<=fitScale()*1.05)scale=Math.max(.36,viewer.clientHeight/H);
 opening=false;$('#hint').style.opacity='0';render()
}
mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);seek(e)};
mini.onpointermove=e=>{if(mini.hasPointerCapture(e.pointerId))seek(e)};
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'?.\[\]]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const pool=E.map(a=>{let family=['george','peter','l29','l1','joseph','lross','l33','l42','l44','l45','l46','mcineas','mjacob','richard','jared','charles','abram','theodore','rpenn','rjohn','rrichard','rclay','rmarshall','rscott','rmarvin','rabram','relisha','rasa','rcharles','rdee','rgeorge','rlawrence','rwilson'].includes(a.parent)?' Ryman':'',more=a.parent?by[a.parent].name:'';
 let alias={george:'Reimann Riemann',mlorena:'Lorena Kennedy',title:'Reimann Riemann',peter:'Riemann Reimann',l55:'Frances'}[a.id]||'';
 return {a,name:norm(a.name+family),text:norm([a.text,a.note,alias,family].join(' ')),more:norm(more)}
})
let matches=[],position=0;
function search(){
 const uncertain=q.value.trim()==='[?]'||q.value.trim()==='?';const query=norm(q.value),words=query.split(' ').filter(Boolean);
 const ranked=pool.map(({a,name,text,more})=>{
  const all=name+' '+text;
  if(!words.every(t=>all.includes(t)))return null;
  return {a,rank:name===query||norm(a.name)===query?0:name.startsWith(query)?1:name.includes(query)?2:text.includes(query)?3:4}
 }).filter(Boolean).sort((a,b)=>a.rank-b.rank||a.a.name.localeCompare(b.a.name))
 matches=uncertain?E.filter(a=>a.text.includes("[?]")):query?ranked.map(m=>m.a):[by.title,by.history,by.george,by.peter];position=0
 results.innerHTML='<p>'+(query||uncertain?(matches.length?matches.length+' matching '+(matches.length===1?'entry':'entries'):'No matches. Try a surname or a year.'):'Start with the manuscript')+'</p>'+matches.map((a,i)=>{
  const lines=a.text.split('\n'),part=(query&&lines.find(v=>words.some(w=>norm(v).includes(w))&&v!==a.name))||secondary(a)||label(a);
  return '<button data-result="'+i+'" class="'+(!i?'current':'')+'"><span>'+esc(a.name)+'</span><small>'+esc(part)+(a.parent?' · From '+esc(by[a.parent].name):'')+'</small></button>'
 }).join('');
 results.hidden=false;results.scrollTop=0;q.setAttribute('aria-expanded','true');$('#find').classList.add('open');$('#menu').hidden=true;
}
function closePanels(){
 results.hidden=$('#menu').hidden=true;q.setAttribute('aria-expanded','false');$('#downloads').setAttribute('aria-expanded','false');$('#find').classList.remove('open');q.blur()
}
q.onfocus=search;q.oninput=search;
results.onclick=e=>{const b=e.target.closest('[data-result]');if(b)select(matches[+b.dataset.result],mode,true)};
q.onkeydown=e=>{
 if(e.key==='Enter'&&matches[position]){select(matches[position],mode,true);return}
 if(!matches.length||!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();position=(position+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length;
 [...results.querySelectorAll('button')].forEach((b,i)=>{b.classList.toggle('current',i===position);if(i===position)b.scrollIntoView({block:'nearest'})})
};
$('#downloads').onclick=()=>{const show=$('#menu').hidden;closePanels();$('#menu').hidden=!show;$('#downloads').setAttribute('aria-expanded',show)};
$('#menu').onclick=()=>setTimeout(closePanels,50);
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.access'))closePanels()});
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'||e.key==='/'&&e.target!==q){e.preventDefault();q.focus();q.select();return}
 if(e.key==='Escape'){closePanels();hover(null);return}
 if(e.target===q||mode==='text'||e.metaKey||e.ctrlKey||!results.hidden)return;
 if(['+','=','-'].includes(e.key)){e.preventDefault();zoom(e.key==='-'?1/1.4:1.4);return}
 const shift={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(shift){e.preventDefault();hover(null);opening=false;cx+=shift[0]*viewer.clientWidth/scale*.24;cy+=shift[1]*viewer.clientHeight/scale*.24;render()}
});
buildText();
function loadPage(){
 const [v,id]=location.hash.slice(1).split('/');
 if(by[id]&&['tree','scroll','text'].includes(v)&&!(id==='george'&&v==='scroll'))select(by[id],v,true);
 else home()
}
loadPage();window.onhashchange=loadPage;
new ResizeObserver(()=>{if(mode!=='text'){if(opening)startView();else render()}}).observe(viewer);
if(window.visualViewport){
 const fitResults=()=>document.documentElement.style.setProperty('--visible',window.visualViewport.height+'px');
 window.visualViewport.addEventListener('resize',fitResults);
 fitResults();
}
