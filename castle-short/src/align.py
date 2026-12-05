"""Forced-align the known script to the original voiceover with PocketSphinx -> build/words.json (original times)"""
import json, re, wave
from pocketsphinx import Decoder
SCRIPT = ("He nailed wet cow skins all over the castle gate. You see, an army is camped at the bottom of the hill, and every single one of their arrows is on fire. "
 "So while everyone else sharpens swords, he's hauling buckets of water to a pile of smelly cow hides. The lord holds his nose. "
 "\"Are we defending a castle or opening a shoe shop?\" Even the lord's advisor laughs, and paints his own tower with shiny pine tar, so it's the fanciest tower in the kingdom. "
 "That night, he's still up there, pouring water on the skins every hour, while the whole castle complains about the smell. "
 "At sunrise, a thousand flaming arrows come over the hill. They hit the gate, sizzle, and drop into the mud. "
 "So the enemy rolls a cart of burning hay right up against it. Smoke everywhere. But the gate just steams like a kettle. "
 "Then one stray arrow lands on the advisor's shiny tower. "
 "You see, try holding a paper cup of water over a candle. The water boils, but the paper never burns, because it can't get hotter than the water inside it. "
 "A soaking wet skin works the same way. Fire can't heat it enough to catch. Pine tar, on the other hand, is basically a torch. "
 "So by lunch, the smelly gate is still standing, and the fanciest tower in the kingdom is a chimney.")
shown = SCRIPT.split(); spoken = []; owner = []
for i, w in enumerate(shown):
    for p in re.sub(r"[^a-z' -]", "", w.lower()).replace("-", " ").split(): spoken.append(p); owner.append(i)
w = wave.open("build/voice16k.wav"); pcm = w.readframes(w.getnframes()); w.close()
d = Decoder(samprate=16000)
if d.lookup_word("advisor's") is None: d.add_word("advisor's", "AE D V AY Z ER Z", True)
print("missing from dictionary:", [p for p in set(spoken) if d.lookup_word(p) is None])
d.set_align_text(" ".join(spoken)); d.start_utt(); d.process_raw(pcm, full_utt=True); d.end_utt()
segs = [(re.sub(r"\(\d+\)", "", s.word), s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg() if s.word not in ("<sil>", "(NULL)", "<s>", "</s>") and not s.word.startswith("+")]
assert [s[0] for s in segs] == spoken, (len(segs), len(spoken))
out = []
for i, word in enumerate(shown):
    idx = [k for k, o in enumerate(owner) if o == i]; out.append({"w": word, "s": round(segs[idx[0]][1], 2), "e": round(segs[idx[-1]][2], 2)})
json.dump(out, open("build/words.json", "w"), indent=0)
print(" ".join(f'{o["s"]:.2f}:{o["w"]}' for o in out))
