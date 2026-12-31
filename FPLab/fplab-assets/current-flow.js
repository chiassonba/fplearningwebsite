(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const macro=$('cf-macro'),micro=$('cf-micro'),W=760,H=380;
  const palette={bg:'#0b1929',edge:'#8ba8bf',ink:'#f1f7ff',muted:'#b9cde0',mint:'#8be9cf',amber:'#ffd083',blue:'#9bd5ff',copper:'#b4794c',water:'#173c58'};
  const speeds=[.25,.5,1,2,4],saltLabels=['Trace','Low','Moderate','High','Very high'];
  const state={medium:'metal',field:false,paused:matchMedia('(prefers-reduced-motion: reduce)').matches,sign:1,phase:0,progress:0,speed:.5,salt:2,guides:true,track:true};
  let particles=[],trail=[],previous=0,trailClock=0;
  const random=(a,b)=>a+(b-a)*Math.random();
  const bounds={left:40,right:720,top:94,bottom:320};
  function resetParticles(){
    const count=state.medium==='metal'?48:[4,14,30,48,72][state.salt];
    particles=Array.from({length:count},(_,i)=>({x:random(bounds.left+14,bounds.right-14),y:random(bounds.top+14,bounds.bottom-14),vx:random(-45,45),vy:random(-45,45),charge:state.medium==='metal'?-1:i%2===0?1:-1,scatter:random(.15,.7)}));
    if(particles.length){particles[0].x=state.sign===1?W*.68:W*.32;particles[0].y=208;}
    trail=[];trailClock=0;
  }
  function context(canvas){
    const ratio=Math.min(devicePixelRatio||1,2);
    const width=Math.round(W*ratio),height=Math.round(H*ratio);
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    const ctx=canvas.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,W,H);ctx.fillStyle=palette.bg;ctx.fillRect(0,0,W,H);
    return ctx;
  }
  function text(ctx,value,x,y,opts={}){
    ctx.save();ctx.font=(opts.weight||600)+' '+(opts.size||19)+'px system-ui,sans-serif';ctx.fillStyle=opts.colour||palette.ink;
    ctx.textAlign=opts.align||'center';ctx.textBaseline='middle';ctx.fillText(value,x,y);ctx.restore();
  }
  function line(ctx,x,y,xx,yy,colour,width=2){
    ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();
  }
  function arrow(ctx,x,y,angle,colour=palette.mint,length=22,width=3){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    line(ctx,-length/2,0,length/2,0,colour,width);
    line(ctx,length/2,0,length/2-9,-7,colour,width);line(ctx,length/2,0,length/2-9,7,colour,width);
    ctx.restore();
  }
  function rounded(ctx,x,y,w,h,r,fill,stroke,width=2){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function symbol(ctx,x,y,charge,kind,tracked=false){
    const positive=charge>0,r=kind==='lattice'?15:10.5;
    ctx.save();ctx.translate(x,y);ctx.lineWidth=2;
    ctx.fillStyle=kind==='lattice'?'#704a32':positive?'#976432':'#2b6b9a';
    ctx.strokeStyle=positive?palette.amber:palette.blue;
    ctx.beginPath();
    if(positive)ctx.roundRect(-r,-r,r*2,r*2,3);else ctx.arc(0,0,r,0,2*Math.PI);
    ctx.fill();ctx.stroke();line(ctx,-r*.49,0,r*.49,0,palette.ink,2.5);
    if(positive)line(ctx,0,-r*.49,0,r*.49,palette.ink,2.5);
    if(tracked){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(0,0,r+6,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
  function point(t,a=0){
    if(state.medium==='metal')return [110+540*t,195+54*Math.sin(2*Math.PI*t)];
    return [110+540*t,195+a*Math.sin(Math.PI*t)];
  }
  function path(ctx,amp,colour,width,end=1){
    ctx.beginPath();let p=point(0,amp);ctx.moveTo(...p);
    for(let i=1;i<=90;i++){const t=i/90*end;p=point(t,amp);ctx.lineTo(...p);}
    ctx.strokeStyle=colour;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();
  }
  function terminal(ctx,x,y,sign){
    rounded(ctx,x-25,y-37,50,74,10,'#20364b',palette.edge,3);
    text(ctx,state.field?(sign>0?'+':'−'):'·',x,y,{size:36,colour:state.field?palette.amber:palette.muted});
    text(ctx,state.field?(sign>0?'Higher potential':'Lower potential'):'Field off',x,y+78,{size:17,colour:palette.muted});
  }
  function macroDraw(){
    const ctx=context(macro),amps=state.medium==='metal'?[0]:[-115,-76,-38,0,38,76,115];
    text(ctx,state.medium==='metal'?'Current follows the conductor':'Current spreads through the medium',W/2,31,{size:24});
    if(state.medium==='metal'){
      path(ctx,0,'#d8ac80',55);path(ctx,0,'#825638',47);path(ctx,0,'#b78052',33);
      if(state.field&&state.progress<1){
        const p=point(state.sign===1?state.progress:1-state.progress);
        ctx.save();ctx.strokeStyle=palette.amber;ctx.lineWidth=3;ctx.setLineDash([5,5]);ctx.beginPath();ctx.arc(...p,30,0,2*Math.PI);ctx.stroke();ctx.restore();
        text(ctx,'Field response (slowed)',W/2,71,{size:18,colour:palette.amber});
      }
    }else{
      rounded(ctx,74,73,612,245,22,palette.water,palette.edge,3);
      if(state.field&&state.guides){
        for(const a of amps)path(ctx,a,'#5b91ae',1.7);
      }
    }
    if(state.field&&state.guides){
      for(const a of amps){
        const markers=state.medium==='metal'?6:[1,2,3,4,5][state.salt];
        for(let j=0;j<markers;j++){
          const t=(state.phase*.18+j/markers+.10+Math.abs(a)*.0004)%1;
          const u=state.sign===1?t:1-t;
          if(state.progress<1&&(state.sign===1?u>state.progress:u<1-state.progress))continue;
          if(u<.045||u>.955)continue;
          const [x,y]=point(u,a),p=point(Math.min(.999,u+.002),a),q=point(Math.max(.001,u-.002),a);
          const angle=Math.atan2(p[1]-q[1],p[0]-q[0])+(state.sign===-1?Math.PI:0);
          arrow(ctx,x,y,angle,palette.mint,state.medium==='metal'?32:22,state.medium==='metal'?4:2.5);
        }
      }
    }
    terminal(ctx,105,195,state.sign);
    terminal(ctx,655,195,-state.sign);
    text(ctx,state.field?(state.medium==='metal'?'Collective response along the wire':'Illustrative distributed current paths'):'Switch on to see charge flow',W/2,351,{size:19,colour:palette.muted});
  }
  function microDraw(){
    const ctx=context(micro);
    text(ctx,state.medium==='metal'?'Metal lattice, greatly enlarged':'Dissolved ions, greatly enlarged',W/2,25,{size:23});
    rounded(ctx,28,82,704,251,13,state.medium==='metal'?'#15283b':'#183d57',palette.edge,2);
    if(state.field){
      text(ctx,'Conventional current',W/2,57,{size:17,colour:palette.mint});
      arrow(ctx,state.sign===1?625:135,57,state.sign===1?0:Math.PI,palette.mint,54,4);
    }else text(ctx,'Random motion without systematic drift',W/2,57,{size:17,colour:palette.muted});
    if(state.medium==='metal'){
      for(let j=0;j<4;j++)for(let i=0;i<9;i++){
        symbol(ctx,76+i*76,110+j*66,1,'lattice');
      }
    }
    if(state.track&&trail.length>1){
      ctx.strokeStyle='#f4f7ff';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(...trail[0]);
      for(let i=1;i<trail.length;i++)ctx.lineTo(...trail[i]);ctx.stroke();
    }
    particles.forEach((p,i)=>symbol(ctx,p.x,p.y,p.charge,'carrier',state.track&&i===0));
    let label=state.field?(state.medium==='metal'?'Net electron drift '+(state.sign===1?'←':'→'):'Positive ions '+(state.sign===1?'→':'←')+'     Negative ions '+(state.sign===1?'←':'→')):'No net drift';
    text(ctx,label,W/2,355,{size:19,colour:palette.ink});
  }
  function update(dt){
    if(state.field){state.progress=Math.min(1,state.progress+dt*2.2);state.phase+=dt;}
    for(const p of particles){
      p.scatter-=dt;
      if(p.scatter<=0){const angle=random(0,Math.PI*2),v=random(27,70);p.vx=v*Math.cos(angle);p.vy=v*Math.sin(angle);p.scatter=random(.12,.45);}
      const drift=state.field&&state.progress>0.65?state.sign*p.charge*13:0;
      p.x+=(p.vx+drift)*dt;p.y+=p.vy*dt;
      if(p.y<bounds.top+10||p.y>bounds.bottom-10){p.vy*=-1;p.y=Math.max(bounds.top+10,Math.min(bounds.bottom-10,p.y));}
      if(p.x<bounds.left||p.x>bounds.right){
        p.x=p.x<bounds.left?bounds.right:bounds.left;
        if(p===particles[0])trail=[];
      }
    }
    trailClock+=dt;
    if(state.track&&particles.length&&trailClock>.07){trail.push([particles[0].x,particles[0].y]);if(trail.length>90)trail.shift();trailClock=0;}
  }
  function sync(){
    const liquid=state.medium==='liquid';
    $('cf-metal').setAttribute('aria-pressed',String(!liquid));$('cf-liquid').setAttribute('aria-pressed',String(liquid));
    $('cf-field').textContent=state.field?'Remove field':'Apply field';$('cf-field').setAttribute('aria-pressed',String(state.field));
    $('cf-pause').textContent=state.paused?'Resume':'Pause';$('cf-pause').setAttribute('aria-pressed',String(state.paused));
    $('cf-reverse').disabled=!state.field;
    $('cf-salt-label').hidden=!liquid;$('cf-salt-out').textContent=saltLabels[state.salt];
    $('cf-speed-out').textContent=state.speed+'×';
    $('cf-negative-label').textContent=liquid?'Mobile negative ion':'Mobile electron';
    $('cf-positive-label').textContent=liquid?'Mobile positive ion':'Fixed metal ion';
    $('cf-macro-caption').textContent=liquid?'Current is distributed through the medium. The curves are a qualitative picture of multiple paths between two regions of potential.':'Current is constrained to the conducting wire. Conventional current follows the direction a positive charge would move.';
    $('cf-micro-caption').textContent=liquid?'Positive ions drift with the field; negative ions drift against it. Both carry conventional current in the same direction.':'Metal ions occupy lattice sites. Mobile electrons scatter and move randomly, with a small collective drift when a field is applied.';
    macro.setAttribute('aria-label',liquid?'Illustrative current paths fan through an extended conductive medium.':'Conventional current follows a bent metal conductor.');
    micro.setAttribute('aria-label',liquid?'Positive and negative mobile ions in an electrolyte.':'Mobile electrons among fixed positive metal ions.');
    $('cf-status').textContent=state.field?(liquid?'Field on: oppositely charged ions drift in opposite directions.':'Field on: collective electron drift opposes conventional current.'):'Field off: random microscopic motion, no systematic drift.';
    macroDraw();microDraw();
  }
  function select(m){if(state.medium!==m){state.medium=m;state.progress=state.field&&state.paused?1:0;state.phase=0;resetParticles();sync();}}
  $('cf-metal').addEventListener('click',()=>select('metal'));$('cf-liquid').addEventListener('click',()=>select('liquid'));
  $('cf-field').addEventListener('click',()=>{state.field=!state.field;state.progress=state.field&&state.paused?1:0;state.phase=0;trail=[];sync();});
  $('cf-reverse').addEventListener('click',()=>{state.sign*=-1;state.progress=state.paused?1:0;state.phase=0;trail=[];sync();});
  $('cf-pause').addEventListener('click',()=>{state.paused=!state.paused;sync();});
  $('cf-speed').addEventListener('input',()=>{state.speed=speeds[Number($('cf-speed').value)];sync();});
  $('cf-salt').addEventListener('input',()=>{state.salt=Number($('cf-salt').value);resetParticles();sync();});
  $('cf-guides').addEventListener('change',()=>{state.guides=$('cf-guides').checked;sync();});
  $('cf-track').addEventListener('change',()=>{state.track=$('cf-track').checked;trail=[];sync();});
  $('cf-reset').addEventListener('click',()=>{
    state.field=false;state.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;state.sign=1;state.phase=0;state.progress=0;state.speed=.5;state.salt=2;state.guides=true;state.track=true;
    $('cf-speed').value='1';$('cf-salt').value='2';$('cf-guides').checked=true;$('cf-track').checked=true;resetParticles();sync();
  });
  function frame(now){
    const dt=Math.min(.05,(now-(previous||now))/1000)*state.speed;previous=now;
    if(!state.paused&&dt>0&&!document.hidden&&!$('lab-explore-panel').hidden){update(dt);macroDraw();microDraw();}
    requestAnimationFrame(frame);
  }
  resetParticles();sync();requestAnimationFrame(frame);
})();
