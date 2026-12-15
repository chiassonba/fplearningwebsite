(()=>{
"use strict";

const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[R(0,a.length-1)];
const S=(v)=>v<0?'\u2212 '+(-v):'+ '+v;
const shown=(v)=>v<0?'\u2212'+(-v):String(v);
const N=(prompt,answer,explanation,formula,tolerance)=>({prompt,answer,explanation,...(formula?{formula}:{}),...(tolerance===undefined?{}:{tolerance}),...(/round to one decimal place/i.test(prompt)?{decimalPlaces:1}:/to the nearest hundredth/i.test(prompt)?{decimalPlaces:2}:{})});
const C=(prompt,cases,correct,explanation,formula)=>{
 const pool=cases.slice();
 for(let i=pool.length-1;i>0;i--){const j=R(0,i);[pool[i],pool[j]]=[pool[j],pool[i]];}
 return {...N(prompt,pool.indexOf(correct),explanation,formula),choices:pool};
};
const prefix=(a)=>a===1?'':a===-1?'\u2212':shown(a);
const term=(a,base)=>prefix(a)+base;
const tailTerm=(a,base)=>a===0?'':(a<0?' \u2212 ':' + ')+(Math.abs(a)===1?'':Math.abs(a))+base;
const tail=(a)=>a===0?'':' '+S(a);
const exponential=(a,power)=>a===1?power:a===-1?'\u2212'+power:shown(a)+'('+power+')';
const fixedHundredth=(x)=>globalThis.FPLAnswerRounding?.format(x,2) ?? x.toFixed(2);
const frac=(p,q)=>{let a=Math.abs(p),b=q;while(b)[a,b]=[b,a%b];return q/a===1?String(p/a):p/a+'/'+q/a;};
const count=(n,k)=>{let t=1;for(let j=1;j<=k;j++)t=t*(n+1-j)/j;return Math.round(t);};
const asy='For equal degrees, y = leading numerator coefficient / leading denominator coefficient.';
const dist='|v| = \u221a(v\u2093\u00b2 + v\u1d67\u00b2).';
const iroc='IROC at a = lim\u2095\u2192\u2080 [f(a + h) \u2212 f(a)]/h.';
const combinations='C(n, r) = n!/[r!(n \u2212 r)!].';
const circle='A unit-circle point at \u03b8 is (cos \u03b8, sin \u03b8).';
const quarter='A point at \u03b8 is cos \u03b8 + i sin \u03b8.';
const square='Face diagonal = \u221a(a\u00b2 + b\u00b2); space diagonal = \u221a(a\u00b2 + b\u00b2 + c\u00b2).';
const mathBank={
'linear-systems':[
 ()=>{const x=R(-7,7),a=R(1,5),b=R(-5,-1),j=R(-6,6),k=(a-b)*x+j,p='y = '+term(a,'x')+tail(j),q='y = '+term(b,'x')+tail(k);return {...N('The lines '+p+' and '+q+' meet at one point. Find the x-coordinate of that point.',x,'Both expressions equal y at the intersection. Setting them equal gives '+term(a-b,'x')+' = '+shown(k-j)+', so x = '+shown(x)+'.','At an intersection, m\u2081x + b\u2081 = m\u2082x + b\u2082.',0),graph:[p,q]};},
 ()=>{const a=R(1,8),b=R(-9,9),c=b+R(1,8),same=R(0,1),p='y = '+term(a,'x')+tail(b),q='y = '+term(a,'x')+tail(same?b:c);return {...C('How many points are shared by the lines '+p+' and '+q+'?',['None','One','Infinitely many'],same?'Infinitely many':'None',same?'The slopes and intercepts match, so both equations describe the same line.':'The slopes match but the intercepts differ, so the lines are parallel.'),graph:[p,q]};}
],
'quadratics':[
 ()=>{const a=R(1,4),x=R(-6,6),b=-2*a*x,c=R(-12,12),poly=term(a,'x\u00b2')+tailTerm(b,'x')+tail(c);return {...N('Find the x-coordinate of the turning point (vertex) of y = '+poly+'.',x,'Substitution gives \u2212('+shown(b)+') / [2('+a+')] = '+shown(x)+'.','Vertex x-coordinate = \u2212b/(2a).',0),graph:['y = '+poly.replace('\u00b2','^2')]};},
 ()=>{const a=R(1,4),b=R(-6,6),c=R(-8,8),d=b*b-4*a*c,poly=term(a,'x\u00b2')+tailTerm(b,'x')+tail(c);return {...N('Calculate the discriminant, b² − 4ac, for '+poly+' = 0.',d,'('+shown(b)+')\u00b2 \u2212 4('+a+')('+shown(c)+') = '+shown(d)+'.','\u0394 = b\u00b2 \u2212 4ac.',0),graph:['y = '+poly.replace('\u00b2','^2')]};}
],
'exponential-functions':[
 ()=>{const a=R(1,5),b=R(2,5),x=R(1,4),k=R(-8,8);return {...N('Find y when x = '+x+' in y = '+exponential(a,b+'\u02e3')+tail(k)+'.',a*b**x+k,'The power is '+b**x+'. '+(a===1?'':'Multiply by '+a+', then ')+(a===1?'Apply':'apply')+' the vertical shift '+shown(k)+'.',undefined,0),graph:['y = '+exponential(a,b+'^x')+tail(k)]};},
 ()=>{const a=R(2,8),b=R(2,9),k=R(-9,9),base='(1/'+b+')';return {...N('Find the number k in the horizontal asymptote y = k for y = '+exponential(a,base+'\u02e3')+tail(k)+'.',k,'The exponential term approaches zero as x increases. The curve approaches the horizontal line y = '+shown(k)+'.','The horizontal asymptote of y = a(b\u02e3) + k is y = k for nonzero a and positive b \u2260 1.',0),graph:['y = '+exponential(a,base+'^x')+tail(k)]};}
],
'absolute-value':[
 ()=>{const k=R(-8,8),h=R(-9,9),m=R(1,5)*pick([-1,1]),eq='y = '+term(m,'|x'+tail(-h)+'|')+tail(k);return {...N('Find the x-coordinate of the tip (vertex) of the V-shaped graph '+eq+'.',h,'The expression inside the bars is zero at x = '+shown(h)+'.','The vertex of y = a|x \u2212 h| + k is (h, k).',0),graph:[eq]};},
 ()=>{const h=R(-7,7),k=R(1,6),pair=x=>'x = '+shown(x-k)+' and '+shown(x+k),eq='y = |x'+tail(-h)+'| \u2212 '+k;return {...C('Which two x-values make y equal to zero in '+eq+'?',[pair(h),pair(h+1),pair(h-1)],pair(h),'Set |x \u2212 h| = k. The zeros lie '+k+' units to either side of x = '+shown(h)+'.'),graph:[eq]};}
],
'function-explorer':[
 ()=>{const n=R(3,8),a=R(2,8),b=R(1,6),c=R(-9,9),eq=term(-a,'x^'+n)+tailTerm(b,'x\u00b2')+tail(c);return {...N('What is the degree (highest power of x with a nonzero coefficient) of '+eq+'?',n,'The largest exponent with a nonzero coefficient is '+n+'.',undefined,0),graph:['f(x) = '+eq.replace('\u00b2','^2')]};},
 ()=>{const a=R(1,8),b=R(1,8),pair=(x,y)=>shown(x)+' and '+shown(y);return {...C('Which different x-values make f(x) equal to zero for f(x) = (x \u2212 '+a+')\u00b2(x + '+b+')?',[pair(-b,a),pair(-b-1,a+1),shown(a)+' only'],pair(-b,a),'Set each factor equal to zero. The repeated factor gives a single distinct zero.'),graph:['f(x) = (x - '+a+')^2(x + '+b+')']};}
],
'data-management':[
 ()=>{const low=R(-5,10),mid=low+R(2,5),hi=mid+R(2,6),d=[hi,low,mid,hi+R(1,5),mid-1];return N('Find the median of '+d.join(', ')+'.',mid,'Sort the entries: '+[...d].sort((a,b)=>a-b).join(', ')+'. The third is the median.',undefined,0);},
 ()=>{const a=R(-5,8),b=a+R(2,10),x=b+1.5*(b-a);return N('A dataset has Q\u2081 = '+shown(a)+' and Q\u2083 = '+shown(b)+'. Find the upper outlier fence.',x,'The IQR is '+(b-a)+'. Add 1.5 times that to Q\u2083: the upper fence is '+shown(x)+'.','Upper fence = Q\u2083 + 1.5(Q\u2083 \u2212 Q\u2081).',0);}
],
'fraction-lab':[
 ()=>{const b=R(3,8),d=b+R(1,5),a=R(1,b-1),c=R(1,d-1),ans=frac(a*d+c*b,b*d);return C('Add '+a+'/'+b+' and '+c+'/'+d+'. Which simplified fraction or whole number is correct?',Array.from(new Set([ans,frac(a+c,b+d),frac(a*d-c*b,b*d),frac(a*d+c*b+1,b*d)])).slice(0,3),ans,'Rewrite both fractions so they have the same denominator, '+b*d+'. Add the new top numbers, '+a*d+' and '+c*b+', then simplify.','a/b + c/d = (ad + bc)/(bd).');},
 ()=>{const a=R(2,7),b=a+R(1,5),c=R(1,5),d=c+R(1,6),cmp=a*d-c*b;return C('Compare '+a+'/'+b+' with '+c+'/'+d+'.',['The first fraction is larger','The second fraction is larger','They are equal'],cmp===0?'They are equal':cmp>0?'The first fraction is larger':'The second fraction is larger','With denominator '+b*d+', compare numerators '+a*d+' and '+c*b+'.');}
],
'geometry-composite-area':[
 ()=>{const w=R(6,12),h=R(6,12),a=R(1,4),b=R(1,4),x=w*h-a*b;return N('A '+w+' cm by '+h+' cm rectangle has a '+a+' cm by '+b+' cm rectangular corner cut out. Find the remaining area in cm\u00b2.',x,'The original area is '+w*h+' cm\u00b2. Remove '+a*b+' cm\u00b2 to get '+x+' cm\u00b2.','Rectangle area = length \u00d7 width.',0);},
 ()=>{const r=R(2,6),h=R(3,9),w=2*r,x=w*h+Math.PI*r*r/2;return N('A '+w+' cm by '+h+' cm rectangle has a semicircle attached along its '+w+' cm edge, with no overlap. Find the total area in cm\u00b2, to the nearest hundredth.',x,'The radius is '+r+' cm. Add the rectangle and semicircle areas: '+w*h+' + ('+r*r+'/2)\u03c0 \u2248 '+fixedHundredth(x)+' cm\u00b2.','Total area = length \u00d7 width + \u03c0r\u00b2/2.');}
],
'geometry-composite-volume':[
 ()=>{const a=R(5,9),b=R(5,8),h=R(3,10),c=R(2,4),x=(a*b-c*c)*h;return N('A '+a+' cm by '+b+' cm by '+h+' cm block has a '+c+' cm by '+c+' cm square hole drilled through its '+h+' cm height. Find the remaining volume in cm\u00b3.',x,'The block has volume '+a*b*h+' cm\u00b3. Subtract the hole volume '+c*c*h+' cm\u00b3.','Prism volume = base area \u00d7 perpendicular height.',0);},
 ()=>{const r=R(2,5),h=R(2,8),x=Math.PI*(r*r*h+2*r**3/3);return N('A cylinder of radius '+r+' cm and height '+h+' cm has a hemisphere of the same radius attached to its top. Find the combined volume in cm\u00b3, to the nearest hundredth.',x,'The parts contribute '+r*r*h+'\u03c0 and ('+(2*r**3)+'/3)\u03c0 cm\u00b3, for about '+fixedHundredth(x)+' cm\u00b3.','Cylinder volume = \u03c0r\u00b2h. Hemisphere volume = (2/3)\u03c0r\u00b3.');}
],
'geometry-nets':[
 ()=>{const w=R(2,12);return N('A cube has edges of length '+w+' cm. Find the total area of the six squares in its net, in cm\u00b2.',6*w*w,'One square has area '+w*w+' cm\u00b2. Multiply by six.','Square area = side\u00b2.',0);},
 ()=>{const r=R(2,8),h=R(2,12),x=2*Math.PI*r*(r+h);return N('A closed cylinder has radius '+r+' cm and height '+h+' cm. Use the rectangle and two circles in its net to find its surface area in cm\u00b2, to the nearest hundredth.',x,'The two circles contribute '+(2*r*r)+'\u03c0 and the rectangle contributes '+(2*r*h)+'\u03c0, giving about '+fixedHundredth(x)+' cm\u00b2.','Lateral rectangle width = 2\u03c0r; disk area = \u03c0r\u00b2.');}
],
'iroc-first-principles':[
 ()=>{const a=R(-8,8),b=R(-9,9),c=R(-5,5),x=2*a+b;return {...N('Find the tangent slope of f(x) = x\u00b2'+tailTerm(b,'x')+tail(c)+' at x = '+shown(a)+'. Use the difference quotient, where h is the change in x from that point to a nearby point.',x,'After cancelling h, the difference quotient reduces to '+shown(x)+' + h. Take the limit as h approaches zero to get the tangent slope.',iroc,0),reportGeometry:{type:'poly',coefficients:[c,b,1],xs:[a]}};},
 ()=>{const a=R(-6,6),b=a+pick([.5,1,1.5,2]);return {...N('Find the slope of the straight line through the two points on f(x) = x\u00b2 at x = '+shown(a)+' and x = '+shown(b)+'.',a+b,'('+shown(b*b)+' \u2212 '+shown(a*a)+')/('+shown(b)+' \u2212 ('+shown(a)+')) = '+shown(a+b)+'.','Secant slope = [f(b) \u2212 f(a)]/(b \u2212 a).',0),reportGeometry:{type:'poly',coefficients:[0,0,1],xs:[a,b]}};}
],
'pascal-binomial':[
 ()=>{const n=R(4,9),k=R(1,n-1),x=count(n,k);return {...N('What number multiplies '+(k===1?'x':'x^'+k)+' in (x + 1)^'+n+'?',x,'Choose '+k+' of the '+n+' factors to contribute x. C('+n+', '+k+') = '+x+'.',combinations,0),reportGeometry:{type:'pascal',row:n,column:k}};},
 ()=>{const a=R(2,6),b=R(2,5),x=count(a+b,b);return N('On a grid, how many different shortest routes can you take using exactly '+a+' right moves and '+b+' up moves?',x,'Choose '+b+' of the '+(a+b)+' positions for the up moves. The other positions must be right moves.',combinations,0);}
],
'trigonometry-unit-circle':[
 ()=>{const [n,d]=pick([[1,6],[1,4],[1,3],[3,4],[5,6],[5,4],[7,6],[7,4],[11,6]]),x=n*180/d;return {...N('Convert '+(n===1?'':n)+'\u03c0/'+d+' radians to degrees.',x,'Multiply by 180/\u03c0. Cancelling \u03c0 gives '+x+'\u00b0.','Degrees = radians \u00d7 180/\u03c0.',0),reportGeometry:{type:'circle',degrees:x}};},
 ()=>{const a=R(1,23)*15,turns=R(1,4),b=a-360*turns;return {...N('Find the angle at least 0\u00b0 and less than 360\u00b0 that ends on the same ray as '+shown(b)+'\u00b0.',a,'Add '+turns+' whole turns ('+360*turns+'\u00b0) to reach '+a+'\u00b0.'),reportGeometry:{type:'circle',degrees:a}};},
 ()=>{const a=pick([30,45,60,120,135,150,210,225,240,300,315,330]);const x=Math.sign(Math.cos(a*Math.PI/180));return {...C('Is cos '+a+'\u00b0 positive or negative?',['Positive','Negative'],x>0?'Positive':'Negative','Cosine is the horizontal coordinate, which is '+(x>0?'positive on the right':'negative on the left')+' side of the circle.',circle),reportGeometry:{type:'circle',degrees:a}};}
],
'complex-unit-circle':[
 ()=>{const start=R(0,3),turns=R(1,18),direction=pick([-1,1]),degrees=90*(start+direction*turns),pts=['1','i','−1','−i'],x=pts[((start+direction*turns)%4+4)%4];return {...C('Start at '+pts[start]+' on the complex unit circle. Where do you land after '+turns+' '+(direction===1?'counterclockwise':'clockwise')+' quarter '+(turns===1?'turn?':'turns?'),pts,x,'Each quarter turn changes the angle by '+shown(90*direction)+'°. Wrap around every four turns to land at '+x+'.',quarter),reportGeometry:{type:'circle',degrees}};},
 ()=>{const angle=pick([0,30,60,90,120,150,180,210,240,270,300,330]),turns=R(-2,2),a=angle+360*turns,component=pick(['real','imaginary']),t=angle*Math.PI/180,x=component==='real'?Math.cos(t):Math.sin(t),v=Math.abs(x)<1e-10?0:x;return {...N('At '+shown(a)+'°, find the '+component+' component of the point on the complex unit circle. Round to one decimal place.',v,'Remove any full turns to get '+angle+'°. The '+component+' component is '+(component==='real'?'cosine':'sine')+' of that angle, about '+(globalThis.FPLAnswerRounding?.format(v,1) ?? v.toFixed(1))+'.',quarter),reportGeometry:{type:'circle',degrees:angle}};}
],
'conic-sections':[
 ()=>{const a=R(-6,6),b=R(-6,6),r=R(2,12);return N('Find the radius of (x '+S(-a)+')\u00b2 + (y '+S(-b)+')\u00b2 = '+r*r+'.',r,'Take the positive square root of the right-hand side.','Circle equation: (x \u2212 h)\u00b2 + (y \u2212 k)\u00b2 = r\u00b2.',0);},
 ()=>{const a=R(2,8),b=a+R(1,7),s=pick(['+','\u2212']);return C('Which type of curve has the equation x\u00b2/'+a*a+' '+s+' y\u00b2/'+b*b+' = 1?',['Parabola','Hyperbola','Ellipse that is not a circle'],s==='+'?'Ellipse that is not a circle':'Hyperbola',s==='+'?'Both squared terms are added and their denominators are unequal.':'The squared terms have opposite signs, giving a hyperbola.');}
],
'vector-basics':[
 ()=>{const [a,b,c]=pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),k=R(1,5),x=a*k*pick([-1,1]),y=b*k*pick([-1,1]);return N('Find the length (magnitude) of the vector ('+shown(x)+', '+shown(y)+').',c*k,'Square the components, add, and take the square root: \u221a'+(x*x+y*y)+' = '+c*k+'.',dist,0);},
 ()=>{const a=R(-8,8),b=R(-8,8),x=R(-8,8),y=R(-8,8),q=(x,y)=>'('+shown(x)+', '+shown(y)+')',z=q(a-x,b-y);return C('Compute '+q(a,b)+' \u2212 '+q(x,y)+'.',[z,q(a-x+1,b-y),q(a-x,b-y-1)],z,'Subtract corresponding components to get '+z+'.','(a\u2093, a\u1d67) \u2212 (b\u2093, b\u1d67) = (a\u2093 \u2212 b\u2093, a\u1d67 \u2212 b\u1d67).');}
],
'rational-functions':[
 ()=>{const a=R(-9,9),b=R(2,9);return N('Find the number c in the vertical asymptote x = c for y = (x '+S(b-a)+')/(x '+S(-a)+').',a,'The denominator is zero at x = '+shown(a)+' while the numerator is '+b+', so the factor cannot cancel.',undefined,0);},
 ()=>{const a=R(2,12),b=pick([2,4,5,8]),c=R(-6,6),d=R(1,10);return N('Find the number k in the horizontal asymptote y = k for y = ('+a+'x\u00b2 '+S(c)+')/('+b+'x\u00b2 + '+d+').',a/b,'Divide the coefficients of x² in the numerator and denominator: '+a+'/'+b+' = '+a/b+'.',asy,0);}
],

'missing-square':[
 ()=>{const u=R(2,6),v=R(u+2,14),k=R(1,3),j=R(1,3),a=u*k,b=v*k,d=v*j,match=R(0,2)===0,c=u*j+(match?0:pick([-1,1]));const yes='Yes, the slopes match',no='No, their slopes differ';return C('Two pieces of a boundary rise '+a+' over '+b+' and '+c+' over '+d+'. Do the pieces have the same slope?',[yes,no,'There is not enough information'],match?yes:no,'The cross products are '+(a*d)+' and '+(b*c)+'. They '+(match?'match, so the slopes are equal.':'differ, so the boundary bends.'),'Slope = rise / run.');},
 ()=>{const len=R(1,12),width=R(2,10);return N('Two layouts use identical pieces. The rearrangement leaves a rectangular gap '+len+' units long and '+width+' units wide. How much area is uncovered?',len*width,'The pieces’ area does not change. The gap is '+len+' × '+width+' = '+(len*width)+' square units.','Rectangle area = length × width.',0);}
],
'simpsons-paradox':[
 ()=>{const k=R(1,6),w=R(1,5),l=R(6,12),made=8*k*w+2*k*l,tries=10*k*(w+l);return N('A player makes '+8*k*w+' of '+10*k*w+' easy shots and '+2*k*l+' of '+10*k*l+' hard shots. Find the overall percentage, to the nearest hundredth.',100*made/tries,'Combine the counts: '+made+' made out of '+tries+' attempts gives '+fixedHundredth(100*made/tries)+'%. Do not average the two percentages.','Overall percentage = 100 \u00d7 total makes / total attempts.');},
 ()=>{const k=R(1,7),a1=9*k,a2=30*k,b1=80*k,b2=2*k;return C('Easy shots: A '+a1+'/'+10*k+', B '+b1+'/'+100*k+'. Hard shots: A '+a2+'/'+100*k+', B '+b2+'/'+10*k+'. Who has the higher overall percentage?',['Player A','Player B','Their overall percentages are equal'],'Player B','A leads in each group, 90% vs 80% and 30% vs 20%. But overall A makes 39/110 and B makes 82/110, because B takes many more easy shots.','Overall percentage = 100 \u00d7 total makes / total attempts.');}
],
'fastest-slide':[
 ()=>{const h=R(2,12);return C('Two riders start from rest on tracks with no friction and finish '+h+' m below the starting point. One takes less time. Who has the greater speed at the finish, regardless of who gets there first?',['Rider on the longer track','Rider on the quicker track','Both have the same final speed'],'Both have the same final speed','The identical drop gives identical gains in kinetic energy. Travel times may still differ.','From rest, mgh = \u00bdmv\u00b2.');},
 ()=>{const a=R(4,15),b=R(2,9);return C('A frictionless slide starts at rest and ends '+a+' m horizontally away and '+b+' m lower. Under uniform gravity, which classic curve minimizes travel time?',['A straight ramp','The appropriate cycloid arc','A circular arc'],'The appropriate cycloid arc','The brachistochrone is a cycloid. It can trade a longer path for gaining speed earlier.');}
],
'monty-hall':[
 ()=>{const n=R(3,9);return N('There are '+n+' doors. You pick one. The host knows the prize location, always opens '+(n-2)+' other doors with goats, and always offers a switch to the only other closed door. What percentage of games would you win by switching, to the nearest hundredth?',100*(n-1)/n,'Your first door is correct with probability 1/'+n+'. Switching wins exactly when it was initially wrong, so the percentage is '+fixedHundredth(100*(n-1)/n)+'%.','P(switch wins) = 1 \u2212 P(first pick is correct).');},
 ()=>{const n=R(3,12);return N('You pick one of '+n+' doors and always stick with that original door. The car was equally likely behind each door. What percentage of all games do you win, to the nearest hundredth?',100/n,'The selected door is correct once in '+n+' equally likely cases: about '+fixedHundredth(100/n)+'%.');}
],
'seven-bridges':[
 ()=>{const odd=pick([0,2,4,6]),even=R(0,3),degrees=[...Array.from({length:odd},()=>2*R(1,5)+1),...Array.from({length:even},()=>2*R(1,5))];if(!degrees.length)degrees.push(2,2);return N('The numbers of bridges touching the different land areas (their degrees) are '+degrees.join(', ')+'. How many of these are odd?',odd,'Count only degrees not divisible by two. The count is '+odd+'.',undefined,0);},
 ()=>{const odd=pick([0,2,4,6]),result=odd===0?'A closed route exists':odd===2?'An open route exists; it cannot be closed':'No such route exists';return C('Every land area on a bridge map can be reached from every other. The map has '+odd+' land areas with an odd number of bridges. Can you cross each bridge exactly once?', ['A closed route exists','An open route exists; it cannot be closed','No such route exists'],result,odd===0?'Every entry can be paired with an exit, so an Euler circuit exists.':odd===2?'An Euler trail starts at one odd vertex and ends at the other.':'A route has at most two unpaired endpoints, so more than two odd vertices makes it impossible.','For a connected graph, an Euler trail requires 0 or 2 odd-degree vertices.');}
],
'perfect-cuboid':[
 ()=>{const a=R(2,16),b=R(2,16),c=R(2,16),x=Math.hypot(a,b,c);return N('A rectangular prism has edges '+a+', '+b+', and '+c+'. Find the length of its space diagonal, the line from one corner through the box to the opposite corner, to the nearest hundredth.',x,'Square all three edge lengths, add, and take the square root: √'+(a*a+b*b+c*c)+' ≈ '+fixedHundredth(x)+'.',square);},
 ()=>{const [a,b,c]=pick([[44,117,240],[85,132,720],[140,480,693],[160,231,792]]),k=R(1,8),lengths=[a*k,b*k,c*k],sum=a*a+b*b+c*c;return C('The box with edges '+lengths.join(', ')+' has integer face diagonals. Is it a perfect cuboid?',['Yes, face diagonals are enough','No, its space diagonal is not an integer','No, all perfect cuboids must have square faces'],'No, its space diagonal is not an integer','The space diagonal is '+k+'√'+sum+'. The square root is irrational, and a perfect cuboid needs all four diagonals to be integers.',square);}
],
'egyptian-fractions':[
 ()=>{const k=R(2,16);return N('Complete this identity with the missing denominator: 4/'+3*k+' = 1/'+k+' + 1/'+4*k+' + 1/d. Enter d.',12*k,'Use common denominator '+12*k+': the left numerator is 16, and the first two right numerators are 12 and 3. The remaining fraction is 1/'+12*k+'.',undefined,0);},
 ()=>{const k=R(2,15),t=12*k;return C('Which three different fractions with 1 on top add to 4/'+3*k+'?',['1/'+k+' + 1/'+4*k+' + 1/'+t,'1/'+k+' + 1/'+5*k+' + 1/'+t,'1/'+k+' + 1/'+4*k+' + 1/'+(t+k)],'1/'+k+' + 1/'+4*k+' + 1/'+t,'With common denominator '+t+', the correct sum is (12 + 3 + 1)/'+t+' = 4/'+3*k+'.');}
],
'twin-prime-gaps':[
 (()=>{const isPrime=n=>n>1&&Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,i)=>i+2).every(d=>n%d);const primes=Array.from({length:649},(_,i)=>i+2).filter(isPrime);return ()=>{const i=R(0,primes.length-2),a=primes[i],b=primes[i+1];return N('Find the size of the prime gap from '+a+' to the next prime, '+b+'.',b-a,b+' − '+a+' = '+(b-a)+'.','Gap = later prime − earlier prime.',0);};})(),
 (()=>{const isPrime=n=>n>1&&Array.from({length:Math.max(0,Math.floor(Math.sqrt(n))-1)},(_,i)=>i+2).every(d=>n%d);const starts=Array.from({length:198},(_,i)=>6*i+11).filter(n=>isPrime(n)&&isPrime(n+2));return ()=>{const n=pick(starts),a=n+' and '+(n+2),wrong=[(n+2)+' and '+(n+4),(n+4)+' and '+(n+6),(n-2)+' and '+n];return C('Which pair near '+n+' consists of two prime numbers exactly 2 apart?',[a,...wrong],a,n+' and '+(n+2)+' are both prime and differ by exactly 2. Each other pair includes a multiple of 3.');};})()
],
'collatz':[
 ()=>{const n=R(2,80),v=n%2?3*n+1:n/2;return N('Starting at '+n+', what is the next Collatz term?',v,n+' is '+(n%2?'odd, so multiply by 3 and add 1.':'even, so divide by 2.'),'For even n use n/2; for odd n use 3n + 1.',0);},
 ()=>{const n=R(3,40);let x=n,steps=0,trace=[n];while(x!==1){x=x%2?3*x+1:x/2;trace.push(x);steps++;}return N('Starting at '+n+', how many steps does it take to reach 1 for the first time? Count each application of a rule as one step.',steps,trace.length<=13?trace.join(' \u2192 ')+'. Count one transition per arrow.':'Alternating the two rules as applicable reaches 1 after '+steps+' transitions.','For even n use n/2; for odd n use 3n + 1.',0);}
],
'goldbach-conjecture':[
 ()=>{const p=pick([3,5,7,11,13,17,19,23,29,31]),q=pick([5,7,11,13,17,19,23,29,31,37]);return N('A Goldbach pair is '+p+' and '+q+'. What even number do these two primes add to?',p+q,p+' + '+q+' = '+(p+q)+'.',undefined,0);},
 ()=>{const n=pick([16,18,20,22,24,26,28,30,32,34,36,38,40,42]);const P=x=>x>1&&Array.from({length:Math.max(0,Math.floor(Math.sqrt(x))-1)},(_,i)=>2+i).every(k=>x%k!==0);const p=Array.from({length:n/2},(_,i)=>i+1).find(i=>P(i)&&P(n-i)),q=n-p,a=p+' + '+q;return C('Which sum uses two prime numbers to make '+n+'?',[a,'1 + '+(n-1),'4 + '+(n-4)],a,'Only '+a+' uses two primes. One is not prime, and 4 is composite.');}
],
'divisor-sums':[
 ()=>{const n=R(6,45),d=Array.from({length:n-1},(_,i)=>i+1).filter(x=>n%x===0),sum=d.reduce((a,b)=>a+b,0);return N('Add all the positive factors except the number itself, for '+n+'.',sum,'The proper divisors are '+d.join(', ')+'. Their sum is '+sum+'.','A proper divisor divides the number exactly but is not the number itself.',0);},
 ()=>{const n=pick([8,10,12,16,18,20,24,28,30,35,36,40,42,45,48,56,60]),sum=Array.from({length:n-1},(_,i)=>i+1).filter(x=>n%x===0).reduce((a,b)=>a+b,0),ans=sum===n?'Perfect':sum<n?'Deficient':'Abundant';return C('Classify '+n+' by the sum of its proper divisors.',['Perfect','Deficient','Abundant'],ans,'The proper-divisor sum is '+sum+', '+(sum===n?'equal to':sum<n?'less than':'greater than')+' '+n+'.','A number is perfect, deficient, or abundant according as its proper-divisor sum is equal to, less than, or greater than itself.');}
],
'ulam-spiral':[
 ()=>{const n=R(2,12);return N('The Ulam spiral begins with 1 in the centre. What is the largest number in the central '+(2*n+1)+' by '+(2*n+1)+' square?',(2*n+1)**2,'The square contains '+(2*n+1)**2+' cells filled by consecutive integers from 1.','A square of side length s contains s\u00b2 cells.',0);},
 ()=>{const n=R(3,15);return N('How many new cells are filled when an Ulam spiral grows from a '+(2*n-1)+' by '+(2*n-1)+' square to a '+(2*n+1)+' by '+(2*n+1)+' square?',8*n,'Subtract the squares of the side lengths to get '+8*n+'.','New layer = outer square area \u2212 inner square area.',0);}
]
};
Object.assign(globalThis.FPLQuizBank ||= {}, mathBank);

})();
