# Style bible: old hand-inked cartoon cel (locked)

Source: owner's prompt 3 (art direction), applied to AI keyframes (Qwen-Image-Edit-2511) + a code finish pass.
Status: **anchor not generated yet** -> `style/anchor.png` once approved.

## Ink
- Thin dip-pen lines, ~3-5 px at 1080 px width; pressure swell through a stroke, tapered pointed ends,
  slight wobble. No thick uniform outlines.
- Main ink warm sepia-black `#170b08`; finest marks translucent dark red `#4d140a`.

## Colour (lock 4-5 per story, saved in the story's palette block)
- One blue (cobalt or periwinkle), one shared skin colour (hot pink / salmon / orange-red),
  one pale cream or lilac, one or two accents.
- Flat character fills. Skin: exactly one darker tone (cast shadow) + one lighter tone (raised bone/flesh).

## Cast
- Readable silhouette + one defining feature per character; vary builds (huge / thin / short).
- Large lumpy heads, small features crowded to the centre; age and weight in the outline (jowls, double
  chins, nose-to-jowl folds, stacked eye bags, skull-following wrinkles).
- Small hooded eyes, lilac whites, heavy upper lash line. Facial hair = solid shape with barbed edges.
- Expression heads per lead: neutral, blink, anger, smug/joy, shock (+ grief/fear when needed).
  Shock: lilac disc eyes, pinprick pupils. Anger: brows down, small pupils, flared nostrils.
  Open mouths show lip rim, dark interior, tongue, both rows of teeth; gums in a grin.
- Hands drawn separately: padded joints, knuckle bumps, crease ticks, short dark nails.

## Texture
- Ticks, dots, short dash rows; skin pores, stubble, directional fur/knit; real plaid/florals/brocade;
  broken stone courses with branching cracks; wood grain ticks and plank seams. No long hatching.

## Sets and light
- Layers: sky / back / middle / foreground. Light and shadow = two flat tones split by hard diagonal edges.
- Night: salmon/pink light, cobalt shadow, pale moon with soft halo. Day: pale blue sky, warm sunlit
  surfaces, blue-violet shadows. Indoors: one warm shaft from a window/door across a cool room.
- One sparkle glint on a lamp, coin or blade. Defocus the set behind close-ups.
- Every noun in the script gets a visual (letters, money, food, animals, weapons).

## Finish pass (code, after keyframes/clips, before captions)
Soften ink ~1 px -> unsharp radius 5 at 60% (faint pale rim) -> slow drifting mottling -> chroma blurred
more than luma, colour channels offset ~2 px -> gentle bloom, warmth, lifted deep-brown blacks, light
vignette, fine luminance-only grain. Fills stay smooth. Captions burned in last.

## Captions
Bold rounded yellow `#ffe21a`, dark outline, 1-3 words, lower-middle but **above 72% of frame height**
(Shorts UI) and never over a face or hand; each chunk starts dim for 3 frames, then full brightness.
