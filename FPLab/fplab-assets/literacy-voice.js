(() => {
 'use strict';
 // Fixed lesson clips rendered offline with Kokoro-82M (af_heart).
 const cues={"the letter ay.":[0,1.402],"the letter eff.":[1.402,1.63667],"the letter em.":[3.03867,1.42333],"the letter en.":[4.462,1.466],"the letter ess.":[5.928,1.466],"the letter jay.":[7.394,1.44467],"the letter pee.":[8.83867,1.44467],"the letter tee.":[10.28333,1.48733],"alligator":[11.77067,1.35933],"alphabet":[13.13,1.338],"animal":[14.468,1.23133],"ant":[15.69933,1.10333],"apple":[16.80267,1.23133],"astronaut":[18.034,1.38067],"ax":[19.41467,1.06067],"bag":[20.47533,1.082],"bat":[21.55733,1.018],"bed":[22.57533,0.78333],"bend":[23.35867,1.018],"bin":[24.37667,1.03933],"bug":[25.416,1.018],"bus":[26.434,1.06067],"cab":[27.49467,1.12467],"cap":[28.61933,1.03933],"cat":[29.65867,1.03933],"clamp":[30.698,1.082],"clap":[31.78,1.06067],"cob":[32.84067,0.826],"crab":[33.66667,1.10333],"cup":[34.77,1.018],"cut":[35.788,1.03933],"dad":[36.82733,1.082],"dip":[37.90933,0.97533],"dog":[38.88467,1.10333],"dot":[39.988,1.03933],"drum":[41.02733,1.10333],"fan":[42.13067,1.12467],"fin":[43.25533,1.03933],"fire":[44.29467,1.18867],"fish":[45.48333,1.12467],"flag":[46.608,1.146],"flower":[47.754,1.18867],"foot":[48.94267,1.018],"fork":[49.96067,1.146],"fox":[51.10667,1.146],"frog":[52.25267,1.12467],"ham":[53.37733,1.146],"hat":[54.52333,1.03933],"hen":[55.56267,1.12467],"hop":[56.68733,0.97533],"hot":[57.66267,1.082],"hug":[58.74467,1.06067],"jacket":[59.80533,1.25267],"jam":[61.058,1.146],"jeans":[62.204,1.29533],"jelly beans":[63.49933,1.48733],"jellyfish":[64.98667,1.35933],"jet":[66.346,1.082],"jigsaw":[67.428,1.25267],"juice":[68.68067,1.18867],"jump":[69.86933,1.018],"kit":[70.88733,1.018],"leg":[71.90533,1.10333],"lid":[73.00867,1.06067],"lip":[74.06933,1.03933],"log":[75.10867,1.12467],"mad":[76.23333,1.12467],"map":[77.358,0.99667],"mat":[78.35467,1.018],"melon":[79.37267,1.146],"milk":[80.51867,1.10333],"monkey":[81.622,1.18867],"moon":[82.81067,1.12467],"mop":[83.93533,1.018],"mouse":[84.95333,1.146],"mud":[86.09933,1.018],"mug":[87.11733,1.03933],"mushroom":[88.15667,1.31667],"nail":[89.47333,1.082],"nap":[90.55533,1.03933],"nest":[91.59467,1.03933],"net":[92.634,1.018],"nine":[93.652,1.12467],"noodles":[94.77667,1.25267],"nose":[96.02933,1.21],"notebook":[97.23933,1.25267],"nut":[98.492,1.03933],"pan":[99.53133,1.018],"panda":[100.54933,1.10333],"peach":[101.65267,1.12467],"pear":[102.77733,1.03933],"peg":[103.81667,1.03933],"pen":[104.856,1.03933],"penguin":[105.89533,1.16733],"pet":[107.06267,0.99667],"pig":[108.05933,1.082],"pin":[109.14133,1.06067],"pizza":[110.202,1.16733],"plant":[111.36933,1.146],"plug":[112.51533,1.082],"pop":[113.59733,0.99667],"pot":[114.594,1.018],"pup":[115.612,0.954],"rat":[116.566,1.03933],"red":[117.60533,0.99667],"rip":[118.602,0.99667],"rug":[119.59867,1.06067],"sad":[120.65933,1.10333],"sailboat":[121.76267,1.29533],"sandwich":[123.058,1.29533],"seal":[124.35333,1.146],"sip":[125.49933,0.99667],"sit":[126.496,1.018],"skip":[127.514,1.06067],"slip":[128.57467,1.12467],"soap":[129.69933,1.03933],"sock":[130.73867,1.06067],"soup":[131.79933,0.99667],"stamp":[132.796,1.146],"sun":[133.942,1.10333],"taco":[135.04533,1.23133],"tag":[136.27667,1.082],"tap":[137.35867,1.018],"tent":[138.37667,1.12467],"tiger":[139.50133,1.16733],"tomato":[140.66867,1.274],"tooth":[141.94267,1.082],"top":[143.02467,0.99667],"tub":[144.02133,1.06067],"turtle":[145.082,1.16733],"van":[146.24933,1.082],"wag":[147.33133,1.06067],"web":[148.392,1.082],"wet":[149.474,1.018],"wig":[150.492,1.03933],"yam":[151.53133,1.146]};
 const src=new URL('./literacy-voice.mp3?v=1',document.currentScript.src);
 const Context=globalThis.AudioContext || globalThis.webkitAudioContext;
 let context, audio, current, sequence=0;
 const key=text=>String(text??'').trim().toLowerCase();
 const has=text=>Object.hasOwn(cues,key(text));
 function stop(){
  sequence++;
  if(!current)return;
  try{current.stop()}catch{}
  current.disconnect();
  current=null;
 }
 async function play(text,rate=1){
  stop(); const ticket=sequence, cue=cues[key(text)];
  if(!Context||!has(text))throw Error('No literacy voice clip');
  context??=new Context();
  const ready=context.resume();
  audio??=fetch(src,{credentials:'same-origin'}).then(response=>{
   if(!response.ok)throw Error('Voice pack unavailable');
   return response.arrayBuffer();
  }).then(bytes=>context.decodeAudioData(bytes)).catch(error=>{audio=null;throw error});
  const [buffer]=await Promise.all([audio,ready]);
  if(ticket!==sequence)return;
  const source=context.createBufferSource();
  source.buffer=buffer;
  source.playbackRate.value=Number.isFinite(rate)?Math.max(.72,Math.min(1.05,rate)):1;
  source.connect(context.destination);
  current=source;
  source.onended=()=>{if(current===source){source.disconnect();current=null;}};
  source.start(0,cue[0],cue[1]);
 }
 globalThis.FPLLiteracyVoice=Object.freeze({available:!!Context,has,play,stop});
 addEventListener('pagehide',stop);
})();
