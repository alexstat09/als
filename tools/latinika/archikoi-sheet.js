/* ══ ΑΡΧΙΚΟΙ ΧΡΟΝΟΙ XVI–L: τα δεδομένα XXX, XXXII–L + το «φύλλο» όλων των κειμένων ═══
   Δεδομένα: tools/latinika/archikoi-data.json (γράφεται από το scratch της 30/11, βλ. «_»).
   Εδώ ζουν οι ΕΛΕΓΧΟΙ τους και η ΓΕΝΝΗΤΡΙΑ ασκήσεων φύλλου («miserunt → γ΄ ενικό υποτακτικής
   ενεστώτα ενεργητικής» → mittat), μία ανά ρηματικό τύπο, για ΟΛΑ τα 35 κείμενα.

     node tools/latinika/archikoi-sheet.js           → έλεγχοι (exit 1 σε ✗)
     node tools/latinika/archikoi-sheet.js --write   → ξαναγράφει το `sheet` στο json

   Το archikoi.js --check καλεί το check() με τα LEX/TEXTS του (ορίσματα, όχι require — σταθ. 25).

   ΚΑΝΟΝΕΣ ΤΟΥ ΦΥΛΛΟΥ (σταθ. 27 — ερώτηση που περιέχει την απάντησή της δεν είναι ερώτηση):
   · ΠΟΤΕ θέση που έχει τον ίδιο τον τύπο του κειμένου (ούτε διπλότυπο: fugit ενεστ./παρακ.)
   · ΠΟΤΕ τύπος που το ρήμα δεν έχει: χωρίς σουπίνο → ούτε μτχ. μέλλ./απαρ. μέλλ./σουπίνο·
     αποθετικό → ούτε παθητική ούτε σουπίνο (το βιβλίο δεν το δίνει)· παθητική ΜΟΝΟ σε ρήμα που
     εμφανίζεται με παθητικό τύπο σε κάποιο από τα 35 κείμενα (αλλιώς δεν ξέρουμε ότι είναι
     μεταβατικό — venio, curro, sto δεν έχουν προσωπικό παθητικό)· απρόσωπο → μόνο γ΄ ενικό.
   · ΠΟΙΚΙΛΙΑ: οι 9 κατηγορίες εναλλάσσονται μέσα στο κείμενο, ντετερμινιστικά. */
'use strict';
const fs = require('fs'), path = require('path');
const E = require('../../latin-engine.js');
const ROOT = path.resolve(__dirname, '..', '..');
const DATA_F = path.join(ROOT, 'tools/latinika/archikoi-data.json');
const bare = E.bare;
const NOVOICE = P => P.type !== 'act' || /^(sum|possum|volo|nolo|malo|fio|inquam|aio|memini|odi|coepi)$/.test(P.irr || '');
const CATS = ['οριστική', 'υποτ. ενεστώτα', 'απαρέμφατα', 'υποτ. παρατατικού', 'μετοχές', 'υποτ. παρακειμένου', 'προστακτική', 'υποτ. υπερσυντελίκου', 'σουπίνος · γερούνδιο'];
function catOf(slot) {
  const s = slot.split('.');
  if (s[0] === 'ind') return 'οριστική';
  if (s[0] === 'sub') return { pres: 'υποτ. ενεστώτα', impf: 'υποτ. παρατατικού', perf: 'υποτ. παρακειμένου', plup: 'υποτ. υπερσυντελίκου' }[s[1]];
  if (s[0] === 'imp') return 'προστακτική';
  if (s[0] === 'inf') return 'απαρέμφατα';
  if (s[0] === 'ptc') return 'μετοχές';
  return 'σουπίνος · γερούνδιο';
}
/* οι θέσεις που ρωτάει ένα φύλλο Πανελληνίων (όχι κλητική, όχι προστ. παθητικής/μέλλοντα) */
function examSlots(F) {
  return Object.keys(F).filter(k => {
    const s = k.split('.');
    if (s[0] === 'imp') return s[1] === 'pres' && s[2] === 'act';
    if (s[0] === 'ptc') return s[2] !== 'voc' && (s[3] === 'sg' || s[2] === 'nom' || s[2] === 'acc') && (s[2] === 'nom' || s[4] !== 'n');
    if (s[0] === 'grv') return false;
    if (s[0] === 'ger') return true;
    if (s[0] === 'sup') return true;
    return true;
  });
}
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/* απαντήσεις: όλοι οι τύποι της θέσης· στους περιφραστικούς και «missus, -a, -um est» */
function answers(F, slot) {
  const a = F[slot].slice();
  const m = a.find(x => / /.test(x) && /us /.test(x));
  if (m) { const [p, ...aux] = m.split(' '); const st = p.replace(/us$/, ''); a.push(p + ', -a, -um ' + aux.join(' '), p + ' -a -um ' + aux.join(' ')); void st; }
  const mi = a.find(x => /^\S+um esse$/.test(x));
  if (mi) { const p = mi.split(' ')[0]; a.push(p + ', -am, -um esse', p + ' -am -um esse'); }
  return a;
}

function loadData() { return JSON.parse(fs.readFileSync(DATA_F, 'utf8')); }

/* όλα τα κείμενα: XVI–XXXI από το archikoi.js + XXX, XXXII–L από το json */
function merge(LEX0, TEXTS0, D) {
  const LEX = Object.assign({}, LEX0, D.LEX);
  const TEXTS = TEXTS0.slice();
  for (const [n, t] of Object.entries(D.texts)) if (!TEXTS.some(x => x.n === +n)) TEXTS.push({ n: +n, r: t.r, t: t.t, rows: t.rows, text: t.text, json: true });
  TEXTS.sort((a, b) => a.n - b.n);
  return { LEX, TEXTS };
}

function build(LEX, TEXTS) {
  /* ρήματα με παθητικό τύπο κάπου στα 35 κείμενα → ξέρουμε ότι έχουν παθητική */
  const PASS = new Set();
  for (const t of TEXTS) for (const r of t.rows) if (/παθ\.|γερουνδιακ/.test(r.f) || /^μτχ\. παρακ/.test(r.f) && !/αποθετικ|ημιαποθετικ/.test((LEX[r.m] || {}).k || '')) PASS.add(r.m);
  const sheet = {};
  for (const t of TEXTS) {
    sheet[t.n] = t.rows.map((r, i) => {
      const L = LEX[r.m], P = E.principal(L.l, L.k), F = E.forms(P, null, OPTS[r.m] || {});
      const given = new Set(E.slotsOf(F, r.w.replace(/\*/g, '')));
      const own = r.w.split(' ').map(bare);
      const dep = P.type !== 'act';
      let cand = examSlots(F).filter(s => {
        if (given.has(s)) return false;
        if (F[s].some(f => own.includes(f) || f === bare(r.w))) return false;
        const p = s.split('.');
        if (p[2] === 'pass' && !PASS.has(r.m)) return false;
        if ((p[0] === 'inf' && p[2] === 'pass' || p[0] === 'ptc' && p[1] === 'perf') && !PASS.has(r.m) && !dep) return false;
        if (p[0] === 'sup' && (dep || !P.sup)) return false;
        if (P.impers && /^(ind|sub)$/.test(p[0]) && p[3] !== '2') return false;
        if (P.impers && /^(imp|ptc|ger|sup)$/.test(p[0])) return false;
        if (/^(inquam|aio)$/.test(P.irr || '') && p[0] !== 'ind') return false;   /* ελλειπτικά: μόνο οριστική */
        return true;
      });
      const h = hash(t.n + ':' + i + ':' + r.m);
      for (let j = 0; j < CATS.length; j++) {
        const c = CATS[(i + t.n + j) % CATS.length];
        const pool = cand.filter(s => catOf(s) === c);
        if (!pool.length) continue;
        const slot = pool[h % pool.length];
        return [E.slotLabel(slot, false, NOVOICE(P)), answers(F, slot), c, slot];
      }
      return null;
    });
  }
  return sheet;
}
const OPTS = { morior: { fut: 'morit' } };

function check(LEX0, TEXTS0, D) {
  D = D || loadData(); const fails = [];
  const need = (c, m) => { if (!c) fails.push(m); };
  const { LEX, TEXTS } = merge(LEX0, TEXTS0, D);
  /* ── 1 · τα νέα κείμενα ── */
  let nRows = 0;
  for (const [n, t] of Object.entries(D.texts)) {
    const R = t.r, toks = t.text.split(/[\s,.;:?!()«»"“”*\-–—]+/).filter(Boolean).map(x => bare(x));
    need(t.rows.length > 0, R + ': μηδέν ρήματα');
    for (const r of t.rows) {
      nRows++;
      const L = LEX[r.m];
      need(L, R + ' ' + r.w + ': λήμμα «' + r.m + '» δεν υπάρχει');
      if (!L) continue;
      /* ο τύπος ΥΠΑΡΧΕΙ στο κείμενο του βιβλίου (λέξη-λέξη, με εγκλιτικό) */
      for (const w of r.w.split(' ')) need(toks.some(x => x === bare(w) || x === bare(w) + 'que' || x === bare(w) + 've' || x === bare(w) + 'ne'), R + ': ο τύπος «' + r.w + '» δεν βρίσκεται στο κείμενο');
      /* η φράση = κομμάτι του κειμένου, με <b> ΜΟΝΟ γύρω από τον τύπο */
      need(t.text.includes(r.ctx.replace(/<\/?b>/g, '')), R + ' ' + r.w + ': η φράση δεν είναι του κειμένου');
      const bs = (r.ctx.match(/<b>([^<]+)<\/b>/g) || []).map(x => bare(x.replace(/<\/?b>/g, '')));
      need(bs.length === r.w.split(' ').length && r.w.split(' ').every(w => bs.some(b => b === bare(w) || b === bare(w) + 'que' || b === bare(w) + 've' || b === bare(w) + 'ne')), R + ' ' + r.w + ': η φράση δεν σημαδεύει τον τύπο');
      /* η ΜΗΧΑΝΗ βγάζει τον τύπο στη θέση του */
      const P = E.principal(L.l, L.k), F = E.forms(P, null, OPTS[r.m] || {});
      const part = r.note && /περιφραστικ/.test(r.note) ? r.w.split(' ').find(w => !/^(sum|es|est|sumus|estis|sunt|essem|esses|esset|essemus|essetis|essent)$/.test(bare(w))) : r.w;
      need(F[r.slot] && E.slotsOf(F, part).includes(r.slot), R + ' ' + r.w + ': η μηχανή ΔΕΝ βγάζει τον τύπο στο ' + r.slot);
      if (!(r.note && /περιφραστικ/.test(r.note))) need(r.f === E.slotLabel(r.slot, true, NOVOICE(P)), R + ' ' + r.w + ': «' + r.f + '» ≠ η ετικέτα της θέσης ' + r.slot);
      need(r.d, R + ' ' + r.w + ': χωρίς σημασία');
    }
  }
  /* ── 2 · τα λήμματα ── */
  for (const [k, L] of Object.entries(D.LEX)) {
    need(!LEX0[k], k + ': υπάρχει ήδη στα XVI–XXXI — ένα ρήμα, μία μορφή (σβήσ\' το από το json)');
    need(bare(L.l.split(/[,\s]/)[0]) === k, k + ': ο 1ος αρχικός χρόνος δεν είναι το λήμμα (' + L.l + ')');
    need(L.k, k + ': χωρίς συζυγία/είδος');
    need(!/[ῑἰͰ-Ͽ]/.test(L.l), k + ': ελληνικό γράμμα μέσα στους αρχικούς χρόνους');
    const P = E.principal(L.l, L.k), inf = L.l.split(',').pop().trim();
    /* συζυγία ↔ κατάληξη απαρεμφάτου (όπου το βιβλίο γράφει μακρό/βραχύ) */
    const c = /α΄/.test(L.k) ? 1 : /β΄/.test(L.k) ? 2 : /γ΄/.test(L.k) ? 3 : /δ΄/.test(L.k) ? 4 : 0;
    if (c === 1) need(/ar[ei]$/.test(bare(inf)) && !/[ēĕīĭ]r[ei]$/.test(inf), k + ': α΄ συζυγία αλλά απαρέμφατο «' + inf + '»');
    if (c === 2) need(/er[ei]$/.test(bare(inf)) && !/[āĕīĭ]r[ei]$/.test(inf), k + ': β΄ συζυγία αλλά απαρέμφατο «' + inf + '»');
    if (c === 3) need((/ere$/.test(bare(inf)) && !/[āēī]re$/.test(inf)) || /αποθετικ/.test(L.k) && /[^r]i$|ri$/.test(bare(inf)) && !/[āēī]ri$/.test(inf), k + ': γ΄ συζυγία αλλά απαρέμφατο «' + inf + '»');
    if (c === 4) need(/ir[ei]$/.test(bare(inf)) && !/[āēĕ]r[ei]$/.test(inf), k + ': δ΄ συζυγία αλλά απαρέμφατο «' + inf + '»');
    if (/αποθετικ/.test(L.k) && !/ημιαποθετικ/.test(L.k)) need(/ sum,/.test(L.l) || /^\S+, \S+$/.test(L.l), k + ': αποθετικό χωρίς «… sum» (ούτε δηλωμένο χωρίς παρακείμενο)');
    if (/αποθετικ/.test(L.k)) need(!P.sup, k + ': αποθετικό ΜΕ σουπίνο (το βιβλίο δεν το γράφει)');
    P.perf.forEach(p => need(/i$/.test(p) || P.impers, k + ': παρακείμενος «' + p + '» δεν λήγει σε -i'));
    if (P.sup) need(/um$/.test(P.sup), k + ': σουπίνο «' + P.sup + '»');
    need(Object.values(D.texts).some(t => t.rows.some(r => r.m === k)), k + ': λήμμα χωρίς τύπο σε κείμενο');
  }
  /* ── 3 · το φύλλο: όπως το γράφει η γεννήτρια, και κάθε άσκηση έγκυρη ── */
  const S = build(LEX, TEXTS);
  need(JSON.stringify(S) === JSON.stringify(D.sheet), 'το `sheet` του json ≠ η γεννήτρια — node tools/latinika/archikoi-sheet.js --write');
  let nEx = 0; const cats = {};
  for (const t of TEXTS) {
    const sh = S[t.n] || [];
    need(sh.length === t.rows.length, t.r + ': ' + sh.length + ' ασκήσεις για ' + t.rows.length + ' τύπους');
    sh.forEach((x, i) => {
      const r = t.rows[i];
      need(x, t.r + ' ' + r.w + ': καμία άσκηση δεν βγαίνει');
      if (!x) return;
      nEx++; cats[x[2]] = (cats[x[2]] || 0) + 1;
      const [q, acc, , slot] = x;
      need(!acc.some(a => bare(a) === bare(r.w)), t.r + ' ' + r.w + ': η άσκηση ζητάει τον ίδιο τον τύπο');
      need(!r.w.split(' ').some(w => q.includes(w)), t.r + ' ' + r.w + ': η ερώτηση περιέχει λέξη του τύπου');
      const L = LEX[r.m], P = E.principal(L.l, L.k);
      if (P.type !== 'act') need(!/παθητικής|ενεργητικής/.test(q), t.r + ' ' + r.w + ': αποθετικό/ημιαποθ. με φωνή στην ερώτηση');
      if (!P.sup || P.type !== 'act') need(!/^sup/.test(slot), t.r + ' ' + r.w + ': σουπίνο σε ρήμα που το βιβλίο δεν του δίνει');
    });
    const used = new Set(sh.filter(Boolean).map(x => x[2]));
    if (sh.length >= 9) need(used.size >= 5, t.r + ': μόνο ' + used.size + ' κατηγορίες στο φύλλο');
  }
  const line = '✓ archikoi-data: ' + Object.keys(D.texts).length + ' νέα κείμενα · ' + nRows + ' τύποι · ' + Object.keys(D.LEX).length + ' νέα ρήματα · φύλλο ' + nEx + ' ασκήσεις σε ' + TEXTS.length + ' κείμενα';
  return { fails, line, sheet: S, cats, LEX, TEXTS, nRows, nEx };
}

module.exports = { check, build, merge, examSlots, catOf, answers, CATS, DATA_F };

if (require.main === module) {
  const A = require('./archikoi.js');
  if (process.argv.includes('--write')) {
    const D = loadData(); const M = merge(A.LEX, A.TEXTS, D);
    D.sheet = build(M.LEX, M.TEXTS);
    fs.writeFileSync(DATA_F, JSON.stringify(D, null, 1) + '\n');
    console.log('→ sheet: ' + Object.values(D.sheet).reduce((a, x) => a + x.length, 0) + ' ασκήσεις');
  }
  const r = check(A.LEX, A.TEXTS);
  r.fails.forEach(f => console.log('✗ ' + f));
  console.log(r.fails.length ? r.fails.length + ' ✗' : r.line);
  console.log('  κατηγορίες: ' + JSON.stringify(r.cats));
  process.exit(r.fails.length ? 1 : 0);
}
