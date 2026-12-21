// Αρχικοί χρόνοι XXX, XXXII–L (tools/latinika/archikoi-data.json) + το φύλλο ασκήσεων των 35 κειμένων.
// Τρέχει τους ελέγχους του archikoi-sheet.js και μετά ΣΠΑΕΙ ΕΠΙΤΗΔΕΣ τα δεδομένα: κάθε φρουρός
// πρέπει να ουρλιάξει (σταθ. 54 — έλεγχος που περνάει και στις δύο μορφές δεν ελέγχει τίποτα).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const SH = require(path.join(ROOT, 'tools/latinika/archikoi-sheet.js'));
const A = require(path.join(ROOT, 'tools/latinika/archikoi.js'));
const E = require(path.join(ROOT, 'latin-engine.js'));
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };
const D0 = JSON.parse(fs.readFileSync(SH.DATA_F, 'utf8'));
const clone = () => JSON.parse(JSON.stringify(D0));

/* 1 · καθαρό: μηδέν ✗, και τα νούμερα */
const R = SH.check(A.LEX, A.TEXTS, clone());
R.fails.slice(0, 10).forEach(f => console.log('   ' + f));
ok(R.fails.length === 0, 'καθαρά δεδομένα → 0 ✗ (βρέθηκαν ' + R.fails.length + ')');
/* XXXII (30/11/26): ένα κείμενο που γίνεται πακέτο (lectioNN.json) ΦΕΥΓΕΙ από το json
   (archikoi-prune.js του skill). Άρα «στο json» = XXX, XXXII–L ΧΩΡΙΣ όσα έχουν πακέτο. */
const PACK = n => fs.existsSync(path.join(ROOT, 'tools/latinika/lectio' + n + '.json'));
const ALL20 = [30].concat(Array.from({ length: 19 }, (_, i) => 32 + i));
const NEW = ALL20.filter(n => !PACK(n)), PACKED = ALL20.filter(PACK);
ok(JSON.stringify(Object.keys(D0.texts).map(Number).sort((a, b) => a - b)) === JSON.stringify(NEW), 'ΑΚΡΙΒΩΣ τα XXX, XXXII–L χωρίς πακέτο στο json (' + NEW.length + ')');
ok(R.TEXTS.length === 35 && R.TEXTS.map(t => t.n).join() === Array.from({ length: 35 }, (_, i) => 16 + i).join(), 'όλα τα 35 κείμενα XVI–L, με τη σειρά');
const packRows = R.TEXTS.filter(t => PACKED.includes(t.n)).reduce((a, t) => a + t.rows.length, 0);
/* XXX (30/11/26): το πακέτο XXX βγάζει έναν τύπο παραπάνω από το παλιό json (424 → 425 · φύλλο 749 → 750). */
/* XXXIII (06/12/26): το πακέτο XXXIII βγάζει 4 τύπους παραπάνω από το παλιό json (425 → 429 · φύλλο 750 → 754): 26 ρηματικοί τύποι, μαζί τα γερουνδιακά της ΠΠΣ και τα sum. */
/* XXXIV (14/12/26): το πακέτο XXXIV βγάζει 2 τύπους παραπάνω από το παλιό json (429 → 431 · φύλλο 754 → 756): 26 ρηματικοί τύποι, μαζί τα 4 σουπίνα. */
/* XXXV (18/12/26): το πακέτο XXXV βγάζει 2 τύπους παραπάνω από το παλιό json (431 → 433 · φύλλο 758 → 760): funerātus|est και desertum|esse χωριστά, όπως σε όλα τα πακέτα. */
/* XXXVI (21/12/26): πακέτο → 760 → 761 τύποι (mirāti|sunt χωριστά, όπως σε όλα τα πακέτα) · ρήματα ίδια (339) · τα «νέα ρήματα» του json πέφτουν σε 92 (κάτω όριο 100 → 50: μόνο λιγοστεύουν). */
ok(R.nRows + packRows === 434, 'τύποι στα 20 κείμενα XXX, XXXII–L (json ' + R.nRows + ' + πακέτα ' + packRows + ', περιμένω 434)');
ok(Object.keys(D0.LEX).length <= 150 && Object.keys(D0.LEX).length >= 50, 'νέα ρήματα: ' + Object.keys(D0.LEX).length + ' (150 στην αρχή· μόνο λιγοστεύουν όσο μπαίνουν πακέτα)');
/* XX (14/12/26, als-v822): το XX πέρασε σε JSON πακέτο → 19 → 21 τύποι (delātus|est, factus|est χωριστά, όπως σε όλα τα πακέτα) · φύλλο 756 → 758. */
ok(R.nEx === 761 && R.nEx === R.TEXTS.reduce((a, t) => a + t.rows.length, 0), 'ασκήσεις φύλλου: ' + R.nEx + ' = μία ανά τύπο, 35 κείμενα');
ok(SH.CATS.every(c => R.cats[c] >= 40), 'και οι 9 κατηγορίες με ≥ 40 ασκήσεις: ' + JSON.stringify(R.cats));
for (const n of NEW) ok(D0.texts[n].rows.length >= 10, D0.texts[n].r + ': ≥ 10 ρηματικοί τύποι (' + D0.texts[n].rows.length + ')');
ok(Object.values(D0.texts).every(t => t.t && /^[Α-ΩΆ-Ώ ,«»'.-]+$/.test(t.t)), 'κάθε κείμενο έχει τον τίτλο του βιβλίου');
/* ένα ρήμα = μία μορφή: κανένα λήμμα του json δεν υπάρχει στα XVI–XXXI */
ok(Object.keys(D0.LEX).every(k => !A.LEX[k]), 'κανένα νέο λήμμα δεν ξαναγράφει υπάρχον');
/* δηλωμένα: περιφραστικοί + γραμμές που δεν ήρθαν από το s4e «Ερμηνεία» */
const notes = Object.values(D0.texts).flatMap(t => t.rows.filter(r => r.note));
ok(notes.length === 6, 'δηλωμένες γραμμές (4 περιφραστικοί + petit + mortua essem): ' + notes.length);
ok(D0.typos.length >= 3 && D0.s4e.length >= 5, 'οι λίστες τυπογραφικών/s4e υπάρχουν');

/* 2 · μεταλλάξεις — η καθεμία ΠΡΕΠΕΙ να ρίξει ✗ */
/* XXX (30/11/26): το laudo έφυγε με το πακέτο XXX → ένα ρήμα α΄ συζυγίας που μένει στο json, ίδιο σε κάθε clone */
const A1 = Object.keys(D0.LEX).find(k => /^\w+o, \w+āvi, \w+ātum, \w+āre$/.test(D0.LEX[k].l));
const T0 = Object.keys(D0.texts)[0];
const MUT = [
  ['τύπος που δεν είναι στο κείμενο', d => { d.texts[T0].rows[2].w = 'habuit'; }],
  ['λάθος θέση μηχανής (παρακ. αντί ενεστ.)', d => { d.texts[45].rows[0].slot = 'ind.perf.act.2'; }],
  ['ετικέτα «τι τύπος» ≠ θέση', d => { d.texts[45].rows[0].f = 'γ΄ ενικ. οριστ. παρατ. ενεργ.'; }],
  ['φράση που δεν είναι του βιβλίου', d => { const t = (d => d.texts[Object.keys(d.texts).map(Number).find(n => n >= 32)])(d); t.rows[0].ctx = 'Quisquamzz ' + t.rows[0].ctx; }],
  ['φράση που δεν σημαδεύει τον τύπο', d => { const t = (d => d.texts[Object.keys(d.texts).map(Number).find(n => n >= 32)])(d); t.rows[0].ctx = t.rows[0].ctx.replace(/<\/?b>/g, ''); }],
  ['α΄ συζυγία με απαρέμφατο β΄', d => { d.LEX[A1].l = d.LEX[A1].l.replace(/āre$/, 'ēre'); }],
  ['1ος χρόνος ≠ λήμμα', d => { d.LEX[A1].l = 'x' + d.LEX[A1].l; }],
  ['αποθετικό χωρίς «… sum»', d => { d.LEX.adhortor.l = 'adhortor, adhortāvi, adhortāri'; }],
  ['αποθετικό ΜΕ σουπίνο', d => { d.LEX.adhortor.l = 'adhortor, adhortātus sum, adhortātum, adhortāri'; }],
  ['λήμμα που υπάρχει ήδη στα XVI–XXXI', d => { d.LEX.mitto = { l: 'mitto, misi, missum, mittĕre', k: 'γ΄ συζυγία', tr: '', from: 45 }; }],
  ['λάθος παρακείμενος (λάθος σάρωσης)', d => { d.LEX.taceo.l = 'taceo, tacui, taciturn, tacēre'; }],
  ['ελληνικό γράμμα στους χρόνους', d => { d.LEX[A1].l = d.LEX[A1].l.replace(/āre$/, 'ārε'); }],
  ['το φύλλο αλλαγμένο με το χέρι', d => { d.sheet[16][0][1] = ['miserunt']; }],
  ['λήμμα χωρίς σημασία', d => { d.texts[T0].rows[2].d = ''; }]
];
for (const [name, f] of MUT) {
  const d = clone(); f(d);
  const r = SH.check(A.LEX, A.TEXTS, d);
  ok(r.fails.length > 0, 'μετάλλαξη «' + name + '» → ' + r.fails.length + ' ✗ (πρέπει > 0)');
}

/* 3 · η ΓΕΝΝΗΤΡΙΑ: ασκήσεις που η μηχανή σωστά αρνείται */
const M = SH.merge(A.LEX, A.TEXTS, clone());
const sheet = SH.build(M.LEX, M.TEXTS);
let selfAsk = 0, depVoice = 0, supNo = 0, impers = 0, passUnknown = 0;
const PASS = new Set(); for (const t of M.TEXTS) for (const r of t.rows) if (/παθ\.|γερουνδιακ/.test(r.f) || /^μτχ\. παρακ/.test(r.f) && !/αποθετικ/.test((M.LEX[r.m] || {}).k || '')) PASS.add(r.m);
for (const t of M.TEXTS) t.rows.forEach((r, i) => {
  const x = sheet[t.n][i], P = E.principal(M.LEX[r.m].l, M.LEX[r.m].k);
  if (x[1].some(a => E.bare(a) === E.bare(r.w))) selfAsk++;
  if (P.type !== 'act' && /ενεργητικής|παθητικής/.test(x[0])) depVoice++;
  if (/^sup/.test(x[3]) && (!P.sup || P.type !== 'act')) supNo++;
  if (P.impers && /^(ind|sub)/.test(x[3]) && x[3].split('.')[3] !== '2') impers++;
  if (/\.pass\.|^grv/.test(x[3]) && !PASS.has(r.m)) passUnknown++;
});
ok(selfAsk === 0, 'καμία άσκηση δεν ζητάει τον τύπο του κειμένου (' + selfAsk + ')');
ok(depVoice === 0, 'αποθετικά: καμία φωνή στην ερώτηση (' + depVoice + ')');
ok(supNo === 0, 'σουπίνο ΜΟΝΟ σε ρήμα που το βιβλίο το δίνει (' + supNo + ')');
ok(impers === 0, 'απρόσωπα: μόνο γ΄ ενικό (' + impers + ')');
ok(passUnknown === 0, 'παθητική ΜΟΝΟ σε ρήμα με παθητικό τύπο στα κείμενα (' + passUnknown + ')');
const mit = sheet[16][0];
ok(mit && mit[0] && mit[1].length && mit[1].every(a => !/miserunt/.test(a)), 'miserunt → άσκηση με άλλο τύπο του mitto: «' + (mit && mit[0]) + '» = ' + (mit && mit[1][0]));
/* ντετερμινιστική: δύο τρεξίματα, ίδιο φύλλο */
ok(JSON.stringify(SH.build(M.LEX, M.TEXTS)) === JSON.stringify(sheet), 'ίδιο φύλλο σε κάθε τρέξιμο');

console.log('latinika-archikoi-data: ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
