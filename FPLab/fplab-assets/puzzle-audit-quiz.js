/* Problem-specific diagrams for the six visual reasoning labs. */
(() => {
  'use strict';

  const key = document.currentScript?.dataset.lab;
  const bank = globalThis.FPLQuizBank;
  const r = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[r(0, a.length - 1)];
  const shuffle = a => {
    const out = [...a];
    for (let i = out.length - 1; i > 0; i--) {
      const j = r(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const fmt = (v, digits = 2) => Number(v.toFixed(digits)).toString();
  const path = (points, role = 'outline', closed = false) => ({points, role, closed});
  const label = (x, y, text) => ({x, y, text: String(text)});
  const box = (x, y, w, h, role = 'outline') => path([[x,y],[x+w,y],[x+w,y+h],[x,y+h]], role, true);
  const circle = (x, y, size, role = 'outline') => path(Array.from({length:16}, (_, i) => {
    const t = i * Math.PI / 8;
    return [x + size * Math.cos(t), y + size * Math.sin(t)];
  }), role, true);
  const diagram = (paths, labels, title, caption = '', width = 450, height = 230) =>
    ({kind:'chart',paths,labels,title,caption,width,height});
  const ns = 'http://www.w3.org/2000/svg';
  const svgNode = (tag, attrs) => {
    const el = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  };
  function figure(d) {
    const fig = document.createElement('figure');
    fig.style.margin = '.65rem 0 1rem';
    const svg = svgNode('svg',{viewBox:`0 0 ${d.width} ${d.height}`,role:'img','aria-label':d.title});
    Object.assign(svg.style,{display:'block',width:'100%',maxWidth:'36rem',height:'auto',background:'#0b1729',border:'1px solid #6683a5',borderRadius:'.6rem'});
    for (const p of d.paths) {
      const appearance = p.role === 'accent' ? ['#ffd891',''] : p.role === 'guide' ? ['#afc7e4','5 4'] : ['#8be5cf',''];
      svg.append(svgNode(p.closed ? 'polygon' : 'polyline', {
        points:p.points.map(pair => pair.join(',')).join(' '), fill:p.closed ? '#12263c' : 'none',
        stroke:appearance[0], 'stroke-dasharray':p.dash || appearance[1], 'stroke-width':2,
        'stroke-linecap':'round', 'stroke-linejoin':'round'
      }));
    }
    for (const v of d.labels) {
      const t = svgNode('text',{x:v.x,y:v.y,fill:'#eff7ff','text-anchor':'middle','font-size':16,'font-family':'system-ui, sans-serif','font-weight':650,
        stroke:'#0b1729','stroke-width':3,'paint-order':'stroke'});
      t.textContent = v.text;
      svg.append(t);
    }
    fig.append(svg);
    if (d.caption) {
      const cap = document.createElement('figcaption');
      cap.textContent = d.caption;
      Object.assign(cap.style, {fontSize:'.91rem',color:'#c2d2e4',marginTop:'.25rem'});
      fig.append(cap);
    }
    return fig;
  }
  const task = (prompt, answer, explanation, formula, d, choices, tolerance) => {
    if (key==='fastest-slide' && d) prompt += ' ' + d.title;
    const result = {prompt,answer,explanation,formula};
    if (!choices && typeof answer === 'number' && /round to the nearest hundredth/i.test(prompt)) result.decimalPlaces = 2;
    if (choices) {
      result.choices = shuffle(choices);
      result.answer = result.choices.indexOf(answer);
    }
    if (tolerance !== undefined) result.tolerance = tolerance;
    if (d) {
      result.renderFigure = () => figure(d);
      result.diagram = {kind:d.kind,paths:d.paths.map(({points,role,closed})=>({points,role,closed})),labels:d.labels};
    }
    return result;
  };

  const slopeRule = 'Slope = rise ÷ run. A single straight edge has a constant slope.';
  function bends(a,b,c,d,reference=false){
    const scale=Math.min(32,350/(b+d),130/Math.max(a+c,1));
    const left=Math.max(45,(420-(b+d)*scale)/2);
    const A=[left,166], B=[left+b*scale,166-a*scale], C=[left+(b+d)*scale,166-(a+c)*scale];
    return diagram([path([A,B]),path([B,C],'accent'),path([[A[0],A[1]],[B[0],A[1]],B],'guide'),path([[B[0],B[1]],[C[0],B[1]],C],'guide'),...reference?[path([A,C],'guide')]:[]],
      [label((A[0]+B[0])/2,A[1]+21,`Run ${b}`),label(B[0]+24,(A[1]+B[1])/2+3,`+${a}`),label((B[0]+C[0])/2,B[1]+23,`Run ${d}`),label(C[0]+27,(B[1]+C[1])/2+5,`+${c}`)],
      `The first edge rises ${a} over ${b}; the second rises ${c} over ${d}.`,reference?'The long dashed line joins the endpoints. The shorter dashed sides show each rise and run.':'The dashed right triangles show the rise and run of each edge.',450,211);
  }
  const missing=[
    ()=>{
      const p=r(2,5),q=r(p+2,11),i=r(1,3),j=r(1,3),m=pick([0,1,-1]);
      const a=p*i,b=q*i,c=p*j+m,d=q*j,answers=['A straight edge','A bend upward at the join','A bend downward at the join'];
      const diff=c*b-a*d;
      return task(`Predict the outline: a piece rises ${a} over ${b}, followed by a piece that rises ${c} over ${d}. What happens at the join?`,
        answers[diff===0?0:diff>0?1:2],
        `The slopes are ${a}/${b} and ${c}/${d}. Cross products ${a*d} and ${c*b} ${diff===0?'match, so there is no bend':diff>0?'show the second slope is greater':'show the second slope is smaller'}.`,
        slopeRule,bends(a,b,c,d),answers);
    },
    ()=>{
      const k=r(1,7),j=r(1,5),u=8*k,v=5*k,rise1=3*j,rise2=2*j;
      const height=(rise1+rise2)*u/(u+v)-rise1;
      return task(`Layout: rise ${rise1} over ${u}, then rise ${rise2} over ${v}. At their join, how far below the single straight line between the endpoints is the bent edge? Give a fraction or round to the nearest hundredth.`,
        height,`The endpoints are ${u+v} units apart and differ by ${rise1+rise2} vertically. At x = ${u}, the straight line is (${rise1+rise2}/${u+v}) × ${u} high. Subtract ${rise1} to get ${j}/13.`,
        'Height on the true diagonal = total rise × (run so far ÷ total run).',bends(rise1,u,rise2,v,true));
    },
    ()=>{
      const k=r(1,8),h=r(1,5),L=13*k, rise=5*h, A=[45,172], B=[401,42];
      const d=diagram([path([A,B],'guide'),path([A,[A[0]+356*8/13,A[1]-130*3/5+15],B]),path([A,[A[0]+356*5/13,A[1]-130*2/5-15],B],'accent')],
        [label(171,96,'Layout B'),label(274,125,'Layout A'),label(141,52,'True diagonal'),label(226,198,`Common run: ${L}`)],
        `Two layouts sharing endpoints: A below the true diagonal, B above it. Common horizontal run ${L}.`,'Vertical differences are enlarged so you can see them.',450,220);
      return task(`The two layouts reuse identical pieces. They span ${L} units with total rise ${rise}. One edge bends ${h}/13 unit below the true diagonal; the other bends ${h}/13 unit above it. How many square units differ between the two outlines?`,
        k*h,`The wedges are on opposite sides. Each has area ½ × ${L} × ${h}/13 = ${fmt(k*h/2)}. Together they account for ${k*h} square units; no piece changes size.`,
        'Wedge area = ½ × entire horizontal run × vertical offset at the bend.',d,undefined,0);
    },
    ()=>{
      const x=r(2,9),y=r(1,7);
      const options=['The boundary bends, so the outlines have different areas','Moving the pieces changes their individual areas','The gap contributes no area because the pieces are unchanged'];
      return task(`The two sections of a slanted outline rise ${x} over ${x+y} and ${x+1} over ${x+y}. If rearranging the pieces exposes a gap, which explanation fits?`,options[0],
        'The runs are equal and the rises differ, so the slopes differ. The boundary is bent; changing the order changes the area it encloses. The pieces keep their areas.',
        slopeRule,bends(x,x+y,x+1,x+y),options);
    }
  ];

  const pct = (rate) => fmt(100*rate)+'%';
  const compare = ([a,b],[c,d]) => Math.sign(a*d-c*b);
  const totals = ([a,b],[c,d]) => [a+c,b+d];
  const ratio = ([a,b]) => a/b;
  const showRecord = pair => pair.join('/');
  const players = ['Player B','Tie','Player A'];
  function simpsonCase(kind) {
    const easy=r(8,9), hard=r(1,2), edge=1, a=r(1,3), b=r(7,12);
    const batches=kind===0?[a,b,b,a]:kind===1?[b,a,a,b]:[a,b,a,b];
    const rates=kind===3?[9,8,4,3]:[easy,easy-edge,hard+edge,hard];
    const sets=kind===3?[2*a,3*a,3*a,2*a]:batches;
    let g=rates.map((n,i)=>[n*sets[i],10*sets[i]]);
    if (r(0,1)) g=[g[1],g[0],g[3],g[2]];
    const [eA,eB,hA,hB]=g, A=totals(eA,hA), B=totals(eB,hB);
    const Y=v=>194-142*v;
    const ds=[path([[64,Y(1)],[64,Y(0)],[388,Y(0)]],'guide')], labels=[label(34,55,'100%'),label(41,200,'0%'),label(131,219,'Easy'),label(321,219,'Hard')];
    for (const [p,i,off,role] of [['A',0,-6,'outline'],['B',1,6,'accent']]) {
      ds.push({...path([[131+off,Y(ratio(g[i]))],[321+off,Y(ratio(g[i+2]))]],role),dash:i?'7 4':''});
      for (const [x,[made,n]] of [[131+off,g[i]],[321+off,g[i+2]]]) {
        ds.push(circle(x,Y(made/n),4,role));
        labels.push(label(x-off,p==='A'?243:266,`${p}: ${made}/${n}`));
      }
    }
    const fig=diagram(ds,labels,`Easy: A ${showRecord(eA)}, B ${showRecord(eB)}. Hard: A ${showRecord(hA)}, B ${showRecord(hB)}.`,'Solid line: Player A. Dashed line: Player B. Each point is a within-group rate; the denominator is the number of attempts.',450,281);
    const first=compare(eA,eB), second=compare(hA,hB), pooled=compare(A,B);
    const summary=`A pools to ${showRecord(A)} = ${pct(ratio(A))}; B pools to ${showRecord(B)} = ${pct(ratio(B))}.`;
    return {A,B,g,fig,first,second,pooled,summary};
  }
  const pooling='Pooled rate = total makes ÷ total attempts. Do not average the group rates unless the attempt counts are equal.';
  const simpson=[
    ()=>{const c=simpsonCase(r(0,3));return task('Use both groups in the chart. Who has the higher pooled success rate?',players[c.pooled+1],c.summary,pooling,c.fig,players);},
    ()=>{const c=simpsonCase(r(0,3)), flipped=c.pooled!==0&&c.first===c.second&&c.first===-c.pooled;
      const opts=['Yes, the same player leads both groups but loses overall','No, the within-group leader stays ahead overall','No, the pooled rates tie'];
      return task('Is this a Simpson reversal when Easy and Hard are combined?',opts[flipped?0:c.pooled===0?2:1],
        `Within each group, ${players[c.first+1]} leads. ${c.summary} ${flipped?'The heavier weight on easy shots flips the ranking.':'Combining the groups does not reverse the ranking.'}`,pooling,c.fig,opts);},
    ()=>{const c=simpsonCase(0), who=pick(['A','B']), counts=who==='A'?c.A:c.B, easy=c.g[who==='A'?0:1];
      return task(`For Player ${who}, what percentage of their attempts were easy shots? Round to the nearest hundredth.`,100*easy[1]/counts[1],
        `The weights count attempts, not baskets. ${easy[1]} of Player ${who}’s ${counts[1]} attempts were easy, or ${FPLAnswerRounding.format(100*easy[1]/counts[1],2)}%.`,
        'Weight of a group = its attempts ÷ the player’s total attempts.',c.fig);},
    ()=>{const c=simpsonCase(0), opts=['One player took a larger share of shots in the easier group','Players changed their shot totals when we combined results','The easy and hard rates must be averaged equally'];
      return task('The ranking reverses when the shots are pooled. Which feature of the data explains why?',opts[0],
        `${c.summary} The pooled leader took more of their shots in the group with the higher success rates, so the weights favour that group.`,pooling,c.fig,opts);}
  ];

  const gravity=9.81, velocity=h=>Math.sqrt(2*gravity*h);
  const slideRule='From rest without friction: v = √(2gh), where h is the vertical drop. On a straight segment, t = 2L/(v₁ + v₂).';
  function slideCase() {
    const run=2*r(3,8), drop=2*r(2,5), split=r(1,3), x=run/2, early=(4+split)*drop/8, late=(4-split)*drop/8;
    const tracks=[[[0,0],[x,early],[run,drop]],[[0,0],[x,late],[run,drop]]];
    if(r(0,1))tracks.reverse();
    const length=([a,b],[c,d])=>Math.hypot(c-a,d-b);
    const times=tracks.map(([a,b,c])=>2*length(a,b)/velocity(b[1])+2*length(b,c)/(velocity(b[1])+velocity(c[1])));
    const scale=Math.min(350/run,132/drop), left=(450-run*scale)/2, pixel=([x,y])=>[left+x*scale,40+y*scale];
    const d=diagram(tracks.map((p,i)=>({...path(p.map(pixel),i===0?'outline':'accent'),dash:i?'10 4':''})).concat([path([pixel([x,0]),pixel([x,drop])],'guide')]),
      [label(left,25,'Start'),label(left+run*scale,62+drop*scale,'Finish'),label(left+x*scale,63+drop*scale,`${x} m across`),
       ...tracks.map((t,i)=>label(i?334:116,220,`${i===0?'A':'B'}: ${fmt(t[1][1])} m down`))],
      `Both tracks span ${run} metres and drop ${drop} metres. At mid-course A has dropped ${fmt(tracks[0][1][1])} m and B ${fmt(tracks[1][1][1])} m.`,
      'Track A is solid; Track B is dashed. Both axes use the same scale. The marked drops are at the dashed halfway line.',450,235);
    return {run,drop,tracks,early:tracks[0][1][1]>tracks[1][1][1]?0:1,times,d};
  }
  const trackNames=['Track A','Track B','Neither; they are equal'];
  const slide=[
    ()=>{const c=slideCase(), faster=c.times[0]<c.times[1]?0:1;return task(`Both tracks finish ${c.run} m across and ${c.drop} m below the start. Predict which rider wins the race.`,trackNames[faster],
      `${trackNames[faster]} gains speed sooner, although both have the same finish speed. Adding the two segment times gives ${fmt(c.times[0],3)} s for A and ${fmt(c.times[1],3)} s for B.`,slideRule,c.d,trackNames);},
    ()=>{const c=slideCase();return task(`Which track starts steeper? Both first segments cover the same ${c.run/2} m horizontally.`,trackNames[c.early],
      `${trackNames[c.early]} has the larger downward drop over that same run. The drops are ${fmt(c.tracks[0][1][1])} m and ${fmt(c.tracks[1][1][1])} m.`,
      'Compare steepness using the magnitude of rise ÷ run.',c.d,trackNames);},
    ()=>{const c=slideCase();return task(`Both riders end ${c.drop} m below the start. Which rider has the greater finish speed?`,trackNames[2],
      `The same final height means the same kinetic energy per unit mass. Both finish at √(2 × 9.81 × ${c.drop}) ≈ ${fmt(velocity(c.drop))} m/s, even though the times differ.`,slideRule,c.d,trackNames);},
    ()=>{const c=slideCase(), who=pick([0,1]), depth=c.tracks[who][1][1];return task(`At the halfway point across, how fast is the rider on ${trackNames[who]} moving? Use g = 9.81 m/s² and round to the nearest hundredth of a metre per second.`,
      velocity(depth),`${trackNames[who]} has fallen ${fmt(depth)} m at the dashed line. Its speed there is √(2 × 9.81 × ${fmt(depth)}) ≈ ${FPLAnswerRounding.format(velocity(depth),2)} m/s.`,slideRule,c.d);}
  ];

  const hostRules=[
    ['Knows the prize location','The host knows where the prize is and always leaves one other closed door by opening only goats.'],
    ['Opens doors randomly','The host randomly leaves one unpicked door closed, offering a switch only if they did not reveal the prize.'],
    ['Only offers if first pick wins','The host offers a switch only if your initial door holds the prize.']
  ];
  function doorFigure(n,rule){
    const d=diagram([box(154,16,142,34),path([[225,50],[225,78],[112,78],[112,108]],'guide'),path([[225,78],[338,78],[338,108]],'guide'),
      box(34,108,156,42),box(260,108,156,42),path([[112,150],[112,178]],'guide'),path([[338,150],[338,178]],'guide')],
      [label(225,39,`${n} closed doors`),label(112,135,'First pick: prize'),label(338,135,'First pick: goat'),label(112,198,'Offer or no offer?'),label(338,198,'Offer or no offer?')],
      `${n} equally likely doors; consider first-pick prize and first-pick goat separately. ${hostRules[rule][1]}`,
      'Follow both branches under this host rule. Count a round as an offer only if the host actually offers a switch.',450,222);
    return d;
  }
  const montyRule='For a conditional win rate, divide wins by rounds with an offer, not by all rounds.';
  const hostTheory=(n,rule)=>[
    [1, (n-1)/n, `The host offers every time. Switching wins on all ${n-1} initial goat choices.`],
    [2/n, .5, `The first pick holds the prize in 1/${n} of rounds; all those get offers. The host keeps the prize closed in 1/(${n}-1) of initial goat cases, contributing another 1/${n}. The two offer branches occur equally often, so stay and switch each win half of offers.`],
    [1/n, 0, `An offer tells you directly that your first pick holds the prize. Switching always loses among offers. An offer occurs on just 1/${n} of all rounds.`]
  ][rule];
  const monty=[
    ...[0,1,2].map(rule=>()=>{
      const n=r(3,20), [,chance,work]=hostTheory(n,rule);
      return task(`${n} doors. ${hostRules[rule][1]} Among rounds with an offer, what percentage of switching choices win? Round to the nearest hundredth.`,
        100*chance,work,montyRule,doorFigure(n,rule));
    }),
    ()=>{
      const n=r(3,20),rule=pick([1,2]), [offers,,work]=hostTheory(n,rule);
      return task(`${n} doors. ${hostRules[rule][1]} What percentage of all rounds get a switch offer? Round to the nearest hundredth.`,
        100*offers,work,'Offer rate = rounds with an offer ÷ all rounds.',doorFigure(n,rule));
    },
    ()=>{
      const n=r(3,20),rule=pick([0,1,2]), [,,work]=hostTheory(n,rule), opts=['Stay','Switch','Both tie'];
      return task(`Predict the better strategy for ${n} doors before running a simulation. ${hostRules[rule][1]}`,opts[[1,2,0][rule]],work,montyRule,doorFigure(n,rule),opts);
    }
  ];

  // Euler’s criterion applies to the graph with isolated (degree-zero) vertices removed.
  const bridgeRule='First check that all vertices that touch a bridge are connected. Then count odd-degree vertices.';
  function graphCase(kind) {
    const n=r(kind==='separate'?6:4,8), ids=shuffle(Array.from({length:n},(_,i)=>String.fromCharCode(65+i)));
    const cycle=(from,to)=>Array.from({length:to-from},(_,j)=>[from+j,from+(j+1)%(to-from)]);
    const edges=kind==='separate'?[...cycle(0,3),...cycle(3,n)]:
      kind==='open'?cycle(0,n).slice(0,-1):kind==='four'?[...cycle(0,n),[0,2],[1,3]]:cycle(0,n);
    const degrees=ids.map((_,i)=>edges.filter(e=>e.includes(i)).length);
    const odd=ids.filter((_,i)=>degrees[i]%2).sort();
    const rotation=r(0,11)*Math.PI/6;
    const points=ids.map((_,i)=>{
      const sub=kind==='separate', first=i<3, size=sub?(first?3:n-3):n;
      const theta=rotation+2*Math.PI*(sub&&!first?i-3:i)/size;
      return [sub?(first?111:337)+76*Math.cos(theta):225+147*Math.cos(theta),116+(sub?65:84)*Math.sin(theta)];
    });
    const board=diagram(edges.map(([a,b])=>path([points[a],points[b]])).concat(points.map(([x,y])=>circle(x,y,19,'accent'))),
      points.map(([x,y],i)=>label(x,y+5,ids[i])), 'Bridge map: '+edges.map(([a,b])=>ids[a]+' to '+ids[b]).join(', ')+'.',
      'Letters mark land areas. Bridges cross only at a lettered vertex; an unmarked crossing is not a junction.',450,234);
    return {ids,edges,board,odd,degrees};
  }
  const bridgeOptions=['A closed route is possible','An open route is possible, but not a closed one','No route can cross all bridges exactly once'];
  const bridges=[
    ...['closed','open','four','separate'].map(kind=>()=>{
      const c=graphCase(kind), target=kind==='closed'?0:kind==='open'?1:2;
      const connections=c.edges.map(([a,b])=>c.ids[a]+'–'+c.ids[b]).join(', ');
      const worked=kind==='separate'?'The two cycles are separate. Even though all degrees are even, there is no route between the two components.':
        !c.odd.length?'All land areas with bridges are connected, and all degrees are even. Pair every entry with an exit; an Euler circuit exists.':
        c.odd.length===2?`Only ${c.odd.join(' and ')} have odd degree. An Euler trail starts at one of these and ends at the other.`:
        `The odd-degree land areas are ${c.odd.join(', ')}. A single trail can have at most two unpaired endpoints.`;
      return task(`Bridges: ${connections}. Can you cross every bridge exactly once without lifting off the map?`,
        bridgeOptions[target],worked,bridgeRule,c.board,bridgeOptions);
    }),
    ()=>{
      const c=graphCase('open'), correct=c.odd.join(' and '), wrong=c.ids.filter(i=>!c.odd.includes(i));
      const opts=[correct,[c.odd[0],wrong[0]].sort().join(' and '),wrong.slice(0,2).sort().join(' and ')];
      return task(`Which two land areas must be the endpoints if you cross all the bridges once? The map has ${c.edges.length} bridges: ${c.edges.map(([a,b])=>c.ids[a]+'–'+c.ids[b]).join(', ')}.`,correct,
        `Each land area in the middle of the route uses bridges in enter/leave pairs. Only ${correct} has an unpaired bridge.`,bridgeRule,c.board,opts);
    }
  ];

  const diagonals=['Face AB','Face AC','Face BC','Space'];
  const cubicRule='Face diagonal: √(edge₁² + edge₂²). Space diagonal: √(A² + B² + C²). All four must be integers.';
  const wholeSquare=(v)=>Number.isInteger(Math.sqrt(v));
  function cuboid(v) {
    const [a,b,c]=v, checks=[a*a+b*b,a*a+c*c,b*b+c*c,a*a+b*b+c*c];
    // Orthographic view is intentionally schematic so very thin faces stay readable.
    const [P,Q,R,S,T,U,V,W]=[[77,179],[291,179],[291,73],[77,73],[143,136],[357,136],[357,30],[143,30]];
    const paths=[path([P,Q,R,S,P]),path([Q,U,V,R]),path([S,W,V]),path([P,T,U],'guide'),path([T,W],'guide')];
    const fig=diagram(paths,[label(188,207,`A = ${a}`),label(368,179,`B = ${b}`),label(39,129,`C = ${c}`)],
      `Cuboid with perpendicular edge lengths A ${a}, B ${b}, C ${c}.`,'The marked edges are perpendicular. The projection is schematic, not to scale.',450,225);
    return {fig,checks};
  }
  const candidates=[
    [44,117,240],[85,132,720],[140,480,693],[160,231,792],
    [3,4,12],[6,8,15],[1,2,2],[6,6,7],[2,3,6],[8,9,12],
    [3,4,6],[5,12,13],[9,12,16],[12,16,21],[20,21,28]
  ];
  const sampleCuboid=pool=>{const k=r(1,5);return shuffle(pick(pool)).map(n=>n*k);};
  const cuboids=[
    ()=>{
      const dims=sampleCuboid(candidates), c=cuboid(dims), target=pick([0,1,2,3]);
      const opts=['Integer','Not an integer'], sq=c.checks[target], is=wholeSquare(sq), root=Math.sqrt(sq);
      return task(`For cuboid A = ${dims[0]}, B = ${dims[1]}, C = ${dims[2]}, does the ${diagonals[target].toLowerCase()} diagonal have integer length?`,opts[is?0:1],
        `The length is √${sq}${is?' = '+root:'. This radicand is between '+Math.floor(root)**2+' and '+Math.ceil(root)**2+', consecutive squares'}, so the length is ${is?'an integer':'not an integer'}.`,cubicRule,c.fig,opts);
    },
    ()=>{
      const dims=sampleCuboid(candidates), c=cuboid(dims), failed=c.checks.map((v,i)=>wholeSquare(v)?null:diagonals[i]).filter(Boolean);
      const passed=4-failed.length;
      return task(`For cuboid A = ${dims[0]}, B = ${dims[1]}, C = ${dims[2]}, how many of the three face diagonals and one space diagonal fail the integer test?`,failed.length,
        `The squared lengths are ${c.checks.join(', ')} for Face AB, Face AC, Face BC and Space. ${passed} pass. The failing tests are ${failed.join(', ')}.`,cubicRule,c.fig,undefined,0);
    },
    ()=>{
      const dims=sampleCuboid(candidates.slice(0,4)), c=cuboid(dims), opts=['Face AB','Face AC','Face BC','Space'];
      return task(`Which single diagonal prevents this candidate from being a perfect cuboid? A = ${dims[0]}, B = ${dims[1]}, C = ${dims[2]}.`,'Space',
        `The face diagonals are ${c.checks.slice(0,3).map(Math.sqrt).join(', ')}, all integers. The space diagonal is √${c.checks[3]}, which is not an integer.`,cubicRule,c.fig,opts);
    },
    ()=>{
      const lim=r(25,160),opts=['No perfect cuboid exists within the checked bound','No perfect cuboid exists at any size','All larger cuboids are perfect'];
      return task(`A complete search checks every set of positive integer edges at most ${lim}. No candidate has all four integer diagonals. What has the search shown?`,opts[0],
        `The result rules out edges only within the search limits. It says nothing about candidates with an edge above ${lim}; a finite search alone cannot prove non-existence at every size.`,
        'A finite search establishes only what happens within its checked range.',undefined,opts);
    }
  ];

  if (key==='simpsons-paradox') {
    globalThis.FPLRenderSimpsonComparison = (mount,games)=>{
      mount.replaceChildren();
      if (!games||games.length!==2) return;
      const pointsY=v=>170-126*v, left=122, right=325;
      const ds=[path([[57,44],[57,170],[401,170]],'guide')];
      const ls=[label(32,49,'100%'),label(34,172,'0%'),label(left,25,'Game 1'),label(right,25,'Game 2')];
      const alts=[];
      ['A','B'].forEach((who,i)=>{
        const role=i?'accent':'outline', offset=i?9:-9;
        const entries=games.map((g,j)=>({pair:g[i],x:(j?right:left)+offset}));
        const sum=entries.reduce((n,e)=>n+e.pair[1],0);
        const pts=entries.filter(({pair})=>pair[1]>0).map(({pair,x})=>[x,pointsY(ratio(pair))]);
        if (pts.length===2) ds.push(path(pts,role));
        ds.push(...pts.map(([x,y])=>circle(x,y,4,role)));
        entries.forEach(({pair,x},j)=>{
          const value=pair[1]?pct(ratio(pair)):'no shots';
          const weight=sum?pct(pair[1]/sum):'—';
          ls.push(label(x-offset,193+i*24,`${who}: ${value} · ${weight} of shots`));
          alts.push(`Game ${j+1} ${who}: ${value}; ${weight} of their attempts`);
        });
      });
      mount.append(figure(diagram(ds,ls,alts.join('. '),
        'Height shows the shooting rate. The shot shares below show each game’s weight for that player.',450,231)));
    };
  }

  const related={
    'missing-square':missing, 'simpsons-paradox':simpson, 'fastest-slide':slide,
    'monty-hall':monty, 'seven-bridges':bridges, 'perfect-cuboid':cuboids
  };
  if (bank && related[key]) {
    // Include the plotted counts in the saved question as well as the image.
    if (key==='simpsons-paradox') bank[key]=simpson.map(generate=>()=>{
      const t=generate();
      const names=t.diagram.labels.filter(l=>/^[AB]:/.test(l.text)).map(l=>l.text);
      t.prompt+=` Easy: ${names[0]}, ${names[2]}. Hard: ${names[1]}, ${names[3]}.`;
      return t;
    });
    else bank[key]=related[key];
  }
})();
