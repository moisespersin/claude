# Story 9:16 com 3 fotos empilhadas (1080 x 640 cada), alinhadas pela foto do meio,
# fundo no tom #C7CDD3, cor original do paciente e olhos borrados.
import sys, math, os, numpy as np
from PIL import Image, ImageFilter, ImageDraw
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from feed34_tom import tom, P3, SP
P=1000
def expandir(im):
    a=np.asarray(im).astype(float); H,W=a.shape[:2]
    S=np.stack([np.asarray(Image.fromarray(a[...,c].astype('uint8')).filter(ImageFilter.GaussianBlur(30))).astype(float) for c in range(3)],-1)
    out=np.pad(S,((P,P),(P,P),(0,0)),mode='edge')
    out[H+P:]=np.pad(a,((0,P),(P,P),(0,0)),mode='symmetric')[H:]
    yy,xx=np.mgrid[0:H,0:W]; d=np.minimum.reduce([yy,xx,W-1-xx]).astype(float)
    w=np.clip(d/40,0,1)[...,None]; out[P:P+H,P:P+W]=a*w+S*(1-w)
    return Image.fromarray(np.clip(out+0.5,0,255).astype('uint8'))
if __name__=='__main__':
    W,RH=1080,640
    # pontos (px da foto original): íris, canto externo do olho, ponta do nariz, canto da boca
    L={'44':[(640,1060),(760,1080),(240,1300),(510,1540)],   # IMG_8861 (1ª)
       '45':[(620,1090),(730,1100),(156,1340),(500,1650)],   # IMG_4509 (2ª, referência)
       '46':[(690,1190),(760,1190),(300,1380),(580,1620)]}   # IMG_0127 (3ª)
    BW=int(sys.argv[1]); BX=int(sys.argv[2]); BY=int(sys.argv[3]); BH=round(BW*RH/W)
    D=np.array(L['45'],float); Dc=D-D.mean(0); zD=Dc[:,0]+1j*Dc[:,1]
    img=Image.new('RGB',(W,RH*3))
    for i,f in enumerate(['44','45','46']):
        A=np.array(L[f],float); Ac=A-A.mean(0); zA=Ac[:,0]+1j*Ac[:,1]
        m=(np.conj(zD)@zA)/(np.conj(zD)@zD)
        print(f,'escala',round(abs(m),3),'graus',round(math.degrees(math.atan2(m.imag,m.real)),2),'erro',np.abs(zA-m*zD).round(0))
        a_,b_,d_,e_=m.real,-m.imag,m.imag,m.real
        cx=A.mean(0)[0]+P+a_*(BX-D.mean(0)[0])+b_*(BY-D.mean(0)[1]); cy=A.mean(0)[1]+P+d_*(BX-D.mean(0)[0])+e_*(BY-D.mean(0)[1])
        T=expandir(tom(f+'.jpg')).transform((BW,BH),Image.AFFINE,(a_,b_,cx,d_,e_,cy),resample=Image.BICUBIC)
        img.paste(T.resize((W,RH),Image.LANCZOS),(0,i*RH))
    # borrar olhos: elipses em coordenadas da foto de referência (45), iguais nos 3 quadros
    s=W/BW; mask=Image.new('L',img.size,0); dr=ImageDraw.Draw(mask)
    for i in range(3):
        for (x0,y0,x1,y1) in [(480,1000,860,1185),(120,975,330,1195)]:   # olho e cílios do outro olho
            dr.ellipse(((x0-BX)*s,(y0-BY)*s+i*RH,(x1-BX)*s,(y1-BY)*s+i*RH),fill=255)
    mask=mask.filter(ImageFilter.GaussianBlur(12))
    img=Image.composite(img.filter(ImageFilter.GaussianBlur(24)),img,mask)
    img.save(SP+'entregas/story-9x16-3-fotos-cicatrizes-C7CDD3.png',icc_profile=P3)
    img.resize((540,960)).save('t3.png')
