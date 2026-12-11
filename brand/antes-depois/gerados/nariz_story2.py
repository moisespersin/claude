# Story 9:16, antes em cima e depois embaixo (1080 x 960 cada), nariz centralizado.
# Pontos: olho, násio, subnasal e queixo; o antes é alinhado ao depois.
import sys, math, os, numpy as np
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from feed34_tom import tom, P3, SP
from tres_story import expandir, P
W,RH=1080,960
L={'47':[(620,1250),(770,1140),(810,1460),(880,1720)],   # IMG_1549 (antes)
   '48':[(660,1116),(820,1000),(820,1290),(910,1560)]}   # IMG_1548 (depois, referência)
BW=int(sys.argv[1]); BX=int(sys.argv[2]); BY=int(sys.argv[3]); BH=round(BW*RH/W)
D=np.array(L['48'],float); Dc=D-D.mean(0); zD=Dc[:,0]+1j*Dc[:,1]
img=Image.new('RGB',(W,RH*2))
for i,f in enumerate(['47','48']):
    A=np.array(L[f],float); Ac=A-A.mean(0); zA=Ac[:,0]+1j*Ac[:,1]
    m=(np.conj(zD)@zA)/(np.conj(zD)@zD)
    print(f,'escala',round(abs(m),3),'graus',round(math.degrees(math.atan2(m.imag,m.real)),2),'erro',np.abs(zA-m*zD).round(0))
    a_,b_,d_,e_=m.real,-m.imag,m.imag,m.real
    cx=A.mean(0)[0]+P+a_*(BX-D.mean(0)[0])+b_*(BY-D.mean(0)[1]); cy=A.mean(0)[1]+P+d_*(BX-D.mean(0)[0])+e_*(BY-D.mean(0)[1])
    T=expandir(tom(f+'.jpg')).transform((BW,BH),Image.AFFINE,(a_,b_,cx,d_,e_,cy),resample=Image.BICUBIC)
    img.paste(T.resize((W,RH),Image.LANCZOS),(0,i*RH))
img.save(SP+'entregas/story-9x16-nariz-C7CDD3.png',icc_profile=P3)
img.resize((540,960)).save('tn.png')
