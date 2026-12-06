// Resolve phrase anchors into start times, then set each scene's end to the next start.
(function () {
  const S = window.SCENES;
  let prev = 0;
  for (const sc of S) {
    if (sc.start === undefined || sc.at !== undefined && sc._resolved !== true) {
      if (sc.at !== undefined) sc.start = typeof sc.at === 'number' ? sc.at : T(sc.at, prev);
      sc._resolved = true;
    }
    if (!isNaN(sc.start)) prev = sc.start;
  }
  S.sort((a, b) => a.start - b.start);
  const END = WORDS[WORDS.length - 1].e + 1.2;
  S.forEach((sc, i) => { sc.end = i + 1 < S.length ? S[i + 1].start : END; });
  window.VIDEO_END = END;
  let cur = 0;
  window.renderAt = (t) => {
    if (!(t >= S[cur].start && t < S[cur].end)) cur = Math.max(0, S.findIndex(s => t >= s.start && t < s.end));
    if (cur < 0) cur = S.length - 1;
    document.getElementById('s').innerHTML = S[cur].draw(t);
  };
  window.sceneReport = () => S.map(s => [s.start, s.end, s.at || '']);
})();
