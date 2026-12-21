// latinika-archikoi.html — οι αρχικοί χρόνοι XVI–L (30/11/26: η εγκεκριμένη μακέτα, όλα τα 35).
// Η σελίδα ΠΑΡΑΓΕΤΑΙ (tools/latinika/archikoi.js + archikoi.tpl) — το test απαιτεί build === αρχείο,
// ελέγχει τη σύνδεση συγχρονισμού, και ΤΡΕΧΕΙ τη σελίδα σε vm με το ΑΛΗΘΙΝΟ study-stamp.js (σταθ. 57).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('✗ ' + m); } };

/* ── 1 · ο builder + η σελίδα είναι ΑΚΡΙΒΩΣ το build ── */
const before = read('latinika-archikoi.html'), libBefore = read('latinika.html');
let out = '';
try { out = cp.execFileSync(process.execPath, [path.join(ROOT, 'tools/latinika/archikoi.js')], {encoding:'utf8'}); ok(true, ''); }
catch (e) { ok(false, 'ο builder έσκασε: ' + (e.stdout || e.message)); }
/* XX (14/12/26, als-v822): το XX πέρασε σε JSON πακέτο → 756 → 758 τύποι/ασκήσεις (δες latinika-archikoi-data.test.js). */
/* XXXV (18/12/26): πακέτο → 758 → 760 τύποι/ασκήσεις (2 περιφραστικοί χωριστά) · 338 → 339 ρήματα (το απρόσωπο placet, λήμμα του βιβλίου, δίπλα στο placeo των άλλων κειμένων). */
/* XXXVI (21/12/26): πακέτο → 760 → 761 τύποι/ασκήσεις (mirāti|sunt χωριστά) · 339 ρήματα ίδια. */
ok(/✓ σελίδα: 35 κείμενα XVI–L · 761 τύποι · 339 ρήματα · φύλλο 761 ασκήσεις/.test(out), 'ο builder: 35 κείμενα · 761 τύποι · 339 ρήματα · 761 ασκήσεις (' + (out.match(/✓ σελίδα[^\n]*/) || [''])[0] + ')');
const PAGE = read('latinika-archikoi.html');
ok(PAGE === before, 'η σελίδα στο repo = το build (μην την αγγίζεις με το χέρι)');
ok(read('latinika.html') === libBefore, 'η κάρτα της latinika.html = ό,τι γράφει ο builder');
ok(!/\{\{[A-Z_]+\}\}/.test(PAGE), 'κανένα placeholder δεν έμεινε');
const srcs = (PAGE.match(/<script[^>]*\ssrc="([^"]+)"/g) || []).map(s => s.match(/src="([^"]+)"/)[1]);
ok(srcs.join() === 'vendor/supabase.min.js,sync.js,study-stamp.js', 'scripts: ΜΟΝΟ supabase + sync + study-stamp (' + srcs.join() + ')');
ok(!/[Dd]emo|μακέτα του|μετά το demo|στο demo/.test(PAGE.replace(/\/\*[\s\S]*?\*\//g, '')), 'καμία λέξη «demo» στη σελίδα (σχόλια εξαιρούνται)');
ok(!/demo-note|latarx:v2:demo|demo:latarx/.test(PAGE), 'ούτε το κλειδί/υποσημείωση της μακέτας');
ok(PAGE.includes('<a href="latinika.html">Λατινικά</a>'), 'έξοδος προς τα Λατινικά, με λέξη (σταθ. 64)');
ok(/'latinika-archikoi\.html'/.test(read('sw.js')), 'SW CORE');
const tagsInStyle = (PAGE.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
ok(/\.tx\[aria-pressed=true\]/.test(tagsInStyle) && /\.q\.bad \.fix/.test(tagsInStyle), 'το CSS της μακέτας ολόκληρο μέσα σε ΕΝΑ <style> (σταθ. als-v770: κανένα κλείσιμο νωρίς)');
ok((PAGE.match(/<\/style>/g) || []).length === 1, 'ένα μόνο </style>');

/* ── 2 · συγχρονισμός: κλειδί, appKey, BUNDLES ── */
ok(/initCloudSync\(\{\s*appKey:'latinika-archikoi',\s*syncedKeys:\[KEY\]/.test(PAGE), 'initCloudSync({appKey:"latinika-archikoi", syncedKeys:[KEY]})');
ok(/const KEY = 'latarx:v2'/.test(PAGE), 'κλειδί latarx:v2');
const bk = read('backup.html');
ok(/'latinika-archikoi':\s*\{ keys:\['latarx:v2'\], prefixes:\[\] \}/.test(bk), 'backup.html BUNDLES: latinika-archikoi → latarx:v2');
ok((PAGE.match(/initCloudSync\(\{/g) || []).length === 1, 'μία μόνο κλήση initCloudSync (σταθ. 32)');
ok(!/localStorage\.removeItem/.test(PAGE), 'η σελίδα δεν σβήνει ποτέ κλειδί πίσω από το sync (σταθ. 11)');
ok(!/setItem\(OLD_|setItem\('latarx_(cards|hard)_v1'/.test(PAGE), 'τα παλιά κλειδιά ΜΟΝΟ διαβάζονται');
ok(!/catch\s*\(\s*e\s*\)\s*\{\s*\}\s*$/m.test(PAGE.split('/* ══ Η ΑΠΟΘΗΚΗ')[1].split('function paintSave')[0].replace(/JSON\.parse[^;]*;\s*\}\s*catch\(e\)\{\}/g, '')), 'καμία εγγραφή αποθήκης σε άδειο catch (σταθ. 17)');

/* ── 3 · τα δεδομένα ── */
const script = PAGE.slice(PAGE.lastIndexOf('<script>') + 8, PAGE.lastIndexOf('</script>'));
const data = new Function(script.slice(0, script.indexOf('const LIVE')) + '; return {DATA, TARGETS};')();
const D = JSON.parse(read('tools/latinika/archikoi-data.json'));
const WANT = Array.from({length:35}, (_, i) => 16 + i);
ok(data.DATA.TEXTS.map(t => t.n).join() === WANT.join(), 'XVI…L, 35 κείμενα με τη σειρά');
ok(data.DATA.TEXTS.every(t => t.rows.length && t.rows.every(r => data.DATA.LEX[r.m] && r.f && r.ctx.includes('<b>'))), 'κάθε τύπος: λήμμα + τύπος + φράση με τη λέξη');
ok(data.DATA.TEXTS.every(t => /[α-ωά-ώ]/.test(t.t) && t.t !== t.t.toUpperCase()), 'κάθε τίτλος σε πεζά με τόνους (όχι ΚΕΦΑΛΑΙΑ του json)');
ok(data.DATA.TEXTS.find(t => t.n === 45).t === 'Μια επιστολή στα ελληνικά αναπτερώνει το ηθικό των πολιορκημένων', 'XLV: ο ΟΛΟΚΛΗΡΟΣ τίτλος του βιβλίου (το json τον είχε κομμένο)');
let tgOk = true, nT = 0;
for (const t of data.DATA.TEXTS){
  const T = data.TARGETS[t.n], S0 = D.sheet[t.n];
  if (!T || T.length !== t.rows.length) { tgOk = false; continue; }
  T.forEach((x, i) => { nT++; if (!x || JSON.stringify(x) !== JSON.stringify(S0[i].slice(0, 3))) tgOk = false; });
}
ok(tgOk && nT === 761, 'οι 761 απαντήσεις του φύλλου = της γεννήτριας (latin-engine.js), καμία με το χέρι (' + nT + ')');
ok(Object.keys(data.DATA.LEX).length === 339, '339 ρήματα');
const lib = read('latinika.html');
ok(/<span class="g">339<\/span>\s*<b>Αρχικοί χρόνοι<\/b>\s*<small>Τα 339 ρήματα των 35 κειμένων XVI–L: κάρτες με τον τύπο όπως είναι στο κείμενο, και φύλλο γραμματικής με 761 ασκήσεις\.<\/small>/.test(lib), 'κάρτα «Αρχικοί χρόνοι»: 339 · 35 κείμενα · XVI–L · 761 (μετρημένα)');

/* ── 4 · η σελίδα ΤΡΕΧΕΙ — στουμπωμένο DOM + το ΑΛΗΘΙΝΟ study-stamp.js ── */
const STAMP_SRC = read('study-stamp.js');
function boot(store, opt){
  opt = opt || {};
  const els = {};
  function El(id){
    const cls = new Set(), attrs = {};
    return { id, innerHTML:'', textContent:'', hidden:false, style:{}, dataset:{}, onclick:null, disabled:false, firstChild:{textContent:''},
      set className(v){ cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(c => cls.add(c)); }, get className(){ return [...cls].join(' '); },
      classList:{ add:c => cls.add(c), remove:c => cls.delete(c), toggle:(c, on) => (on === undefined ? (cls.has(c) ? cls.delete(c) : cls.add(c)) : on ? cls.add(c) : cls.delete(c)), contains:c => cls.has(c) },
      setAttribute:(k, v) => { attrs[k] = String(v); }, getAttribute:k => (k in attrs ? attrs[k] : null),
      addEventListener(){}, querySelectorAll:() => [], querySelector:() => El('q'), offsetWidth:0, scrollIntoView(){}, closest:() => null, click(){} };
  }
  const doc = { getElementById:id => els[id] || (els[id] = El(id)), querySelector:() => El('q'), querySelectorAll:() => [], addEventListener(){} };
  const ls = {
    getItem:k => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
    setItem:(k, v) => { if (opt.quota && k === 'latarx:v2') { const e = new Error('full'); e.name = 'QuotaExceededError'; throw e; } if (opt.silent && k === 'latarx:v2') return; store[k] = String(v); },
    removeItem:k => { delete store[k]; }, key:i => Object.keys(store)[i], get length(){ return Object.keys(store).length; }
  };
  const timers = [];
  const ctx = { document:doc, localStorage:ls, console, Date, Math, JSON, Set, Map, Object, Array, String, Number, Error, Promise,
    scrollTo(){}, setTimeout:(f) => { timers.push(f); return timers.length; }, clearTimeout(){}, location:{hash:''} };
  ctx.window = ctx;
  if (opt.sync) { ctx.supabase = {}; ctx.initCloudSync = cfg => { ctx.__cfg = cfg; }; }
  vm.createContext(ctx);
  vm.runInContext(STAMP_SRC, ctx);
  let err = null;
  try { vm.runInContext(script + '\n;this.__api={get P(){return P}, get UI(){return UI}, set UI(v){UI=v}, get SH(){return SH}, get Q(){return Q}, get qi(){return qi}, get BLOCK(){return BLOCK}, get SAVE_ERR(){return SAVE_ERR}, home, startCards, flip, answer, rateVerb, status, parts, textVerbs, openSheet, check, railHTML, items, card};', ctx); }
  catch (e) { err = e; }
  return { ctx, els, store, err, A:ctx.__api, timers };
}

/* 4a · άδεια αρχική */
{ const b = boot({});
  ok(!b.err, 'η σελίδα φορτώνει χωρίς σφάλμα' + (b.err ? ': ' + b.err.message : ''));
  const h = b.els.app.innerHTML;
  ok(/Δεν έχεις ξεκινήσει ακόμα\. <b>Ξεκίνα από το XVI<\/b>/.test(h), 'άδεια: «Δεν έχεις ξεκινήσει ακόμα. Ξεκίνα από το XVI»');
  ok((h.match(/class="tx" data-n="/g) || []).length === 35, '35 κάρτες κειμένων, όλες ζωντανές (' + (h.match(/class="tx" data-n="/g) || []).length + ')');
  ok(!/tx off|μετά το demo/.test(h), 'καμία «μετά το demo» κάρτα');
  ok(/<div class="bn">35<small>XVI–L<\/small>/.test(h) && /<div class="bn">761<small>339 ρήματα<\/small>/.test(h), 'ταινία: 35 XVI–L · 761 τύποι · 339 ρήματα');
  ok(/<b>XVI<\/b> · 22 ρήματα|<b>XVI<\/b> · \d+ ρήματα · 22 ασκήσεις/.test(h), 'προεπιλογή: το XVI, με τις 22 ασκήσεις του');
  ok(b.els.saveT.textContent === 'Σώθηκε εδώ · συγχρονισμός…', 'πριν απαντήσει το cloud ΔΕΝ λέει «σε κάθε συσκευή»');
  ok(!('latarx:v2' in b.store), 'η αρχική ΔΙΑΒΑΖΕΙ μόνο — καμία εγγραφή (σταθ. 31 κανόνας 1)');
  /* η γραμμή του sync λέει την αλήθεια */
  const SS = b.ctx.ALSSyncStatus;
  SS.ok('latinika-archikoi'); ok(b.els.saveT.textContent === 'Σώζεται σε κάθε συσκευή', 'ok από το δικό μας row → «Σώζεται σε κάθε συσκευή»');
  SS.fail('latinika-archikoi'); ok(/^Μόνο εδώ/.test(b.els.saveT.textContent), 'fail → «Σώθηκε μόνο εδώ …»');
  SS.ok('grammatiki'); ok(/^Μόνο εδώ/.test(b.els.saveT.textContent), 'ok ΑΛΛΗΣ μηχανής δεν εγγυάται για εμάς');
  SS.queued('latinika-archikoi'); ok(b.els.saveT.textContent === 'Σώθηκε εδώ · στέλνεται…', 'queued → «στέλνεται…»');
  /* χωρίς μηχανή: μετά την αναμονή λέει «μόνο σε αυτή τη συσκευή» */
  const c = boot({}); for (let i = 0; i < 60 && c.timers.length; i++) c.timers.shift()();
  ok(c.els.saveT.textContent === 'Σώζεται μόνο εδώ', 'χωρίς συγχρονισμό → «Σώζεται μόνο σε αυτή τη συσκευή»');
}

/* 4b · κάρτες: μπροστά ο τύπος του κειμένου, λάθος → δύσκολο, _ts */
{ const b = boot({}), A = b.A;
  A.startCards(A.textVerbs(16));
  const front = b.els.app.innerHTML;
  ok(/<div class="form">miserunt<\/div>/.test(front), 'μπροστά: ο τύπος ΟΠΩΣ ΕΙΝΑΙ ΣΤΟ ΚΕΙΜΕΝΟ (miserunt)');
  ok(/class="ctx">Nostri, postquam pila in hostes <b>miserunt,<\/b>/.test(front), 'και η φράση του κειμένου, με τη λέξη τονισμένη');
  ok(/class="rails"/.test(front) && /<b>XVI<\/b><span>22 κάρτες<\/span>/.test(front), 'μπάρα ανά κείμενο: XVI · 22 κάρτες');
  A.flip();
  const back = b.els.app.innerHTML;
  ok(/mitto/.test(back) && /misi/.test(back) && /missum/.test(back) && /mittĕre/.test(back) && /γ΄ πληθ\. οριστ\. παρακ\. ενεργ\./.test(back), 'πίσω: 4 αρχικοί χρόνοι + τι τύπος είναι');
  A.answer([1]);
  const v = A.P.verbs.mitto;
  ok(v && v.hard === true && v.miss[1] === 1 && v.okDays.length === 0, 'έχασα τον παρακείμενο → δύσκολο, miss[1]=1');
  const saved = JSON.parse(b.store['latarx:v2'] || '{}');
  ok(saved.v === 2 && saved.verbs && saved.verbs.mitto && typeof saved.verbs.mitto._ts === 'number' && saved.verbs.mitto._ts > 0, 'σώθηκε στο latarx:v2 ΜΕ _ts (σταθ. 31)');
  ok(A.Q.length === 23 && A.Q[4].m === 'mitto' && A.Q[4].again, 'το χαμένο ξανάρχεται 4 κάρτες μετά, στον ίδιο γύρο');
  /* τέλος γύρου: το χαμένο ξαναήρθε και το βρήκα — ΜΕΝΕΙ δύσκολο ως τον επόμενο γύρο */
  while (A.qi < A.Q.length) { A.flip(); A.answer([]); }
  const u16 = A.textVerbs(16).length;
  ok(/class="done"/.test(b.els.app.innerHTML) && new RegExp('<div class="sc">' + (u16 - 1) + '<small>/' + u16 + '</small>').test(b.els.app.innerHTML), 'τέλος γύρου: ' + (u16 - 1) + '/' + u16 + ' ρήματα με την πρώτη (' + ((b.els.app.innerHTML.match(/class="sc">[^/]*\/\d+/) || [''])[0]) + ')');
  ok(/Το 1 που έχασες είναι πια στα δύσκολα\./.test(b.els.app.innerHTML) && /Ξανά μόνο το 1</.test(b.els.app.innerHTML) && !/\b1 δύσκολα|τα 1\b|Τα 1\b/.test(b.els.app.innerHTML), 'ενικός: «Το 1 που έχασες» · «Ξανά μόνο το 1» (σταθ. 41)');
  ok(A.status('mitto') === 'hard' && /είναι πια στα δύσκολα/.test(b.els.app.innerHTML), 'η επανάληψη μέσα στον ίδιο γύρο ΔΕΝ το βγάζει από τα δύσκολα (και το «είναι πια στα δύσκολα» λέει αλήθεια)');
  ok(A.status('gero') === 'known', 'ΣΚΕΤΗ ΕΞΑΣΚΗΣΗ: ένα σωστό = το ξέρεις, χωρίς μέρες');
  /* επόμενος γύρος: τα δύσκολα — ένα σωστό το βγάζει */
  A.startCards(['mitto'], 'Τα δύσκολα'); A.flip(); A.answer([]);
  ok(A.status('mitto') === 'known' && A.P.verbs.mitto.hard === false, 'σε επόμενο γύρο ένα σωστό → βγαίνει από τα δύσκολα, το ξέρεις');
  ok('mitto' in JSON.parse(b.store['latarx:v2']).verbs, 'το ρήμα που έφυγε από τα δύσκολα ΜΕΝΕΙ στην αποθήκη (κανένα σβήσιμο)');
  /* «ναι»: ρήμα που το ήξερες και το χάνεις → ξανά δύσκολο */
  A.rateVerb('gero', [3]);
  ok(A.status('gero') === 'hard' && A.P.verbs.gero.miss[3] === 1, 'το ήξερες και το έχασες → ξανά δύσκολο');
  A.home();
  ok(/Σου μένει <b>1 δύσκολο<\/b>, το /.test(b.els.app.innerHTML) && /Κάρτα μόνο με το 1 δύσκολο/.test(b.els.app.innerHTML), 'ενικός στην αρχική: «Σου μένει 1 δύσκολο» · «Κάρτα μόνο με το 1 δύσκολο»');
  ok(!/μέρ[αε]/.test(b.els.app.innerHTML), 'καμία «μέρα/μέρες» στην αρχική');
  const kn = Object.keys(data.DATA.LEX).filter(m => A.status(m) === 'known').length;
  ok(new RegExp('<div class="n">' + kn + '<small>/339</small></div><div class="l">ρήματα που ξέρεις<br>μένουν ' + (339 - kn) + '</div>').test(b.els.app.innerHTML), 'πρόσωπο: ' + kn + '/339 · μένουν ' + (339 - kn));
  /* όλα τα 35: η μπάρα δεν σπάει */
  A.UI = {sel:WANT.slice(), onlyNew:false};
  A.startCards(Object.keys(A.P.verbs).concat(Object.keys(data.DATA.LEX)));
  ok(/class="rails many dense"/.test(b.els.app.innerHTML) && A.Q.length === 761, 'Όλα: 761 κάρτες, μπάρα «many dense» (ετικέτα μόνο του τρέχοντος)');
  /* «μόνο τα καινούργια»: πρώτη εμφάνιση με σειρά βιβλίου */
  A.UI = {sel:[17], onlyNew:true}; A.home();
  const m17 = A.textVerbs(17).filter(m => !A.textVerbs(16).includes(m)).length;
  ok(new RegExp('<b>XVII</b> · ' + m17 + ' ρήματα').test(b.els.app.innerHTML), 'μόνο τα καινούργια του XVII: ' + m17 + ' (όσα δεν εμφανίστηκαν στο XVI)');
}

/* 4c · αρχικοί χρόνοι κάθε σχήματος του βιβλίου */
{ const A = boot({}).A;
  ok(A.parts('inquam').join() === 'inquam,—,—,—', 'inquam: μόνο ενεστώτας');
  ok(A.parts('coepi')[0] === '—' && A.parts('coepi')[1] === 'coepi', 'coepi: ο παρακείμενος στη θέση του');
  ok(A.parts('medeor').join() === 'medeor,—,—,medēri', 'medeor: χωρίς παρακείμενο/σουπίνο');
  ok(A.parts('miseror')[2] === '—', 'αποθετικό: χωρίς σουπίνο');
  ok(A.parts('mitto').length === 4 && !A.parts('mitto').includes('—'), 'mitto: 4 χρόνοι');
}

/* 4d · φύλλο γραμματικής: διόρθωση από τις απαντήσεις της μηχανής */
{ const b = boot({}), A = b.A;
  A.openSheet([16], false);
  const it = A.items();
  ok(it.length === 22 && /Να γράψετε τους τύπους που ζητούνται/.test(b.els.app.innerHTML), 'φύλλο XVI: 22 ασκήσεις');
  it.forEach(q => { A.SH.ans[q.id] = q.acc[0]; });
  A.SH.ans[it[3].id] = 'λάθος'; delete A.SH.ans[it[5].id];
  A.check();
  const rec = A.P.sheet[16];
  ok(rec && rec.ok === 20 && rec.total === 22 && rec.res[3] === false && rec.res[5] === false, 'διόρθωση: 20/22, λάθος και κενό = όχι σωστά');
  ok(rec && typeof rec._ts === 'number' && JSON.parse(b.store['latarx:v2']).sheet['16'].ok === 20, 'το φύλλο σώθηκε με _ts');
  ok(it.every(q => typeof q.acc[0] === 'string' && q.acc[0].length), 'κάθε άσκηση έχει απάντηση');
  /* χωρίς μακρά: mittĕre == mittere */
  const q0 = it[0]; A.SH.ans[q0.id] = q0.acc[0].normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase(); A.check(true);
  ok(A.P.sheet[16].res[0] === true, 'τα μακρά/κεφαλαία δεν μετράνε');
  A.openSheet([16], true);
  ok(A.items().length === 2, '«Μόνο τα λάθη μου» → 2');
  /* μετά από reload το null (τρύπα του JSON) δεν μετράει ως λάθος στις κατηγορίες */
  const c = boot(Object.assign({}, b.store));
  ok(c.A.P.sheet[16].ok === 20 && !c.err, 'μετά το reload: 20/22 διαβάζεται ίδιο');
  c.A.home(); ok(/<div class="bn t">20<small>\/ 22 σωστά<\/small>/.test(c.els.app.innerHTML), 'αρχική: «Φύλλο γραμματικής 20/22 σωστά»');
}

/* 4e · η παλιά πρόοδος περνάει ΜΙΑ φορά, με τον αληθινό της χρόνο, και δεν αγγίζεται */
{ const oldC = JSON.stringify({'v:mitto':{i:12, e:2.5, n:4, l:0, d:20400}, 'v:gero':{i:3, e:2.5, n:2, l:0, d:20395}, 'v:nonexistent':{i:30, d:20400}});
  const oldH = JSON.stringify({cerno:1764000000000});
  const st = {latarx_cards_v1:oldC, latarx_hard_v1:oldH};
  const b = boot(st), P0 = b.A.P;
  ok(P0.verbs.mitto && P0.verbs.mitto.okDays.join() === new Date(20388 * 864e5).toISOString().slice(0, 10) && !P0.verbs.mitto.hard, 'κλειδωμένη (i≥7) → ένα σωστό (το ξέρεις)');
  ok(!P0.verbs.gero, 'i<7 → δεν περνάει');
  ok(P0.verbs.cerno && P0.verbs.cerno.hard === true, 'δύσκολο → δύσκολο');
  ok(!P0.verbs.nonexistent, 'λήμμα που δεν υπάρχει πια → αγνοείται');
  const sv = JSON.parse(st['latarx:v2'] || '{}');
  ok(sv.verbs && sv.verbs.mitto._ts === 20388 * 864e5 && sv.verbs.cerno._ts === 1764000000000, '_ts = ο ΑΛΗΘΙΝΟΣ παλιός χρόνος, όχι το τώρα (σταθ. 31 κανόνας 3)');
  ok(st.latarx_cards_v1 === oldC && st.latarx_hard_v1 === oldH, 'τα παλιά κλειδιά δεν αγγίχτηκαν');
  ok(!!st.latarx_mig_v2, 'σημάδι μεταφοράς');
  ok(b.A.status('mitto') === 'known' && b.A.status('cerno') === 'hard', 'στην αρχική: mitto το ξέρεις, cerno στα δύσκολα');
  /* δεύτερο άνοιγμα: ΔΕΝ ξαναπερνάει (π.χ. ο cerno βγήκε από τα δύσκολα) */
  b.A.P.verbs.cerno.hard = false; b.A.rateVerb('gero', []);
  const st2 = Object.assign({}, st); st2.latarx_hard_v1 = JSON.stringify({cerno:1, volo:2});
  const c = boot(st2);
  ok(c.A.P.verbs.cerno.hard === false && !c.A.P.verbs.volo, 'δεύτερο άνοιγμα: καμία δεύτερη μεταφορά');
  /* ρήμα που ήρθε ήδη από την άλλη συσκευή δεν πατιέται */
  const st3 = {latarx_hard_v1:JSON.stringify({mitto:5}), 'latarx:v2':JSON.stringify({v:2, verbs:{mitto:{okDays:['2026-11-20','2026-11-21'], miss:[0,0,0,0], hard:false, last:9, _ts:9}}, sheet:{}})};
  const d = boot(st3);
  ok(d.A.status('mitto') === 'known', 'η μεταφορά ΔΕΝ πατάει πρόοδο του v2');
}

/* 4f · σφάλμα αποθήκης ΛΕΓΕΤΑΙ (σταθ. 17) — και οι δύο τρόποι */
{ for (const mode of ['quota', 'silent']) {
    const b = boot({}, {[mode]:true});
    b.A.rateVerb('mitto', [0]);
    ok(b.A.SAVE_ERR && /^Δεν σώθηκε/.test(b.A.SAVE_ERR) && b.els.warn.hidden === false && b.els.saveT.textContent === 'Δεν σώθηκε', mode + ': «Δεν σώθηκε» στο κουτί ΚΑΙ στη γραμμή');
  }
  const st = {'latarx:v2':'{χαλασμένο'};
  const b = boot(st);
  b.A.rateVerb('mitto', [0]);
  ok(st['latarx:v2'] === '{χαλασμένο' && /δεν διαβάζεται/.test(b.A.BLOCK), 'αδιάβαστη αποθήκη → δεν γράφει από πάνω, το λέει');
}

/* 4g · ο συγχρονισμός ξεκινάει μία φορά, με το σωστό row, και το onApplied δουλεύει */
{ const st = {};
  const b = boot(st, {sync:true});
  const cfg = b.ctx.__cfg;
  ok(cfg && cfg.appKey === 'latinika-archikoi' && cfg.syncedKeys.join() === 'latarx:v2', 'initCloudSync: latinika-archikoi / latarx:v2');
  st['latarx:v2'] = JSON.stringify({v:2, verbs:{gero:{okDays:[], miss:[0,1,0,0], hard:true, last:5, _ts:5}}, sheet:{}});
  let e2 = null; try { cfg.onApplied(); } catch (e) { e2 = e; }
  ok(!e2 && b.A.status('gero') === 'hard', 'onApplied: ό,τι ήρθε από την άλλη συσκευή φαίνεται');
}

console.log((fail ? '✗ ' : '✓ ') + pass + '/' + fail + ' — latinika-archikoi');
process.exit(fail ? 1 : 0);
