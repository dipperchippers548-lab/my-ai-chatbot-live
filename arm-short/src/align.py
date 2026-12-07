"""Forced-align the known script to the voiceover with PocketSphinx -> build/words.json"""
import json, re, wave
from pocketsphinx import Decoder
SCRIPT = ('You sneeze so fucking hard your desk slides out of the classroom. '
 "So you, being a funkin' genius, hold the next one in to be polite. "
 'It comes out your ears like a fucking fire alarm. '
 'The whole school evacuates. '
 'The fire chief gives you a medal. '
 'The nurse says, "Okay. Take a deep breath." '
 'So you do. '
 'AHHH-CHOO! '
 'The nurse is in the parking lot. '
 'Fuck. '
 'I know. '
 'You get a job at the airport as a fucking jet engine. '
 '"Ready for takeoff." '
 'You sniff the pepper. Choo. '
 'The plane lands in Japan in four seconds. '
 'Genius. '
 'Wait. '
 'FUCK. '
 "The next flight isn't until summer. "
 'Perfect. Every day you hold it in, it gets stronger. '
 "So you don't sneeze for six fucking months. "
 'Your nose gets so big a bird moves in. '
 'They roll you to the airport in a fucking wheelbarrow. '
 'Six months later. '
 '"Ready for takeoff." '
 'You sniff the pepper. '
 'AHHHHHH-CHOOOO! '
 'Every plane on Earth takes off at once. '
 'The airport is now on the moon. '
 'And you still need to sneeze. '
 'FUCKING GENIUS! ')
SPOKEN = {"funkin'": "funkin", "AHHH-CHOO!": "ah choo", "AHHHHHH-CHOOOO!": "ah choo", "Choo.": "choo", "FUCK.": "fuck", "\"Okay.": "okay", "\"Ready": "ready", "takeoff.\"": "take off", "breath.\"": "breath", "isn't": "isn't"}
shown = SCRIPT.split(); spoken = []; owner = []
for i, w in enumerate(shown):
    for p in (SPOKEN.get(w) or re.sub(r"[^a-z' -]", "", w.lower()).replace("-", " ")).split(): spoken.append(p); owner.append(i)
w = wave.open("build/voice16k.wav"); pcm = w.readframes(w.getnframes()); w.close()
d = Decoder(samprate=16000)
for wd, ph in (("funkin", "F AH NG K IH N"), ("choo", "CH UW"), ("ah", "AA"), ("evacuates", "IH V AE K Y UW EY T S")):
    if d.lookup_word(wd) is None: d.add_word(wd, ph, True)
print("missing from dictionary:", [p for p in set(spoken) if d.lookup_word(p) is None])
d.set_align_text(" ".join(spoken)); d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
segs = [(re.sub(r"\(\d+\)", "", s.word), s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word not in ("<sil>", "(NULL)", "<s>", "</s>") and not s.word.startswith("+")]
got = [s[0] for s in segs]
if got != spoken:
    import difflib; print("DIFF", [d for d in difflib.ndiff(spoken, got) if d[0] in "+-"][:20]); raise SystemExit(1)
out = []
for i, word in enumerate(shown):
    idx = [k for k, o in enumerate(owner) if o == i]; out.append({"w": word, "s": round(segs[idx[0]][1], 2), "e": round(segs[idx[-1]][2], 2)})
json.dump(out, open("build/words.json", "w"), indent=0)
print(" ".join(f'{o["s"]:.2f}:{o["w"]}' for o in out))
