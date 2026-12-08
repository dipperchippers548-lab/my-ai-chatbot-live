"""Episode 1 song: "Cherry, Cherry, Yes Papa" (traditional rhyme, our own melody + arrangement).
A major (KEY = -3 from the written C), 100 BPM, 52 bars (~2:07). No key change: every voice stays in its own natural range.
Everything in the episode is timed from this file: who sings what on which bar, chords, sections, SFX events.
Note syntax per line: 'syl-la-bles:midi/beats,...'  ('_:0/beats' = rest). Melody is written in Cherry's register;
each singer's own transpose (SINGERS) is added when sung (Papa sings an octave down)."""
BPM = 100
KEY = -3          # A major: the tune's middle sits right on Cherry's (295 Hz) and Papa's (150 Hz) natural speaking pitch
BEAT = 60 / BPM
BAR = 4 * BEAT
PRE = 0.30
NBARS = 52
TAIL = 2.2
DUR = PRE + NBARS * BAR + TAIL

def t_of(bar, beat=0.0):
    """song time (s) of a 1-indexed bar + beat offset"""
    return PRE + ((bar - 1) * 4 + beat) * BEAT

# TTS voice per singer; tr = semitones added to the written melody; f0 = pitch-analysis range for that voice
# pitch: ONE fixed TTS pitch per character for the whole song ('auto' = aimed once at the middle of their sung range),
# so each character always sounds like the same person at their normal pitch
SINGERS = {
    'cherry': dict(voice='en-US-AnaNeural',   rate='-6%', tr=0,   f0=(110, 800), pitch='auto'),
    'papa':   dict(voice='en-US-GuyNeural',   rate='-4%', tr=-12, f0=(60, 400),  pitch='auto'),
    'mommy':  dict(voice='en-US-AvaNeural',   rate='-6%', tr=0,   f0=(90, 600),  pitch='auto'),
}

# ---- the 8 melody slots of a verse (one line per bar). Chords per slot: I  IV  ii  V | I  IV  ii-V  I
# a narrow, chant-like tune (D4..A4 written, 7 semitones) so nobody's voice ever jumps far from its normal pitch
CALL1  = "{a}-{b}:67/.75,64/.25 {a}-{b}:67/.75,64/1.25"            # "Cher-ry, Cher-ry!"   G E G E
ANS1   = "Yes:65/1 {a}-{b}:65/.5,69/1.5"                             # "Yes, Pa-pa?"         F F A
CALL2  = "{a}-{b}:65/.75,65/.25 {c}-{d}:67/.75,69/1.25"              # "Eat-ing su-gar?"     F F G A
CALL2S = "{a}-{b}:65/.75,65/.25 {c}:69/2"                            # "Eat-ing cake?"       F F A
ANS2   = "{w}:67/1 {a}-{b}:65/.5,62/1.5"                             # "No, Pa-pa!"          G F D
CALL3  = "{a}-{b}:64/.75,64/.25 {c}:67/2"                            # "Tell-ing lies?"      E E G
CALL3L = "{a}-{b}:64/.75,64/.25 {c}-{d}:67/.75,67/1.25"              # "Yum-my, yum-my?"     E E G G
ANS3   = "{w}:69/1 {a}-{b}:65/.5,65/1.5"                             # "No, Pa-pa!"          A F F
CALL4  = "O-pen:65/.75,65/.25 your:67/.75 mouth:67/1.25"             # "O-pen your mouth!"   F F G G
CALL4L = "{a}-{b}:65/.75,65/.25 {c}-{d}:67/.75,67/1.25"              # "Hap-py tum-my!"      F F G G
LAUGH  = "Ha:67/.75 Ha:65/.75 Ha:64/1.5"                             # "Ha! Ha! Ha!"         G F E (a giggle, falling)
CH_VERSE = [[(0, 'I')], [(0, 'IV')], [(0, 'ii')], [(0, 'V7')], [(0, 'I')], [(0, 'IV')], [(0, 'ii'), (2, 'V7')], [(0, 'I')]]

def verse(bar, key, lines):
    """lines: 8 x (who, text, spec). who may be 'cherry+papa' etc. -> SUNG entries"""
    return [(bar + i, who, text, spec, key) for i, (who, text, spec) in enumerate(lines)]

def pa(a, b): return dict(a=a, b=b)
V1 = verse(5, 0, [
    ('papa',   "Cherry, Cherry!",   CALL1.format(**pa('Cher', 'ry'))),
    ('cherry', "Yes, Papa?",        ANS1.format(**pa('Pa', 'pa'))),
    ('papa',   "Eating sugar?",     CALL2.format(a='Eat', b='ing', c='su', d='gar')),
    ('cherry', "No, Papa!",         ANS2.format(w='No', **pa('Pa', 'pa'))),
    ('papa',   "Telling lies?",     CALL3.format(a='Tell', b='ing', c='lies')),
    ('cherry', "No, Papa!",         ANS3.format(w='No', **pa('Pa', 'pa'))),
    ('papa',   "Open your mouth!",  CALL4),
    ('cherry+papa', "Ha! Ha! Ha!",  LAUGH),
])
V2 = verse(17, 0, [
    ('mommy',  "Cherry, Cherry!",   CALL1.format(**pa('Cher', 'ry'))),
    ('cherry', "Yes, Mommy?",       ANS1.format(**pa('Mom', 'my'))),
    ('mommy',  "Eating cookies?",   CALL2.format(a='Eat', b='ing', c='cook', d='ies')),
    ('cherry', "No, Mommy!",        ANS2.format(w='No', **pa('Mom', 'my'))),
    ('mommy',  "Telling lies?",     CALL3.format(a='Tell', b='ing', c='lies')),
    ('cherry', "No, Mommy!",        ANS3.format(w='No', **pa('Mom', 'my'))),
    ('mommy',  "Open your mouth!",  CALL4),
    ('cherry+mommy', "Ha! Ha! Ha!", LAUGH),
])
V3 = verse(29, 0, [                                   # the twist: Mommy catches Daddy
    ('mommy',  "Daddy, Daddy!",     CALL1.format(**pa('Dad', 'dy'))),
    ('papa',   "Yes, Mommy?",       ANS1.format(**pa('Mom', 'my'))),
    ('mommy',  "Eating cake?",      CALL2S.format(a='Eat', b='ing', c='cake')),
    ('papa',   "No, Mommy!",        ANS2.format(w='No', **pa('Mom', 'my'))),
    ('mommy',  "Telling lies?",     CALL3.format(a='Tell', b='ing', c='lies')),
    ('papa',   "No, Mommy!",        ANS3.format(w='No', **pa('Mom', 'my'))),
    ('cherry+mommy', "Open your mouth!", CALL4),
    ('cherry+papa+mommy', "Ha! Ha! Ha!", LAUGH),
])
V4 = verse(41, 0, [                                   # healthy happy ending
    ('papa',   "Cherry, Cherry!",   CALL1.format(**pa('Cher', 'ry'))),
    ('cherry', "Yes, Papa?",        ANS1.format(**pa('Pa', 'pa'))),
    ('papa',   "Eating cherries?",  CALL2.format(a='Eat', b='ing', c='cher', d='ries')),
    ('cherry', "Yes, Papa!",        ANS2.format(w='Yes', **pa('Pa', 'pa'))),
    ('mommy',  "Yummy, yummy?",     CALL3L.format(a='Yum', b='my', c='yum', d='my')),
    ('cherry', "Yes, Mommy!",       ANS3.format(w='Yes', **pa('Mom', 'my'))),
    ('cherry+papa+mommy', "Happy tummy!", CALL4L.format(a='Hap', b='py', c='tum', d='my')),
    ('cherry+papa+mommy', "Ha! Ha! Ha!",  LAUGH),
])
SUNG = V1 + V2 + V3 + V4          # (bar, who, text, spec, key)
HARMONY = {'mommy': -2}           # in group lines Mommy sings a diatonic third (2 scale steps) under the tune

# sections: (first bar, last bar, name, key)
SECTIONS = [(1, 4, 'intro', 0), (5, 12, 'v1', 0), (13, 16, 'break1', 0), (17, 24, 'v2', 0), (25, 28, 'break2', 0),
            (29, 36, 'v3', 0), (37, 40, 'break3', 0), (41, 48, 'v4', 0), (49, 52, 'outro', 0)]
def section(bar):
    for a, b, n, k in SECTIONS:
        if a <= bar <= b: return n, k, bar - a
    return 'outro', 0, 0

# chords: bar -> [(beat, degree)]; degrees are resolved in the section's key
CHORDS = {}
for a, b, n, k in SECTIONS:
    for bar in range(a, b + 1):
        i = bar - a
        if n.startswith('v'): CHORDS[bar] = CH_VERSE[i]
        elif n.startswith('break'): CHORDS[bar] = [[(0, 'I')], [(0, 'IV')], [(0, 'ii'), (2, 'V7')], [(0, 'I'), (2, 'V7')]][i]
        elif n == 'intro': CHORDS[bar] = [[(0, 'I')], [(0, 'IV')], [(0, 'I')], [(0, 'V7')]][i]
        else: CHORDS[bar] = [[(0, 'I')], [(0, 'IV'), (2, 'V7')], [(0, 'I')], [(0, 'I')]][i]
DEG = {'I': (0, 'maj'), 'IV': (5, 'maj'), 'ii': (2, 'min'), 'V7': (7, 'dom7'), 'vi': (9, 'min'), 'V7of': (9, 'dom7')}

# spoken lines: (bar, beat, who, text, rate, pitch)
SPOKEN = [
    (13, 0.0, 'cherry', "Let's dance!",          '+0%', '+10Hz'),
    (25, 0.0, 'cherry', "Dance with me, Mommy!", '+0%', '+10Hz'),
    (37, 0.0, 'cherry', "Everybody dance!",      '+0%', '+15Hz'),
    (49, 0.5, 'cherry', "Bye bye!",              '+0%', '+15Hz'),
]
STOPS = [(4, 3.0, 5, 0.0), (11, 3.5, 12, 0.0), (23, 3.5, 24, 0.0), (35, 3.5, 36, 0.0)]   # band drops out
# SFX / story events: (bar, beat, kind)
EVENTS = [
    (1, 0.0, 'tiptoe'), (2, 0.0, 'tiptoe'), (3, 0.0, 'tiptoe'), (4, 0.0, 'tiptoe'),
    (4, 3.0, 'click'), (4, 3.1, 'freeze'),
    (8, 2.0, 'rattle'), (10, 2.0, 'rattle'),
    (12, 0.0, 'sparkle'),
    (20, 2.0, 'crunch'), (22, 2.0, 'crunch'), (24, 0.0, 'sparkle'),
    (32, 2.0, 'gulp'), (34, 2.0, 'gulp'), (36, 0.0, 'sparkle'),
    (40, 2.0, 'whoosh'), (41, 0.0, 'chime'),
    (44, 0.0, 'munch'), (46, 0.0, 'munch'), (48, 0.0, 'sparkle'),
    (51, 0.0, 'chime'),
]

def parse_notes(spec):
    """-> list of words: {'word', 'syl': [(text, midi, beat_off, beats)]}"""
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
