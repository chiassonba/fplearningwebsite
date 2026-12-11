(function(){
'use strict';
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[ri(0,a.length-1)];
function shuffled(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=ri(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
function mc(prompt,correct,wrong,explanation,formula){
 const pool=[...new Set(wrong)].filter(x=>x!==correct);
 const choices=shuffled([correct,...shuffled(pool).slice(0,3)]);
 return {prompt,choices,answer:choices.indexOf(correct),explanation,...(formula?{formula}:{})};
}
const num=(prompt,formula,answer,explanation,tolerance=.005)=>({prompt,formula,answer,explanation,tolerance});
const fmt=x=>Number.isInteger(x)?String(x):x.toFixed(2).replace(/0$/,'');
const vocab=[
 ['ant','a'],['bed','b'],['cat','c'],['dog','d'],['fan','f'],['goat','g'],['hat','h'],['jam','j'],['kite','k'],['log','l'],
 ['map','m'],['nest','n'],['pig','p'],['rat','r'],['sun','s'],['top','t'],['van','v'],['web','w'],['zip','z']
];
const cvc=[
 ['map','a picture that shows the way'],['tap','what you gently do to a door with one finger'],['cat','a pet that meows'],
 ['hat','something you wear on your head'],['dog','a pet that barks'],['log','a piece of a tree trunk'],['sun','the bright star in our daytime sky'],
 ['run','what you do when you move faster than a walk'],['bed','where you sleep'],['red','the colour of a ripe strawberry'],
 ['pig','a farm animal that oinks'],['wig','fake hair you can wear'],['cup','a small container you drink from'],
 ['bus','a large vehicle that takes people to school'],['pan','what you cook pancakes in'],['fan','what blows air to cool you down'],
 ['pen','something you write with that uses ink'],['hen','an adult female chicken'],['sit','what you do when you take a seat'],
 ['fin','the part of a fish that helps it swim']
];
const easyCvc=cvc.map(x=>x[0]);
const pairs=[['map','tap'],['cat','hat'],['dog','log'],['sun','run'],['bed','red'],['pig','wig'],['pan','fan'],['pen','hen']];
const letterChoices=vocab.map(x=>x[1]);
const organelles=[
 ['Nucleus','stores most of the cell’s DNA','Most of the cell’s DNA is kept in the nucleus; mitochondria and chloroplasts also contain small amounts.'],
 ['Ribosome','links amino acids to make proteins','Ribosomes read instructions from messenger RNA and build a chain of amino acids.'],
 ['Mitochondrion','makes most of the ATP during aerobic respiration','Mitochondria use energy from food molecules to make ATP during aerobic respiration.'],
 ['Chloroplast','captures light energy for photosynthesis','Chloroplasts use light energy to help make sugars.'],
 ['Cell membrane','regulates what moves into and out of the cell','The cell membrane is selectively permeable.'],
 ['Golgi apparatus','modifies, sorts, and directs proteins','The Golgi apparatus receives many proteins from the ER and sorts them for delivery.'],
 ['Cell wall','provides rigid support outside the plant cell membrane','Plant cell walls are rich in cellulose and help support the cell.'],
 ['Central vacuole','stores water and helps keep the plant cell firm','Water in a large central vacuole helps maintain turgor pressure.']
];
const phases=[
 ['Prophase','chromosomes condense and the spindle begins forming','The cell prepares to move chromosomes by condensing them and starting to assemble the spindle.'],
 ['Metaphase','chromosomes line up at the cell equator','Meta-phase: the chromosomes assemble across the middle before being pulled apart.'],
 ['Anaphase','sister chromatids separate toward opposite poles','The sister chromatids separate and move to opposite sides.'],
 ['Telophase','new nuclear envelopes form around the separated chromosome sets','Two new nuclei form as chromosomes begin to decondense.'],
 ['Cytokinesis','the cytoplasm divides to make two cells','Cytokinesis divides the cytoplasm, not the chromosomes.']
];
const ionExamples=[['sodium','Na',11,1],['magnesium','Mg',12,2],['aluminium','Al',13,3],['fluorine','F',9,-1],['chlorine','Cl',17,-1],['oxygen','O',8,-2],['nitrogen','N',7,-3],['calcium','Ca',20,2]];
const atoms=[
 ['carbon','C',6,4],['nitrogen','N',7,5],['oxygen','O',8,6],['fluorine','F',9,7],['neon','Ne',10,8],['sodium','Na',11,1],['magnesium','Mg',12,2],['aluminium','Al',13,3],['silicon','Si',14,4],['phosphorus','P',15,5],['sulphur','S',16,6],['chlorine','Cl',17,7],['argon','Ar',18,8],['calcium','Ca',20,2]
];
const molecules=[
 ['CO₂',2,0,'Linear','Double bonds each count as one region; two regions point 180° apart.',180],
 ['BeCl₂ (isolated molecule)',2,0,'Linear','Two bonding regions and no lone pairs on the central atom give a linear model.',180],
 ['BF₃',3,0,'Trigonal planar','Three bonding regions and no central lone pairs spread out in a plane.',120],
 ['BCl₃',3,0,'Trigonal planar','Each of its three bonds counts as one region and all three fit in one plane.',120],
 ['CH₄',4,0,'Tetrahedral','Four bonding regions on carbon and no lone pairs give four tetrahedral directions.',109.5],
 ['SiH₄',4,0,'Tetrahedral','Four bonding regions and no central lone pairs give a tetrahedron.',109.5],
 ['NH₃',3,1,'Trigonal pyramidal','The lone pair is part of the electron geometry but not a corner of the molecular shape.'],
 ['PH₃',3,1,'Trigonal pyramidal','Three bonded atoms and one central lone pair make the molecule trigonal pyramidal.'],
 ['H₂O',2,2,'Bent','The two lone pairs occupy two of the four electron regions; the two bonded atoms form a bent shape.'],
 ['H₂S',2,2,'Bent','Only the two bonded atoms are used to describe the molecular shape; the lone pairs affect their arrangement.']
];
const shapes=['Linear','Trigonal planar','Tetrahedral','Trigonal pyramidal','Bent'];
const alk=['meth','eth','prop','but','pent','hex','hept','oct','non','dec'];
const ratios=[
 ['2 H₂ + O₂ → 2 H₂O','H₂','O₂','H₂O',2,1,2],
 ['N₂ + 3 H₂ → 2 NH₃','N₂','H₂','NH₃',1,3,2],
 ['2 Mg + O₂ → 2 MgO','Mg','O₂','MgO',2,1,2],
 ['4 Fe + 3 O₂ → 2 Fe₂O₃','Fe','O₂','Fe₂O₃',4,3,2],
 ['2 Al + 3 Cl₂ → 2 AlCl₃','Al','Cl₂','AlCl₃',2,3,2]
];
const eqExercises=[
 ['H₂ + O₂ → H₂O','H₂O',2,'2 H₂ + O₂ → 2 H₂O'],
 ['N₂ + H₂ → NH₃','H₂',3,'N₂ + 3 H₂ → 2 NH₃'],
 ['Mg + O₂ → MgO','Mg',2,'2 Mg + O₂ → 2 MgO'],
 ['Fe + O₂ → Fe₂O₃','Fe',4,'4 Fe + 3 O₂ → 2 Fe₂O₃'],
 ['Al + Cl₂ → AlCl₃','Cl₂',3,'2 Al + 3 Cl₂ → 2 AlCl₃'],
 ['Na + Cl₂ → NaCl','NaCl',2,'2 Na + Cl₂ → 2 NaCl'],
 ['Ca + Cl₂ → CaCl₂','Ca',1,'Ca + Cl₂ → CaCl₂']
];
const atomGroups=[
 ['H₂O','H',2],['CO₂','O',2],['NH₃','H',3],['Fe₂O₃','Fe',2],['AlCl₃','Cl',3],['CaCl₂','Cl',2],['O₂','O',2],['NaCl','Na',1],['CaCO₃','O',3],['Mg(OH)₂','O',2],['Ca₃(PO₄)₂','O',8],['Ca₃(PO₄)₂','P',2]
];
const stages=phases.map(x=>x[0]);
const verbs=[
 ['The puppy ___ to hide from the thunder. Choose the verb that means “shook in fear.”','trembled',['strolled','leaped','stretched'],'Trembled gives the reader the picture of the puppy shaking.'],
 ['She ___ the huge crate over the floor. Choose the verb that means “pulled it with effort.”','dragged',['tapped','patted','skipped'],'Dragged suggests a heavy object moving along the floor.'],
 ['They ___ through the hallway to avoid being heard. Choose the verb that means “walked very quietly.”','tiptoed',['stomped','rushed','marched'],'Tiptoed tells the reader how quietly they moved.'],
 ['The goalkeeper ___ for the ball. Choose the verb that means “jumped suddenly towards it.”','lunged',['wandered','waited','crept'],'Lunged describes a sudden forward move.'],
 ['The artist ___ a tiny rose in her notebook. Choose the verb that means “made a quick drawing.”','sketched',['polished','folded','counted'],'Sketched names the kind of drawing.'],
 ['Isa ___ the cookie into small pieces. Choose the verb that means “broke it into crumbs.”','crumbled',['stirred','sipped','stacked'],'Crumbled is precise: the pieces are crumbs.'],
 ['The excited crowd ___ as the performer bowed. Choose the verb that means “clapped to show approval.”','applauded',['argued','whispered','sighed'],'Applauded names what they did and why.']
];
const precise=[
 ['walked','tiptoed','moved quietly on the toes'],['looked','glanced','looked briefly'],['ate','gobbled','ate quickly and eagerly'],
 ['said','whispered','spoke in a very quiet voice'],['moved','darted','moved suddenly and quickly'],['held','clutched','held tightly'],
 ['laughed','giggled','laughed in small bursts'],['broke','shattered','broke into many pieces'],['ran','sprinted','ran at full speed']
];
Object.assign(globalThis.FPLQuizBank ||= {}, {
 'ray-optics-bench':[
  ()=>{const f=ri(4,12),k=ri(3,6),u=k*f,d=f*u/(u-f);return num('A converging lens has a focal length of '+f+' cm. An object is '+u+' cm away. What is the real image distance in centimetres?','1/f = 1/dₒ + 1/dᵢ',d,'Rearrange to dᵢ = f dₒ/(dₒ − f) = '+f+' × '+u+'/('+u+' − '+f+') ≈ '+fmt(d)+' cm.');},
  ()=>{const f=ri(6,20),d=ri(3,5)*f;const u=pick([f/2,1.5*f,d]);const c=u<f?'Virtual and upright':u<2*f?'Real, inverted, enlarged':'Real, inverted, reduced';return mc('A converging lens has f = '+f+' cm and the object is '+u+' cm away. Which option correctly describes its image as real or virtual, upright or inverted, and enlarged or reduced?',c,['Virtual and upright','Real, inverted, enlarged','Real, inverted, reduced','Real, inverted, same size'],u<f?'Inside f the rays diverge after the lens; their backward extensions give a virtual upright image.':u<2*f?'Between f and 2f the real, inverted image forms beyond 2f and is enlarged.':'Beyond 2f the real, inverted image forms between f and 2f and is reduced.','Compare dₒ with f and 2f.');},
  ()=>{const f=ri(5,15),k=ri(3,6),u=k*f,di=f*u/(u-f),m=-di/u;return num('An object is '+u+' cm from a converging lens with f = '+f+' cm. Find the magnification. Include a minus sign if the image is upside down.','1/f = 1/d\u2092 + 1/d\u1d62; m = \u2212d\u1d62/d\u2092',m,'The image distance is f d\u2092/(d\u2092 \u2212 f) \u2248 '+fmt(di)+' cm. Then m = \u2212d\u1d62/d\u2092 \u2248 '+fmt(m)+'. The negative sign indicates inversion.');},
  ()=>{const f=ri(4,16),u=ri(2,5)*f;return mc('A single diverging lens forms an image of a real object '+u+' cm away. The focal length is −'+f+' cm. Which option correctly describes the image as real or virtual, upright or inverted, and enlarged or reduced?', 'Virtual, upright, reduced',['Real, upright, enlarged','Virtual, inverted, enlarged','Real, inverted, reduced'],'A diverging lens spreads incoming rays out. Their backward extensions meet on the object side between the lens and its nearer focus.');}
 ],
 'circuit-lab':[
  ()=>{const i=ri(2,6),r=ri(2,10),v=i*r;return num('One '+r+' Ω resistor is connected to an ideal '+v+' V source. Find its current in amperes.','V = IR',i,'I = V/R = '+v+'/'+r+' = '+i+' A.');},
  ()=>{const x=ri(3,12),y=ri(3,12),z=ri(3,12);return num('Calculate the equivalent resistance in ohms for '+[x,y,z].join(' Ω, ')+' Ω resistors in series.','Rₑq = R₁ + R₂ + R₃',x+y+z,'The same current passes through all three resistors. Add '+x+' + '+y+' + '+z+' = '+(x+y+z)+' Ω.');},
  ()=>{const r=ri(4,12),s=ri(4,12),ans=r*s/(r+s);return num('Find the total resistance, in ohms, that the battery would see for '+r+' Ω and '+s+' Ω connected in parallel.','1/Rₑq = 1/R₁ + 1/R₂',ans,'Rₑq = ('+r+' × '+s+')/('+r+' + '+s+') ≈ '+fmt(ans)+' Ω; this is less than either branch resistance.');},
  ()=>{const v=ri(3,16),i=ri(1,6),p=v*i;return num('A circuit element has '+v+' V across it and carries '+i+' A. Find the electrical power in watts.','P = VI',p,'Multiply the voltage and current: '+v+' × '+i+' = '+p+' W.');}
 ],
 'equation-balancer':[
  ()=>{const [eq,item,n,solution]=pick(eqExercises);return num('What coefficient goes before '+item+' when you balance '+eq+' with the smallest whole numbers? Enter 1 if the balanced equation shows no number in front.','Conserve atoms of each element; change coefficients only.',n,'Balanced equation: '+solution+'.',0);},
  ()=>{const [compound,element,original]=pick(atomGroups),n=ri(2,8);return num('How many '+element+' atoms are there altogether in '+n+' units of '+compound+'?','Atom count = coefficient × atoms per formula unit',n*original,'One formula unit has '+original+' '+element+' atom(s). Multiply by '+n+' to get '+(n*original)+'.',0);},
  ()=>{const [eq,item,n]=pick(eqExercises);return mc('Which change is allowed when balancing '+eq+'?','Change the coefficient of '+item,['Change a subscript in '+item,'Add a new element','Delete an atom from one formula'],'A coefficient multiplies the whole formula. Changing subscripts would turn the substance into a different formula.');},
  ()=>{const [compound,element,count]=pick(atomGroups),k=ri(3,8),wrong=k*count+pick([-1,1]);return mc('A table shows '+k+' '+compound+' and lists '+wrong+' '+element+' atom(s). Is that total correct?','No. The correct total is '+(k*count)+'.',['Yes. The entered total is right.','No. The correct total is '+(k*count+2)+'.','No. The coefficient does not affect the atom count.'],'Multiply '+k+' formula units by '+count+' atom(s) of '+element+' per formula unit.');}
 ],
 'molecule-builder':[
  ()=>{const [name,,z,val]=pick(atoms);return num('How many valence (outer-shell) electrons does a neutral '+name+' atom have in its Lewis dot symbol?','For these main-group elements, count electrons in the outer shell.',val,name+' (atomic number '+z+') has '+val+' electron(s) in its outer shell.',0);},
  ()=>{const [name,symbol,z]=pick(atoms);return num('A neutral '+name+' atom ('+symbol+') has atomic number '+z+'. How many electrons are in a complete Bohr model?','Neutral atom: number of electrons = number of protons',z,'The atomic number is the proton count. A neutral atom has '+z+' electrons to balance those protons.',0);},
  ()=>{const e=pick([['H₂',1],['Cl₂',1],['O₂',2],['N₂',3]]),n=e[1];return num('How many shared electron pairs are between the atoms in the usual Lewis structure of '+e[0]+'?','Single, double, triple bonds share one, two, three electron pairs.',n,e[0]+' has a '+['','single','double','triple'][n]+' bond in the usual Lewis structure, representing '+n+' shared pair(s).',0);},
  ()=>{const [formula,nonbond]=pick([['H₂O',2],['NH₃',1],['CH₄',0],['CO₂',0],['HF',3]]);return num('How many lone pairs are on '+(formula==='HF'?'fluorine in ':'the central atom in ')+'the usual Lewis structure of '+formula+'?','Lone pairs do not form bonds.',nonbond,'After drawing the usual bonds and completing the outer shell, '+nonbond+' pair(s) remain on the indicated atom.',0);}
 ],
 'organic-namer':[
  ()=>{const n=ri(2,10),name=alk[n-1]+'ane';return mc('Name a straight carbon chain with no rings and only single bonds, containing '+n+' carbon atoms.',name,alk.map(x=>x+'ane'),'The '+alk[n-1]+'- stem counts '+n+' carbons. A saturated open chain uses the suffix -ane.');},
  ()=>{const n=ri(2,10),h=2*n+2;return num('How many hydrogen atoms are in an unbranched '+alk[n-1]+'ane molecule with '+n+' carbons?','Alkane with no rings: CₙH₂ₙ₊₂',h,'Use 2('+n+') + 2 = '+h+' hydrogens.',0);},
  ()=>{const n=ri(4,9),position=ri(1,n-1),at=Math.min(position,n-position),end=pick(['ene','yne']),name=alk[n-1]+'-'+at+'-'+end;return mc('An open chain of '+n+' carbons has just one '+(end==='ene'?'double':'triple')+' bond between carbons '+position+' and '+(position+1)+' as counted from the left. Choose the systematic name.',name,[...Array.from({length:n-1},(_,x)=>alk[n-1]+'-'+(x+1)+'-'+end),alk[n-1]+'ane',alk[n-1]+'-'+at+'-'+(end==='ene'?'yne':'ene')],'Number the chain from the end that gives the multiple bond the lower first carbon number: '+at+'.');},
  ()=>{const n=ri(3,10),pos=ri(1,n),a=Math.min(pos,n+1-pos),stem=alk[n-1],answer=stem+'an-'+a+'-ol';return mc('An unbranched saturated '+n+'-carbon chain has one −OH on carbon '+pos+' when counted from the left. Name the alcohol.',answer,[stem+'ane',...Array.from({length:n},(_,x)=>stem+'an-'+(x+1)+'-ol'),stem+'an-'+a+'-one'],'The hydroxyl suffix is -ol. Count from the end that gives −OH the smaller number, '+a+'.');}
 ],
 'vsepr-shapes':[
  ()=>{const [formula,b,l,shape,why]=pick(molecules);return mc(formula+' has '+b+' bonding region(s) and '+l+' lone pair(s) on its central atom. Predict the molecular shape.',shape,shapes,why,'A single, double, or triple bond counts as one region. Include lone pairs when predicting the arrangement; name the molecular shape from the bonded atoms only.');},
  ()=>{const [formula,b,l,,why]=pick(molecules),total=b+l,shape=({2:'Linear',3:'Trigonal planar',4:'Tetrahedral'})[total];return mc('Choose the arrangement of all bond regions and lone pairs around the central atom in '+formula+' given '+b+' bonding regions and '+l+' central lone pairs.',shape,shapes,'There are '+total+' total regions. '+shape+' is their ideal arrangement. '+why);},
  ()=>{const [formula,b,l,shape,why,angle]=pick(molecules.filter(x=>x.length===6));return mc('The central atom of '+formula+' has '+b+' bonding regions and no lone pairs. Which is its ideal bond angle?',angle+'°',['90°','109.5°','120°','180°'],why);},
  ()=>{const [formula,b,l]=pick(molecules);return num('How many total electron regions surround the central atom of '+formula+' if it has '+b+' bonding region(s) and '+l+' lone pair(s)?','Total electron regions = bonding regions + lone pairs',b+l,'Add '+b+' and '+l+' to get '+(b+l)+'.',0);}
 ],
 'electron-cloud':[
  ()=>{const [name,s,z,q]=pick(ionExamples),mark=Math.abs(q)===1?(q>0?'+':'−'):Math.abs(q)+(q>0?'+':'−');return num('Give the total number of electrons in '+s+mark+' (atomic number '+z+').','Electron count = atomic number − signed charge',z-q,'A neutral '+name+' atom has '+z+' electrons. This ion '+(q>0?'lost ':'gained ')+Math.abs(q)+' electron(s), leaving '+(z-q)+'.',0);},
  ()=>{const [orb,d,max]=pick([['s',1,2],['p',3,6],['d',5,10],['f',7,14]]),n=orb==='s'?ri(1,7):orb==='p'?ri(2,6):orb==='d'?ri(3,6):ri(4,5);return num('What is the maximum number of electrons in the '+n+orb+' subshell?','At most two electrons per orbital.',max,'A '+orb+' subshell has '+d+' orbital(s). Multiply that count by two.',0);},
  ()=>{const [name,,z,val]=pick(atoms.slice(5,13));return num('The '+name+' atom has configuration [Ne] '+(z===11?'3s¹':'3s²')+(z>=13?' 3p'+['','¹','²','³','⁴','⁵','⁶'][z-12]:'')+'. How many electrons are in shell n = 3?','Add the 3s and 3p superscripts.',val,'The outer shell is n = 3, holding '+val+' electron(s). The [Ne] core is in lower shells.',0);},
  ()=>{const e=pick([['s','Spherical'],['p','Two lobes separated by a node through the nucleus']]);return mc('Which description best fits the region where an electron is likely to be found in a '+e[0]+' orbital?',e[1],['Spherical','Two lobes separated by a node through the nucleus','A hard ring the electron stays on','No probability distribution'],'An orbital is a probability distribution, not a fixed path. '+(e[0]==='s'?'An s orbital is spherically symmetric.':'A p orbital is commonly pictured as two lobes.'));}
 ],
 'stoichiometry-lab':[
  ()=>{const [eq,a,b,c,x,y,z]=pick(ratios),n=ri(2,9);return num(eq+'. If '+(x*n)+' mol of '+a+' react with excess '+b+', how many mol of '+c+' form?','mol product = mol known × (product coefficient / known coefficient)',z*n,'The mole ratio is '+z+' mol '+c+' per '+x+' mol '+a+'. Multiply '+(x*n)+' by '+z+'/'+x+' to get '+(z*n)+' mol.');},
  ()=>{const [eq,a,b,c,x,y,z]=pick(ratios),q=ri(2,7),more=q+ri(1,4),flip=ri(0,1),xa=x*(flip?more:q),yb=y*(flip?q:more);return mc(eq+'. Which reactant limits the reaction if you start with '+xa+' mol '+a+' and '+yb+' mol '+b+'?',flip?b:a,[a,b,'Both run out together','Neither can react'],'Divide the available moles by the coefficient: '+xa+'/'+x+' = '+(xa/x)+' and '+yb+'/'+y+' = '+(yb/y)+'. Each quotient tells you how many batches that reactant could support on its own. The smaller number identifies the reactant that runs out first.','For each reactant, divide its starting moles by the number in front of its formula.');},
  ()=>{const [eq,a,b,c,x,y,z]=pick(ratios),n=ri(2,7),more=n+ri(1,4);return num(eq+'. Start with '+(x*n)+' mol '+a+' and '+(y*more)+' mol '+b+'. How many mol of '+b+' remain when the reaction stops?','Moles left = moles started − moles consumed',y*(more-n),a+' runs out after '+n+' reaction units. That consumes '+(y*n)+' mol '+b+', leaving '+(y*more)+' − '+(y*n)+' = '+y*(more-n)+' mol.');}
 ],
 'mitosis-lab':[
  ()=>{const [name,event,why]=pick(phases);return mc('Which stage is best described by this event: “'+event+'”?',name,stages,why);},
  ()=>{const i=ri(0,phases.length-2),a=phases[i][0],b=phases[i+1][0];return mc('In the simplified teaching sequence, which stage comes after '+a.toLowerCase()+'?',b,stages,'The sequence used here is prophase → metaphase → anaphase → telophase → cytokinesis. Some stages can overlap in real cells.');},
  ()=>{const n=ri(2,12)*2;return num('A cell has '+n+' chromosomes before its DNA is copied. After the cell divides normally by mitosis, how many chromosomes are in each new cell?','For normal mitosis, each daughter cell retains the parent’s chromosome number.',n,'DNA is copied before mitosis, then sister chromatids separate so each daughter has '+n+' chromosomes.',0);},
  ()=>{const [prompt,right,wrong,why]=pick([['When do cells normally copy their nuclear DNA before mitosis?','S phase of interphase',['Anaphase','Telophase','Cytokinesis'],'S phase occurs before mitosis. It makes the sister chromatids that mitosis separates.'],['At metaphase, a duplicated chromosome is made of two what?','Sister chromatids',['New nuclei','Centrioles','Cell membranes'],'A duplicated chromosome consists of two copied chromatids linked at the centromere region.']]);return mc(prompt,right,wrong,why);}
 ],
 'cellular-model':[
  ()=>{const [name,role,why]=pick(organelles);return mc('Which structure '+role+'?',name,organelles.map(x=>x[0]),why);},
  ()=>{const [name,role,why]=pick(organelles);return mc('What does this cell structure do: '+name+'?',role,organelles.map(x=>x[1]),why);},
  ()=>{const [prompt,ans,wrong,why]=pick([['Which structure is outside the cell membrane in the plant cell?','Cell wall',['Golgi apparatus','Ribosome','Mitochondrion'],'The wall surrounds the cell membrane and gives support.'],['Which structure is found in a photosynthetic plant cell but not an animal cell?','Chloroplast',['Nucleus','Ribosome','Mitochondrion'],'Plants use chloroplasts for photosynthesis. Both typical plant and animal cells have the other structures.'],['Which pair of structures are common to ordinary plant and animal cells?','Nucleus and ribosomes',['Chloroplast and ribosomes','Cell wall and nucleus','Cell wall and chloroplast'],'Both kinds have nuclei and ribosomes. Animal cells do not have chloroplasts or cell walls.']]);return mc(prompt,ans,wrong,why);}
 ],
 'letter-sounds':[
  ()=>{const [word,l]=pick(vocab);return mc('Tap the first letter in '+word.toUpperCase()+'.',l.toUpperCase(),letterChoices.map(x=>x.toUpperCase()),word.toUpperCase()+' starts with '+l.toUpperCase()+'.');},
  ()=>{const [word,l]=pick(vocab);return mc('Which word begins with '+l.toUpperCase()+'?',word,vocab.map(x=>x[0]),'Say '+word+' slowly. Its first sound matches '+l.toUpperCase()+'.');},
  ()=>{const [word,l]=pick(vocab);return mc('Tap the lowercase (small) letter that matches '+l.toUpperCase()+'.',l,letterChoices,l.toUpperCase()+' and '+l+' are the same letter, written in two ways.');}
 ],
 'word-builder':[
  ()=>{const [word,meaning]=pick(cvc);return mc('Which word means '+meaning+'?',word,easyCvc,'Read '+word.split('').join(' • ')+' and blend the sounds to make '+word+'.');},
  ()=>{const [word,meaning]=pick(cvc),i=ri(0,2),letter=word[i],set=i===1?['a','e','i','o','u']:letterChoices;return mc('Fill in the blank to spell the word for '+meaning+': '+word.slice(0,i)+'_'+word.slice(i+1),letter,set,'Put '+letter+' in the blank to spell '+word+'.');},
  ()=>{const [a,b]=pick(pairs),[word,next]=ri(0,1)?[a,b]:[b,a];return mc('Start with '+word+'. Change the first letter to '+next[0].toUpperCase()+'. Which card has the new word?',next,easyCvc,'Keep '+word.slice(1)+'; replace '+word[0]+' with '+next[0]+' to make '+next+'.');}
 ],
 'letter-blends':[
  ()=>{const [word]=pick(cvc);return mc('Say each sound, then blend: '+word.split('').join('  •  ')+'. What word did you make?',word,easyCvc,'Slide the sounds together: '+word.split('').join(' → ')+' → '+word+'.');},
  ()=>{const [pairA,pairB]=pick(pairs),[word,match]=ri(0,1)?[pairA,pairB]:[pairB,pairA];return mc('Which word rhymes with '+word+'?',match,easyCvc.filter(x=>x!==word&&x.slice(1)!==word.slice(1)),word+' and '+match+' both end with the sounds in '+word.slice(1)+'.');},
  ()=>{const [word]=pick(cvc),right=word.split('').join(' • ');return mc('Which sequence of sounds makes '+word+'?',right,easyCvc.map(x=>x.split('').join(' • ')),right+' blends into '+word+'.');}
 ],
 'power-words':[
  ()=>{const [p,a,w,e]=pick(verbs);return mc(p,a,w,e);},
  ()=>{const [basic,better,meaning]=pick(precise);return mc('Choose a more precise word for “'+basic+'” if you mean “'+meaning+'.”',better,precise.map(x=>x[1]),'“'+better+'” tells the reader exactly what the action was like: '+meaning+'.');},
  ()=>{const [basic,better,meaning]=pick(precise);return mc('What detail does “'+better+'” add that “'+basic+'” alone doesn’t tell us?',meaning,precise.map(x=>x[2]),'“'+better+'” means '+meaning+'. The verb does the work instead of adding a lot of extra words.');}
 ]
});
})();
