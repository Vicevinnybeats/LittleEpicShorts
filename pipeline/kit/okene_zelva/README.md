# Day 5 (Okene) in the Zelva Style Kit look

Kit: https://zelva-kit.pages.dev/ (by @nicoovance, MIT). Its own pipeline makes every image and clip with paid Higgsfield
credits and the voice with ElevenLabs, so it is NOT used as-is (channel rule: free only). Used from the kit: the measured
look rules (STYLE_BIBLE, RULEBOOK), colour rules (cobalt shadows + peach light, rose/brown skin, one hard shadow tone),
caption spec (tools/captions.py: Poppins ExtraBold, #EEC10C, 80% height).

Built on the Ricks Clips kit project `pipeline/kit/okene` (same world, shots, cameras, voice):
- `zel.js`: new 2D character drawer `zrick()` (same API as `rick()`): ink caricatures, big nose, blush, freckles,
  dot pupils, hatching ticks, flat fills with one blue hard shadow. Appended to `web/toon.js` after the cast.
- `story.js`: cast colours (skins), `T.zrick`, warmer `day` light.
- `main.js`: grade (cobalt shadows / peach highlights), film grain + riso speckle, card tint softened 45% toward white.
- `zelva_render.sh`: 2832 frames + Zelva captions + the Day 5 emotional audio.
