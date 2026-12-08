"""CherryBop intro jingle - original, C major, 120 BPM, 5 bars (~11.5 s).
Same conventions as bubbles-short/src/song.py so its singing (vocals.py) and instruments (audio.py) can be reused.
Note syntax: 'word-with-syl-la-bles:midi/beats,midi/beats ...'  ('_:0/beats' = rest)."""
BPM = 120
BEAT = 60 / BPM
BAR = 4 * BEAT
PRE = 0.30
NBARS = 5
TAIL = 1.2
DUR = PRE + NBARS * BAR + TAIL
FPS = 24

def t_of(bar, beat=0.0):
    return PRE + ((bar - 1) * 4 + beat) * BEAT

# who sings each line: cherry (lead), mom, dad (an octave down)
SUNG = [
    (2, ('cherry',),              "Come and sing along with me,", "Come:67/.5 and:67/.5 sing:69/.5 a-long:67/.5,64/.5 with:65/.5 me:67/1"),
    (3, ('cherry', 'mom', 'dad'), "dance and play with family!",   "dance:69/.5 and:67/.5 play:65/.5 with:64/.5 fam-i-ly:62/.5,64/.5,60/1"),
    (4, ('cherry', 'mom', 'dad'), "Cherry Bop!",                   "Cher-ry:72/.5,72/.5 Bop:76/1"),
    (5, ('cherry', 'mom', 'dad'), "Cherry Bop!",                   "Cher-ry:76/.5,74/.5 Bop:72/2"),
]
VOICES = {'cherry': ('en-US-AnaNeural', '-6%', 0.0), 'mom': ('en-US-JennyNeural', '-4%', 0.0), 'dad': ('en-US-GuyNeural', '-4%', -12.0)}
# spoken: (bar, beat, who, text, voice, rate, pitch)
SPOKEN = [
    (1, 1.0, 'cherry', "Hi friends!", 'en-US-AnaNeural', '+0%', '+10Hz'),
    (4, 2.5, 'bip', "Bop!", 'en-US-AnaNeural', '+10%', '+70Hz'),
    (4, 3.25, 'bop', "Bop!", 'en-US-AnaNeural', '+10%', '+95Hz'),
]
C, F, G, G7 = (48, 'maj'), (53, 'maj'), (43, 'maj'), (43, 'dom7')
CHORDS = {1: [(0, *C)], 2: [(0, *C), (2, *F)], 3: [(0, *F), (2, *G7), (3, *C)], 4: [(0, *C), (2, *F)], 5: [(0, *G), (1, *C)]}
# SFX / story events: (bar, beat, kind)
EVENTS = [
    (1, 0.0, 'sparkle'),
    (2, 0.0, 'pop'), (2, 2.0, 'pop'),          # Mommy, then Daddy pop in
    (3, 3.2, 'whoosh'),                         # zoom into Cherry's badge
    (4, 0.0, 'popbig'),                         # the cherries land
    *[(4, .15 + .12 * k, 'pop') for k in range(9)],   # letters pop in
    (4, 2.5, 'jump'), (4, 3.25, 'jump'),        # Bip, Bop hop
    (5, 0.0, 'sparkle'), (5, 3.0, 'chime'),
]

def parse_notes(spec):
    words, b = [], 0.0
    for tok in spec.split():
        w, ns = tok.split(':'); notes = ns.split(',')
        syl = w.split('-')
        if w == '_':
            b += float(notes[0].split('/')[1]); continue
        assert len(syl) == len(notes), (w, notes)
        ent = {'word': w.replace('-', ''), 'syl': []}
        for s, n in zip(syl, notes):
            m, d = n.split('/'); ent['syl'].append((s, int(m), b, float(d))); b += float(d)
        words.append(ent)
    assert b <= 4.01, (spec, b)
    return words
