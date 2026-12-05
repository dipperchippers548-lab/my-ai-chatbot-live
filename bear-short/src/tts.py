import sys, json, soundfile as sf
from kokoro_onnx import Kokoro
D='/tmp/claude-0/-home-user-my-ai-chatbot-live/38d148b5-4527-51dd-9bd1-3f71b08248fc/scratchpad/tts/'
k=Kokoro(D+'kokoro-v1.0.onnx',D+'voices-v1.0.bin')
LINES=json.load(open('src/lines.json'))
voice=sys.argv[1] if len(sys.argv)>1 else 'bm_george'
out={}
for key,(text,speed) in LINES.items():
    s,sr=k.create(text,voice=voice,speed=speed,lang='en-gb'); sf.write(f'audio/{key}.wav',s,sr); out[key]=round(len(s)/sr,2)
print(json.dumps(out))
