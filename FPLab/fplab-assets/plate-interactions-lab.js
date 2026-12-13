(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const models = {
 peru: {
  type:'Convergent · ocean–continent', heading:'From the trench to the Andes', caption:'From the Pacific to the Andes', view:'West → east cross-section · Southern Peru', rate:7, motion:'together', melts:true,
  context:'The oceanic Nazca Plate descends east beneath the continental South American Plate. Look offshore for the trench and inland for the volcanic arc.',
  tip:'Follow the water-rich fluids up and the earthquake markers down. Melt forms in the hot mantle wedge above the slab. The descending plate does not turn into a river of magma.',
  stages:[
   ['Starting section','This is a schematic slice across an already active margin. The shallowest earthquake markers are near the trench; deeper ones make the dipping slab visible beneath Peru.'],
   ['The slab descends','Water-rich fluids leave the descending slab. They lower the melting temperature of mantle rock above it, allowing some of that rock to melt.'],
   ['The margin changes','Convergence shortens and thickens the upper plate. Magma can rise into its crust, where some collects and some feeds eruptions inland.'],
   ['Two kinds of uplift','Compare the broad mountain belt with the individual volcanic cone. Crustal thickening helps raise the Andes; eruptions also build up the volcano.']],
  key:[['Peru–Chile Trench','The Nazca Plate bends below the seafloor, offshore.'],['Downgoing Nazca slab','Thin oceanic crust and attached upper mantle descend to the east.'],['Earthquake zone','Red crosshairs mark earthquake locations from shallow to deep along the slab.','earthquakes'],['Fluids and mantle wedge','Water stored in minerals in the sinking slab is released (cyan). It lowers the melting temperature of mantle rock above the slab. Some of that mantle rock melts, forming magma (orange).','melting'],['Andes and volcanic arc','Uplift raises the broad belt; a volcanic cone grows where magma reaches the surface.']]
 },
 island: {
  type:'Convergent · ocean–ocean', heading:'A trench and a volcanic island arc', caption:'Can a volcano build an island?', view:'Cross-section · Mariana Trench and arc', rate:5, motion:'together', melts:true,
  context:'The denser oceanic Pacific Plate descends beneath the oceanic Mariana margin. An arc of volcanoes forms on the overriding plate.',
  tip:'Compare the Marianas with southern Peru. Both involve a slab, a trench and fluid-assisted melting, but this upper plate is oceanic.',
  stages:[
   ['A submarine beginning','The Pacific Plate bends down at the trench. The overriding plate lies beneath an ocean, not a continent.'],
   ['A zone of melting','Fluids escape from the slab. Some of the overlying mantle wedge melts, and magma rises.'],
   ['Building a submarine volcano','Lava and volcanic debris accumulate on the seafloor. This model represents one volcano in a longer arc.'],
   ['An island emerges','Repeated eruptions can build a volcano high enough to break the sea surface. Some volcanoes remain underwater.']],
  key:[['Mariana Trench','A deep trench marks the bending plate.'],['Downgoing Pacific slab','The Pacific Plate sinks beneath oceanic lithosphere.'],['Earthquake zone','Earthquakes can occur at shallow, intermediate and deep locations along the slab.','earthquakes'],['Mantle melting and magma','Water released from minerals in the sinking plate (cyan) lowers the melting temperature of the mantle rock above it. Some mantle rock melts, forming magma (orange).','melting'],['Volcanic island arc','Volcanic material can build a seafloor mound into an island.']]
 },
 collision: {
  type:'Convergent · continent–continent', heading:'A high mountain belt without a volcanic arc', caption:'When continents collide', view:'Cross-section · Himalayas', rate:4, motion:'together', melts:false,
  context:'Continental India and Eurasia collide. The relatively buoyant continents shorten and thicken rather than behaving like two dense ocean plates.',
  tip:'Watch both the peaks and the deep crust below them. Tall mountains here do not require a chain of volcanoes like the Andes.',
  stages:[
   ['Continental rocks meet','The two continental masses are already in contact at the start of this model.'],
   ['The crust shortens','Compression folds layers and pushes some slices over or beneath others on thrust faults.'],
   ['A deep crustal root','Crust thickens below the mountain belt as the land surface rises above it.'],
   ['A high mountain belt','Ongoing convergence can keep raising the range while erosion wears it down. The illustration exaggerates relief.']],
  key:[['Fold and thrust belt','Compression bends and stacks continental rock layers.'],['Thickened crustal root','Continental crust extends farther beneath the mountain belt.'],['Earthquakes in the crust','Shallow earthquakes can occur on active faults as the continents converge.','earthquakes'],['High peaks','Higher ground develops where continental crust is shortened and thickened.']]
 },
 rift: {
  type:'Divergent · continental rift', heading:'Stretch a continent and watch a valley form', caption:'A continent begins to stretch', view:'Cross-section · East African Rift', rate:2, motion:'apart', melts:true,
  context:'Continental lithosphere stretches and thins. Sections of crust drop down along normal faults to form a rift valley.',
  tip:'A continental rift does not have to become an ocean. If extension keeps going far enough, parts of a rift can split and begin forming oceanic crust, but many rifts stop first.',
  stages:[
   ['Unstretched surface','At this model’s start, a broad continental surface spans the section.'],
   ['Normal faults develop','As the two sides move apart, the block between the faults slips downward relative to its neighbours.'],
   ['The rift deepens','The crust thins in the middle. Rising mantle can partially melt as pressure decreases, sometimes producing volcanoes.'],
   ['A lasting rift valley','The central valley is lower than its flanks. Water can collect in low spots and form lakes.']],
  key:[['Normal faults','The central block sinks along sloping fractures as the crust is stretched.'],['Rift valley','The low block can host lakes or sediments.'],['Shallow earthquakes','Faults within the upper crust can slip suddenly.','earthquakes'],['Thinning and possible melt','Mostly solid mantle (pale dashed arrow) can rise under the thinned crust and partially melt as pressure drops.','melting']]
 },
 ridge: {
  type:'Divergent · oceanic spreading', heading:'Make new seafloor at a mid-ocean ridge', caption:'Where oceanic crust is made', view:'Cross-section · Mid-Atlantic Ridge', rate:3, motion:'apart', melts:true,
  context:'Two oceanic plates move apart at a ridge. Hot, mostly solid mantle rises to fill the space. As pressure drops, some rock melts.',
  tip:'The youngest seafloor is at the ridge. The bands in the model are age markers, not a measured magnetic record.',
  stages:[
   ['An active ridge','The plates are already diverging. The opening is exaggerated to show the process.'],
   ['Pressure decreases','Hot mantle rises. Lower pressure allows a small fraction to melt without adding heat.'],
   ['New basaltic crust','Magma rises and cools beneath or on the seafloor, adding new crust at the ridge.'],
   ['Older crust moves outward','Newer crust forms at the centre while older crust moves away on both sides. The youngest bands stay nearest the ridge.']],
  key:[['Mid-ocean ridge','The ridge axis marks the oceanic spreading centre.'],['Crust moves outward','New crust forms at the ridge while previously formed crust moves away.'],['Shallow earthquakes','Faults near the opening can produce shallow earthquakes.','earthquakes'],['Decompression melting','Mostly solid mantle (pale dashed arrow) rises and partially melts as pressure drops. Magma (orange) cools into new crust.','melting']]
 },
 transform: {
  type:'Transform · horizontal sliding', heading:'Slide sideways without making new crust', caption:'Follow a feature cut by the fault', view:'Map view · San Andreas Fault', rate:3, motion:'past one another', melts:false,
  context:'The plates slide horizontally past each other. Use the offset blue channel as a marker of accumulated motion.',
  tip:'The channel is an illustrative marker, not a river expected to survive unchanged for millions of years. The two arrows show motion parallel to the fault.',
  stages:[
   ['An aligned marker','At the start, the two blue channel segments line up across the fault. This is a top-down view, not a cross-section.'],
   ['Small offsets add up','The plates slide in opposite directions in this reference frame, forming an offset at the fault.'],
   ['An offset landscape','Over long times, features crossing a fault can be displaced. Neither plate is sinking, and the fault does not create oceanic crust.'],
   ['Slow motion, sudden slip','A fault can remain locked while motion builds stress. Earthquake slip lasts seconds or minutes, even though the long-term displacement shown here accumulates over millions of years.']],
  key:[['Transform fault','The fault separates the plates. Motion is parallel to it.'],['Offset channel','The two blue segments started as a single continuous marker.'],['Shallow earthquake zone','Earthquakes can occur where locked sections slip.','earthquakes'],['Second offset marker','A pale dashed marker provides another way to compare positions across the fault.']]
 }
};

const inks={land:'#ccb78a',plate:'#436d82',mantle:'#584347',crust:'#91775e',silts:'#d4aa81',magma:'#ffae67',fluid:'#79eced',motion:'#a1f5d6',mantleFlow:'#f0d7c8',quake:'#ff535d'};
const limit=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const f=(x)=>x.toFixed(2);
const points=(coords)=>coords.map(([x,y])=>f(x)+' '+f(y)).join(' ');
const poly=(coords, fill, attrs='')=>`<polygon points="${points(coords)}" fill="${fill}" ${attrs}/>`;
const path=(d,stroke='none',width=1,fill='none',extra='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const guide=(x1,y1,x2,y2,stroke='#c5dded',width=2,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${extra}/>`;
const label=(x,y,string, opts='')=>`<text x="${x}" y="${y}" class="plate-diagram-label ${opts}" text-anchor="middle">${string}</text>`;
const badge=(i,x,y)=>`<g><circle class="plate-diagram-badge" cx="${x}" cy="${y}" r="15"/><text class="plate-diagram-number" x="${x}" y="${y+7.3}" text-anchor="middle">${i}</text></g>`;
const quake=(x,y)=>`<g data-earthquake-target="" transform="translate(${x} ${y})">
 <circle r="24" fill="transparent" class="plate-quake-halo"/>
 <g pointer-events="none" fill="none" stroke="#202032" stroke-width="3.3"><circle r="11"/><circle r="7.4"/><path d="M-15 0H-5M5 0H15M0 -15V-5M0 5V15"/></g>
 <g fill="none" stroke="${inks.quake}" stroke-width="1.75"><circle r="11"/><circle r="7.4"/><path d="M-15 0H-5M5 0H15M0 -15V-5M0 5V15"/></g>
 <path d="M-5 0H5M0 -5V5" stroke="${inks.quake}" stroke-width=".7"/><circle r="1.7" fill="${inks.quake}"/>
 </g>`;
const mintArrow=(x1,y1,x2,y2,prefix)=>guide(x1,y1,x2,y2,inks.motion,5,`marker-end="url(#${prefix}-arrow)"`);
const flow=(d,c,p,more='')=>path(d,c,4,'none',`marker-end="url(#${p}-${c===inks.fluid?'fluid':c===inks.mantleFlow?'mantle-up':'lava'})" ${more}`);
const ease=(u)=>{const t=limit(u);return t*t*(3-2*t)};
const keyed=(p,key)=>'url(#'+p+'-'+key+')';
function defs(prefix){
 const gradient=(key,top,bottom)=>`<linearGradient id="${prefix}-${key}" x2="0" y2="100%"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
 const arrow=(key,c)=>`<marker id="${prefix}-${key}" markerWidth="5.5" markerHeight="5.5" refX="4.9" refY="2.75" orient="auto"><path d="M0 .2 5.3 2.75 0 5.3z" fill="${c}"/></marker>`;
 return `<defs>${gradient('sky','#102d4a','#477188')}${gradient('water','#277bab','#153b67')}${gradient('mantle','#67494a','#352d3a')}${gradient('crust','#bb9d79','#776660')}${gradient('slab','#6792a5','#365363')}
 <pattern id="${prefix}-texture" width="19" height="14" patternUnits="userSpaceOnUse"><path d="M1 10h3m3-7h4m4 8h2" stroke="#d5bd9d" stroke-opacity=".26" stroke-linecap="round"/></pattern>
 ${arrow('arrow',inks.motion)}${arrow('fluid',inks.fluid)}${arrow('lava',inks.magma)}${arrow('mantle-up',inks.mantleFlow)}</defs>`;
}
function backgrounds(p,sea=false){
 let s=`<rect width="840" height="416" fill="${keyed(p,'mantle')}"/><rect width="840" height="172" fill="${keyed(p,'sky')}"/>`;
 for(let x=78;x<840;x+=137){
   const y=322+((x*23)%66);
   s+=path(`M${x-20} ${y}q15 -8 40 -6`,'#cda3a1',1.1,'none','opacity=".26"');
 }
 if(sea) s+=guide(0,145,840,145,'#b1ddf1',1.5,'opacity=".44" stroke-dasharray="5 7"');
 return s;
}
function seafill(p,d){return path(d,'none',1,keyed(p,'water'))}
function continent(p,d,tex=true){return path(d,'#f5d1a0',1.5,keyed(p,'crust'))+(tex?path(d,'none',1,keyed(p,'texture')):'')}
function slab(p,d){return path(d,'#93c2d7',1.7,keyed(p,'slab'))}
function subduction(kind,v,p,opts){
 const peru=kind==='peru', growth=ease(v), trench=195+growth*12;
 const eruptions=arcEvents.map(t=>ease((v-t)/.075));
 const deck=eruptions.reduce((sum,n)=>sum+n,0),base=peru?143-21*growth:199-3*growth;
 const cone=deck*(peru?11:25),summit=base-cone;
 const shoulder=base+3,cx=peru?602:574;
 const craterDepth=peru?Math.min(5,cone*.39):0,vegY=summit+craterDepth;
 // The Peru cone blankets a wide part of the raised terrain. A small summit crater and
 // uneven flanks make it easier to distinguish from the broader uplifted mountain belt.
 const profileLeft=530,profileRight=672;
 const profile=`C545 ${base+3} 558 ${base-cone*.20} 572 ${base-cone*.37}
 Q584 ${base-cone*.55} 589 ${base-cone*.77} Q594 ${summit-1} 598 ${summit}
 Q602 ${vegY+1} 606 ${summit+1} Q612 ${summit-1} 618 ${base-cone*.74}
 C635 ${base-cone*.26} 651 ${base+10} ${profileRight} ${base+9}`;
 const burstAt=arcEvents.find(t=>v>=t&&v<t+.075);
 const burst=burstAt===undefined?-1:(v-burstAt)/.075;
 const peakL=peru?142-40*growth:192-8*growth;
 const peakR=peru?141-56*growth:205-6*growth;
 const upper=peru?
  `M288 ${trench}C315 ${trench-2} 337 182 368 175 Q395 164 414 145L475 136 514 ${peakL+16} ${profileLeft} ${base+4} ${profile} L684 ${peakR} 711 ${peakR+21} 752 ${peakR+14} 780 ${peakR+25} 840 ${peakR+23}`:
  `M288 ${trench} C365 200 444 202 489 196 Q510 ${peakL} 530 ${peakL} L550 ${shoulder} 574 ${vegY} 598 ${shoulder+3} 625 ${peakR} Q737 201 840 198`;
 const geometry=upper+(peru?' L840 233 Q742 225 633 237 Q468 255 288 '+trench+'Z':' L840 219 Q733 219 630 228 Q435 236 288 '+trench+'Z');
 const lower=`M0 170 C97 168 188 173 238 181 Q264 187 288 ${trench} C349 ${trench+10} 397 230 446 263 C542 314 620 367 692 416 L648 416 C552 357 487 322 425 290 C369 262 333 ${trench+38} 277 ${trench+30} Q219 200 0 203 Z`;
 let s=backgrounds(p,true);
 const leftwater=peru?`M0 145 H414 V145 Q395 164 368 175 C337 182 315 ${trench-2} 288 ${trench} Q255 184 238 181 C188 173 97 168 0 170Z`:`M0 145 H840 V198 C737 201 666 203 625 ${peakR} L598 ${shoulder+3} 574 ${Math.max(145,vegY)} 550 ${shoulder} 530 ${peakL} Q510 ${peakL} 489 196 C444 202 365 200 288 ${trench} Q264 187 238 181 C188 173 97 168 0 170Z`;
 s+=seafill(p,leftwater);
 s+=slab(p,lower);
 s+=peru?continent(p,geometry):slab(p,geometry);
 s+=path(upper,peru?'#fbd7a6':'#94c3d3',2.25);
 if(peru) {
  s+=path('M423 172 Q474 163 508 171 Q561 185 600 171 T740 171 Q789 163 840 170','#6d584e',2,'none','opacity=".78"');
  s+=path('M381 190 Q458 180 502 197 T626 198 Q749 181 840 193','#725b50',2,'none','opacity=".8"');
 } else {
  // The island emerges when its summit crosses the sea surface.
  if(vegY<145) s+=poly([[574,vegY],[574+(145-vegY)*18/28,145],[574-(145-vegY)*22/34,145]],'#c5a17b','stroke="#f5ca9a" stroke-width="1"');
  s+=path('M346 202 Q407 214 462 210 M649 209 Q720 210 837 207','#bf9c81',1.5);
 }
 if(cone>.5){
   if(peru){
     s+=path(`M${profileLeft} ${base+4} ${profile} Q638 ${base+12} 601 ${base+10} Q565 ${base+13} ${profileLeft} ${base+4} Z`,'#edb78a',1.1,'#a67056','data-arc-cone="" data-cone-profile="broad-crater"');
     for(let k=0;k<eruptions.length;k++)if(eruptions[k]>.15){
       const level=base-(k+.27)*11;
       if(level>summit+2){
         const reach=45*((level-summit)/Math.max(1,cone));
         s+=path(`M${cx-reach} ${level+3} Q${cx-14} ${level-2} ${cx} ${level} T${cx+reach+3} ${level+5}`,'#efaf89',1.35);
       }
     }
     if(cone>7)s+=path(`M598 ${summit+.9} Q602 ${vegY+1} 606 ${summit+2}`,'#513d39',1.8);
   }else{
     const width=25;
     s+=poly([[cx-width,shoulder],[cx-4,vegY+2],[cx+3,vegY+2],[cx+width,shoulder+3]],'#a16c53','data-arc-cone="" stroke="#ffc98a" stroke-width="1.35"');
     for(let k=0;k<eruptions.length;k++)if(eruptions[k]>.09){
       const mid=base-(k+.35)*25,w=width*(mid-vegY)/Math.max(1,base-vegY);
       if(mid>vegY+2)s+=path(`M${cx-w} ${mid} Q${cx} ${mid+4} ${cx+w} ${mid}`,'#fac39d',1.4);
     }
   }
 }
 if(opts.melting && v>=.13){
   const low=peru?269:264,crown=peru?214:222;
   s+=`<ellipse cx="${cx-103}" cy="${crown+18}" rx="23" ry="10" transform="rotate(-13 ${cx-103} ${crown+18})" fill="#dc895a" opacity=".73"/>`;
   s+=flow(`M${cx-131} ${low} Q${cx-121} ${low-10} ${cx-114} ${crown+24}`,inks.fluid,p,'stroke-dasharray="3 6"');
   s+=flow(`M${cx-91} ${low+14} Q${cx-93} ${low-7} ${cx-99} ${crown+23}`,inks.fluid,p,'stroke-dasharray="3 6"');
   s+=flow(`M${cx-93} ${crown+15} Q${cx-35} ${crown-12} ${cx-20} ${vegY+67} Q${cx-7} ${vegY+52} ${cx-3} ${vegY+20}`,inks.magma,p);
   const chamberY=Math.min(vegY+48,crown-18);
   const wave=(v-.13)/.06;
   // Cyan fluids detach from slab; orange melt pockets originate above it.
   s+='<g data-rising-fluids="">';
   for(let i=0;i<4;i++){
     const u=((wave+i*.25)%1+1)%1;
     const fx=(cx-132)+u*30+(i%2)*19,fy=low+12*(i%2)-u*55;
     s+=`<circle cx="${f(fx)}" cy="${f(fy)}" r="${3+u*1.4}" fill="#8bf1ef" opacity="${f(.35+Math.sin(u*Math.PI)*.65)}"/>`;
   }
   s+='</g><g data-rising-magma="">';
   const meltX=cx-100,meltY=crown+17;
   for(let i=0;i<5;i++){
     const u=((wave*.65+i*.2)%1+1)%1;
     const mx=meltX+(100*Math.sin(u*Math.PI/2)),my=meltY-(meltY-chamberY)*u;
     const size=3.7+u*3.1;
     s+=`<ellipse cx="${f(mx)}" cy="${f(my)}" rx="${f(size)}" ry="${f(size*.7)}" fill="#ffbc5b" stroke="#763619" stroke-width="1.5"/>`;
   }
   s+=`<ellipse cx="${cx}" cy="${f(chamberY)}" rx="${f(12+4*Math.sin(wave*1.9)**2)}" ry="6" fill="#f49155" stroke="#ffd184" stroke-width="1.2"/>`;
   s+='</g>';
   if(burst>=0 && burst<=1) {
    s+=path(`M${cx-9} ${vegY+12} ${cx} ${vegY} ${cx+8} ${vegY+10}`,inks.magma,2.5);
    const spread=Math.sin(burst*Math.PI), height=12+30*spread;
    s+=`<g data-eruption="" opacity="${f(Math.min(1,spread*2.7+.17))}">`;
    s+=path(`M${cx} ${chamberY} Q${cx+3} ${vegY+23} ${cx} ${vegY-2}`,'#ffab5b',5);
    if(peru||vegY<145){
      for(let i=0;i<6;i++){
        const a=i*1.96-burst*2.6;
        s+=`<circle cx="${f(cx+Math.sin(a)*(7+spread*22))}" cy="${f(vegY-height-(i%3)*7)}" r="${f(4+spread*(6+i%3*2))}" fill="${i%2?'#998b87':'#c6a899'}"/>`;
      }
    }
    for(const dx of [-1,1]){
     const tip=cx+dx*(10+spread*16);
     s+=path(`M${cx} ${vegY} Q${cx+dx*10} ${vegY-5-height*.31} ${tip} ${vegY+height*.32}`,'#ffb547',3.7);
    }
    s+='</g>';
   }
   s+=badge(4,cx-58,crown+36);
 }
 if(opts.earthquakes){
  for(const [x,y] of [[308,trench+9],[365,trench+24],[428,269],[493,301],[564,341],[637,385]])s+=quake(x,y);
  s+=badge(3,435,308);
 }
 if(opts.motion){
  s+=mintArrow(58,151,174,151,p)+mintArrow(774,peru?103-30*growth:163,689,peru?103-30*growth:163,p);
  // Successive tracers advance with the material, turn at the trench and descend inside the slab.
  const track=[[8,185],[112,186],[215,192],[278,trench+12],[343,trench+31],[416,262],[497,311],[576,360],[663,408]];
  const lengths=[0];
  for(let i=1;i<track.length;i++)lengths.push(lengths[i-1]+Math.hypot(track[i][0]-track[i-1][0],track[i][1]-track[i-1][1]));
  const total=lengths.at(-1);
  s+='<g data-subducting-tracers="">';
  for(let i=0;i<9;i++){
    const u=(v*4.8+i/9)%1, distance=u*total;
    const j=Math.max(1,lengths.findIndex(n=>n>=distance)),q=(distance-lengths[j-1])/(lengths[j]-lengths[j-1]);
    const [[ax,ay],[bx,by]]=[track[j-1],track[j]],x=ax+(bx-ax)*q,y=ay+(by-ay)*q;
    const tilt=Math.atan2(by-ay,bx-ax)*180/Math.PI;
    s+=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(tilt)})" opacity="${f(Math.min(1,u*19,(1-u)*15))}"><path d="M-7 -7L4 0L-7 7" fill="none" stroke="#173547" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M-7 -7L4 0L-7 7" fill="none" stroke="#9ef6db" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  s+='</g>';
 }
 s+=badge(1,276,trench-31)+badge(2,611,377)+badge(5,peru?650:618,peru?Math.max(80,vegY-15):vegY-15);
 s+=label(119,53,peru?'PACIFIC OCEAN · WEST':'PACIFIC PLATE')+label(peru?694:696,48,peru?'SOUTH AMERICA · EAST':'MARIANA MARGIN');
 s+=label(119,224,peru?'NAZCA PLATE':'PACIFIC PLATE')+label(735,382,'Mostly solid mantle','small');
 return s;
}
function collision(v,p,o){
 const g=ease(v), a=131-57*g, b=127-72*g, root=230+93*g, tip=19*g;
 const surface=`M0 149 C76 147 135 151 181 145 L234 ${148-tip} 279 ${145-tip} 326 ${a+18} 355 ${a} 384 ${a+27} 416 ${b+21} 444 ${b} 471 ${b+24} 514 ${a+8} 550 ${a+19} 600 ${137-tip} 652 ${145-tip/2} Q757 149 840 146`;
 const d=surface+` L840 245 C685 245 596 231 529 ${root-34} Q436 ${root+27} 359 ${root-4} Q315 ${root-23} 275 244 Q131 237 0 249 Z`;
 let s=backgrounds(p)+continent(p,d)+path(surface,'#f5d1a0',2.1);
 for(let k=0;k<4;k++){
   const y=169+k*12;
   s+=path(`M0 ${y+4} Q104 ${y-4} 214 ${y+3} Q275 ${y+7} 326 ${y-10*g} Q364 ${y-35*g} 393 ${y+16*g} Q424 ${y+45*g} 459 ${y+17*g} Q491 ${y-13*g} 521 ${y+1} Q664 ${y+6} 840 ${y-1}`,k%2?'#665553':'#e1bd97',2,'none','opacity=".8"');
 }
 s+=path(`M338 ${a+15} Q365 ${a+45} 419 ${201+28*g} T525 ${235+28*g}`,'#493c3d',3);
 s+=path(`M515 ${a+9} Q482 ${a+53} 433 ${211+27*g} T318 ${231+30*g}`,'#493c3d',2.4);
 if(o.earthquakes){for(const [x,y] of [[355,a+42],[388,186+12*g],[458,203+22*g],[494,188+14*g]])s+=quake(x,y);s+=badge(3,528,220+16*g)}
 if(o.motion){
  const shift=Math.sin(v*8)*12;
  s+=mintArrow(63+shift,118,189+shift,118,p)+mintArrow(778-shift,118,664-shift,118,p);
 }
 s+=badge(1,333,a+48)+badge(2,426,root+26)+badge(4,444,b-23);
 s+=label(114,51,'INDIAN PLATE')+label(719,51,'EURASIAN PLATE')+label(420,392,'Mostly solid mantle','small');
 return s;
}
function rift(v,p,o){
 const g=ease(v), bed=149+63*g, depth=289-20*g,w=54+18*g;
 const x1=420-w,x2=420+w,leftDip=190+31*g,rightDip=194+27*g;
 const surf=`M0 148 Q140 145 220 146 L308 ${143-g*18} 330 ${139-g*27} L${x1} ${bed} Q401 ${bed+5} 420 ${bed+8} Q443 ${bed+8} ${x2} ${bed} L512 ${140-g*22} 567 ${148-g*9} Q702 143 840 148`;
 const d=surf+` L840 272 Q715 273 593 258 Q522 253 496 ${depth+22} Q420 ${depth-32} 345 ${depth+25} Q223 264 0 273Z`;
 let s=backgrounds(p)+continent(p,d)+path(surf,'#f5d1a0',2);
 for(let k=0;k<3;k++){
  const y=176+k*14;
  s+=path(`M0 ${y} Q172 ${y+4} 316 ${y-11*g} M${x1+7} ${bed+13+k*12-18*g} Q421 ${bed+23+k*11-18*g} ${x2-7} ${bed+13+k*12-18*g} M525 ${y-10*g} Q641 ${y+8} 840 ${y+1}`,'#68514b',2);
 }
 s+=path(`M330 ${139-27*g} L392 ${leftDip+18}`,'#382f35',3)+path(`M512 ${140-22*g} L452 ${rightDip+17}`,'#382f35',3);
 if(g>.46)s+=seafill(p,`M386 ${bed+2}H458Q422 ${bed+16} 386 ${bed+2}Z`);
 if(o.melting && v>.24){
  s+=`<ellipse cx="420" cy="${depth+32}" rx="24" ry="11" fill="#d68857" opacity=".8"/>`+flow(`M420 ${depth+85} V${depth+45}`,inks.mantleFlow,p,'stroke-dasharray="4 5"');
  s+=badge(4,466,depth+32);
 }
 if(o.earthquakes){s+=quake(356,168+17*g)+quake(483,180+13*g)+badge(3,508,181+36*g)}
 if(o.motion){const sh=Math.sin(8*v)*14;s+=mintArrow(304-sh,92,182-sh,92,p)+mintArrow(529+sh,92,652+sh,92,p)}
 s+=badge(1,311,167+8*g)+badge(2,420,bed-21);
 s+=label(201,53,'CONTINENTAL PLATE')+label(631,53,'CONTINENTAL PLATE')+label(420,378,'Mostly solid mantle','small');
 return s;
}
function ridge(v,p,o){
 const g=ease(v),spread=g*196, crest=151-12*g, hi=176;
 const surface=`M0 192 Q166 192 264 186 Q337 181 375 161 Q398 153 407 ${crest+9} L420 ${crest} 433 ${crest+9} Q487 177 562 187 Q668 193 840 192`;
 const d=surface+' L840 225 Q599 229 481 211 Q421 192 367 208 Q214 232 0 226Z';
 let s=backgrounds(p)+seafill(p,`M0 85H840V192 Q668 193 562 187 Q487 177 433 ${crest+9} L420 ${crest} 407 ${crest+9} Q398 153 375 161 Q337 181 264 186 Q166 192 0 192 Z`);
 s+=slab(p,d)+path(surface,'#b7d7df',2.1);
 const bands=['#92e3c3','#6ec5b3','#5c9e9e','#4b8095'];
 function yy(x){const delta=Math.abs(x-420);return 191-(191-crest)*Math.exp(-delta/68);}
 for(let k=3;k>=0;k--){
  const near=k*(11+spread/11),far=(k+1)*(11+spread/11),fill=bands[k];
  for(const sign of [-1,1]){
   const x=420+near*sign,y=420+far*sign,coords=[];
   for(let j=0;j<=5;j++){const q=x+(y-x)*j/5;coords.push([q,yy(q)+3]);}
   for(let j=5;j>=0;j--){const q=x+(y-x)*j/5;coords.push([q,yy(q)+11]);}
   s+=poly(coords,fill,'opacity=".93"');
  }
 }
 if(o.melting) {
  s+=`<ellipse cx="420" cy="255" rx="34" ry="15" fill="#f6a47a" fill-opacity=".7"/>`+
   flow(`M420 310V267`,inks.mantleFlow,p,'stroke-dasharray="4 6"')+
   flow(`M420 242 Q435 220 420 ${crest+14}`,inks.magma,p);
  s+=badge(4,467,253);
 }
 if(o.earthquakes){s+=quake(394,180)+quake(449,179)+badge(3,485,205)}
 if(o.motion){const sh=Math.sin(8*v)*14;s+=mintArrow(364-sh,123,232-sh,123,p)+mintArrow(481+sh,123,608+sh,123,p)}
 s+=badge(1,420,crest-26)+badge(2,615,218);
 s+=label(170,49,'OCEANIC PLATE')+label(671,49,'OCEANIC PLATE')+label(420,381,'Mostly solid mantle','small');
 return s;
}
function transform(v,p,o){
 const g=ease(v),off=72*g,ya=222-off,yb=222+off, river='#83ccf9';
 let s=`<rect width="420" height="416" fill="#544a41"/><rect x="420" width="420" height="416" fill="#544b57"/><rect width="840" height="416" fill="${keyed(p,'texture')}"/>`;
 for(let j=0;j<4;j++){
  const x=j*65+38,y=j*55+95;
  s+=path(`M${x} ${y}Q${x+24} ${y-31} ${x+74} ${y-19} T${x+140} ${y-33}`,'#aa997d',1.4,'none','opacity=".72"');
  s+=path(`M${x+439} ${y+27}Q${x+452} ${y-6} ${x+510} ${y+12} T${x+574} ${y-2}`,'#aa92a3',1.4,'none','opacity=".72"');
 }
 s+=path(`M0 ${ya+25} Q95 ${ya+50} 159 ${ya+24} T276 ${ya-4} Q365 ${ya+35} 419 ${ya}`,river,10);
 s+=path(`M421 ${yb} Q490 ${yb-29} 559 ${yb-4} T694 ${yb+22} Q772 ${yb+1} 840 ${yb+29}`,river,10);
 s+=guide(0,122-off*.75,419,122-off*.75,'#dcdfc7',2,'stroke-dasharray="8 8"')+guide(421,122+off*.75,840,122+off*.75,'#dcdfc7',2,'stroke-dasharray="8 8"');
 s+=guide(420,0,420,416,'#131820',9)+guide(420,0,420,416,'#ffdd9d',2,'stroke-dasharray="7 8"');
 if(o.earthquakes){for(const y of [106,190,268,345])s+=quake(420,y);s+=badge(3,391,342)}
 if(o.motion){const sh=Math.sin(v*9)*18;s+=mintArrow(267,332-sh,267,256-sh,p)+mintArrow(569,231+sh,569,310+sh,p)}
 s+=badge(1,421,57)+badge(2,462,yb+29)+badge(4,356,122-off*.75-21);
 s+=label(154,48,'PACIFIC PLATE')+label(690,48,'NORTH AMERICAN PLATE')+label(681,387,'VIEW FROM ABOVE','small');
 return s;
}
const bank = [
 ['Travel west to east at the surface of the Peru diagram. What order should you encounter the features?',['Pacific Ocean → offshore trench → coast → inland volcanic arc','Pacific Ocean → volcanic arc → coast → trench','Coast → ridge crest → offshore volcanic arc → Pacific Ocean','Pacific Ocean → Himalayas → trench → coast'],0,'The trench is offshore where the oceanic slab bends. The volcanic arc is farther east, inland above the deeper slab.'],
 ['What is descending offshore of southern Peru?',['The continental part of South America beneath Nazca','The oceanic Nazca Plate beneath South America','The Atlantic Plate beneath the Marianas','A continent beneath the Pacific Ocean'],1,'The oceanic Nazca Plate bends at the Peru–Chile Trench and descends east beneath the continental South American Plate.'],
 ['How does water released by a sinking plate help create magma?',['It changes the direction of plate motion.','It makes the entire slab liquefy at once.','It lowers the temperature at which some mantle rock above the slab melts.','It boils at the trench and carries already molten rock downward.'],2,'Water-rich fluids leave the descending plate. They lower the temperature at which hot mantle rock above the slab starts to melt. This produces a partial melt, not an ocean of liquid rock.'],
 ['Why can earthquakes get deeper as you move east from the Peru–Chile Trench?',['The Andes push the ocean downward.','The plates are spreading eastward from a ridge.','Earthquakes only occur under volcanoes.','The downgoing slab dips east beneath the continent.'],3,'Earthquakes can occur along or within the descending slab. In this section, the slab is deeper farther east, so the zone of earthquakes also deepens.'],
 ['Where would new oceanic crust be youngest at a spreading ridge?',['At the ridge axis, where magma cools','At the far edge of the oldest crust','Under the base of the descending slab','At a neighbouring transform fault'],0,'Magma cools to form new crust at the ridge axis. Previously formed oceanic crust moves away with both plates.'],
 ['Which process can turn a submarine volcano into an island in the Marianas?',['The whole upper plate instantly becomes continental crust.','Erupted material builds up until the summit rises above the ocean surface.','The transform fault opens and drains the ocean.','Each large earthquake instantly doubles the height of the island.'],1,'Repeated eruptions can add layers of lava and volcanic debris. A submarine volcano becomes an island when it grows above sea level.'],
 ['Why do the Himalayas rise even though they are not an Andean-style volcanic arc?',['They grow along a transform fault that creates new crust.','Oceanic crust spreads outward on land.','Continental collision shortens and thickens the crust.','The slab beneath Peru melts and the magma travels to Asia.'],2,'Compression folds and stacks continental rock. Thickened crust helps support a high mountain belt even without a subduction-related volcanic arc.'],
 ['Which surface feature most directly shows extension in a continental rift?',['A river displaced sideways at one narrow fault','A deep trench below an offshore slab','A wedge rising between continental plates moving together','A low central block dropped between normal faults'],3,'As the crust stretches, the central block can descend along normal faults, creating an elongated valley. A rift does not always continue until a new ocean forms.'],
 ['The matching ends of a blue channel have moved sideways along a fault. Neither plate sinks. Which boundary fits?',['Transform','Ocean–ocean convergent','Continent–continent convergent','Divergent ridge'],0,'At a transform boundary the plates slide parallel to the fault. Over time, features that cross it can become offset. A transform fault does not create oceanic crust.'],
 ['At a model rate of 6 centimetres per year, how much relative motion accumulates in 5 million years?',['30 km','300 km','3,000 km','0.3 km'],1,'In one million years, 1 centimetre per year adds up to 10 kilometres. Six times that rate over five million years gives 300 kilometres.'],
 ['When you choose 2× playback in the model, what doubles?',['The geological plate rate','The strength of the earthquakes','How quickly model time passes on the screen','The final distance plates move at the end of the model timeline'],2,'Playback only changes how fast you see a fixed geological interval. It does not change the model rate, the total elapsed model time, or the resulting distance.'],
 ['Why doesn’t the Peru diagram show an unbroken volcanic belt along the entire coast?',['South America has no subduction outside this diagram.','Volcanoes can form only in continental rifts.','Intermittent earthquake activity prevents volcanoes from existing.','The angle of the slab varies along the margin; some flat-slab segments lack an active volcanic arc.'],3,'The southern Peru section represents an inclined slab beneath an active arc. Elsewhere the Nazca slab can run comparatively flat beneath the continent, and active volcanism is interrupted.']
];
(globalThis.FPLQuizBank??={})['plate-interactions-lab']=bank.map(([prompt,choices,answer,explanation])=>()=>({prompt,choices:[...choices],answer,explanation}));

// Screen time and model time are deliberately separate.
const unit=new Intl.NumberFormat('en-CA',{maximumFractionDigits:2});
const one=(n)=>Number(n).toFixed(1);
const arcEvents=[.31,.56,.81];
const playbackDurationMs=40000;
const isArc=()=>type==='peru'||type==='island';
const duration=()=>isArc()?200:10;
const fraction=()=>limit(time/duration());
const stageAt=(v)=>v>=.9999?3:v>=.5?2:v>=.2?1:0;
function arcCue(v){
 if(!isArc())return '';
 if(v<.13)return 'Follow the green chevrons east, then down into the mantle. They move with the oceanic plate.';
 if(arcEvents.some(t=>v>=t&&v<t+.075))return 'Eruption: gases expand near the surface and can drive magma out. Lava and debris add a layer to the cone.';
 if(v<arcEvents[0])return 'Water released from minerals in the slab rises into the mantle (cyan). Some mantle rock melts, forming magma (orange) that rises beneath the vent.';
 return 'The newest eruption layer stays on the cone. More melt can rise even while the vent is quiet.';
}
const cursor=$('plate-timeline'), buttons=[$('plate-play'),$('plate-play-compact')], dialog=$('plate-dialog');
let selectedQuake=-1;
let type='peru', time=0, raf=0, playing=false, last=0, lastPaint=0, lastRead='',keySignature='',initial=true;

const escape=(s)=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const currentOptions=()=>({
 motion:$('plate-motion').checked, earthquakes:$('plate-earthquakes').checked,
 melting:models[type].melts&&$('plate-melting').checked
});
function quakeDescription(index){
 if(isArc()){
  if(index===0)return ['Near the trench','The oceanic plate bends as it starts to dive. Faults in the bending plate can slip and produce shallow earthquakes.'];
  if(index===1)return ['Shallow plate boundary','The two plates meet here. Parts of the boundary can lock, build stress, and then slip suddenly.'];
  if(index<4)return ['Farther down the slab','The sinking oceanic plate is deeper at this point. Faults within the slab can still produce earthquakes.'];
  return ['Deep within the slab','This marker follows the cold descending plate at greater depth. The pattern of earthquake locations helps trace the slab underground.'];
 }
 return {
  collision:['Shallow continental fault','Compression squeezes and thickens the crust. Stress can build on faults until they slip.'],
  rift:['Shallow rift fault','As the crust stretches, blocks can drop along faults. Sudden slip can produce a shallow earthquake.'],
  ridge:['Shallow spreading-centre fault','As the plates pull apart, sudden slip on faults near the ridge can produce shallow earthquakes.'],
  transform:['Shallow transform fault','The plates slide sideways past one another. A locked section can suddenly slip and release pent-up stress.']
 }[type];
}
function refreshEarthquakeCard(prefix,enabled){
 const card=$(prefix+'-quake-card'), detail=$(prefix+'-quake-detail'), example=$(prefix+'-quake-example');
 card.hidden=!enabled;
 const text=selectedQuake<0?'These are modelled locations, not recorded events. No magnitude or exact depth is assigned.':
  (()=>{const [title,note]=quakeDescription(selectedQuake);return title+': '+note+' No magnitude is assigned to this modelled site.';})();
 if(detail.textContent!==text)detail.textContent=text;
 example.hidden=!(enabled&&type==='peru'&&selectedQuake===1);
}
function labelEarthquakeTargets(svg,prefix){
 svg.querySelectorAll('[data-earthquake-target]').forEach((target,index)=>{
  target.dataset.earthquakeTarget=String(index);
  target.setAttribute('role','button');
  target.setAttribute('tabindex','0');
  target.setAttribute('aria-label','Earthquake site '+(index+1));
  target.setAttribute('aria-controls',prefix+'-quake-detail');
  target.setAttribute('aria-pressed',String(index===selectedQuake));
 });
}
function selectEarthquake(target){
 stop();
 selectedQuake=Number(target.dataset.earthquakeTarget);
 for(const [id,prefix] of [['plate-scene','plate-svg'],['plate-large','plate-large']]){
  labelEarthquakeTargets($(id),prefix);
  refreshEarthquakeCard(prefix,currentOptions().earthquakes);
 }
}
function renderSvg(svg,prefix,opts){
 const model=models[type],v=fraction();
 const shape=type==='peru'||type==='island'?subduction(type,v,prefix,opts):
  type==='collision'?collision(v,prefix,opts):type==='rift'?rift(v,prefix,opts):type==='ridge'?ridge(v,prefix,opts):transform(v,prefix,opts);
 svg.innerHTML=`<title id="${prefix}-title">${escape(model.heading)}</title><desc id="${prefix}-desc">${escape(model.view+'. '+model.context+' '+model.stages[stageAt(v)][1])}</desc>`+defs(prefix)+shape;
 for(const target of svg.querySelectorAll(':scope > [data-earthquake-target]'))svg.append(target);
 labelEarthquakeTargets(svg,prefix);
 refreshEarthquakeCard(prefix,opts.earthquakes);
}
function refreshMath(rate,elapsed,km){
 const mNumber=(n)=>'<mn>'+unit.format(n)+'</mn>';
 const mult='<mo>×</mo>';
 const ratePart='<mfrac><mrow>'+mNumber(rate)+'<mspace width=".17em"/><mtext>cm</mtext></mrow><mtext>yr</mtext></mfrac>';
 const converter='<mfrac><mrow><mn>1</mn><mspace width=".17em"/><mtext>km</mtext></mrow><mrow><mn>100,000</mn><mspace width=".17em"/><mtext>cm</mtext></mrow></mfrac>';
 $('plate-math').innerHTML=`<p class="muted">Each centimetre per year adds up to <strong>10 km</strong> in a million years.</p><math display="block" aria-label="Worked distance calculation: ${rate} centimetres per year over ${elapsed} million years gives ${km} kilometres."><mtable columnalign="right left" columnspacing=".23em" rowspacing=".53em">
 <mtr><mtd><mi>d</mi></mtd><mtd><mrow><mo>=</mo>${ratePart}${mult}${mNumber(elapsed)}<mspace width=".2em"/><mtext>Myr</mtext></mrow></mtd></mtr>
 <mtr><mtd></mtd><mtd><mrow><mo>=</mo>${ratePart}${mult}${mNumber(Math.round(elapsed*1e6))}<mspace width=".15em"/><mtext>yr</mtext>${mult}${converter}</mrow></mtd></mtr>
 <mtr><mtd></mtd><mtd><mrow><mo>=</mo>${mNumber(km)}<mspace width=".2em"/><mtext>km</mtext></mrow></mtd></mtr>
 </mtable></math>`;
}
function refreshKey(opts,phase){
 const signature=type+JSON.stringify(opts)+phase;
 if(keySignature===signature)return;
 keySignature=signature;
 $('plate-key').replaceChildren(...models[type].key.map(([name,note,layer],index)=>{
  const active=(!layer||opts[layer])&&!(layer==='melting'&&(()=>{const t=type==='rift'?.24:type==='ridge'?0:.13;return fraction()<t})());
  const item=document.createElement('li'), num=document.createElement('span'), body=document.createElement('span'), title=document.createElement('strong');
  item.dataset.active=active?'true':'false';num.className='key-number';num.textContent=index+1;
  title.textContent=name;body.append(title,document.createTextNode(note));
  if(layer&&!opts[layer])body.append(document.createTextNode(' Overlay off.'));
  else if(layer&&!active)body.append(document.createTextNode(' Appears later.'));
  item.append(num,body);return item;
 }));
}
function paint(){
 const model=models[type],opts=currentOptions(),v=fraction(),stage=stageAt(v),shown=isArc()?Math.round(time*2)/2:Math.round(time*20)/20,dist=+(shown*model.rate*10).toFixed(2);
 renderSvg($('plate-scene'),'plate-svg',opts);
 if(dialog.open)renderSvg($('plate-large'),'plate-large',opts);
 const read=type+shown+':'+stage;
 if(lastRead!==read){
  lastRead=read;
  cursor.value=String(shown);cursor.setAttribute('aria-valuetext',unit.format(shown)+' million years elapsed');
  const formatted=Number.isInteger(shown*10)?one(shown):unit.format(shown);
  $('plate-clock').textContent=formatted+' Myr';
  $('elapsed-readout').textContent=formatted+' million years';
  $('distance-readout').textContent=unit.format(dist)+' km '+model.motion;
  if($('stage-name').textContent!==model.stages[stage][0])$('stage-name').textContent=model.stages[stage][0];
  if($('stage-note').textContent!==model.stages[stage][1])$('stage-note').textContent=model.stages[stage][1];
  for(const jump of document.querySelectorAll('[data-plate-time]'))jump.setAttribute('aria-pressed',String(Math.abs(+jump.dataset.plateTime-time)<.025));
  if($('plate-math').parentElement.open)refreshMath(model.rate,shown,dist);
 }
 const cue=arcCue(v);if($('arc-cue').textContent!==cue)$('arc-cue').textContent=cue;
 const boundary=(type==='rift'?v>.24:type==='ridge'?true:v>=.13);
 refreshKey(opts,stage+':'+boundary);
}
function stop(){
 if(raf)cancelAnimationFrame(raf);
 raf=0;playing=false;last=0;lastPaint=0;buttons.forEach(btn=>btn.textContent='Play');
}
function jump(to){stop();time=limit(to,0,duration());paint();}
function step(now){
 if(!playing)return;
 if(last)time=limit(time+Math.min(50,now-last)*(duration()/playbackDurationMs)*(+$('plate-speed').value),0,duration());
 last=now;
 if(!lastPaint||now-lastPaint>=30||time>=duration()){lastPaint=now;paint();}
 if(time>=duration()){stop();return;}
 raf=requestAnimationFrame(step);
}
function play(){
 if(playing){stop();return;}
 if(time>=duration())time=0;
 playing=true;buttons.forEach(btn=>btn.textContent='Pause');paint();raf=requestAnimationFrame(step);
}
function choose(){
 selectedQuake=-1;
 type=$('plate-case').value;
 cursor.max=duration();
 cursor.step=isArc()?.5:.05;
 const milestones=isArc()?[[0,'0 · Start'],[43,'43 Myr · Rising magma'],[70,'70 Myr · Eruption'],[200,'200 Myr']]:[[0,'0 · Start'],[2,'2 Myr'],[5,'5 Myr'],[10,'10 Myr']];
 document.querySelectorAll('[data-plate-time]').forEach((btn,i)=>{btn.dataset.plateTime=milestones[i][0];btn.textContent=milestones[i][1]});
 $('arc-cue').hidden=!isArc();
 $('arc-model-limit').hidden=!isArc();
 const model=models[type];
 $('plate-type').textContent=model.type;
 $('plate-caption').textContent=model.caption;
 $('plate-view-type').textContent=model.view;
 $('model-title').textContent=model.heading;
 $('plate-context').textContent=model.context;
 $('plate-tip').replaceChildren();
 const tip=document.createElement('strong');tip.textContent='Tip: ';$('plate-tip').append(tip,document.createTextNode(model.tip));
 $('rate-readout').textContent=model.rate+' cm per year';
 $('plate-melting').parentElement.hidden=!model.melts;
 $('plate-model-caption').textContent=type==='transform'?'Schematic map from above. The offset marker is not a forecast or a scale measurement.':'Schematic cross-section. Horizontal and vertical scales are different and landforms are exaggerated.';
 if(!initial)keySignature='';
 jump(0);
 initial=false;
}
$('plate-case').addEventListener('change',choose);
cursor.addEventListener('input',()=>jump(+cursor.value));
buttons.forEach(btn=>btn.addEventListener('click',play));
$('plate-reset').addEventListener('click',()=>jump(0));
for(const el of document.querySelectorAll('[data-plate-time]'))el.addEventListener('click',()=>jump(+el.dataset.plateTime));
for(const id of ['plate-motion','plate-earthquakes','plate-melting'])$(id).addEventListener('change',()=>{
 if(id==='plate-earthquakes'&&!$(id).checked)selectedQuake=-1;
 paint();
});
for(const id of ['plate-scene','plate-large']){
 const svg=$(id);
 svg.addEventListener('focusin',e=>{if(e.target.closest('[data-earthquake-target]'))stop();});
 svg.addEventListener('pointerdown',e=>{if(e.target.closest('[data-earthquake-target]'))stop();});
 svg.addEventListener('click',e=>{const target=e.target.closest('[data-earthquake-target]');if(target)selectEarthquake(target);});
 svg.addEventListener('keydown',e=>{
  const target=e.target.closest('[data-earthquake-target]');
  if(target&&(e.key==='Enter'||e.key===' ')){e.preventDefault();selectEarthquake(target);}
 });
}
$('plate-math').parentElement.addEventListener('toggle',(e)=>{
 if(e.currentTarget.open){lastRead='';paint();}
});
$('plate-enlarge').addEventListener('click',()=>{
 stop();
 dialog.showModal();
 renderSvg($('plate-large'),'plate-large',currentOptions());
});
$('plate-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>$('plate-enlarge').focus({preventScroll:true}));
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('fpl-quiz-answer-visibility',()=>{if(document.documentElement.dataset.fplQuizAnswers!=='explore')stop()});
for(const id of ['plate-clock','elapsed-readout','distance-readout'])$(id).setAttribute('aria-live','off');
choose();
})();
