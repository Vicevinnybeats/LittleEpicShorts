"""finish.py <dir with thumb-N.png> <out dir>: 1280x720 jpg each + the sheet at 168x94 on a dark page"""
import sys
from PIL import Image, ImageFilter
d, o = sys.argv[1:3]; I = [Image.open(f'{d}/thumb-{n}.png').convert('RGB') for n in (1, 2, 3, 4)]
S = Image.new('RGB', (4 * 168 + 5 * 24, 94 + 48), '#0f0f0f')
for i, m in enumerate(I):
    m.resize((1280, 720), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 50, 2)).save(f'{o}/lf01-joe-thumb-{i + 1}.jpg', quality=93, subsampling=0); S.paste(m.resize((168, 94), Image.LANCZOS), (24 + i * 192, 24))
S.save(f'{o}/lf01-joe-thumbs-small.jpg', quality=95, subsampling=0)
