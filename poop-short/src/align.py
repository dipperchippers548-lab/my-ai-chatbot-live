"""Forced-align the known script to the voiceover with PocketSphinx -> build/words.json"""
import json, re, wave
from pocketsphinx import Decoder
SCRIPT = ("You're at a house party, and you take a shit so fucking big the toilet groans. "
 'It smells like a dead raccoon ate another dead raccoon. And there\'s a line outside the door. '
 '"Bro, hurry up!" '
 'If you open that door, everyone will know. '
 "So you, being a funkin' genius, spray the whole can of air freshener. "
 'PUSSSS! '
 'Now it smells like lavender and shit. The cloud turns green. It leaks under the door, and the whole line passes out. '
 'Fuck. '
 'I know. '
 "So you make a plan. You'll just wait in here until everyone goes home. "
 'Genius. '
 'Wait. '
 'Fuck. '
 "The party doesn't end until midnight. "
 'Perfect. '
 'More time for the smell to fade. '
 "Nine o'clock, you count the tiles. Ten o'clock, you name the shampoo bottles. Eleven, you make friends with a spider. "
 'Midnight. Silence. You open the door. '
 'WHOOSH! '
 'Five hours of smell hits the hallway at once. The windows fog up. A news helicopter shows up. '
 'Now the whole city knows. '
 'Fucking genius. ')
SPOKEN = {"funkin'": "funkin", "PUSSSS!": "puss", "WHOOSH!": "whoosh", "\"Bro,": "bro", "up!\"": "up", "o'clock,": "o'clock"}
shown = SCRIPT.split(); spoken = []; owner = []
for i, w in enumerate(shown):
    for p in (SPOKEN.get(w) or re.sub(r"[^a-z' -]", "", w.lower()).replace("-", " ")).split(): spoken.append(p); owner.append(i)
w = wave.open("build/voice16k.wav"); pcm = w.readframes(w.getnframes()); w.close()
d = Decoder(samprate=16000)
for wd, ph in (("funkin", "F AH NG K IH N"), ("choo", "CH UW"), ("ah", "AA"), ("bing", "B IH NG"), ("wifi", "W AY F AY"), ("puss", "P UH S"), ("whoosh", "W UW SH"), ("bro", "B R OW")):
    if d.lookup_word(wd) is None: d.add_word(wd, ph, True)
print("missing from dictionary:", [p for p in set(spoken) if d.lookup_word(p) is None])
# free decode in 15 s windows, then fuzzy-match to the script (forced align fails on long TTS files)
import difflib
segs = []
for st in range(0, len(pcm), 32000 * 15):
    dd = Decoder(samprate=16000); dd.start_utt(); dd.process_raw(pcm[st:st + 32000 * 15], full_utt=True); dd.end_utt()
    for sg in dd.seg():
        wd = re.sub(r"\(\d+\)", "", sg.word)
        if wd in ("<sil>", "(NULL)", "<s>", "</s>", "[NOISE]") or wd.startswith("+") or wd.startswith("["): continue
        segs.append((wd, st / 32000 + sg.start_frame / 100, st / 32000 + (sg.end_frame + 1) / 100))
got = [x[0] for x in segs]
tim = [None] * len(spoken)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, spoken, got, autojunk=False).get_opcodes():
    if tag == "equal":
        for k in range(i2 - i1): tim[i1 + k] = segs[j1 + k][1:]
    elif tag == "replace" and j2 > j1:
        t0, t1 = segs[j1][1], segs[j2 - 1][2]
        for k in range(i2 - i1): tim[i1 + k] = (t0 + (t1 - t0) * k / (i2 - i1), t0 + (t1 - t0) * (k + 1) / (i2 - i1))
# fill gaps by interpolation
for i in range(len(tim)):
    if tim[i] is None:
        p = next((tim[j][1] for j in range(i - 1, -1, -1) if tim[j]), 0.0); q_i = next((j for j in range(i + 1, len(tim)) if tim[j]), None)
        q = tim[q_i][0] if q_i is not None else p + .3; n = (q_i - i) if q_i is not None else 1
        tim[i] = (p, p + (q - p) / (n + 1) * 1.0 if q > p else p + .2)
print("matched", sum(1 for x in difflib.SequenceMatcher(None, spoken, got, autojunk=False).get_matching_blocks() for _ in range(x.size)), "of", len(spoken))
out = []
for i, word in enumerate(shown):
    idx = [k for k, o in enumerate(owner) if o == i]; out.append({"w": word, "s": round(tim[idx[0]][0], 2), "e": round(tim[idx[-1]][1], 2)})
json.dump(out, open("build/words.json", "w"), indent=0)
print(" ".join(f'{o["s"]:.2f}:{o["w"]}' for o in out))
