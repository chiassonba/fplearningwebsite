"""Willow Square art master. All coordinates are on a 320×200 pixel grid.
The game scales this at 3×; change the collision footprint with major scenery.
Run: python draw-square.py willow-square.png
"""
from PIL import Image,ImageDraw
import random,sys
R=random.Random(7127)
im=Image.new('RGB',(320,200),'#83ad60')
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
 [(154,61),(166,61),(166,68),(168,73),(169,79),(170,87),(174,96),(177,104),(148,105),(147,100),(151,94),(153,88),(153,84),(152,79),(153,73)],
 [(237,122),(260,122),(259,128),(258,133),(257,138),(261,143),(265,146),(271,148),(275,151),(278,157),(276,163),(265,164),(262,160),(258,157),(251,154),(246,150),(243,144),(240,139),(239,134),(238,129)],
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
    for y in range(60,166):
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
      x,y=rng.randrange(320),rng.randrange(64,166)
      if edge1.getpixel((x,y)) and (x+3>=320 or edge1.getpixel((x+3,y))):
        c=rng.choice(['#ceb185','#d2b68a','#e4c99a','#e6cb9d','#d4b58a'])
        box(x,y,rng.choice([1,1,2,2,3]),1,c)
        if rng.random()<.25 and edge1.getpixel((x,y+1)):box(x,y+1,1,1,c)
    # A few inset stone pairs at well worn joins, not a repeating road texture.
    for x,y in [(13,122),(35,110),(58,117),(77,123),(99,114),(155,83),(164,91),(208,114),(227,121),(247,126),(249,141),(261,151),(280,116),(305,120)]:
      box(x,y+1,4,2,'#a48f71');box(x+1,y,3,2,'#c3b396');box(x+1,y,2,1,'#e4cfaa')
      if rng.random()<.5:box(x+6,y+2,2,1,'#b09978')
trail_terrain()
def plaza():
    outline=[(112,97),(125,97),(125,91),(194,91),(194,95),(206,95),(206,106),(212,106),(212,134),(203,134),(203,143),(190,143),(190,148),(133,148),(133,144),(120,144),(120,138),(109,138),(109,106),(112,106)]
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
pond(54,166)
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
for x,y in [(4,24),(26,20),(49,23),(75,17),(103,20),(129,24),(151,20),(176,22),(196,22),(223,21),(251,20),(279,20),(306,25),(-3,52),(14,69),(4,97),(315,62),(306,90)]:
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
house(40,73,58,0);house(126,62,68,1);house(222,73,58,2)
for x,y in [(30,66),(105,73),(115,64),(204,64),(212,74),(290,73),(13,106),(303,103),(111,155),(207,152),(294,143),(112,189),(310,181)]:bush(x,y,R.randrange(3))
def fence(x,y,n):
    box(x,y,8*n,2,'#b68b56');box(x,y+5,8*n,1,'#ae7a47')
    for i in range(n+1):
      a=x+8*i;box(a,y-3,3,11,'#815a3d');box(a,y-3,2,8,'#d6a76b');box(a+1,y-4,1,1,'#ead095')
for x,y,n in [(12,82,3),(91,82,2),(205,83,2),(281,83,3),(6,144,3),(73,143,3),(275,155,3)]:fence(x,y,n)
def planter(x,y):
    box(x,y+3,15,5,'#8e6848');box(x,y+3,15,1,'#c19b68');box(x+1,y+2,13,1,'#547643')
    for u in [2,5,9,12]:flower(x+u,y,R.choice(['#f2b783','#f3da91','#e58488','#f6e6b5']))
for x,y in [(115,108),(193,108),(108,144),(192,144),(126,83),(177,83),(75,154),(26,147),(211,151)]:planter(x,y)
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
for x,y in [(8,177),(19,194),(86,195),(101,196),(125,202),(149,204),(180,205),(210,200),(229,202),(250,206),(286,201),(308,198),(322,179)]:
    tree(x,y,R.randrange(3))
for x,y in [(28,92),(95,91),(118,77),(202,91),(245,92),(279,100),(88,162),(91,156),(78,177),(125,171),(185,168),(215,165),(266,141),(298,154),(15,133),(309,132)]:
    for dx,dy in [(0,0),(4,-2),(6,3),(-4,3)]:
      flower(x+dx,y+dy,R.choice(['#f4d98e','#efd7a3','#f1a7a0','#fff0cb']))
im.save(sys.argv[1] if len(sys.argv)>1 else 'willow-square.png',optimize=True)
