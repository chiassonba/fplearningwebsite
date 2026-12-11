(() => {
'use strict';
// Shared, original FPLab picture clues. A common silhouette and scale help
// young readers recognize the same object across activities and devices.
const ink='#203b58', sky='#a5d9f2', blue='#4789c5', green='#73ba88',
      red='#e86d74', honey='#ffd17d', purple='#b7a1e4', cream='#fff0ce',
      white='#fffdf6', brown='#ab7253', grey='#a6b9cc';
const p=(d,f='none',s=ink,w=3.3)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const c=(x,y,r,f,s=ink,w=3.3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const e=(x,y,rx,ry,f,s=ink,w=3.3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
const b=(x,y,w,h,r,f,s=ink,sw=3.3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
function face(mouth,paint=honey){return c(60,55,38,paint)+c(46,49,3,ink,'none')+c(74,49,3,ink,'none')+p(mouth);}
function cup(f,handle){return p(handle,'none',ink,7)+p('M31 40h47l-4 37q-1 9-10 9H45q-10 0-11-9z',f)+e(54.5,40,23.5,6,cream);}
function animal(ears,f,snout){return ears+c(60,59,29,f)+c(49,54,3,ink,'none')+c(71,54,3,ink,'none')+snout+p('M54 72q6 5 12 0','none',ink,2.3);}
const art={
 fan:c(60,44,34,sky)+c(60,44,30,'none',blue,2)+p('M61 42q-27 4-24-13 3-11 15-8 11 3 9 21M63 43q13-23 26-14 9 7 2 15-8 10-28-1M60 47q22 14 13 23-9 8-18 2-8-6 5-25',blue,ink,2)+c(61,44,5,honey)+p('M57 78v14h8V78m-17 14h26q8 0 10 8H37q2-8 11-8z',blue),
 pan:p('M80 50l24-22q5-5 9 0t-1 9L88 62z',brown)+p('M17 58q1 34 34 35 35 1 40-34z',grey)+e(54,58,37,18,ink)+e(54,58,30,12,grey,sky,2.3)+p('M32 59q12-8 24-5','none',white,2.5)+c(101,34,2,honey,'none'),
 map:p('m13 28 29-9 38 13 27-10v64l-27 10-38-13-29 9z',cream)+p('M42 19v64m38-51v64','none',brown,2)+p('m19 68 11-12 11 2 22 15 17-5 17-15','none',blue,4)+p('m91 48 11 11m0-11L91 59','none',red,4)+p('M18 36l13-4 5 7-8 11-10 3zm34 0 15 5 6 12-10 5-10-5z',green,'none'),
 mat:p('M28 37h64l15 43H13z',green)+p('M34 44h52l8 29H24z','none',cream,4)+p('M37 53h46m-49 10h52','none',ink,3),
 tap:p('M17 79V53q0-16 16-16h52q15 0 15 14v11H81V51H36v28z',sky)+p('M61 37V20m-15 0h30','none',ink,6)+p('M22 56q0-10 13-11h51','none',white,3)+p('M90 70q-11 13-9 19 3 11 13 8 13-4-4-27z',blue),
 nap:p('M16 37v60m87-32v32M16 82h87V70H16z',brown)+p('M19 59h21q9 0 11 11H19z',white)+c(41,57,9,honey)+p('M49 63q7-10 20-8l31 6v10H50z',purple)+p('M41 57h4m23-27h10l-10 10h10m8-27h13L86 27h13','none',ink,2.8),
 apple:p('M59 38C30 21 13 42 24 69q13 34 35 21 22 13 36-21 11-29-15-34-10-2-21 3z',red)+p('M59 39q-5-16 4-26','none',brown,4)+p('M61 29q10-18 28-14-4 16-28 14z',green)+p('M38 47q-6 6-4 13','none',white,3.5),
 sun:p('M60 9v12m0 68v12M14 55h12m68 0h12M27 23l10 10m46 44 10 10m0-64L83 33M37 77 27 87','none',honey,7)+c(60,55,27,honey,brown,3),
 nest:e(60,72,43,26,brown)+e(60,63,40,15,'#774732')+e(42,59,11,17,sky)+e(63,54,12,19,cream)+e(81,60,10,15,white)+p('M20 69q22 23 44 25m-27-25 43 18m-21-16 35 10M32 82l11 10m44-16 10 5','none',honey,3),
 'jelly beans':p('M24 68c-20-10-4-41 17-34 18 6 11 16 4 21-5 4-10 20-21 13z',purple)+p('M61 52c-13-11-4-35 11-37 14-2 22 12 17 22-6 10-12 22-28 15z',green)+p('M56 82c-7-13 18-31 31-29 13 2 17 14 7 21-11 8-30 22-38 8z',red)+p('M28 42q-8 4-7 12m47-29 7-3m-11 51 7-5','none',white,3),
 nail:p('m22 77 58-50 8 9-58 50-13 3z',grey)+p('M75 18 97 42l-7 7-22-24z',grey)+p('M27 78 79 34','none',white,2),
 net:p('m34 49-12 47','none',brown,7)+e(66,39,36,20,sky)+p('M32 47l13 41q28 7 54-48M35 55q25 16 57 1M42 70q21 14 41 1M52 55l4 34m16-29-4 27','none',ink,2.7),
 tent:p('m17 87 29-59h35l26 59z',honey)+p('m81 28 26 59H59z',red)+p('m46 28 13 59H17z',green)+p('M29 87l14-34 7 34z',cream),
 pen:p('m27 78 56-55 15 15-56 56-19 4z',blue)+p('m78 28 9-9q5-4 12 2l5 5q4 4 0 10l-10 9z',sky)+p('m28 78 13 14-18 6z',cream)+p('m92 44-24 24','none',white,2.5),
 jam:b(33,34,54,59,10,red)+b(28,22,64,17,5,purple)+b(37,47,46,34,4,cream)+p('M52 59q8-7 16 0 3 9-8 17-11-8-8-17z',red,ink,1.6)+p('M60 59q2-7 8-7m-8 7q-4-8-9-7','none',green,2.8),
 juice:b(34,35,51,54,5,honey)+p('m34 35 7-13h41l3 13m-17 0 8-22 16-6','none',ink,4)+c(59,59,12,red)+p('M59 48q5-6 10-4','none',green,3),
 sip:p('M39 82q-15-12-15-28 0-27 27-30 21 0 26 14l7 8-10 4v9l-13 2v19',honey)+p('M74 56l24 5m-10 2v23','none',ink,3)+b(78,69,27,24,4,sky)+c(66,44,2.4,ink,'none'),
 dip:p('M30 65q6 27 30 27t30-27z',blue)+e(60,64,30,12,cream)+p('M64 64 76 23l22 9-24 38z',honey)+p('M72 62l15-26','none',brown,2),
 fin:p('M52 70q2-36 39-49-15 19-13 49z',grey)+p('M9 73q8-5 17 0t17 0 17 0 17 0 17 0 17 0v17H9z',sky),
 lid:p('M22 75q12-26 38-26t38 26z',grey)+p('M53 48V36h14v12M19 77h82','none',ink,4)+p('M35 67q10-9 26-12','none',white,3),
 kit:b(21,33,78,52,9,purple)+p('M48 32v-9h24v9','none',ink,5)+p('M22 55h76m-45-3h14v9H53z',honey)+p('M36 72h48','none',white,3),
 lip:p('M21 57q15-11 26-17 6-2 13 4 8-5 14-3 16 7 25 16-12 18-38 18-24 0-40-18z',red)+p('M21 57q20 6 41 6 20 0 37-6','none',ink,2)+p('M53 68h15','none',white,2),
 dot:c(60,55,23,purple),
 mop:p('M66 65l23-47','none',brown,8)+p('M54 59q15 0 25 12L72 90l-14-4-13 5-16-7z',sky)+p('m51 66-8 14m17-12-6 15m15-11-5 12','none',blue,2.5),
 top:p('M55 37V22h10v15M28 52q32-27 64 0-10 22-32 37Q38 74 28 52z',red)+e(60,52,32,9,honey)+p('M19 82q7 9 21 10m43 0 17-9','none',blue,3),
 cup:cup(sky,'M78 47q25-7 20 11-3 8-21 8'),
 mug:cup(purple,'M78 47q30-7 24 15-5 10-25 9')+p('m55 54 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z',honey,ink,1.4),
 rug:p('m20 35 87 6-9 40-87-6z',purple)+p('M22 49l83 5m-87 6 84 6m-88 4 86 6M22 35l2-7m12 8 2-7m14 8 2-7m14 9 2-7m14 8 2-7m17 8 2-7M16 76l-2 7m16-6-2 7m15-6-2 7m15-6-2 7m15-6-2 7m15-6-2 7m15-6-2 7','none',ink,2.6),
 bed:p('M17 39v55m85-23v23M17 84h85V71H17z',brown)+p('M19 65q25-17 34 6H19z',white)+p('M49 59h45q8 0 8 12H45z',blue),
 web:p('M20 23l80 64m0-64L20 87m40-76v88M10 55h100M21 55q19-9 17-20 21 3 22-15 4 16 22 15-3 14 18 20-22 7-18 19-21-2-22 16-2-19-22-16 1-14-17-19zM42 55q12-3 9-7 9 0 9-10 0 10 9 10-2 5 9 7-11 3-9 8-9 0-9 9 0-9-9-9 2-5-9-8z','none',blue,2.6),
 wet:p('M20 54q9-30 40-30t40 30q-15-8-26 1-16-9-29 0-13-7-25-1z',purple)+p('M60 55v28q0 9 9 9 8 0 8-7','none',ink,4)+p('M28 13l-5 9m35-12-5 9m36-3-5 9m22 34-5 9m-77 3-5 9','none',blue,4),
 peg:p('M27 74 56 47 83 22l12 12-25 30-28 22z',brown)+p('M23 64 56 42 78 16l13 9-24 29-31 25z',honey)+c(58,52,8,grey)+c(58,52,3,honey),
 cat:animal(p('M33 52l1-29 22 14m31 13-1-27-22 14',honey),'#e8a866',p('m56 63 8 0-4 4z',red,ink,1.5)+p('M35 61l10 3m30 0 10-3','none',ink,1.8)),
 pig:animal(p('M34 46l-6-24q15-4 24 15m34 8 6-23q-15-4-24 15',red),'#faaaba',e(60,66,13,9,red)+c(55,66,2,ink,'none')+c(65,66,2,ink,'none')),
 dog:animal(p('M43 35Q15 23 18 64q3 15 17 1m42-30q24-12 26 22-2 19-16 8',brown),honey,e(60,65,6,4,ink,'none')),
 frog:c(42,41,14,green)+c(78,41,14,green)+e(60,61,34,23,green)+c(42,41,6,white)+c(78,41,6,white)+c(43,41,3,ink,'none')+c(77,41,3,ink,'none')+p('M47 66q13 11 26 0','none',ink,2.6),
 fish:p('M29 54q25-39 60-3l17-15v43L89 62Q57 93 29 54z',blue)+p('m52 73 11 11 14-16','none',ink,2.5)+c(45,52,4,white)+c(45,52,1.7,ink,'none')+p('M61 47q7 8 1 17','none',sky,3),
 fox:p('M26 25l29 17h12l27-17-4 44-30 17-30-17z', '#e79a54')+p('M30 62q16-1 30 16 13-18 30-16l-3 13-27 12-27-12z',cream,ink,2.5)+c(47,59,3,ink,'none')+c(73,59,3,ink,'none')+e(60,79,6,4,ink,'none'),
 bat:p('M59 82 47 68Q32 52 14 65q0-29 30-30l9 9 1-14 8 10 8-10 1 14 9-9q29 1 30 30-19-14-32 3L63 82z',purple)+c(57,52,2.7,ink,'none')+c(67,52,2.7,ink,'none'),
 sad:face('M45 72q15-16 30 0')+p('M77 53q-7 10-2 14 8 3 7-5z',blue,'none'),
 mad:face('M46 72q14-14 28 0',red)+p('M40 40l14 5m27-5-14 5','none',ink,4),
 hot:face('M45 68q15-5 30 0',red)+p('M90 37q11 13 16 2 2-8-6-16z',sky)+p('M47 73h24l-6 12H53z',red),
 moon:p('M80 24c-18 4-28 18-25 36 4 15 17 23 34 21-10 11-30 14-46 4-22-14-25-44-7-62 10-10 30-11 44 1z',honey)+p('m89 24 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z',white,ink,2),
 milk:p('M37 32 49 18h30l9 14v55H37z',white)+p('M37 33h51M49 18l10 15v54m0-40h29v23H59z',sky),
 plant:p('M39 70h43l-6 27H44z',brown)+p('M60 70V28','none',ink,3)+p('M60 42q-22 4-25-24 27 0 25 24zm0 12q3-22 29-21-2 25-29 21zm-1 11q-21 6-28-15 1 0 9-1 18-1 19 16z',green),
 plug:p('M45 31v18m30-18v18m-14 31v14q0 11 13 11h15','none',ink,7)+p('M35 49h50v14q0 17-25 20-25-3-25-20z',blue)+p('M44 60h31','none',sky,2.5),
 flag:p('M29 93V22','none',ink,5)+p('M31 24q17-10 34 0 15 7 31-2v36q-17 10-33 2-19-9-32 0z',red),
 drum:e(60,39,32,13,cream)+p('M28 39v34q0 16 32 16t32-16V39q-33 19-64 0z',red)+p('M35 53l14 31 11-26 13 26 13-31M38 13l33 22m11-24L48 34','none',ink,3),
 bus:b(17,34,88,45,9,honey)+b(24,43,66,19,3,sky)+p('M46 43v19m24-19v19m20-17 10 2v15H90','none',ink,2.4)+c(36,80,9,ink)+c(84,80,9,ink)+c(36,80,3,grey,'none')+c(84,80,3,grey,'none'),
 bug:e(60,62,23,26,red)+c(60,35,12,ink)+p('M60 48v39M51 25l-6-8m24 8 6-8M37 55l-13-7m14 18-14 1m19 10-10 11m50-33 12-7m-13 18 14 1M77 77l10 11','none',ink,2.6)+c(49,57,4,ink,'none')+c(71,57,4,ink,'none')+c(49,73,4,ink,'none')+c(71,73,4,ink,'none'),
 pin:p('m47 53-19 31 29-21','none',ink,3)+p('m45 32 10-10 34 29-10 10-11-2-11 11-21-17 11-12z',red),
 bin:p('M32 40h56l-5 52H37z',grey)+b(27,30,66,11,4,blue)+p('M49 29v-9h22v9m-26 24 3 27m12-27v27m15-27-3 27','none',ink,2.8),
 bag:p('M32 43h56l9 46H23z',purple)+p('M46 43v-9q0-10 14-10t14 10v9','none',ink,5)+p('M29 57h62','none',white,2.8),
 cap:p('M20 64q2-35 42-35 23 0 31 25v13H20z',blue)+p('M62 62q38-2 49 13-17 12-48 1L49 67z',sky)+p('M62 29q-7 17 0 32','none',ink,2),
 hat:e(60,70,45,11,purple)+p('M30 67l5-20q2-15 25-15t25 15l5 20q-30 9-60 0z',honey)+p('M32 59q31 8 56 0','none',red,7),
 pot:p('M29 53h62l-5 30q-2 8-11 8H45q-8 0-10-8z',red)+p('M29 60H18m73 0h12M28 50h64m-67 0q16-15 35-15t35 15M54 35v-9h12v9','none',ink,4),
 log:p('M23 53 86 29q21-4 18 31L48 85z',brown)+e(32,68,19,19,cream)+e(32,68,11,11,honey,brown,2.4)+p('m50 60 45-19m-46 34 48-20','none',ink,2.1),
 jet:p('M12 59l38-9 12-23h12l-5 21 27-4 13 7q5 6-3 10l-43 3-18 20-14 1 11-19-21 1z',sky)+p('M92 49l11 4m-85 9 19-5','none',blue,2.8),
 red:b(29,24,62,62,11,red),
 cut:p('m43 63 42-38 10-2-5 10-35 44m-10-20-5-18 11 7 10 15','none',ink,4)+c(34,73,12,red)+c(53,80,10,purple)+p('M77 48l25 13-4 12-30-15','none',blue,2.8)
};

Object.assign(art,{
 ant:p('M33 46 22 31m13 31L17 63m33-18-4-20m4 42-5 24m18-44 13-24m-9 44 15 22m-54-39-10-9m9 9-12-1','none',ink,3)+c(31,55,12,brown)+c(53,55,14,red)+e(79,55,20,15,brown)+c(27,53,2,ink,'none'),
 ax:p('M46 80l31-51 9 6-29 53z',brown)+p('m73 29 7-12 27 15q-6 19-20 26L67 42z',grey)+p('m102 32-15 22','none',white,3),
 fire:p('M63 14q22 33 15 43 12-9 13-23 22 35 3 53-16 18-43 13-36-6-35-33 1-20 20-36-5 20 2 27 31-27 25-44z',red)+p('M55 55q25 11 23 27-1 15-15 16-21 0-23-15-2-13 15-28z',honey),
 flower:p('M60 97V54m0 23q-21-17-32-8 3 17 32 14m0-9q19-18 32-7-5 17-32 13','none',green,4)+c(48,35,14,purple)+c(72,35,14,purple)+c(60,20,14,purple)+c(60,52,14,purple)+c(60,35,11,honey),
 fork:p('M40 19v30q0 16 12 18v29h16V67q12-2 12-18V19m-27 0v25m14-25v25','none',grey,6)+p('M43 64q11 8 34 0','none',ink,2),
 foot:p('M32 76q-7 22 10 22 16 3 26-11l15-28q11-21-5-23-21-10-30 10z',honey)+e(85,22,8,11,honey)+e(71,24,6,9,honey)+e(59,27,5,8,honey)+e(49,32,4.5,7,honey)+e(39,39,4.5,6,honey),
 mushroom:p('M52 54h18l7 35q-18 14-34 0z',cream)+p('M14 56q5-40 46-40 39 0 46 40-45 23-92 0z',red)+c(45,37,6,white,'none')+c(67,28,7,white,'none')+c(83,44,6,white,'none'),
 mouse:animal(c(37,31,15,grey)+c(83,31,15,grey)+c(37,31,8,red,'none')+c(83,31,8,red,'none'),grey,c(60,66,5,red)+p('M31 59l14 4m-15 5 14 0m31-5 14-4m-13 9h14','none',ink,2)),
 rat:animal(c(41,31,12,grey)+c(79,31,12,grey)+p('M84 89q21 4 24-18','none',red,4),grey,p('m48 65 12 12 12-12z',cream)+c(60,75,4,red,ink,2)),
 turtle:e(58,64,29,20,green)+c(93,62,10,green)+c(97,59,2.4,ink,'none')+p('M31 63q2-32 26-34 28-1 29 34z',brown)+p('m53 32 14 13-9 17m-20-17 15-13m14 13 13 2m-39 33-7 11m41-11 7 11','none',ink,3),
 soap:b(29,51,59,37,11,purple)+p('M40 64h38','none',white,3)+c(74,31,12,sky)+c(90,22,7,white)+c(40,34,8,sky),
 sock:p('M43 19h30v39q13 13 20 21 7 20-17 20-14 0-37-18-8-6-5-14 3-10 9-17z',purple)+p('M43 32h30m-30 9h30m-7 25q0 18 16 24','none',white,3),
 'sailboat':p('M23 74h74l-13 17H36z',brown)+p('M58 21v52','none',ink,3)+p('m57 26-5 40H29zm6 3 6 37h25z',white)+p('M18 98q9-7 19 0t19 0 19 0 19 0','none',blue,3),
 notebook:b(34,19,55,73,6,blue)+p('M43 19v73m-16-55h13m-13 15h13m-13 15h13m13-23h23m-23 10h18','none',white,3),
 nose:p('M56 23q-2 24-22 49-1 11 14 9 11 14 23 0 18 0 16-12-11-25-18-48z',honey)+p('M40 77q7-2 11 4m18 0q4-5 10-4','none',brown,3),
 nine:p('M76 56q-22 12-38-3-14-13 1-30 13-15 33-5 23 11 15 45-6 29-31 36l-9-13q23-8 29-30zm-2-15q-1-15-12-15-15-1-15 12 0 10 12 10 8 0 15-7z',blue,ink,2),
 jacket:p('M45 25h30l15 7 15 47-15 5-9-27-2 40H41l-2-40-9 27-15-5 15-47z',blue)+p('M45 25l15 15 15-15m-15 15v57m-13-23h8m10 0h8','none',white,3),
 jeans:p('M42 19h36l9 77H68l-8-51-8 51H33z',blue)+p('M41 31h38M60 31v17m-11-17q-4 11-10 11m33-11q5 11 10 11','none',sky,2.7),
 jellyfish:p('M31 59q-5-36 29-36t29 36q-10 12-20 1-10 10-19 0-9 12-19-1z',purple)+p('M45 65q-15 16 0 31m15-31q-13 16 0 31m15-31q-12 17 0 31','none',blue,3.6),
 jigsaw:p('M26 36h22q-9-14 4-16 13-2 11 16h28v22q-12-8-14 5-2 11 14 11v17H62q8-13-5-15-13-1-12 15H26V70q13 5 14-6 0-12-14-7z',green),
 yam:e(60,55,35,21,brown)+p('M45 50l4 2m23-4 4 2m-13 13 4 2','none',cream,3),
 cob:e(61,53,19,35,honey)+p('M48 30l24 2m-29 9 35 2m-35 9 36 2m-34 10 33 1M54 22l-4 54m15-55 4 56','none',brown,2)+p('M61 93Q32 74 30 40q20 10 29 37 11-28 31-37-1 39-29 53z',green),
 mud:p('M36 22h43v38l18 7q10 6 7 19H29z',honey)+p('M49 22v22m-19 31q13-9 24 2 10 10 23 5 15-4 27 2v10H26z',brown)+c(89,54,4,brown,'none')+c(99,46,3,brown,'none'),
 tub:p('M25 53h71l-4 20q-4 17-18 17H46q-14 0-18-17z',sky)+p('M32 91v7m50-8 4 8M84 54V34q0-7 5-7h8','none',ink,4)+c(44,44,9,white)+c(55,33,9,white)+c(66,45,9,white),
 hug:c(44,35,12,honey)+c(75,35,12,brown)+p('M29 82V61q2-14 16-14h6l13 19 16-11 8 12-25 17-21-15v13z',blue)+p('M90 82V61q-2-14-16-14h-6L56 65 39 53l-9 12 25 19 21-15v13z',red)+p('M42 58q16 19 27 20','none',honey,6),
 pop:p('M32 51h56l-9 42H41z',red)+p('M45 53l5 39m13-39v40m13-40-5 40','none',white,4)+c(46,45,10,cream)+c(60,40,11,cream)+c(75,45,9,cream)+c(75,17,5,cream)+c(51,23,5,cream),
 leg:p('M58 23h26l-6 31-9 18-2 10 16 4q8 2 5 10H47l2-20 6-24z',honey)+p('M57 59l10 2','none',brown,2.6),
 stamp:b(17,39,87,53,5,white)+p('m18 41 40 31 42-31m-83 48 29-25m57 25L73 65','none',blue,2.5)+b(68,33,28,26,3,red)+c(82,46,5,honey,ink,2),
 bend:p('M28 94V63q0-38 37-38h29v22H65q-15 0-15 16v31z',grey)+p('M39 91V62q0-26 26-26h26','none',white,3),
 skip:p('M28 76C15 3 105 3 92 76','none',blue,4)+b(21,73,10,20,5,red)+b(89,73,10,20,5,red),
 clamp:p('M86 27H52q-23 0-23 23v12q0 22 20 22h36V72H51q-11 0-11-12v-8q0-13 12-13h34z',red)+p('M77 39v30m-11 0h22m-24 17h25','none',grey,5),
});

function car(f){return p('M16 68l8-19h11l13-18h30l13 18h10q9 1 10 12v13H16z',f)+p('M49 35h26l11 15H39z',sky)+p('M63 36v14','none',ink,2)+c(36,75,9,ink)+c(91,75,9,ink)+c(36,75,3,grey,'none')+c(91,75,3,grey,'none');}
function person(x,y,skin,shirt){return `<g transform="translate(${x} ${y})">`+c(0,-12,10,skin)+p('M-13 26V10q0-13 13-13t13 13v16z',shirt)+'</g>';}
function fruit(f,leaf=green){return c(60,58,34,f)+p('M61 24q8-15 15-10','none',brown,4)+p('M62 24q14-13 24-6-11 11-24 6z',leaf)+p('M38 51q-7 9-1 16','none',white,3);}
function bowl(f){return p('M22 53q4 41 38 41t38-41z',f)+e(60,53,38,12,cream);}
function rabbit(){return p('M47 54 42 23q-3-12 5-14 9 1 11 13l7 26m3 0 1-26q2-14 10-11 6 2 5 15l-2 26',white)+p('M50 18l5 25m21-25-2 24','none',red,3)+e(61,73,28,19,white)+c(89,76,9,white)+c(53,69,3,ink,'none')+c(72,69,3,ink,'none')+c(62,77,4,red);}
function hens(){return p('M33 68 17 50q16-4 25 10 7-12 18-13 2-21 17-24 13-2 20 14l13 5-14 5q-1 18-9 31-12 18-36 10-17-4-18-20z',cream)+p('M72 25q-5-13 4-13 5 2 6 7 9-8 12-1 2 4-2 10z',red)+p('M96 37l14 5-14 5z',honey)+c(87,36,3,ink,'none')+p('M46 70q13 12 26-4m-11 25v9m14-9v9','none',brown,3);}
Object.assign(art,{
 pear:p('M60 28q14 0 16 16 4 15 16 25 10 15-3 25-15 11-43 6-26-4-27-22 1-10 12-20 9-9 13-24 4-6 16-6z',green)+p('M60 28q-6-8 3-18','none',brown,4)+p('M61 23q11-15 26-8-8 15-26 8z',honey)+p('M40 65q-9 9-5 16','none',white,3),
 peach:fruit('#f4a17e')+p('M67 29q-10 20 0 46','none',red,3),
 tomato:c(60,59,33,red)+p('m60 31 10-15-1 13 15-1-12 10 8 8-17-4-4 12-5-14-14 7 7-12-11-5 18 1z',green,ink,2)+p('M34 56q-4 10 1 16','none',white,3),
 melon:p('M15 33q10 56 46 62 36-5 45-62z',green)+p('M22 34q10 48 39 53 29-6 38-53z',red)+p('M38 48l4 8m16-6 1 8m19-8-3 8m-23 10 2 7m11-5-1 8','none',ink,3),
 pizza:p('M63 95 19 34q40-27 82 0z',honey)+p('M24 40q38-19 72 0','none',brown,11)+p('M35 48l28 38 23-39','none',red,2.6)+c(52,50,6,red,brown,1.5)+c(72,51,6,red,brown,1.5)+c(63,68,5,red,brown,1.5),
 panda:c(37,32,13,ink)+c(83,32,13,ink)+c(60,57,32,white)+e(46,54,9,12,ink)+e(74,54,9,12,ink)+c(46,54,3,white,'none')+c(74,54,3,white,'none')+e(60,68,7,4,ink,'none')+p('M53 74q7 8 14 0','none',ink,2.8),
 penguin:p('M32 57Q27 18 60 19t28 38q18 21 9 28l-14-7q-4 16-23 16t-23-16l-14 7q-9-7 9-28z',ink)+e(60,68,20,25,white,'none')+c(48,42,4,white,'none')+c(72,42,4,white,'none')+p('m52 48 8 8 8-8z',honey,'none')+e(46,95,9,5,honey)+e(74,95,9,5,honey),
 monkey:animal(c(35,52,13,brown)+c(85,52,13,brown),brown,e(60,64,20,15,cream)+c(47,54,3,ink,'none')+c(73,54,3,ink,'none')+c(60,64,3,brown,'none')),
 alphabet:b(17,29,29,49,6,red)+b(46,29,29,49,6,blue)+b(75,29,29,49,6,green)+p('M24 63l8-21 8 21m-13-7h10m16 7V41h7q9 0 6 6-1 4-13 4 14-2 14 5 0 7-8 7zm43-18q-15-11-15 8 0 17 15 8','none',white,3),
 alligator:p('M16 69q12 2 23-13 4-12 14-10l6-12q10-6 16 5l3 8 27 4 4 16-24 10H36q-12 1-20-8z',green)+c(66,42,3,ink,'none')+p('M80 65h22m-17 1 3 6 4-6 4 5 4-5','none',white,2.6)+p('M48 75l-5 10m31-9 5 9','none',ink,4),
 animal:`<g transform="translate(-20 -14) scale(.82)">`+animal(p('M33 52l1-29 22 14m31 13-1-27-22 14',honey),'#e8a866',p('m56 63 8 0-4 4z',red,ink,1.5))+`</g><g transform="translate(40 28) scale(.68)">`+animal(p('M43 35Q15 23 18 64q3 15 17 1m42-30q24-12 26 22-2 19-16 8',brown),honey,e(60,65,6,4,ink,'none'))+'</g>',
 astronaut:p('M33 92V72q0-14 14-14h26q14 0 14 14v20z',white)+c(60,46,28,grey)+b(39,31,42,32,13,blue)+p('M45 43q0-6 8-7m1 39h12m-5 4v7','none',white,3)+p('M39 86h42','none',red,3),
 tiger:animal(c(39,30,11,brown)+c(81,30,11,brown),'#ed9b53',e(60,66,18,11,cream)+c(60,65,4,ink,'none')+p('M58 32v12m-12-9 4 8m21-8-4 8M34 52l9 5m43-5-9 5','none',ink,3)),
 tooth:p('M35 28q12-13 25-5 15-8 25 5 17 15 7 39l-8 26q-5 12-11 0l-8-20q-4-8-9 0l-9 20q-6 12-12 0l-8-26q-10-24 8-39z',white)+p('M41 42q15-14 31-6','none',grey,3),
 taco:p('M19 67q5-36 42-35t39 35z',green)+c(44,45,6,red)+c(69,43,6,red)+c(87,53,5,red)+p('M18 76q0-29 26-34 39-6 58 36-40 29-84-2z',honey)+c(41,63,2,brown,'none')+c(61,68,2,brown,'none')+c(76,71,2,brown,'none'),
 soup:bowl(red)+p('M40 46q-5-7 0-15t0-11m19 24q-6-8 0-16t0-11m20 26q-5-7 0-14t0-11','none',grey,3),
 noodles:bowl(blue)+p('M27 53q12-17 22 2 9 14 17-2 8-14 25-4M28 57q12-14 20 0 9 13 17 1 10-12 26-4','none',honey,3)+p('M68 48l27-26m-22 28 28-24','none',brown,3),
 seal:p('M21 75q10-18 31-19 10-7 13-21 6-19 22-14 15 4 11 20-4 17-11 25 8 5 19 0-3 12-19 15-10 12-31 8-22 7-35-14z',grey)+c(85,35,3,ink,'none')+p('M94 42l7 3m-7 1 6 7M50 73q-13 6-9 14','none',ink,2.6),
 sandwich:p('M20 78 60 32l41 29v15L61 93z',cream)+p('m20 78 39-9 43-8v10l-40 14z',green)+p('M20 72 60 27l42 30-42 9z',honey)+p('m20 76 40-8 42-7','none',red,3)+p('m48 52 8-8m6 7 9-4','none',brown,2.4),
 van:p('M17 73V45q0-17 16-17h50l21 23 6 14v11H17z',purple)+b(26,36,36,19,3,sky)+p('M69 36h14l16 19H69z',sky)+c(36,76,10,ink)+c(89,76,10,ink)+c(36,76,3,grey,'none')+c(89,76,3,grey,'none'),
 cab:car(honey)+b(53,22,22,10,3,cream)+p('M51 63h6m5 0h6m5 0h6','none',ink,3),
 tag:p('m24 32 55-7 22 25-20 39-56-10z',blue)+c(84,51,5,white)+p('M88 51q32-9 19-28-12-10-12 8','none',brown,3.6),
 ham:p('M22 58q-2-22 23-28 31-9 53 15 18 18-6 36-18 15-56 5-17-4-14-28z',red)+p('M29 60q-1-16 21-21 28-7 46 14 8 10-10 22-20 11-46 3-11-4-11-18z','#fcaab1')+e(66,62,8,6,cream),
 dad:person(43,54,brown,blue)+`<g transform="translate(30 31) scale(.68)">`+person(69,57,honey,red)+'</g>',
 wag:p('M23 62q9-21 37-17l18-9 15 16 13 2-3 15-17 6-10 19h-9l1-20H47L40 94h-9l3-20z',honey)+p('M29 65q-20-10-16-25','none',brown,6)+p('M12 23 8 30m15-4-4 8','none',blue,2.8)+c(90,56,2.8,ink,'none'),
 wig:p('M28 78V52q0-29 32-29 34 0 34 29v26q-6 12-22 9-8-4-7-20l-5-20-8 20q3 16-7 20-11 4-17-9z',brown)+p('M35 52q7-4 15-14m25 1q7 9 11 15','none',honey,3)+p('M47 83v7l-10 10h45L72 90v-6','none',grey,3),
 sit:c(66,30,11,honey)+p('M63 41q15-3 18 9l-5 19-22 1v23H43V70q0-11 10-12l12-2z',blue)+p('M86 47v34H58m26 1v16m-19-17v17','none',brown,6),
 rip:p('M25 23h30l-4 13 9 8-8 11 9 11-8 17 4 10H25zM67 23h28v70H67l-4-11 9-16-8-11 8-12-9-8z',cream)+p('M34 42h12m-12 13h11m-11 14h11m28-27h13m-13 13h13m-14 14h14','none',grey,2),
 hop:rabbit()+p('M29 85q-11 0-14 11m16-3-4 7','none',blue,3),
 hen:hens(),
 pet:animal(p('M43 35Q15 23 18 64q3 15 17 1m42-30q24-12 26 22-2 19-16 8',brown),honey,e(60,65,6,4,ink,'none'))+p('M54 89h12l-6 13z',red),
 pup:`<g transform="translate(12 4) scale(.8)">`+animal(p('M43 35Q15 23 18 64q3 15 17 1m42-30q24-12 26 22-2 19-16 8',brown),honey,e(60,65,6,4,ink,'none'))+'</g>'+p('M41 80q19-8 38 0l6 18H35z',honey),
 nut:p('M47 89C19 86 24 62 40 57 49 54 54 43 58 33 64 16 88 14 95 29 103 45 91 56 78 60 68 63 67 82 54 87z',honey)+p('M34 71l24 12m-13-24 21 13m-10-23 19 13m-10-24 20 12m-12-23 18 10M42 85l38-64m-27 64 37-59','none',brown,1.9),
 crab:e(60,63,26,20,red)+p('M36 58 22 41m62 17 14-17m-62 27-17 7m17 1-12 10m60-18 17 7m-17 1 12 10','none',red,4)+p('M25 42q-16 2-11-19l10 9 8-9q8 16-7 19zm70 0q-16-3-7-19l8 9 10-9q5 21-11 19z',red)+c(49,47,5,white)+c(71,47,5,white)+c(49,47,2,ink,'none')+c(71,47,2,ink,'none'),
 clap:p('M37 83 23 58q-6-9 1-12l13 13-10-25q-3-7 4-8 4 0 7 6l8 15-5-26q0-7 6-6 5 1 6 8l5 27 6-12q7-6 10 2l-4 24-11 19z',honey)+p('m61 80 18-27 7-20q4-6 9-1l-5 17 12-15q7-3 9 3l-11 19 10-8q6 2 2 8L86 92z', '#f4ac84')+p('M72 21l7-10m7 13 14-9','none',blue,3),
 slip:p('M18 92h88l-7 8H15z',sky)+c(79,30,9,brown)+p('M71 42 60 58l19 6 12-7M63 55 42 72l-19-3m41-10 16 13 17 4m-36-29-18-7-9 4','none',purple,6)+p('m23 81 10 1m52-2 8 2','none',blue,3),
 jump:rabbit()+p('M32 80q-14-21 0-48m0 0-9 7m9-7 2 12M98 80q12-19 0-40','none',blue,3)
});
const escape=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const painted={"fan":["first",0,0,900,504],"pan":["first",300,0,900,504],"map":["first",600,0,900,504],"mat":["first",0,252,900,504],"tap":["first",300,252,900,504],"nap":["first",600,252,900,504],"penguin":["storybook-02",0,0,1200,756],"peach":["storybook-02",300,0,1200,756],"moon":["storybook-02",600,0,1200,756],"mouse":["storybook-02",900,0,1200,756],"milk":["storybook-02",0,252,1200,756],"monkey":["storybook-02",300,252,1200,756],"melon":["storybook-02",600,252,1200,756],"mushroom":["storybook-02",900,252,1200,756],"apple":["storybook-02",0,504,1200,756],"ant":["storybook-02",300,504,1200,756],"ax":["storybook-02",600,504,1200,756],"alligator":["storybook-02",900,504,1200,756],"astronaut":["storybook-03",0,0,1200,756],"tiger":["storybook-03",300,0,1200,756],"tent":["storybook-03",600,0,1200,756],"turtle":["storybook-03",900,0,1200,756],"tooth":["storybook-03",0,252,1200,756],"taco":["storybook-03",300,252,1200,756],"tomato":["storybook-03",600,252,1200,756],"sun":["storybook-03",900,252,1200,756],"sock":["storybook-03",0,504,1200,756],"soap":["storybook-03",300,504,1200,756],"soup":["storybook-03",600,504,1200,756],"seal":["storybook-03",900,504,1200,756],"bug":["storybook-08",0,0,1200,756],"pin":["storybook-08",300,0,1200,756],"bin":["storybook-08",600,0,1200,756],"bag":["storybook-08",900,0,1200,756],"pot":["storybook-08",0,252,1200,756],"log":["storybook-08",300,252,1200,756],"jet":["storybook-08",600,252,1200,756],"red":["storybook-08",900,252,1200,756],"cut":["storybook-08",0,504,1200,756],"yam":["storybook-08",300,504,1200,756],"cob":["storybook-08",600,504,1200,756],"mud":["storybook-08",900,504,1200,756],"sandwich":["storybook-04",0,0,1200,756],"sailboat":["storybook-04",300,0,1200,756],"nest":["storybook-04",600,0,1200,756],"nose":["storybook-04",900,0,1200,756],"nail":["storybook-04",0,252,1200,756],"noodles":["storybook-04",300,252,1200,756],"notebook":["storybook-04",600,252,1200,756],"net":["storybook-04",900,252,1200,756],"jelly beans":["storybook-04",0,504,1200,756],"jam":["storybook-04",300,504,1200,756],"juice":["storybook-04",600,504,1200,756],"jacket":["storybook-04",900,504,1200,756],"sip":["storybook-06",0,0,1200,756],"dip":["storybook-06",300,0,1200,756],"fin":["storybook-06",600,0,1200,756],"lid":["storybook-06",900,0,1200,756],"kit":["storybook-06",0,252,1200,756],"lip":["storybook-06",300,252,1200,756],"dot":["storybook-06",600,252,1200,756],"mop":["storybook-06",900,252,1200,756],"top":["storybook-06",0,504,1200,756],"cup":["storybook-06",300,504,1200,756],"mug":["storybook-06",600,504,1200,756],"rug":["storybook-06",900,504,1200,756],"fish":["storybook-01",0,0,1200,756],"frog":["storybook-01",300,0,1200,756],"fox":["storybook-01",600,0,1200,756],"foot":["storybook-01",900,0,1200,756],"fork":["storybook-01",0,252,1200,756],"fire":["storybook-01",300,252,1200,756],"flower":["storybook-01",600,252,1200,756],"pig":["storybook-01",900,252,1200,756],"pear":["storybook-01",0,504,1200,756],"pizza":["storybook-01",300,504,1200,756],"pen":["storybook-01",600,504,1200,756],"panda":["storybook-01",900,504,1200,756],"slip":["storybook-11",0,0,900,504],"jump":["storybook-11",300,0,900,504],"nine":["storybook-11",600,0,900,504],"alphabet":["storybook-11",0,252,900,504],"animal":["storybook-11",300,252,900,504],"jigsaw":["storybook-11",600,252,900,504],"jeans":["storybook-05",0,0,1200,756],"jellyfish":["storybook-05",300,0,1200,756],"cat":["storybook-05",900,0,1200,756],"dog":["storybook-05",0,252,1200,756],"bat":["storybook-05",300,252,1200,756],"hat":["storybook-05",600,252,1200,756],"rat":["storybook-05",900,252,1200,756],"cap":["storybook-05",0,504,1200,756],"bed":["storybook-07",0,0,1200,756],"web":["storybook-07",300,0,1200,756],"wet":["storybook-07",600,0,1200,756],"peg":["storybook-07",900,0,1200,756],"sad":["storybook-07",0,252,1200,756],"mad":["storybook-07",300,252,1200,756],"hot":["storybook-07",600,252,1200,756],"plant":["storybook-07",900,252,1200,756],"plug":["storybook-07",0,504,1200,756],"flag":["storybook-07",300,504,1200,756],"drum":["storybook-07",600,504,1200,756],"bus":["storybook-07",900,504,1200,756],"tub":["storybook-09",0,0,1200,756],"hug":["storybook-09",300,0,1200,756],"pop":["storybook-09",600,0,1200,756],"leg":["storybook-09",900,0,1200,756],"stamp":["storybook-09",0,252,1200,756],"bend":["storybook-09",300,252,1200,756],"skip":["storybook-09",600,252,1200,756],"clamp":["storybook-09",900,252,1200,756],"van":["storybook-09",0,504,1200,756],"cab":["storybook-09",300,504,1200,756],"tag":["storybook-09",600,504,1200,756],"ham":["storybook-09",900,504,1200,756],"dad":["storybook-10",0,0,1200,756],"wag":["storybook-10",300,0,1200,756],"wig":["storybook-10",600,0,1200,756],"sit":["storybook-10",900,0,1200,756],"rip":["storybook-10",0,252,1200,756],"hop":["storybook-10",300,252,1200,756],"hen":["storybook-10",600,252,1200,756],"pet":["storybook-10",900,252,1200,756],"pup":["storybook-10",0,504,1200,756],"nut":["storybook-10",300,504,1200,756],"crab":["storybook-10",600,504,1200,756],"clap":["storybook-10",900,504,1200,756]};
const pictureFolder=new URL('./literacy-pictures/',document.currentScript.src);
function paintedCard(key,label,decorative){
 const [pack,x,y,w,h]=painted[key];
 const src=escape(new URL(pack+'.webp',pictureFolder).href);
 return '<svg class="fpl-literacy-art fpl-painted" xmlns="http://www.w3.org/2000/svg" viewBox="'+x+' '+y+' 300 252" width="300" height="252" focusable="false" '+(decorative?'aria-hidden="true"':'role="img" aria-label="'+escape(label||key)+'"')+'><image href="'+src+'" width="'+w+'" height="'+h+'"/></svg>';
}
function svg(word, {label,decorative=false,vectorOnly=false}={}) {
  const key=String(word??'').trim().toLowerCase();
  if (!vectorOnly && Object.hasOwn(painted,key)) return paintedCard(key,label,decorative);
  if (!Object.hasOwn(art,key)) return '';
  return '<svg class="fpl-literacy-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 110" width="120" height="110" focusable="false" '+(decorative?'aria-hidden="true"':'role="img" aria-label="'+escape(label||key)+'"')+'><g stroke-linecap="round" stroke-linejoin="round">'+art[key]+'</g></svg>';
}
globalThis.FPLLiteracyArt=Object.freeze({svg});
})();

