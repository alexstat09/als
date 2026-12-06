/* ══ ΑΡΧΙΚΟΙ ΧΡΟΝΟΙ XVI–L → latinika-archikoi.html ════════════════════════
   30/11/26 (συνεδρία 2/2): η σελίδα = η εγκεκριμένη μακέτα latinika-archikoi-v2
   («είναι τέλειο, το λατρεύω»), πρότυπο tools/latinika/archikoi.tpl, με ΟΛΑ τα 35
   κείμενα. Η παλιά (πίνακες + κάρτες ✗↻✓): archive/latinika-archikoi.html + archive/archikoi.tpl.

   Πηγές — καμία δεύτερη αντιγραφή:
     XXI–XXXI   tools/latinika/lectioNN.json → οι λέξεις με M[w.m].p === 'v'.
     XVI–XX     tools/latinika/archikoi.xvi-xx.json (study4exams· δες το «_»).
     XXX, XXXII–L + το φύλλο όλων: tools/latinika/archikoi-data.json (archikoi-sheet.js,
                οι απαντήσεις από τη latin-engine.js).
   Λήμμα που υπάρχει και στα δύο → η μορφή των XXI+ (ένα ρήμα, μία μορφή).

     node tools/latinika/archikoi.js           → γράφει τη σελίδα + την κάρτα της latinika.html
     node tools/latinika/archikoi.js --check   → μόνο έλεγχοι, exit 1 σε ✗     */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..', '..');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
/* XXIX (als-v714): όχι πια σκληρό «ως το 27» — όποιο lectioNN.json υπάρχει, μπαίνει (και με κενά: XXVIII πριν φτιαχτεί). */
const LIB = require('./lib');
const LAST = Math.max(27, ...LIB.listPacks());
const ROMAN = {}; for (let n = 16; n <= LAST; n++) ROMAN[n] = LIB.roman(n);
const RANGE = 'XVI–' + ROMAN[LAST];
const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const fails = [];
const need = (c, m) => { if (!c) fails.push(m); };

/* ── 1 · τίτλοι από τη βιβλιοθήκη (ό,τι βλέπει ήδη στη latinika.html) ── */
const hub = rd('latinika.html');
function titleOf(n){
  const i = hub.indexOf('data-lec="' + n + '"');
  const m = i < 0 ? null : /<span class="t">([^<]+)<\/span>/.exec(hub.slice(i, i + 900));
  need(m, 'τίτλος του ' + ROMAN[n] + ' στη latinika.html');
  return m ? m[1].trim() : ROMAN[n];
}

/* ── 2 · όσα κείμενα έχουν JSON (σήμερα XXI–XXVII· όποιο από τα XVI–XX περάσει
       σε JSON, έρχεται από εδώ αυτόματα και αγνοείται στο xvi-xx) ── */
const HAS = n => fs.existsSync(path.join(ROOT, 'tools/latinika/lectio' + n + '.json'));
const LEX = {}, TEXTS = [];
function addLemma(k, L, n){
  if (!LEX[k]) LEX[k] = {l:L.l, k:L.k, tr:L.tr || '', from:n};
}
for (let n = 16; n <= LAST; n++){
  if (!HAS(n)) continue;
  const j = JSON.parse(rd('tools/latinika/lectio' + n + '.json'));
  const rows = [];
  j.S.forEach(sc => sc.s.forEach(u => u.la.forEach((w, i) => {
    const L = w.m && j.M[w.m];
    if (!L || L.p !== 'v') return;
    addLemma(w.m, L, n);
    const ctx = u.la.map((x, k) => k === i ? '<b>' + x.w + '</b>' : x.w).join(' ');
    rows.push({w:w.w.replace(/[«»"“”.,;:?!]/g, ''), m:w.m, f:w.f || '', d:w.d || '', ctx});
  })));
  TEXTS.push({n, r:ROMAN[n], t:titleOf(n), rows});
}

/* ── 3 · XVI–XX από το study4exams ── */
const X = JSON.parse(rd('tools/latinika/archikoi.xvi-xx.json'));
function bookText(n){
  if (n >= 18){
    const s = rd('tests/latinika-lectio' + n + '.source.txt').split('\n').filter(l => !l.startsWith('#')).join(' ');
    return s.split('@@@')[0].replace(/\*/g, '').replace(/\s+/g, ' ').trim();
  }
  /* XVI–XVII: δεν έχουν source.txt — το κείμενο (= του βιβλίου, όπως το δίνει το
     study4exams) είναι στο «text» του xvi-xx.json */
  return X.text[n];
}
for (let n = 16; n <= 20; n++){
  if (HAS(n)) continue;
  const T = X.T[n]; need(T && T.length, 'archikoi.xvi-xx.json: λείπει το ' + n);
  const txt = bookText(n);
  const sents = txt.split(/(?<=[.;:?!])\s+/);
  const rows = (T || []).map(([w, m, f, d]) => {
    const L = LEX[m] || X.M[m];
    need(L, ROMAN[n] + ' ' + w + ': το λήμμα «' + m + '» δεν υπάρχει πουθενά');
    if (!LEX[m] && L) addLemma(m, L, n);
    need(!(LEX[m] && X.M[m] && HAS(LEX[m].from)), ROMAN[n] + ': το «' + m + '» υπάρχει ήδη στο ' + ROMAN[LEX[m] && LEX[m].from] + ' — σβήσ\' το από το M του xvi-xx');
    /* ο τύπος πρέπει να ΒΡΙΣΚΕΤΑΙ στο κείμενο (λέξη-λέξη, χωρίς μακρά) */
    const first = strip(w.split(' ')[0]);
    const s = sents.find(x => x.split(/[\s,.;:?!()]+/).some(t => strip(t) === first || (m === 'coniuro' && strip(t) === 'coniuarvit')));
    need(s, ROMAN[n] + ': ο τύπος «' + w + '» δεν βρέθηκε στο κείμενο');
    const ctx = s ? s.split(' ').map(t => { const b = strip(t.replace(/[.,;:?!()]/g, '')); return (b === first || b === 'coniuarvit') ? '<b>' + t + '</b>' : t; }).join(' ') : '';
    return {w, m, f, d, ctx};
  });
  TEXTS.push({n, r:ROMAN[n], t:titleOf(n), rows});
}
TEXTS.sort((a, b) => a.n - b.n);
/* 30/11/26: όταν τα ζητάει άλλο εργαλείο (archikoi-sheet.js, emit), δίνει LEX/TEXTS των XVI–XXXI
   και ΣΤΑΜΑΤΑΕΙ εδώ — ούτε έλεγχοι ούτε σελίδα. (Το sheet ΔΕΝ το κάνει require όταν το καλεί
   αυτό το αρχείο: του δίνονται ως ορίσματα, για να μη γίνει κύκλος — σταθ. 25.) */
if (require.main !== module) { module.exports = { LEX, TEXTS }; return; }

/* ── 4 · έλεγχοι ── */
for (const t of TEXTS){
  need(t.rows.length > 0, t.r + ': μηδέν ρήματα');
  for (const r of t.rows){
    need(r.f, t.r + ' ' + r.w + ': κενός τύπος');
    need(/^[a-zāēīōūăĕĭŏŭ]/i.test(strip(LEX[r.m].l)), t.r + ' ' + r.m + ': αρχικοί χρόνοι χωρίς λατινικό');
    need(!/[ῑἰ]/.test(LEX[r.m].l), r.m + ': ελληνικό ι μέσα στους αρχικούς χρόνους');
  }
}
for (const k in LEX){
  const L = LEX[k];
  need(L.k, k + ': χωρίς συζυγία/είδος');
  need(strip(L.l.split(/[,\s]/)[0]) === strip(k), k + ': ο 1ος αρχικός χρόνος δεν είναι το λήμμα (' + L.l + ')');
  if (/αποθετικό/.test(L.k) && !/ημιαποθετικό/.test(L.k)) need(/ sum,/.test(L.l) || L.l.split(',').length === 2, k + ': αποθετικό χωρίς «… sum»');   /* XXXIII: ελλειπτικό χωρίς παρακείμενο = 2 τύποι, όπως στο βιβλίο (medeor, medēri) */
}
/* XXI–XXVII: ίδιο πλήθος με τον πίνακα της σελίδας τους (το «tcG») */
for (const t of TEXTS.filter(t => HAS(t.n))){
  const j = JSON.parse(rd('tools/latinika/lectio' + t.n + '.json'));
  let c = 0; j.S.forEach(sc => sc.s.forEach(u => u.la.forEach(w => { if (w.m && j.M[w.m] && j.M[w.m].p === 'v') c++; })));
  need(c === t.rows.length, t.r + ': ' + t.rows.length + ' γραμμές ≠ ' + c + ' της σελίδας');
}
const nForms = TEXTS.reduce((a, t) => a + t.rows.length, 0), nLem = Object.keys(LEX).length;
if (fails.length){ fails.forEach(f => console.log('✗ ' + f)); console.log(fails.length + ' ✗'); process.exit(1); }
console.log('✓ ' + TEXTS.length + ' κείμενα · ' + nForms + ' τύποι · ' + nLem + ' ρήματα');
/* ── 5 · XXX, XXXII–L + το φύλλο όλων των κειμένων (tools/latinika/archikoi-data.json) ──
   check() = οι έλεγχοι της συνεδρίας 1 (η μηχανή βγάζει κάθε τύπο στη θέση του, το
   `sheet` = η γεννήτρια). Από εδώ και κάτω η σελίδα δείχνει ΟΛΑ τα 35. */
const SH = require('./archikoi-sheet').check(LEX, TEXTS);
if (SH.fails.length) { SH.fails.forEach(f => console.log('✗ ' + f)); console.log(SH.fails.length + ' ✗ (archikoi-data)'); process.exit(1); }
console.log(SH.line);

/* ── 6 · οι τίτλοι XXX, XXXII–L ──
   Το json τους έχει όπως τα τυπώνει το βιβλίο: ΚΕΦΑΛΑΙΑ χωρίς τόνους — και τα XLV, XLVI
   κομμένα στην αλλαγή γραμμής («ΤΩΝ ΠΟΛΙΟΡΚΗΜΕΝΩΝ»). Εδώ ο τίτλος του βιβλίου ΟΛΟΚΛΗΡΟΣ
   (ebooks.edu.gr indexB_NN.html, 30/11/26) σε πεζά με τόνους, όπως οι XVI–XXXI.
   Φρουρός: χωρίς τόνους + κεφαλαία = ο τίτλος του json, ή τελειώνει σε αυτόν. */
const TITLE = {
  30:'Ο Λικίνιος Μουρήνας και τα ήθη της Ανατολής',
  32:'Ένας πανηγυρικός της λογοτεχνίας',
  33:'Καιρός για ανασυγκρότηση',
  34:'Ο Σκιπίωνας ο Αφρικανός και οι λήσταρχοι',
  35:'Ο φιλόσοφος μπροστά στα δεινά της εξορίας',
  36:'Μια απόπειρα δωροδοκίας',
  37:'Η κατάρα των εμφύλιων πολέμων',
  38:'Η μοίρα της Καικιλίας',
  39:'Ένα πρότυπο ιδανικού ανθρώπου',
  40:'Ακλόνητη αποφασιστικότητα μπροστά στις απειλές του δικτάτορα',
  41:'Μίλα για να σε καταλαβαίνουν, όχι για να μιλάς',
  42:'Ο Κικέρωνας και η συνωμοσία του Κατιλίνα',
  43:'Η οργή της μάνας',
  44:'Η ζωή των τυράννων',
  45:'Μια επιστολή στα ελληνικά αναπτερώνει το ηθικό των πολιορκημένων',
  46:'Το γενικό συμφέρον μπαίνει πριν από το ατομικό',
  47:'Ο Αύγουστος και η φιλαρέσκεια της κόρης του Ιουλίας',
  48:'Το ελάφι του Σερτώριου',
  49:'Η Πορκία και ο Βρούτος',
  50:'Η φτώχεια και η απληστία είναι κακοί σύμβουλοι της εξουσίας'
};
const CAPS = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/ς/g, 'Σ').replace(/\s+/g, ' ').trim();
const ALL = SH.TEXTS.map(t => {
  let title = t.t;
  if (t.json) {
    need(TITLE[t.n], t.r + ': λείπει ο τίτλος με τόνους (TITLE)');
    need(TITLE[t.n] && CAPS(TITLE[t.n]).endsWith(CAPS(t.t)), t.r + ': ο τίτλος «' + TITLE[t.n] + '» ≠ του βιβλίου «' + t.t + '»');
    title = TITLE[t.n] || t.t;
  }
  return { n:t.n, t:title, rows:t.rows.map(r => ({ w:r.w, m:r.m, f:r.f, d:r.d, ctx:r.ctx })) };
});
/* μόνο τα πεδία που διαβάζει η σελίδα */
const PLEX = {};
for (const t of ALL) for (const r of t.rows) if (!PLEX[r.m]) { const L = SH.LEX[r.m]; PLEX[r.m] = { l:L.l, k:L.k, tr:L.tr || '' }; }
const TARGETS = {};
for (const t of ALL) {
  const sh = SH.sheet[t.n] || [];
  need(sh.length === t.rows.length && sh.every(Boolean), LIB.roman(t.n) + ': το φύλλο δεν έχει άσκηση για κάθε τύπο');
  TARGETS[t.n] = sh.map(x => x ? [x[0], x[1], x[2]] : null);
}
const N_TX = ALL.length, N_FORMS = ALL.reduce((a, t) => a + t.rows.length, 0), N_LEM = Object.keys(PLEX).length, N_EX = Object.values(TARGETS).reduce((a, x) => a + x.length, 0);
const R = n => LIB.roman(n), PRANGE = R(ALL[0].n) + '–' + R(ALL[ALL.length - 1].n);
if (fails.length){ fails.forEach(f => console.log('✗ ' + f)); console.log(fails.length + ' ✗'); process.exit(1); }
console.log('✓ σελίδα: ' + N_TX + ' κείμενα ' + PRANGE + ' · ' + N_FORMS + ' τύποι · ' + N_LEM + ' ρήματα · φύλλο ' + N_EX + ' ασκήσεις');
if (process.argv.includes('--check')) process.exit(0);

/* ── 7 · η σελίδα: tools/latinika/archikoi.tpl (= η εγκεκριμένη μακέτα, 30/11/26) ── */
const page = rd('tools/latinika/archikoi.tpl')
  .replace('{{TITLE}}', () => 'Λατινικά · Αρχικοί χρόνοι ' + PRANGE)
  .replace('{{DATA}}', () => 'const DATA = ' + JSON.stringify({ LEX:PLEX, TEXTS:ALL }) + ';\nconst TARGETS = ' + JSON.stringify(TARGETS) + ';');
if (/\{\{[A-Z_]+\}\}/.test(page)){ console.log('✗ έμεινε placeholder: ' + page.match(/\{\{[A-Z_]+\}\}/)[0]); process.exit(1); }
fs.writeFileSync(path.join(ROOT, 'latinika-archikoi.html'), page);
console.log('→ latinika-archikoi.html (' + Math.round(page.length / 1024) + ' KB)');

/* ── 8 · η κάρτα «Αρχικοί χρόνοι» της βιβλιοθήκης: ΜΕΤΡΗΜΕΝΑ νούμερα (το test τα ξαναμετράει) ── */
{ const hp = path.join(ROOT, 'latinika.html'), h0 = fs.readFileSync(hp, 'utf8');
  const re = /(<a class="ac" href="latinika-archikoi\.html">\s*<span class="g">)\d+(<\/span>\s*<b>Αρχικοί χρόνοι<\/b>\s*<small>)[^<]*(<\/small>)/;
  if (!re.test(h0)) { console.log('✗ δεν βρέθηκε η κάρτα «Αρχικοί χρόνοι» στη latinika.html'); process.exit(1); }
  const h = h0.replace(re, (_, a, b, c) => a + N_LEM + b + 'Τα ' + N_LEM + ' ρήματα των ' + N_TX + ' κειμένων ' + PRANGE + ': κάρτες με τον τύπο όπως είναι στο κείμενο, και φύλλο γραμματικής με ' + N_EX + ' ασκήσεις.' + c);
  if (h !== h0) { fs.writeFileSync(hp, h); console.log('→ latinika.html: ' + N_LEM + ' ρήματα · ' + N_TX + ' κείμενα · ' + N_EX + ' ασκήσεις'); } }
