/* «Μόνο ελληνικά» — a DISPLAY filter, nothing else. run.html writes most labels
   bilingual («Εβδομάδα · This week»). This drops the English half WHERE a Greek
   half exists, in text nodes only, after every render. It never touches inputs,
   storage, ids or attributes, and it leaves alone any part that carries a number,
   a slash or no Greek partner («Easy · RPE 4», «624 χλμ · 56 runs», «GPX / TCX»).
   English weekday / month abbreviations beside a date become Greek. */
(function () {
  'use strict';
  var GR = /[\u0370-\u03ff\u1f00-\u1fff]/;
  function englishOnly(seg) {
    var t = seg.trim();
    return t.length > 0 && !GR.test(t) && !/[\d\/]/.test(t) && /[a-z]/.test(t) && /[A-Za-z]{3,}/.test(t) && /^[A-Za-z][A-Za-z ,’'&.!()-]*$/.test(t);
  }
  function words(seg) { return seg.trim().split(/\s+/).length; }
  /* whole-text translations for the few English-only lines that have no Greek partner */
  var EXACT = { 'Target · Στόχος': 'Στόχος', 'aerobic base · long runs': 'αερόβια βάση · μεγάλα χαλαρά', 'steady race effort': 'σταθερός ρυθμός αγώνα',
    'tempo · comfortably hard': 'τέμπο · άνετα δύσκολο', 'speed · short fast reps': 'ταχύτητα · σύντομα γρήγορα', 'VDOT': 'VDOT', 'fitness': 'αντοχή', 'Φόρμα & Fitness': 'Φόρμα & αντοχή',
    'glutes & posterior chain': 'γλουτοί & οπίσθια αλυσίδα', 'single-leg & calves': 'μονοπόδια & γάμπες',
    'VO₂max · 3–5 min reps': 'VO₂max · επαναλήψεις 3–5′', 'Half marathon': 'Ημιμαραθώνιος' };
  /* the run TYPES, in run.html's OWN Greek («Easy · Χαλαρό» in its selects) — swapped only where the line is
     not an English sentence: it has Greek already, or no other English word is left once these are taken */
  var TYPE = { Easy: 'Χαλαρό', Long: 'Μεγάλο', Tempo: 'Τέμπο', tempo: 'τέμπο', Threshold: 'Κατώφλι', Interval: 'Διαλειμματικό',
    Repetition: 'Επαναλήψεις', Steady: 'Έντονο', Hills: 'Ανηφόρες', Test: 'Τεστ', Recovery: 'Αποκατάσταση', Race: 'Αγώνας',
    Rest: 'Ρεπό', rest: 'ρεπό', Marathon: 'Μαραθώνιος', Fitness: 'Αντοχή' };   /* Fitness = CTL; «Φόρμα» is TSB already */
  var TYPE_RE = /\b(Easy|Long|Tempo|tempo|Threshold|Interval|Repetition|Steady|Hills|Test|Recovery|Race|Rest|rest|Marathon|Fitness)\b/g;
  var KEEP = { km: 1, RPE: 1, VDOT: 1, ACWR: 1, GPX: 1, TCX: 1, FIT: 1, gz: 1, zip: 1, Garmin: 1 };
  function types(s) {
    var other = (s.match(/[A-Za-z]{2,}/g) || []).filter(function (w) { return !TYPE[w] && !KEEP[w] && !DOW[w] && !MON[w]; });
    if (!GR.test(s) && other.length) return s;
    return s.replace(TYPE_RE, function (w) { return TYPE[w]; });
  }
  var DOW = { Mon: 'Δευ', Tue: 'Τρι', Wed: 'Τετ', Thu: 'Πεμ', Fri: 'Παρ', Sat: 'Σαβ', Sun: 'Κυρ' };
  var MON = { Jan: 'Ιαν', Feb: 'Φεβ', Mar: 'Μαρ', Apr: 'Απρ', May: 'Μαΐ', Jun: 'Ιουν', Jul: 'Ιουλ', Aug: 'Αυγ', Sep: 'Σεπ', Oct: 'Οκτ', Nov: 'Νοε', Dec: 'Δεκ' };
  function fix(s) {
    var t0 = s.trim(); if (EXACT[t0] && EXACT[t0] !== t0) return s.replace(t0, EXACT[t0]);
    var out = types(s).replace(/(\d)\s?km\b/g, '$1 χλμ').replace(/\/km\b/g, '/χλμ').replace(/^(\s*)around (\d+°)/, '$1γύρω στους $2').replace(/(\d+) runs\b/g, '$1 τρεξίματα');
    if (out.indexOf(' · ') >= 0 && GR.test(out)) {
      var parts = out.split(' · ');
      /* the LAST part goes when it is English and a Greek part exists («Επικόλληση · Paste»); any OTHER part only
         when it is a phrase of 2+ words («ΈΓΙΝΑΝ · done this week · 1 ΧΑΜΕΝΕΣ») — a single English word in front
         is usually a NAME she needs («Easy · 7 χλμ», «Long · Κυρ 20 Δεκ») and stays */
      while (parts.length > 1 && englishOnly(parts[parts.length - 1]) && parts.slice(0, -1).some(function (p) { return GR.test(p); })) parts.pop();
      if (parts.some(function (p) { return GR.test(p); })) parts = parts.filter(function (p, i) { return !(i < parts.length - 1 && words(p) >= 2 && (englishOnly(p) || englishOnly(p.toLowerCase()))); });
      parts = parts.filter(function (p, i) { return i === 0 || p.trim().toLowerCase() !== parts[i - 1].trim().toLowerCase(); });   /* «Easy · Χαλαρό» → «Χαλαρό · Χαλαρό» → «Χαλαρό» */
      var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
      out = lead + parts.join(' · ').trim() + trail;
    }
    if (GR.test(out)) {   /* a trailing English sentence after a Greek one («… συγχρονίζονται. Made with love for Chrissie.») */
      out = out.replace(/([.!;»])\s+([A-Z][A-Za-z ,’'()&-]*[a-z][A-Za-z ,’'()&-]*[.!]?)\s*$/, function (m, p, e) { return englishOnly(e.replace(/[.!]$/, '')) ? p : m; });
    }
    out = out.replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b(?=\s+\d)/g, function (m) { return DOW[m]; })
             .replace(/(\d\s+)(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, function (m, d, mo) { return d + MON[mo]; });
    if (/^\s*(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s*$/.test(out)) out = out.replace(/(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/, function (m) { return DOW[m]; });
    return out;
  }
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, INPUT: 1, SELECT: 1, OPTION: 1 };
  function walk(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode;
      /* an <option> WITH a value attribute may change its words: the value it submits is the attribute, not the text */
      if (p && p.nodeName === 'OPTION' && p.hasAttribute('value')) return NodeFilter.FILTER_ACCEPT;
      while (p && p !== root.parentNode) { if (SKIP[p.nodeName] || (p.isContentEditable)) return NodeFilter.FILTER_REJECT; p = p.parentNode; }
      return NodeFilter.FILTER_ACCEPT; } });
    var n; while ((n = w.nextNode())) { var v = n.nodeValue, f = fix(v); if (f !== v) n.nodeValue = f; }
  }
  window.__glassGreek = fix;   /* for the test */
  function start() {
    var dEl = document.getElementById('gDate');   /* the header says the day, like hers in «Η μέρα μου» */
    if (dEl) { var D = ['Κυριακή','Δευτέρα','Τρίτη','Τετάρτη','Πέμπτη','Παρασκευή','Σάββατο'], M = ['Ιανουαρίου','Φεβρουαρίου','Μαρτίου','Απριλίου','Μαΐου','Ιουνίου','Ιουλίου','Αυγούστου','Σεπτεμβρίου','Οκτωβρίου','Νοεμβρίου','Δεκεμβρίου'], n = new Date();
      dEl.textContent = D[n.getDay()] + ' ' + n.getDate() + ' ' + M[n.getMonth()]; }
    walk(document.body);
    var pend = false;
    new MutationObserver(function () { if (pend) return; pend = true; (window.queueMicrotask || setTimeout)(function () { pend = false; walk(document.body); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
