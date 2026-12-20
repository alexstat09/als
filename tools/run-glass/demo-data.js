/* run-glass.html — the SAMPLE the demo shows. Invented, plausible, never hers.
   It lands in run.html's own read-only peek store (__RUN_PEEK_SET), so every
   write dies in memory: nothing reaches localStorage, nothing reaches any account. */
window.__RUN_DEMO_DATA = (function () {
  var day = 86400000, T = new Date(); T.setHours(12, 0, 0, 0);
  function dk(off) { var d = new Date(T.getTime() + off * day); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var dow = (T.getDay() + 6) % 7, mon = -dow, ts = Date.now() - 3600000;
  var shoes = [
    { id: 'sh1', name: 'ASICS Novablast 4', retireKm: 650, retired: false, def: true, addedAt: ts - 160 * day, ord: 1, ts: ts },
    { id: 'sh2', name: 'Nike Pegasus 41', retireKm: 700, retired: false, def: false, addedAt: ts - 90 * day, ord: 2, ts: ts }
  ];
  /* ~14 weeks of runs, 4 a week, a gentle build — easy, long, tempo, intervals */
  var logs = [], pat = [[1, 'Easy', 7, 6.55], [3, 'Tempo', 8, 5.95], [5, 'Easy', 6, 6.6], [6, 'Long', 14, 6.7]];
  for (var w = 13; w >= 0; w--) {
    pat.forEach(function (p, i) {
      var off = mon - w * 7 + p[0]; if (off > 0) return;
      var km = Math.round((p[2] + (13 - w) * (p[1] === 'Long' ? 0.9 : 0.15) + ((w * 7 + i) % 3) * 0.2) * 100) / 100;
      var pace = p[3] - (13 - w) * 0.015; var sec = Math.round(km * pace * 60);
      logs.push({ id: 'r' + w + i, date: dk(off), startTs: T.getTime() + off * day - 4 * 3600000, distanceKm: km, timeSec: sec, type: p[1], rpe: String(p[1] === 'Easy' ? 4 : 7), note: '', elevGain: 40 + i * 12,
        avgHR: p[1] === 'Easy' ? 142 : 158, maxHR: p[1] === 'Easy' ? 156 : 174, cadence: 168, shoeId: w > 6 ? 'sh1' : 'sh2', src: 'fit', ts: ts });
    });
  }
  var plan = [], wk = [[0, 'Rest', 'Ξεκούραση', null], [1, 'Easy', '40′ χαλαρά', 7], [2, 'Rest', 'Ξεκούραση', null], [3, 'Tempo', '10′ ζέσταμα · 3×8′ tempo / 2′ χαλαρά · 10′', 9],
            [4, 'Easy', '35′ χαλαρά', 6], [5, 'Rest', 'Ξεκούραση', null], [6, 'Long', '90′ μεγάλο χαλαρό', 15]];
  [0, 7].forEach(function (base) { wk.forEach(function (s) { plan.push({ id: 'p' + base + s[0], date: dk(mon + base + s[0]), type: s[1], struct: s[2], km: s[3], ts: ts, src: 'plan' }); }); });
  var strength = { _ts: ts };
  return {
    'run:profile': { _ts: ts, name: 'Χριστίνα', raceDist: 21.0975, raceTime: 2 * 3600 + 9 * 60 + 40, raceSetAt: dk(-40), weekNote: 'Καλή εβδομάδα! Χαλαρά τα χαλαρά, και ένα δυνατό tempo την Πέμπτη.' },
    'run:plan': plan, 'run:logs': logs, 'run:shoes': shoes, 'run:knee': [], 'run:strength': strength, 'run:shifts': { _ts: ts }, 'run:shoePics': {}
  };
})();
