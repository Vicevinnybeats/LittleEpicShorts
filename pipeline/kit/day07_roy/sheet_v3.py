"""Contact sheet of the finished video: the middle frame of every cut (with its burned-in caption), labelled with
the cut id, shot size and camera cell. usage: python3 sheet_v3.py final.mp4 cuts.json out.jpg (cuts.json from story.js)"""
import sys, json, subprocess, io
from PIL import Image, ImageDraw
mp4, cj, out = sys.argv[1:4]; cuts = json.load(open(cj))
w, h, cols = 216, 384, 7; rows = (len(cuts) + cols - 1) // cols
im = Image.new('RGB', (cols * w, rows * (h + 30)), 'black'); dr = ImageDraw.Draw(im)
for i, c in enumerate(cuts):
    t = (c['a'] + c['b']) / 2 / 30
    jpg = subprocess.run(['ffmpeg', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', mp4, '-frames:v', '1', '-f', 'image2', '-c:v', 'mjpeg', '-'], capture_output=True).stdout
    fr = Image.open(io.BytesIO(jpg)).convert('RGB').resize((w, h)); x, y = (i % cols) * w, (i // cols) * (h + 30)
    im.paste(fr, (x, y)); dr.text((x + 3, y + h + 2), f"{i + 1}. {c['id']} {c.get('size', '')} {c['a'] / 30:.1f}s", fill='yellow'); dr.text((x + 3, y + h + 15), c.get('cell', '')[:34], fill='white')
im.save(out, quality=88); print(out, im.size)
