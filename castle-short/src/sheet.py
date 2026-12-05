import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob('build/test/*.jpg'));n=len(fs);cols=6;rows=(n+cols-1)//cols;w,h=270,480
S=Image.new('RGB',(cols*w,rows*h),'black');d=ImageDraw.Draw(S)
for i,f in enumerate(fs):
    im=Image.open(f).resize((w,h));S.paste(im,((i%cols)*w,(i//cols)*h));d.text(((i%cols)*w+6,(i//cols)*h+6),f.split('/')[-1][1:-4],fill='yellow')
S.save(sys.argv[1] if len(sys.argv)>1 else 'build/sheet.jpg',quality=88)
