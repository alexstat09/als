/* tests/grammatiki.test.js — η μηχανή + τα δεδομένα της «Γραμματικής»
   (grammatiki-core.js + data/grammatiki/*.json).
   ⭐ Σταθ. 54: τα δεδομένα (το βιβλίο του) και οι κανόνες (ο κώδικας) πρέπει να
   αποδεικνύουν ο ένας τον άλλον — και κάθε μηχανικός έλεγχος δοκιμάζεται ΚΑΙ
   με μετάλλαξη: η σπασμένη μορφή ΠΡΕΠΕΙ να πιαστεί.
   ⭐ Σταθ. 27: καμία κάρτα δεν δίνει την απάντηση μέσα στην ερώτηση, και καμία
   λάθος επιλογή δεν είναι η σωστή. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const G = require(path.join(ROOT, 'grammatiki-core.js'));
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log('  ✗ ' + m); } }
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'data/grammatiki', f), 'utf8'));
const clone = o => JSON.parse(JSON.stringify(o));

const IDX = J('index.json');
const UNITS = [];
IDX.groups.forEach(g => g.items.forEach(it => { if (it.file) UNITS.push(J(it.file)); }));

/* ── 1 · ευρετήριο ── */
ok(UNITS.length >= 1, 'τουλάχιστον μία ενότητα με αρχείο');
IDX.groups.forEach(g => g.items.forEach(it => {
  ok(typeof it.page === 'number', 'σελίδα βιβλίου για «' + it.title + '»');
  if (it.file) ok(fs.existsSync(path.join(ROOT, 'data/grammatiki', it.file)), 'υπάρχει ' + it.file);
}));
const pages = []; IDX.groups.forEach(g => g.items.forEach(it => pages.push(it.page)));
ok(pages.every((p, i) => i === 0 || p >= pages[i - 1]), 'το ευρετήριο ακολουθεί τη σειρά του βιβλίου');
const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
UNITS.forEach(u => ok(sw.includes("'data/grammatiki/" + u.id + ".json'"), 'το sw.js κρατάει offline το ' + u.id));

/* ── 2 · κάθε ενότητα: δομή ── */
UNITS.forEach(u => {
  const errs = G.validate(u);
  ok(errs.length === 0, u.id + ': validate → ' + errs.join(' | '));
  ok(u.find.every(f => G.allModels(u).some(m => m.id === f.to)), u.id + ': κάθε «Βρες το υπόδειγμα» δείχνει σε υπόδειγμα');
  G.allModels(u).forEach(m => {
    const t = G.table(m);
    t.cells.forEach(r => r.forEach(c => {
      if (!c) return;
      const p = G.plain(c).normalize('NFD');
      const acc = (p.match(/[́̀͂]/g) || []).length;
      ok(acc === 1, u.id + '/' + m.id + ': ένας τόνος στο «' + G.plain(c) + '» (βρέθηκαν ' + acc + ')');
    }));
    (m.why || []).forEach(y => ok(y.d && y.d.length > 20, m.id + ': το «γιατί» του «' + y.form + '» εξηγεί'));
  });
  u.rules.forEach((r, i) => ok(r.t && r.d && r.ex, u.id + ': κανόνας ' + i + ' έχει τίτλο, εξήγηση, παράδειγμα'));
  const titles = u.rules.map(r => r.t);
  ok(new Set(titles).size === titles.length, u.id + ': διαφορετικοί τίτλοι κανόνων (αλλιώς η κάρτα «Γιατί» έχει δύο σωστές)');
  // κάθε κανόνας χρησιμοποιείται από τουλάχιστον ένα «γιατί» ή είναι μόνο για διάβασμα — δεν απαιτείται, αλλά κάθε why δείχνει σε υπαρκτό
});

/* ── 3 · Α΄ ΚΛΙΣΗ: οι κανόνες του βιβλίου ελέγχονται πάνω στους τύπους ── */
const A = UNITS.find(u => u.id === 'a-klisi');
const VOW = 'αεηιουωᾳῃῳ';
const base = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
function lawsA(u) {
  const bad = [];
  u.models.concat(u.contracted.models).forEach(m => {
    if (m.pl) {
      const gp = G.plain(m.pl[1]);
      if (!/ῶν$/.test(gp)) bad.push(m.id + ': γεν. πληθ. όχι ‑ῶν (' + gp + ')');
      ['αι', 'αις', 'ας', 'αι'].forEach((e, i) => { const f = base(G.plain(m.pl[[0, 2, 3, 4][i]])); if (!f.endsWith(e)) bad.push(m.id + ': πληθ. όχι ‑' + e + ' (' + f + ')'); });
    }
    /* ⚠️ ο Βορρᾶς: τοῦ Βορρᾶ — έτσι το τυπώνει το βιβλίο (σελ. 9) και είναι σωστό· η ΜΟΝΗ δηλωμένη εξαίρεση */
    if (m.g === 'm' && m.id !== 'borras' && !/(ου|οῦ)$/.test(G.plain(m.sg[1]))) bad.push(m.id + ': γεν. εν. αρσενικού όχι ‑ου');
  });
  // καθαρό / μη καθαρό α, ΚΑΙ στα «κλίνονται έτσι»
  const pure = w => { const b = base(w); return VOW.includes(b[b.length - 2]) || b[b.length - 2] === 'ρ'; };
  const ora = u.models.find(m => m.id === 'ora'), th = u.models.find(m => m.id === 'thalassa');
  [ora.w].concat(ora.like).forEach(w => { if (!pure(w)) bad.push('ὥρα: «' + w + '» δεν έχει καθαρό α'); });
  [th.w].concat(th.like).forEach(w => { if (pure(w)) bad.push('θάλασσα: «' + w + '» έχει καθαρό α'); });
  if (!base(G.plain(ora.sg[1])).endsWith('ας')) bad.push('ὥρα: γεν. όχι ‑ας');
  if (!base(G.plain(th.sg[1])).endsWith('ης')) bad.push('θάλασσα: γεν. όχι ‑ης');
  // κλητική σε ‑α για ‑της
  const st = u.models.find(m => m.id === 'stratiotis');
  if (!base(G.plain(st.sg[4])).endsWith('α')) bad.push('στρατιώτης: κλητική όχι ‑α');
  st.like.filter(w => /της$/.test(base(w))).forEach(() => {}); // τα ‑της ακολουθούν τον ίδιο κανόνα
  // ‑ας μακρό → η αιτ. πληθ. ΔΕΝ παίρνει περισπωμένη στην παραλήγουσα
  u.models.forEach(m => { if (/͂/.test(G.plain(m.pl[3]).normalize('NFD').slice(0, -3))) bad.push(m.id + ': αιτ. πληθ. με περισπωμένη πριν από μακρό ‑ας'); });
  // συνηρημένα: λήγουσα με περισπωμένη σε ονομαστική ενικού
  u.contracted.models.forEach(m => { if (!/͂/.test(G.plain(m.sg[0]).normalize('NFD'))) bad.push(m.id + ': ονομ. χωρίς περισπωμένη'); });
  return bad;
}
if (A) {
  const b0 = lawsA(A);
  ok(b0.length === 0, 'α΄ κλίση: οι κανόνες ισχύουν πάνω στους τύπους → ' + b0.join(' | '));
  ok(A.models.map(m => m.w).join() === 'ταμίας,στρατιώτης,ὥρα,θάλασσα,κώμη', 'α΄: τα υποδείγματα του ΒΙΒΛΙΟΥ, με τη σειρά του');
  ok(A.contracted.models.map(m => m.w).join() === 'Ἑρμῆς,μνᾶ,συκῆ,Βορρᾶς', 'α΄: και τα 4 συνηρημένα της σελ. 9');
  // μεταλλάξεις — κάθε μία ΠΡΕΠΕΙ να πιαστεί
  const MUT = [
    ['μέλισσα στο ὥρα', u => u.models[2].like.push('μέλισσα')],
    ['χώρα στο θάλασσα', u => u.models[3].like.push('χώρα')],
    ['θαλάσσ|ας', u => { u.models[3].sg[1] = 'θαλάσσ|ας'; }],
    ['ταμί|ας στη γενική', u => { u.models[0].sg[1] = 'ταμί|ας'; }],
    ['γεν. πληθ. ὥρ|ων', u => { u.models[2].pl[1] = 'ὥρ|ων'; }],
    ['στρατιῶτ|ας', u => { u.models[1].pl[3] = 'στρατιῶτ|ας'; }],
    ['κλητική στρατιώτ|η', u => { u.models[1].sg[4] = 'στρατιώτ|η'; }],
    ['συκ|ή', u => { u.contracted.models[2].sg[0] = 'συκ|ή'; }]
  ];
  MUT.forEach(([n, f]) => { const c = clone(A); f(c); ok(lawsA(c).length > 0, 'μετάλλαξη «' + n + '» πιάνεται'); });
  // μετάλλαξη στο validate: διπλός τόνος, χωρίς |, λέξη σε δύο υποδείγματα, why σε ανύπαρκτο κανόνα
  [['χωρίς |', u => { u.models[0].sg[0] = 'ταμίας'; }],
   ['ίδια λέξη σε δύο', u => { u.models[4].like.push('χώρα'); }],
   ['why σε κανόνα 99', u => { u.models[0].why[0].rule = 99; }],
   ['λιγότερα κελιά', u => { u.models[0].pl.pop(); }]
  ].forEach(([n, f]) => { const c = clone(A); f(c); let e; try { e = G.validate(c); } catch (x) { e = [String(x)]; } ok(e.length > 0, 'validate πιάνει «' + n + '»'); });
}

/* ── 3β · Β΄ ΚΛΙΣΗ: οι κανόνες του βιβλίου (σελ. 10–11) πάνω στους τύπους ── */
const B = UNITS.find(u => u.id === 'b-klisi');
/* η θέση του τόνου από το τέλος, σε συλλαβές (1 = λήγουσα) — με τις δίφθογγους */
const DIPH = ['αι', 'ει', 'οι', 'υι', 'αυ', 'ευ', 'ηυ', 'ου'];
function syls(w) {
  const d = w.normalize('NFD'), out = []; let cur = null;
  for (const ch of d) {
    if (/[\u0300-\u036f]/.test(ch)) { if (cur) { cur.marks += ch; } continue; }
    const v = 'αεηιουω'.includes(ch.toLowerCase());
    if (!v) { cur = null; continue; }
    if (cur && !cur.marks.includes('\u0308') && DIPH.includes(cur.v + ch.toLowerCase()) && !/[\u0301\u0300\u0342\u0345]/.test(cur.marks)) { cur.v += ch.toLowerCase(); continue; }
    cur = { v: ch.toLowerCase(), marks: '' }; out.push(cur);
  }
  return out;
}
function accPos(w) { const s = syls(w); for (let i = 0; i < s.length; i++) if (/[\u0301\u0300\u0342]/.test(s[i].marks)) return { pos: s.length - i, circ: /\u0342/.test(s[i].marks) }; return null; }
function accIdx(w) { const s = syls(w); return s.findIndex(x => /[\u0301\u0300\u0342]/.test(x.marks)); }
function lawsB(u) {
  const bad = [], P = c => G.plain(c);
  const longEnd = /(ου|ῳ|ων|οις|ους)$/;
  u.models.forEach(m => {
    const cells = m.sg.concat(m.pl);
    if (!/ου$/.test(base(P(m.sg[1])))) bad.push(m.id + ': γεν. εν. όχι ‑ου');
    if (!/ων$/.test(base(P(m.pl[1])))) bad.push(m.id + ': γεν. πληθ. όχι ‑ων');
    cells.forEach(c => { const f = P(c), a = accPos(f);
      if (!a) { bad.push(m.id + ': χωρίς τόνο ' + f); return; }
      if (longEnd.test(base(f)) && a.pos > 2) bad.push(m.id + ': μακρά λήγουσα αλλά τόνος στην προπαραλήγουσα (' + f + ')');
      if (longEnd.test(base(f)) && a.pos === 2 && a.circ) bad.push(m.id + ': μακρά λήγουσα αλλά περισπωμένη (' + f + ')');
    });
    if (m.g !== 'n') { if (!/ε$/.test(base(P(m.sg[4])))) bad.push(m.id + ': κλητική όχι ‑ε');
      if (!/οι$/.test(base(P(m.pl[0])))) bad.push(m.id + ': ον. πληθ. όχι ‑οι'); }
  });
  // ουδέτερα: ον = αιτ = κλ, ενικός και πληθυντικός — σε ΟΛΕΣ τις ομάδες
  G.allModels(u).filter(m => m.g === 'n').forEach(m => [m.sg, m.pl].forEach(r => {
    if (!(P(r[0]) === P(r[3]) && P(r[0]) === P(r[4]))) bad.push(m.id + ': ουδέτερο με ον/αιτ/κλ διαφορετικές'); }));
  // δῶρα: βραχύ ‑α → περισπωμένη
  const dr = u.models.find(m => m.id === 'doron');
  if (!accPos(P(dr.pl[0])).circ) bad.push('δῶρα: όχι περισπωμένη (το ‑α είναι βραχύ)');
  // συνηρημένα + αττικόκλιτα: ίδιος τόνος στην ίδια συλλαβή (από την αρχή της λέξης)
  u.contracted.models.concat(u.sections[0].models).forEach(m => {
    const i0 = accIdx(P(m.sg[0]));
    m.sg.concat(m.pl).forEach(c => { if (accIdx(P(c)) !== i0) bad.push(m.id + ': ο τόνος άλλαξε συλλαβή (' + P(c) + ')'); });
  });
  // αττικόκλιτα: ω σε κάθε κατάληξη · ῳ όπου η κανονική έχει ι · κλητική = ονομαστική · ίδιο ΕΙΔΟΣ τόνου
  const IOTA = { sg: [false, false, true, false, false], pl: [true, false, true, false, true] };
  u.sections[0].models.forEach(m => {
    ['sg', 'pl'].forEach(k => m[k].forEach((c, i) => {
      const e = G.split(c)[1], nd = e.normalize('NFD');
      if (!/ω/.test(e.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))) bad.push(m.id + ': κατάληξη χωρίς ω (' + e + ')');
      const iot = /\u0345/.test(nd);
      if (m.g !== 'n' || !(k === 'pl' && (i === 0 || i === 3 || i === 4))) { if (iot !== IOTA[k][i]) bad.push(m.id + ': υπογεγραμμένη ' + (iot ? 'περιττή' : 'λείπει') + ' (' + P(c) + ')'); }
      else if (iot) bad.push(m.id + ': ουδέτερο πληθ. ‑ω με υπογεγραμμένη (' + P(c) + ')');
    }));
    if (P(m.sg[4]) !== P(m.sg[0])) bad.push(m.id + ': κλητική ≠ ονομαστική');
    const c0 = accPos(P(m.sg[0])).circ;
    m.sg.concat(m.pl).forEach(c => { if (accPos(P(c)).circ !== c0) bad.push(m.id + ': άλλαξε το είδος του τόνου (' + P(c) + ')'); });
  });
  return bad;
}
if (B) {
  const b0 = lawsB(B);
  ok(b0.length === 0, 'β΄ κλίση: οι κανόνες ισχύουν πάνω στους τύπους → ' + b0.join(' | '));
  ok(B.models.map(m => m.w).join() === 'ἄνθρωπος,κάμηλος,δῶρον', 'β΄: τα υποδείγματα του ΒΙΒΛΙΟΥ, με τη σειρά του');
  ok(B.contracted.models.map(m => m.w).join() === 'ἔκπλους,πλοῦς,ὀστοῦν', 'β΄: τα 3 συνηρημένα της σελ. 10');
  ok(B.sections[0].models.map(m => m.w).join() === 'πρόνεως,ἅλως,λεώς,ἀνώγεων', 'β΄: τα 4 αττικόκλιτα της σελ. 11');
  ok(B.contracted.models.find(m => m.id === 'plous').like.join() === 'ῥοῦς,νοῦς', 'β΄: «ομοίως κλίνονται ὁ ῥοῦς, ὁ νοῦς» (δική του σημείωση)');
  const MUT = [
    ['ἄνθρωπ|ου (τόνος στην προπαραλήγουσα)', u => { u.models[0].sg[1] = 'ἄνθρωπ|ου'; }],
    ['δῶρ|ου (περισπωμένη σε μακρά λήγουσα)', u => { u.models[2].sg[1] = 'δῶρ|ου'; }],
    ['δώρ|α', u => { u.models[2].pl[0] = 'δώρ|α'; }],
    ['κλητική ἄνθρωπ|ος', u => { u.models[0].sg[4] = 'ἄνθρωπ|ος'; }],
    ['ουδέτερο αιτ. δῶρ|ου', u => { u.models[2].pl[3] = 'δώρ|ους'; }],
    ['ὄστ|ων (το τυπογραφικό του βιβλίου)', u => { u.contracted.models[2].pl[1] = 'ὄστ|ων'; }],
    ['ἐκπλ|ῶν', u => { u.contracted.models[0].pl[1] = 'ἐκπλ|ῶν'; }],
    ['λε|ῶ (περισπωμένη σε αττικόκλιτο)', u => { u.sections[0].models[2].sg[1] = 'λε|ῶ'; }],
    ['πρόνε|ω χωρίς υπογεγραμμένη στη δοτική', u => { u.sections[0].models[0].sg[2] = 'πρόνε|ω'; }],
    ['πρόνε|οι στον πληθυντικό', u => { u.sections[0].models[0].pl[0] = 'πρόνε|οι'; }],
    ['ἀνώγε|ῳ στον ονομ. πληθ. ουδετέρου', u => { u.sections[0].models[3].pl[0] = 'ἀνώγε|ῳ'; u.sections[0].models[3].pl[3] = 'ἀνώγε|ῳ'; u.sections[0].models[3].pl[4] = 'ἀνώγε|ῳ'; }],
    ['κλητική λε|ώ', u => { u.sections[0].models[2].sg[4] = 'λε|ώ'; }]
  ];
  MUT.forEach(([n, f]) => { const c = clone(B); f(c); ok(lawsB(c).length > 0, 'β΄ μετάλλαξη «' + n + '» πιάνεται'); });
}

/* ── 3γ · Γ΄ ΚΛΙΣΗ (σελ. 12–19): οι κανόνες του βιβλίου πάνω στους τύπους ── */
const GF = UNITS.find(u => u.id === 'g-fon'), GS = UNITS.find(u => u.id === 'g-sym');
const bP = c => c ? base(G.plain(c)) : '';
const byId = (u, id) => G.allModels(u).find(m => m.id === id);
function monoLaw(u, ids, except, bad) {
  ids.forEach(id => { const m = byId(u, id);
    [[m.sg, [1, 2]], [m.pl || [], [1, 2]]].forEach(([row, ix]) => ix.forEach(i => { const c = row[i]; if (!c) return; const f = G.plain(c);
      if (except.includes(f)) return; if (accPos(f).pos !== 1) bad.push(id + ': μονοσύλλαβο, όχι τόνος στη λήγουσα (' + f + ')'); })); });
}
function neutLaw(u, bad) { G.allModels(u).filter(m => m.g === 'n').forEach(m => [m.sg, m.pl].forEach(r => { if (!r) return;
  if (!(G.plain(r[0]) === G.plain(r[3]) && G.plain(r[0]) === G.plain(r[4]))) bad.push(m.id + ': ουδέτερο με ον/αιτ/κλ διαφορετικές'); })); }
function lawsGF(u) {
  const bad = [];
  monoLaw(u, ['tros', 'drys', 'vous', 'graus'], ['Τρώων'], bad);
  if (G.plain(byId(u, 'tros').pl[1]) !== 'Τρώων') bad.push('Τρώς: η εξαίρεση τῶν Τρώων λείπει');
  ['votrys', 'ichthys', 'drys'].forEach(id => { const m = byId(u, id); if (bP(m.pl[3]) !== bP(m.sg[0])) bad.push(id + ': αιτ. πληθ. όχι ‑ῡς'); });
  ['dynamis', 'polis', 'pelekys', 'asty'].forEach(id => { const m = byId(u, id);
    if (!bP(m.sg[1]).endsWith('εως')) bad.push(id + ': γεν. όχι ‑εως'); if (!bP(m.pl[1]).endsWith('εων')) bad.push(id + ': γεν. πληθ. όχι ‑εων');
    if (!bP(m.pl[0]).endsWith(m.g === 'n' ? 'η' : 'εις')) bad.push(id + ': ον. πληθ. λάθος');
    if (accPos(G.plain(m.sg[1])).pos !== 3) bad.push(id + ': γεν. ‑εως χωρίς τόνο στην προπαραλήγουσα'); });
  ['vasileus', 'alieus'].forEach(id => { const m = byId(u, id);
    if (!bP(m.sg[1]).endsWith('εως') || !bP(m.sg[3]).endsWith('εα') || !G.plain(m.sg[4]).endsWith('εῦ')) bad.push(id + ': ‑έως/‑έα/‑εῦ'); });
  const al = byId(u, 'alieus'); if (!al.table || G.plain(al.table.cells[1][1]) !== 'ἁλιῶς' || G.plain(al.table.cells[3][1]) !== 'ἁλιᾶ') bad.push('ἁλιεύς: λείπουν οι συναιρεμένοι ἁλιῶς/ἁλιᾶ');
  ['echo', 'kleio'].forEach(id => { const m = byId(u, id); if (G.plain(m.sg[4]) !== G.plain(m.sg[2])) bad.push(id + ': κλητική ≠ δοτική'); });
  ['dynamis', 'polis', 'pelekys', 'votrys', 'ichthys', 'drys', 'vasileus', 'vous', 'graus'].forEach(id => { if (/ς$/.test(bP(byId(u, id).sg[4]))) bad.push(id + ': κλητική με ‑ς'); });
  ['iros', 'tros'].forEach(id => { const m = byId(u, id); if (G.plain(m.sg[4]) !== G.plain(m.sg[0])) bad.push(id + ': κλητική ≠ ονομαστική'); });
  neutLaw(u, bad);
  return bad;
}
function lawsGS(u) {
  const bad = [], sec = u.sections;
  const dp = m => m.pl && m.pl[2] ? bP(m.pl[2]) : null;
  sec[0].models.forEach(m => { if (!dp(m).endsWith('ξι')) bad.push(m.id + ': ουρανικόληκτο χωρίς ‑ξι'); });
  sec[1].models.forEach(m => { if (!dp(m).endsWith('ψι')) bad.push(m.id + ': χειλικόληκτο χωρίς ‑ψι'); });
  sec[2].models.concat(sec[3].models, sec[4].models).forEach(m => { const d = dp(m); if (!d.endsWith('σι') || /[ξψ]ι$/.test(d)) bad.push(m.id + ': οδοντικόληκτο: δοτ. πληθ. όχι ‑σι (' + d + ')'); });
  sec[3].models.forEach(m => { if (/ντ/.test(dp(m))) bad.push(m.id + ': το ντ έμεινε πριν από το ‑σι'); });
  monoLaw(u, ['gyps', 'fleps', 'pais', 'fos', 'ous', 'pous'], ['παίδων', 'φώτων', 'ὤτων'], bad);
  [['pais', 'παίδων'], ['fos', 'φώτων'], ['ous', 'ὤτων']].forEach(([id, w]) => { if (G.plain(byId(u, id).pl[1]) !== w) bad.push(id + ': η εξαίρεση ' + w + ' λείπει'); });
  // κλητική: τόνος στη λήγουσα → ίδια με την ονομαστική (εκτός από τα συγκοπτόμενα)
  G.allModels(u).filter(m => m.g !== 'n' && !sec[8].models.includes(m) && !sec[9].models.includes(m)).forEach(m => {
    const ox = accPos(G.plain(m.sg[0])).pos === 1, same = G.plain(m.sg[4]) === G.plain(m.sg[0]);
    if (ox && !same && m.id !== 'pais') bad.push(m.id + ': οξύτονο με κλητική ≠ ονομαστική'); });
  ['gigas', 'geron', 'geiton', 'ritor', 'ornis', 'sokratis', 'perikles'].forEach(id => { const m = byId(u, id); if (G.plain(m.sg[4]) === G.plain(m.sg[0])) bad.push(id + ': η κλητική έπρεπε να διαφέρει'); });
  ['geiton', 'ritor'].forEach(id => { const v = G.plain(byId(u, id).sg[4]); if (!accPos(v).circ) bad.push(id + ': κλητική αδύνατου θέματος χωρίς περισπωμένη (' + v + ')'); });
  const on = byId(u, 'ornis'); if (!bP(on.sg[3]).endsWith('ιν') || bP(on.sg[4]) !== 'ορνι') bad.push('ὄρνις: αιτ. ‑ιν / κλ. ‑ι');
  if (!bP(byId(u, 'patris').sg[3]).endsWith('ιδα')) bad.push('πατρίς: αιτ. όχι ‑ιδα');
  sec[8].models.filter(m => m.pl).forEach(m => { if (!bP(m.pl[2]).endsWith('ασι')) bad.push(m.id + ': συγκοπτόμενο χωρίς ‑ᾰσι'); });
  ['patir', 'mitir', 'thygatir', 'anir'].forEach(id => { const m = byId(u, id); if (accPos(G.plain(m.sg[4])).pos === 1) bad.push(id + ': κλητική χωρίς ανέβασμα τόνου'); });
  if (G.plain(byId(u, 'gastir').sg[4]) !== 'γαστήρ') bad.push('γαστήρ: κλητική ≠ γαστήρ');
  ['velos', 'edafos'].forEach(id => { const m = byId(u, id); if (!bP(m.sg[1]).endsWith('ους') || !bP(m.pl[0]).endsWith('η') || !G.plain(m.pl[1]).endsWith('ῶν')) bad.push(id + ': ‑ους/‑η/‑ῶν'); });
  if (byId(u, 'perikles').pl[2] !== null) bad.push('Περικλῆς: δοτ. πληθ. δεν υπάρχει στο βιβλίο');
  neutLaw(u, bad);
  return bad;
}
if (GF && GS) {
  const f0 = lawsGF(GF), s0 = lawsGS(GS);
  ok(f0.length === 0, 'γ΄ φωνηεντόληκτα: οι κανόνες ισχύουν → ' + f0.join(' | '));
  ok(s0.length === 0, 'γ΄ συμφωνόληκτα: οι κανόνες ισχύουν → ' + s0.join(' | '));
  ok(G.allModels(GF).map(m => m.w).join() === 'ἥρως,Τρώς,βότρυς,ἰχθύς,δρῦς,δύναμις,πόλις,πέλεκυς,ἄστυ,βασιλεύς,ἁλιεύς,βοῦς,γραῦς,ἠχώ,Κλειώ', 'γ΄: τα 15 υποδείγματα των σελ. 12–14, με τη σειρά του βιβλίου');
  ok(G.allModels(GS).map(m => m.w).join() === 'κόραξ,ὄνυξ,πτέρυξ,γύψ,Ἄραψ,φλέψ,τάπης,πατρίς,ὄρνις,παῖς,ἱμάς,γίγας,ὀδούς,γέρων,κτῆμα,φῶς,οὖς,πούς,ἀκτίς,Τιτάν,Ἕλλην,χειμών,ποιμήν,ἡγεμών,γείτων,κλητήρ,ἰχώρ,ἀθήρ,ῥήτωρ,νέκταρ,πατήρ,ἀνήρ,μήτηρ,θυγάτηρ,γαστήρ,Δημήτηρ,Σωκράτης,Περικλῆς,αἰδώς,βέλος,ἔδαφος,κρέας,πέρας', 'γ΄: τα 43 υποδείγματα των σελ. 14–19, με τη σειρά του βιβλίου');
  const MF = [
    ['Τρω|ῶν (ξεχασμένη εξαίρεση)', u => { byId(u, 'tros').pl[1] = 'Τρω|ῶν'; }],
    ['τοῦ Τρώ|ος', u => { byId(u, 'tros').sg[1] = 'Τρώ|ος'; }],
    ['τοὺς ἰχθύ|ας', u => { byId(u, 'ichthys').pl[3] = 'ἰχθύ|ας'; }],
    ['πόλ|ιος', u => { byId(u, 'polis').sg[1] = 'πόλ|ιος'; }],
    ['πολέ|ως', u => { byId(u, 'polis').sg[1] = 'πολέ|ως'; }],
    ['κλητική πόλ|ις', u => { byId(u, 'polis').sg[4] = 'πόλ|ις'; }],
    ['βασιλ|εύ', u => { byId(u, 'vasileus').sg[4] = 'βασιλ|εύ'; }],
    ['κλητική ἠχ|ώ', u => { byId(u, 'echo').sg[4] = 'ἠχ|ώ'; }],
    ['ἄστ|εις', u => { byId(u, 'asty').pl[0] = 'ἄστ|εις'; }]
  ];
  MF.forEach(([n, f]) => { const c = clone(GF); f(c); ok(lawsGF(c).length > 0, 'γ΄ φων. μετάλλαξη «' + n + '» πιάνεται'); });
  const MS = [
    ['κόρακ|σι', u => { byId(u, 'korax').pl[2] = 'κόρακ|σι'; }],
    ['γυπ|σί', u => { byId(u, 'gyps').pl[2] = 'γυπ|σί'; }],
    ['πατρίδ|ξι', u => { byId(u, 'patris').pl[2] = 'πατρί|ξι'; }],
    ['γίγαντ|σι', u => { byId(u, 'gigas').pl[2] = 'γίγαντ|σι'; }],
    ['γύπ|ος (μονοσύλλαβο χωρίς τόνο στη λήγουσα)', u => { byId(u, 'gyps').sg[1] = 'γύπ|ος'; }],
    ['φωτ|ῶν (ξεχασμένη εξαίρεση)', u => { byId(u, 'fos').pl[1] = 'φωτ|ῶν'; }],
    ['κλητική γίγα|ς', u => { byId(u, 'gigas').sg[4] = 'γίγα|ς'; }],
    ['κλητική γείτω|ν', u => { byId(u, 'geiton').sg[4] = 'γείτω|ν'; }],
    ['κλητική ὀδό|ν', u => { byId(u, 'odous').sg[4] = 'ὀδό|ν'; }],
    ['αιτ. ὄρνιθ|α', u => { byId(u, 'ornis').sg[3] = 'ὄρνιθ|α'; }],
    ['αιτ. πατρί|ν', u => { byId(u, 'patris').sg[3] = 'πατρί|ν'; }],
    ['πατέρ|σι', u => { byId(u, 'patir').pl[2] = 'πατέρ|σι'; }],
    ['κλητική πατή|ρ', u => { byId(u, 'patir').sg[4] = 'πατή|ρ'; }],
    ['κλητική ῥήτορ|', u => { byId(u, 'ritor').sg[4] = 'ῥήτο|ρ'; }],
    ['βέλ|α', u => { byId(u, 'velos').pl[0] = 'βέλ|α'; }],
    ['ουδέτερο αιτ. κτήματ|α', u => { byId(u, 'ktima').sg[3] = 'κτήματ|α'; }],
    ['δοτ. πληθ. Περικλέ|σι', u => { byId(u, 'perikles').pl[2] = 'Περικλέ|σι'; }]
  ];
  MS.forEach(([n, f]) => { const c = clone(GS); f(c); ok(lawsGS(c).length > 0, 'γ΄ συμφ. μετάλλαξη «' + n + '» πιάνεται'); });
}

/* ── 3δ · ΑΝΩΜΑΛΑ (σελ. 20–21): κάθε ανωμαλία του βιβλίου, μία προς μία ── */
const AN = UNITS.find(u => u.id === 'anomala');
function lawsAN(u) {
  const bad = [], P = c => c ? G.plain(c) : null, m = id => byId(u, id);
  const pr = m('presveftis');
  if (P(pr.sg[1]) !== 'πρεσβευτοῦ' || P(pr.sg[4]) !== 'πρεσβευτά') bad.push('πρεσβευτής: ενικός όχι α΄ κλίσης');
  if (P(pr.pl[0]) !== 'πρέσβεις' || P(pr.pl[1]) !== 'πρέσβεων' || P(pr.pl[2]) !== 'πρέσβεσι') bad.push('πρεσβευτής: πληθυντικός όχι πρέσβεις/‑εων/‑εσι');
  const yt = m('yios').table.cells;
  if (P(yt[1][0]) !== 'υἱοῦ' || P(yt[1][1]) !== 'υἱέος' || P(yt[2][0]) !== 'υἱῷ' || P(yt[2][1]) !== 'υἱεῖ') bad.push('υἱός: λείπουν οι διπλοί τύποι γεν./δοτ.');
  if (yt.slice(5).some(r => r[0] !== null)) bad.push('υἱός: πληθυντικός β΄ κλίσης που δεν υπάρχει');
  if (P(m('yios').pl[0]) !== 'υἱεῖς') bad.push('υἱός: οἱ υἱεῖς');
  const py = m('pyr'); if (P(py.pl[2]) !== 'πυροῖς' || P(py.pl[0]) !== 'πυρά') bad.push('πῦρ: πληθυντικός όχι β΄ κλίσης');
  const gy = m('gyni'); if (P(gy.sg[4]) !== 'γύναι') bad.push('γυνή: κλητική όχι γύναι');
  if (P(gy.pl[2]) !== 'γυναιξί') bad.push('γυνή: δοτ. πληθ. όχι γυναιξί');
  gy.sg.concat(gy.pl).forEach((c, i) => { if ([0, 4, 7].includes(i)) return; if (!/γυναικ|γυναῖκ/.test(P(c))) bad.push('γυνή: χωρίς θέμα γυναικ‑ (' + P(c) + ')'); });
  const ze = m('zeus'); if (P(ze.sg[1]) !== 'Διός' || P(ze.sg[4]) !== 'Ζεῦ' || ze.pl) bad.push('Ζεύς: Διός / ὦ Ζεῦ / μόνο ενικός');
  if (P(m('apollon').sg[4]) !== 'Ἄπολλον') bad.push('Ἀπόλλων: κλητική Ἄπολλον');
  const ky = m('kyon'); if (P(ky.sg[1]) !== 'κυνός' || P(ky.pl[2]) !== 'κυσί' || P(ky.sg[4]) !== 'κύον') bad.push('κύων: κυνός / κυσί / κύον');
  const ch = m('cheir'); if (P(ch.pl[2]) !== 'χερσί') bad.push('χείρ: ταῖς χερσί');
  if (ch.sg.concat(ch.pl).some((c, i) => i !== 7 && !base(P(c)).includes('χει'))) bad.push('χείρ: χάθηκε το ει έξω από τη δοτ. πληθ.');
  const na = m('naus'); if (P(na.sg[1]) !== 'νεώς' || P(na.sg[2]) !== 'νηί' || P(na.pl[0]) !== 'νῆες' || P(na.pl[2]) !== 'ναυσί') bad.push('ναῦς: νεώς / νηί / νῆες / ναυσί');
  ['pyr', 'cheir', 'naus'].forEach(id => { const x = m(id); [x.sg[1], x.sg[2], x.pl[1], x.pl[2]].forEach(c => { if (accPos(P(c)).pos !== 1) bad.push(id + ': μονοσύλλαβο, γεν./δοτ. όχι στη λήγουσα (' + P(c) + ')'); }); });
  if (P(m('ipar').sg[1]) !== 'ἥπατος') bad.push('ἧπαρ: ἥπατος');
  neutLaw(u, bad);
  return bad;
}
if (AN) {
  const a0 = lawsAN(AN);
  ok(a0.length === 0, 'ανώμαλα: κάθε ανωμαλία του βιβλίου ισχύει → ' + a0.join(' | '));
  ok(G.allModels(AN).map(m => m.w).join() === 'πρεσβευτής,υἱός,πῦρ,γυνή,Ζεύς,Ἀπόλλων,κύων,ἧπαρ,χείρ,ναῦς', 'ανώμαλα: τα 10 υποδείγματα των σελ. 20–21, με τη σειρά του βιβλίου');
  ok(['λύχνος', 'ἀμνός', 'δάκρυον', 'Θαλῆς', 'Οἰδίπους', 'ὄνειρος', 'χρώς', 'ὕδωρ', 'μάρτυς', 'κλείς', 'δόρυ', 'γόνυ', 'στάδιον'].every(w => AN.rules.some(r => (r.t + r.ex + r.d).normalize('NFC').includes(w.normalize('NFC')))), 'ανώμαλα: κάθε λέξη από τις λίστες του βιβλίου έχει κανόνα');
  const MA = [
    ['πρεσβευτ|εῖς στον πληθυντικό', u => { byId(u, 'presveftis').pl[0] = 'πρεσβευτ|αί'; }],
    ['υἱός χωρίς υἱέος', u => { byId(u, 'yios').table.cells[1][1] = null; }],
    ['πυρ|σί', u => { byId(u, 'pyr').pl[2] = 'πυρ|σί'; }],
    ['κλητική γυν|ή', u => { byId(u, 'gyni').sg[4] = 'γυν|ή'; }],
    ['γυν|ῆς', u => { byId(u, 'gyni').sg[1] = 'γυν|ῆς'; }],
    ['Ζην|ός', u => { byId(u, 'zeus').sg[1] = 'Ζην|ός'; }],
    ['κυν|σί', u => { byId(u, 'kyon').pl[2] = 'κυν|σί'; }],
    ['χειρ|σί', u => { byId(u, 'cheir').pl[2] = 'χειρ|σί'; }],
    ['ν|αός', u => { byId(u, 'naus').sg[1] = 'ν|αός'; }],
    ['ν|ῶν', u => { byId(u, 'naus').pl[1] = 'ν|έων'; }]
  ];
  MA.forEach(([n, f]) => { const c = clone(AN); f(c); ok(lawsAN(c).length > 0, 'ανώμαλα μετάλλαξη «' + n + '» πιάνεται'); });
}

/* ── 4 · κάρτες: σταθ. 27 ── */
UNITS.forEach(u => {
  const cs = G.cards(u);
  const ids = cs.map(c => c.id);
  ok(new Set(ids).size === ids.length, u.id + ': μοναδικά ids καρτών (' + cs.length + ')');
  ['f', 'r', 'm', 'w'].forEach(k => ok(cs.some(c => c.k === k), u.id + ': υπάρχουν κάρτες είδους ' + k));
  /* als-v799 — κόλπα: κάθε ενότητα έχει, και ΚΑΝΕΝΑΣ τύπος δεν είναι παράδειγμα σε δύο κόλπα (αλλιώς η κάρτα έχει δύο σωστές) */
  ok(u.tricks && u.tricks.length >= 4 && cs.some(c => c.k === 'k'), u.id + ': έχει κόλπα και κάρτες «Ποιο κόλπο;»');
  const tw = {}; (u.tricks || []).forEach(tr => tr.ex.forEach(e => { const k = e.art + ' ' + e.w; ok(!tw[k] || tw[k] === tr.id, u.id + ': ο «' + k + '» σε δύο κόλπα'); tw[k] = tr.id; }));
  cs.filter(c => c.k === 'k').forEach(c => ok(c.q.ask && c.q.ask.length > 8 && !c.q.ask.includes(c.a), c.id + ': συγκεκριμένη ερώτηση, χωρίς την απάντηση μέσα'));
  cs.forEach(c => {
    for (let s = 0; s < 6; s++) {
      let seed = s + 1; const rng = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
      const o = G.options(c, rng);
      if (o.length !== 4 || new Set(o).size !== 4 || o.filter(x => x === c.a).length !== 1) { ok(false, c.id + ': 4 διαφορετικές επιλογές με μία σωστή → ' + o.join(' / ')); break; }
    }
    if (c.k === 'f') {
      const acc = s => /[\u0301\u0300\u0342]/.test(s.normalize('NFD'));
      ok(c.pool.every(e => acc(e) === acc(c.a)), c.id + ': καμία λάθος κατάληξη με/χωρίς τόνο ενώ η σωστή όχι/ναι (θα έβγαζε 0 ή 2 τόνους)');
      ok(c.q.stem + c.a === G.plain(c.full.replace(/^\S+ /, '')) || (c.q.art === '' && c.q.stem + c.a === c.full), c.id + ': στέλεχος + κατάληξη = ο τύπος');
    }
    if (c.k === 'r') {
      // κάθε τύπος που ταιριάζει ΑΛΛΟ κελί είναι μέσα στη σωστή απάντηση, ποτέ στις λάθος
      const m = G.allModels(u).find(x => x.id === c.model), t = G.table(m);
      t.cells.forEach((row, r) => row.forEach((x, ci) => { if (x && G.plain(x) === c.q.form) ok(c.a.split(' ή ').includes(G.cellName(m, t, r, ci)), c.id + ': ' + G.cellName(m, t, r, ci) + ' μέσα στη σωστή'); }));
      ok(!c.pool.some(p => c.a.split(' ή ').includes(p)), c.id + ': καμία σωστή ετικέτα στις λάθος');
    }
    if (c.k === 'f') ok(!c.q.w || G.nfc(c.q.w) !== c.q.stem + c.a, c.id + ': το υπόδειγμα δεν είναι η απάντηση');
    /* als-v796: ομάδες = υποδείγματα · συνηρημένα · sections. Όσο φτάνει η ομάδα (έως 3), οι λάθος είναι ΑΠΟ ΑΥΤΗΝ. */
    if (c.k === 'm') { const grp = G.groupsOf(u).find(g => g.some(x => x.w === c.a)).map(x => x.w);
      const same = c.pool.filter(p => grp.includes(p)).length;
      ok(same >= Math.min(3, grp.length - 1), c.id + ': ≥' + Math.min(3, grp.length - 1) + ' λάθος επιλογές από την ΙΔΙΑ ομάδα (' + same + ')'); }
    if (c.k === 'm') ok(!c.pool.includes(c.q.word), c.id + ': η λέξη της ερώτησης δεν είναι επιλογή');
  });
});

/* ── 4β · validate πιάνει λάθος κόλπο · ο χάρτης δείχνει σε υπαρκτές ενότητες ── */
if (A) {
  [['παράδειγμα που ΔΕΝ υπάρχει στον πίνακα', u => { u.tricks[0].ex[0].w = 'ταμίας'; u.tricks[0].ex[0].m = 'stratiotis'; }],
   ['παράδειγμα σε ανύπαρκτο υπόδειγμα', u => { u.tricks[0].ex[0].m = 'xxx'; }],
   ['μόνο 3 κόλπα', u => { u.tricks = u.tricks.slice(0, 3); }],
   ['παράδειγμα χωρίς ερώτηση', u => { delete u.tricks[1].ex[0].q; }]
  ].forEach(([n, f]) => { const c = clone(A); f(c); const e = G.validate(c); ok(e.length > 0, 'validate πιάνει κόλπο: «' + n + '»'); });
  const q0 = G.todayQueue(G.cards(A), {}, { 'a-klisi': 1 }, '2026-11-14');
  ok(q0.some(c => c.k === 'k'), 'πρώτη μέρα: μπαίνει και «Ποιο κόλπο;» (μοιράζεται ανά υπόδειγμα, όχι στο τέλος)');
}
const XM = J('xartis.json');
ok(XM.steps.length === 3, 'χάρτης: 3 βήματα');
XM.steps.forEach(st => (st.rows || []).forEach(r => (r.to || []).forEach(t => ok(UNITS.some(u => u.id === t[1]), 'χάρτης: «' + r.k + '» → ' + t[1] + ' υπάρχει'))));
ok(sw.includes("'data/grammatiki/xartis.json'"), 'το sw.js κρατάει offline τον χάρτη');

/* ── 5 · σκάλα ── */
const T = '2026-11-14';
let r = G.grade(null, true, T);
ok(r.box === 1 && r.due === '2026-11-15' && r.first === T, 'σωστό με την πρώτη → αύριο');
r = G.grade(r, true, '2026-11-15'); ok(r.box === 2 && r.due === '2026-11-18', '2η → +3');
r = G.grade(r, true, '2026-11-18'); ok(r.box === 3 && r.due === '2026-11-25', '3η → +7');
r = G.grade(r, false, '2026-11-25'); ok(r.box === 0 && r.due === '2026-11-26' && r.first === T, 'λάθος → αύριο, κρατάει το first');
ok(G.addDays('2026-12-31', 1) === '2027-01-01', 'αλλαγή χρόνου');
if (A) {
  const all = G.cards(A);
  ok(G.todayQueue(all, {}, {}, T).length === 0, 'καμία κάρτα από ενότητα που δεν ξεκίνησε');
  const q = G.todayQueue(all, {}, { 'a-klisi': 1 }, T);
  ok(q.length === G.NEW_PER_DAY, 'πρώτη μέρα: ' + G.NEW_PER_DAY + ' νέες');
  ok(['f', 'r', 'm', 'w'].every(k => q.some(c => c.k === k)), 'πρώτη μέρα: και τα 4 είδη καρτών, όχι 15 ίδιες');
  const recs = {}; q.forEach(c => { recs[c.id] = G.grade(null, true, T); });
  ok(G.todayQueue(all, recs, { 'a-klisi': 1 }, T).length === 0, 'ίδια μέρα: τέλος οι νέες');
  const q2 = G.todayQueue(all, recs, { 'a-klisi': 1 }, '2026-11-15');
  ok(q2.length === 15 + G.NEW_PER_DAY, 'αύριο: οι 15 χθεσινές + 15 νέες (' + q2.length + ')');
  const cn = G.counts(all, recs, { 'a-klisi': 1 }, '2026-11-15');
  ok(cn.due === 15 && cn.fresh === G.NEW_PER_DAY && cn.total === all.length, 'counts');
}

/* ── 6 · ⛔ καμία λατινική γραμματοσειρά σε ελληνικά, καμία min-width (αν υπάρχει η σελίδα) ── */
const PG = path.join(ROOT, 'arxaia-grammatiki.html');
if (fs.existsSync(PG)) {
  const h = fs.readFileSync(PG, 'utf8');
  ok(!/min-width\s*:\s*\d+px\s*\)/.test(h), 'σελίδα: κανένα @media min-width');
  ok(!/Instrument Serif/.test(h), 'σελίδα: όχι Instrument Serif');
  ok(/src="grammatiki-core\.js"/.test(h), 'σελίδα: φορτώνει grammatiki-core.js');
  ok(/appKey\s*:\s*'grammatiki'/.test(h) && /syncedKeys\s*:\s*\['metron\.grammatiki\.v1'\]/.test(h), 'σελίδα: sync appKey grammatiki / metron.grammatiki.v1');
  ok(/href="arxaia-agnosto\.html"/.test(h), 'σελίδα: έξοδος με λέξη προς τα Αρχαία, άγνωστο (σταθ. 64)');
}

console.log((fail ? '✗ ' : '✓ ') + 'grammatiki: ' + pass + '/' + fail);
process.exit(fail ? 1 : 0);
