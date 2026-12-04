"""Forced-align the known script to the voiceover with PocketSphinx -> build/words.json"""
import json, re, wave
from pocketsphinx import Decoder
SCRIPT = ("DONTTTT YOUUUUUU FUCKINGGGGG DIEEEE ON MEEEE! "
 "Your phone's been on one percent for three days. "
 "Your charger is in the other room. That's ten whole steps. "
 "So you, being a funkin' genius, "
 "turn off everything in the house to save battery. "
 "Even your little brother's video game. "
 "HE SCREAMS SO LOUD THE WINDOWS FUCKING SHATTER! "
 "Still one percent. "
 "So you shut off the whole fucking city. "
 "Still one percent. "
 "So you climb a mountain in a thunderstorm and hold your phone to the sky. "
 "LIGHTNING HITS YOU SO HARD YOUR HAIR BECOMES A FUCKING ANTENNA! "
 "Your phone hits one thousand percent. "
 "Wait. FUCK. "
 "It charges so fast it blasts off like a rocket. "
 "NASA calls. They want it on Mars. "
 "They finally send it back. "
 "It's on one percent. "
 "FUCKING GENIUS!")
SPOKEN = {"DONTTTT": "dont", "YOUUUUUU": "you", "FUCKINGGGGG": "fucking", "DIEEEE": "die", "MEEEE!": "me", "phone's": "phones", "That's": "thats", "funkin'": "funkin", "brother's": "brothers", "It's": "its", "NASA": "nasa"}
shown = SCRIPT.split(); spoken = []; owner = []
for i, w in enumerate(shown):
    for p in (SPOKEN.get(w) or re.sub(r"[^a-z' -]", "", w.lower()).replace("-", " ")).split(): spoken.append(p); owner.append(i)
w = wave.open("build/voice16k.wav"); pcm = w.readframes(w.getnframes()); w.close()
d = Decoder(samprate=16000)
for wd, ph in (("funkin", "F AH NG K IH N"), ("its", "IH T S"), ("dont", "D OW N T"), ("phones", "F OW N Z"), ("thats", "DH AE T S"), ("brothers", "B R AH DH ER Z"), ("nasa", "N AE S AH")):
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
