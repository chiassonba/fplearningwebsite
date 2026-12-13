(() => {
'use strict';
const $=id=>document.getElementById(id), DATA=window.FPLContinentalGeometry;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const RAD=Math.PI/180, DEG=1/RAD;
const unit=(lat,lon)=>[Math.cos(lat*RAD)*Math.cos(lon*RAD),Math.cos(lat*RAD)*Math.sin(lon*RAD),Math.sin(lat*RAD)];
const decode=s=>{const a=atob(s),d=new Float32Array(a.length/2);for(let i=0,j=0;i<a.length;i+=2,j++){const k=(a.charCodeAt(i)|(a.charCodeAt(i+1)<<8))<<16>>16;d[j]=k===-32768?NaN:k/32767}return d};
const rings=DATA?.rings.map(([pid,older,younger,code])=>[pid,older,younger,decode(code)])||[];
const rots=Object.fromEntries(Object.entries(DATA?.rot||{}).map(([pid,data])=>[pid,decode(data)]));
const geoCache=new Map();
const identity=[1,0,0,0];
function quat(pid,age){
 if(geoCache.has(pid))return geoCache.get(pid);
 const r=rots[pid];if(!r)return identity;
 const x=(age/DATA.period),k=Math.floor(x),j=Math.min(r.length-4,k*4),v=Math.min(r.length-4,j+4);
 const a=r.subarray(j,j+4),b=r.subarray(v,v+4);
 if(!Number.isFinite(a[0]))return Number.isFinite(b[0])?b:identity;
 if(!Number.isFinite(b[0])||j===v)return a;
 const u=x-k,sign=a.reduce((s,c,i)=>s+c*b[i],0)<0?-1:1;
 const q=a.map((c,i)=>c*(1-u)+sign*b[i]*u);
 const m=Math.hypot(...q);for(let i=0;i<4;i++)q[i]/=m;
 geoCache.set(pid,q);return q;
}
function rotate(q,x,y,z){
 const[w,i,j,k]=q,tx=2*(j*z-k*y),ty=2*(k*x-i*z),tz=2*(i*y-j*x);
 const X=x+w*tx+j*tz-k*ty,Y=y+w*ty+k*tx-i*tz,Z=z+w*tz+i*ty-j*tx;
 return [Math.atan2(Y,X)*DEG,Math.atan2(Z,Math.hypot(X,Y))*DEG]
}
const unwrap=(v,near)=>{while(v-near>180)v-=360;while(v-near<-180)v+=360;return v};
const marker=(pid,lat,lon,label)=>({pid,r:unit(lat,lon),label});
const examples={
 fit:[{id:'match',title:'South Atlantic fit',label:'Matching margins',short:'The east side of South America fits the west side of Africa more closely when you compare continental edges rather than just modern shorelines. Sea level can move the shoreline without moving the whole continent.',
 landmarks:[marker(201,-18,-39,'Eastern Brazil'),marker(701,-13,13,'Western Angola')],ideal:250,trace:[
 [201,[[-6,-35],[-12,-37],[-19,-39],[-25,-44],[-31,-48],[-38,-55]]],
 [701,[[4,4],[-5,11],[-12,13],[-18,12],[-25,14],[-31,16]]]
 ]}],
 fossils:[
 {id:'meso',title:'Mesosaurus',label:'Mesosaurus',short:'This small swimming reptile lived in fresh or brackish water. Its early Permian fossils occur in the Paraná region of South America and in southern Africa. A broad, open ocean is a poor explanation for that shared fossil record.',landmarks:[marker(201,-27,-51,'Paraná Basin, South America'),marker(701,-26,17,'Southern Africa')],ideal:250},
 {id:'glos',title:'Glossopteris',label:'Glossopteris',short:'Fossils of this Permian seed plant occur across several southern landmasses. Compare the spread of its fossil record when those landmasses are part of Gondwana.',landmarks:[marker(201,-31,-53,'South America'),marker(701,-29,27,'Southern Africa'),marker(501,23,86,'India'),marker(802,-84,164,'Antarctica'),marker(801,-31,151,'Australia')],ideal:250},
 {id:'lyst',title:'Lystrosaurus',label:'Lystrosaurus',short:'Fossils of this land-dwelling animal span several early Triassic regions in the classic Gondwana comparison. A connected land route is more plausible than crossings of multiple modern oceans.',landmarks:[marker(701,-32,24,'Karoo Basin, southern Africa'),marker(501,19,79,'India'),marker(802,-84,164,'Antarctica')],ideal:250},
 {id:'cyno',title:'Cynognathus',label:'Cynognathus',short:'This Triassic land-dwelling animal is found in both South America and southern Africa in the classic comparison. Trace the same fossil-bearing regions through the breakup.',landmarks:[marker(201,-33,-69,'South America'),marker(701,-31,25,'Southern Africa')],ideal:235}
 ],
 rocks:[
 {id:'mountains',title:'Atlantic mountain belts',label:'Mountain belts',short:'Old bedrock and structures in the Appalachians and Caledonides record related ancient collisions. The modern Atlantic cuts across an older geological story. Compare the collision belts, not the ages of their modern mountain peaks.',landmarks:[marker(101,42,-74,'Northern Appalachians, North America'),marker(101,52,-57,'Labrador–Newfoundland region'),marker(301,57,-5,'Caledonides, Scotland'),marker(301,65,14,'Caledonides, Scandinavia')],ideal:250},
 {id:'zircon',title:'Brazil–Congo rocks',label:'Rocks and minerals',short:'Some igneous rocks in eastern Brazil and central Africa have correlated ages and chemistry. Modern minerals such as zircon can preserve a radiometric clock. Those modern measurements help test the geological connections Wegener proposed; he did not have these dates.',landmarks:[marker(201,-13,-40,'Eastern Brazil · São Francisco region'),marker(701,-7,15,'West-central Africa · Congo region')],ideal:250},
 {id:'mawson',title:'Australia–Antarctica',label:'Gawler and Terre Adélie rocks',short:'Ancient volcanic rocks from southern Australia and East Antarctica are about 1.6 billion years old and have similar chemistry. These comparisons help link the two regions to the same older block of continental crust.',landmarks:[marker(801,-32.6,136.3,'Gawler region, southern Australia'),marker(802,-66.9,141.3,'Terre Adélie region, East Antarctica')],ideal:250},
 {id:'rayner',title:'India–Antarctica',label:'Eastern Ghats and Rayner rocks',short:'Geologists compare rock structures and the ages of minerals such as zircon in eastern India and East Antarctica. The similarities support a former connection. Researchers use more than one line of evidence to work out when those crustal blocks joined.',landmarks:[marker(501,18.3,83.2,'Eastern Ghats, India'),marker(802,-67.4,52.8,'Rayner Complex region, East Antarctica')],ideal:250}
 ],
 climate:[
 {id:'glacial',title:'Ice in now-warm places',label:'Glacial deposits and scratches',short:'Ancient glacial deposits (till) and scratches (striations) show that ice once crossed regions that are far apart and can be warm today. Restoring Gondwana brings the regions nearer one another at southern latitudes. These markers identify broad areas, not the edge of an ice sheet.',landmarks:[marker(201,-27,-51,'Southern South America'),marker(701,-29,26,'Southern Africa · Vaal region'),marker(501,23,86,'India'),marker(802,-80,155,'Antarctica'),marker(801,-33,148,'Australia')],ideal:250},
 {id:'coal',title:'Warm-climate coal',label:'Coal and ancient climate',short:'Coal can preserve the remains of once-wet, vegetation-rich environments. Coal in parts of Antarctica, along with fossil plants, shows that its past conditions differed sharply from today. Position and Earth’s climate both change: a coal bed is not a thermometer or a latitude reading.',landmarks:[marker(802,-84,164,'Transantarctic Mountains, Antarctica')],ideal:250}
 ]
};
for(const e of examples.fit)for(const row of e.trace)row[1]=row[1].map(([a,b])=>unit(a,b));
const explanations={
 "match": [
  "The continental margin off Brazil continues under the Atlantic. Compare its curve with the opposite African margin.",
  "The continental margin off western Africa is the counterpart. The match is between broad submerged margins, not every bend of the exposed coast."
 ],
 "meso": [
  "Early Permian Mesosaurus fossils occur in the Paraná Basin. Compare this freshwater or brackish-water animal with the same fossil on the African side.",
  "Early Permian Mesosaurus fossils also occur in southern Africa. The fossil match makes more sense when there is no wide Atlantic between the two regions."
 ],
 "glos": [
  "Glossopteris fossil leaves record the same seed plant on the South American part of Gondwana.",
  "Fossil leaves in southern African rocks match the distinctive Glossopteris leaves on other Gondwanan continents.",
  "Glossopteris fossils in Indian rocks link India to the other southern landmasses before it moved north.",
  "Fossil leaves record a vegetation-rich past in Antarctica. The same plant appears elsewhere on Gondwana.",
  "Glossopteris fossils in Australia extend the shared plant record across the eastern side of Gondwana."
 ],
 "lyst": [
  "Early Triassic Lystrosaurus fossils in the Karoo are the southern African part of the match.",
  "Early Triassic fossils of the same land animal in India fit a former overland connection.",
  "Lystrosaurus fossils in Antarctica extend the pattern across landmasses now separated by ocean."
 ],
 "cyno": [
  "Triassic Cynognathus fossils in South America match the record of this land animal in southern Africa.",
  "Southern African Cynognathus fossils provide the other side of the match. An open Atlantic would be a barrier to this land animal."
 ],
 "mountains": [
  "Older Appalachian rocks and structures record collisions that occurred before the Atlantic opened.",
  "Rocks in this Atlantic Canadian region show the northern continuation of the old mountain-building pattern.",
  "Scotland’s Caledonides preserve older geological structures related to the mountain-building events seen across the Atlantic.",
  "The Scandinavian Caledonides continue the older European rock belt. Compare rock ages and structures, not present-day peak heights."
 ],
 "zircon": [
  "Igneous rocks in eastern Brazil can be compared with rocks in west-central Africa using their ages and chemistry.",
  "Rocks on the Congo side preserve a comparable geological record. Modern mineral dating helps test the link; it was not a measurement Wegener had."
 ],
 "mawson": [
  "Volcanic rocks in the Gawler Ranges crystallized about 1.6 billion years ago. Their age and chemistry are a reference for the Antarctic comparison.",
  "Glaciers carried pieces of ancient Antarctic volcanic rock into moraines. Some of those pieces match the ages and chemistry of volcanic rocks in southern Australia."
 ],
 "rayner": [
  "Zircon ages and rock structures in the Eastern Ghats help record when this crust heated, deformed and cooled.",
  "The Rayner Complex preserves comparable geological events. This supports an earlier link with the crust now found in eastern India."
 ],
 "glacial": [
  "Glacial sediments and erosion features record ancient ice on the South American part of Gondwana.",
  "Ancient glacial deposits and scratches in southern Africa show ice once travelled across a region far warmer today.",
  "Ancient glacial deposits on the Indian landmass make more sense when India is restored to a southerly position in Gondwana.",
  "Ancient glacial rocks in Antarctica fit the wider Gondwana pattern. They are not simply observations of the modern ice sheet.",
  "Glacial evidence in Australian rocks extends the old ice record across Gondwana."
 ],
 "coal": [
  "Coal beds and plant fossils in the Transantarctic Mountains record past vegetation and wet environments very different from today."
 ]
};
const matchHues=['#ffd294','#9fe8ff'];
examples.rocks.forEach((set,j)=>set.landmarks.forEach((m,i)=>{
 const half=set.landmarks.length/2;
 m.match=j+1;m.side=Number(i>=half);m.slot=i%half;
}));
const rockOverview={
 id:'rockOverview',title:'All rock evidence',label:'Rock connections across the continents',
 short:'Compare four sets of sites across all seven present-day continents: the Atlantic mountain belts, Brazil–Congo rocks, Australia–Antarctica rocks, and India–Antarctica rocks. The same number marks matching sites. Select a marker to read the evidence, or isolate one comparison.',
 ideal:250,landmarks:examples.rocks.flatMap(set=>set.landmarks.flatMap((m,i)=>set.id!=='mountains'||i===0||i===2?[{...m,evidence:set.label,detail:explanations[set.id][i]}]:[]))
};
const cats=[['fit','Continental fit'],['fossils','Fossils'],['rocks','Rocks & minerals'],['climate','Ancient climates']];
const hues={fit:'#8be9cf',fossils:'#f7db8c',rocks:'#ffc5ae',climate:'#a8e7ff'};
// Colours identify today's land, not ancient countries or plate boundaries.
const continents=[
 ['North America','#ff737e','#70515a',101,43,-110,'N. America'],
 ['South America','#ffd36e','#766747',201,-13,-62,'S. America'],
 ['Europe','#62aaff','#425d7e',302,53,18,'Europe'],
 ['Africa','#71dfbc','#416960',701,4,23,'Africa'],
 ['Asia','#dcacf7','#655777',401,53,98,'Asia'],
 ['Australia','#ffa77a','#795e52',801,-26,134,'Australia'],
 ['Antarctica','#c5e6f3','#617782',802,-79,35,'Antarctica']
];
const labels=continents.map(([name,colour,,pid,lat,lon,short])=>({...marker(pid,lat,lon,short),colour}));
for(const [name,colour] of continents){
 const li=document.createElement('li'),swatch=document.createElement('span');
 swatch.className='continent-swatch';swatch.style.backgroundColor=colour;
 swatch.setAttribute('aria-hidden','true');li.append(swatch,name);$('continentLegend').append(li);
}
function continentId(pid,xyz){
 let sx=0,sy=0,sz=0;
 for(let i=0;i<xyz.length;i+=3){sx+=xyz[i];sy+=xyz[i+1];sz+=xyz[i+2]}
 const [lon,lat]=rotate(identity,sx,sy,sz);
 if(lat<-57)return 6; // Antarctica
 if((lon>110&&lat<-11)||[615,61501,61502,697,69701,698].includes(pid))return 5;
 if(pid===102&&lon>-27&&lat<67)return 2; // Iceland
 if([43300,43301].includes(pid))return lon<-130&&lat<67?0:4;
 if([225,226,227,228].includes(pid)||lon<-25&&lon>-105&&lat<7)return 1;
 if((pid>=101&&pid<=185)||(pid>=16101&&pid<=18108)||(lon<-25&&lon>-169))return 0;
 if((pid>=701&&pid<=721)||pid===760||(pid>=77011&&pid<=77531))return 3;
 if((lon<60&&lon>-26&&lat>=35&&((pid>=301&&pid<400)||(pid>=3062&&pid<=3446)))||pid===7701)return 2;
 if(lon<44&&lon>-25&&lat<38)return 3;
 return 4;
}
const landGroups=rings.map(([pid,,,xyz])=>continentId(pid,xyz));
const timeline=[
 [250,'Pangaea assembled','Most major continental blocks were joined in Pangaea. Gondwana is the southern part: Africa, South America, India, Antarctica and Australia are near one another.'],
 [200,'Central Atlantic begins to open','Rifting and early seafloor spreading separated eastern North America from northwestern Africa. Look for the opening in the central Atlantic, not a sudden worldwide split.'],
 [150,'Gondwana starts separating','The Central Atlantic is wider. Gondwana is breaking into pieces; activity along its different margins does not all start at once.'],
 [120,'South Atlantic opens','South America and Africa pull apart as oceanic crust forms between them. Compare the matching margins while the ocean is still narrow.'],
 [65,'India moves north','The Atlantic widens. India is heading north toward Eurasia. Australia and Antarctica are still near one another.'],
 [0,'Today','The Atlantic separates once-joined rocks and fossil regions. The continents are still moving on tectonic plates.']
];
const map=$('map'),c=map.getContext('2d');
let age=250,category='fossils',example=0,focus=false,playing=false,raf=0,lastDraw=0,mode='explore',returnAge=null,activeMatch=-1;
const record=()=>category==='rocks'&&example===-1?rockOverview:examples[category][example];
function setButtons(container,arr,onClick,key){
 const node=$(container),focused=node.contains(document.activeElement)?document.activeElement.dataset.value:null;
 node.replaceChildren(...arr.map(([id,title])=>{
 const b=document.createElement('button');b.type='button';b.textContent=title;b.dataset.value=id;b.setAttribute('aria-pressed',key===id);b.onclick=()=>onClick(id);return b
 }));
 if(focused!==null)[...node.children].find(b=>b.dataset.value===focused)?.focus({preventScroll:true});
}

function selectMarker(i){
 const e=record(), point=e.landmarks[i];
 if(!point)return;
 if(point.match){activeMatch=i;plot()}else stop();
 $('markerTitle').textContent=(point.match??i+1)+'. '+point.label+' · '+(point.evidence||e.label);
 $('markerInfo').textContent=point.detail||explanations[e.id][i];
 const card=$('markerCard');card.hidden=false;
 if(!point.match&&card.getBoundingClientRect().bottom>window.innerHeight)card.scrollIntoView({block:'nearest'});
 for(const b of document.querySelectorAll('[data-marker-index]'))b.setAttribute('aria-expanded',Number(b.dataset.markerIndex)===i);
}
function markerButton(m,i,mapButton){
 const b=document.createElement('button'),n=m.match??i+1;b.type='button';b.dataset.markerIndex=i;
 if(m.match){b.dataset.matchNumber=m.match;b.dataset.matchSide=m.side}
 b.setAttribute('aria-controls','markerCard');b.setAttribute('aria-expanded','false');
 b.onclick=()=>selectMarker(i);
 if(mapButton){
  b.className='map-marker'; b.style.setProperty('--marker-hue',m.match?matchHues[m.side]:hues[category]);
  b.setAttribute('aria-label','Evidence '+n+': '+m.label);
  const badge=document.createElement('span');badge.textContent=n;b.append(badge);
 }else{
  b.textContent=n+'. '+m.label;
 }
 return b
}
function updateClue(){
 setButtons('categories',cats,selectCategory,category);
 const named=examples[category].map((x,i)=>[i,x.title]);
 if(category==='rocks')named.unshift([-1,rockOverview.title]);
 setButtons('examples',named,selectExample,example);
 $('examples').hidden=examples[category].length<2;
 $('marker-intro').textContent=category==='rocks'?'Matching sites share a number. Tap either one to link the pair, then play or scrub the timeline.':'Click or tap a number to see what that spot shows.';
 const e=record();$('clueTitle').textContent=e.label;$('evidenceSummary').textContent=e.short;
 activeMatch=-1;$('markerCard').hidden=true;
 $('mapMarkers').replaceChildren(...e.landmarks.map((m,i)=>markerButton(m,i,true)));
 $('markers').replaceChildren(...e.landmarks.map((m,i)=>{
  const li=document.createElement('li');li.append(markerButton(m,i,false));return li
 }));
 $('shelfSketch').hidden=category!=='fit';
 $('distanceNote').textContent=category==='fit'?'Dashed lines are approximate margin guides. True shelf breaks are underwater; the lines do not measure them.':'The numbered dots represent regions, not exact find sites. They show where the fossil or rock-bearing crust moved, not when a species lived.';
}
function showRockWorld(){
 focus=false;$('focus').textContent='Focus on evidence';$('focus').setAttribute('aria-pressed','false');
}
function selectCategory(id){stop();category=id;example=id==='rocks'?-1:0;if(example===-1)showRockWorld();returnAge=null;updateClue();show(age)}
function selectExample(n){stop();example=n;if(n===-1)showRockWorld();returnAge=null;updateClue();show(age)}
function markerGeo(m){return rotate(quat(m.pid,age),...m.r)}
function viewport(w,h,points){
 if(!focus||!points.length)return {lon:0,lat:0,dx:w/360,dy:h/180,full:true};
 let min=Infinity,max=-Infinity,lmin=90,lmax=-90;
 const x0=points[0][0];
 for(const[x,l]of points){const un=unwrap(x,x0);min=Math.min(min,un);max=Math.max(max,un);lmin=Math.min(lmin,l);lmax=Math.max(lmax,l)}
 const lon=(min+max)/2,lat=clamp((lmin+lmax)/2,-55,55);
 const dx=Math.min(w/Math.max(78,max-min+36),h/Math.max(67,lmax-lmin+30));
 return {lon,lat,dx,dy:dx,full:false};
}
function plot(){
 if(!c)return;
 const w=map.clientWidth,h=map.clientHeight;if(w<3||h<3)return;
 const scale=Math.min(2,window.devicePixelRatio||1), W=Math.round(w*scale),H=Math.round(h*scale);
 if(map.width!==W)map.width=W;if(map.height!==H)map.height=H;
 c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#0b2234';c.fillRect(0,0,w,h);
 geoCache.clear();
 const e=record(), positions=e.landmarks.map(markerGeo),{lon,lat,dx,dy,full}=viewport(w,h,positions);
 const proj=(x,y)=>[(x-lon)*dx*(full?Math.cos(clamp(y,-90,90)*RAD*.77):1)+w/2,(lat-y)*dy+h/2];
 const gridColor='rgba(166,207,234,.19)';
 c.strokeStyle=gridColor;c.lineWidth=1;
 for(let d=Math.ceil((lon-w/(2*dx))/30)*30;d<=lon+w/(2*dx);d+=30){c.beginPath();for(let y=-90;y<=90;y+=3){const p=proj(d,y);y===-90?c.moveTo(...p):c.lineTo(...p)}c.stroke()}
 for(let d=-60;d<=60;d+=30){const [left,y]=proj(-180,d),[right]=proj(180,d);c.strokeStyle=d===0?'rgba(171,227,216,.45)':gridColor;c.setLineDash(d===0?[5,4]:[]);c.beginPath();c.moveTo(full?left:0,y);c.lineTo(full?right:w,y);c.stroke()}
 c.setLineDash([]);c.save();
 if(full){
  c.beginPath();
  for(let y=-90;y<=90;y+=2){const p=proj(-180,y);y===-90?c.moveTo(...p):c.lineTo(...p)}
  for(let y=90;y>=-90;y-=2)c.lineTo(...proj(180,y));
  c.closePath();c.clip();
 }
 const coast=continents.map(()=>new Path2D()), land=[];
 for(const [i,[pid,older,younger,xyz]] of rings.entries()){
  if(age>older||age<younger)continue;
  const q=quat(pid,age),p=[];let avg=0;
  for(let j=0;j<xyz.length;j+=3){
   const [x,y]=rotate(q,xyz[j],xyz[j+1],xyz[j+2]);
   p.push([unwrap(x,p.length?p[p.length-1][0]:lon),y]);avg+=y;
  }
  const start=p[0],end=unwrap(start[0],p[p.length-1][0]);p.push([end,start[1]]);
  if(Math.abs(end-start[0])>180){const pole=avg<0?-90:90;p.push([end,pole],[start[0],pole])}
  for(const offset of [-360,0,360]){
   const path=new Path2D();
   for(let j=0;j<p.length;j++){const[x,y]=proj(p[j][0]+offset,p[j][1]);if(j===0)path.moveTo(x,y);else path.lineTo(x,y)}
   path.closePath();coast[landGroups[i]].addPath(path);land.push([path,landGroups[i]]);
  }
 }
 // The filled interiors cover the outline between adjacent blocks.
 c.lineJoin='round';c.lineWidth=w>560?3.45:2.95;
 for(const [i,path] of coast.entries()){c.strokeStyle=continents[i][1];c.stroke(path)}
 c.lineWidth=1.8;
 for(const [path,i] of land){c.strokeStyle=c.fillStyle=continents[i][2];c.fill(path);c.stroke(path)}
 c.restore();
 const occupied=[];
 const rendered=positions.map(([x,y])=>proj(unwrap(x,lon),y));
 c.font='600 '+(w>580?12:10)+'px system-ui,sans-serif';c.textBaseline='middle';c.textAlign='center';
 for(const m of labels){
  const [x,y]=markerGeo(m),[px,py]=proj(unwrap(x,lon),y);
  if(px<26||px>w-26||py<10||py>h-10)continue;
  const width=c.measureText(m.label).width+.5;
  if(occupied.some(([u,v,l])=>Math.abs(v-py)<12&&Math.abs(u-px)<(l+width)/2+6)||rendered.some(([u,v])=>Math.abs(v-py)<13&&Math.abs(u-px)<width/2+12))continue;
  c.lineWidth=3;c.strokeStyle='#172b3b';c.strokeText(m.label,px,py);c.fillStyle=m.colour;c.fillText(m.label,px,py);
  occupied.push([px,py,width]);
 }
 if(e.trace){
  c.setLineDash([6,4]);c.strokeStyle=hues[category];c.lineWidth=2.3;
  for(const [pid,xyzs] of e.trace){
   const q=quat(pid,age);let prev=lon;const coords=xyzs.map(xyz=>{const [x,y]=rotate(q,...xyz);prev=unwrap(x,prev);return [prev,y]});
   for(const offset of [-360,0,360]){c.beginPath();coords.forEach(([x,y],i)=>{const p=proj(x+offset,y);i?c.lineTo(...p):c.moveTo(...p)});c.stroke()}
  }
  c.setLineDash([]);
 }
 const badges=[];
 rendered.forEach(([px,py],j)=>{
  const target=$('mapMarkers').children[j];
  if(!target)return;
  target.hidden=false;
  const r=w>530?10:8;let bx=clamp(px,3+r,w-3-r),by=clamp(py,3+r,h-3-r);
  const spot=[bx,by];
  let a=0;
  while(badges.some(([x,y])=>Math.hypot(x-bx,y-by)<Math.max(2*r+3,34))&&a<18){
    const angle=(a%6)*Math.PI/3,sp=Math.max(2*r+5,35)*(1+Math.floor(a/6));a++;
    bx=clamp(spot[0]+Math.cos(angle)*sp,3+r,w-3-r);by=clamp(spot[1]+Math.sin(angle)*sp,3+r,h-3-r)
  }
  if(Math.hypot(px-bx,py-by)>3){c.beginPath();c.moveTo(px,py);c.lineTo(bx,by);c.strokeStyle='#f1f4f8';c.lineWidth=1.3;c.stroke()}
  target.style.left=bx+'px';target.style.top=by+'px';badges.push([bx,by]);
 });
 const chosen=e.landmarks[activeMatch];
 const partner=chosen?.match?e.landmarks.findIndex(m=>m.match===chosen.match&&m.side!==chosen.side&&m.slot===chosen.slot):-1;
 for(const [j,b] of [...$('mapMarkers').children].entries())b.classList.toggle('linked',partner!==-1&&(j===partner||j===activeMatch));
 if(partner!==-1){
  const a=rendered[activeMatch],b=rendered[partner];
  c.save();c.strokeStyle='#fff0cc';c.lineWidth=2;
  c.shadowColor='#041723';c.shadowBlur=3;
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.restore();
 }

}
function getEra(a){
 let best=timeline[0];for(let i=0;i<timeline.length;i++)if(a<=timeline[i][0])best=timeline[i];return best;
}
function show(a){
 age=clamp(a,0,250);
 const n=Math.round(age);const era=getEra(n);
 $('age').textContent=n?n+' Ma':'0 Ma · Today';
 $('eraTitle').textContent=era[1];$('era').textContent=era[2];
 $('timeline').value=250-n;
 $('timeline').setAttribute('aria-valuetext',n?n+' million years ago':'Present day');
 map.setAttribute('aria-label','Model of continental blocks '+(n?'at '+n+' million years ago':'today')+' with '+record().label+' evidence marked.');
 $('compare').textContent=n>0?'Compare with today':'Return to earlier view';
 for(const b of $('periods').children)b.setAttribute('aria-pressed',Number(b.dataset.value)===n);
 plot();
}
function stop(){playing=false;if(raf)cancelAnimationFrame(raf);raf=0;$('play').textContent=age===0?'Replay':'Play';$('play').setAttribute('aria-pressed','false')}
function go(n){stop();show(n);stop()}
function tick(t){
 if(!playing)return;
 if(t-lastDraw>=33){const elapsed=t-lastDraw;lastDraw=t;show(Math.max(0,age-Math.min(elapsed,100)*.011*Number($('speed').value)))}
 if(age<=0){stop();return;}raf=requestAnimationFrame(tick);
}
$('play').onclick=()=>{if(playing){stop();return}if(age===0)show(250);playing=true;lastDraw=performance.now();$('play').textContent='Pause';$('play').setAttribute('aria-pressed','true');raf=requestAnimationFrame(tick)};
$('restart').onclick=()=>{returnAge=null;go(250)};
$('timeline').oninput=e=>{returnAge=null;go(250-Number(e.currentTarget.value))};
$('focus').onclick=()=>{focus=!focus;$('focus').textContent=focus?'Show whole world':'Focus on evidence';$('focus').setAttribute('aria-pressed',focus);plot()};
$('compare').onclick=()=>{if(Math.round(age)===0){go(returnAge??record().ideal);returnAge=null}else{returnAge=age;go(0)}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
setButtons('periods',timeline.map(([n])=>[n,n?n+' Ma':'Today']),n=>{returnAge=null;go(n)},250);
const quiz=[
 ['fossils',0,250,'Why do Mesosaurus fossils in South America and southern Africa support continental drift?',[
 'The continents were once close enough to share habitat.','They show Mesosaurus swam across the modern Atlantic.','They tell us the continents move at an unchanging speed.'
 ],0,'The same kind of fossil on both continents is easier to explain if the continents shared suitable habitats before the modern Atlantic opened.'],
 ['fit',0,0,'For the continental fit, which edge is the better place to compare?',[
 'The shoreline at modern high tide.','The submerged edges of the continental margins.','The centre line of the Atlantic Ocean.'
 ],1,'Modern shorelines respond to sea level, erosion and sediment deposition. The continental margins offshore are a better large-scale comparison.'],
 ['rocks',0,250,'What would make two distant mountain belts a convincing geological match?',[
 'They have equally tall peaks.','They are both snowy today.','Their older bedrock, structures and geological ages line up.'
 ],2,'Present heights can change with erosion and uplift. Comparable basement ages and structures tell us more about whether the rocks formed in related geological events.'],
 ['climate',0,250,'How does reconstructing Gondwana help explain similar glacial evidence on widely separated landmasses?',[
 'It places those landmasses near one another at southern latitudes.','It shows all of Earth was always completely frozen.','It proves that all modern climates have stayed the same.'
 ],0,'Their reconstructed geography makes it possible for glaciation to affect several nearby regions, which later moved apart. Glacial deposits and scratches are evidence left in the rocks.'],
 ['rocks',1,120,'Why is a radiometric mineral age useful when comparing rocks across an ocean?',[
 'It shows the modern water temperature.','It lets geologists test whether the rocks record the same ancient event.','It gives the exact day when the ocean opened.'
 ],1,'A mineral can record when it formed or changed. Matching ages plus compatible geology and chemistry can test a correlation, but the mineral alone does not date the modern ocean.'],
 ['fossils',1,250,'What still needs explaining after the continents look like puzzle pieces?',[
 'Nothing: similar outlines prove drift by themselves.','Only whether the fit is pretty.','Whether fossils, rock belts and ancient climate clues agree with the fit.'
 ],2,'Several independent clues lining up is stronger than a good visual fit. Modern plate tectonics also explains how movement occurs; that mechanism was not established by Wegener.']
];
let quizIndex=0,revealed=false,checked=false;
function loadQuiz(){
 revealed=false;checked=false;const attempt={};
 const [cat,n,t,q,options,answer,solution]=quiz[quizIndex];category=cat;example=n;returnAge=null;updateClue();go(t);
 $('quizCount').textContent='Question '+(quizIndex+1)+' of '+quiz.length+' · Use the map to investigate.';
 $('question').textContent=q;$('solution').textContent=solution;$('worked').open=false;
 $('feedback').textContent='';$('feedback').className='';
 $('options').replaceChildren(...options.map((s,i)=>{
  const l=document.createElement('label'),inp=document.createElement('input');l.className='quiz-option';inp.type='radio';inp.name='answer';inp.value=i;l.append(inp,s);return l
 }));
 $('checkForm').onsubmit=evt=>{evt.preventDefault();const choice=$('options').querySelector('input:checked'),out=$('feedback');if(!choice){out.textContent='Choose an answer first.';out.className='hint';return}
  if($('worked').open&&!checked)revealed=true;
  const correct=Number(choice.value)===answer;
  globalThis.FPLTrackCheck?.('quiz',attempt,correct,{prompt:q,answer:options[Number(choice.value)],correctAnswer:options[answer],solution:[solution],solutionRevealed:revealed});
  checked=true;out.textContent=correct?'Correct. '+solution:'Not quite. Compare the clues on the map and try again.';out.className=correct?'good':'hint'
 };
}
$('worked').addEventListener('toggle',()=>{if(mode==='quiz'&&$('worked').open&&!checked)revealed=true;});
$('next').onclick=()=>{quizIndex=(quizIndex+1)%quiz.length;loadQuiz()};
function setMode(m){
 if(mode===m)return;mode=m;stop();$('explore').setAttribute('aria-pressed',m==='explore');$('quizMode').setAttribute('aria-pressed',m==='quiz');$('quizPanel').hidden=m!=='quiz';$('layout').classList.toggle('swap',m==='quiz');
 if(m==='quiz'){$('layout').prepend($('quizPanel'));loadQuiz()}
 else $('layout').append($('quizPanel'));
}
$('explore').onclick=()=>setMode('explore');$('quizMode').onclick=()=>setMode('quiz');
updateClue();show(250);
if(!rings.length){$('era').textContent='The map data could not load. Reload the lab to try again.';$('play').disabled=true;}
new ResizeObserver(plot).observe(map);
})();
