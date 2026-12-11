(() => {
  'use strict';
  const bank = globalThis.FPLQuizBank;
  if (!bank) return;
  const roll = (a,b) => a + Math.floor(Math.random()*(b-a+1));
  const pick = a => a[roll(0,a.length-1)];
  const shuffle = values => {const a=[...values];for(let i=a.length-1;i>0;i--){const j=roll(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;};
  const ns='http://www.w3.org/2000/svg';
  const svg=(tag,atts={},content)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(atts))n.setAttribute(k,v);if(content!=null)n.textContent=content;return n;};
  const line=(points,role='outline',closed=false)=>({points,role,closed});
  const label=(x,y,text)=>({x,y,text:String(text)});
  const chart=(paths,labels)=>({kind:'chart',paths,labels});
  function figure(d,desc,w=360,h=200) {
    const n=svg('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':desc,style:'display:block;width:100%;height:auto;max-width:32rem;margin:.55rem 0;background:#102033;border:1px solid #526780;border-radius:.5rem'});
    paint(n,d);
    return n;
  }
  function paint(n,d) {
    const css={outline:'#a8c2dc',accent:'#ffd17d',secondary:'#8be9cf'};
    n.replaceChildren(...d.paths.map(p=>svg(p.closed?'polygon':'polyline',{points:p.points.map(pt=>pt.join(',')).join(' '),fill:p.closed?'#203750':'none',stroke:css[p.role]||css.outline,'stroke-width':2.3,'stroke-linejoin':'round',...(p.role==='secondary'?{'stroke-dasharray':'5 4'}:{})})), ...d.labels.map(l=>svg('text',{x:l.x,y:l.y,fill:'#f4f8ff','font-size':15,'font-family':'system-ui, sans-serif','text-anchor':'middle','dominant-baseline':'middle'},l.text)));
  }
  function mc(prompt,answer,choices,explanation,more={}) {
    const pool=shuffle([...new Set(choices)].filter(x=>x!==answer)).slice(0,3);
    const ordered=shuffle([answer,...pool]);
    return {prompt,choices:ordered,answer:ordered.indexOf(answer),explanation,...more};
  }
  const num=(prompt,answer,explanation,formula,more={})=>({prompt,answer,formula,explanation,tolerance:0,...more});
  const withFigure=(diagram,desc,w,h)=>({diagram,renderFigure:()=>figure(diagram,desc,w,h)});
  const rectangle=(x,y,w,h,role='outline')=>line([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],role,true);
  const disk=(x,y,r,role)=>line(Array.from({length:32},(_,i)=>[x+r*Math.cos(i*Math.PI/16),y+r*Math.sin(i*Math.PI/16)]),role,true);

  // Curated equations represent several chemical reaction families. Coefficient questions use
  // the same formulas at every scale so the missing information is about amount, not identity.
  const equations=[
    {name:'combination',parts:['H₂','O₂','H₂O'],coef:[2,1,2],split:2,elements:['H','O'],counts:[[2,0],[0,2],[2,1]]},
    {name:'decomposition',parts:['NaHCO₃','Na₂CO₃','CO₂','H₂O'],coef:[2,1,1,1],split:1,elements:['Na','H','C','O'],counts:[[1,1,1,3],[2,0,1,3],[0,0,1,2],[0,2,0,1]]},
    {name:'single displacement',parts:['Zn','HCl','ZnCl₂','H₂'],coef:[1,2,1,1],split:2,elements:['Zn','H','Cl'],counts:[[1,0,0],[0,1,1],[1,0,2],[0,2,0]]},
    {name:'double displacement',parts:['CaCl₂','Na₂CO₃','CaCO₃','NaCl'],coef:[1,1,1,2],split:2,elements:['Ca','Cl','Na','C','O'],counts:[[1,2,0,0,0],[0,0,2,1,3],[1,0,0,1,3],[0,1,1,0,0]]},
    {name:'combustion',parts:['C₃H₈','O₂','CO₂','H₂O'],coef:[1,5,3,4],split:2,elements:['C','H','O'],counts:[[3,8,0],[0,0,2],[1,0,2],[0,2,1]]},
    {name:'neutralization',parts:['H₂SO₄','NaOH','Na₂SO₄','H₂O'],coef:[1,2,1,2],split:2,elements:['H','S','O','Na'],counts:[[2,1,4,0],[1,0,1,1],[0,1,4,2],[2,0,1,0]]}
  ];
  const equation=(r,c)=>r.parts.map((p,i)=>(c[i]===1?'':c[i]) + p).map((p,i)=>i===0?p:(i===r.split?' → ':' + ') + p).join('');
  function countTable(r,c) {
    const sums=r.elements.map((element,j)=>[r.counts.slice(0,r.split).reduce((a,b,i)=>a+c[i]*b[j],0),r.counts.slice(r.split).reduce((a,b,i)=>a+c[i+r.split]*b[j],0)]);
    const rows=[['Element','Reactant atoms','Product atoms'],...r.elements.map((e,i)=>[e,...sums[i]])];
    const d=chart([rectangle(14,10,332,36,'secondary'),...rows.slice(1).map((_,i)=>line([[14,80+34*i],[346,80+34*i]]))],rows.flatMap((row,i)=>row.map((v,j)=>label([65,175,292][j],28+34*i,v))));
    return withFigure(d,'Atom totals before correcting this trial. '+r.elements.map((e,i)=>e+': '+sums[i][0]+' reactant, '+sums[i][1]+' product').join('; '),360,58+34*r.elements.length);
  }
  bank['equation-balancer'].push(
    ()=>{const r=pick(equations),k=roll(2,5),solution=equation(r,r.coef);
      return mc('The '+r.name+' equation '+equation(r,r.coef.map(v=>v*k))+' conserves every atom. Which balanced equation uses the smallest whole-number coefficients?',solution,[equation(r,r.coef.map(v=>v*k)),equation(r,r.coef.map(v=>v*(k+1))),equation(r,r.coef.map((v,i)=>i===0?v+1:v))],'Divide every coefficient by '+k+'; the atom totals are still equal on both sides.','');
    },
    ()=>{const r=pick(equations),i=roll(0,r.parts.length-1),j=r.coef.map((v,j)=>r.counts[j].filter(Boolean).length>=2?j:-1).filter(j=>j>=0);const idx=pick(j.length?j:[i]),step=roll(1,3),trial=r.coef.map((v,p)=>p===idx?v+step:v);
      const changed=r.elements.filter((_,i)=>r.counts[idx][i]>0).join(' and ');
      return num('Look at the atom table for '+equation(r,trial)+'. Change the coefficient of '+r.parts[idx]+' only. What coefficient restores balance?',r.coef[idx], 'The trial changes '+changed+' together because the coefficient multiplies the entire formula. Do not change a subscript. The final equation is '+equation(r,r.coef)+'.','Atoms of an element = coefficient × its atoms per formula unit.',countTable(r,trial));
    },
    ()=>{const r=pick(equations),i=roll(0,r.parts.length-1);return num('Balance this '+r.name+' reaction using the smallest whole numbers: '+equation(r,r.parts.map(()=>1))+'. What coefficient goes before '+r.parts[i]+'? Enter 1 if omitted.',r.coef[i], 'Keep the chemical formulas unchanged: '+equation(r,r.coef)+'.','Total atoms of each element in the reactants = total in the products.');}
  );

  // Lewis sketches use a common coordinate model for the on-screen problem and report.
  const mol=[
    {f:'H₂O',atom:'O',terms:['H','H'],b:[1,1],lp:2,e:8},
    {f:'NH₃',atom:'N',terms:['H','H','H'],b:[1,1,1],lp:1,e:8},
    {f:'CH₄',atom:'C',terms:['H','H','H','H'],b:[1,1,1,1],lp:0,e:8},
    {f:'CO₂',atom:'C',terms:['O','O'],b:[2,2],lp:0,edge:2,e:16},
    {f:'HCN',atom:'C',terms:['H','N'],b:[1,3],lp:0,edge:1,e:10},
    {f:'CH₂O',atom:'C',terms:['H','O','H'],b:[1,2,1],lp:0,edge:2,e:12},
    {f:'CF₄',atom:'C',terms:['F','F','F','F'],b:[1,1,1,1],lp:0,edge:3,e:32},
    {f:'NF₃',atom:'N',terms:['F','F','F'],b:[1,1,1],lp:1,edge:3,e:26},
    {f:'H₂S',atom:'S',terms:['H','H'],b:[1,1],lp:2,e:8},
    {f:'CCl₄',atom:'C',terms:['Cl','Cl','Cl','Cl'],b:[1,1,1,1],lp:0,edge:3,e:32}
  ];
  function lewis(m,lone=m.lp) {
    const p=[],labels=[label(180,107,m.atom)];
    const dot=(x,y)=>labels.push(label(x,y,'• •'));
    const angles=({1:[0],2:[180,0],3:[150,270,30],4:[180,270,0,90]})[m.terms.length];
    for(const [i,t] of m.terms.entries()){
      const v=angles[i]*Math.PI/180,dx=Math.cos(v),dy=Math.sin(v),radius=dy>0.45?61:dy<-0.45?57:99;
      const x=180+dx*radius,y=107+dy*radius;
      labels.push(label(x,y,t));
      for(let j=0;j<m.b[i];j++){const f=6*(j-(m.b[i]-1)/2);p.push(line([[180+19*dx-f*dy,107+19*dy+f*dx],[x-19*dx-f*dy,y-19*dy+f*dx]],'accent'));}
      if(t!=='H') for(let k=0;k<(m.edge||0);k++){
        const a=v+((m.edge===1?0:k)-(m.edge-1)/2)*1.28;dot(x+26*Math.cos(a),y+26*Math.sin(a));
      }
    }
    for(let i=0;i<lone;i++) dot(180+(lone===1?0:(i?24:-24)),m.terms.length===3?150:(i>1?158:70));
    return chart(p,labels);
  }
  const bondCases=[
    ...mol,
    {f:'Cl₂',atom:'Cl',terms:['Cl'],b:[1],lp:3,edge:3},
    {f:'O₂',atom:'O',terms:['O'],b:[2],lp:2,edge:2},
    {f:'N₂',atom:'N',terms:['N'],b:[3],lp:1,edge:1},
    {f:'H₂',atom:'H',terms:['H'],b:[1],lp:0},
    {f:'HF',atom:'H',terms:['F'],b:[1],lp:0,edge:3}
  ];
  for(const index of [2,3]){
    const previous=bank['molecule-builder'][index];
    bank['molecule-builder'][index]=()=>{
      const q=previous(),m=bondCases.find(candidate=>q.prompt.includes(candidate.f));
      if(!m)return q;
      const hint=m.terms.map((t,i)=>t+' with '+m.b[i]+' bond line(s)').join(', ');
      return {...q,...withFigure(lewis(m),m.f+' Lewis diagram: '+m.atom+' is bonded to '+hint+'.',360,220)};
    };
  }
  bank['molecule-builder'].push(
    ()=>{const m=pick(mol);return num('Count the bonding electron pairs in the Lewis sketch for '+m.f+'. Count every line between atoms as one pair.',m.b.reduce((a,b)=>a+b,0),'Each single bond counts once; a double bond twice; a triple bond three times. The dots are not bonds.','One line in this Lewis sketch = one bonding pair.',
      withFigure(lewis(m),'Lewis lines: '+m.atom+' bonded to '+m.terms.map((t,i)=>t+' with '+m.b[i]+' bond line(s)').join('; ')+'.',360,220));},
    ()=>{const m=pick(mol.filter(x=>x.lp>0)),extra=roll(0,1)===1,shown=m.lp+(extra?1:-1);
      const correct=extra?'Remove one lone pair on '+m.atom:'Add one lone pair on '+m.atom;
      return mc('This trial Lewis sketch for '+m.f+' should account for '+m.e+' valence electrons. What change fixes its total?',correct,['Remove one lone pair on '+m.atom,'Add one lone pair on '+m.atom,'No change: the total is already correct','Erase every bond line'],'Keeping the bonds, the correct structure has '+m.lp+' lone pair(s) on the central '+m.atom+'. A lone pair uses two electrons.',
        withFigure(lewis(m,shown),'Trial Lewis diagram: '+m.terms.length+' connected outer atoms and '+shown+' lone pairs on '+m.atom+'.',360,220));},
    ()=>{const m=pick(mol.filter(x=>x.terms.length>2));return num('Predict how many atoms are directly bonded to '+m.atom+' in '+m.f+'. Count each neighbouring atom once, even if it shares more than one bond line.',m.terms.length,m.terms.join(', ')+' each attach to '+m.atom+'. Lines count bonding pairs; atoms count neighbours.','Count neighbouring atoms rather than bond order.');}
  );

  const SQ=Math.sqrt(3)/2;
  const site3D={
    2:[[0,0,1],[0,0,-1]],
    3:[[1,0,0],[-.5,SQ,0],[-.5,-SQ,0]],
    4:[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(v=>v.map(x=>x/Math.sqrt(3))),
    5:[[1,0,0],[-.5,SQ,0],[-.5,-SQ,0],[0,0,1],[0,0,-1]],
    6:[[0,0,1],[0,0,-1],[1,0,0],[0,1,0],[-1,0,0],[0,-1,0]]
  };
  const vsepr=[
    ['PCl₅','P','Cl',5,[],'Trigonal bipyramidal'],
    ['SF₄','S','F',5,[0],'Seesaw'],
    ['ClF₃','Cl','F',5,[0,1],'T-shaped'],
    ['XeF₂','Xe','F',5,[0,1,2],'Linear'],
    ['SF₆','S','F',6,[],'Octahedral'],
    ['BrF₅','Br','F',6,[0],'Square pyramidal'],
    ['XeF₄','Xe','F',6,[0,1],'Square planar'],
    ['NH₃','N','H',4,[0],'Trigonal pyramidal'],
    ['H₂O','O','H',4,[0,1],'Bent'],
    ['CH₄','C','H',4,[],'Tetrahedral'],
    ['BF₃','B','F',3,[],'Trigonal planar'],
    ['BeF₂ (isolated molecule)','Be','F',2,[],'Linear'],
    ['BeCl₂ (isolated molecule)','Be','Cl',2,[],'Linear'],
    ['BCl₃','B','Cl',3,[],'Trigonal planar'],
    ['SiH₄','Si','H',4,[],'Tetrahedral'],
    ['PH₃','P','H',4,[0],'Trigonal pyramidal'],
    ['H₂S','S','H',4,[0,1],'Bent']
  ];
  const geom={2:'Linear',3:'Trigonal planar',4:'Tetrahedral',5:'Trigonal bipyramidal',6:'Octahedral'};
  const allShapes=[...new Set(vsepr.map(m=>m[5]))];
  function vseprDiagram(m,turn,tilt) {
    const a=turn*Math.PI/180,b=tilt*Math.PI/180,origin=[180,110];
    const parts=site3D[m[3]].map(([x,y,z],i)=>{
      const s=Math.cos(a)*x-Math.sin(a)*y,t=Math.sin(a)*x+Math.cos(a)*y;
      return {u:180+84*s,v:110-84*(-Math.sin(b)*t+Math.cos(b)*z),depth:Math.cos(b)*t+Math.sin(b)*z,lp:m[4].includes(i)};
    }).sort((a,b)=>a.depth-b.depth);
    const paths=[],labels=[];
    for(const {u,v,depth,lp} of parts){
      paths.push(line([origin,[u,v]],lp||depth<0?'secondary':'outline'));
      paths.push(disk(u,v,lp?15:12,lp?'secondary':'outline'));
      labels.push(label(u,v,lp?'LP':m[2]));
    }
    paths.push(disk(...origin,15,'accent'));labels.push(label(...origin,m[1]));
    return chart(paths,labels);
  }
  function vseprVisual(m) {
    const diagram=vseprDiagram(m,34,30);
    return {diagram,renderFigure:()=>{
      const root=document.createElement('figure');root.style.margin='0';
      const descr='Rotatable '+m[0]+' schematic: '+(m[3]-m[4].length)+' bonded atoms, '+m[4].length+' lone pair(s). LP marks lone pairs.';
      const plot=figure(diagram,descr,360,220);root.append(plot);
      const caption=document.createElement('figcaption');caption.textContent='LP = lone pair. Drag either slider to compare viewpoints.';root.append(caption);
      const inputs=['Turn','Tilt'].map((name,i)=>{
        const row=document.createElement('label');row.style.display='block';row.append(name+' ');
        const input=document.createElement('input');input.type='range';input.min=i===0?'-180':'-80';input.max=i===0?'180':'80';input.value=i===0?'34':'30';row.append(input);root.append(row);return input;
      });
      for(const input of inputs)input.addEventListener('input',()=>paint(plot,vseprDiagram(m,...inputs.map(n=>+n.value))));
      return root;
    }};
  }
  const labelledModels=[...vsepr,['CO₂','C','O',2,[],'Linear']];
  for(let i=0;i<bank['vsepr-shapes'].length;i++){
    const previous=bank['vsepr-shapes'][i];
    bank['vsepr-shapes'][i]=()=>{
      const q=previous(), model=labelledModels.find(m=>q.prompt.includes(m[0]));
      return model?{...q,...vseprVisual(model)}:q;
    };
  }
  bank['vsepr-shapes'].push(
    ()=>{const m=pick(vsepr.filter(x=>x[3]>=5));return mc('Rotate the assigned '+m[0]+' model. Count every bond region and lone pair. What is the electron-region geometry?',geom[m[3]],Object.values(geom),'There are '+m[3]+' occupied regions. Count both bonded atoms and lone pairs to describe the arrangement of all regions.',vseprVisual(m));},
    ()=>{const m=pick(vsepr.filter(x=>x[4].length>0));return mc('Rotate the assigned '+m[0]+' model. What is its molecular shape if you describe the positions of bonded atoms only?',m[5],allShapes,'All regions fit '+geom[m[3]].toLowerCase()+' geometry. Ignore the '+m[4].length+' LP marker(s) when naming the molecular shape: '+m[5].toLowerCase()+'.',vseprVisual(m));},
    ()=>{const m=pick(vsepr.filter(x=>x[3]>=5&&x[4].length>0));return num('How many positions in the assigned '+m[0]+' model count toward electron-region geometry but not toward the molecular shape?',m[4].length,'Lone-pair positions count for electron geometry, not the arrangement of the bonded atoms.','Electron regions = bonded directions + central lone pairs.',vseprVisual(m));}
  );

  const subshells=[
    ['boron','B',2,'p',1],['carbon','C',2,'p',2],['nitrogen','N',2,'p',3],['oxygen','O',2,'p',4],['fluorine','F',2,'p',5],
    ['sulphur','S',3,'p',4],['chlorine','Cl',3,'p',5],['potassium','K',4,'s',1],['calcium','Ca',4,'s',2],
    ['titanium','Ti',3,'d',2],['manganese','Mn',3,'d',5],['iron','Fe',3,'d',6],['zinc','Zn',3,'d',10],
    ['germanium','Ge',4,'p',2],['bromine','Br',4,'p',5],['neodymium','Nd',4,'f',4],['gadolinium','Gd',4,'f',7],
    ['dysprosium','Dy',4,'f',10],['ytterbium','Yb',4,'f',14],['tin','Sn',5,'p',2],['antimony','Sb',5,'p',3],['iodine','I',5,'p',5],['tungsten','W',5,'d',4]
  ];
  const orbitals={s:1,p:3,d:5,f:7};
  function orbitalsFigure(n,o,count) {
    const k=orbitals[o],size=36,step=44,offset=(360-(k*step-8))/2,paths=[],labels=[label(180,22,n+o+' subshell · equal-energy boxes')];
    const states=[];
    for(let i=0;i<k;i++){
      const a=count>i,b=count>k+i;
      states.push((a?'spin up':'empty')+(b?' and spin down':''));
      const x=offset+i*step;paths.push(rectangle(x,49,size,size));labels.push(label(x+18,67,(a?'↑':'')+(b?'↓':'')||' '));
    }
    return withFigure(chart(paths,labels),n+o+' boxes left to right: '+states.join('; '),360,104);
  }
  const geomP=chart([line([[180,22],[180,131]],'secondary'),disk(127,92,45,'outline'),disk(233,92,45,'accent')], [label(127,91,'+ phase'),label(233,91,'− phase'),label(180,155,'Node through the centre')]);
  bank['electron-cloud'].push(
    ()=>{const [name,sym,n,o,count]=pick(subshells),k=orbitals[o];
      return num('The diagram shows the '+n+o+' subshell of neutral '+name+' ('+sym+'). How many electrons are unpaired in these boxes?',count<=k?count:2*k-count,'A box with one arrow is unpaired. Two opposite arrows in the same box are a pair. Equivalent orbitals fill singly before they pair.','Each box represents one orbital.',orbitalsFigure(n,o,count));},
    ()=>{const [name,sym,n,o,count]=pick(subshells.filter(x=>x[4]<2*orbitals[x[3]])),k=orbitals[o];
      return mc('Add one electron to the shown '+n+o+' subshell of '+name+' ('+sym+') in this simplified box model. What changes next?',count<k?'The next empty box gets an up arrow.':'The next singly occupied box gets a down arrow.',['The next empty box gets an up arrow.','The next singly occupied box gets a down arrow.','One box gets a third arrow.','An existing pair is erased.'],'Equivalent boxes fill with one parallel-spin electron each before any receive the second, opposite-spin electron.',orbitalsFigure(n,o,count));},
    ()=>mc('In this p-orbital cross-section, what do + and − on the two lobes represent?','Opposite signs of the wavefunction',['Opposite signs of the wavefunction','Positive and negative electrical charge','The electron always moves from + to −','The two lobes contain different elements'],'Both lobes can contribute to probability density. Wavefunction sign is not charge, and squaring the amplitude removes the sign. The outline is schematic, not a hard edge or an exact atomic size.',withFigure(geomP,'p orbital schematic: two lobes on either side of a node, labelled positive phase and negative phase.',360,185))
  );
})();
