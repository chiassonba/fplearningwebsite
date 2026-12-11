(() => {
  'use strict';
  const int = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = list => list[int(0, list.length - 1)];
  const shown = n => String(n).replace(/^-/, '−');
  const tail = n => n < 0 ? ' − ' + -n : n > 0 ? ' + ' + n : '';
  const coeff = n => n === 1 ? '' : n === -1 ? '−' : shown(n);
  const xshift = h => 'x' + tail(-h);
  const line = (m, b) => 'y = ' + coeff(m) + 'x' + tail(b);
  const quadratic = (a, b, c) => 'y = ' + coeff(a) + 'x²' + (b ? (b < 0 ? ' − ' : ' + ') + coeff(Math.abs(b)) + 'x' : '') + tail(c);
  const numeric = (prompt, answer, explanation, formula, graph) => ({prompt, answer, explanation, formula, graph, tolerance: 0});
  function choice(prompt, selected, alternatives, explanation, formula, graph) {
    const choices = [selected, ...new Set(alternatives.filter(x => x !== selected))];
    for (let i = choices.length - 1; i > 0; i--) {
      const j = int(0, i);
      [choices[i], choices[j]] = [choices[j], choices[i]];
    }
    return {prompt, answer: choices.indexOf(selected), choices, explanation, formula, graph};
  }
  function rational(p, q) {
    if (!p) return '0';
    for (let a = Math.min(Math.abs(p), q); a > 1; a--) {
      if (p % a === 0 && q % a === 0) { p /= a; q /= a; break; }
    }
    return q === 1 ? shown(p) : shown(p) + '/' + q;
  }
  const exp = (a, b, k = 0) => 'y = ' + (a === 1 ? b + '^x' : a + '(' + b + '^x)') + tail(k);
  const abs = (a, h, k) => 'y = ' + coeff(a) + '|' + xshift(h) + '|' + tail(k);
  const systemsRule = 'A solution satisfies both equations. Substitution sets equal expressions for y equal; elimination adds or subtracts equivalent equations.';
  const disc = 'The discriminant Δ = b² − 4ac is positive for two distinct real roots, zero for one, and negative for none.';
  const vertex = 'For y = ax² + bx + c, the vertex is at x = −b/(2a).';
  const expRule = 'A geometric model multiplies by the same factor each step. A linear model adds the same amount each step.';
  const absRule = '|x − h| is the distance between x and h.';
  const eqRule = 'Multiplying or dividing the numerator and denominator by the same nonzero number leaves the fraction unchanged.';
  const bank = globalThis.FPLQuizBank ||= {};

  bank['linear-systems'] = [
    () => {
      const m = int(2, 4), rise = pick([2, 3, 4]), n = m - rise || -1, d = m - n;
      const b = int(-3, 4), offset = pick([-1, 1]) * (d * int(0, 2) + int(1, d - 1)), c = b + offset;
      const p = line(m, b), q = line(n, c);
      const xp = rational(offset, d), yp = rational(m * offset + b * d, d);
      const pair = '(' + xp + ', ' + yp + ')';
      return choice('Use the crossing of the two plotted lines to estimate, then choose the exact point that satisfies ' + p + ' and ' + q + '.', pair,
        ['(' + yp + ', ' + xp + ')', '(' + rational(-offset, d) + ', ' + yp + ')', '(' + xp + ', ' + rational(m * offset + (b + 1) * d, d) + ')'],
        'Substitution: Equate the two expressions for y to get ' + coeff(d) + 'x = ' + shown(offset) + '. Then x = ' + xp + ' and substituting into Line 1 gives y = ' + yp + '.\nElimination: Write Line 1 as y − ' + m + 'x = ' + shown(b) + ' and Line 2 as y ' + (n < 0 ? '+ ' + -n : '− ' + n) + 'x = ' + shown(c) + '. Subtract Line 1 from Line 2 to get the same equation. The ordered pair is ' + pair + '.',
        systemsRule, [p, q]);
    },
    () => {
      const m = int(1, 5), b = int(-6, 6), c = b + pick([-1, 1]) * int(1, 6);
      const same = pick([true, false]), p = line(m, b);
      const k = int(2, 4), other = same ? shown(-k*m) + 'x + ' + k + 'y = ' + shown(k*b) : line(m, c);
      return choice('How many points are on both lines, ' + p + ' and ' + other + '? Compare whether their graphs meet, overlap, or stay apart.',
        same ? 'Infinitely many' : 'None', ['None', 'One', 'Infinitely many'],
        same ? 'Divide the second equation by ' + k + ' and isolate y: it is identical to the first. Substitution gives an identity. In standard form, subtracting ' + k + ' times the first equation from the second gives 0 = 0.'
          : 'The slopes match, but the intercepts differ. Substitution would set the distinct intercepts equal. Subtracting the standard-form equations also cancels both variables but leaves a nonzero constant.',
        systemsRule, [p, other]);
    },
    () => {
      const x = int(-6, 6), m = int(2, 5), b = int(-4, 4), p = 'x = ' + shown(x), q = line(m, b);
      return numeric('The vertical line ' + p + ' meets ' + q + '. What is the y-coordinate of their crossing?', m*x+b,
        'The vertical line fixes x at ' + shown(x) + '. Substitute that value into the other equation, or subtract ' + m + ' times the equation for x from the equation ' + q + '. Both methods give y = ' + shown(m*x+b) + '.', systemsRule, [p,q]);
    },
    ...bank['linear-systems'].slice(0, 1)
  ];

  bank.quadratics = [
    ...bank.quadratics,
    () => {
      const h = int(-5, 5), k = int(1, 7), a = int(1, 3);
      const q = quadratic(a, -2*a*h, a*h*h+k);
      return choice('The graph is ' + q + '. How many times does it cross or touch the x-axis?', 'None',
        ['One', 'Two'], 'Completing the square gives ' + coeff(a) + '(' + xshift(h) + ')² + ' + k + '. Its least value is ' + k + ', above the x-axis. The discriminant is ' + shown(-4*a*k) + ', confirming no real roots.', disc, [q]);
    },
    () => {
      const r = pick([-1, 1]) * int(2, 5), s = r < 0 ? int(1, 4) : int(-4, -1);
      const q = quadratic(1, -r-s, r*s);
      return numeric('The plotted parabola ' + q + ' crosses the x-axis at x = ' + shown(r) + ' and one other x-value. Find the other x-intercept’s x-coordinate.', s,
        'The x-intercepts satisfy y = 0. The factors are (' + xshift(r) + ') and (' + xshift(s) + '), so the other zero is x = ' + shown(s) + '.', 'At an x-intercept, y = 0.', [q]);
    },
    () => {
      const h = pick([-1, 1]) * int(1, 4), a = pick([-1, 1]) * int(1, 3), c = int(2, 8), q = quadratic(a, -2*a*h, c);
      const v = c-a*h*h;
      const A = x => a*x*x - 2*a*h*x + c, B = x => a*x*x + c;
      const xmin = Math.min(h,0)-2, xmax = Math.max(h,0)+2, span = Math.ceil((xmax-xmin)/6);
      const xs = [...new Set([xmin, ...Array.from({length:5}, (_,i)=>xmin+(i+1)*span).filter(x=>x<xmax), 0, xmax])].sort((x,y)=>x-y);
      const heights=[A(xmin),A(xmax),B(xmin),B(xmax),c,v];
      const lo=Math.min(...heights)-1, hi=Math.max(...heights)+1;
      const unit=Math.max(1,Math.ceil((hi-lo)/4));
      const ys=[lo,lo+unit,lo+2*unit,lo+3*unit,lo+4*unit];
      return {...numeric('Both parabolas pass through (0, ' + c + '). Curve A (solid) is ' + q + '. Curve B (dashed) is y = ' + coeff(a) + 'x² + ' + c + '. Find the y-coordinate of the vertex of Curve A.', v,
        'The shared y-intercept does not fix the turning point. Curve A has vertex x = ' + shown(h) + '. Substituting gives y = ' + shown(v) + '.', vertex, [q]),
        ...plotFigure({title:'Two parabolas with the same y-intercept',xLabel:'x',yLabel:'y',xs,ys,
          series:[{fn:A,name:'Curve A (solid)',role:'outline'},{fn:B,name:'Curve B (dashed)',role:'secondary'}]})};
    },
    () => {
      const h = int(-6, 6), a = pick([-1,1])*int(1,3), q = quadratic(a,-2*a*h,a*h*h);
      return choice('For ' + q + ', what does the plotted parabola do at the x-axis?', 'Touches it once without crossing',
        ['Crosses it twice', 'Never meets it'], 'The equation factors as ' + coeff(a) + '(' + xshift(h) + ')². It has the repeated root x = ' + shown(h) + '. A square does not switch sign at that point.', disc, [q]);
    }
  ];

  bank['exponential-functions'] = [
    ...bank['exponential-functions'],
    () => {
      const a = int(2, 9), b = pick(['2', '3', '(1/2)', '(1/3)']), k = int(-3, 4), q = exp(a,b,k);
      return numeric('Read the height at x = 0 on the transformed curve ' + q + '. What is the initial value?', a+k,
        'The exponent is zero at x = 0, so its power is 1. The actual y-intercept is ' + a + ' × 1' + tail(k) + ' = ' + shown(a+k) + '.', 'The initial value of a(b^x) + k is a + k.', [q]);
    },
    () => {
      const a = int(2, 8), grow = pick([true,false]), b = grow?'2':'(1/2)', q = exp(a,b);
      return choice('The curve ' + q + ' is plotted. Does it represent exponential growth or exponential decay?',
        grow?'Exponential growth':'Exponential decay', ['Exponential growth','Exponential decay','Linear change'],
        grow?'Each step doubles y. The multiplicative factor exceeds 1.':'Each step halves y. The multiplicative factor is positive and less than 1.', expRule, [q]);
    },
    () => {
      const a = int(2, 9), d = int(2, 5);
      const b = pick([2,3]), gap = b * d;
      return {...numeric('A culture starts with ' + a + ' measured units and doubles every ' + d + ' hours. At hour ' + gap + ' it has ' + (a*2**b) + ' units. How many hours elapse from hour ' + gap + ' until it next doubles?', d,
        'Doubling time is constant in this model. After another ' + d + ' hours the amount is ' + (a*2**(b+1)) + ' units, twice ' + (a*2**b) + '.',
        'After t hours, amount = initial amount × 2^(t / doubling time).'),
        ...plotFigure({title:'Culture growth',xLabel:'Hours', yLabel:'Amount', xs:[0,d,2*d,3*d,4*d],ys:[0,4*a,8*a,12*a,16*a],
          series:[{fn:t=>a*2**(t/d),name:'Culture',role:'outline'}]})};
    },
    () => {
      const a = int(2, 9), b = int(2, 4), delta = a*(b-1), q = exp(a,b);
      return {...numeric('Two models begin at ' + a + ' and reach ' + a*b + ' after one step. The exponential model then keeps multiplying by ' + b + '. The other keeps adding ' + delta + '. At x = 2, how much higher is the exponential model?', a*(b-1)**2,
        'The exponential model reaches ' + (a*b*b) + '. The fixed-increase model reaches ' + (a+2*delta) + '. The difference is ' + a*(b-1)**2 + '.', expRule, [q]),
        ...plotFigure({title:'Same start and first step, different rules',xLabel:'Step x',yLabel:'Amount',xs:[0,.5,1,1.5,2],
          ys:[0,a,a*b,a*b*b], series:[
            {fn:x=>a*b**x, last:2, name:'Factor ' + b + ' (solid)',role:'outline'},
            {fn:x=>a+delta*x, last:2,name:'Add ' + delta + ' (dashed)',role:'secondary'}]})};
    }
  ];

  bank['absolute-value'] = [
    ...bank['absolute-value'],
    () => {
      const h = int(-5, 5), radius = int(1, 4), a = int(1, 3), k = int(-4, 3), q = abs(a,h,k), T = k+a*radius;
      const strict = pick([true,false]), op = strict ? '<' : '≤', l = shown(h-radius), r = shown(h+radius);
      const outside = strict ? 'x < ' + l + ' or x > ' + r : 'x ≤ ' + l + ' or x ≥ ' + r;
      const interior = l + ' ' + op + ' x ' + op + ' ' + r;
      return {...choice('Find where the V-shaped graph ' + q + ' is ' + (strict ? 'strictly below' : 'on or below') + ' the height y = ' + shown(T) + '. Choose the interval of x-values.', interior,
        [l + (strict?' ≤ x ≤ ':' < x < ') + r,outside],
        'The two branches meet the threshold at x = ' + l + ' and x = ' + r + '. The graph is lower between them. ' + (strict ? 'Neither endpoint is included: equality is not allowed.' : 'Both endpoints are included: equality is allowed.'), absRule, [q]),
      ...plotFigure({title:'Compare the V with the threshold',xLabel:'x',yLabel:'y',xs:[h-radius-1,h-radius,h,h+radius,h+radius+1],
        ys:[k-1,k,T,T+a], series:[
          {fn:x=>a*Math.abs(x-h)+k,name:'V-shaped graph (solid)',role:'outline'},
          {fn:()=>T,name:'Threshold y = '+shown(T)+' (dashed)',role:'secondary'}],
        interval:[h-radius,h+radius,T,!strict]})};
    },
    () => {
      const h = int(-5, 5), a = int(1, 3), k = int(-4, 4), q = abs(a,h,k);
      const left = 'y = ' + coeff(-a) + 'x' + tail(a*h+k);
      const right = 'y = ' + coeff(a) + 'x' + tail(k-a*h);
      return {...choice('Use the left and right arms of ' + q + '. Which formula describes only the branch with x < ' + shown(h) + '?', left,
        [right,'y = ' + coeff(-a) + 'x' + tail(a*h+k+1)], 'For x < ' + shown(h) + ', x − h is negative. Replace |x − h| with h − x. The left branch then has slope ' + shown(-a) + '; the right branch has slope ' + a + '.', 'For x < h, |x − h| = h − x; for x ≥ h, |x − h| = x − h.', [q]),
      ...plotFigure({title:'The two linear arms of the same V',xLabel:'x',yLabel:'y',xs:[h-4,h-2,h,h+2,h+4],
        ys:[k-1,k,k+2*a,k+4*a],series:[
          {fn:x=>a*Math.abs(x-h)+k,last:h,name:'Left arm (solid)',role:'outline'},
          {fn:x=>a*Math.abs(x-h)+k,first:h,name:'Right arm (dashed)',role:'secondary'}]})};
    }
  ];

  bank['function-explorer'] = [
    ...bank['function-explorer'],
    () => {
      const h = int(-5, 5), k = int(-4, 4), q = 'y = sqrt(' + xshift(h) + ')' + tail(k);
      return {...choice('The plotted function is ' + q + '. Which x-values are in its real domain?', 'x ≥ ' + shown(h),
        ['x > ' + shown(h),'x ≤ ' + shown(h),'All real x'], 'The square root requires its input to be nonnegative. Solving x − h ≥ 0 gives x ≥ ' + shown(h) + '. The endpoint is included because √0 is defined.',
        'The domain is the set of allowed x-values; a real square root requires its input to be at least 0.', [q]),
        ...plotFigure({title:'Square-root graph',xLabel:'x',yLabel:'y',xs:[h-4,h-2,h,h+4,h+8],
          ys:[k-1,k,k+1,k+2,k+3],series:[{fn:x=>Math.sqrt(x-h)+k,first:h,name:'Square-root graph',role:'outline'}]})};
    },
    () => {
      const h = int(-4, 4), k = int(-5, 5), a = pick([-1,1]) * int(1,3), up = a>0;
      const q = 'y = ' + coeff(a) + '(' + xshift(h) + ')^2' + tail(k);
      const boundary = 'y ' + (up?'≥':'≤') + ' ' + shown(k);
      return choice('Consider the plotted function ' + q + '. What range of heights can it reach?', boundary,
        ['y ' + (up?'≤':'≥') + ' ' + shown(k), 'y ' + (up?'>':'<') + ' ' + shown(k), 'All real y'],
        'The squared term is nonnegative and is zero at x = ' + shown(h) + '. The vertex at y = ' + shown(k) + ' is the ' + (up?'lowest':'highest') + ' point, so that height is included.',
        'The range is the set of possible y-values.', [q]);
    },
    () => {
      const h = int(2, 6), k = pick([2,3,4,5,6].filter(v=>v!==h)), q = 'y = |x + ' + h + '| − ' + k;
      return choice('Compare the plotted V, ' + q + ', with the parent y = |x|. How did the tip move?', 'Left ' + h + ', down ' + k,
        ['Right ' + h + ', down ' + k, 'Left ' + h + ', up ' + k, 'Left ' + k + ', down ' + h],
        'The new tip occurs where x + ' + h + ' = 0. Then the absolute value contributes 0 and the height is ' + shown(-k) + '.',
        'In y = f(x − h) + k, shift the graph horizontally by h and vertically by k.', [q]);
    },
    () => {
      const a = int(2, 4), x = int(2,3), b = int(1,4);
      const q = 'y = ' + a + 'x + ' + b, answer = a*x*x+b, product = (a*x+b)*x*x;
      return {...choice('The plotted graph is f(x) = ' + a + 'x + ' + b + '. Let g(x) = x². Find f(g(' + x + ')).', String(answer),
        [String(product),String((a*x+b)**2),String(a*x+b)], 'First evaluate g(' + x + ') = ' + x*x + '. Then read f at the new input ' + x*x + ', giving ' + answer + '. Multiplication f(' + x + ')g(' + x + ') uses the original input in both functions, which is a different operation.',
        'Composition f(g(x)) feeds the output of g into f. A product f(x)g(x) multiplies two outputs.', [q]),
        ...plotFigure({title:'Read the line at your new input', xLabel:'Input to f', yLabel:'f(input)', xs:[0,x,x*x,x*x+1],
          ys:[0,b+a,2*b+3*a,a*(x*x+1)+b],series:[{fn:t=>a*t+b,name:'f(x), the outer function',role:'outline'}]})};
    }
  ];
  // Mixed samples equivalence, conversions, comparison and arithmetic.
  bank['fraction-lab'] = [
    () => {
      const d = int(3, 6), a = int(1,d-1), scale = 2, b = scale*d;
      return {...choice('Both rows show the same-sized whole. Row A shades ' + a + '/' + d + '. How many of the ' + b + ' pieces in Row B would shade the same amount?', String(a*scale),
        [String(a),String(a*scale+1),String(a*scale-1)], 'Doubling the number of pieces makes each piece half as large. The same amount now covers ' + a*scale + ' pieces.', eqRule),
        ...fractionFigure([[a,d,'A'],[0,b,'B']],'Row A: shaded amount. Row B: same whole, with finer pieces.')};
    },
    () => {
      const d = int(2, 8), wholes = int(1, 2), remainder = int(1, d-1), n = wholes*d+remainder;
      const fmt = (w,p) => w + ' and ' + rational(p,d);
      return {...choice('Use the full strips and the remaining pieces. Write ' + n + '/' + d + ' as a mixed number.', fmt(wholes,remainder),
        [fmt(wholes+1,remainder),fmt(wholes,d-remainder),fmt(wholes,remainder+1)],
        'Each whole uses ' + d + ' pieces. After ' + wholes + ' whole strip' + (wholes===1?'':'s') + ', ' + remainder + ' pieces remain.',
        'Improper numerator = (number of wholes × denominator) + leftover pieces.'),
        ...fractionFigure([[n,d,'Given']],'All strips have equal-sized wholes.')};
    },
    () => {
      const d = int(2, 8), wholes = int(1, 2), n = int(1,d-1), answer = wholes*d+n;
      return {...numeric('Write ' + wholes + ' and ' + n + '/' + d + ' as an improper fraction with denominator ' + d + '. Enter just its numerator.', answer,
        'Count ' + wholes*d + ' pieces in the whole strips, then add ' + n + ' more. The fraction is ' + answer + '/' + d + '.',
        'Improper numerator = (number of wholes × denominator) + leftover pieces.'),
        ...fractionFigure([[answer,d,'Given']],'Each strip represents one whole.')};
    },
    ...bank['fraction-lab'].map((make, index) => () => {
      const t=make();
      const values=[...t.prompt.matchAll(/(\d+)\/(\d+)/g)].slice(0,2).map(([_,a,b],i)=>[Number(a),Number(b),i===0?'A':'B']);
      return {...t, ...fractionFigure(values, index===0?'Use the same-sized bars before adding.':'Compare equal-sized wholes.')};
    }),
    () => {
      const d = int(3,8), a = int(1,d-1), b = int(1,a);
      return {...numeric('Row A shows ' + a + '/' + d + '. Subtract the ' + b + '/' + d + ' in Row B. Keep denominator ' + d + ' and enter the numerator.', a-b,
        'The pieces all have the same size. Subtract their counts: ' + a + ' − ' + b + ' = ' + (a-b) + '.',
        'With equal denominators, subtract the numerators.'),
        ...fractionFigure([[a,d,'A'],[b,d,'B']],'Count the pieces of the same size.')};
    }
  ];


  function plotFigure({title,xLabel,yLabel,xs,ys,series,interval}) {
    const xmin=xs[0], xmax=xs.at(-1), ymin=ys[0], ymax=ys.at(-1);
    const X=x=>Math.round(100*(40+(x-xmin)/(xmax-xmin)*212))/100;
    const Y=y=>Math.round(100*(111-(y-ymin)/(ymax-ymin)*86))/100;
    const yTicks=ys.filter((y,i)=>i===0||Math.abs(Y(y)-Y(ys[i-1]))>=11);
    const paths=[
      {role:'outline',points:[[40,25],[40,111],[252,111]]},
      ...xs.map(x=>({role:'guide',points:[[X(x),111],[X(x),114]]})),
      ...yTicks.map(y=>({role:'guide',points:[[37,Y(y)],[40,Y(y)]]})),
      ...(xmin<0&&xmax>0?[{role:'guide',points:[[X(0),25],[X(0),111]]}]:[]),
      ...(ymin<0&&ymax>0?[{role:'guide',points:[[40,Y(0)],[252,Y(0)]]}]:[])
    ];
    const labels=[
      ...xs.map(x=>({x:X(x),y:124,text:shown(x)})),
      ...yTicks.map(y=>({x:27,y:Y(y)+3,text:shown(y)})),
      {x:274,y:124,text:xLabel},{x:41,y:15,text:yLabel}];
    for(let i=0;i<series.length;i++){
      const {fn,first=xmin,last=xmax,role,name}=series[i];
      paths.push({role,closed:false,points:Array.from({length:61},(_,j)=>{
        const x=first+(last-first)*j/60;
        return [X(x),Y(fn(x))];
      })});
      labels.push({x:i===0?84:216,y:143,text:name});
    }
    const diagram={kind:'chart',paths,labels};
    return {diagram,renderFigure:(workedOpen=false)=>{
      const figure=document.createElement('figure');figure.style.margin='.45rem 0';
      const S=(tag,attrs,text)=>{
        const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
        for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));
        if(text)n.textContent=text;
        return n;
      };
      const svg=S('svg',{viewBox:'0 0 304 131',role:'img','aria-label':title});
      svg.style.cssText='display:block;width:min(100%,38rem);height:auto;background:#0d1b2e;border-radius:.4rem';
      const path=(p,stroke,strokeWidth,dash)=>S('polyline',{points:p.map(xy=>xy.join(',')).join(' '),stroke,'stroke-width':strokeWidth,'stroke-dasharray':dash,fill:'none'});
      if(workedOpen&&interval){
        const [low,high]=interval;
        svg.append(S('rect',{x:X(low),y:25,width:X(high)-X(low),height:86,fill:'#203f3a'}));
      }
      for(const x of xs)svg.append(path([[X(x),25],[X(x),111]],'#304764',.55,'none'));
      for(const y of ys)svg.append(path([[40,Y(y)],[252,Y(y)]],'#304764',.55,'none'));
      const colours=['#8be5cf','#f4d085'];
      paths.forEach((p,i)=>{
        const tone=i-(paths.length-series.length);
        svg.append(path(p.points,colours[tone]||'#adc5df',tone>=0?2:1,tone>0?'4 3':'none'));
      });
      if(workedOpen&&interval){
        const [low,high,threshold,inclusive]=interval;
        for(const bound of [low,high])svg.append(S('circle',{cx:X(bound),cy:Y(threshold),r:3.3,fill:inclusive?'#f4d085':'#0d1b2e',stroke:'#f4d085','stroke-width':1.5}));
      }
      labels.slice(0, labels.length-series.length).forEach((l,i)=>svg.append(S('text',{x:l.x,y:l.y,'text-anchor':'middle',fill:'#eef6ff','font-size':10},l.text)));
      const cap=document.createElement('figcaption');
      cap.textContent=series.map(x=>x.name).join(' · ')+(workedOpen&&interval?(interval[3]?' · Solid dots include the endpoints.':' · Open circles exclude the endpoints.'):'');
      figure.append(svg,cap);return figure;
    }};
  }

  function fractionFigure(rows, caption) {
    const span=237, gap=11, left=60;
    const colours = ['#8be5cf','#99caff'];
    const wholeCount = Math.max(1,...rows.map(([n,d])=>Math.ceil(n/d)));
    const width = (span-(wholeCount-1)*gap)/wholeCount;
    const makeNode = (tag, attrs) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,String(value));
      return node;
    };
    const paths=[], labels=[];
    const rect = (x,y,w,h) => [[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
    for (const [i,[n,d,label]] of rows.entries()) {
      const y=14+i*40;
      labels.push({text:label,x:25,y:y+10});
      for (let w=0;w<wholeCount;w++) {
        const x0=left+w*(width+gap);
        for(let j=0;j<d;j++){
          const x=x0+j*width/d;
          if(w*d+j<n)paths.push(
            {role:i?'secondary':'accent',closed:true,points:rect(x,y,width/d,20)},
            {role:i?'secondary':'accent',closed:false,points:[[x+2,y+17],[x+width/d-2,y+3]]});
          if(j>0)paths.push({role:'guide',closed:false,points:[[x,y],[x,y+20]]});
        }
        paths.push({role:'outline',closed:true,points:rect(x0,y,width,20)});
      }
    }
    return {diagram:{kind:'chart',paths,labels}, renderFigure:()=>{
      const figure=document.createElement('figure');
      figure.style.margin='.45rem 0';
      const svg=makeNode('svg',{viewBox:'0 0 311 '+(rows.length*40+4),role:'img','aria-label':caption});
      svg.style.cssText='display:block;width:min(100%,38rem);height:auto';
      rows.forEach(([n,d,label],i)=>{
        const y=14+i*40, text=makeNode('text',{x:10,y:y+14,fill:'#f4f8ff','font-size':10});
        text.textContent=label;
        svg.append(text);
        for(let w=0;w<wholeCount;w++) {
          const x0=left+w*(width+gap);
          for(let j=0;j<d;j++){
            svg.append(makeNode('rect',{x:x0+j*width/d,y,width:width/d,height:20,fill:w*d+j<n?colours[i]:'#192f4a',stroke:'#48617e','stroke-width':.85}));
          }
          svg.append(makeNode('rect',{x:x0,y,width,height:20,fill:'none',stroke:'#b9cfe8','stroke-width':1.2}));
        }
      });
      const desc=document.createElement('figcaption');desc.textContent=caption;
      figure.append(svg,desc);
      return figure;
    }};
  }
})();
