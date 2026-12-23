/*
 * Grading a written answer: a stand-in for the "grade teach-back" task. The app asks the model about
 * one key point at a time and checks in code that every quoted sentence is really in the student's
 * text. Plain functions with no DOM access.
 */
(function () {
  // Latin sentences end at . ! ? followed by a space (so "0.4" stays whole); Chinese at 。！？
  // Even entries are sentences, odd entries what stands between them.
  const pieces = (text) => text.split(/((?<=[.!?])\s+|(?<=[。！？])\s*|\n+)/);
  // The answer's language is read from the answer itself: more characters than Latin words.
  const isZh = (s) => (s.match(/[\u3400-\u9fff]/g) || []).length > (s.match(/[A-Za-z]+/g) || []).length;
  const CONTRA = [
    { en: /inelastic[^.]*(greater|more|bigger|above) than (1|one)/i, zh: /缺乏弹性[^。]*大于\s*1/, source: 'When it is less than 1, demand is inelastic.', anchor: 'p2' },
    { en: /slope[^.]*(is|equals|=) (the )?elasticity/i, zh: /斜率[^。]*(就是|等于)弹性/, source: 'Along a straight-line demand curve the slope is constant, but elasticity is not.', anchor: 'p4' },
  ];
  const has = (s, words) => words.some((w) => s.includes(w));

  // at: the pieces of the answer a key point or a contradiction stands in.
  function grade(text, kps) {
    const zh = isZh(text), parts = pieces(text);
    const sents = parts.map((s, i) => [s.toLowerCase(), i]).filter(([s, i]) => i % 2 === 0 && s.trim());
    const covered = [], missing = [], contradictions = [];
    kps.forEach((k) => {
      const groups = (zh ? k.matchZh || k.match : k.match) || [];
      const one = sents.find(([s]) => groups.every((g) => has(s, g)));
      // A point made over several sentences counts too: each sentence that carries a part of it.
      const at = one ? [one[1]] : groups.map((g) => (sents.find(([s]) => has(s, g)) || [])[1]);
      if (groups.length && at.every((i) => i !== undefined)) covered.push({ text: k.text, at: [...new Set(at)] });
      else missing.push({ text: k.text, anchor: k.anchor, essential: k.essential });
    });
    sents.forEach(([, i]) => CONTRA.forEach((c) => { if (c.en.test(parts[i]) || c.zh.test(parts[i])) contradictions.push({ at: i, source: c.source, anchor: c.anchor }); }));
    return { covered, missing, contradictions };
  }
  // The one follow-up question (data.js, FOLLOW_UPS).
  function answersFollowUp(text, fu) {
    const s = text.trim().toLowerCase();
    return ((isZh(s) && fu.matchZh) || fu.match).every((g) => has(s, g));
  }

  window.Grade = { pieces, isZh, grade, answersFollowUp };
})();
