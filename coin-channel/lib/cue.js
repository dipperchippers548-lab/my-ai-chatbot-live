// Find when a phrase is spoken. Needs window.WORDS = [{w,s,e}] from the transcript.
(function (root) {
  const norm = w => w.toLowerCase().replace(/[^a-z0-9$]/g, '');
  const W = (root.WORDS || []).map(x => ({ ...x, n: norm(x.w) })).filter(x => x.n);
  const memo = new Map();
  root.MISSING_CUES = [];
  // T(phrase, after) -> start time (s) of the first occurrence at/after `after` seconds
  root.T = function T(phrase, after = 0) {
    const key = phrase + '@' + after;
    if (memo.has(key)) return memo.get(key);
    const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
    let res = NaN;
    for (let i = 0; i < W.length && isNaN(res); i++) {
      if (W[i].s < after - 0.05) continue;
      let ok = true;
      for (let j = 0; j < toks.length; j++) if (!W[i + j] || W[i + j].n !== toks[j]) { ok = false; break; }
      if (ok) res = W[i].s;
    }
    if (isNaN(res)) root.MISSING_CUES.push(key);
    memo.set(key, res);
    return res;
  };
  // end time of the last word of a phrase
  root.TE = function TE(phrase, after = 0) {
    const s = root.T(phrase, after); if (isNaN(s)) return s;
    const toks = phrase.split(/\s+/).map(norm).filter(Boolean);
    const i = W.findIndex(x => x.s === s);
    return W[i + toks.length - 1].e;
  };
})(typeof window !== 'undefined' ? window : globalThis);
