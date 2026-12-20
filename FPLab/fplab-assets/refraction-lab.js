(function () {
  'use strict';
  const radians = Math.PI / 180;
  const materials = {air: ['Air', 1], water: ['Water', 1.33], acrylic: ['Acrylic', 1.49], glass: ['Glass', 1.5], dense: ['Dense glass', 1.8]};
  const setups = {glass:[45,6,'air','glass'],water:[45,6,'air','water'],matched:[45,6,'water','water'],straight:[0,6,'air','glass']};
  // All supported setups have nCell >= nOutside and the same exterior medium on both sides.
  function solve(incident, thickness, nOutside, nCell) {
    const i = incident * radians;
    const r = Math.asin(Math.min(1, nOutside / nCell * Math.sin(i)));
    const e = Math.asin(Math.min(1, nCell / nOutside * Math.sin(r)));
    return {i,r,e,shift:thickness * Math.abs(Math.sin(i-r)) / Math.cos(r)};
  }
  function geometry(optics, thickness, width) {
    const {i,r,e} = optics, narrow = width < 500;
    const height = narrow ? 384 : 398;
    // Fit one constant scale for a given angle and material, even at maximum thickness.
    const maxCell = Math.min(width * .37, 144 / Math.max(.001, Math.tan(r)));
    const cellWidth = maxCell * thickness / 9;
    const reserve = (height-112-maxCell*Math.tan(r))/2;
    const left = Math.min(width * .245, 117, reserve/Math.max(.001,Math.sin(i)));
    const right = Math.min(width * .245, 117, reserve/Math.max(.001,Math.sin(e)));
    const rise = left*Math.sin(i) + cellWidth*Math.tan(r) + right*Math.sin(e);
    const a = [width/2 - cellWidth/2, (height+rise)/2-left*Math.sin(i)+4];
    const b = [a[0]+cellWidth,a[1]-cellWidth*Math.tan(r)];
    const start = [a[0]-left*Math.cos(i),a[1]+left*Math.sin(i)];
    const end = [b[0]+right*Math.cos(e),b[1]-right*Math.sin(e)];
    const v = [Math.cos(i),-Math.sin(i)];
    const guideLen = Math.min((width-18-a[0])/v[0], v[1] < -.0001 ? (42-a[1])/v[1] : Infinity);
    const guide = [a[0]+guideLen*v[0],a[1]+guideLen*v[1]];
    const projection = (b[0]-a[0])*v[0]+(b[1]-a[1])*v[1];
    const foot = [a[0]+projection*v[0],a[1]+projection*v[1]];
    return {width,height,a,b,start,end,guide,foot,cellWidth};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {solve,geometry,materials,setups};
  if (typeof document === 'undefined') return;
  globalThis.FPLRefractionModel = Object.freeze({solve,geometry,materials});

  const by = id => document.getElementById(id);
  const svg = by('ref-diagram'), angle = by('ref-angle'), thickness = by('ref-thickness');
  const outside = by('ref-outside'), cell = by('ref-material'), guides = by('ref-guides'), play = by('ref-play');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let chosen = 'glass', scene, pulse, position = 0, frameId = 0, started = null, running = false;
  const heading = x => (x/radians).toFixed(1)+'°';
  const num = x => Number(x).toFixed(1);
  const point = (o,r,t) => [o[0]+r*Math.cos(t),o[1]+r*Math.sin(t)];
  const coordinates = p => p.map(num).join(' ');
  const line = (a,b,attrs) => '<path d="M '+coordinates(a)+' L '+coordinates(b)+'" '+attrs+'/>';
  const label = (x,y,value,classes,anchor='middle') => '<text x="'+num(x)+'" y="'+num(y)+'" text-anchor="'+anchor+'" class="'+classes+'">'+value+'</text>';
  function arrow(a,b,colour) {
    const o = a.map((x,k) => x+.7*(b[k]-x)), t = Math.atan2(b[1]-a[1],b[0]-a[0]);
    return '<path d="M '+coordinates(point(o,8,t+2.45))+' L '+coordinates(o)+' L '+coordinates(point(o,8,t-2.45))+'" stroke="'+colour+'" stroke-width="2" fill="none"/>';
  }
  function arc(o, radius, t0, t1, colour) {
    if (Math.abs(t1-t0)<.0001) return '';
    return '<path d="M '+coordinates(point(o,radius,t0))+' A '+radius+' '+radius+' 0 0 '+Number(t1>t0)+' '+coordinates(point(o,radius,t1))+'" fill="none" stroke="'+colour+'" stroke-width="1.6"/>';
  }
  function showPulse() {
    if (!pulse || !scene) return;
    const {start,a,b,end} = scene;
    const points=[start,a,b,end], i = position < 1 ? 0 : position < 2 ? 1 : 2;
    const p = points[i].map((x,k)=>x+(points[i+1][k]-x)*(position-i));
    pulse.setAttribute('cx',num(p[0])); pulse.setAttribute('cy',num(p[1]));
    pulse.setAttribute('visibility',position > 0 && position < 3 ? 'visible' : 'hidden');
  }
  function stop(reset) {
    cancelAnimationFrame(frameId);
    running=false; started=null;
    if (reset) position=0;
    play.textContent=reduce.matches?'Step pulse':position>0 && position<3?'Resume pulse':'Play pulse';
    showPulse();
  }
  function update() {
    const i=Number(angle.value), t=Number(thickness.value);
    const [outsideName,no]=materials[outside.value], [cellName,nc]=materials[cell.value];
    const result=solve(i,t,no,nc);
    const theta = heading(result.i), inside = heading(result.r), exit = heading(result.e);
    const w = svg.getBoundingClientRect().width < 560 ? 420 : 720;
    const g = geometry(result,t,w);
    const {a,b,start,end,guide,foot,height,cellWidth} = g;
    const ink = '#ffe1a3', mint = '#a5f4de', dashed = '#7186a4';
    const samePath = result.shift<.00001;
    const hasGuide = guides.checked && !samePath;
    svg.setAttribute('viewBox','0 0 '+w+' '+height);
    const normal = p => line([p[0]-Math.min(w*.17,102),p[1]],[p[0]+Math.min(w*.17,102),p[1]],
      'stroke="'+dashed+'" stroke-width="1.4" stroke-dasharray="5 5"');
    svg.innerHTML = '<title id="ref-svg-title">A beam through a parallel-sided cell</title>'+
      '<desc id="ref-svg-desc">A beam in '+outsideName.toLowerCase()+' enters '+cellName.toLowerCase()+' at '+theta+
      ', travels through it at '+inside+' and leaves at '+exit+'. All angles are from the normals. Sideways shift '+num(result.shift)+' centimetres.</desc>'+
      '<defs><pattern id="ref-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#1e3048" stroke-width=".65"/></pattern>'+
      '<linearGradient id="ref-glass"><stop stop-color="#23475d"/><stop offset=".5" stop-color="#18354c"/><stop offset="1" stop-color="#23475d"/></linearGradient></defs>'+
      '<rect width="100%" height="100%" fill="url(#ref-grid)"/>'+
      '<rect x="'+num(a[0])+'" y="58" width="'+num(cellWidth)+'" height="'+(height-90)+'" rx="2" fill="url(#ref-glass)"/>'+
      line([a[0],58],[a[0],height-32],'stroke="#90bdd8" stroke-width="2"')+
      line([b[0],58],[b[0],height-32],'stroke="#90bdd8" stroke-width="2"')+
      label(a[0]/2,34,outsideName.toUpperCase(),'ref-label')+
      label(w/2,34,cellName.toUpperCase(),'ref-label')+
      label((w+b[0])/2,34,outsideName.toUpperCase(),'ref-label')+
      normal(a)+normal(b)+
      (hasGuide?line(a,guide,'stroke="#92a4bd" stroke-width="1.8" stroke-dasharray="8 6"')+
      line(b,foot,'stroke="#e1eeff" stroke-width="1.5" stroke-dasharray="3 2"'):'')+
      line(start,a,'class="ref-path" stroke="'+ink+'"')+
      line(a,b,'class="ref-path" stroke="'+mint+'"')+
      line(b,end,'class="ref-path" stroke="'+ink+'"')+
      arrow(start,a,ink)+(cellWidth>32?arrow(a,b,mint):'')+arrow(b,end,ink)+
      '<circle cx="'+num(a[0])+'" cy="'+num(a[1])+'" r="3.5" fill="'+ink+'"/>'+
      '<circle cx="'+num(b[0])+'" cy="'+num(b[1])+'" r="3.5" fill="'+ink+'"/>'+
      arc(a,41,Math.PI-result.i,Math.PI,ink)+arc(b,41,0,-result.e,ink)+
      (cellWidth>=68 && result.r>.15 ? arc(a,Math.min(30,cellWidth*.38),0,-result.r,mint) : '')+
      label(a[0]-57,a[1]+Math.max(20,57*Math.sin(result.i/2)+13),theta,'ref-angle-label ref-outer-label','end')+
      label(b[0]+58,b[1]-Math.max(9,61*Math.sin(result.e/2)+8),exit,'ref-angle-label ref-outer-label','start')+
      (cellWidth>=90 && result.r>.15 ? label(a[0]+42,a[1]+24,inside,'ref-angle-label ref-inner-label','start'):'')+
      label(w/2,height-9,hasGuide?'Dashed diagonal = path without the cell':'Dashed horizontal = normals','ref-note')+
      '<circle id="ref-pulse" r="5.5" stroke="#ffcf72" stroke-width="3" fill="#fffaf0" visibility="hidden"/>';
    pulse=by('ref-pulse');
    scene={...g,speeds:[no,nc,no]};
    for(const [id,value] of Object.entries({'ref-angle-val':theta,'ref-thickness-val':num(t)+' cm','ref-in':theta,'ref-inner':inside,'ref-exit':exit,
      'ref-shift':num(result.shift)+' cm',
      'ref-summary':samePath?'The angles match, and the beam stays on its original line.':'The angles match. The outgoing beam is parallel to the incoming beam, but shifted sideways.',
      'ref-eq1':no.toFixed(2)+' sin '+theta+' = '+nc.toFixed(2)+' sin(inside angle)  →  '+inside,
      'ref-eq2':nc.toFixed(2)+' sin '+inside+' ≈ '+no.toFixed(2)+' sin '+exit})) by(id).textContent=value;
    showPulse();
  }
  function animate(now) {
    if (!running) return;
    if (started===null) started=now;
    const dt=Math.min(50, now-started);
    started=now;
    const segment=Math.min(2,Math.floor(position));
    // A slow, illustrative pulse; segment duration scales with path length and index.
    const points = [scene.start,scene.a,scene.b,scene.end];
    const distance = Math.hypot(points[segment+1][0]-points[segment][0],points[segment+1][1]-points[segment][1]);
    position+=dt/Math.max(235,5.5*distance*scene.speeds[segment]);
    if(position>=3) { position=3;stop(false);return; }
    showPulse();
    frameId=requestAnimationFrame(animate);
  }
  play.addEventListener('click', () => {
    if (running) {stop(false);return;}
    if (reduce.matches) {
      position = position >= 2.6 ? .5 : position+.74;
      play.textContent = 'Step pulse';
      showPulse();
      return;
    }
    if(position>=3) position=0;
    running=true;play.textContent='Pause pulse';frameId=requestAnimationFrame(animate);
  });
  const presets = [...document.querySelectorAll('[data-setup]')];
  function mark() {for (const button of presets) button.setAttribute('aria-pressed',String(button.dataset.setup===chosen));}
  for (const button of presets) button.addEventListener('click', () => {
    chosen=button.dataset.setup;
    [angle.value,thickness.value,outside.value,cell.value]=setups[chosen];
    stop(true);mark();update();
  });
  for(const el of [angle,thickness,outside,cell]) el.addEventListener('input',()=>{chosen='';stop(true);mark();update();});
  guides.addEventListener('change',update);
  let previousWidth=0;
  new ResizeObserver(() => {
    const width=svg.getBoundingClientRect().width;
    if(width>0 && Math.abs(width-previousWidth)>1) {previousWidth=width;update();}
  }).observe(svg);
  if(reduce.matches) play.textContent='Step pulse';
  update();
})();
