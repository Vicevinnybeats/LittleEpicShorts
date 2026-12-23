#!/bin/bash
# go.sh <out dir>: render the three thumbnails in one render slot, finish them, and make one overview
cd "$(dirname "$0")"; O=$1; mkdir -p $O; /home/user/ext/renderslot.sh node render.mjs $O && python3 finish.py $O $O && python3 -c "
from PIL import Image
d='$O/';S=Image.new('RGB',(1280,720))
for i in range(3): S.paste(Image.open(d+f'lf02-boys-thumb-{i+1}.jpg').resize((640,360)),(i%2*640,i//2*360))
S.paste(Image.open(d+'lf02-boys-thumbs-small.jpg'),(640,360)); S.save(d+'all.jpg')"
