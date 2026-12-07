"""Forced-align the known script to the voiceover with PocketSphinx -> build/words.json"""
import json, re, wave
from pocketsphinx import Decoder
SCRIPT = ("You raise your hand to ask the specialist a question, and your arm shoots off so fucking hard it goes through three walls. "
 'The whole clinic hits the floor. '
 'Someone calls 911. '
 'Four cops come through the door with riot shields. '
 '"Put your hands behind your fucking back, dummy." '
 "So you, being a funkin' genius, put your other hand behind your back. "
 'BING! '
 'It goes off like a fucking shotgun. '
 'All four cops go out the window. '
 'Fuck. '
 'I know. '
 'Your arms grow back by Tuesday. '
 'So you get a job as the fucking T-shirt cannon at the stadium. '
 '"Ready. Aim. Fire." '
 'You flex. '
 'BING! '
 'The shirt lands in fucking Canada. '
 'Genius. '
 'Wait. Fuck. '
 "The next game isn't for six months. "
 'Perfect. '
 'The longer you hold it, the harder it shoots. '
 "So you don't move your arms for six fucking months. "
 'You eat cereal with your face. '
 'Your arms swell up like fucking watermelons. '
 'They roll you into the stadium on a fucking dolly. '
 'Six months later. '
 '"Ready. Aim. Fire." '
 'You flex. '
 'BOOM! '
 'Both arms go off like a fucking missile. '
 'They knock a satellite out of orbit. '
 'The whole country loses Wi-Fi. '
 'Four cops come through the door. '
 '"Put your hands behind your fucking back." '
 "You don't have any. "
 'Fucking genius. ')
SPOKEN = {"funkin'": "funkin", "911.": "nine one one", "T-shirt": "t shirt", "Wi-Fi.": "wifi", "isn't": "isn't", "don't": "don't", "\"Ready.": "ready", "Fire.\"": "fire", "dummy.\"": "dummy", "back.\"": "back", "BING!": "bing", "BOOM!": "boom", "\"Put": "put"}
shown = SCRIPT.split(); spoken = []; owner = []
for i, w in enumerate(shown):
    for p in (SPOKEN.get(w) or re.sub(r"[^a-z' -]", "", w.lower()).replace("-", " ")).split(): spoken.append(p); owner.append(i)
w = wave.open("build/voice16k.wav"); pcm = w.readframes(w.getnframes()); w.close()
d = Decoder(samprate=16000)
for wd, ph in (("funkin", "F AH NG K IH N"), ("choo", "CH UW"), ("ah", "AA"), ("bing", "B IH NG"), ("wifi", "W AY F AY")):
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
