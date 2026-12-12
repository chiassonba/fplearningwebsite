(() => {
"use strict";
const stems=['','meth','eth','prop','but','pent','hex','hept','oct','non','dec','undec','dodec','tridec','tetradec','pentadec','hexadec','heptadec','octadec','nonadec','eicos'];
const mult=['','','di','tri','tetra','penta','hexa','hepta','octa','nona','deca','undeca','dodeca','trideca','tetradeca','pentadeca','hexadeca','heptadeca','octadeca','nonadeca','icosa'];
const compoundMult=['','','bis','tris','tetrakis','pentakis','hexakis','heptakis','octakis','nonakis','decakis'];
const info={
 OH:{prefix:'hydroxy',class:'alcohol',rank:1,atoms:{O:1,H:1}},
 Cl:{prefix:'chloro',atoms:{Cl:1}},
 Br:{prefix:'bromo',atoms:{Br:1}},
 CHO:{prefix:'formyl',class:'aldehyde',rank:2,atoms:{C:1,H:1,O:1},carbonyl:true},
 COOH:{prefix:'carboxy',class:'acid',rank:4,atoms:{C:1,H:1,O:2},carbonyl:true},
 COOCH3:{prefix:'methoxycarbonyl',class:'ester',rank:3,atoms:{C:2,H:3,O:2},carbonyl:true,alkyl:'methyl'},
 COOCH2CH3:{prefix:'ethoxycarbonyl',class:'ester',rank:3,atoms:{C:3,H:5,O:2},carbonyl:true,alkyl:'ethyl'}
};
const asc=(a,b)=>a-b, alpha=(a,b)=>a<b?-1:a>b?1:0;
function lex(a,b){for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length;}
function allPaths(adj,vertices){
 const paths=[];
 for(const start of [...vertices].filter(id=>adj.get(id).filter(e=>vertices.has(e.to)).length<=1)){
  (function visit(id,previous,path){
   const rest=adj.get(id).filter(e=>e.to!==previous&&vertices.has(e.to));
   if(!rest.length){paths.push([...path,id]);return;}
   for(const e of rest)visit(e.to,id,[...path,id]);
  })(start,null,[]);
 }
 return paths;
}
const hits=(parts)=>parts.flat().sort(asc);
const plural=(n)=>mult[n]||'';
const noE=name=>name.replace(/e$/,'');
function issues(path,adj) {
 const d=[], t=[];
 path.slice(0,-1).forEach((id,i)=>{
  const order=adj.get(id).find(e=>e.to===path[i+1])?.order;
  if(order===2)d.push(i+1);else if(order===3)t.push(i+1);
 });
 return {d,t,multiple:hits([d,t])};
}
function hydride(n,d,t,short=false){
 if(!d.length&&!t.length)return stems[n]+'ane';
 if(short&&n<=3&&d.length+t.length===1)return stems[n]+(d.length?'ene':'yne');
 const first=d.length||t.length, stem=stems[n]+(first>1?'a':'');
 const en=d.length?d.join(',')+'-'+plural(d.length)+(t.length?'en':'ene'):'';
 const yn=t.length?t.join(',')+'-'+plural(t.length)+'yne':'';
 return stem+'-'+[en,yn].filter(Boolean).join('-');
}
function prefixKey(name){return name.replace(/[0-9,()[\]{}\s-]/g,'');}
function groupPrefixes(subs,omit=false){
 const names=[...new Set(subs.map(s=>s.name))].sort((a,b)=>alpha(prefixKey(a),prefixKey(b)));
 return names.map(name=>{
  const group=subs.filter(s=>s.name===name),locs=group.map(s=>s.loc).sort(asc);
  if(group[0].complex){
   const repeat=locs.length>1?compoundMult[locs.length]:'';
   if(repeat===undefined)return null;
   return (omit?'':locs.join(',')+'-')+repeat+'('+name+')';
  }
  return (omit?'':locs.join(',')+'-')+plural(locs.length)+name;
 }).join('-');
}
function rankCitation(a,b){
 const names=[...new Set([...a.subs,...b.subs].map(s=>s.name))].sort((x,y)=>alpha(prefixKey(x),prefixKey(y)));
 const cites=c=>names.flatMap(name=>c.subs.filter(s=>s.name===name).map(s=>s.loc).sort(asc));
 return lex(cites(a),cites(b))||alpha(prefixKey(groupPrefixes(a.subs)),prefixKey(groupPrefixes(b.subs)));
}
function naming(ids,edges,attached,adj) {
 const fail=(error,formula='',path=[],parentPositions=new Map(),groupPositions=new Map())=>({error,adj,formula,path,parentPositions,groupPositions});
 if(!ids.length||new Set(ids).size!==ids.length||ids.length>20)return fail('Use 1 to 20 editable carbons.');
 if(edges.some(e=>e.a===e.b||!ids.includes(e.a)||!ids.includes(e.b)||![1,2,3].includes(e.order)))return fail('Invalid carbon bond.');
 const edgeIds=edges.map(e=>[e.a,e.b].sort(asc).join(':'));
 if(new Set(edgeIds).size!==edges.length)return fail('Duplicate carbon bond.');
 if([...attached].some(([id,type])=>!adj.has(id)||!info[type]))return fail('Remove the unrecognized group.');
 const seen=new Set(), todo=[ids[0]];
 while(todo.length){const id=todo.pop();if(!seen.has(id)){seen.add(id);todo.push(...adj.get(id).map(e=>e.to));}}
 if(seen.size!==ids.length)return fail('The structure must be connected.');
 if(edges.length!==ids.length-1)return fail('This builder names open chains; rings are not supported.');
 const h=ids.reduce((count,id)=>count+4-adj.get(id).reduce((n,e)=>n+e.order,0)-(attached.has(id)?1:0),0);
 if(ids.some(id=>adj.get(id).reduce((n,e)=>n+e.order,0)+(attached.has(id)?1:0)>4))
  return fail('A carbon cannot have more than four bonds, counting bond order.');
 const counts={C:ids.length,H:h,Br:0,Cl:0,O:0};
 for(const value of attached.values())for(const [symbol,n] of Object.entries(info[value].atoms))counts[symbol]+=n;
 const formula=Object.entries(counts).filter(([,n])=>n>0).map(([s,n])=>s+(n===1?'':n)).join('');
 const senior=[...attached.values()].map(key=>info[key]).sort((a,b)=>(b.rank||0)-(a.rank||0))[0]?.class||null;
 const graph=new Map([...adj].map(([id,neighbours])=>[id,[...neighbours]]));
 const functional=new Map(), virtual=new Map();
 for(const [id,type] of attached){
  const spec=info[type];
  if(spec.carbonyl&&(spec.class===senior||spec.class==='aldehyde')){
   const carbon='group:'+id;
   graph.set(carbon,[{to:id,order:1}]);graph.get(id).push({to:carbon,order:1});
   virtual.set(carbon,{id,type});functional.set(carbon,spec);
  }else functional.set(id,spec);
 }
 const totalSenior=[...attached.values()].filter(type=>info[type].class===senior).length;
 const vertices=new Set(graph.keys());
 function describe(path,vertices,anchor=null){
  const used=new Set(path),subs=[],suffix=[];
  let problem='';
  for(const [i,id] of path.entries()){
   const loc=i+1,attachedGroup=functional.get(id);
   if(attachedGroup){
    if(anchor===null&&attachedGroup.class===senior&&senior)suffix.push(loc);
    else if(virtual.has(id)&&attachedGroup.class!=='aldehyde')problem='This combination needs a more advanced carbonyl naming rule.';
    else subs.push({loc,name:virtual.has(id)?'oxo':attachedGroup.prefix});
   }
   for(const e of graph.get(id)){
    if(!vertices.has(e.to)||used.has(e.to))continue;
    if(virtual.has(e.to)){subs.push({loc,name:info[virtual.get(e.to).type].prefix});continue;}
    const fragment=new Set(),todo=[e.to];
    while(todo.length){
     const n=todo.pop();if(used.has(n)||fragment.has(n)||!vertices.has(n))continue;
     fragment.add(n);todo.push(...graph.get(n).map(v=>v.to));
    }
    const branch=branchName(e.to,e.order,fragment);
    if(branch.error)problem=branch.error;
    subs.push({loc,name:branch.name||'unresolved substituent',complex:branch.complex});
   }
  }
  return {path,subs,suffix,...issues(path,graph),locs:subs.map(s=>s.loc).sort(asc),problem};
 }
 function branchName(root,order,fragment){
  if(order!==1){
   if(fragment.size===1&&!functional.has(root))return {name:order===2?'methylidene':'methylidyne'};
   return {error:'This branch attaches through a multiple bond and needs an extended substituent rule.'};
  }
  const paths=allPaths(graph,fragment).filter(p=>p.includes(root));
  const candidates=paths.map(p=>describe(p,fragment,root));
  candidates.sort((a,b)=>b.path.length-a.path.length||b.multiple.length-a.multiple.length||b.d.length-a.d.length||
   a.path.indexOf(root)-b.path.indexOf(root)||lex(a.multiple,b.multiple)||lex(a.d,b.d)||b.subs.length-a.subs.length||
   lex(a.locs,b.locs)||rankCitation(a,b));
  const lead=candidates[0];
  if(!lead||lead.problem||lead.path.length>20)return {error:lead?.problem||'The side chain exceeds the naming table.'};
  const n=lead.path.length,loc=lead.path.indexOf(root)+1;
  if(loc===1&&!lead.subs.length&&!lead.multiple.length)return {name:stems[n]+'yl'};
  if(loc===1&&!lead.multiple.length&&lead.subs.length&&n>1)
   return {name:groupPrefixes(lead.subs)+stems[n]+'yl',complex:true};
  const base=hydride(n,lead.d,lead.t);
  const name=loc===1&&n===1&&!lead.multiple.length?'methyl':noE(base)+'-'+loc+'-yl';
  const prefix=groupPrefixes(lead.subs,n===1);
  return {name:prefix+name,complex:!!prefix||n>2};
 }
 const candidates=allPaths(graph,vertices).map(path=>describe(path,vertices));
 candidates.sort((a,b)=>b.suffix.length-a.suffix.length||b.path.length-a.path.length||
  b.multiple.length-a.multiple.length||b.d.length-a.d.length||lex(a.suffix,b.suffix)||
  lex(a.multiple,b.multiple)||lex(a.d,b.d)||b.subs.length-a.subs.length||
  lex(a.locs,b.locs)||rankCitation(a,b));
 const best=candidates[0], path=best.path.filter(id=>adj.has(id)), n=best.path.length;
 const parentPositions=new Map(best.path.flatMap((id,i)=>adj.has(id)?[[id,i+1]]:[]));
 const groupPositions=new Map(best.path.flatMap((id,i)=>virtual.has(id)?[[virtual.get(id).id,i+1]]:[]));
 const unsupported=error=>fail(error,formula,path,parentPositions,groupPositions);
 if(n>20)return unsupported('The numbered parent, including group carbons, exceeds 20 carbons.');
 if((senior==='acid'||senior==='aldehyde')&&best.suffix.length!==totalSenior)
  return unsupported('Some principal carbonyl groups are off the parent chain. This needs the carboxylic-acid or carbaldehyde naming rule for pendant groups.');
 if(senior==='ester'&&totalSenior!==1)return unsupported('More than one ester group requires a separate multi-ester naming rule.');
 if(best.problem)return unsupported(best.problem);
 const prefix=groupPrefixes(best.subs,n===1||(n===2&&!senior&&!best.multiple.length&&best.subs.length===1));
 const base=hydride(n,best.d,best.t,best.subs.length===0&&!senior);
 const locs=best.suffix.join(','),count=best.suffix.length,pl=plural(count);
 let ending=base, ahead='';
 if(senior==='alcohol'){
  ending=count>1?base+'-'+locs+'-'+pl+'ol':noE(base)+(n<=2&&!prefix&&!best.multiple.length?'':'-'+locs+'-')+'ol';
 }else if(senior==='aldehyde'){
  ending=count===1?noE(base)+'al':base+'dial';
 }else if(senior==='acid'){
  ending=count===1?noE(base)+'oic acid':base+'dioic acid';
 }else if(senior==='ester'){
  ending=noE(base)+'oate';
  ahead=functional.get(best.path[best.suffix[0]-1]).alkyl+' ';
 }
 const name=ahead+prefix+ending;
 const reasons=[];
 if(senior){
  const words={acid:'carboxylic acid',ester:'ester',aldehyde:'aldehyde',alcohol:'hydroxyl'};
  reasons.push('Identify the highest-priority group: '+words[senior]+'. Use it for the suffix at '+(count===1?'position ':'positions ')+locs+'.');
 }
 const longest=(senior?'Among chains with the most principal groups, choose':'Choose')+' the longest continuous carbon chain: '+n+(n===1?' carbon.':' carbons.');
 reasons.push(longest);
 if(groupPositions.size)reasons.push('Count the highlighted group carbon'+(groupPositions.size===1?'':'s')+' in the parent chain.');
 if(best.multiple.length)reasons.push('Number to give the principal group priority, then the lowest multiple-bond locants. '+[best.d.length?'Double: '+best.d.join(', '):'',best.t.length?'Triple: '+best.t.join(', '):''].filter(Boolean).join('; ')+'.');
 if(best.subs.length)reasons.push('Identify the branches and remaining groups: '+best.subs.map(s=>s.name+' at '+s.loc).join('; ')+'. Use the first differing locant and cite the prefixes alphabetically.');
 else reasons.push('No substituents need a prefix.');
 reasons.push('Put the prefixes, parent and suffix together: '+name+'.');
 return {name,reasons,formula,adj,path,parentPositions,groupPositions};
}
globalThis.FPLOrganicNaming=naming;
})();
