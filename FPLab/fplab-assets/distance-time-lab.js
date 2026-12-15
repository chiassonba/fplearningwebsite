(() => {
  'use strict';
  const byId = id => document.getElementById('mt-' + id);
  const rand = (a,b) => a + Math.floor(Math.random() * (b-a+1));
  const pick = values => values[rand(0,values.length-1)];
  // Generated positions are multiples of at least 0.0001 m. Hide binary rounding residue, not real motion.
  const normal = value => Math.abs(value)<1e-12 ? '0' : Number(value.toPrecision(7)).toString().replace(/^-/,'−');
  const sci = value => {
    if (Math.abs(value)<1e-12) return '0';
    const [coefficient, exponent] = Number(value).toExponential(3).split('e');
    const power = String(Number(exponent)).replace(/[-0-9]/g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(c)] || '⁻');
    return normal(Number(coefficient)) + ' × 10' + power;
  };
  const fmt = v => byId('sci').checked ? sci(v) : normal(v);
  const quizAnswer = q => (q.unit==='m/s'?FPLAnswerRounding.formatSignificant(q.answer,3):normal(q.answer))+' '+q.unit;
  const parseAnswer = value => {
    const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
    const cleaned = value.trim().replace(/−|⁻/g,'-').replace(/⁺/g,'+').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,c=>String(superscripts.indexOf(c))).replace(/\s+/g,'').replace(/(?:×|[x*])10\^?/i,'e');
    return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(cleaned) ? Number(cleaned) : NaN;
  };
  const captions = {
    position: 'A rising line means motion in the positive direction. A falling line means motion in the negative direction. A horizontal line means the object is stopped.',
    distance: 'The graph never falls: distance travelled accumulates even when the object turns around. Steeper means faster.',
    velocity: 'Each segment has constant velocity. Open circles mark the side of a sudden speed change that excludes that instant; filled circles mark where the next interval begins.'
  };
  const names = {position:'Position',distance:'Distance travelled',velocity:'Velocity'};
// Each shuffled mixed block has five applications, three calculations and two concepts.
let mixBag=[];
const practiceMix=topic=>{
 if(topic!=="mixed")return topic;
 if(!mixBag.length){
  mixBag=["application","application","application","application","application","algebra","algebra","algebra","theory","theory"];
  for(let i=mixBag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[mixBag[i],mixBag[j]]=[mixBag[j],mixBag[i]];}
 }
 return mixBag.pop();
};
  const scenarios = [
    ['A student walks along an east–west track.','east','west',.5,1],
    ['A runner shuttles along a marked court.','towards the far line','back towards the start line',1,4],
    ['A robot moves along a straight aisle.','towards the loading door','away from the loading door',.4,1],
    ['A jogger moves along a north–south trail.','north','south',1.5,3],
    ['A cyclist travels along a straight training path.','towards the finish','away from the finish',2,6],
    ['A skater moves along a straight lane.','towards the far end','away from the far end',1,4]
  ];
  const signedPatterns = [[1,0,-1],[-1,0,1],[1,-1,1],[-1,1,-1],[0,1,-1],[0,-1,1],[1,-1,0],[-1,1,0],[1,0,-1,1],[-1,0,1,-1],[-1,1,0,1],[1,-1,0,-1]];
  let graph = 'position', quiz = false, trip, question, time=0, frame=0, stamp,lastKey='';
  function makeTrip(scientific) {
    const types = pick(signedPatterns), scenario=pick(scenarios);
    const timeScale = pick([1,1,2,.5]);
    const factors = [.25,timeScale];
    const [dx,dt] = factors;
    const start = rand(-5,5)*dx, points = [{t:0,x:start,d:0}], legs=[];
    types.forEach(direction => {
      const from = points.at(-1);
      const units = rand(2,8), timeSpan = units*dt;
      const velocity=rand(Math.ceil(scenario[3]*4),Math.floor(scenario[4]*4))/4;
      const delta = direction*velocity*timeSpan;
      const to = {t:from.t+timeSpan,x:from.x+delta,d:from.d+Math.abs(delta)};
      const v = direction ? delta/timeSpan : 0;
      legs.push({from,to,v,delta,timeSpan});
      points.push(to);
    });
    const end = points.at(-1);
    return {start,end,points,legs,scenario};
  }
  function reverseTrip(original) {
    const points=[{t:0,x:original.start,d:0}], legs=[];
    for(const leg of [...original.legs].reverse()){
      const from=points.at(-1), delta=leg.delta===0?0:-leg.delta, timeSpan=leg.timeSpan;
      const to={t:from.t+timeSpan,x:from.x+delta,d:from.d+Math.abs(delta)};
      legs.push({from,to,timeSpan,delta,v:delta/timeSpan});
      points.push(to);
    }
    return {start:original.start,end:points.at(-1),points,legs};
  }
  function comparison(t) {
    const second=reverseTrip(t), T=t.end.t, D=t.end.d;
    const A=t.end.x-t.start, B=second.end.x-second.start;
    const view=pick(['position','distance','velocity']);
    const questions=[
      ['How do the average speeds of journeys A and B compare?', ['Both have the same average speed.','A has the greater average speed.','B has the greater average speed.'],0,
       'Read both journeys on the same axes. Each covers '+f(D,'m')+' in '+f(T,'s')+', even though the stops and direction changes occur at different points. The average speed of each is '+f(D/T,'m/s')+'.'],
      ['How do the signed average velocities of journeys A and B compare?', ['Both have the same signed average velocity.','A has the greater signed average velocity.','B has the greater signed average velocity.'], A===B?0:A>B?1:2,
       'Average velocity uses signed displacement. A changes position by '+f(A,'m')+' and B by '+f(B,'m')+'. Both take '+f(T,'s')+', so their average velocities are '+f(A/T,'m/s')+' and '+f(B/T,'m/s')+', respectively.']
    ];
    const [prompt,choices,answer,reason]=pick(questions);
    return {...q(view,prompt,answer,'',[reason]),choices,category:'application',second};
  }
  const q = (graph,prompt,answer,unit,steps) => ({graph,prompt,answer,unit,steps});
  const f = (v,u) => fmt(v) + ' ' + u;
  const elapsedStep = l => 'Δt = t₂ − t₁ = ' + f(l.to.t,'s') + ' − ' + f(l.from.t,'s') + ' = ' + f(l.timeSpan,'s') + '.';
  const positionStep = l => 'Δx = x₂ − x₁ = ' + f(l.to.x,'m') + ' − (' + f(l.from.x,'m') + ') = ' + f(l.delta,'m') + '.';
  const distanceStep = l => 'Δd = d₂ − d₁ = ' + f(l.to.d,'m') + ' − ' + f(l.from.d,'m') + ' = ' + f(Math.abs(l.delta),'m') + '.';
  const divisionStep = (label, formula, num, denom, unit) => label + ' = ' + formula + ' = ' + f(num,'m') + ' ÷ ' + f(denom,'s') + ' = ' + f(num/denom,unit) + '.';
  const areaStep = l => 'Δx = v × Δt = (' + f(l.v,'m/s') + ') × ' + f(l.timeSpan,'s') + ' = ' + f(l.delta,'m') + '.';
  const legSteps = (l, kind) => [elapsedStep(l), ...(kind === 'position' ? [positionStep(l),divisionStep('Velocity','Δx ÷ Δt',l.delta,l.timeSpan,'m/s')] : kind === 'distance' ? [distanceStep(l),divisionStep('Speed','Δd ÷ Δt',Math.abs(l.delta),l.timeSpan,'m/s')] : [areaStep(l),'Distance for this leg = |Δx| = ' + f(Math.abs(l.delta),'m') + '.'])];
  const setSteps = steps => byId('steps').replaceChildren(...steps.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));
  function exploreSteps() {
    const signed = trip.legs.map(l=>'('+f(l.delta,'m')+')').join(' + '), distances = trip.legs.map(l=>f(Math.abs(l.delta),'m')).join(' + ');
    const dx=trip.end.x-trip.start, D=trip.end.d, T=trip.end.t;
    const first = trip.legs.find(l=>l.v!==0);
    return [
      'Use the moving interval from ' + f(first.from.t,'s') + ' to ' + f(first.to.t,'s') + ' to work through the selected graph.',
      ...legSteps(first,graph),
      graph==='velocity'?'Add the signed areas for the whole journey: '+signed+' = '+f(dx,'m')+'.':'Whole-journey displacement = x₂ − x₁ = '+f(trip.end.x,'m')+' − ('+f(trip.start,'m')+') = '+f(dx,'m')+'.',
      'Total distance = Σ |Δx| = '+distances+' = '+f(D,'m')+'.',
      'Average velocity = total Δx ÷ T = '+f(dx,'m')+' ÷ '+f(T,'s')+' ≈ '+f(dx/T,'m/s')+'.',
      'Average speed = D ÷ T = '+f(D,'m')+' ÷ '+f(T,'s')+' ≈ '+f(D/T,'m/s')+'.'
    ];
  }
  function makeQuestion(t, topic) {
    if(topic==='compare')return comparison(t);
    const leg = pick(t.legs), A=leg.from, B=leg.to, seconds=t.end.t, dist=t.end.d, displacement=t.end.x-t.start;
    const interval = 'from ' + f(A.t,'s') + ' to ' + f(B.t,'s');
    const intervalQuestions = [
      () => q('position','What is the velocity ' + interval + '?',leg.v,'m/s',legSteps(leg,'position')),
      () => q('distance','What is the speed ' + interval + '?',Math.abs(leg.v),'m/s',legSteps(leg,'distance')),
      () => q('velocity','What is the displacement ' + interval + '?',leg.delta,'m',legSteps(leg,'velocity').slice(0,2))
    ];
    const totalQuestions = [
      () => q('position','What is the displacement for the whole journey?',displacement,'m',[
        'Read the initial position (' + f(t.start,'m') + ') and final position (' + f(t.end.x,'m') + ').',
        'Displacement = final position − initial position = ' + fmt(t.end.x) + ' − (' + fmt(t.start) + ') = ' + f(displacement,'m') + '.'
      ]),
      () => q('position','What total distance is travelled over the whole journey?',dist,'m',[
        'Use |Δx| = |x₂ − x₁| for each leg: ' + t.legs.map(l=>'|'+f(l.to.x,'m')+' − ('+f(l.from.x,'m')+')| = '+f(Math.abs(l.delta),'m')).join('; ') + '.',
        'Add the segment distances: ' + t.legs.map(l=>fmt(Math.abs(l.delta))).join(' + ') + ' = ' + f(dist,'m') + '.'
      ]),
      () => q('position','What is the average velocity for the whole journey?',displacement/seconds,'m/s',[
        'Find the displacement: ' + fmt(t.end.x) + ' − (' + fmt(t.start) + ') = ' + f(displacement,'m') + '.',
        'Divide displacement by the full elapsed time, including stops: ' + fmt(displacement) + ' ÷ ' + fmt(seconds) + ' ≈ ' + f(displacement/seconds,'m/s') + '.'
      ]),
      () => q('distance','What is the average speed for the whole journey?',dist/seconds,'m/s',[
        'Read the total distance at the end: ' + f(dist,'m') + '.',
        'Divide that distance by the full elapsed time, including stops: ' + fmt(dist) + ' ÷ ' + fmt(seconds) + ' ≈ ' + f(dist/seconds,'m/s') + '.'
      ])
    ];
    const [,pos]=t.scenario, positiveLegs=t.legs.filter(l=>l.v>0), positiveTime=positiveLegs.reduce((sum,l)=>sum+l.timeSpan,0);
    const application = [
      () => comparison(t),
      () => ({...intervalQuestions[0](),prompt:'During the journey, what signed velocity would a motion sensor report '+interval+'?'}),
      () => ({...totalQuestions[1](),prompt:'If this object had a distance counter that began at zero, what reading would it show at the end?'}),
      () => ({...totalQuestions[3](),prompt:'A coach compares trips by distance travelled per second, counting any stops. What average speed should be recorded?'}),
      () => q('position','How far is the object from its own starting point at the end, without including a direction sign?',Math.abs(displacement),'m',[
        'Take the absolute value of final position minus initial position: |'+fmt(t.end.x)+' − ('+fmt(t.start)+')| = '+f(Math.abs(displacement),'m')+'.'
      ]),
      () => q('position','For how many seconds altogether does the object travel '+pos+'?',positiveTime,'s',[
        'Keep the time intervals where position increases. A flat interval is a stop.',
        ...positiveLegs.map(elapsedStep),
        'Add those durations: ' + positiveLegs.map(l=>f(l.timeSpan,'s')).join(' + ') + ' = ' + f(positiveTime,'s') + '.'
      ]),
      () => q('position','At what position is the object at the midpoint of the interval '+interval+'?',(A.x+B.x)/2,'m',[
        'The segment is straight, so position changes at a constant rate.',
        'x at the midpoint = (x₁ + x₂) ÷ 2 = (' + f(A.x,'m') + ' + ('+ f(B.x,'m') + ')) ÷ 2 = ' + f((A.x+B.x)/2,'m') + '.'
      ])
    ];
    const theory = [
      ['position','At t = '+f(B.t,'s')+', what does the height of this position graph measure?',['Position relative to the origin','Acceleration','Distance travelled so far'],0,'The vertical axis reads position x. Use differences of positions for displacement and the slope for velocity.'],
      ['distance','Which part of the displayed graph gives average speed over a selected interval?',['The height at the start','The slope over the interval','The area between the curve and the time axis'],1,'The distance gained divided by the elapsed time is average speed. That is the slope between the interval endpoints.'],
      ['velocity','Which part of the displayed graph gives the instantaneous velocity during a leg?',['The height of the horizontal segment','The slope of the horizontal segment','The signed area under the entire graph'],0,'On a velocity graph the vertical axis already measures velocity. The flat segment means it is constant, not zero.'],
      ['position','If a position graph is horizontal for several seconds, what is true?',['The object is stopped.','The object is moving backwards.','The object must be at position zero.'],0,'A horizontal position graph has zero slope, so velocity is zero. The position can be nonzero.'],
      ['distance','Why does a distance-travelled graph never go down?',['The object cannot turn around.','Previously travelled distance is not subtracted when direction changes.','Velocity can never be negative.'],1,'Distance adds segment lengths regardless of direction.'],
      ['velocity','What does the signed area under a velocity-versus-time graph represent?',['Average speed','Position without a reference point','Displacement'],2,'Multiply each signed velocity by its duration and add the changes in position.'],
      ['position','What does the steepness of a position-versus-time line tell you?',['How fast it moves, regardless of which way the line slopes.','How far it is from the origin.','How long it has been moving.'],0,'The magnitude of slope is speed; slope sign tells direction.'],
      ['position','If an object ends where it started after moving, which statement is true?',['Both quantities are zero.','Its displacement is zero, but its distance travelled is positive.','Its distance travelled is zero, but its displacement is positive.'],1,'Displacement compares endpoints; distance counts the whole path.']
    ];
    const category=practiceMix(topic);
    if(category==='theory'){
      const [view,prompt,choices,answer,reason]=pick(theory);
      return {...q(view,prompt,answer,'',[reason]),choices,category};
    }
    const generator=pick(category==='application'?application:topic==='interval'?intervalQuestions:topic==='total'?totalQuestions:[...intervalQuestions,...totalQuestions]);
    return {...generator(),category:category==='application'?'application':'algebra'};
  }
  const specs = key => key === 'position' ? ['x','m','#214d91'] : key === 'distance' ? ['d','m','#13784e'] : ['v','m/s','#763aa5'];
  const putText = (id,value) => {byId(id).textContent=value;};
  function span(t) { return trip.legs.find(leg=>t<leg.to.t) || trip.legs.at(-1); }
  function at(t) {
    const leg=span(t), phase=(t-leg.from.t)/leg.timeSpan;
    return {x:leg.from.x+phase*leg.delta,d:leg.from.d+phase*Math.abs(leg.delta), v:t<trip.end.t ? leg.v : null};
  }
  function graphRange(values) {
    const bottom = Math.min(0,...values), top=Math.max(0,...values);
    const raw=(top-bottom || 1)/5;
    const base=Math.pow(10,Math.floor(Math.log10(raw))), scaled=raw/base;
    const tick=[1,2,2.5,5,10].find(item=>item>=scaled)*base;
    return [Math.floor(bottom/tick)*tick,Math.ceil(top/tick)*tick,tick];
  }
  const svgText=(x,y,value,align='middle',more='')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="#243b54" font-family="system-ui,sans-serif" font-size="13" '+more+'>'+value+'</text>';
  function draw() {
    const [key,unit,colour]=specs(graph);
    const W=Math.max(250,Math.floor(byId('figure').getBoundingClientRect().width)-2 || 620),H=W<470?310:370;
    const L=W<600?76:100,R=W-18,T=28,B=H-49;
    byId('figure').setAttribute('viewBox','0 0 '+W+' '+H);
    const second=question?.second;
    const series=second?[trip,second]:[trip];
    const values=series.flatMap(journey=>graph==='velocity'?journey.legs.map(l=>l.v):journey.points.map(p=>p[key]));
    const [low,high,tick]=graphRange(values);
    const x = t=> L+t/trip.end.t*(R-L);
    const y = z=> B-(z-low)/(high-low)*(B-T);
    let markup='';
    const drawLine=(x1,y1,x2,y2,style)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" '+style+'/>';
    for(let i=0,n=Math.round((high-low)/tick); i<=n; i++){
      const value = Number((low+i*tick).toPrecision(8)), height = y(value);
      markup+=drawLine(L,height,R,height,value===0?'stroke="#54718c" stroke-width="1.5"':'stroke="#e0eaf4"');
      markup+=svgText(L-9,height+4,fmt(value),'end',W<470?'style="font-size:11px"':'');
    }
    let labelRight=-Infinity;
    const endPoint=trip.points.at(-1), endText=fmt(endPoint.t), approxWidth=text=>text.length*(W<470?6.7:7.5);
    const labelEnd=R-approxWidth(endText);
    const timeTicks=second?Array.from(new Set(series.flatMap(j=>j.points.map(p=>p.t)))).sort((a,b)=>a-b).map(t=>({t})):trip.points;
    timeTicks.forEach((p,i)=>{
      const tickX=x(p.t),label=fmt(p.t), estimate=approxWidth(label);
      const first=i===0, last=p.t===endPoint.t, left=first?tickX:last?labelEnd:tickX-estimate/2;
      markup+=drawLine(tickX,T,tickX,B+4,'stroke="#e0eaf4"');
      if(first||last||(left>labelRight+5&&left+estimate<labelEnd-5)){
        markup+=svgText(tickX,B+19,label,first?'start':last?'end':'middle',W<470?'style="font-size:11px"':'');
        labelRight=left+estimate;
      }
    });
    markup+=drawLine(L,T,L,B,'stroke="#54718c" stroke-width="1.5" data-graph-arrow="start"')+drawLine(L,B,R,B,'stroke="#54718c" stroke-width="1.5" data-graph-arrow="end"');
    markup+=svgText(12,17,names[graph]+' ('+unit+')','start','font-weight="700"')+svgText((R+L)/2,H-9,'Time (s)','middle','font-weight="700"');
    if(!quiz) markup+=drawLine(x(time),T,x(time),B,'stroke="#f68935" stroke-width="2" stroke-dasharray="4 4"');
    const dot=(t,z,fill=colour,rad=4,c=colour)=>'<circle cx="'+x(t)+'" cy="'+y(z)+'" r="'+rad+'" fill="'+fill+'" stroke="'+c+'" stroke-width="2"/>';
    series.forEach((journey,i)=>{
      const tint=i?'#8b4712':colour, dash=i?' stroke-dasharray="8 5"':'';
      if(graph==='velocity'){
        journey.legs.forEach(l=>markup+=drawLine(x(l.from.t),y(l.v),x(l.to.t),y(l.v),'stroke="'+tint+'" stroke-width="3"'+dash));
        journey.legs.forEach((l,j)=>{
          if(j===0||Math.abs(l.v-journey.legs[j-1].v)>1e-9)markup+=dot(l.from.t,l.v,i?'#8b4712':tint,i?3:4,tint);
          if(j===journey.legs.length-1||Math.abs(l.v-journey.legs[j+1].v)>1e-9)markup+=dot(l.to.t,l.v,'#fff',i?3:4,tint);
        });
      }else{
        markup+='<polyline fill="none" stroke="'+tint+'" stroke-width="3" stroke-linejoin="round"'+dash+' points="'+journey.points.map(p=>x(p.t)+','+y(p[key])).join(' ')+'"/>';
        journey.points.forEach(p=>markup+=dot(p.t,p[key],tint,i?3:4,tint));
      }
    });
    if(second){
      const xx=R;
      markup+=svgText(xx,17,'A: solid · B: dashed','end',W<470?'style="font-size:10px"':'');
    }
    const z=at(time)[key];
    if(!quiz && z!==null) markup+=dot(time,z,'#ff9b44',6);
    byId('plot').innerHTML=markup;
  }
  function updateTrack() {
    const readings=at(time), max=Math.max(...trip.points.map(p=>p.x),0), min=Math.min(...trip.points.map(p=>p.x),0);
    const x = v => 28+(v-min)/(max-min)*564;
    const marker = x(readings.x);
    byId('track').innerHTML='<path d="M28 26H592" stroke="#54718c" stroke-width="2"/><path d="M586 20l6 6-6 6" fill="none" stroke="#54718c" stroke-width="2"/><path d="M'+x(0)+' 19v14" stroke="#54718c" stroke-width="2"/><circle cx="'+marker+'" cy="26" r="9" fill="#ff9b44" stroke="#14395f" stroke-width="2"/>'+svgText(28,51,'Negative direction','start')+svgText(592,51,'Positive direction','end');
    byId('stats').innerHTML=[
      ['Position',f(readings.x,'m')],
      ['Displacement',f(readings.x-trip.start,'m')],
      ['Distance',f(readings.d,'m')],
      ['Speed',readings.v===null?'Journey ended':f(Math.abs(readings.v),'m/s')],
      ['Velocity',readings.v===null?'Journey ended':f(readings.v,'m/s')]
    ].map(([label,value])=>'<div>'+label+'<strong>'+value+'</strong></div>').join('');
    putText('clock',f(Number(time.toPrecision(3)),'s'));
  }
  function present() {
    const isVel=graph==='velocity', [key,unit]=specs(graph);
    const second=question?.second, series=second?[trip,second]:[trip];
    const rows=series.flatMap((j,i)=>{
      const pairs=isVel?j.legs.map(l=>[fmt(l.from.t)+' to '+fmt(l.to.t),fmt(l.v)]):j.points.map(p=>[fmt(p.t),fmt(p[key])]);
      return pairs.map(([a,b])=>[second?(i?'B · ':'A · ')+a:a,b]);
    });
    putText('svg-title',names[graph]+' versus time');
    putText('svg-desc',names[graph]+' versus time. The graph readings table gives the plotted values. '+(second?'Journey A is solid and journey B is dashed. ':'')+captions[graph]);
    putText('caption',(second?'Journey A: solid. Journey B: dashed. Both use the same scale. ':'')+captions[graph]);
    byId('head').innerHTML='<tr><th scope="col">Time (s)</th><th scope="col">'+names[graph]+' ('+unit+')</th></tr>';
    byId('body').innerHTML=rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('');
    putText('table-note',isVel?'Each velocity applies from the start of its interval up to, but not including, its end.':'Move between the plotted points along straight lines.');
    document.querySelectorAll('[data-mt-graph]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mtGraph===graph));
    document.querySelectorAll('[data-mt-formula]').forEach(el=>el.toggleAttribute('data-selected',el.dataset.mtFormula===graph));
    draw(); if(!quiz){updateTrack();setSteps(exploreSteps());}
  }
  function stop() {
    cancelAnimationFrame(frame); frame=0; stamp=undefined; putText('play','Play journey');
  }
  function reset() {
    stop();
    // Include interval durations and increments in the key to avoid immediate repeats.
    for(let i=0;i<18;i++){
      trip=makeTrip(byId('sci').checked);
      const key=JSON.stringify(trip.points);
      if(key!==lastKey){lastKey=key;break;}
    }
    time=0;
    const slider=byId('time');
    slider.max=trip.end.t;
    slider.step=trip.end.t/200;
    slider.value='0';
    question=quiz?makeQuestion(trip,byId('topic').value):null;
    graph=question?question.graph:'position';
    const [intro,pos,neg]=trip.scenario;
    putText('context',(question?.second?'Compare two journeys on the same straight route. ':intro+' ')+'Positive means '+pos+'; negative means '+neg+'.');
    byId('worked').open=false;
    if(question){
    putText('question',question.prompt);
    byId('answer').hidden=!!question.choices;
    byId('answer-choice').hidden=!question.choices;
    byId('answer-choice').replaceChildren(new Option("Choose an answer",""),...(question.choices||[]).map((value,i)=>new Option(value,String(i))));
    putText('units',question.unit);
    putText('guidance',question.choices?'Choose the statement that best explains the graph.':question.unit==='s'?'Enter the total time in seconds.':question.unit==='m/s'?'Use a signed value when direction matters. Round to 3 significant digits if needed.':'For displacement, the sign specifies the direction.');
    byId('answer').value='';
    putText('feedback','');
    if(!question.choices)question.steps.push('Final answer: '+quizAnswer(question)+'.');
    setSteps(question.steps);
    }
    present();
  }
  function setMode(next) {
    quiz=next; stop();
    byId('quiz').setAttribute('aria-pressed',quiz);
    byId('explore').setAttribute('aria-pressed',!quiz);
    byId('quiz-panel').hidden=!quiz;
    byId('scrub').hidden=quiz;
    byId('topic').hidden=!quiz;
    byId('topic-label').hidden=!quiz;
    byId('worked').querySelector('summary').textContent=quiz?'Worked solution':'Worked journey example';
    reset();
  }
  byId('explore').addEventListener('click',()=>setMode(false));
  byId('quiz').addEventListener('click',()=>setMode(true));
  byId('new').addEventListener('click',reset);
  byId('sci').addEventListener('change',reset);
  byId('topic').addEventListener('change',reset);
  byId('form').addEventListener('submit',event=>{
    event.preventDefault();
    if(!quiz||!question)return;
    const choices=question.choices, entry=choices?byId('answer-choice'):byId('answer');
    const answer=choices?(entry.value===""?NaN:Number(entry.value)):parseAnswer(entry.value), feedback=byId('feedback');
    const ok=Number.isFinite(answer)&&(choices?answer===question.answer:(question.unit==='m/s'?FPLAnswerRounding.matchesSignificant(answer,question.answer,3):Math.abs(answer-question.answer)<=1e-10));
    if(Number.isFinite(answer)){
      // Save the question's graph, even if the student opened a different graph to check their reasoning.
      const activeGraph=graph;
      try {
        if(graph!==question.graph){graph=question.graph;present();}
        globalThis.FPLTrackCheck?.('quiz',question,ok,{prompt:byId('context').textContent+' '+question.prompt,formula:question.second?'Average speed = total distance ÷ total elapsed time. Average velocity = displacement ÷ total elapsed time.':{position:'Δx = x₂ − x₁; average velocity = Δx ÷ Δt.',distance:'Δd = d₂ − d₁; average speed = Δd ÷ Δt.',velocity:'Displacement over one leg = signed area = v × Δt.'}[question.graph],answer:choices?choices[answer]:entry.value,correctAnswer:choices?choices[question.answer]:quizAnswer(question),solution:question.steps.join(' '),figure:['mt-figure','chart',true]});
      } finally {
        if(graph!==activeGraph){graph=activeGraph;present();}
      }
    }
    feedback.className=ok?'mt-ok':'mt-error';
    feedback.textContent=ok?(choices?'Correct. '+question.steps[0]:'Correct. '+quizAnswer(question)+'.'):choices?(Number.isFinite(answer)?'Not quite. Try another answer.':'Choose an answer.'):Number.isFinite(answer)?'Not quite. Check which graph you are reading and whether the answer needs a sign.':'Enter a number such as −3, 0.42 or 4.2e-3.';
  });
  document.querySelectorAll('[data-mt-graph]').forEach(el=>el.addEventListener('click',()=>{graph=el.dataset.mtGraph;present();}));
  byId('time').addEventListener('input',()=>{stop();time=Number(byId('time').value);draw();updateTrack();});
  byId('play').addEventListener('click',()=>{
    if(frame){stop();return;}
    if(time>=trip.end.t) time=0;
    putText('play','Pause journey');
    const go=now=>{
      if(stamp!==undefined) time=Math.min(trip.end.t,time+(now-stamp)*trip.end.t/7500);
      stamp=now;byId('time').value=time;draw();updateTrack();
      if(time<trip.end.t) frame=requestAnimationFrame(go);else stop();
    };
    frame=requestAnimationFrame(go);
  });
  setMode(false);
  new ResizeObserver(draw).observe(byId('figure'));
})();
