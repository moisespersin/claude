# Capa de reels 9:16 (1080x1920): antes em cima, depois embaixo, 960 px cada.
# O nariz fica dentro da área segura central 4:5 (y 285..1635) nas duas fotos.
# Fundo: só o tom vai para #C7CDD3; paciente com a cor original (tudo em Display P3).
import sys, io, math, numpy as np
from PIL import Image, ImageCms, ImageFilter
SP='/tmp/claude-0/s/530267857105/scratchpad/'
P3=Image.open(SP+'images/51.jpg').info['icc_profile']; _p3=ImageCms.ImageCmsProfile(io.BytesIO(P3))
def abrir(f):
    im=Image.open(SP+'images/'+f); p=im.info.get('icc_profile'); im=im.convert('RGB')
    if p: return im if ImageCms.getProfileDescription(ImageCms.ImageCmsProfile(io.BytesIO(p))).strip()=='Display P3' else ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(io.BytesIO(p)),_p3,outputMode='RGB')
    return ImageCms.profileToProfile(im,ImageCms.createProfile('sRGB'),_p3,renderingIntent=ImageCms.Intent.RELATIVE_COLORIMETRIC,outputMode='RGB')
px=ImageCms.profileToProfile(Image.new('RGB',(1,1),(0xC7,0xCD,0xD3)),ImageCms.createProfile('sRGB'),_p3,outputMode='RGB')
C=np.array(px.getpixel((0,0)),float)/255
lum=lambda x: x[...,0]*0.2126+x[...,1]*0.7152+x[...,2]*0.0722
def tom(f):
    I=np.asarray(abrir(f)).astype(float)/255
    a=np.asarray(Image.open(SP+f'm_{f[:2]}.png')).astype(float)[...,None]/255
    G=np.clip(lum(I)[...,None]*C/lum(C),0,1)
    return Image.fromarray((np.clip(I*a+G*(1-a),0,1)*255+0.5).astype('uint8'))
P=600
def expandir(im):
    a=np.asarray(im).astype(float); H,W=a.shape[:2]
    S=np.stack([np.asarray(Image.fromarray(a[...,c].astype('uint8')).filter(ImageFilter.GaussianBlur(30))).astype(float) for c in range(3)],-1)
    out=np.pad(S,((P,P),(P,P),(0,0)),mode='edge')
    yy,xx=np.mgrid[0:H,0:W]; d=np.minimum.reduce([yy,xx,W-1-xx,H-1-yy]).astype(float)
    w=np.clip(d/40,0,1)[...,None]; out[P:P+H,P:P+W]=a*w+S*(1-w)
    return Image.fromarray(np.clip(out+0.5,0,255).astype('uint8'))
W,RH=1080,960
# íris, násio, canto da boca, queixo (o nariz e os lábios mudam, não entram)
L={'51':[(1090,1130),(860,980),(690,1580),(300,1700)],   # IMG_1105 (antes)
   '52':[(1130,1170),(910,1010),(790,1630),(380,1700)]}  # IMG_1557 (depois, referência)
NOSE=(700,1200)   # centro do nariz na foto do depois
BW=int(sys.argv[1]); NX=float(sys.argv[2]); NYT=float(sys.argv[3]); NYB=float(sys.argv[4])
k=BW/W; BH=round(RH*k); BX=NOSE[0]-NX*k
D=np.array(L['52'],float); Dc=D-D.mean(0); zD=Dc[:,0]+1j*Dc[:,1]
img=Image.new('RGB',(W,RH*2))
for i,(f,ny) in enumerate([('51',NYT),('52',NYB)]):
    BY=NOSE[1]-ny*k
    A=np.array(L[f],float); Ac=A-A.mean(0); zA=Ac[:,0]+1j*Ac[:,1]
    m=(np.conj(zD)@zA)/(np.conj(zD)@zD)
    print(f,'escala',round(abs(m),3),'graus',round(math.degrees(math.atan2(m.imag,m.real)),2),'erro',np.abs(zA-m*zD).round(0),'px fonte',round(BW*abs(m)))
    a_,b_,d_,e_=m.real,-m.imag,m.imag,m.real
    cx=A.mean(0)[0]+P+a_*(BX-D.mean(0)[0])+b_*(BY-D.mean(0)[1]); cy=A.mean(0)[1]+P+d_*(BX-D.mean(0)[0])+e_*(BY-D.mean(0)[1])
    T=expandir(tom(f+'.jpg')).transform((BW,BH),Image.AFFINE,(a_,b_,cx,d_,e_,cy),resample=Image.BICUBIC)
    img.paste(T.resize((W,RH),Image.LANCZOS),(0,i*RH))
img.save(SP+'entregas/capa-reels-9x16-nariz-C7CDD3.png',icc_profile=P3)
v=img.resize((540,960)).convert('RGBA'); o=Image.new('RGBA',v.size,(0,0,0,0))
from PIL import ImageDraw; ImageDraw.Draw(o).rectangle((0,142,539,817),outline=(255,0,0,255),width=2)
Image.alpha_composite(v,o).convert('RGB').save(SP+'tc.png')
