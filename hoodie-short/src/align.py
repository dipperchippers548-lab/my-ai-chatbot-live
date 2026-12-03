"""Forced-align the known script to the voiceover with PocketSphinx -> build/words.json"""
import json, re, wave
from pocketsphinx import Decoder
SCRIPT = ("You've worn the same fucking hoodie for 365 days straight. "
 "It's so crusty it stands up by itself. "
 "Flies don't land on it. They fucking pay rent. "
 "Your mom tries to wash it and the washing machine throws the fuck up. "
 "So you, being a funkin' genius, "
 "spray it with fifty cans of body spray. "
 "NOW IT SMELLS LIKE A FUCKING CANDLE STORE ON FIRE! "
 "A girl walks by and passes the fuck out. "
 "A perfume company buys the smell for ten million dollars. "
 "You're rich by dinner. "
 "Wait. FUCK. "
 "They sell it to every single fucking guy in America. "
 "The birds fly south. In June. "
 "The army sprays it once and the enemy surrenders in four seconds. "
 "You finally wash the hoodie. "
 "It's so fucking soft. "
 "Your mom cries. "
 "FUCKING GENIUS!")
SPOKEN = {"You've": "youve", "365": "three hundred sixty five", "It's": "its", "don't": "dont", "funkin'": "funkin", "You're": "youre"}
shown = SCRIPT.split(); spoken = []; owner = []
for i, w in enumerate(shown):
    for p in (SPOKEN.get(w) or re.sub(r"[^a-z' -]", "", w.lower()).replace("-", " ")).split(): spoken.append(p); owner.append(i)
w = wave.open("build/voice16k.wav"); pcm = w.readframes(w.getnframes()); w.close()
d = Decoder(samprate=16000)
for wd, ph in (("funkin", "F AH NG K IH N"), ("youre", "Y UH R"), ("its", "IH T S"), ("youve", "Y UW V"), ("dont", "D OW N T"), ("hoodie", "HH UH D IY")):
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
