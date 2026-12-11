(() => {
  "use strict";
  const D=Math.PI/180, clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)), W=720,H=360;
  const $=id=>document.getElementById(id);
  const n=v=>Number(v.toFixed(2));
  const one=v=>Number(v.toFixed(1));
  const mark=(v,axis)=>Math.abs(v).toFixed(1)+"°"+(v===0?"":axis==="lat"?(v>0?" N":" S"):(v>0?" E":" W"));
  function coordinates(latitude,longitude){
    return {latitude:one(clamp(latitude,-90,90)),longitude:one(clamp(longitude,-180,180))};
  }
  function pointToCoordinates(x,y){
    return coordinates(90-y/2,x/2-180);
  }
  function connect({getCurrent,setLocation}){
    document.addEventListener("click",ev=>{
      const map=ev.target.closest("[data-location-map]");
      if(!map||!map.getScreenCTM())return;
      const point=new DOMPoint(ev.clientX,ev.clientY).matrixTransform(map.getScreenCTM().inverse());
      if(point.x<-.1||point.x>W+.1||point.y<-.1||point.y>H+.1)return;
      const {latitude,longitude}=pointToCoordinates(point.x,point.y);
      setLocation(latitude,longitude);
    });
    document.addEventListener("keydown",ev=>{
      if(!ev.target.matches("[data-location-map]")||ev.altKey||ev.ctrlKey||ev.metaKey)return;
      const moves={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[1,0],ArrowDown:[-1,0]};
      const move=moves[ev.key];
      if(!move)return;
      ev.preventDefault();
      const step=ev.shiftKey?10:1, current=getCurrent();
      let longitude=current.longitude+move[1]*step;
      if(longitude>180)longitude-=360;
      if(longitude<-180)longitude+=360;
      setLocation(current.latitude+move[0]*step,longitude);
    });
    const lonEntry=$("lon-entry");
    lonEntry.addEventListener("change",()=>{
      const next=lonEntry.valueAsNumber, current=getCurrent();
      if(!Number.isFinite(next)){lonEntry.value=current.longitude;return;}
      const bounded=coordinates(current.latitude,next).longitude;
      lonEntry.value=bounded;
      setLocation(current.latitude,bounded);
    });
  }
  // Orthographic camera perpendicular to the plane that contains the local noon
  // meridian and the Sun. Both panels orient the incoming sunlight along screen +x.
  function globeGeometry(latitude,longitude,decl){
    const axis=[-Math.sin(decl*D),-Math.cos(decl*D)];
    const equator=[-Math.cos(decl*D),Math.sin(decl*D)];
    function project(lon,lat){
      const p=lat*D,l=(lon-longitude)*D, north=Math.sin(p), along=Math.cos(p)*Math.cos(l);
      return [north*axis[0]+along*equator[0],north*axis[1]+along*equator[1],Math.cos(p)*Math.sin(l)];
    }
    return {axis,project,point:project(longitude,latitude)};
  }
  // Draw only front-facing sections. Interpolate at the limb so coastlines meet it cleanly.
  function visiblePath(points,project,position){
    let path="", previous=null, active=false;
    const add=(kind,p)=>{const q=position(p);path+=kind+n(q[0])+" "+n(q[1]);};
    for(const ll of points){
      const current=project(ll[0],ll[1]);
      if(previous&&(current[2]>=-1e-8)!==(previous[2]>=-1e-8)){
        const f=previous[2]/(previous[2]-current[2]);
        let limb=[previous[0]+f*(current[0]-previous[0]),previous[1]+f*(current[1]-previous[1])];
        const r=Math.hypot(...limb);
        if(r>0)limb=limb.map(x=>x/r);
        if(current[2]>=-1e-8){add("M",limb);active=true;}
        else if(active){add("L",limb);active=false;}
      }
      if(current[2]>=-1e-8){add(active?"L":"M",current);active=true;}else active=false;
      previous=current;
    }
    return path;
  }
  function grid(project,position,longitude){
    const seq=(start,count,step)=>Array.from({length:count},(_,i)=>start+i*step);
    const paths=[];
    for(const lat of [-60,-30,0,30,60]){
      paths.push(visiblePath(seq(longitude,37,5).map(lon=>[lon,lat]),project,position));
    }
    for(const lon of [longitude+30,longitude+60,longitude+90,longitude+120,longitude+150]){
      paths.push(visiblePath(seq(-90,37,5).map(lat=>[lon,lat]),project,position));
    }
    return paths.join("");
  }
  function makeGlobe(result,site,col,formatNumber){
    const cx=185,cy=126,R=67, shell=R+13+16*Math.sqrt(site.thickness/150);
    const geometry=globeGeometry(site.latitude,site.longitude,result.decl);
    const position=p=>[cx+p[0]*R,cy+p[1]*R];
    const [tx,ty]=position(geometry.point);
    const [nx,ny]=geometry.axis;
    const axisEnd=(scale)=>[n(cx+nx*scale),n(cy+ny*scale)];
    const axisLength=shell+14;
    const [northX,northY]=axisEnd(axisLength),[southX,southY]=axisEnd(-axisLength);
    const ringPath=(r)=>"M"+cx+" "+(cy-r)+"a"+r+" "+r+" 0 1 0 0 "+(2*r)+"a"+r+" "+r+" 0 1 0 0 "+(-2*r)+"z";
    const medium=grid(geometry.project,position,site.longitude);
    const coasts=(globalThis.FPLSunlightCoastlines||[]).map(poly=>visiblePath(poly,geometry.project,position)).join("");
    const stars=[[18,36,1],[73,38,.8],[144,30,1],[240,27,.8],[280,52,1.1],[294,184,.7],[51,207,1],[76,230,.8],[273,218,1.2],[36,33,.7],[12,184,.8],[267,18,.7]];
    const backdrop=stars.map(([x,y,r])=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#b8d2ec" opacity=".37"/>').join("");
    const rays=[-59,-30,0,30,59].map(d=>{
      const y=cy+d;
      if(Math.abs(y-ty)<7&&result.length!==null)return "";
      const end=n(cx-Math.sqrt(R*R-d*d));
      return '<path d="M40 '+y+'H'+end+'" stroke="#ffd082" stroke-width="1.45" opacity=".25"/><path d="M68 '+(y-3)+'l5 3-5 3" fill="none" stroke="#ffd082" stroke-width="1.25" opacity=".34"/>';
    }).join("");
    const sun='<circle cx="18" cy="'+cy+'" r="17" fill="#ffd37a" opacity=".18"/><circle cx="18" cy="'+cy+'" r="12" fill="#ffcf76"/><text x="18" y="'+(cy+31)+'" text-anchor="middle" fill="#ffe6b3" font-size="11" font-weight="750">Sun</text>';
    const glow='<path d="'+ringPath(shell)+'" fill="#5badf5" fill-opacity=".18" stroke="#91ceff" stroke-width="1.8"/>';
    const planet='<circle cx="'+cx+'" cy="'+cy+'" r="'+R+'" fill="#16446c" stroke="#95c0dd" stroke-width="1.4"/>'+
      '<path d="'+medium+'" fill="none" stroke="#8fd6ef" stroke-width=".65" stroke-opacity=".26"/>'+
      (coasts?'<path d="'+coasts+'" fill="none" stroke="#9fe5bb" stroke-width=".9" stroke-opacity=".57" stroke-linejoin="round"/>':'')+
      '<path d="M'+cx+' '+(cy-R)+'a'+R+' '+R+' 0 0 1 0 '+(2*R)+'z" fill="#031122" opacity=".54"/>';
    const axis='<path d="M'+northX+' '+northY+'L'+southX+' '+southY+'" stroke="#e6f1ff" stroke-width="1.5" stroke-dasharray="5 3" opacity=".8"/>'+
      '<circle cx="'+northX+'" cy="'+northY+'" r="2.4" fill="#f0f6ff"/>'+
      '<text x="'+n(northX+9)+'" y="'+n(northY+5)+'" class="svgText">N</text>';
    const textPaint='paint-order="stroke fill" stroke="#08172b" stroke-width="3.5" stroke-linejoin="round"';
    let highlight="", annotation="";
    if(result.length!==null){
      const dy=ty-cy,entry=n(cx-Math.sqrt(Math.max(0,shell*shell-dy*dy)));
      highlight='<path d="M40 '+n(ty)+'H'+entry+'" fill="none" stroke="'+col+'" stroke-width="2" stroke-dasharray="4 3"/>'+
        '<path data-air-ray d="M'+entry+' '+n(ty)+'H'+n(tx)+'" fill="none" stroke="#0b2039" stroke-width="7" stroke-linecap="round"/>'+
        '<path d="M'+entry+' '+n(ty)+'H'+n(tx)+'" fill="none" stroke="'+col+'" stroke-width="4" stroke-linecap="round"/>'+
        '<circle cx="'+entry+'" cy="'+n(ty)+'" r="3.5" fill="'+col+'"/>';
      const labelX=n(Math.max(67,(tx+entry)/2)),labelY=n(ty-9);
      annotation='<text data-ray-length x="'+labelX+'" y="'+labelY+'" text-anchor="middle" fill="'+col+'" font-size="13.5" font-weight="800" '+textPaint+'>'+formatNumber(result.length)+' km</text>';
    }else{
      const labelY=n(ty+(ty<126?26:-20)), leaderY=n(labelY-4);
      annotation='<path d="M'+n(tx+7)+' '+n(ty+(ty<126?4:-4))+'L240 '+leaderY+'H295" fill="none" stroke="#dbe9fa" stroke-width="1.15" stroke-opacity=".78"/>'+
        '<text data-night-label x="296" y="'+n(labelY+8)+'" text-anchor="end" fill="#f1f7ff" font-size="12.5" font-weight="750" '+textPaint+'><tspan x="296">No direct sunlight</tspan><tspan x="296" dy="14">at noon</tspan></text>';
    }
    const sight='<g data-globe-pin transform="translate('+n(tx)+' '+n(ty)+')"><circle r="7" fill="none" stroke="#08172b" stroke-width="4"/><path d="M-11 0h6m10 0h6M0 -11v6m0 10v6" fill="none" stroke="#08172b" stroke-width="4"/><circle r="7" fill="none" stroke="'+(result.length!==null?col:"#e4edf8")+'" stroke-width="1.7"/><path d="M-11 0h6m10 0h6M0 -11v6m0 10v6" fill="none" stroke="#f8fbff" stroke-width="1.4"/><circle r="2" fill="#f8fbff"/></g>';
    const shellLabel='<path d="M244 213L'+n(cx+shell*.53)+' '+n(cy+shell*.848)+'" fill="none" stroke="#9cc4eb" stroke-width="1"/><text x="247" y="220" fill="#d0e5fb" font-size="10.5" font-weight="650">Air shell</text>';
    const scaleNote='<text data-not-to-scale x="12" y="235" fill="#b9cfe5" font-size="11" font-weight="700">Not to scale</text>';
    return backdrop+sun+glow+planet+rays+axis+shellLabel+scaleNote+highlight+sight+annotation;
  }
  function draw({latitude,longitude,thickness,dates,formatDate,formatNumber}){
    const coords=mark(latitude,"lat")+" · "+mark(longitude,"lon");
    document.querySelector("figure[data-image='site-map'] [data-site-coords]").textContent=coords;
    $("world-map").querySelector("[data-map-pin]").setAttribute("transform","translate("+n(2*(longitude+180))+" "+n(2*(90-latitude))+")");
    $("world-map").setAttribute("aria-label","World map. Selected "+coords+". Click or tap a place. Arrow keys move the pin one degree; Shift moves ten.");
    if(document.activeElement!==$("lon-entry"))$("lon-entry").value=longitude;
    [["a","#ffd37a"],["b","#8be5cf"]].forEach(([id,col],i)=>{
      const result=dates[i], svg=$("globe-"+id), d=formatDate(result.day);
      const angle=formatNumber(result.elevation)+"°";
      const value=result.length===null?"No direct beam":formatNumber(result.length)+" km through air";
      $("globe-"+id+"-date").textContent=d;
      $("globe-"+id+"-reading").textContent="Noon angle "+angle+" · "+value;
      svg.innerHTML=makeGlobe(result,{latitude,longitude,thickness},col,formatNumber);
      svg.setAttribute("aria-label",d+". Tilted Earth, air shell and parallel sunlight at "+coords+". Noon angle "+angle+". "+value+".");
    });
  }
  globalThis.FPLSunlightLocation=Object.freeze({connect,draw,coordinates,pointToCoordinates,globeGeometry});
})();
