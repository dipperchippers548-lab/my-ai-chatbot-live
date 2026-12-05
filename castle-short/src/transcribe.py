from faster_whisper import WhisperModel
import json
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=4)
segs,_=m.transcribe('audio/voiceover.mp3',word_timestamps=True,beam_size=5)
words=[]
for s in segs:
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}",flush=True)
    for w in s.words: words.append({'w':w.word.strip(),'s':round(w.start,3),'e':round(w.end,3)})
json.dump(words,open('build/words_raw.json','w'),indent=0)
print('DONE',len(words))
