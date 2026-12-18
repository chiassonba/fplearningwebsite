"""Willow Square art master. All coordinates are on a 320×200 pixel grid.
The game scales this at 3×; change the collision footprint with major scenery.
Run: python draw-square.py willow-square.png
"""
from PIL import Image,ImageDraw
import random,sys
R=random.Random(7127)
im=Image.new('RGB',(320,200),'#88ae59')
d=ImageDraw.Draw(im)
def box(x,y,w,h,c): d.rectangle((x,y,x+w-1,y+h-1),fill=c)
def poly(p,c): d.polygon(p,fill=c)
def line(p,c,w=1): d.line(p,fill=c,width=w)
def blob(x,y,w,h,c):
    # Hand-stepped silhouette; no antialiasing or vector circles.
    poly([(x+w//4,y),(x+3*w//4,y),(x+3*w//4,y+2),(x+w-3,y+2),(x+w-3,y+5),(x+w-1,y+5),(x+w-1,y+h-5),(x+w-4,y+h-5),(x+w-4,y+h-2),(x+w//4,y+h-2),(x+w//4,y+h-1),(x+3,y+h-1),(x+3,y+h-5),(x,y+h-5),(x,y+5),(x+3,y+5),(x+3,y+2),(x+w//4,y+2)],c)
def tuft(x,y,c):
    line([(x,y),(x+1,y+1),(x+1,y+3)],c); line([(x+2,y+2),(x+3,y)],c)
def flower(x,y,c):
    box(x,y+1,1,3,'#4c793f');box(x-1,y,3,2,c);box(x,y,1,1,'#ffefae')
for _ in range(110):
    x,y=R.randrange(-10,320),R.randrange(-6,200)
    blob(x,y,R.randrange(10,31),R.randrange(7,16),R.choice(['#85ae60','#80a85a','#86af61','#8ab464','#81ab5d']))
for _ in range(450):
    x,y=R.randrange(320),R.randrange(200)
    if R.random()<.7: tuft(x,y,R.choice(['#90b86b','#759e54','#92b971']))
    else: box(x,y,2,1,'#9dbe76')

# Each trail is an irregular footprint, not a layered stroke. Junctions
# share one soil mask, so their inside corners cannot leave double borders.
trail_shapes = [
 [(-2,106),(11,107),(18,108),(26,108),(33,107),(41,107),(50,105),(58,103),(67,103),(75,105),(84,107),(91,109),(101,109),(115,108),(126,107),(189,107),(201,106),(209,105),(216,105),(227,108),(234,110),(244,111),(256,108),(263,107),(270,104),(279,103),(289,103),(300,106),(307,107),(322,107),(322,128),(311,128),(300,129),(293,128),(282,126),(273,126),(266,129),(257,132),(249,133),(242,132),(233,129),(225,128),(215,127),(204,128),(191,129),(127,129),(115,130),(102,130),(94,131),(87,130),(78,128),(68,126),(59,125),(51,125),(42,126),(34,128),(27,130),(19,131),(10,130),(-2,128)],
 [(64,72),(74,72),(75,78),(74,83),(76,89),(78,94),(79,101),(83,107),(80,114),(61,115),(57,112),(59,106),(62,101),(62,96),(61,91),(63,86),(62,80)],
 [(155,64),(166,64),(168,69),(168,74),(171,79),(170,86),(176,95),(177,103),(152,106),(149,101),(153,95),(156,90),(153,84),(155,78),(154,72)],
 [(237,122),(260,122),(259,128),(258,133),(257,138),(261,143),(265,146),(271,148),(275,151),(278,157),(276,163),(265,164),(262,160),(258,157),(251,154),(246,150),(243,144),(240,139),(239,134),(238,129)],
 [(180,144),(199,143),(202,150),(200,159),(204,167),(211,177),(212,188),(211,201),(186,201),(186,191),(185,181),(180,172),(176,161),(176,151)],
]
def trail_terrain():
    from PIL import ImageFilter
    path=Image.new('L',im.size)
    pd=ImageDraw.Draw(path)
    for p in trail_shapes: pd.polygon(p,fill=255)
    rng=random.Random(1229)
    # Little cuts along the verge take bites out of the dirt, like grass regrowth.
    edge1=path.filter(ImageFilter.MinFilter(3))
    for y in range(1,199):
      for x in range(1,319):
        if path.getpixel((x,y)) and not edge1.getpixel((x,y)) and rng.random()<.12:
          pd.rectangle((x,y,x+rng.randrange(1,3),y+rng.randrange(0,2)),fill=0)
    edge1=path.filter(ImageFilter.MinFilter(3))
    edge3=path.filter(ImageFilter.MinFilter(5))
    verge=path.filter(ImageFilter.MaxFilter(5))
    for y in range(200):
      for x in range(320):
        pos=(x,y)
        if not path.getpixel(pos):
          if verge.getpixel(pos) and rng.random()<.37:
            box(x,y,1,1,rng.choice(['#8d9b60','#9b9e63','#a6a773']))
          continue
        if not edge1.getpixel(pos): c=rng.choice(['#a29666','#b5a072','#b5a072','#c0ab7a','#c6ad7d'])
        elif not edge3.getpixel(pos): c=rng.choice(['#c9af7e','#cfb181','#d4b788','#d4b788','#c7aa75'])
        else: c='#dabd8d'
        box(x,y,1,1,c)
    # Short, sparse grain clusters so footpaths still read as scenery under NPCs.
    for _ in range(620):
      x,y=rng.randrange(320),rng.randrange(1,198)
      if edge1.getpixel((x,y)) and (x+3>=320 or edge1.getpixel((x+3,y))):
        c=rng.choice(['#ceb185','#d2b68a','#e4c99a','#e6cb9d','#d4b58a'])
        box(x,y,rng.choice([1,1,2,2,3]),1,c)
        if rng.random()<.25 and edge1.getpixel((x,y+1)):box(x,y+1,1,1,c)
    # A few inset stone pairs at well worn joins, not a repeating road texture.
    for x,y in [(13,122),(35,110),(58,117),(77,123),(99,114),(155,83),(164,91),(208,114),(227,121),(247,126),(249,141),(261,151),(280,116),(305,120)]:
      box(x,y+1,4,2,'#a48f71');box(x+1,y,3,2,'#c3b396');box(x+1,y,2,1,'#e4cfaa')
      if rng.random()<.5:box(x+6,y+2,2,1,'#b09978')
trail_terrain()
# The brook is drawn behind all props. The horizontal route crosses it
# on a bridge; the south widening is park scenery rather than a route.
brook=[(-7,-2),(27,-2),(29,13),(26,23),(24,30),(28,42),(24,50),(22,62),(27,75),(31,82),(44,88),(46,96),(42,106),(39,118),(42,130),(51,141),(68,147),(84,151),(91,159),(91,169),(84,179),(63,183),(54,193),(55,202),(18,202),(13,189),(16,178),(7,169),(5,154),(10,145),(14,139),(13,130),(15,119),(21,105),(22,97),(16,89),(8,86),(4,78),(2,67),(4,54),(-1,46),(-5,35),(-3,24),(-7,16)]
def creek():
    rng=random.Random(461)
    poly([(x+3,y+2) for x,y in brook],'#315f42')
    poly(brook,'#4a7545')
    poly([(x+1 if i<25 else x,y) for i,(x,y) in enumerate(brook)],'#536d46')
    water=Image.new('L',im.size)
    w=ImageDraw.Draw(water);w.polygon(brook,fill=255)
    from PIL import ImageFilter
    shore=water.filter(ImageFilter.MinFilter(5));deep=water.filter(ImageFilter.MinFilter(13))
    for y in range(200):
      for x in range(100):
        if shore.getpixel((x,y)):
          box(x,y,1,1,'#2e7780' if deep.getpixel((x,y)) else '#4a9d8f')
    for _ in range(460):
      x,y=rng.randrange(90),rng.randrange(200)
      if deep.getpixel((x,y)) and deep.getpixel((min(99,x+4),y)):
        c=rng.choice(['#377f88','#3b8790','#438e94','#599d9f','#67b1ab'])
        box(x,y,rng.randrange(1,5),1,c)
        if rng.random()<.16:box(x+2,y+2,3,1,'#75c6b0')
    for x,y in [(16,58),(16,75),(19,84),(34,91),(26,99),(38,137),(34,150),(47,158),(63,161),(73,170),(31,179)]:
      if shore.getpixel((x,y)):
        box(x,y,5,2,'#3d8d6c');box(x+1,y,3,1,'#8ac489')
        if x%2:box(x+2,y-1,1,1,'#e9ca94')
def bridge():
    x,y=9,104
    box(x+1,y+2,46,28,'#255952')
    box(x,y,47,27,'#584232')
    for i in range(15):
      v=x+1+i*3
      box(v,y+1,2,25,'#ad8050' if i%3 else '#ba8b54')
      box(v,y+2,1,23,'#d8a565' if i%3 else '#cca16a')
      if i%3==1:box(v,y+5,1,5,'#be8b59')
    # A narrow rail runs alongside each edge, leaving the walking deck clear.
    for yy in [y-2,y+27]:
      box(x-1,yy,49,3,'#634735');box(x,yy,47,1,'#e5b879')
      for dx in [0,12,24,36,45]:
        box(x+dx-1,yy-1,3,5,'#6f4b34');box(x+dx-1,yy-2,2,2,'#d6a565')
def terrace():
    # Dark bank and ochre rock face beneath the raised orchard.
    points=[(206,37),(210,34),(247,34),(247,38),(267,38),(267,42),(294,42),(294,46),(321,46),(321,87),(298,87),(298,92),(275,92),(275,87),(247,87),(247,84),(220,84),(220,79),(207,79)]
    poly([(x,y+8) for x,y in points],'#36694a')
    poly([(x,y+5) for x,y in points],'#a18557')
    poly(points,'#648e50')
    edge=[(208,78),(220,78),(220,83),(247,83),(247,86),(275,86),(275,91),(298,91),(298,86),(320,86)]
    line(edge,'#8bac5b',2)
    for x,y in [(211,81),(223,86),(231,87),(242,86),(251,90),(262,89),(271,89),(284,95),(294,94),(303,90),(315,90)]:
      box(x,y,4,1,'#bca36c');box(x+3,y+1,2,2,'#7c6948')
    # Stone steps connect the upper doorstep to the trail below.
    box(243,82,17,15,'#63745a')
    for y in range(82,98,3):
      box(244,y,15,2,'#ccb388');box(245,y,13,1,'#dfc494')
    for x,y in [(216,75),(225,78),(266,81),(279,86),(293,86)]:
      box(x,y,4,2,'#456c40')
def bellhouse(x,y):
    # A civic hall silhouette: pale brick cheeks and a central belfry.
    poly([(x-34,y-24),(x+27,y-32),(x+36,y+1),(x+28,y+7),(x-29,y+7)],'#496f46')
    box(x-30,y-27,60,28,'#4e564b');box(x-28,y-26,56,25,'#b6b299')
    for i in range(6):
      for j in range(9):
        xx=x-27+j*6+(i%2)*2;yy=y-25+i*4
        if xx+4<x+28:box(xx,yy,5,2,['#cfcaac','#bec0a6','#a4a78f'][(i+2*j)%3])
    for side in [-1,1]:
      cx=x+side*19
      box(cx-5,y-19,10,12,'#626653');box(cx-3,y-18,6,9,'#4c7780')
      box(cx-2,y-18,3,3,'#a8c5ae');box(cx,y-18,1,9,'#d9c89d');box(cx-5,y-9,10,1,'#ded2af')
    for xx in [x-27,x+20]:
      poly([(xx-7,y-28),(xx-2,y-41),(xx+10,y-41),(xx+16,y-28)],'#3b4f58')
      for j in range(4):box(xx-3-j,y-39+j*3,14+j*2,2,['#49808b','#5e99a0','#6ca499','#4f7c86'][j])
    box(x-11,y-45,22,25,'#53675b');box(x-9,y-45,18,23,'#adbc9f')
    box(x-7,y-44,14,1,'#e1d7ad')
    box(x-6,y-41,12,11,'#414e50');box(x-3,y-38,6,6,'#d99f4a');box(x-4,y-33,8,2,'#f2bd5e');box(x,y-31,2,1,'#9b723f')
    poly([(x-16,y-46),(x-10,y-56),(x-5,y-56),(x-5,y-60),(x+5,y-60),(x+5,y-56),(x+10,y-56),(x+16,y-46)],'#384d56')
    poly([(x-13,y-47),(x-8,y-54),(x+8,y-54),(x+13,y-47)],'#588990')
    box(x-6,y-57,12,2,'#7faea7');box(x-12,y-49,24,2,'#76a29c')
    box(x-7,y-21,14,21,'#51463b');box(x-5,y-19,10,17,'#745646');box(x-4,y-18,3,12,'#977442');box(x+2,y-11,2,2,'#d5b771')
    for i in range(3):box(x-10-i,y+i*2,20+i*2,1,'#ddd1a8')
def garden_house(x,y):
    # An asymmetrical studio with a glazed lean-to and an open garden door.
    house(x,y,47,2)
    box(x+43,y-15,22,15,'#435e52');box(x+44,y-13,20,12,'#b6a76e')
    poly([(x+40,y-15),(x+46,y-26),(x+63,y-26),(x+69,y-15)],'#425a59')
    poly([(x+42,y-16),(x+47,y-24),(x+62,y-24),(x+67,y-16)],'#87b6ab')
    for k in [48,54,60]:line([(x+k,y-24),(x+k+1,y-16)],'#d2c4a0')
    box(x+47,y-12,13,7,'#577c74');box(x+48,y-11,11,2,'#96b9ab')
    box(x+46,y-5,16,1,'#66543c')
    for k in [49,57]:flower(x+k,y-5,'#e3aa82')

creek()
bridge()
terrace()
def plaza():
    outline=[(120,104),(126,104),(126,99),(134,99),(134,95),(186,95),(186,99),(195,99),(195,104),(202,104),(202,110),(208,110),(208,133),(201,133),(201,140),(192,140),(192,145),(179,145),(179,149),(140,149),(140,145),(128,145),(128,140),(119,140),(119,134),(112,134),(112,109),(120,109)]
    poly([(x+2,y+3) for x,y in outline],'#8f8d57');poly(outline,'#a48d69')
    inset=[(x+int((160-x)*.07),y+int((120-y)*.10)) for x,y in outline];poly(inset,'#ceb89a')
    for y in range(93,147,5):
      for k in range(109,211,8):
        x=k+(4 if y%2 else 0)
        if all(im.getpixel((px,py)) not in ((164,141,105),(143,141,87)) for px,py in [(x,y),(x+6,y+3)]) and all(im.getpixel((px,py)) in [(206,184,154),(222,201,169),(211,194,167),(215,188,157),(197,174,146)] for px,py in [(x,y),(x+6,y+3)]):
          box(x,y,7,4,R.choice(['#dec9a9','#d3c2a7','#d7bc9d','#c5ae92']))
          if R.random()<.6:box(x+1,y,4,1,'#e4d0b1')
plaza()
def pond(x,y):
    shape=[(-26,-8),(-22,-8),(-22,-12),(-12,-12),(-12,-15),(14,-15),(14,-12),(24,-12),(24,-8),(30,-8),(30,5),(25,5),(25,10),(14,10),(14,13),(-15,13),(-15,9),(-26,9),(-26,5),(-30,5),(-30,-5),(-26,-5)]
    for k,c in [(1.15,'#699453'),(1.07,'#b8bd7d'),(1,'#487c68'),(.91,'#65ae9f'),(.76,'#559c97')]: poly([(x+int(a*k),y+int(b*k)) for a,b in shape],c)
    for a,b in [(-17,-4),(12,-7),(3,6),(-14,7),(16,3)]: box(x+a,y+b,6,1,'#9bd4b5');box(x+a+3,y+b+2,4,1,'#75c2ad')
    for a,b in [(-15,2),(16,2),(8,-6)]:
        box(x+a,y+b,5,3,'#3d815a');box(x+a+1,y+b,3,1,'#a0bd63')
    flower(x+17,y+2,'#f29da2')
    for a,b in [(-28,4),(-23,9),(21,8),(26,-7),(-23,-8)]: tuft(x+a,y+b,'#4d773e')

def tree(x,y,style=0):
    shades=[['#38583e','#4d7748','#608d50','#78a95b','#91b765'],['#3d6348','#518450','#619b5b','#76ad62','#9bc76f'],['#456847','#638347','#789a50','#91ae58','#abc367']][style]
    blob(x-11,y-4,29,10,'#70944e')
    box(x-3,y-15,7,18,'#674434');box(x-2,y-13,3,15,'#9d7048');box(x+2,y-12,1,14,'#835737')
    outline=[(-15,-12),(-19,-12),(-19,-23),(-16,-23),(-16,-30),(-11,-30),(-11,-34),(-5,-34),(-5,-37),(5,-37),(5,-35),(12,-35),(12,-31),(17,-31),(17,-27),(20,-27),(20,-16),(16,-16),(16,-11),(11,-11),(11,-8),(2,-8),(2,-10),(-7,-10),(-7,-8),(-13,-8),(-13,-11)]
    poly([(x+a,y+b) for a,b in outline],shades[0])
    for a,b,w,h,k in [(-17,-28,26,18,1),(-8,-29,27,17,1),(-14,-31,24,15,2),(-6,-33,22,15,2),(-13,-23,15,9,2),(3,-22,14,8,2),(-11,-31,13,9,3),(-2,-34,13,9,3),(5,-29,10,7,3),(-8,-30,6,4,4),(2,-32,7,4,4),(-15,-24,5,3,3),(7,-23,5,3,3)]:
      blob(x+a,y+b,w,h,shades[k])
    for a,b in [(-7,-27),(0,-29),(8,-26),(-13,-21),(6,-19),(-5,-18),(11,-26),(-8,-32),(3,-23)]: box(x+a,y+b,2,1,R.choice(shades[2:]))
def bush(x,y,kind=0):
    blob(x-9,y-8,20,10,'#4e7746');blob(x-8,y-10,17,9,'#729751');blob(x-7,y-10,11,5,'#91b666')
    if kind:
      for a,b in [(-5,-6),(0,-8),(5,-4)]:box(x+a,y+b,2,2,'#c56d6d' if kind==1 else '#f3d080')
for x,y in [(4,21),(37,18),(54,23),(78,18),(104,18),(121,23),(190,19),(211,18),(234,22),(258,20),(281,21),(305,23),(-3,53),(3,67),(315,62),(305,83)]:
    tree(x,y,R.randrange(3))
def window(x,y):
    box(x,y,14,13,'#674c40');box(x+1,y+1,12,10,'#fff0be');box(x+3,y+2,8,7,'#597e87')
    box(x+3,y+2,7,3,'#9cc4bf');box(x+6,y+2,1,8,'#e2cf9f');box(x+2,y+6,10,1,'#e2cf9f')
    box(x-1,y+10,16,2,'#b47a4a');box(x,y+10,14,1,'#efc88e')
def house(x,y,w,kind):
    roof=[('#603b43','#86464b','#aa544d','#c76a54','#e09065'),('#344f55','#3b6470','#518488','#659d97','#8fb7a4'),('#594657','#715069','#916579','#ac7987','#c9959b')][kind]
    wall=['#ddad75','#e0bc87','#e2b686'][kind]
    # y is the doorstep, not the roof centre.
    poly([(x+2,y-41),(x+w+3,y-42),(x+w+13,y+2),(x+11,y+6),(x-3,y+4)],'#6e8c51')
    box(x,y-27,w,27,'#66493c');box(x+2,y-26,w-4,23,wall)
    for row in range(y-23,y-4,4):box(x+2,row,w-4,1,'#c09364')
    box(x+2,y-6,w-4,3,'#a17b5d');box(x,y-4,w,2,'#785743')
    box(x+w-13,y-54,8,17,'#734b43');box(x+w-12,y-53,5,14,'#b7826c');box(x+w-14,y-55,10,3,'#d39b7c');box(x+w-14,y-54,10,1,'#8e6252')
    yy=y-47
    poly([(x+11,yy),(x+w-11,yy),(x+w+5,y-30),(x+w+5,y-26),(x-5,y-26),(x-5,y-30)],roof[0])
    for row in range(5):
      t=yy+1+row*3;lo=x+max(-4,10-row*3);hi=x+w-max(-4,10-row*3)
      box(lo,t,hi-lo,3,roof[1]);box(lo+1,t,hi-lo-2,1,roof[3])
      for tx in range(lo+1+(row%2)*3,hi-3,6):
        box(tx,t+1,min(5,hi-tx),1,R.choice(roof[2:]))
        if tx+5<hi:box(tx+5,t+1,1,2,roof[0])
    box(x-5,y-30,w+10,3,roof[2]);box(x-5,y-27,w+10,2,roof[0])
    mid=x+w//2
    box(mid-6,y-23,12,21,'#5c423a');box(mid-4,y-21,8,18,'#9b6650');box(mid-3,y-21,1,15,'#c48661');box(mid+2,y-12,2,2,'#f1cb76')
    box(mid-8,y-3,16,3,'#9a7c5e');box(mid-9,y,18,2,'#d4ba8c');box(mid-8,y+2,16,1,'#9a805d')
    window(x+6,y-23);window(x+w-20,y-23)
    if kind==1:
      box(mid-8,y-28,16,6,'#79523d');box(mid-7,y-27,14,3,'#c58c50')
      box(mid-2,y-27,4,3,'#ffdd83')
    for a in [x+7,x+w-18]:
      box(a,y-9,12,3,'#91603d')
      for k in [1,4,8,10]:flower(a+k,y-11,R.choice(['#f7d38f','#e88b8c','#eee4bf']))
def kitchen_open():
    # Cutaway: the walls, floor and props use the exterior's own floor grid.
    # Walkway stays open in the middle; all props hug the side or back walls.
    x,y=47,35
    box(x-1,y+10,56,30,'#527446')
    box(x,y+6,53,33,'#574437')
    box(x+1,y+8,51,29,'#af8055')
    for col in range(16):
      a=x+2+col*3
      box(a,y+8,2,27,['#cea171','#d6ad7b','#bf8d60'][(col*5)%3])
      if col%3==1:box(a,y+13,2,1,'#a87951')
      if col%3==2:box(a,y+26,2,1,'#a47857')
    # Cut edges read as timber beams rather than black rails.
    box(x,y+2,53,8,'#6d5141');box(x+1,y+3,51,2,'#e0b17a')
    box(x+2,y+5,49,4,'#8a6248')
    for a in [x,x+51]:
      box(a,y+9,2,29,'#6b4c3b');box(a,y+10,1,25,'#c79966')
    # Hearth and tiled inset.
    box(x+4,y+10,13,11,'#62594c');box(x+5,y+11,11,7,'#a49176')
    box(x+6,y+12,9,6,'#705749');box(x+7,y+13,7,4,'#432f32')
    box(x+9,y+15,4,2,'#de7850');box(x+10,y+14,2,2,'#ffd079')
    box(x+5,y+19,11,2,'#c5a57b')
    # Pantry and jars, a work table, and a woven rag rug.
    box(x+39,y+9,10,13,'#6b4a38');box(x+40,y+10,8,10,'#b58458')
    for a,c in [(41,'#8aab8c'),(44,'#d28c67'),(46,'#e0bd81')]:box(x+a,y+12,2,3,c)
    box(x+40,y+16,8,1,'#775642');box(x+41,y+18,6,1,'#d7a772')
    box(x+4,y+25,13,8,'#744d37');box(x+5,y+25,11,5,'#d1a374')
    box(x+6,y+26,9,1,'#e2c095');box(x+8,y+27,4,2,'#a87747')
    box(x+10,y+26,3,2,'#c47c52');box(x+11,y+26,1,1,'#f6be80')
    box(x+21,y+24,11,10,'#7f7060');box(x+22,y+24,9,9,'#669388')
    for dy in [26,28,30]:box(x+23,y+dy,7,1,'#a4b7a0')
    for a in [x+20,x+32]:box(a,y+26,1,6,'#d9c9a1')
    # Low front wall with the door threshold held open.
    box(x,y+35,21,4,'#714d3c');box(x+30,y+35,23,4,'#714d3c')
    box(x+1,y+35,19,1,'#d6a069');box(x+31,y+35,21,1,'#d6a069')
    box(x+21,y+35,9,4,'#d9bc87');box(x+20,y+39,11,2,'#aa8c62')

# Render the cutaway from the same exterior art and random seed.
inside_kitchen='--kitchen' in sys.argv
before_kitchen=im.copy() if inside_kitchen else None
house(48,73,51,0)
if inside_kitchen:
    bounds=(42,15,116,83)
    im.paste(before_kitchen.crop(bounds),bounds)
    kitchen_open()
bellhouse(160,64)
garden_house(220,73)
for x,y in [(42,70),(108,72),(119,67),(200,66),(211,70),(299,68),(2,100),(303,103),(107,151),(213,153),(294,143),(114,187),(310,181)]:bush(x,y,R.randrange(3))
def fence(x,y,n):
    box(x,y,8*n,2,'#b68b56');box(x,y+5,8*n,1,'#ae7a47')
    for i in range(n+1):
      a=x+8*i;box(a,y-3,3,11,'#815a3d');box(a,y-3,2,8,'#d6a76b');box(a+1,y-4,1,1,'#ead095')
for x,y,n in [(41,85,2),(94,85,2),(206,92,2),(283,98,2),(87,146,2),(287,153,2)]:fence(x,y,n)
def planter(x,y):
    box(x,y+3,15,5,'#8e6848');box(x,y+3,15,1,'#c19b68');box(x+1,y+2,13,1,'#547643')
    for u in [2,5,9,12]:flower(x+u,y,R.choice(['#f2b783','#f3da91','#e58488','#f6e6b5']))
for x,y in [(213,76),(228,79),(273,81),(290,81)]:
    box(x-1,y,10,3,'#725b42');box(x,y-1,8,2,'#b4925e')
    for dx in [1,3,6]:flower(x+dx,y-3,'#f3ce84')
for x,y in [(115,108),(193,108),(108,144),(192,144),(126,83),(177,83),(93,156),(54,137),(211,151)]:planter(x,y)
# The square's landmark is low and away from its main east/west crossing.
def fountain(x,y):
    blob(x-13,y-8,28,15,'#ad9675');blob(x-12,y-10,25,15,'#6e7770');blob(x-11,y-11,23,13,'#c1c5a9')
    blob(x-9,y-9,19,10,'#4a9293');blob(x-8,y-9,17,8,'#6fbdb4')
    box(x-4,y-11,9,3,'#8eaaa0');box(x-2,y-16,5,7,'#729790');box(x-2,y-17,3,5,'#a7ded3');box(x+2,y-12,1,3,'#bce7d0')
    box(x-6,y-5,4,1,'#a9d8c1');box(x+5,y-5,2,1,'#a9d8c1')
fountain(160,135)
def stall(x,y):
    box(x-4,y+1,44,6,'#789550');box(x,y-21,36,24,'#83573d');box(x+2,y-12,32,13,'#bd8a55')
    box(x+3,y-11,30,6,'#684d3d');box(x+4,y-8,27,4,'#c18b56')
    for a,c in [(6,'#dc9d57'),(12,'#dd7463'),(20,'#8eab5a'),(25,'#edc378')]:box(x+a,y-10,4,3,c)
    for i in range(7):
      u=x-3+i*6;c='#d66c62' if i%2 else '#f0db9b';sh='#9f5049' if i%2 else '#c6a869'
      poly([(u+2,y-24),(u+7,y-24),(u+6,y-16),(u+6,y-13),(u,y-13),(u,y-16)],c);box(u,y-14,6,2,sh)
    box(x+2,y-3,32,2,'#e0ae69')
stall(257,171)
for x,y in [(0,193),(15,204),(68,208),(90,200),(110,201),(130,204),(150,209),(235,203),(250,207),(288,203),(307,199),(322,180)]:
    tree(x,y,R.randrange(3))
for x,y in [(28,92),(95,91),(118,77),(202,91),(245,92),(279,100),(88,162),(91,156),(78,177),(125,171),(185,168),(215,165),(266,141),(298,154),(15,133),(309,132)]:
    for dx,dy in [(0,0),(4,-2),(6,3),(-4,3)]:
      flower(x+dx,y+dy,R.choice(['#f4d98e','#efd7a3','#f1a7a0','#fff0cb']))
# Add one tile here and one placement in squareTiles to grow the world.
# Each route polygon reaches the edge on the same span as its neighbour.
def tile_paths(flag):
    return {
      '--meadow':[
        [(-2,106),(12,106),(30,103),(48,103),(69,97),(83,96),(106,103),(133,105),(156,99),(183,88),(202,88),(226,97),(249,98),(272,92),(303,94),(320,93),(320,117),(303,116),(275,115),(251,121),(226,120),(202,111),(184,112),(158,123),(135,128),(106,124),(83,119),(70,120),(49,125),(28,126),(12,129),(-2,130)],
        [(120,117),(144,118),(145,136),(152,150),(157,164),(155,178),(154,202),(130,202),(131,179),(135,165),(130,154),(124,142)]],
      '--bank':[
        [(186,-2),(211,-2),(211,20),(219,39),(215,57),(204,69),(209,87),(224,101),(241,104),(266,101),(286,104),(305,106),(322,105),(322,129),(302,129),(286,127),(268,125),(242,129),(225,126),(205,114),(190,97),(182,78),(179,67),(188,52),(193,38),(188,21)],
        [(87,121),(102,112),(119,104),(143,101),(175,95),(195,89),(204,109),(179,119),(149,123),(128,127),(112,135),(97,147)]],
      '--field':[
        [(130,-2),(154,-2),(156,17),(163,44),(158,66),(143,79),(144,97),(151,112),(177,115),(201,112),(218,120),(235,136),(249,145),(247,161),(227,160),(215,151),(203,139),(178,138),(152,137),(132,128),(120,116),(116,100),(120,77),(136,58),(139,40),(132,19)],
        [(-2,105),(17,107),(36,103),(62,104),(76,110),(95,113),(124,104),(139,111),(141,129),(108,136),(89,136),(75,131),(59,126),(38,125),(18,130),(-2,129)]]
    }[flag]
def standing_stone(x,y):
    blob(x-14,y-3,32,9,'#648846')
    poly([(x-10,y),(x-10,y-16),(x-7,y-21),(x-1,y-23),(x+6,y-23),(x+10,y-17),(x+11,y)],'#455b57')
    poly([(x-8,y-1),(x-8,y-15),(x-5,y-20),(x+5,y-21),(x+7,y-15),(x+8,y-2)],'#8e9c8a')
    box(x-6,y-17,3,14,'#b6bba0');box(x-3,y-6,8,2,'#6d806d')
    box(x-5,y-3,6,2,'#75a160');box(x+2,y-10,4,1,'#acb89f')
def extra_tile(flag):
    global im,d,R,trail_shapes
    R=random.Random({'--meadow':321,'--bank':481,'--field':613}[flag])
    im=Image.new('RGB',(320,200),'#88ae59');d=ImageDraw.Draw(im)
    for _ in range(116):
        blob(R.randrange(-12,320),R.randrange(-8,200),R.randrange(10,31),R.randrange(7,16),R.choice(['#85ae60','#80a85a','#86af61','#8ab464','#81ab5d']))
    for _ in range(420):
        tuft(R.randrange(320),R.randrange(200),R.choice(['#90b86b','#759e54','#92b971']))
    trail_shapes=tile_paths(flag)
    trail_terrain()
    if flag=='--meadow':
      for x,y in [(23,32),(52,37),(89,29),(129,30),(173,29),(208,33),(247,36),(291,31),(305,65),(212,182),(247,185),(280,184)]:
        tree(x,y,R.randrange(3))
      for x,y in [(60,145),(69,144),(80,145),(103,157),(183,51),(190,52),(196,50),(297,135)]:
        for dx,dy in [(-2,1),(3,4),(4,-3)]:flower(x+dx,y+dy,R.choice(['#efaf7d','#efdb93','#eab2bc']))
      standing_stone(187,53)
    elif flag=='--bank':
      for x,y in [(13,36),(48,38),(79,35),(117,33),(145,32),(166,33),(234,34),(261,36),(296,35),(28,182),(65,185),(101,181),(240,185),(275,181),(302,175)]:
        tree(x,y,R.randrange(3))
      pond(53,140)
      for x,y in [(92,151),(116,152),(150,126),(245,149),(274,147)]:bush(x,y,2)
    else:
      for x,y in [(11,36),(45,33),(77,33),(108,35),(212,32),(247,29),(283,33),(306,36),(304,66),(11,185),(45,188),(84,181),(123,188),(160,185),(207,184),(278,188),(307,185)]:
        tree(x,y,R.randrange(3))
      for x,y in [(169,86),(180,82),(189,89)]:standing_stone(x,y)
      for x,y in [(217,100),(224,100),(231,103),(266,130),(274,133),(88,155),(90,160),(104,158)]:flower(x,y,'#eddc8f')

for flag in ('--meadow','--bank','--field'):
    if flag in sys.argv:
        extra_tile(flag)
        break
im.save(sys.argv[1] if len(sys.argv)>1 else 'willow-square.png',optimize=True)
