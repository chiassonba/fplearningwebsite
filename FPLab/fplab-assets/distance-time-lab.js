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
  const approximately = (a,b) => Math.abs(a-b) <= Math.max(Math.abs(b)*.005, 1e-10);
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
  const scenarios = [
    ['A student walks along an east–west track.','east','west'],
    ['A robot moves along a straight aisle.','towards the loading door','away from the loading door'],
    ['A jogger moves along a north–south trail.','north','south'],
    ['A cyclist travels along a straight training path.','towards the finish','away from the finish'],
    ['A skater moves along a straight lane.','towards the far end','away from the far end']
  ];
  const signedPatterns = [[1,0,-1],[-1,0,1],[1,-1,1],[-1,1,-1],[0,1,-1],[0,-1,1],[1,-1,0],[-1,1,0],[1,0,-1,1],[-1,0,1,-1],[-1,1,0,1],[1,-1,0,-1]];
  let graph = 'position', quiz = false, trip, question, time=0, frame=0, stamp,lastKey='';
  function makeTrip(scientific) {
    const types = pick(signedPatterns);
    const timeScale = scientific ? pick([.01,.1,1,10,100]) : pick([1,1,2,.5]);
    const factors = scientific ? [timeScale*pick([.01,.1,1]),timeScale] : [pick([1,1,.5]),timeScale];
    const [dx,dt] = factors;
    const start = rand(-5,5)*dx, points = [{t:0,x:start,d:0}], legs=[];
    types.forEach(direction => {
      const from = points.at(-1);
      const units = rand(2,8), timeSpan = units*dt, delta = direction*rand(1,6)*units*dx;
      const to = {t:from.t+timeSpan,x:from.x+delta,d:from.d+Math.abs(delta)};
      const v = direction ? delta/timeSpan : 0;
      legs.push({from,to,v,delta,timeSpan});
      points.push(to);
    });
    const end = points.at(-1);
    const scenario=scientific ? ['A test cart moves along a straight path.','towards the end marker','away from the end marker'] : pick(scenarios);
    return {start,end,points,legs,scenario};
  }
  const q = (graph,prompt,answer,unit,steps) => ({graph,prompt,answer,unit,steps});
  const f = (v,u) => fmt(v) + ' ' + u;
  function makeQuestion(t, topic) {
    const leg = pick(t.legs), A=leg.from, B=leg.to, seconds=t.end.t, dist=t.end.d, displacement=t.end.x-t.start;
    const interval = 'from ' + f(A.t,'s') + ' to ' + f(B.t,'s');
    const intervalQuestions = [
      () => q('position','What is the velocity ' + interval + '?',leg.v,'m/s',[
        'Read the positions at the endpoints: ' + f(A.x,'m') + ' and ' + f(B.x,'m') + '.',
        'Subtract initial position from final position: ' + fmt(B.x) + ' − (' + fmt(A.x) + ') = ' + f(leg.delta,'m') + '.',
        'Divide by ' + f(leg.timeSpan,'s') + ': velocity = ' + f(leg.v,'m/s') + '. The sign gives direction.'
      ]),
      () => q('distance','What is the speed ' + interval + '?',Math.abs(leg.v),'m/s',[
        'Subtract the earlier distance reading from the later one: ' + fmt(B.d) + ' − ' + fmt(A.d) + ' = ' + f(Math.abs(leg.delta),'m') + '.',
        'Divide the distance travelled by ' + f(leg.timeSpan,'s') + ': speed = ' + f(Math.abs(leg.v),'m/s') + '.'
      ]),
      () => q('velocity','What is the displacement ' + interval + '?',leg.delta,'m',[
        'Read the height of the velocity segment: ' + f(leg.v,'m/s') + '.',
        'Multiply the signed velocity by the interval duration: ' + fmt(leg.v) + ' × ' + fmt(leg.timeSpan) + ' = ' + f(leg.delta,'m') + '.'
      ])
    ];
    const totalQuestions = [
      () => q('position','What is the displacement for the whole journey?',displacement,'m',[
        'Read the initial position (' + f(t.start,'m') + ') and final position (' + f(t.end.x,'m') + ').',
        'Displacement = final position − initial position = ' + fmt(t.end.x) + ' − (' + fmt(t.start) + ') = ' + f(displacement,'m') + '.'
      ]),
      () => q('position','What total distance is travelled over the whole journey?',dist,'m',[
        'Take the magnitude of the change in position on each segment. Do not cancel motion in opposite directions.',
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
    return pick(topic === 'interval' ? intervalQuestions : topic === 'total' ? totalQuestions : [...intervalQuestions,...totalQuestions])();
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
    const values=graph==='velocity'?trip.legs.map(l=>l.v):trip.points.map(p=>p[key]);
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
    trip.points.forEach((p,i)=>{
      const tickX=x(p.t),label=fmt(p.t), estimate=approxWidth(label);
      const first=i===0, last=p===endPoint, left=first?tickX:last?labelEnd:tickX-estimate/2;
      markup+=drawLine(tickX,T,tickX,B+4,'stroke="#e0eaf4"');
      if(first||last||(left>labelRight+5&&left+estimate<labelEnd-5)){
        markup+=svgText(tickX,B+19,label,first?'start':last?'end':'middle',W<470?'style="font-size:11px"':'');
        labelRight=left+estimate;
      }
    });
    markup+=drawLine(L,T,L,B,'stroke="#54718c" stroke-width="1.5"')+drawLine(L,B,R,B,'stroke="#54718c" stroke-width="1.5"');
    markup+=svgText(L,17,names[graph]+' ('+unit+')','start','font-weight="700"')+svgText((R+L)/2,H-9,'Time (s)','middle','font-weight="700"');
    if(!quiz) markup+=drawLine(x(time),T,x(time),B,'stroke="#f68935" stroke-width="2" stroke-dasharray="4 4"');
    const dot=(t,z,fill=colour,rad=4)=>'<circle cx="'+x(t)+'" cy="'+y(z)+'" r="'+rad+'" fill="'+fill+'" stroke="'+colour+'" stroke-width="2"/>';
    if(graph==='velocity'){
      trip.legs.forEach(l=>markup+=drawLine(x(l.from.t),y(l.v),x(l.to.t),y(l.v),'stroke="'+colour+'" stroke-width="3"'));
      trip.legs.forEach((l,i)=>{
        if(i===0 || Math.abs(l.v-trip.legs[i-1].v)>1e-9) markup+=dot(l.from.t,l.v);
        if(i===trip.legs.length-1 || Math.abs(l.v-trip.legs[i+1].v)>1e-9) markup+=dot(l.to.t,l.v,'#fff');
      });
    } else {
      markup+='<polyline fill="none" stroke="'+colour+'" stroke-width="3" stroke-linejoin="round" points="'+trip.points.map(p=>x(p.t)+','+y(p[key])).join(' ')+'"/>';
      trip.points.forEach(p=>markup+=dot(p.t,p[key]));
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
    const rows=isVel ? trip.legs.map(l=>[fmt(l.from.t)+' to '+fmt(l.to.t),fmt(l.v)]) : trip.points.map(p=>[fmt(p.t),fmt(p[key])]);
    putText('svg-title',names[graph]+' versus time');
    putText('svg-desc',names[graph]+' versus time. The graph readings table gives the plotted values. '+captions[graph]);
    putText('caption',captions[graph]);
    byId('head').innerHTML='<tr><th scope="col">Time (s)</th><th scope="col">'+names[graph]+' ('+unit+')</th></tr>';
    byId('body').innerHTML=rows.map(([a,b])=>'<tr><td>'+a+'</td><td>'+b+'</td></tr>').join('');
    putText('table-note',isVel?'Each velocity applies from the start of its interval up to, but not including, its end.':'Move between the plotted points along straight lines.');
    document.querySelectorAll('[data-mt-graph]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.mtGraph===graph));
    draw(); if(!quiz) updateTrack();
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
    question=makeQuestion(trip,byId('topic').value);
    graph=quiz?question.graph:'position';
    const [intro,pos,neg]=trip.scenario;
    putText('context',intro+' Positive means '+pos+'; negative means '+neg+'.');
    putText('question',question.prompt);
    putText('units',question.unit);
    putText('guidance',question.unit==='m/s'?'Use a signed value when direction matters. Round to 3 significant digits if needed.':'For displacement, the sign specifies the direction.');
    byId('answer').value='';
    byId('worked').open=false;
    putText('feedback','');
    byId('steps').replaceChildren(...question.steps.map(value=>{const li=document.createElement('li');li.textContent=value;return li;}));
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
    byId('worked').hidden=!quiz;
    reset();
  }
  byId('explore').addEventListener('click',()=>setMode(false));
  byId('quiz').addEventListener('click',()=>setMode(true));
  byId('new').addEventListener('click',reset);
  byId('sci').addEventListener('change',reset);
  byId('topic').addEventListener('change',reset);
  byId('form').addEventListener('submit',event=>{
    event.preventDefault();
    const answer=parseAnswer(byId('answer').value), feedback=byId('feedback');
    const ok=Number.isFinite(answer)&&approximately(answer,question.answer);
    feedback.className=ok?'mt-ok':'mt-error';
    feedback.textContent=ok?'Correct. '+f(question.answer,question.unit)+'.':Number.isFinite(answer)?'Not quite. Check which graph you are reading and whether the answer needs a sign.':'Enter a number such as −3, 0.42 or 4.2e-3.';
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
