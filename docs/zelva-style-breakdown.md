# Zelva-style shorts: how they're made

Reference videos analysed (from Drive, 1080×1920, 24 fps):

| Video | Length | Views at analysis |
|---|---|---|
| They Sent Divers Into A Desert Mine 😱 | 1:45 | 656K |
| How 22 Orphans Saved Millions of Lives 😮 | 1:27 | 891K |
| He Planted Flowers For His Blind Wife 🥹 | 1:31 | 716K |

Method: every frame was measured with optical flow (zoom / pan / tilt per second, and how much
moves independently of the camera), frame-difference cut detection, plus frames sampled every
0.5 s and checked by eye. Audio measured with ffmpeg (loudness, silence, frequency bands).

---

## 1. The big finding: it's one long moving camera, not cartoon animation

- **The camera almost never stops.** Static frames are only 1–10% of the runtime. About 35% is slow
  drift (gentle push-in / pan) and **25–38% is fast movement** (fly-throughs, whip pans, crash zooms).
- **Push-ins dominate:** ~55–60% of moving samples push in, ~37% pull out.
- **Few hard cuts:** only one every ~7–8 s. But the *view* changes every ~2 s, because most scene
  changes happen *inside* a fast camera move (fly-through, whip, zoom-through) instead of a cut.
- **The worlds have real depth.** Backgrounds show 3D parallax (foreground posts slide past faster
  than the background) while still looking like flat ink-and-paint illustration.
- **Character animation is minimal and purposeful**: one clear action per shot (fist tapping the
  rock, hammers striking, pump lever pushing, a laugh, a head turn, mouth moving on a spoken line).
  Crowds just stand with small idle motion.

This combination (painted 2D look + 3D parallax + continuous fly-through camera + small
character actions + scenes morphing into each other) is the signature of **AI image-to-video
generation**, not hand animation. It's very likely made like this: consistent character images,
then image-to-video clips with prompted camera moves, stitched with motion transitions.

## 2. Camera move catalogue (with timestamps from the Divers video)

| Move | Where | What it does |
|---|---|---|
| **Slow push-in on a face** | 0:00 miner tapping the rock; most dialogue lines | Intimacy and tension. The default shot. |
| **FPV fly-through ("drone dive")** | 0:03–0:07 dives through the flood water, down the mine-shaft rails, then rises up the headframe tower to the surface | Shows scale/depth ("1000 ft under") in one unbroken move. Replaces 3–4 cuts. |
| **Crane-down reveal** | 0:07–0:09 lift cage → crowd waiting on top | Establishes the group / the stakes. |
| **Crash zoom to close-up** | 0:09.5 boss's face on "thinks he's dead"; 0:43 extreme close-up on his eye | Punctuates a key line. |
| **Graphic match transition** | 0:43 round eyeglass lens → round diving-helmet porthole | Jump to a new place via matching shapes. |
| **Push into a face → flashback** | 0:18 miner's face → "Back home in Italy" (his kids at a table) | Memory/backstory without a hard cut. |
| **Whip pan with motion blur** | 0:31 cave → desert pumps | Fast location change; always paired with a *whoosh*. |
| **White flash** | 0:10–0:11 lightning storm | Rhythm + drama; doubles as a cut. |
| **Low-angle hero lineup, slow truck** | 0:44–0:47 row of divers in the desert | "The team arrives" moment. |
| **Tracking alongside** | 1:04–1:07 diver feeling his way along the pipe underwater | Follows the action, slower to build suspense. |
| **Macro insert** | 1:08 gloved hand tapping the pipe | Puts the key detail on screen (the taps). |
| **Rise into light + lens flare / god rays** | 1:36–1:38 miner sees the sky, laughing | Emotional climax: warm light pours in. |

Orphans and Flowers use the same vocabulary: macro insert (blade on a child's arm), crash zoom to a
face, aerial over the ocean, fly-through below deck, push-in flashbacks.

## 3. Look

- Flat ink-and-paint characters: thin black outlines, sketchy hatching on hair/beards, slightly
  caricatured faces (big noses/jaws, small eyes), round red blush cheeks.
- Painterly 3D-feeling environments with strong **golden-hour / sunset light**, long shadows,
  volumetric light shafts, lens flares; subtle paper grain.
- Muted retro palette: dusty blue, salmon/terracotta, mustard, teal for underwater/night.
- Each location gets its own color key (red desert, teal flood water, blue night cave, warm interior).

## 4. Captions

- 1–3 words at a time, changing roughly every 0.5–1 s, synced to the voice.
- Heavy rounded sans (Poppins ExtraBold / Gilroy Black style), **mustard yellow** with dark
  outline + soft shadow.
- Placed slightly below center (about 60% down), not at the very bottom, so they stay clear
  of the Shorts UI.

## 5. Sound

- **Music bed from first to last frame**: zero silent gaps (no stretch below −45 dB over 0.3 s).
- Loudness about −17 LUFS, heavily compressed (range only ~3.5 LU), so it's punchy on phones.
- Strong low end: cinematic booms/impacts and whooshes under the transitions.
- One narrator; characters get short spoken lines ("Why don't you use a diver?", "I feel great.").

## 6. Story structure (Divers)

1. **Hook, mid-action (0–3 s):** trapped man tapping on rock "again and again".
2. **Stakes:** 1000 ft underground, mine flooded in one afternoon, everyone thinks he's dead.
3. **Human stakes:** flashback, five kids back in Italy.
4. **Hope:** "Tap tap tap." "He's alive!"
5. **Obstacle:** pumps only drop the water a few centimeters a night.
6. **Unexpected idea:** the boss's seven-year-old son: "Why don't you use a diver?" In a desert.
7. **Mission:** divers sent from far away, train races, the dive, taps on the pipe.
8. **Payoff:** he sees the sky.
9. **Punchline epilogue:** "A week later… 'I feel great. I'm going back to the mine.'" Ends on a
   callback image (raised lantern, mirroring the raised fist of the opening).

## 7. Recipe to reproduce (for our famous-people stories)

1. **Script:** ~1:30, hook in the first 3 s, 6–9 beats as above, a twist, a punchline or
   emotional final line. Fact-check every claim.
2. **Characters:** one reference sheet per person in this ink-and-paint style (stylized
   caricature, never photoreal), reused in every shot for consistency.
3. **Keyframes:** one image per beat (~25–40 per video), each with a planned camera move from the table above.
4. **Image-to-video:** 3–6 s clips, prompting the camera explicitly ("slow push-in", "FPV
   fly-through down the shaft and up the tower", "crash zoom to eye"). Use start+end frame
   generation where two scenes should flow into each other.
5. **Edit:** speed-ramp the fast moves, add whip/zoom-blur and white-flash transitions, a whoosh on every transition, continuous music bed, narrator VO, 1–3-word yellow captions. Master to about −16/−17 LUFS.

Tools already connected: Higgsfield (character sheets, image/video generation, editing room),
ElevenLabs (narrator voice).
