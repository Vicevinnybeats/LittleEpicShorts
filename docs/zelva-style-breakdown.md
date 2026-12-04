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

**Lighting, measured over every 3rd frame:**

| | Divers | Orphans | Flowers |
|---|---|---|---|
| Avg brightness (0–100) | 35 | 50 | 45 |
| Dark frames (10th pct) → bright (90th pct) | 11 → 64 | 25 → 63 | 27 → 63 |
| Saturation | 48% | 41% | 47% |
| Warm-dominant frames | 16% | 52% | 17% |
| Cool-dominant frames | 36% | 22% | 53% |

- **Moody overall:** average brightness only 35–50%. Highlights never blow out (90th
  percentile ≈ 63), so it looks like dusk, not daylight.
- **Temperature tells the story:** cool blue/teal = danger, night, trapped, grief; warm
  orange/peach = home, hope, sunrise, payoff. The Divers video is mostly cool and switches to
  warm sunlight at the rescue.
- **One strong key light per shot:** a low sun, a lantern, a window shaft or god rays, with
  long shadows and rim light on characters. Shadows are colored (navy/plum), never grey.
- **Measured palette:** navy #232E41, near-black #0D1015, sky blue #92B7CF, slate #4F657B,
  terracotta #C96F4D, salmon skin #E69881, peach #EEA190, gold #CB8749, cream #EBD3BE.

## 4. Captions (measured on 1080×1920 frames)

- **Fill:** mustard yellow, measured **#DFAB11** (range #DFAB11–#E2B81C across videos).
- **Outline:** near-black (#0A0305), thick (about 6 px), plus a hard drop shadow down-right.
- **Font:** heavy geometric sans with tight letter spacing (Poppins Black / Montserrat Black
  look-alike), sentence case, keeps the punctuation ("thinks he's dead.").
- **Size:** lettering about 60 px tall with ascenders, so roughly a 72–80 px font. One line, up to
  about 650 px wide, centered.
- **Position:** top of text at about y = 1480, i.e. **77–79% down the frame**: low, but above
  the Shorts title/buttons area.
- **Timing:** 1–4 words per caption, about 0.5–1.2 s each, synced to the voice. No karaoke
  highlight and no animation: they just cut on.
- Captions are on screen nearly the whole video; they stay off only for a few beats with no
  narration.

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

---

## 8. Which themes grab attention (from Zelva's own numbers)

Views for the channel's 13 latest shorts (30.3K subscribers, so anything above ~300K went viral):

| Title | Views | Theme |
|---|---|---|
| Why Millions Cheer A Real Killer 🤔 | 2.6M | Moral paradox |
| He Paid To Feed His Killers 🤔 | 2.1M | Moral paradox |
| How He Became California's First Millionaire 💰 | 1.3M | Money origin story |
| How 22 Orphans Saved Millions of Lives 😮 | 891K | Unlikely heroes save many |
| How He Won the Impossible Medal Twice 🎖️ | 739K | Impossible feat |
| He Planted Flowers For His Blind Wife 🥹 | 716K | Love / kindness |
| They Sent Divers Into A Desert Mine 😱 | 656K | Rescue + absurd twist |
| He Built The Monster That Killed Him 😨 | 398K | Irony / own creation backfires |
| How A Whole Town Got Away With Murder 🤫 | 112K | Dark crime |
| The Smartest Man on Earth's Dumbest Mistake 🤦‍♂️ | 90K | Genius fails |
| How a Chinese Spy Destroyed An Empire 💋 | 58K | Spy (newest, may still grow) |
| He Burned Alive To Save 400 Strangers ❤️‍🔥 | 44K | Sacrifice |
| The World's Youngest Soldier of WWII 🎖️ | 36K | War |

**What wins:**
1. **A contradiction in the title** ("cheer a killer", "feed his killers", "divers in a desert").
   The viewer *has* to know how both halves can be true.
2. **Money:** first millionaire, fortunes made or lost.
3. **Underdogs who save many people**, and **kindness with a twist**.
4. War, generic tragedy and spy stories did worst. They're too familiar unless they have a twist.

**Title formula:** `[Who] + [did something that seems impossible or contradictory]` + one emoji.
Keep it under ~45 characters and never reveal the twist in the title.

## 9. Theme ideas with famous people (fact-check each before scripting)

**Contradiction / paradox (strongest category)**
- *He Sold 10% of Apple for $800* 💸: Ronald Wayne, Apple's forgotten third co-founder (1976).
- *The Kid Who Said No To $1 Billion* 😳: Zuckerberg turns down Yahoo in 2006, at age 22.
- *The Video Game Company That Saved Nvidia* 🎮: Nvidia fails Sega's contract, and Sega
  pays them anyway.
- *He Paid $44 Billion… And Walked In With A Sink* 🚰: Musk buys Twitter.

**Rock bottom to fortune (money)**
- *He Had Money For One Last Rocket* 🚀: Musk in 2008, after three failed Falcon 1 launches.
- *He Gambled His Last $5,000 To Save FedEx* 🎰: Fred Smith in Las Vegas.
- *They Sold Cereal To Save Their Company* 🥣: Airbnb's founders and "Obama O's".
- *He Owed $900 Million… Personally* 💸: Trump in the early 1990s.
- *The Billionaire Who Cleaned Toilets* 🧽: Jensen Huang's childhood at a Kentucky boarding school.

**Kindness with a twist**
- *He Gave Away $8 Billion In Secret* 🤫: Chuck Feeney, founder of Duty Free Shoppers.
- *A Chocolate King Left Everything To Orphans* 🍫: Milton Hershey.
- *A Country Singer Helped Fund A Vaccine* 💉: Dolly Parton's $1M donation toward Moderna's research.

**Impossible feats / survival (Divers-style)**
- *He Got Shot… Then Spoke For 84 Minutes* 🎤: Teddy Roosevelt, 1912.
- *The Prisoner Who Escaped With A Price On His Head* 🏃: young Churchill in the Boer War.
- *One Man Stood At The KGB Door* 🚪: Putin in Dresden, 1989.

**Feuds and rivalries**
- *Two Brothers Split A Town In Half* 👟: Adidas vs Puma in Herzogenaurach.
- *A Tractor Maker Insulted By Ferrari* 🚜: how Lamborghini began.
- *The Man Who Lit Up The World Died Broke* ⚡: Tesla vs Edison.

**Rules for real people:** stylized caricature only (never photoreal), only documented facts,
no invented quotes for living people. Short spoken lines should come from real recorded quotes.

---

## 9. Second pass (2026-12-04): frame-by-frame, hooks to endings

Frames every 0.25 s for the first 4 s and every 1.5 s for the whole video, all three references.

**Look (what we got wrong in episode 1):** NOT a 1930s cel. A modern flat editorial-illustration look:
- Characters: clean, even-width black outlines, flat fills, almost no shading. Salmon-pink skin, orange nose tip,
  round red/orange blush on the cheeks, small dot or half-lid eyes. Hair, stubble, chest hair and fabric drawn as
  rows of tiny ink strokes. Big simple shapes (big nose/jaw, small eyes), never realistic proportions.
- Each character has an icon outfit that never changes (miner: cap, mustache, black vest, white shirt; farmer: white
  headband, blue work jacket; boss: bowler hat, beard, round glasses; wife: black sunglasses, long grey-black hair).
  The outfit carries the identity more than the face.
- Worlds look 3D-rendered behind flat characters: real perspective, soft depth of field, volumetric sun shafts,
  water caustics, painted texture.
- Lighting tells the story: one colour key per act. Flowers: pink/lavender happy -> deep blue night (grief, 0:15-0:29)
  -> warm orange barn (the idea) -> hot pink spring (payoff). Divers: navy/teal danger -> red desert -> golden sun at the
  rescue. Orphans: salmon sunset throughout, navy at night and in storms.

**Hook (0-3 s), the same recipe in all three:**
1. The first frame is an extreme close-up of a face or hand doing ONE physical action (fist tapping rock, a crying
   child and a knife, a smiling old man). The narration starts on frame 1, no title card, no music intro.
2. One sentence of 6-12 words states a paradox or high stakes: "He spent two years planting thousands of flowers
   for a wife who can't see a single one." / "He cuts a crying 3-year-old's arm with a tiny blade."
3. At 2.5-3 s the first big camera move reveals the scale: pull back from the farmer to a tiny figure in a giant
   field; dive from the miner down into the flooded shaft.

**Middle:** a different image every ~1.5-2 s (about 45-60 different images per 90 s video), cycling extreme
close-up / wide / insert (hands, a bottle, a blister) / reaction. Characters only do small actions: blink, cry,
mouth moving on a line, a head turn. Short spoken lines by characters ("Dad, why don't you use a diver?").
Moves seen: push-in on faces, pull-back reveals, top-down (flowers 0:39), drone flight over the field (1:18),
foreground blur rack focus (0:36), fly-through under water, low hero angle, rise into sunlight (divers 1:36).
Rare on-screen chapter card in thin caps ("22 ORPHAN BOYS / 70-DAY TRIP").

**Ending:** a callback to the first image (raised lantern = raised fist; the couple walks through the same field the
hook showed), lit by the warmest light of the video, plus one short spoken punchline or quote.

**Scale:** 2-4 main characters and 3-5 locations per video, reused many times. That is what makes 50 images possible.

## 10. Measured camera pass (2026-12-04, optical flow on all 3 videos)

Method: Farneback optical flow per frame, global similarity fit (zoom, pan, tilt, roll), residual motion = movement inside the frame; cuts from histogram jumps.

| video | length | shots | mean shot | shots with in-frame motion |
|---|---|---|---|---|
| divers | 105 s | 31 | 3.4 s | 29/31 |
| orphans | 87 s | 25 | 3.5 s | 23/25 |
| flowers | 91 s | 30 | 3.0 s | 30/30 |

- Correction to earlier notes: the picture does not change every 1.5 s by cutting. There are only 25-31 real cuts per video. The frequent "new image" feeling comes from big camera moves inside a single moving shot.
- Camera moves are huge: zoom changes of 2-3x in a push-in and 6-12x in a pull-out (opening shots: flowers pulls out to 0.16x in 4.25 s, orphans pushes in 2.5x in 5.7 s). About 40 % of shots are locked off, but they still have character motion.
- Almost every shot is real animation (characters move), not a still with a Ken Burns move.
- What people say online: no official workflow from Zelva. The channel bio says the creator is a filmmaker and animator adapting to AI; the studio site lists AI films and brand animation. One replication thread guesses Midjourney (designs), an image-edit model (character sheets) and Seedance 2.5 (motion). All paid.
- Our free answer: Qwen-Image-Edit keyframes from character sheets, then Wan 2.2 I2V 14B for every shot, with the camera move written first in the motion prompt.
