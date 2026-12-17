# Playbook: true-story videos that keep people watching (reusable for any project)

Written 16 Dec 2026 from the "Survived Anyway" Shorts work. Safe to copy into other projects.
No secrets, no account ids here (those live in after-31-plan.md / drive.md).
How to use it in another session: "Read brain/PLAYBOOK-story-videos.md from Vicevinnybeats/Shorts first."

## 1. Story loop (the "dopamine loop")
1. STAKES in line 1: a named person + a clear danger. No year/age/job first.
2. BIG QUESTION right after: "How did she live?" / "How does he get out?"
3. HEAD FAKE: a true turn the viewer does not expect ("Home... is Nagasaki").
4. RE-HOOK before attention drops: Shorts every ~12-15 s; long-form every ~60-90 s (each chapter ends on an open question).
5. LOOP / PAYOFF: the end answers the big question and points back to the start (Shorts) or to the next video (long-form).
- Every re-hook must be TRUE. No fake cliffhangers. Facts need 2+ sources.
- Cut flat setup lines; move background info to after the first re-hook.
- Check: compare the swipe-away / drop-off seconds in analytics with where the re-hooks are.
- YouTube retention data: YouTube Analytics API reports (metrics audienceWatchRatio, dimension elapsedVideoTimeRatio,
  filter video==ID); data appears 24-48 h after posting.
- Improve day by day: after every post read the numbers, write one lesson, apply it to the next video.
- SCRIPT SCORECARD before every render (4 steps, from the "addictive.storytelling" prompt, 17 Dec):
  1. Someone to root for + what they could lose + HOW MUCH TIME they have (a clock: air, cold, days, fuel).
  2. A question that makes you wonder what happens next.
  3. A REAL detail that changes what you expect (head fake), framed as a turn, not just stated.
  4. As soon as one question is answered, open the next one (no answered-and-flat line without a new question).
  Score each step strong / partial / missing. Fix every partial or missing before rendering. Keep the facts; if a fact is missing, research it (2+ sources), never invent it.
  Day 2 re-hook (Vesna) audit: 1 partial (no clock; name/age/job line still at ~5 s), 2 strong, 3 partial (food cart and snow/trees stated, not turned), 4 strong (3 true re-hooks).

## 2. Story rules (channel)
- The survivor is the hero. No gore. No faces in clouds. No logos, flags or insignia.
- Fact sheet per story (brain/epNN-*-facts.md) before writing a single line.

## 3. Picture
- Ink-painted three.js style, 1080x1920 for Shorts, 1920x1080 for long-form.
- Cameras: don't always push in; mix pull-outs, drifts, wides. Keep the subject in frame (check stills).
- Hands and objects must touch for real; nothing passes through furniture. Check a contact sheet per video.
- Text never over mouths/faces.

## 4. Sound
- Voice: Gemini TTS via GitHub Actions voice.yml (free). Style prompt per episode.
- SFX: Openverse (CC0 preferred; note any CC-BY credit), mixed under the voice; music bed about -34 LUFS, voice about -16 LUFS.

## 5. Export quality
- Frames JPEG 0.98, x264 `-preset slow -crf 17 -maxrate 16M -bufsize 32M`.
- Instagram re-compresses hard; if it looks soft, lower grain (`--grain 0.5`) before raising bitrate. Wait for IG processing before judging.

## 6. Re-hook remakes without re-rendering everything
- Edit list (pipeline/three/edl.py in LittleEpicShorts): cuts + inserted lines; maps picture new->old and sound/captions old->new.
- Only the inserted shots and voice lines are new; the rest re-renders from the same scene code.
- Put cuts and inserts on old shot boundaries; check a still inside every insert (stray title cards, back-of-head framing).
- Posting file for Buffer/Zapier: under ~100 MB (CRF 18, max 7 Mbps).

## 7. Posting + automation (free)
- Buffer (free: max 10 queued posts per channel, deleting frees a slot) driven through Zapier.
- YouTube API via Zapier: comments can be posted, not pinned. Custom thumbnails need a verified channel.
- Never post or upload without the owner's explicit OK.

## 8. Money facts (checked 16 Dec 2026, re-check before relying on them)
- Mid-roll ads need a video of 8:00 or longer (YouTube help: "Manage mid-roll ad breaks in long videos").
- Shorts earn from a shared pool, very low RPM (rough third-party figure $0.03-0.07 per 1000 views);
  long-form RPM is many times higher (ranges like $1.6-29 quoted, niche dependent).
- YPP: only long-form public watch hours count for the 4000-hour path; Shorts count only via the 10M Shorts views path.
- Practical target for long-form: 8-14 min, one mid-roll per ~8-10 min of content, ad breaks placed at natural chapter cliffhangers.

## 9. Long-form structure (16:9, 8-14 min)
- 0:00-0:30 cold open: the worst moment, then "How did he get here, and how did he get out?"
- Chapters of 1.5-3 min, each ending on a true open question (= re-hook and natural ad-break spot).
- Halfway head fake (the moment it seems over / gets worse).
- Last 60 s: payoff + what happened after + a pointer to a related Short or the next long video.
- Reuse the Shorts: every long video can be cut into 2-3 Shorts that link back to it.
