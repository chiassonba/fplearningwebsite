(() => {
'use strict';
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=items=>items[rand(0,items.length-1)];
function prime(n){if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;}
const line=(points,role='outline',closed=false)=>({points,role,closed});
const label=(x,y,text)=>({x,y,text:String(text)});
const rect=(x,y,w,h,role='outline')=>line([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],role,true);
const NS='http://www.w3.org/2000/svg';
function figure(alt, paths, labels, height=220){
 const width=540;
 const diagram={kind:'chart',paths,labels};
 return {diagram,renderFigure(){
  const svg=document.createElementNS(NS,'svg');
  function node(tag,attrs,value){
   const n=document.createElementNS(NS,tag);
   for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
   if(value!==undefined)n.textContent=value;
   svg.append(n);
  }
  svg.setAttribute('viewBox',`0 0 ${width} ${height}`);
  svg.setAttribute('role','img');svg.setAttribute('aria-label',alt);
  node('rect',{width,height,rx:9,fill:'#0d1b2e'});
  for(const p of paths){
   const colour=p.role==='accent'?'#8be9cf':p.role==='secondary'?'#fbd279':'#a2bbd2';
   node(p.closed?'polygon':'polyline',{points:p.points.map(a=>a.join(',')).join(' '),stroke:colour,
    'stroke-width':p.role==='outline'?'1.4':'2.5','stroke-linejoin':'round',fill:p.closed&&p.role==='accent'?'#194340':'none',
    ...(p.role==='secondary'&&!p.closed?{'stroke-dasharray':'7 4'}:{})});
  }
  for(const a of labels)node('text',{x:a.x,y:a.y,fill:'#f4f8ff','text-anchor':'middle','dominant-baseline':'middle','font-size':a.fontSize||18,'font-family':'system-ui, sans-serif'},a.text);
  return svg;
 }};
}
function answer(prompt, answer, explanation, formula, visual){
 return {prompt,answer,explanation,formula,tolerance:0,...visual};
}
function choices(prompt, options, correct, explanation, formula, visual){
 const list=options.slice();
 for(let i=list.length-1;i>0;i--){const j=rand(0,i);[list[i],list[j]]=[list[j],list[i]];}
 return {...answer(prompt,list.indexOf(correct),explanation,formula,visual),choices:list};
}
const egyptianRule='An Egyptian fraction is a sum of distinct unit fractions. A unit fraction has numerator 1.';
function fractionBar(n, segments, legend){
 const paths=[rect(30,77,480,45)], labels=[label(270,38,legend)], w=480/n;
 for(let i=0;i<n;i++)paths.push(rect(30+i*w,77,w,45,i<segments?'accent':'outline'));
 labels.push(label(270,155,`1 whole, split into ${n} equal pieces.`));
 return figure(legend,paths,labels,185);
}
function egyptianStep(){
 const n=rand(5,18), k=n%2?n:n+1, b=k*(k+1)/2;
 return answer(`Split 2/${k} into distinct unit fractions. After taking out 1/${(k+1)/2}, the remainder is 1/d. Enter d.`,b,
 `Use common denominator ${b}. The original fraction is ${k+1}/${b}; the fraction you took out is ${k}/${b}. Their difference is 1/${b}.`,egyptianRule);
}
function egyptianCompare(){
 const a=rand(3,11),b=a+1,c=b*(b+1),target=2*a+1,den=a*b;
 const first=`1/${a} + 1/${b}`,second=`1/${a} + 1/${b+1} + 1/${c}`;
 return choices(`Two students propose these decompositions of ${target}/${den}: A: ${first}. B: ${second}. Which are valid?`,
 ['Both A and B','A only','B only','Neither'], 'Both A and B',
 `A gives (${b} + ${a})/${den}. In B, 1/${b+1} + 1/${c} = (${b} + 1)/${c} = 1/${b}. Both use distinct denominators.`,egyptianRule);
}
function egyptianVisual(){
 const n=pick([6,8,10,12,14,16,18]),target=n/2+1;
 return answer(`The shaded strip represents ${target}/${n}. Subtract 1/2. The remaining shaded amount is 1/d. What is d?`,n,
 `One half is ${n/2}/${n}. Exactly one shaded piece remains, so d = ${n}.`,egyptianRule,fractionBar(n,target,'Shaded amount before subtracting 1/2'));
}

const primes=Array.from({length:700},(_,i)=>i+2).filter(prime);
const twinStarts=primes.filter(n=>prime(n+2));
const gapRule='A twin-prime pair consists of two primes exactly 2 apart. A prime gap uses consecutive primes.';
function numberLine(a,b,marks){
 const x=v=>46+(v-a)*448/(b-a), y=104, paths=[line([[46,y],[494,y]])],labels=[];
 for(let i=a;i<=b;i++){
  if(b-a>13&&i!==a&&i!==b&&!marks.includes(i))continue;
  paths.push(line([[x(i),y-7],[x(i),y+7]],marks.includes(i)?'accent':'outline'));
  labels.push(label(x(i),y+25,i));
 }
 labels.push(label(270,50,'Compare the marked positions'));
 return figure(`Number line from ${a} to ${b}; marked: ${marks.join(', ')}.`,paths,labels,160);
}
function twinReject(){
 const a=pick(twinStarts.filter(n=>n>5)), b=a+4;
 return choices(`A student says ${a+2} and ${b} are twin primes because they are 2 apart. What is wrong?`,
 [`${b} is divisible by 3`,`${a+2} is even`,'There is no number between them','Twin primes must differ by 4'],
 `${b} is divisible by 3`,`${b} = 3 × ${b/3}, so it is not prime. A gap of 2 is not enough.`,gapRule,numberLine(a-1,b+1,[a+2,b]));
}
function twinBoundary(){
 const a=pick(twinStarts.filter(n=>n>30)),lo=a-2,hi=a+rand(1,4);
 const pairs=twinStarts.filter(n=>n>=lo&&n+2<=hi);
 return answer(`Count the twin-prime pairs entirely inside the interval from ${lo} to ${hi}, including its ends.`,pairs.length,
 pairs.length?`Both ${a} and ${a+2} are inside and prime. No other complete twin pair fits inside the marked interval.`:
 `${a} and ${a+2} form a twin pair, but ${a+2} is outside the interval. No pair fits entirely inside.`,
 gapRule,numberLine(lo,hi,[lo,hi]));
}
function consecutiveGap(){
 const index=pick(primes.map((_,i)=>i).filter(i=>i>4&&i+1<primes.length&&primes[i+1]-primes[i]>2));
 const a=primes[index],b=primes[index+1];
 return choices(`${a} and ${b} are consecutive primes. Why are they not twin primes?`,
 [`Their gap is ${b-a}, not 2`,'The larger number is composite','All consecutive primes are twins','There is another prime between them'],
 `Their gap is ${b-a}, not 2`,`${b} − ${a} = ${b-a}. Consecutive tells you there is no prime between them; it does not tell you the gap.`,gapRule,numberLine(a,b,[a,b]));
}
const collatzRule='Even n → n/2. Odd n → 3n + 1. Count one step per arrow and stop at the first 1.';
function orbit(n){const a=[n];while(a.at(-1)!==1&&a.length<500){n=n%2?3*n+1:n/2;a.push(n);}return a;}
function traceGraph(a,b){
 const xmax=Math.max(a.length,b.length)-1, ymax=Math.ceil(Math.max(...a,...b)/10)*10, x=i=>58+i*439/xmax,y=n=>192-n*140/ymax;
 const paths=[line([[58,46],[58,192],[504,192]])], labels=[label(270,235,'Step number'),label(23,28,'Value'),label(58,211,0)];
 for(let j=1;j<=4;j++){const step=Math.round(xmax*j/4);paths.push(line([[x(step),192],[x(step),198]]));labels.push(label(x(step),211,step));}
 for(let j=1;j<=4;j++){const n=ymax*j/4;paths.push(line([[52,y(n)],[58,y(n)]]));labels.push(label(29,y(n),n));}
 paths.push(line(a.map((v,i)=>[x(i),y(v)]),'accent'),line(b.map((v,i)=>[x(i),y(v)]),'secondary'));
 labels.push(label(170,20,`A: starts at ${a[0]} (solid)`),label(392,20,`B: starts at ${b[0]} (dashed)`));
 return figure('Two Collatz trajectories plotted on the same step and value axes.',paths,labels,250);
}
const compactOrbits=Array.from({length:24},(_,i)=>orbit(i+3)).filter(a=>a.length<=28);
const peak=a=>Math.max(...a);
const contrastingOrbits=compactOrbits.flatMap(a=>compactOrbits.filter(b=>(a.length-b.length)*(peak(a)-peak(b))<0).map(b=>[a,b]));
function collatzCompare(){
 const [a,b]=pick(contrastingOrbits);
 const tall=Math.max(...a)>Math.max(...b)?'A':'B', long=a.length>b.length?'A':'B',correct=`${tall} peaks higher; ${long} takes longer`;
 return choices('Use the two trajectories. Which one reaches the higher value, and which one needs more steps to reach 1?',
 ['A peaks higher; A takes longer','A peaks higher; B takes longer','B peaks higher; A takes longer','B peaks higher; B takes longer'],correct,
 `A peaks at ${Math.max(...a)} in ${a.length-1} steps to 1; B peaks at ${Math.max(...b)} in ${b.length-1} steps to 1. Height and horizontal length measure different things.`,
 collatzRule,traceGraph(a,b));
}
function collatzParity(){
 const n=rand(3,39),v=n%2?3*n+1:n/2,word=v%2?'odd':'even';
 return choices(`Start at ${n}. Will the next term be odd or even?`,['Odd','Even'],word==='odd'?'Odd':'Even',
 `Apply the ${n%2?'odd':'even'} rule to get ${v}. The result is ${word}.`,collatzRule);
}

function goldbachPairs(n){return primes.filter(p=>p<=n/2&&prime(n-p)).map(p=>[p,n-p]);}
const goldbachRule='To count unordered pairs, use the smaller prime first. The same prime can be used twice.';
function goldbachCount(){
 const n=2*rand(8,44), pairs=goldbachPairs(n);
 const values=primes.filter(p=>p<=n-2);
 const paths=[],labels=[label(270,28,`Prime candidates up to ${n-2}`)];
 values.forEach((v,i)=>{const x=48+i%9*55,y=70+Math.floor(i/9)*40; paths.push(rect(x-21,y-16,42,32)); labels.push(label(x,y,v));});
 labels.push(label(270,78+Math.ceil(values.length/9)*40,'Try primes no greater than half.'));
 return answer(`How many unordered pairs of primes add to ${n}? A pair and its reverse count only once.`,pairs.length,
 `The pairs are ${pairs.map(x=>x.join(' + ')).join(', ')}. Once the first prime goes beyond half, you only reverse pairs.`,
 goldbachRule,figure('Prime candidates for a Goldbach decomposition.',paths,labels,100+Math.ceil(values.length/9)*40));
}
function goldbachEvidence(){
 const n=2*rand(30,1500);
 return choices(`Suppose every even number from 4 to ${n} was checked and had a prime pair. What does that show?`,
 ['The checked cases work, but this does not prove the conjecture','Every even number has been proved to work','Every checked number has exactly one pair','Only even numbers up to '+n+' can have pairs'],
 'The checked cases work, but this does not prove the conjecture',
 `The check contains finitely many even numbers. It gives no proof for even numbers larger than ${n}.`);
}

function divisors(n){const out=[];for(let d=1;d<=n/2;d++)if(n%d===0)out.push(d);return out;}
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const divisorRule='Proper divisors include 1 for n > 1, but exclude n itself. Compare their sum with n.';
function factorBoard(n, showFull){
 const candidates=Array.from({length:Math.floor(Math.sqrt(n))},(_,i)=>i+1).filter(d=>n%d===0),paths=[],labels=[label(270,30,`Factor pairs of ${n}`)];
 candidates.forEach((d,i)=>{
  const y=63+i*32;paths.push(rect(92,y-13,356,26,d===1?'secondary':'outline'));
  labels.push(label(270,y,`${d} × ${n/d}${d*d===n?'   (same factor twice)':''}`));
 });
 if(showFull)labels.push(label(270,72+candidates.length*32,`Omit ${n}; count each other factor once.`));
 return figure(`Factor pairs of ${n}: ${candidates.map(d=>d+' times '+n/d).join(', ')}.`,paths,labels,95+candidates.length*32);
}
function divisorSort(){
 const n=pick([6,8,10,12,16,18,20,24,28,30,35,36,40,42,45,48,56,60,496]),d=divisors(n),s=sum(d);
 return choices(`Read the factor pairs and classify ${n}.`,['Deficient','Perfect','Abundant'],s<n?'Deficient':s===n?'Perfect':'Abundant',
 `Use ${d.join(', ')}. Their sum is ${s}, which is ${s<n?'less than':s===n?'equal to':'greater than'} ${n}.`,divisorRule,factorBoard(n,true));
}
const friendly=[[220,284],[1184,1210],[2620,2924],[5020,5564],[6232,6368]];
function amicable(){
 const [a,b]=pick(friendly), near=rand(0,1)?b:b+rand(1,7), s1=sum(divisors(a)),s2=sum(divisors(near));
 const ok=s1===near&&s2===a;
 return choices(`Are ${a} and ${near} an amicable pair? Sum the proper divisors in both directions.`,['Yes, each proper-divisor sum equals the other number','No, the sums do not return the two numbers'],
 ok?'Yes, each proper-divisor sum equals the other number':'No, the sums do not return the two numbers',
 `For ${a}: ${divisors(a).join(' + ')} = ${s1}. For ${near}: ${divisors(near).join(' + ')} = ${s2}. ${ok?'Both directions work.':'At least one direction fails.'}`,
 'Two distinct numbers are amicable when each is the sum of the other’s proper divisors.',factorBoard(a,true));
}

const spiralRule='From the centre, move right, up, left and down. Run lengths are 1, 1, 2, 2, 3, 3, …';
function spiral(r,start){const cells=[{x:0,y:0,n:start}], dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 let x=0,y=0,n=start,k=0;
 while(cells.length<(2*r+1)**2){
  const [dx,dy]=dirs[k%4], len=1+Math.floor(k++/2);
  for(let i=0;i<len&&cells.length<(2*r+1)**2;i++){x+=dx;y+=dy;cells.push({x,y,n:++n});}
 }
 return cells;
}
function spiralGrid(cells,r,hide,predicate){
 const size=36,offset=270, base=35+r*size, paths=[],labels=[];
 for(const cell of cells){
  const x=offset+cell.x*size,y=base-cell.y*size,marked=predicate(cell);
  paths.push(rect(x-size/2,y-size/2,size,size,marked?'accent':'outline'));
  labels.push(label(x,y,hide(cell)?'?':cell.n));
 }
 labels.push(label(270,base+r*size+41,'Right is +x. Up is +y.'));
 return figure('The Ulam grid starts at its centre. Use the cell numbers and highlighted positions.',paths,labels,base+r*size+66);
}
function spiralCoordinate(){
 const r=rand(1,3),start=rand(1,40),cells=spiral(r,start);
 const target=pick(cells.filter(p=>p.x||p.y)), targetText=`(${target.x}, ${target.y})`;
 return answer(`The spiral starts at ${start}. The marked square is at ${targetText}. Which number belongs there?`,target.n,
 `Follow the spiral from ${start}. The square is ${target.n-start} steps from the centre, so its number is ${target.n}.`,
 spiralRule,spiralGrid(cells,r,c=>c===target,c=>c===target));
}
function spiralDiagonal(){
 const r=rand(2,3), start=rand(1,55),cells=spiral(r,start), slope=pick([-1,1]), predicate=c=>c.x===c.y*slope;
 const hits=cells.filter(c=>predicate(c)&&prime(c.n));
 return answer(`How many prime numbers appear on the highlighted diagonal, including the centre if it is prime?`,hits.length,
 hits.length?`The primes are ${hits.map(c=>c.n).sort((a,b)=>a-b).join(', ')}. Those are the only highlighted numbers with exactly two positive divisors.`:'Every highlighted number is composite or 1, so the count is zero.',
 'A prime has exactly two positive divisors: 1 and itself.',spiralGrid(cells,r,()=>false,predicate));
}
function spiralEvidence(){
 const r=rand(2,3),start=pick([1,2,11,17,41]),cells=spiral(r,start);
 return choices(`A student inspects the ${2*r+1} × ${2*r+1} spiral starting at ${start}. What could a string of primes on a diagonal establish?`,
 ['Which tested cells contain primes','That the diagonal has infinitely many primes','That every larger grid has the same prime percentage'],
 'Which tested cells contain primes','A finite grid gives evidence about its own entries. Infinitely many cells would require proof.',spiralRule,spiralGrid(cells,r,()=>false,c=>c.x===c.y));
}
const bank=globalThis.FPLQuizBank;
const keep=(key,...generators)=>bank[key]=[...bank[key],...generators];
keep('egyptian-fractions',egyptianStep,egyptianCompare,egyptianVisual);
keep('twin-prime-gaps',twinReject,twinBoundary,consecutiveGap);
keep('collatz',collatzParity,collatzCompare);
keep('goldbach-conjecture',goldbachCount,goldbachEvidence);
bank['divisor-sums']=[bank['divisor-sums'][0],divisorSort,amicable];
keep('ulam-spiral',spiralCoordinate,spiralDiagonal,spiralEvidence);
})();
