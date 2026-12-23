"""finish.py <dir with 3 stills> <out dir>: big words, 1280x720 jpgs, and the sheet at 168x94"""
import glob, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
d, o = sys.argv[1:3]; I = [Image.open(f).convert('RGB') for f in sorted(glob.glob(d + '/f*.jpg'))]; F = lambda n: ImageFont.truetype('/home/user/ext/capfont/Poppins-ExtraBold.ttf', n)
T = [[('TOO', 50, 70, 215, '#F2D600'), ('SHORT', 50, 280, 215, '#F2D600')], [('DAY', 80, 170, 350, '#ffffff'), ('100', 80, 490, 430, '#F2D600')], [('BURIED', 960, 760, 330, '#F2D600')]]
S = Image.new('RGB', (3 * 168 + 4 * 24, 94 + 48), '#0f0f0f')
for i, m in enumerate(I):
    g = ImageDraw.Draw(m)
    for w, x, y, n, c in T[i]:
        f = F(n)
        if x == 960: x -= g.textlength(w, font=f) / 2
        g.text((x + 8, y + 14), w, font=f, fill='#101020', stroke_width=26, stroke_fill='#101020', anchor='lt'); g.text((x, y), w, font=f, fill=c, stroke_width=22, stroke_fill='#101020', anchor='lt')
    m.resize((1280, 720), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 50, 2)).save(f'{o}/lf04-cablecar-thumb-{i + 1}.jpg', quality=93, subsampling=0); S.paste(m.resize((168, 94), Image.LANCZOS), (24 + i * 192, 24))
S.save(f'{o}/lf04-cablecar-thumbs-small.jpg', quality=95, subsampling=0)
