#!/usr/bin/env python3
"""Splice re-rendered frames into a finished ink mp4 (frames folder of that day already deleted).
usage: python3 pipeline/three/splice_fix.py N <frames_dir> [--peak]
<frames_dir> holds f%05d.jpg named by absolute frame index (record.mjs --from/--to). Every contiguous run of frames
replaces the same frame numbers in build/share/luck-NN-dayN-ink.mp4 (exact frame boundaries, same encode settings).
--peak: also re-level the audio to -14 LUFS with true peak <= -1.5 dBTP (two-pass loudnorm, linear).
Without --peak the audio stream is copied unchanged. The old mp4 is kept as build/three/epNqa/before_fix.mp4."""
import json, os, re, shutil, subprocess, sys, tempfile
N = int(sys.argv[1]); FD = sys.argv[2]; NN = f'{N:02d}'
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
MP4 = f'build/share/luck-{NN}-day{N}-ink.mp4'
idx = sorted(int(m.group(1)) for f in os.listdir(FD) if (m := re.match(r'f(\d{5})\.jpg$', f)))
runs = []
for i in idx:
    if runs and i == runs[-1][1] + 1: runs[-1][1] = i
    else: runs.append([i, i])
nfr = int(subprocess.run(f'ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 {MP4}',
                         shell=True, capture_output=True, text=True).stdout.strip())
runs = [[a, min(b, nfr - 1)] for a, b in runs if a < nfr]
print('runs', runs, 'of', nfr, 'frames')
os.makedirs(f'build/three/ep{N}qa', exist_ok=True)
bak = f'build/three/ep{N}qa/before_fix.mp4'
if not os.path.exists(bak): shutil.copy(MP4, bak)
tmp = tempfile.mkdtemp()
src = f'{tmp}/src.mp4'; shutil.copy(MP4, src)  # always splice into the CURRENT mp4 (keeps earlier fixes + its current audio)
inputs = ' '.join(f'-framerate 30 -start_number {a} -i {FD}/f%05d.jpg' for a, b in runs)
# exact cut: trim the old video around each run and concat the new frames in (an overlay with enable=between(n,..)
# silently kept the old frames)
segs, chain, cur = [], '', 0
for k, (a, b) in enumerate(runs):
    if a > cur: chain += f'[0:v]trim=start_frame={cur}:end_frame={a},setpts=PTS-STARTPTS,setsar=1[g{k}];'; segs.append(f'[g{k}]')
    chain += f'[{k+1}:v]trim=end_frame={b - a + 1},setpts=PTS-STARTPTS,scale=1080:1920,format=yuv420p,setsar=1[r{k}];'; segs.append(f'[r{k}]')
    cur = b + 1
if cur < nfr: chain += f'[0:v]trim=start_frame={cur},setpts=PTS-STARTPTS,setsar=1[gz];'; segs.append('[gz]')
chain += ''.join(segs) + f'concat=n={len(segs)}:v=1:a=0[vout]'
aopt = '-c:a copy'
if '--peak' in sys.argv:
    r = subprocess.run(f'ffmpeg -hide_banner -i {src} -af loudnorm=I=-14:TP=-1.5:LRA=20:print_format=json -f null -', shell=True, capture_output=True, text=True).stderr
    j = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
    aopt = (f'-af loudnorm=I=-14:TP=-1.5:LRA=20:linear=true:measured_I={j["input_i"]}:measured_TP={j["input_tp"]}:'
            f'measured_LRA={j["input_lra"]}:measured_thresh={j["input_thresh"]}:offset={j["target_offset"]},aresample=48000 -c:a aac -b:a 192k')
out = f'{tmp}/out.mp4'
cmd = (f'ffmpeg -v error -y -i {src} {inputs} -filter_complex "{chain}" -map "[vout]" -map 0:a '
       f'-c:v libx264 -preset medium -crf 23 -maxrate 6M -bufsize 12M -pix_fmt yuv420p {aopt} -movflags +faststart {out}')
r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
if r.returncode: print(r.stderr[-2000:]); sys.exit(1)
n2 = int(subprocess.run(f'ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 {out}',
                        shell=True, capture_output=True, text=True).stdout.strip())
if n2 != nfr: print('frame count changed', nfr, '->', n2, '- not replaced'); sys.exit(1)
shutil.move(out, MP4); print('spliced ->', MP4)
