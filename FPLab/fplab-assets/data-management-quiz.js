(()=> {
'use strict';
const $=s=>document.getElementById(s);
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function shuffle(a) {
 const result=a.slice(); for(let i=result.length-1;i>0;i--){const j=rand(0,i);[result[i],result[j]]=[result[j],result[i]];} return result;
}
const groups={centre:['mean','median','mode'],outliers:['iqr','fence','outlier'],charts:['fraction','chart','bar'],pairs:['slope','model','direction']};
const rules={
 mean:'Mean = sum of the observations ÷ number of observations.',
 median:'Sort the observations. With an odd count, use the middle value. With an even count, take the mean of the middle two.',
 mode:'The mode is the value with the greatest frequency. If frequencies tie for greatest, there can be multiple modes.',
 iqr:'Q₁ and Q₃ are the medians of the lower and upper halves. For an odd count, exclude the overall median from both halves. IQR = Q₃ − Q₁.',
 fence:'Lower fence = Q₁ − 1.5 × IQR. Upper fence = Q₃ + 1.5 × IQR.',
 outlier:'A value is an outlier only if it is strictly below the lower fence or strictly above the upper fence. A value exactly on a fence is not an outlier.',
 fraction:'Relative frequency (%) = category count ÷ total count × 100%.',
 chart:'Bar charts compare categories. Histograms group numerical measurements into intervals. Line graphs show change over time. Scatter plots show the relationship between paired measurements.',
 bar:'Read a category count at the top of its bar. The total count is the sum of the bar heights.',
 slope:'Average rate of change between two points = (y₂ − y₁) ÷ (x₂ − x₁), for x₂ ≠ x₁.',
 model:'A linear pattern has roughly constant first differences at equally spaced x values. A quadratic pattern has roughly constant second differences.',
 direction:'Positive association: y generally increases as x increases. Negative association: y generally decreases as x increases. Association alone does not prove causation.'
};
const median=a=>{const i=Math.floor(a.length/2);return a.length%2?a[i]:(a[i-1]+a[i])/2;};
const shown=n=>globalThis.FPLAnswerRounding.format(n,2);
const dataText=(name,data)=>name+': '+data.join(', ')+'.';
const result=(prompt,data,answer,work,options={})=>({prompt,data,answer,work,...options});
const locations=[['bike racks','library','gym'],['puzzles','drawing','reading'],['soccer','tennis','swimming']];
const formats=[
 ['A class counted its favourite school clubs. Which graph best compares the count for each club?','Bar chart','Each club is a separate category. A bar chart compares counts without suggesting numerical intervals.'],
 ['A class measured the height of 60 seedlings. Which graph groups the measurements into intervals?','Histogram','A histogram displays the distribution of numerical heights in intervals.'],
 ['A student measured outdoor temperature each hour. Which graph best shows how it changed over time?','Line graph','Time orders the observations. Connecting successive readings makes changes over time clear.'],
 ['A school tallied how students travelled to class. Which graph best compares bus, walking and cycling counts?','Bar chart','Each way of travelling is a category rather than a numerical interval.'],
 ['A librarian measured book thicknesses. Which graph shows the spread of thicknesses in 5 mm intervals?','Histogram','Organise measurements into numerical bins, then show the frequency of each interval.'],
 ['A team recorded the pool water level on seven successive days. Which graph best shows changes from one day to the next?','Line graph','The days form a time sequence; connecting successive points displays change.'],
 ['A science class measured stem length and leaf count on each plant. Which graph best shows their relationship?','Scatter plot','Each plant contributes one pair of measurements. A scatter plot preserves those pairs.'],
 ['A coach recorded practice time and quiz score for each participant. Which graph best shows the association?','Scatter plot','Each observation contains a pair. Plot one point for each pair to show their association.']
];
function build(type) {
 if(type==='mean'){
  const data=Array.from({length:rand(5,9)},()=>rand(9,52)),sum=data.reduce((a,b)=>a+b,0);
  return result('What is the mean travel time? Round to two decimal places.',dataText('Travel times (minutes)',data),sum/data.length,[data.join(' + ')+' = '+sum+' minutes in total.','Mean = '+sum+' ÷ '+data.length+' = '+shown(sum/data.length)+' minutes.'],{unit:'min',places:2});
 }
 if(type==='mode'){
  const m=rand(5,25),data=shuffle([m,m,m,m,m-1,m+1,m+2,m-2,m+4]);
  return result('Which score is the mode?',dataText('Scores',data),m,[m+' appears four times. Each other score appears once.','The most frequent score is '+m+'.']);
 }
 if(type==='median'){
  const values=Array.from({length:rand(5,10)},()=>rand(100,149)).sort((a,b)=>a-b),i=Math.floor(values.length/2);
  return result('What is the median height?',dataText('Heights (cm)',shuffle(values)),median(values),['Sort the heights: '+values.join(', ')+'.',values.length%2?'The middle height is '+values[i]+' cm.':'Average the middle heights: ('+values[i-1]+' + '+values[i]+') ÷ 2 = '+median(values)+' cm.'],{unit:'cm'});
 }
 if(['iqr','fence','outlier'].includes(type)){
  const start=rand(33,55),step=rand(1,4),high=rand(0,1)===1;
  const values=Array.from({length:8},(_,i)=>start+i*step);
  if(type==='outlier'){if(high)values[7]+=rand(5,8)*step;else values[0]-=rand(5,8)*step;}
  const lowhalf=values.slice(0,4),upperhalf=values.slice(4),q1=median(lowhalf),q3=median(upperhalf),iqr=q3-q1,lower=q1-1.5*iqr,upper=q3+1.5*iqr;
  const data=dataText('Measurements',shuffle(values));
  const steps=['Sort and split: lower half '+lowhalf.join(', ')+'; upper half '+upperhalf.join(', ')+'.','Q₁ = ('+lowhalf[1]+' + '+lowhalf[2]+') ÷ 2 = '+q1+'. Q₃ = ('+upperhalf[1]+' + '+upperhalf[2]+') ÷ 2 = '+q3+'.','IQR = '+q3+' − '+q1+' = '+iqr+'.'];
  if(type==='iqr')return result('What is the interquartile range?',data,iqr,steps);
  if(type==='fence'){
   steps.push(high?'Upper fence = '+q3+' + 1.5 × '+iqr+' = '+upper+'.':'Lower fence = '+q1+' − 1.5 × '+iqr+' = '+lower+'.');
   return result('Calculate the '+(high?'upper':'lower')+' outlier fence.',data,high?upper:lower,steps);
  }
  steps.push('The fences are '+lower+' and '+upper+'.',high?values[7]+' is above the upper fence.':'The minimum, '+values[0]+', is below the lower fence.');
  return result('Which value is an outlier?',data,high?values[7]:values[0],steps);
 }
 if(type==='chart'){
  const [question,answer,why]=formats[rand(0,formats.length-1)];
  return result(question,'',answer,[why],{choices:shuffle([...new Set(formats.map(x=>x[1]))])});
 }
 if(type==='fraction'||type==='bar'){
  const names=locations[rand(0,locations.length-1)],counts=names.map(()=>rand(4,16)),index=rand(0,2),total=counts.reduce((a,b)=>a+b,0),k=counts[index];
  const chart={kind:'bars',names,counts,caption:'Counts by category.'}, data=names.map((n,i)=>n+': '+counts[i]).join('; ')+'.';
  if(type==='bar')return result('How many observations were recorded altogether?','',total,['Read the three bar heights: '+counts.join(', ')+'.','Total = '+counts.join(' + ')+' = '+total+'.'],{chart,reportData:data});
  return result('What percent of the observations were for '+names[index]+'? Round to two decimal places.','',100*k/total,['Read '+k+' for '+names[index]+'. The total is '+counts.join(' + ')+' = '+total+'.','Relative frequency = '+k+' ÷ '+total+' × 100% = '+shown(100*k/total)+'%.'],{chart,unit:'%',reportData:data,places:2});
 }
 const start=rand(1,4),step=rand(1,3),m=rand(2,5)*(rand(0,1)?1:-1),quadratic=type==='model'&&rand(0,1)===1;
 const baseline=rand(24,35),points=Array.from({length:5},(_,i)=>[start+i*step,baseline+(quadratic?2*(i-2)**2:m*i)]);
 const paired=points.map(([x,y])=>'('+x+', '+y+')').join(', '),chart={kind:'scatter',points,caption:'Practice time in minutes (horizontal) and points scored (vertical).'};
 if(type==='model'){
  const differences=points.slice(1).map((p,i)=>p[1]-points[i][1]);
  const second=differences.slice(1).map((p,i)=>p-differences[i]);
  return result('Which model best describes these evenly spaced points?',dataText('Pairs (time, score)',[paired]),quadratic?'Quadratic':'Linear',['The first differences are '+differences.join(', ')+'.',quadratic?'The second differences are constant: '+second.join(', ')+'. Choose a quadratic model.':'The first differences are constant. Choose a linear model.'],{chart,choices:shuffle(['Linear','Quadratic','Neither'])});
 }
 if(type==='direction')return result('What association does the scatter plot show?',dataText('Pairs (time, score)',[paired]),m>0?'Positive':'Negative',[m>0?'The scores increase as practice time increases.':'The scores decrease as practice time increases.','This is a '+(m>0?'positive':'negative')+' association. It neither proves nor explains a causal effect.'],{chart,choices:shuffle(['Positive','Negative','No association'])});
 const i=rand(0,2),j=rand(i+1,4),[x1,y1]=points[i],[x2,y2]=points[j];
 return result('What is the average rate of change between ('+x1+', '+y1+') and ('+x2+', '+y2+')? Round to two decimal places.',dataText('Pairs (time, score)',[paired]),(y2-y1)/(x2-x1),['Change in score = '+y2+' − '+y1+' = '+(y2-y1)+' points. Change in practice time = '+x2+' − '+x1+' = '+(x2-x1)+' minutes.','Rate = '+(y2-y1)+' ÷ '+(x2-x1)+' = '+shown((y2-y1)/(x2-x1))+' points per minute.'],{chart,unit:'points/min',places:2});
}
function chartSVG(chart){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.id='dm-quiz-graphic';svg.setAttribute('viewBox','0 0 520 280');svg.setAttribute('role','img');svg.setAttribute('aria-label',chart.caption);
 const add=(tag,attrs,text)=>{const e=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text!=null)e.textContent=text;svg.append(e);};
 const line=(x1,y1,x2,y2,colour='#8ba6c9')=>add('line',{x1,y1,x2,y2,stroke:colour,'stroke-width':1.5});
 const label=(x,y,text,anchor='middle',size=19)=>add('text',{x,y,fill:'#e3f2ff','text-anchor':anchor,'font-size':size},text);
 const l=61,r=490,t=53,b=222;
 line(l,t,l,b);line(l,b,r,b);
 if(chart.kind==='bars'){
  const top=Math.ceil(Math.max(...chart.counts)/4)*4,Y=v=>b-v*(b-t)/top;
  label(l,30,'Count','start');
  for(let i=0;i<=4;i++){const n=top*i/4;line(l,Y(n),r,Y(n),'#38516c');label(l-8,Y(n)+5,n,'end',16);}
  chart.counts.forEach((n,i)=>{const x=l+(r-l)*(i+.5)/3;add('rect',{x:x-35,y:Y(n),width:70,height:b-Y(n),fill:'#8be9cf'});label(x,b+26,chart.names[i], 'middle',18);label(x,Y(n)-6,n,'middle',16);});
 }else{
  const maxX=Math.max(...chart.points.map(p=>p[0]))+1,maxY=Math.ceil(Math.max(...chart.points.map(p=>p[1]))/10)*10+5;
  const X=v=>l+v*(r-l)/maxX,Y=v=>b-v*(b-t)/maxY;
  label(l,31,'Score (points)','start');label(r,263,'Practice time (min)','end');
  for(let i=0;i<=maxX;i++){if(maxX>10&&i%2)continue;line(X(i),b,X(i),b+5);label(X(i),b+21,i,'middle',15);}
  for(let i=0;i<=maxY;i+=10){line(l,Y(i),r,Y(i),'#38516c');label(l-7,Y(i)+5,i,'end',16);}
  chart.points.forEach(([x,y])=>add('circle',{cx:X(x),cy:Y(y),r:6,fill:'#8be9cf',stroke:'#0b1a2c','stroke-width':1.5}));
 }
 return svg;
}
let current=null,bag=[],lastType='',lastQuestion='';
function next(focus=false){
 const topic=$('dm-quiz-topic').value,types=groups[topic]||Object.values(groups).flat();
 if(!bag.length){bag=shuffle(types);if(bag.length>1&&bag.at(-1)===lastType)[bag[0],bag[bag.length-1]]=[bag.at(-1),bag[0]];}
 const type=bag.pop();lastType=type;
 for(let i=0;i<10;i++){current=build(type);const signature=JSON.stringify(current);if(signature!==lastQuestion||i===9){lastQuestion=signature;break;}}
 const q=current;
 $('dm-quiz-question').textContent=q.prompt;$('dm-quiz-data').textContent=q.data;$('dm-quiz-data').hidden=!q.data;
 $('dm-quiz-figure').hidden=!q.chart;$('dm-quiz-chart').replaceChildren(...(q.chart?[chartSVG(q.chart)]:[]));
 $('dm-quiz-caption').textContent=q.chart?.caption||'';
 $('dm-quiz-number').value='';$('dm-quiz-number').parentElement.hidden=!!q.choices;
 $('dm-num-label').textContent='Your answer'+(q.unit?' ('+q.unit+')':'');
 $('dm-choice-wrap').hidden=!q.choices;$('dm-quiz-choice').replaceChildren(new Option('Choose an answer',''),...(q.choices||[]).map(x=>new Option(x,x)));
 $('dm-quiz-feedback').textContent='';delete $('dm-quiz-feedback').dataset.result;
 $('dm-quiz-work').open=false;
 const nodes=items=>items.map(x=>{const li=document.createElement('li');li.textContent=x;return li;});
 $('dm-quiz-steps').replaceChildren(...nodes(q.work));
 const keys={centre:['mean','median','mode'],outliers:['iqr','fence','outlier'],charts:['fraction','chart','bar'],pairs:['slope','model','direction']};
 const group=Object.keys(keys).find(k=>keys[k].includes(type));$('dm-quiz-rules').replaceChildren(...nodes(keys[group].map(k=>rules[k])));
 if(focus)$('dm-quiz-question').focus();
}
$('dm-quiz-toggle').addEventListener('click',()=>{
 const show=$('dm-quiz').hidden;
 $('dm-quiz').hidden=!show;$('dm-explore').hidden=show;
 $('dm-quiz-toggle').setAttribute('aria-pressed',show);
 $('dm-quiz-toggle').textContent=show?'Exit quiz mode':'Quiz mode';
 if(show&&!current)next();
});
$('dm-quiz-topic').addEventListener('change',()=>{bag=[];next(true);});
$('dm-quiz-new').addEventListener('click',()=>next(true));
$('dm-quiz-form').addEventListener('submit',e=>{
 e.preventDefault();if(!current||$('dm-quiz').hidden)return;
 const q=current,raw=(q.choices?$('dm-quiz-choice'):$('dm-quiz-number')).value.trim().replace(/−/g,'-');
 const value=q.choices?raw:/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw)?Number(raw):NaN;
 const status=$('dm-quiz-feedback');
 if(q.choices?!q.choices.includes(value):!Number.isFinite(value)){delete status.dataset.result;status.textContent=q.choices?'Choose an answer first.':'Enter a number without units.';return;}
 const correct=q.choices?value===q.answer:q.places===2?globalThis.FPLAnswerRounding.matches(value,q.answer,2):value===q.answer;
 status.dataset.result=correct?'correct':'incorrect';
 status.textContent=correct?'Correct.':'Not quite. Try again or open the worked solution.';
 globalThis.FPLTrackCheck?.('quiz',q,correct,{
  prompt:[q.prompt,q.data||q.reportData].filter(Boolean).join('\n'),formula:$('dm-quiz-rules').innerText,answer:raw,
  correctAnswer:q.choices?q.answer:(q.places===2?shown(q.answer):String(q.answer))+(q.unit?' '+q.unit:''),solution:q.work,figure:q.chart?['dm-quiz-graphic','chart',true]:undefined
 });
});
})();
