"""'Through the Rain' - original melodic rap demo about life. A minor, 74 BPM (trap half-time feel, hats at 148).
Same conventions as bubbles-short/src/song.py (one lyric line per 4-beat bar) so its TTS->singing engine can be reused.
Note syntax: 'word-syl-la-bles:midi/beats,...'"""
BPM = 76
BEAT = 60 / BPM
BAR = 4 * BEAT
PRE = 0.0
NBARS = 10
TAIL = 3.0
DUR = PRE + NBARS * BAR + TAIL

def t_of(bar, beat=0.0):
    return PRE + ((bar - 1) * 4 + beat) * BEAT

HOOK = [
    (3, "Lord knows I been through the rain",               "Lord:64/.5 knows:64/.5 I:62/.25 been:60/.25 through:60/.5 the:59/.5 rain:57/1.5"),
    (4, "Still I wake up and I push through the pain",      "Still:57/.25 I:57/.25 wake:60/.5 up:60/.25 and:59/.25 I:57/.25 push:57/.5 through:55/.25 the:55/.25 pain:57/1.25"),
    (5, "Mama told me baby don't you change",               "Ma-ma:64/.25,64/.25 told:64/.5 me:62/.25 ba-by:60/.25,60/.25 don't:62/.5 you:60/.25 change:57/1.5"),
    (6, "Now I'm chasing my dreams I can't stay the same",  "Now:57/.25 I'm:57/.25 chas-ing:60/.25,59/.25 my:57/.25 dreams:57/.5 I:55/.25 can't:57/.25 stay:59/.5 the:57/.25 same:57/1"),
]
VERSE = [
    (7, "Came from the bottom no lights in the hallway",     "Came:57/.25 from:57/.25 the:57/.25 bot-tom:55/.25,57/.5 no:57/.25 lights:59/.25 in:57/.25 the:55/.25 hall-way:57/.5,52/1"),
    (8, "Working all night I been grinding all day",         "Work-ing:57/.25,57/.25 all:57/.25 night:59/.5 I:57/.25 been:55/.25 grind-ing:57/.25,57/.25 all:55/.25 day:52/1.5"),
    (9, "Lost a few friends had to learn it the hard way",   "Lost:57/.25 a:57/.25 few:57/.25 friends:59/.5 had:57/.25 to:57/.25 learn:59/.25 it:57/.25 the:55/.25 hard:57/.5 way:52/1"),
    (10, "Still I look up to the sky when it's gray",         "Still:60/.25 I:60/.25 look:60/.25 up:59/.5 to:57/.25 the:57/.25 sky:59/.5 when:57/.25 it's:55/.25 gray:57/1.25"),
]
# ad-libs: (bar, beat, text, rate, pitch)
ADLIBS = [(2, 2.0, "Yeah.", '-10%', '-8Hz'), (2, 3.0, "Uh.", '+0%', '-10Hz'), (4, 3.4, "Yeah.", '-5%', '-6Hz'), (6, 3.5, "Let's go.", '+0%', '-6Hz'),
          (8, 3.5, "Uh.", '+0%', '-10Hz'), (10, 3.6, "Yeah.", '-10%', '-8Hz')]
# A minor: i - VI - III - VII  (root midi, quality)
CHORDS = {1: (45, 'min'), 2: (45, 'min'), 3: (41, 'maj'), 4: (48, 'maj'), 5: (43, 'maj'), 6: (45, 'min'), 7: (41, 'maj'), 8: (48, 'maj'), 9: (43, 'maj')}

def parse_notes(spec):
    words, b = [], 0.0
    for tok in spec.split():
        w, ns = tok.split(':'); notes = ns.split(',')
        syl = w.split('-')
        assert len(syl) == len(notes), (w, notes)
        ent = {'word': w.replace('-', ''), 'syl': []}
        for s, n in zip(syl, notes):
            m, d = n.split('/'); ent['syl'].append((s, int(m), b, float(d))); b += float(d)
        words.append(ent)
    assert b <= 4.01, (spec, b)
    return words
