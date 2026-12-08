# Episode 1 — "Cherry, Cherry, Yes Papa" (production plan, draft)

Traditional rhyme (public domain). Our own arrangement, staging and jokes; we do not copy any other channel's shots.

- **Length:** about 2:07 (song), after the mascot intro. 4 verses with short dance breaks, then the end screen.
- **Cast:** Cherry, Papa and Mommy only. Bip & Bop are the channel logo and appear only in the intro, like CoComelon's watermelon.
- **Vocals:** code-sung. TTS voices are re-timed and re-pitched onto the melody by the Bubble Song engine (`nursery/song/sing.py`). Cherry is AnaNeural, Papa is GuyNeural (an octave down), Mommy is AvaNeural. Each has one fixed pitch for the whole song.
- **Tempo:** 100 BPM, A major, bouncy. No key change. A narrow, chant-like tune so every voice stays at its normal pitch. Same instruments as the intro (marimba, xylophone, pizzicato, glockenspiel) plus the vocal.
- **Set:** Cherry's kitchen at night: moon in the window, counter, sugar jar, cookie jar, cake on a stand, warm lamp light.

## Song structure

| Bars | Part | Content |
|---|---|---|
| 1–4 | Intro | Sneaky tiptoe music: Cherry sneaks to the sugar jar. Lamp click and freeze on bar 4 |
| 5–12 | Verse 1 | Papa + Cherry: **sugar** (classic) |
| 13–16 | Break | "Let's dance!" Cherry + Papa groove and clap |
| 17–24 | Verse 2 | Mommy + Cherry: **cookies** |
| 25–28 | Break | "Dance with me, Mommy!" |
| 29–36 | Verse 3 | Twist: **Mommy catches Daddy** eating cake ("Daddy, Daddy / Yes, Mommy") |
| 37–40 | Break | "Everybody dance!" |
| 41–48 | Verse 4 | Healthy ending: "Eating cherries? **Yes**, Papa!" / "Yummy, yummy? Yes, Mommy!" / everyone: "Happy tummy! Ha ha ha!" |
| 49–52 | Outro | "Bye bye!" End screen: Cherry waves, "Subscribe" and next-video tiles |

## Verse 1 — shot by shot (verses 2–4 follow the same pattern)

| Lyric | Shot | Action |
|---|---|---|
| "Cherry, Cherry!" | Wide: kitchen | Cherry tiptoes to the counter holding the sugar jar. Papa's lamp clicks on and she freezes mid-step (startle hop, wide eyes) |
| "Yes, Papa?" | Close-up: Cherry | Hides the jar behind her back, innocent grin, sways side to side, flutters her lashes |
| "Eating sugar?" | Close-up: Papa | Leans in, raised eyebrow, points |
| "No, Papa!" | Medium: Cherry | Big head shake. Cutaway: the jar wobbles behind her back (audience gag) |
| "Telling lies?" | Two-shot | Papa puts his hands on his hips, taps his foot, squints |
| "No, Papa!" | Close-up: Cherry | Shakes her head and covers her mouth. Sugar sparkle on her cheek |
| "Open your mouth!" | Over Papa's shoulder | Papa crouches to her level |
| "Ha ha ha!" | Two-shot, pushes in | Cherry opens her mouth: sugar sparkles. Both burst out laughing, Papa ruffles her hair, Cherry does a giggle bounce |

## New animation needed

- Moves:
  - tiptoe sneak walk
  - startle and freeze
  - hide behind the back
  - finger wag and point
  - foot tap
  - giggle bounce (shoulder shake + happy eyes)
  - crouch to child level
  - laugh
- Prop attach: object held in the hand (jar, cookie, cake slice), following the hand bone.
- Look-at: eyes and head aim at another character.
- Mommy and Daddy: tune their poses (pose_lab mom/dad) and add groove, walk and gestures.
- Lip sync: mouth shapes timed to the vocal track.
- Facial: surprised, guilty, sneaky, giggling, stern-but-kind.

## Build order

1. **Song:**
   1. Lock the lyrics.
   2. Arrange the music.
   3. Make the vocal (method still to decide).
   4. Export the timing of each lyric line.
2. **Set:** procedural kitchen and props.
3. **Moves:** the new moves above, plus the adult rigs.
4. **Choreography:** ep01.py timeline, line by line, driven by the lyric timing.
5. **Playblast:** fast Workbench preview of the whole episode, for review and approval.
6. **Final render:**
   - Cycles takes about 19 s a frame at 720p. A 2-minute episode is 2880 frames, which is about 15 h at 720p and more at 1080p.
   - Try EEVEE or fewer samples to make it faster.
7. **Polish:** on-screen lyrics, end screen, thumbnail.
