# Channel art (Survived Anyway)
1. Clean frames (no captions): `node pipeline/three/record.mjs build/three/brand/epN --mod epN --words /build/three/brand/nowords.json --times T`
   (nowords.json = `[]`). Used: ep4 t2, ep5 t2, ep6 t40, ep11 t60, ep17 t2, ep19 t60, ep24 t2, ep25 t2.
2. Square face crops with ffmpeg into build/three/brand/crops/ (ep*.jpg for the banner, pA/pB/pC.jpg for profile pics).
3. Copy these html files + shoot.mjs into build/three/brand and run `node shoot.mjs` there.
Banner 2560x1440: title + subtitle stay inside the 1546x423 centre safe area; photo cards sit outside it (desktop only).
