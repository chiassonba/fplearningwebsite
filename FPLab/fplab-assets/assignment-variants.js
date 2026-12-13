// Pure assignment variants for native labs whose practice controllers require a live DOM.
function assignmentVariants(lab) {
 const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const a=rand(2,12), b=rand(2,10), n=rand(2,7), x=rand(1,8), y=rand(1,7);
 const m=a+b, g=9.8, theta=rand(15,75), rad=theta*Math.PI/180;
 const question=(prompt,formula,step,value,visual,labels)=>{
  const answer=Number(value.toFixed(2));
  return {prompt:prompt+(Number.isInteger(value)?'':' Round to two decimal places.'),formula,
   explanation:step+' = '+answer+'.',answer,tolerance:0,visual,labels};
 };
 switch(lab){
 case 'angle-properties':
  return question('One angle in a linear pair is '+theta+'°. Find the other angle in degrees.','α + β = 180°','Subtract the given angle from a straight angle. 180 − '+theta,180-theta,'angle',[theta+'°','?']);
 case 'atwood-machine-lab':
  return question('An ideal Atwood machine connects '+m+' kg and '+a+' kg. Find the acceleration magnitude in m/s² using g = 9.8 m/s².','a = (M − m)g / (M + m)','Divide the unbalanced weight by the combined mass. ('+m+' − '+a+') × 9.8 / '+(m+a),b*g/(m+a),'pulley',[m+' kg',a+' kg']);
 case 'calorimetry':
  return question('How much heat in joules warms '+(10*a)+' g of water by '+b+' °C? Use c = 4.18 J/(g·°C).','Q = mcΔT','Multiply mass by specific heat and temperature change. '+10*a+' × 4.18 × '+b,10*a*4.18*b,'heat',[10*a+' g','+'+b+' °C']);
 case 'coordinate-geometry':
  return question('Find the x-coordinate of the midpoint of ('+x+', '+y+') and ('+(x+a)+', '+(y+b)+').','M = ((x₁ + x₂)/2, (y₁ + y₂)/2)','Average the two x-coordinates. ('+x+' + '+(x+a)+') / 2',x+a/2,'line',['('+x+', '+y+')','('+(x+a)+', '+(y+b)+')']);
 case 'cosine-law':
 case 'vector-cosine-law': {
  const vector=lab==='vector-cosine-law';
  return question(vector?'Two vectors of lengths '+a+' and '+b+' make a '+theta+'° angle tail to tail. Find the magnitude of their sum.':'Two sides of a triangle measure '+a+' and '+b+' cm. Their included angle is '+theta+'°. Find the opposite side in cm.',
    vector?'|u + v|² = u² + v² + 2uv cos θ':'c² = a² + b² − 2ab cos C',
    'Use degree mode and take the positive square root. √('+(a*a+b*b)+(vector?' + ':' − ')+2*a*b+' cos '+theta+'°)',Math.sqrt(a*a+b*b+(vector?2:-2)*a*b*Math.cos(rad)),vector?'vectors':'triangle',[a,b,theta+'°']);
 }
 case 'distance-time-lab':
 case 'slope-lab': {
  const speed=lab==='distance-time-lab';
  return question(speed?'At '+x+' s a cyclist has travelled '+y+' m. At '+(x+a)+' s the distance is '+(y+b)+' m. Find the average speed in m/s.':'Find the slope from ('+x+', '+y+') to ('+(x+a)+', '+(y+b)+').',speed?'v = Δd / Δt':'m = (y₂ − y₁) / (x₂ − x₁)','Divide the vertical change by the horizontal change. '+b+' / '+a,b/a,'line',['('+x+', '+y+')','('+(x+a)+', '+(y+b)+')']);
 }
 case 'double-slit':
  return question('For light of wavelength '+(400+20*a)+' nm, what path difference in nm produces bright fringe order '+n+'?','ΔL = mλ','Constructive interference needs a whole number of wavelengths. '+n+' × '+(400+20*a),n*(400+20*a),'slits',['λ = '+(400+20*a)+' nm','m = '+n]);
 case 'entropy':
  return question('At '+(250+10*a)+' K, ΔH = '+b+' kJ/mol and ΔS = '+(10*n)+' J/(mol·K). Find ΔG in kJ/mol.','ΔG = ΔH − TΔS','Convert entropy to kJ/(mol·K) before subtracting. '+b+' − '+(250+10*a)+' × '+n/100,b-(250+10*a)*n/100,'heat',['ΔH = '+b+' kJ/mol','T = '+(250+10*a)+' K']);
 case 'free-body-diagrams':
  return question('A '+a+' kg crate rests on a level floor. With no other vertical forces and g = 9.8 m/s², find the normal force in N.','ΣFᵧ = maᵧ','Vertical acceleration is zero. The normal force balances gravity. '+a+' × 9.8',a*g,'normal',['N = ?',a+' kg']);
 case 'friction-lab':
  return question('A sliding block has a normal force of '+(10*a)+' N and a kinetic friction coefficient of '+b/20+'. Find the friction magnitude in N.','Fₖ = μₖN','Multiply the coefficient by the normal force. '+b/20+' × '+10*a,b*a/2,'forces',['friction','motion']);
 case 'ideal-gas-law':
  return question('Find the pressure in kPa for '+n+' mol of ideal gas at '+(260+10*a)+' K in '+b+' L. Use R = 8.314 L·kPa/(mol·K).','PV = nRT','Isolate P by dividing by volume. '+n+' × 8.314 × '+(260+10*a)+' / '+b,n*8.314*(260+10*a)/b,'heat',[n+' mol',b+' L']);
 case 'kinematics-lab':
  return question('A cart starts at '+a+' m/s and accelerates at '+b+' m/s² for '+n+' s. Find its final speed in m/s.','v = v₀ + at','Add the change in speed to the initial speed. '+a+' + '+b+' × '+n,a+b*n,'motion',[a+' m/s',n+' s']);
 case 'linear-relations':
  return question('For y = '+a+'x + '+b+', find y when x = '+n+'.','y = mx + b','Substitute x, multiply and then add the intercept. '+a+' × '+n+' + '+b,a*n+b,'line',['(0, '+b+')','('+n+', ?)']);
 case 'net-force-lab':
  return question('A '+n+' kg cart experiences '+m+' N right and '+a+' N left. Find acceleration in m/s², positive right.','ΣF = ma','Subtract opposing forces, then divide by mass. ('+m+' − '+a+') / '+n,b/n,'forces',[a+' N',m+' N']);
 case 'pythagorean-theorem':
  return question('The legs of a right triangle measure '+a+' and '+b+' cm. Find the hypotenuse in cm.','c² = a² + b²','Add the squared legs and take the positive square root. √('+(a*a)+' + '+b*b+')',Math.hypot(a,b),'right',[a,b,'?']);
 case 'seasonal-sunlight':
  return question('At the equinox, find the Sun’s elevation in degrees at solar noon at latitude '+theta+'° N. Ignore refraction.','h = 90° − |latitude − declination|','Equinox declination is 0°. Subtract the latitude from 90°. 90 − '+theta,90-theta,'sun',[theta+'° N','δ = 0°']);
 case 'similar-triangles':
  return question('A side of length '+a+' scales to '+a*n+'. What length corresponds to a side of '+m+' in the original triangle?','a′ / a = b′ / b','Apply the same scale factor to both sides. '+m+' × ('+a*n+' / '+a+')',m*n,'similar',[a+' → '+a*n,m+' → ?']);
 case 'simple-harmonic-oscillator':
  return question('A spring has stiffness '+a*10+' N/m and stretches '+b+' cm. Find the restoring force magnitude in N.','|F| = k|x|','Convert centimetres to metres, then multiply. '+a*10+' × '+b/100,a*b/10,'spring',[a*10+' N/m',b+' cm']);
 case 'sine-law':
  return question('A triangle has A = '+theta+'°, B = 60° and side a = '+b+' cm. Find side b in cm.','a / sin A = b / sin B','Multiply both sides by sin B. '+b+' × sin 60° / sin '+theta+'°',b*Math.sin(Math.PI/3)/Math.sin(rad),'sine',[theta+'°','60°',b+' cm']);
 case 'sohcahtoa':
  return question('A right triangle has hypotenuse '+m+' cm. Find the side opposite '+theta+'° in cm.','sin θ = opposite / hypotenuse','Multiply the hypotenuse by the sine of the angle. '+m+' × sin '+theta+'°',m*Math.sin(rad),'right',[theta+'°','?',m+' cm']);
 case 'solid-measurement':
  return question('Find the volume in cm³ of a rectangular prism with dimensions '+a+' cm, '+b+' cm and '+n+' cm.','V = lwh','Multiply the base area by the height. '+a+' × '+b+' × '+n,a*b*n,'box',[a,b,n]);
 case 'solution-equilibrium':
  return question('For A ⇌ B, equilibrium concentrations are [A] = '+a/10+' M and [B] = '+b/10+' M. Calculate Kc.','Kc = [B] / [A]','Divide product concentration by reactant concentration. '+b/10+' / '+a/10,b/a,'exchange',['A '+a/10+' M','B '+b/10+' M']);
 case 'trophic-pyramids':
  return question('Producers store '+a*1000+' kJ. If '+b+'% transfers to primary consumers, how many kJ do they receive?','Energy received = energy available × transfer fraction','Divide the percentage by 100, then multiply. '+a*1000+' × '+b/100,a*10*b,'pyramid',[a*1000+' kJ',b+'%']);
 case 'vector-products':
  return question('Find the dot product of ('+a+', '+b+') and ('+x+', −'+y+').','u · v = uₓvₓ + uᵧvᵧ','Multiply corresponding components and add. '+a+' × '+x+' + '+b+' × (−'+y+')',a*x-b*y,'dot',['('+a+', '+b+')','('+x+', −'+y+')']);
 default: throw Error('Missing assignment generator for '+lab);
 }
}
