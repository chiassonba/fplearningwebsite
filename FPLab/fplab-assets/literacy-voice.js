(() => {
 'use strict';
 // Isolated phonemes are paused until replacement recordings are ready.
 // Keep the clips and sound-by-sound implementation so this can be restored.
 const practiceAudio = {
  // isolatedSounds: true,
 };
 const isolatedSounds=practiceAudio.isolatedSounds===true;
 // Fixed lesson clips rendered offline with Kokoro-82M (af_heart).
 const cues={"the letter ay.":[0,1.402],"the letter eff.":[1.402,1.63667],"the letter em.":[3.03867,1.42333],"the letter en.":[4.462,1.466],"the letter ess.":[5.928,1.466],"the letter jay.":[7.394,1.44467],"the letter pee.":[8.83867,1.44467],"the letter tee.":[10.28333,1.48733],"alligator":[11.77067,1.35933],"alphabet":[13.13,1.338],"animal":[14.468,1.23133],"ant":[15.69933,1.10333],"apple":[16.80267,1.23133],"astronaut":[18.034,1.38067],"ax":[19.41467,1.06067],"bag":[20.47533,1.082],"bat":[21.55733,1.018],"bed":[22.57533,0.78333],"bend":[23.35867,1.018],"bin":[24.37667,1.03933],"bug":[25.416,1.018],"bus":[26.434,1.06067],"cab":[27.49467,1.12467],"cap":[28.61933,1.03933],"cat":[29.65867,1.03933],"clamp":[30.698,1.082],"clap":[31.78,1.06067],"cob":[32.84067,0.826],"crab":[33.66667,1.10333],"cup":[34.77,1.018],"cut":[35.788,1.03933],"dad":[36.82733,1.082],"dip":[37.90933,0.97533],"dog":[38.88467,1.10333],"dot":[39.988,1.03933],"drum":[41.02733,1.10333],"fan":[42.13067,1.12467],"fin":[43.25533,1.03933],"fire":[44.29467,1.18867],"fish":[45.48333,1.12467],"flag":[46.608,1.146],"flower":[47.754,1.18867],"foot":[48.94267,1.018],"fork":[49.96067,1.146],"fox":[51.10667,1.146],"frog":[52.25267,1.12467],"ham":[53.37733,1.146],"hat":[54.52333,1.03933],"hen":[55.56267,1.12467],"hop":[56.68733,0.97533],"hot":[57.66267,1.082],"hug":[58.74467,1.06067],"jacket":[59.80533,1.25267],"jam":[61.058,1.146],"jeans":[62.204,1.29533],"jelly beans":[63.49933,1.48733],"jellyfish":[64.98667,1.35933],"jet":[66.346,1.082],"jigsaw":[67.428,1.25267],"juice":[68.68067,1.18867],"jump":[69.86933,1.018],"kit":[70.88733,1.018],"leg":[71.90533,1.10333],"lid":[73.00867,1.06067],"lip":[74.06933,1.03933],"log":[75.10867,1.12467],"mad":[76.23333,1.12467],"map":[77.358,0.99667],"mat":[78.35467,1.018],"melon":[79.37267,1.146],"milk":[80.51867,1.10333],"monkey":[81.622,1.18867],"moon":[82.81067,1.12467],"mop":[83.93533,1.018],"mouse":[84.95333,1.146],"mud":[86.09933,1.018],"mug":[87.11733,1.03933],"mushroom":[88.15667,1.31667],"nail":[89.47333,1.082],"nap":[90.55533,1.03933],"nest":[91.59467,1.03933],"net":[92.634,1.018],"nine":[93.652,1.12467],"noodles":[94.77667,1.25267],"nose":[96.02933,1.21],"notebook":[97.23933,1.25267],"nut":[98.492,1.03933],"pan":[99.53133,1.018],"panda":[100.54933,1.10333],"peach":[101.65267,1.12467],"pear":[102.77733,1.03933],"peg":[103.81667,1.03933],"pen":[104.856,1.03933],"penguin":[105.89533,1.16733],"pet":[107.06267,0.99667],"pig":[108.05933,1.082],"pin":[109.14133,1.06067],"pizza":[110.202,1.16733],"plant":[111.36933,1.146],"plug":[112.51533,1.082],"pop":[113.59733,0.99667],"pot":[114.594,1.018],"pup":[115.612,0.954],"rat":[116.566,1.03933],"red":[117.60533,0.99667],"rip":[118.602,0.99667],"rug":[119.59867,1.06067],"sad":[120.65933,1.10333],"sailboat":[121.76267,1.29533],"sandwich":[123.058,1.29533],"seal":[124.35333,1.146],"sip":[125.49933,0.99667],"sit":[126.496,1.018],"skip":[127.514,1.06067],"slip":[128.57467,1.12467],"soap":[129.69933,1.03933],"sock":[130.73867,1.06067],"soup":[131.79933,0.99667],"stamp":[132.796,1.146],"sun":[133.942,1.10333],"taco":[135.04533,1.23133],"tag":[136.27667,1.082],"tap":[137.35867,1.018],"tent":[138.37667,1.12467],"tiger":[139.50133,1.16733],"tomato":[140.66867,1.274],"tooth":[141.94267,1.082],"top":[143.02467,0.99667],"tub":[144.02133,1.06067],"turtle":[145.082,1.16733],"van":[146.24933,1.082],"wag":[147.33133,1.06067],"web":[148.392,1.082],"wet":[149.474,1.018],"wig":[150.492,1.03933],"yam":[151.53133,1.146]};
 const base=document.currentScript.src;
 const tracks={steady:{file:'literacy-voice.mp3?v=1',cues},slow:{file:'literacy-voice-slow.mp3?v=1',cues:{"the letter ay.":[0.0,1.719583],"the letter eff.":[1.719583,1.993083],"the letter em.":[3.712667,1.743917],"the letter en.":[5.456583,1.795542],"the letter ess.":[7.252125,1.795542],"the letter jay.":[9.047667,1.76825],"the letter pee.":[10.815917,1.76825],"the letter tee.":[12.584167,1.819875],"alligator":[14.404042,1.670958],"alphabet":[16.075,1.646625],"animal":[17.721625,1.522042],"ant":[19.243667,1.373125],"apple":[20.616792,1.522042],"astronaut":[22.138833,1.695292],"ax":[23.834125,1.3215],"bag":[25.155625,1.348833],"bat":[26.504458,1.272875],"bed":[27.777333,0.999375],"bend":[28.776708,1.272875],"bin":[30.049583,1.297208],"bug":[31.346792,1.272875],"bus":[32.619667,1.3215],"cab":[33.941167,1.397458],"cap":[35.338625,1.297208],"cat":[36.635833,1.297208],"clamp":[37.933042,1.348833],"clap":[39.281875,1.3215],"cob":[40.603375,1.051],"crab":[41.654375,1.373125],"cup":[43.0275,1.272875],"cut":[44.300375,1.297208],"dad":[45.597583,1.348833],"dip":[46.946417,1.22425],"dog":[48.170667,1.373125],"dot":[49.543792,1.297208],"drum":[50.841,1.373125],"fan":[52.214125,1.397458],"fin":[53.611583,1.297208],"fire":[54.908792,1.470417],"fish":[56.379208,1.397458],"flag":[57.776667,1.421792],"flower":[59.198458,1.470417],"foot":[60.668875,1.272875],"fork":[61.94175,1.421792],"fox":[63.363542,1.421792],"frog":[64.785333,1.397458],"ham":[66.182792,1.421792],"hat":[67.604583,1.297208],"hen":[68.901792,1.397458],"hop":[70.29925,1.22425],"hot":[71.5235,1.348833],"hug":[72.872333,1.3215],"jacket":[74.193833,1.546375],"jam":[75.740208,1.421792],"jeans":[77.162,1.595],"jelly beans":[78.757,1.819875],"jellyfish":[80.576875,1.670958],"jet":[82.247833,1.348833],"jigsaw":[83.596667,1.546375],"juice":[85.143042,1.470417],"jump":[86.613458,1.272875],"kit":[87.886333,1.272875],"leg":[89.159208,1.373125],"lid":[90.532333,1.3215],"lip":[91.853833,1.297208],"log":[93.151042,1.397458],"mad":[94.5485,1.397458],"map":[95.945958,1.248542],"mat":[97.1945,1.272875],"melon":[98.467375,1.421792],"milk":[99.889167,1.373125],"monkey":[101.262292,1.470417],"moon":[102.732708,1.397458],"mop":[104.130167,1.272875],"mouse":[105.403042,1.421792],"mud":[106.824833,1.272875],"mug":[108.097708,1.297208],"mushroom":[109.394917,1.619333],"nail":[111.01425,1.348833],"nap":[112.363083,1.297208],"nest":[113.660292,1.297208],"net":[114.9575,1.272875],"nine":[116.230375,1.397458],"noodles":[117.627833,1.546375],"nose":[119.174208,1.497708],"notebook":[120.671917,1.546375],"nut":[122.218292,1.297208],"pan":[123.5155,1.272875],"panda":[124.788375,1.373125],"peach":[126.1615,1.397458],"pear":[127.558958,1.297208],"peg":[128.856167,1.297208],"pen":[130.153375,1.297208],"penguin":[131.450583,1.446083],"pet":[132.896667,1.248542],"pig":[134.145208,1.348833],"pin":[135.494042,1.3215],"pizza":[136.815542,1.446083],"plant":[138.261625,1.421792],"plug":[139.683417,1.348833],"pop":[141.03225,1.248542],"pot":[142.280792,1.272875],"pup":[143.553667,1.199917],"rat":[144.753583,1.297208],"red":[146.050792,1.248542],"rip":[147.299333,1.248542],"rug":[148.547875,1.3215],"sad":[149.869375,1.373125],"sailboat":[151.2425,1.595],"sandwich":[152.8375,1.595],"seal":[154.4325,1.421792],"sip":[155.854292,1.248542],"sit":[157.102833,1.272875],"skip":[158.375708,1.3215],"slip":[159.697208,1.397458],"soap":[161.094667,1.297208],"sock":[162.391875,1.3215],"soup":[163.713375,1.248542],"stamp":[164.961917,1.421792],"sun":[166.383708,1.373125],"taco":[167.756833,1.522042],"tag":[169.278875,1.348833],"tap":[170.627708,1.272875],"tent":[171.900583,1.397458],"tiger":[173.298042,1.446083],"tomato":[174.744125,1.570667],"tooth":[176.314792,1.348833],"top":[177.663625,1.248542],"tub":[178.912167,1.3215],"turtle":[180.233667,1.446083],"van":[181.67975,1.348833],"wag":[183.028583,1.3215],"web":[184.350083,1.348833],"wet":[185.698917,1.272875],"wig":[186.971792,1.297208],"yam":[188.269,1.421792]}},slower:{file:'literacy-voice-slower.mp3?v=1',cues:{"the letter ay.":[0.0,2.054125],"the letter eff.":[2.054125,2.378375],"the letter em.":[4.4325,2.081417],"the letter en.":[6.513917,2.142],"the letter ess.":[8.655917,2.142],"the letter jay.":[10.797917,2.108708],"the letter pee.":[12.906625,2.108708],"the letter tee.":[15.015333,2.169333],"alligator":[17.184667,1.993542],"alphabet":[19.178208,1.96025],"animal":[21.138458,1.81175],"ant":[22.950208,1.636],"apple":[24.586208,1.81175],"astronaut":[26.397958,2.020833],"ax":[28.418792,1.575375],"bag":[29.994167,1.608667],"bat":[31.602833,1.520792],"bed":[33.123625,1.190542],"bend":[34.314167,1.520792],"bin":[35.834958,1.548083],"bug":[37.383042,1.520792],"bus":[38.903833,1.575375],"cab":[40.479208,1.663292],"cap":[42.1425,1.548083],"cat":[43.690583,1.548083],"clamp":[45.238667,1.608667],"clap":[46.847333,1.575375],"cob":[48.422708,1.251125],"crab":[49.673833,1.636],"cup":[51.309833,1.520792],"cut":[52.830625,1.548083],"dad":[54.378708,1.608667],"dip":[55.987375,1.460208],"dog":[57.447583,1.636],"dot":[59.083583,1.548083],"drum":[60.631667,1.636],"fan":[62.267667,1.663292],"fin":[63.930958,1.548083],"fire":[65.479042,1.757167],"fish":[67.236208,1.663292],"flag":[68.8995,1.696583],"flower":[70.596083,1.757167],"foot":[72.35325,1.520792],"fork":[73.874042,1.696583],"fox":[75.570625,1.696583],"frog":[77.267208,1.663292],"ham":[78.9305,1.696583],"hat":[80.627083,1.548083],"hen":[82.175167,1.663292],"hop":[83.838458,1.460208],"hot":[85.298667,1.608667],"hug":[86.907333,1.575375],"jacket":[88.482708,1.845042],"jam":[90.32775,1.696583],"jeans":[92.024333,1.905625],"jelly beans":[93.929958,2.169333],"jellyfish":[96.099292,1.993542],"jet":[98.092833,1.608667],"jigsaw":[99.7015,1.845042],"juice":[101.546542,1.757167],"jump":[103.303708,1.520792],"kit":[104.8245,1.520792],"leg":[106.345292,1.636],"lid":[107.981292,1.575375],"lip":[109.556667,1.548083],"log":[111.10475,1.663292],"mad":[112.768042,1.663292],"map":[114.431333,1.4875],"mat":[115.918833,1.520792],"melon":[117.439625,1.696583],"milk":[119.136208,1.636],"monkey":[120.772208,1.757167],"moon":[122.529375,1.663292],"mop":[124.192667,1.520792],"mouse":[125.713458,1.696583],"mud":[127.410042,1.520792],"mug":[128.930833,1.548083],"mushroom":[130.478917,1.932958],"nail":[132.411875,1.608667],"nap":[134.020542,1.548083],"nest":[135.568625,1.548083],"net":[137.116708,1.520792],"nine":[138.6375,1.663292],"noodles":[140.300792,1.845042],"nose":[142.145833,1.784458],"notebook":[143.930292,1.845042],"nut":[145.775333,1.548083],"pan":[147.323417,1.520792],"panda":[148.844208,1.636],"peach":[150.480208,1.663292],"pear":[152.1435,1.548083],"peg":[153.691583,1.548083],"pen":[155.239667,1.548083],"penguin":[156.78775,1.723875],"pet":[158.511625,1.4875],"pig":[159.999125,1.608667],"pin":[161.607792,1.575375],"pizza":[163.183167,1.723875],"plant":[164.907042,1.696583],"plug":[166.603625,1.608667],"pop":[168.212292,1.4875],"pot":[169.699792,1.520792],"pup":[171.220583,1.426917],"rat":[172.6475,1.548083],"red":[174.195583,1.4875],"rip":[175.683083,1.4875],"rug":[177.170583,1.575375],"sad":[178.745958,1.636],"sailboat":[180.381958,1.905625],"sandwich":[182.287583,1.905625],"seal":[184.193208,1.696583],"sip":[185.889792,1.4875],"sit":[187.377292,1.520792],"skip":[188.898083,1.575375],"slip":[190.473458,1.663292],"soap":[192.13675,1.548083],"sock":[193.684833,1.575375],"soup":[195.260208,1.4875],"stamp":[196.747708,1.696583],"sun":[198.444292,1.636],"taco":[200.080292,1.81175],"tag":[201.892042,1.608667],"tap":[203.500708,1.520792],"tent":[205.0215,1.663292],"tiger":[206.684792,1.723875],"tomato":[208.408667,1.872333],"tooth":[210.281,1.608667],"top":[211.889667,1.4875],"tub":[213.377167,1.575375],"turtle":[214.952542,1.723875],"van":[216.676417,1.608667],"wag":[218.285083,1.575375],"web":[219.860458,1.608667],"wet":[221.469125,1.520792],"wig":[222.989917,1.548083],"yam":[224.538,1.696583]}}};
 // The second sprite uses the same voice for the alphabet and “spells”.
 const spelling={"steady":{"file":"literacy-spelling-steady.mp3","cues":{"a":[0.0,0.607292],"b":[0.607292,0.605125],"c":[1.212417,0.622708],"d":[1.835125,0.611875],"e":[2.447,0.578167],"f":[3.025167,0.630792],"g":[3.655958,0.64175],"h":[4.297708,0.679542],"i":[4.97725,0.616292],"j":[5.593542,0.662208],"k":[6.25575,0.634208],"l":[6.889958,0.602875],"m":[7.492833,0.613375],"n":[8.106208,0.589375],"o":[8.695583,0.600417],"p":[9.296,0.604917],"q":[9.900917,0.64],"r":[10.540917,0.603417],"s":[11.144333,0.629083],"t":[11.773417,0.639167],"u":[12.412583,0.5975],"v":[13.010083,0.604375],"w":[13.614458,0.893958],"x":[14.508417,0.683292],"y":[15.191708,0.683292],"z":[15.875,0.650458],"spells":[16.525458,0.790875]}},"slow":{"file":"literacy-spelling-slow.mp3","cues":{"a":[0.0,0.739583],"b":[0.739583,0.737417],"c":[1.477,0.758],"d":[2.235,0.744167],"e":[2.979167,0.707458],"f":[3.686625,0.766083],"g":[4.452708,0.78],"h":[5.232708,0.823792],"i":[6.0565,0.751583],"j":[6.808083,0.803458],"k":[7.611542,0.772458],"l":[8.384,0.735167],"m":[9.119167,0.745667],"n":[9.864833,0.718667],"o":[10.5835,0.732708],"p":[11.316208,0.737208],"q":[12.053417,0.77825],"r":[12.831667,0.735708],"s":[13.567375,0.764375],"t":[14.33175,0.777417],"u":[15.109167,0.729792],"v":[15.838958,0.736667],"w":[16.575625,1.074042],"x":[17.649667,0.827542],"y":[18.477208,0.827542],"z":[19.30475,0.788708],"spells":[20.093458,0.953042]}},"slower":{"file":"literacy-spelling-slower.mp3","cues":{"a":[0.0,0.882958],"b":[0.882958,0.880792],"c":[1.76375,0.904333],"d":[2.668083,0.887542],"e":[3.555625,0.841875],"f":[4.3975,0.912417],"g":[5.309917,0.929375],"h":[6.239292,0.979083],"i":[7.218375,0.891958],"j":[8.110333,0.955792],"k":[9.066125,0.915833],"l":[9.981958,0.872583],"m":[10.854542,0.889042],"n":[11.743583,0.853083],"o":[12.596667,0.870125],"p":[13.466792,0.874625],"q":[14.341417,0.927625],"r":[15.269042,0.873125],"s":[16.142167,0.910708],"t":[17.052875,0.926792],"u":[17.979667,0.867208],"v":[18.846875,0.874083],"w":[19.720958,1.277125],"x":[20.998083,0.988833],"y":[21.986917,0.988833],"z":[22.97575,0.938083],"spells":[23.913833,1.138208]}}};
 const buffers=new Map();
 const Context=globalThis.AudioContext || globalThis.webkitAudioContext;
 const active=new Set(), timers=new Set();
 let clearHighlight=null;
 let context, sequence=0;
 const key=text=>String(text??'').trim().toLowerCase();
 const has=text=>Object.hasOwn(cues,key(text));
 const canSpell=text=>/^[a-z]+(?: [a-z]+)*$/.test(key(text))&&has(text);
 function stop(){
  sequence++;
  for(const timer of timers)clearTimeout(timer);
  timers.clear();
  clearHighlight?.();
  clearHighlight=null;
  for(const source of active){
   source.onended=null;
   try{source.stop()}catch{}
   source.disconnect();
  }
  active.clear();
 }
 function load(track){
  if(!buffers.has(track.file)){
   buffers.set(track.file,fetch(new URL(track.file,base),{credentials:'same-origin'}).then(response=>{
    if(!response.ok)throw Error('Voice pack unavailable');
    return response.arrayBuffer();
   }).then(bytes=>context.decodeAudioData(bytes)).catch(error=>{buffers.delete(track.file);throw error}));
  }
  return buffers.get(track.file);
 }
 function phonics(){return {file:'literacy-phonics.mp3?v=2',cues:globalThis.FPLPhonicsCues||{}};}
 // Isolated human /n/ excerpt: ipapronunciations, Freesound 640412 (CC0); trimmed and slowed without looping.
 // https://freesound.org/people/ipapronunciations/sounds/640412/
 const nasalTrack={file:'literacy-phoneme-n.mp3?v=1',cues:{'ph-n':[0,0.504250]}};
 function atTime(when,callback){
  const timer=setTimeout(()=>{timers.delete(timer);callback();},Math.max(0,(when-context.currentTime)*1000));
  timers.add(timer);
 }
 async function playParts(parts,rate=1,onPart){
  stop(); const ticket=sequence;
  if(!Context)throw Error('Audio is unavailable');
  const pace=rate<.79?'slower':rate<.95?'slow':'steady';
  const sounds=parts.map(([text,kind])=>{
   if(!isolatedSounds&&text.startsWith('ph-'))throw Error('Isolated letter sounds are paused');
   const track=kind==='phonics'?(text==='ph-n'?nasalTrack:phonics()):(kind?spelling:tracks)[pace];
   if(!Object.hasOwn(track.cues,text))throw Error('No literacy voice clip');
   return {track,cue:track.cues[text],gap:kind==='phonics'&&text.startsWith('ph-')?(pace==='slower'?.32:pace==='slow'?.22:.13):0};
  });
  context??=new Context();
  const ready=context.resume();
  let decoded;
  try{[decoded]=await Promise.all([Promise.all(sounds.map(({track})=>load(track))),ready]);}
  catch(error){if(ticket===sequence)throw error;return;}
  if(ticket!==sequence)return;
  let when=context.currentTime+.045;
  if(onPart)clearHighlight=()=>onPart(-1);
  sounds.forEach(({cue,gap},i)=>{
   const source=context.createBufferSource();
   source.buffer=decoded[i];
   source.connect(context.destination);
   active.add(source);
   source.onended=()=>{if(active.delete(source))source.disconnect();};
   source.start(when,cue[0],cue[1]);
   if(onPart)atTime(when,()=>onPart(i));
   when+=cue[1]+gap;
  });
  if(onPart)atTime(when,()=>{clearHighlight?.();clearHighlight=null;});
 }
 const play=(text,rate)=>playParts([[key(text),false]],rate);
 const playLetter=(letter,rate)=>playParts([[key(letter),true]],rate);
 async function spell(text,rate){
  if(!canSpell(text))throw Error('No spelling clip');
  const word=key(text);
  return playParts([...word.replaceAll(' ','')].map(letter=>[letter,true]).concat([['spells',true],[word,false]]),rate);
 }
 const hasCue=cue=>Object.hasOwn(phonics().cues,cue);
 const canSound=text=>isolatedSounds&&/^[a-z]{3}$/.test(key(text))&&has(text)&&[...key(text)].every(letter=>hasCue('ph-'+letter));
 const playGame=(cues,rate)=>playParts(cues.map(cue=>[cue,hasCue(cue)?'phonics':false]),rate);
 async function soundWord(text,rate,onPart){
  if(!canSound(text))throw Error('No phonics audio for this word');
  const word=key(text);
  return playParts([...word].map(letter=>['ph-'+letter,'phonics']).concat([[word,false]]),rate,onPart);
 }
 globalThis.FPLLiteracyVoice=Object.freeze({available:!!Context,isolatedSounds,has,play,playLetter,canSpell,spell,hasCue,canSound,soundWord,playGame,stop});
 addEventListener('pagehide',stop);
})();
