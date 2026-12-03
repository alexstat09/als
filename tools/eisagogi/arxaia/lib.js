/* tools/eisagogi/arxaia/lib.js — ΤΟ ΚΑΛΟΥΠΙ ΤΗΣ ΕΙΣΑΓΩΓΗΣ ΤΩΝ ΑΡΧΑΙΩΝ.
   Ένα κεφάλαιο = ΕΝΑ json (π.χ. sokratis-d2.json) + η πηγή του (το βιβλίο,
   καρφωμένο με sha). Ο κανόνας είναι διπλός και ΑΟΡΑΤΟΣ στη σελίδα:
     (α) ΚΑΝΕΝΑ ΚΕΝΟ — κάθε πρόταση του βιβλίου πιάνεται από μια άγκυρα
         (`a`) του ΔΙΑΒΑΣΜΑΤΟΣ· άρα ό,τι μπορεί να ρωτηθεί είναι στη σελίδα.
     (β) ΚΑΝΕΝΑ ΔΙΚΟ ΜΟΥ ΓΕΓΟΝΟΣ — κάθε άγκυρα είναι αυτολεξεί στο βιβλίο, το
         κείμενο του σημείου ΛΕΕΙ την άγκυρά του (λέξεις της μέσα του), και
         νούμερα / ονόματα / πολυτονικό μέσα στο κείμενο υπάρχουν στο βιβλίο.
   Ό,τι ΔΕΝ είναι του βιβλίου ζει σε ΔΗΛΩΜΕΝΑ πεδία: `mine` (οι χειρόγραφες
   σημειώσεις του), `mnem` (μνημονικά), `wrong` (λάθος επιλογές κουίζ).
   ⛔ Το HTML δεν γράφεται ποτέ με το χέρι: build.js το παράγει από εδώ. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REPO = path.join(__dirname, '..', '..', '..');

/* ── μικρή σήμανση κειμένου ──────────────────────────────────────────────
   *λέξη*  → όρος (GFS Didot πλάγια, χρώμα του μαθήματος)
   **λέξη** → έμφαση
   Τίποτα άλλο· κανένα HTML μέσα στο json (σταθ. 60). */
function plain(s) { return String(s || '').replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'); }

/* ── κανονικοποίηση για συγκρίσεις ─────────────────────────────────────
   Απόστροφοι σε μία, εισαγωγικά «» "" σε τίποτα, κενά σε ένα. Ο τόνος ΜΕΝΕΙ
   για την αυτολεξεί σύγκριση· φεύγει μόνο στο «λέει την άγκυρά του». */
function apo(s) { return String(s).replace(/[’ʼ᾽᾿‘]/g, "'"); }
function norm(s) { return apo(s).replace(/\s+/g, ' ').trim(); }
function bare(s) {   /* χωρίς τόνους/πνεύματα, πεζά */
  return String(s).normalize('NFD').replace(/[̀-ͯ͂̓̈́ͅ]/g, '').toLowerCase()
    .replace(/ς/g, 'σ');
}

const POLY = /[ἀ-῿]|[̓̔͂]/;   /* πολυτονικό (μετά από NFC) */
const OXIA = /[άέήίόύώΆΈΉΊΎΌΏΐΰ]/;

/* ── η πηγή ─────────────────────────────────────────────────────────── */
function readSource(file) {
  const raw = fs.readFileSync(path.join(REPO, file), 'utf8');
  const sha = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
  /* Τα μπλοκ: @@LEAD@@ … @@/LEAD@@, @@NOTEn@@ … (υποσημειώσεις), και το σώμα.
     Οι γραμμές με # είναι κεφαλίδα. Οι @@B@@ σημάνσεις φεύγουν (είναι έντονα). */
  const lines = raw.split('\n').filter(l => l.charAt(0) !== '#');
  const text = lines.join('\n').replace(/@@\/?(LEAD|NOTE\d+)@@/g, '\n').replace(/@@\/?B@@/g, '');
  const flat = norm(text);
  return { raw, sha, text, flat, sentences: sentences(text) };
}

/* ── προτάσεις ──────────────────────────────────────────────────────────
   Όριο = . ; ? ! (και » αμέσως μετά) + κενό + κεφαλαίο / « / ( .
   ⚠️ ΟΧΙ μετά από συντομογραφία: «σελ.», «κ.εξ.», ένα γράμμα («a»), ψηφίο
   ακολουθούμενο από τελεία μέσα σε παραπομπή. Ένα «τι λέει άραγε ο θεός;»
   ΜΕΣΑ σε απόσπασμα δεν σπάει αν ακολουθεί πεζό — αυτό είναι ελληνικό
   ερωτηματικό με συνέχεια, όχι νέα πρόταση. */
const ABBR = /(?:σελ|κ\.εξ|π\.Χ|μ\.Χ|βλ)\.$/;
function sentences(text) {
  const out = [];
  text.split('\n').map(l => norm(l)).filter(Boolean).forEach(line => {
    let start = 0;
    const re = /[.;?!]["»”]?\)?(?=\s+["«(]?[\p{Lu}0-9])/gu;
    let m;
    while ((m = re.exec(line))) {
      const end = m.index + m[0].length;
      const piece = line.slice(start, end);
      if (ABBR.test(piece) || /\s[a-zα-ω]\.$/.test(piece)) continue;
      out.push(piece.trim());
      start = end;
    }
    const tail = line.slice(start).trim();
    if (tail) out.push(tail);
  });
  /* Κομμάτια μικρότερα από 4 λέξεις κολλάνε στο επόμενο (π.χ. ο αριθμός
     υποσημείωσης «2» στην αρχή της). */
  const merged = [];
  out.forEach(s => {
    if (merged.length && s.split(' ').length < 3) merged[merged.length - 1] += ' ' + s;
    else merged.push(s);
  });
  return merged;
}

/* ── τα δεδομένα ────────────────────────────────────────────────────── */
function load(name) {
  const f = path.join(__dirname, name.endsWith('.json') ? name : name + '.json');
  return JSON.parse(fs.readFileSync(f, 'utf8'));
}

/* ⭐ Τα αποσπάσματα ΔΕΝ πληκτρολογούνται: το json λέει από πού ως πού
   (`from`/`to`) και το κείμενο κόβεται ΑΥΤΟΥΣΙΟ από την πηγή. Ένα
   αντιγραμμένο απόσπασμα είναι ένα απόσπασμα με τυπογραφικό λάθος. */
function resolve(d, src) {
  const errs = [];
  d.stations.forEach(st => {
    const q = st.quote; if (!q) return;
    const i = src.flat.indexOf(norm(q.from));
    const j = i < 0 ? -1 : src.flat.indexOf(norm(q.to), i);
    if (i < 0 || j < 0) { errs.push('σταθμός ' + st.n + '.quote: δεν βρέθηκε στο βιβλίο το «' + (i < 0 ? q.from : q.to) + '»'); q.t = ''; return; }
    q.t = src.flat.slice(i, j + norm(q.to).length);
  });
  return errs;
}

/* Όλα τα «κομμάτια κειμένου» ενός κεφαλαίου, με το πού ζουν και αν
   δεσμεύονται από το βιβλίο. `reading` = μετράει για την κάλυψη (α).
   `gloss` = απόδοση/μετάφραση: δεν χρειάζεται να «λέει» τις λέξεις της
   άγκυρας, αλλά νούμερα/ονόματα/αρχαία της ελέγχονται κανονικά. */
function items(d) {
  const out = [];
  const add = (where, text, a, opt) => out.push(Object.assign({ where, text: text || '', a: a || [] }, opt || {}));
  add('cover.title', d.title, [d.title], { reading: true, short: true });
  add('cover.sub', d.cover.sub.t, d.cover.sub.a, { reading: true, short: true });
  add('cover.motto', d.cover.motto.gr, d.cover.motto.a, { reading: true, verbatim: true });
  add('cover.motto.tr', d.cover.motto.tr, d.cover.motto.a, { gloss: true });
  d.stations.forEach(st => {
    const w = 'σταθμός ' + st.n;
    add(w + '.title', st.title, [], { free: true });
    add(w + '.label', st.label, st.la || [], st.la ? { reading: true, short: true } : { free: true });
    if (st.mine) add(w + '.πλαγιότιτλος', st.mine, [], { mine: true });
    (st.prose || []).forEach((p, i) => add(w + '.prose' + (i + 1), p.t, p.a, { reading: true }));
    if (st.quote) {
      add(w + '.quote', st.quote.t, [st.quote.t].concat(st.quote.a || []), { reading: true, verbatim: true });
      add(w + '.quote.cite', st.quote.cite + ' ' + (st.quote.lead || ''), st.quote.a, { short: true, gloss: true });
    }
    (st.points || []).forEach((p, i) => add(w + '.point' + (i + 1), p.t, p.a, { reading: true }));
    diagramTexts(st.diagram).forEach((x, i) => add(w + '.σχέδιο' + (i + 1), x.t, x.a, { reading: true, short: true }));
    (st.gloss || []).forEach((g, i) => {
      if (g.mine) return add(w + '.λεξ' + (i + 1), g.k + ' ' + g.d, [], { mine: true });
      add(w + '.λεξ' + (i + 1) + '.όρος', g.k, g.plain ? g.a : [g.k], { term: !g.plain, short: true, gloss: !!g.plain });
      add(w + '.λεξ' + (i + 1), g.d, g.a, { reading: true, gloss: true });
    });
    if (st.mnem) add(w + '.μνημονικό', st.mnem.k + ' ' + st.mnem.t, st.mnem.a, { mnem: true });
    /* ⭐ v2 (page2.tpl): το σχέδιο, οι παγίδες Σ/Λ και η αντιστοίχιση είναι ΥΛΗ → άγκυρες όπως όλα.
       Γέφυρα / ερώτηση του δρόμου / why = δικό μου συνδετικό, χωρίς άγκυρα (ελέγχονται στο validateV2). */
    if (st.fig) diagramTexts(st.fig).forEach((x, i) => add(w + '.v2σχέδιο' + (i + 1), x.t, x.a, { reading: true, short: true }));
    (st.sl || []).forEach((t, i) => {
      add(w + '.παγίδα' + (i + 1) + '.ψευδής', t.f, t.a, { claim: true });
      add(w + '.παγίδα' + (i + 1) + '.σωστή', t.t, t.a, { reading: true });
    });
    if (st.match) st.match.rows.forEach((r, i) => add(w + '.αντιστοίχιση' + (i + 1), r.k + ' ' + r.d, r.a, { reading: true, short: true }));
    /* ⭐ 03/12/26 «Κατάλαβέ το» (al): ΔΙΚΑ ΜΟΥ απλά λόγια → καμία άγκυρα, δεν μετράει στην κάλυψη·
       αλλά αριθμοί / ονόματα / αρχαία / HTML / παγίδες ελέγχονται όπως παντού (expl). */
    if (st.al) {
      add(w + '.κατάλαβέ.μία', st.al.one, [], { expl: true });
      (st.al.why || []).forEach((x, i) => add(w + '.κατάλαβέ.γιατί' + (i + 1), x, [], { expl: true }));
      if (st.al.like) add(w + '.κατάλαβέ.σαν', st.al.like, [], { expl: true });
      (st.al.terms || []).forEach((x, i) => add(w + '.κατάλαβέ.όρος' + (i + 1), x[0] + ' ' + x[1], [], { expl: true }));
    }
  });
  if (d.alOne) add('κατάλαβέ.όλη', d.alOne, [], { expl: true });
  (d.acts || []).forEach((a, i) => { if (a.head) add('ενότητα ' + (i + 1), a.head.t, a.head.a, { reading: true, short: true }); });
  if (d.outline) diagramTexts(d.outline).forEach((x, i) => add('σχεδιάγραμμα ' + (i + 1), x.t, x.a, { reading: true, short: true }));
  (d.outlineKey || []).forEach((x, i) => add('σχεδιάγραμμα.χρώμα ' + (i + 1), x.t, x.a, { reading: true, short: true }));
  /* Η ΕΡΩΤΗΣΗ μπορεί νόμιμα να γράφει την παγίδα («Ήταν ο πρώτος…;») — ο
     φρουρός των παγίδων κοιτάει την ΑΠΑΝΤΗΣΗ. Το «λέει την άγκυρά του»
     μετράει ερώτηση + απάντηση μαζί, γιατί μαζί διαβάζονται. */
  (d.check.recall || []).forEach(c => {
    add('ανάκληση ' + c.id + '.ερώτηση', c.q, c.a, { question: true, claim: true });
    add('ανάκληση ' + c.id, c.q + '. ' + c.r, c.a, { question: true });
    add('ανάκληση ' + c.id + '.απάντηση', c.r, c.a, { claim: true });
  });
  (d.check.tf || []).forEach(c => {
    add('Σ/Λ ' + c.id + '.πρόταση', c.t, c.a, { claim: true, trap: c.ok !== false });
    add('Σ/Λ ' + c.id, (c.ok ? c.t + ' ' : '') + c.why, c.a);
  });
  (d.check.mc || []).forEach(c => {
    add('πολλαπλή ' + c.id + '.ερώτηση', c.q, c.a, { question: true, claim: true });
    add('πολλαπλή ' + c.id, c.q + '. ' + c.o[c.ok] + '. ' + (c.why || ''), c.a, { question: true });
    add('πολλαπλή ' + c.id + '.απάντηση', c.o[c.ok] + '. ' + (c.why || ''), c.a, { claim: true });
  });
  (d.check.numbers || []).forEach((c, i) => add('νούμερο ' + (i + 1), c.v + ' ' + c.l, c.a, { gloss: true }));
  (d.check.pitfalls || []).forEach((c, i) => add('παγίδα ' + (i + 1), c.t, c.a, { claim: !!c.claim }));
  if (d.check.idea) add('μεγάλη ιδέα', d.check.idea.t, d.check.idea.a, { mnem: true });
  return out;
}

/* Κάθε σχέδιο, όποιος κι αν είναι ο τύπος του: ΚΑΘΕ αντικείμενο {t, a}
   μέσα του είναι κείμενο που φαίνεται, άρα ελέγχεται. Ένας νέος τύπος
   σχεδίου δεν χρειάζεται να «δηλωθεί» εδώ για να φυλαχτεί. */
function diagramTexts(dg) {
  const out = [];
  (function walk(o) {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) return o.forEach(walk);
    if (typeof o.t === 'string') out.push({ t: o.t + (o.w ? ' ' + o.w : ''), a: o.a || [] });
    else if (typeof o.l === 'string' && typeof o.r === 'string') out.push({ t: o.l + ' ' + o.r, a: o.a || [] });
    Object.keys(o).forEach(k => { if (k !== 'a' && k !== 't') walk(o[k]); });
  })(dg);
  return out;
}

/* οι τύποι σχεδίου που ξέρει το καλούπι: τα κλειδιά του `var DG = {` στο page.tpl */
function dgTypes() {
  const t = fs.readFileSync(path.join(__dirname, 'page.tpl'), 'utf8');
  const a = t.indexOf('var DG = {'), b = t.indexOf('\n};', a);
  return (t.slice(a, b).match(/^  ([a-z]+): function/gm) || []).map(x => x.trim().split(':')[0]);
}

/* ── ο έλεγχος ──────────────────────────────────────────────────────── */
const STOP = new Set('και του της την τον των τους τις στο στη στην στον στα στις στους ενώ αλλά όμως ότι πως που από για με σε ως ένα μια μία είναι ήταν δεν θα να τα το τη οι ο η ένας αυτό αυτή αυτός αυτοί όπως ούτε είτε ακόμα μόνο κάθε δηλαδή'.split(' ').map(bare));
function words(s) { return bare(plain(s)).split(/[^\p{Ll}0-9]+/u).filter(w => w.length >= 4 && !STOP.has(w)); }
function stem(w) { return w.slice(0, Math.max(4, Math.min(6, w.length - 2))); }
/* ⭐ «Η ίδια λέξη» στα ελληνικά = κοινό πρόθεμα, όχι ίδια κατάληξη:
   νομίζω/νομίζει, Δελφών/Δελφούς, αδικίας/αδικία. Απαιτείται πρόθεμα
   max(3, min(5, μήκος−2)) — αρκετό για να μη συμπίπτουν άσχετες λέξεις. */
function prefix(a, b) { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; }
function said(word, pool, need) {
  need = need || Math.max(3, Math.min(5, word.length - 2));
  return pool.some(t => prefix(word, t) >= need);
}

/* ⭐ als-v680 · Εκεί που η ΗΛΕΚΤΡΟΝΙΚΗ έκδοση έχει άδικο και το ΤΥΠΩΜΕΝΟ δίκιο (Πρωταγόρας: «ὤν ὁ βίος» με οξεία
   αντί για βαρεία), η πηγή μένει ΩΜΗ (sha) και το json δηλώνει `fixes: [{from, to, why}]`. Εφαρμόζονται ΕΔΩ, πάνω
   στο κείμενο, ΠΡΙΝ από άγκυρες/quote/πολυτονικά. Μόνο δηλωμένα: κάθε άλλη λέξη μένει όπως στο βιβλίο. */
function fixSource(d, src) {
  const errs = [], fx = d.fixes || [];
  if (!fx.length) return { src, errs };
  let text = src.text;
  fx.forEach((f, i) => {
    const w = 'fixes[' + i + ']';
    if (!f.from || !f.to || f.from === f.to || !(f.why || '').trim()) { errs.push(w + ': θέλει from, to (διαφορετικά) και why'); return; }
    if (text.indexOf(f.from) < 0) { errs.push(w + ': δεν βρίσκω στην πηγή το «' + f.from + '» — fix μόνο σε ό,τι γράφει το βιβλίο'); return; }
    text = text.split(f.from).join(f.to);
  });
  return { src: Object.assign({}, src, { text, flat: norm(text), sentences: sentences(text) }), errs };
}

function validate(d, src) {
  const fx = fixSource(d, src);
  src = fx.src;
  const errs = fx.errs.concat(resolve(d, src));
  const E = (w, m) => errs.push(w + ': ' + m);
  (d.fixes || []).forEach((f, i) => {
    /* το fix ΦΑΙΝΕΤΑΙ (μια άγκυρα ΕΚΤΟΣ από το ίδιο το απόσπασμα το κουβαλά — σβήσιμό του = άγκυρα όχι αυτολεξεί) και το colophon ΤΟ ΔΗΛΩΝΕΙ */
    const used = items(d).some(it => !/\.quote$/.test(it.where) && it.a.some(a => norm(a).indexOf(norm(f.to)) >= 0));
    if (f.to && !used) E('fixes[' + i + ']', 'καμία άγκυρα δεν περιέχει το διορθωμένο «' + f.to + '» — ένα fix που δεν φαίνεται δεν χρειάζεται');
    if (f.from && !(d.colophon || []).some(c => c.indexOf(f.from) >= 0)) E('fixes[' + i + ']', 'το colophon δεν δηλώνει την απόκλιση «' + f.from + '» → «' + f.to + '»');
  });
  if (src.sha !== d.source.sha) E('πηγή', 'το sha της πηγής άλλαξε (' + src.sha + ') — το βιβλίο δεν διορθώνεται με το χέρι');
  if (OXIA.test(JSON.stringify(d))) E('json', 'OXIA μέσα στα δεδομένα (U+1F71 κ.λπ.) — NFC');
  if (!/^[a-z0-9-]+$/.test(d.key || '')) E('key', 'λείπει/άκυρο το κλειδί προόδου');
  /* als-v677: ο τίτλος του χάρτη ήταν καρφωμένος του Δ2 («Από τον χρησμό…») και το Δ3 τον φόρεσε. Μόνο το Δ2 κρατάει την προεπιλογή. */
  if (d.key !== 'eisarx-d2-v1' && !(d.mapTitle || '').trim()) E('mapTitle', 'λείπει ο τίτλος του χάρτη — δικός σου, του κεφαλαίου (όχι «Από τον χρησμό ως το συμπέρασμα»)');
  (d.stations || []).forEach(st => { const g = st.diagram || {};
    if (d.key !== 'eisarx-d2-v1' && g.type === 'dialogue' && !(g.lanes && g.lanes.length === 2)) E('σταθμός ' + st.n, 'dialogue χωρίς lanes [αριστερά, δεξιά] — η προεπιλογή «Ο συνομιλητής / Ο Σωκράτης» είναι του Δ2');
    if (d.key !== 'eisarx-d2-v1' && g.type === 'repeat' && !(g.topCap && g.resCap)) E('σταθμός ' + st.n, 'repeat χωρίς topCap/resCap — η προεπιλογή «Το ερώτημα / Το εύρημα» είναι του χρησμού του Δ2');
    if (d.key !== 'eisarx-d2-v1' && g.type === 'descent' && !(g.topCap && g.bottomCap)) E('σταθμός ' + st.n, 'descent χωρίς topCap/bottomCap — η προεπιλογή «Πριν / Με τον Σωκράτη» είναι του Δ2'); });
  /* ο σκελετός του scaffold.js: κάθε «⟪…⟫» είναι κενό που δεν γέμισε */
  (JSON.stringify(d).match(/⟪[^⟫]*⟫/g) || []).slice(0, 8).forEach(x => E('ασυμπλήρωτο', x + ' — γέμισέ το (reference/schema.md)'));

  const S = src.flat, SB = bare(S);
  const srcNums = new Set((S.match(/\d+/g) || []));
  const srcStems = new Set(words(S).map(stem));
  const srcCaps = (S.match(/\p{Lu}\p{L}+/gu) || []).map(w => bare(w));
  const COUNTED = d.counted || {};
  const ids = new Set();

  const all = items(d);
  all.forEach(it => {
    const w = it.where;
    if (it.mine || it.free) return;
    const txt = plain(it.text);
    if (/[<>]/.test(it.text)) E(w, 'HTML μέσα στο κείμενο — μόνο *όρος* και **έμφαση**');
    /* ⭐ Το πολυτονικό ΕΞΩ από *όρο* τυλίγεται από τη σελίδα σε GFS Didot
       λέξη-λέξη (το Commissioner δεν έχει πολυτονικό)· ο φρουρός ζει στο test. */
    /* (β1) οι άγκυρες είναι αυτολεξεί στο βιβλίο */
    if (!it.mnem && !it.term && !it.expl && !it.a.length && !/^cover\.title/.test(w)) E(w, 'καμία άγκυρα — κάθε κομμάτι δένεται σε φράση του βιβλίου');
    it.a.forEach(a => {
      if (S.indexOf(norm(a)) < 0) E(w, 'η άγκυρα ΔΕΝ είναι αυτολεξεί στο βιβλίο: «' + a + '»');
      else if (!it.term && norm(a).length < 10 && !it.short) E(w, 'πολύ κοντή άγκυρα «' + a + '» — δεν δένει τίποτα');
    });
    if (it.mnem) return;
    /* (β2) το κείμενο ΛΕΕΙ την άγκυρά του: λέξεις της άγκυρας μέσα του */
    if (!it.term && !it.verbatim && !it.claim && !it.gloss) {
      const mine = words(txt);
      it.a.forEach(a => {
        const aw = words(a);
        if (!aw.length) return;
        const hit = aw.filter(x => said(x, mine)).length;
        const need = it.short ? 1 : Math.max(1, Math.ceil(aw.length * 0.5));
        if (hit < need) E(w, 'το κείμενο δεν λέει την άγκυρά του «' + a.slice(0, 50) + '» (' + hit + '/' + aw.length + ' λέξεις)');
      });
    }
    /* (β3) νούμερα του κειμένου υπάρχουν στο βιβλίο, ή είναι δηλωμένο μέτρημα */
    (txt.match(/\d+/g) || []).forEach(n => {
      if (!srcNums.has(n) && COUNTED[n] === undefined) E(w, 'το νούμερο «' + n + '» δεν υπάρχει στο βιβλίο ούτε ως δηλωμένο μέτρημα');
    });
    /* (β4) πολυτονικό: κάθε τέτοια λέξη υπάρχει στο βιβλίο */
    (txt.match(/[^\s.,;·«»"'()[\]…:!?-]+/g) || []).filter(t => POLY.test(t)).forEach(t => {
      if (S.indexOf(t) < 0) E(w, 'η αρχαία λέξη «' + t + '» δεν υπάρχει στο βιβλίο');
    });
    /* (β5) κύρια ονόματα (κεφαλαίο ΜΕΣΑ σε πρόταση): το θέμα τους στο βιβλίο */
    const toks = txt.split(/\s+/);
    toks.forEach((t, i) => {
      const prev = toks[i - 1] || '';
      if (!i || /[.;!?:»]$/.test(prev) || /^[«"(]/.test(t)) return;
      const m = t.replace(/[^\p{L}]/gu, '');
      if (!/^\p{Lu}/u.test(m) || m.length < 3 || m === m.toUpperCase()) return;
      const bm = bare(m);
      if (!said(bm, srcCaps, Math.min(4, bm.length - 1)) && !(d.names || []).includes(m)) E(w, 'το όνομα «' + m + '» δεν εμφανίζεται στο βιβλίο');
    });
  });

  /* (γ) οι παγίδες: ισχυρισμοί που το βιβλίο λέει ΑΝΤΙΘΕΤΑ δεν γράφονται
     πουθενά — εκτός από Σ/Λ που είναι δηλωμένα ΛΑΘΟΣ και τις λάθος επιλογές. */
  const reading = all.filter(it => (!it.claim || it.trap) && !it.mine && !it.question);
  (d.traps || []).forEach(t => {
    reading.forEach(it => { if (bare(plain(it.text)).indexOf(bare(t.claim)) >= 0) E(it.where, '⛔ ΠΑΓΙΔΑ: «' + t.claim + '» — ' + t.why); });
  });

  /* (α) ΚΑΝΕΝΑ ΚΕΝΟ: κάθε πρόταση του βιβλίου πιάνεται από το ΔΙΑΒΑΣΜΑ */
  gapsOf(all, src).forEach(g => E('ΚΕΝΟ', 'η πρόταση του βιβλίου δεν καλύπτεται από κανένα σημείο του Διαβάσματος:\n      ' + g));

  /* ids του ελέγχου: μοναδικά, και δείχνουν σε σταθμό που υπάρχει */
  const st = new Set(d.stations.map(s => s.n));
  ['recall', 'tf', 'mc'].forEach(k => (d.check[k] || []).forEach(c => {
    if (ids.has(c.id)) E(k + ' ' + c.id, 'διπλό id');
    ids.add(c.id);
    if (!st.has(c.s)) E(k + ' ' + c.id, 'δείχνει σε σταθμό που δεν υπάρχει: ' + c.s);
  }));
  (d.check.mc || []).forEach(c => {
    if (!Array.isArray(c.o) || c.o.length !== 4 || new Set(c.o).size !== 4) E('πολλαπλή ' + c.id, 'θέλει 4 διαφορετικές επιλογές');
    if (!(c.ok >= 0 && c.ok < 4)) E('πολλαπλή ' + c.id, 'η σωστή εκτός εύρους');
    /* σταθ. 27: καμία επιλογή δεν είναι γραμμένη μέσα στην ερώτηση */
    c.o.forEach((o, i) => { if (i !== c.ok && bare(c.q).indexOf(bare(o)) >= 0) E('πολλαπλή ' + c.id, 'λάθος επιλογή γραμμένη μέσα στην ερώτηση'); });
  });
  const spread = new Set((d.check.mc || []).map(c => c.ok));
  if ((d.check.mc || []).length >= 8 && spread.size < 4) E('πολλαπλή', 'η σωστή δεν κάθεται σε όλες τις θέσεις');
  (d.check.tf || []).forEach(c => { if (typeof c.ok !== 'boolean') E('Σ/Λ ' + c.id, 'ok πρέπει να είναι true/false'); });
  d.stations.forEach(s => { if (!s.diagram || !s.diagram.type) E('σταθμός ' + s.n, 'κάθε σταθμός έχει το δικό του σχέδιο'); });
  /* ο τύπος σχεδίου ΥΠΑΡΧΕΙ στο DG του καλουπιού — αλλιώς η σελίδα γράφει «Λείπει ο σχεδιαστής» */
  const dg = dgTypes();
  d.stations.forEach(s => { if (s.diagram && s.diagram.type && dg.indexOf(s.diagram.type) < 0 && !/⟪/.test(s.diagram.type)) E('σταθμός ' + s.n, 'ο τύπος σχεδίου «' + s.diagram.type + '» δεν υπάρχει στο DG του page.tpl (' + dg.join(' · ') + ') — νέος τύπος = DG + CSS + test στο ίδιο commit'); });
  /* ίδια φράση (3 λέξεις) σε ΤΡΙΑ ή περισσότερα σημεία του ίδιου σταθμού = επανάληψη, όχι διάβασμα (als-v674) */
  d.stations.forEach(s => {
    const seen = {};
    (s.points || []).forEach((p, i) => {
      const w = bare(plain(p.t)).split(/[^\p{Ll}0-9]+/u).filter(x => x.length >= 3), g = new Set();
      for (let k = 0; k + 2 < w.length; k++) g.add(w.slice(k, k + 3).join(' '));
      g.forEach(x => { (seen[x] = seen[x] || new Set()).add(i); });
    });
    Object.keys(seen).filter(x => seen[x].size >= 3).slice(0, 2).forEach(x => E('σταθμός ' + s.n, 'η φράση «' + x + '» επαναλαμβάνεται σε ' + seen[x].size + ' σημεία — πες την μία φορά'));
  });
  validateV2(d, E, all, src);
  return errs;
}

/* (α) η κάλυψη ως συνάρτηση: την τρέχει και η v2 χωρίς τα παλιά σχέδια */
function gapsOf(list, src) {
  const anchors = list.filter(it => it.reading).reduce((acc, it) => acc.concat(it.a.map(norm)), []);
  const gaps = [];
  /* ⭐ Όχι «μία άγκυρα ανά πρόταση» — μια μακριά πρόταση με ΜΙΑ άγκυρα θα
     άφηνε τα μισά της απ' έξω. Οι άγκυρες ΜΕΣΑ στην πρόταση πρέπει μαζί να
     πιάνουν το COVER των λέξεών της (λέξεις ≥4 γραμμάτων, χωρίς τόνους). */
  const COVER = 0.75;
  src.sentences.forEach((s, i) => {
    const ns = norm(s);
    /* μια άγκυρα μέσα στην πρόταση, Ή η πρόταση ολόκληρη μέσα σε άγκυρα
       (το αυτούσιο απόσπασμα της Ἀπολογίας πιάνει όλες τις προτάσεις του) */
    const nq = x => x.replace(/[«»"]/g, '').replace(/\s+/g, ' ').trim();
    const inside = anchors.filter(a => ns.indexOf(a) >= 0 || nq(a).indexOf(nq(ns)) >= 0);
    const sw = words(ns).map(stem);
    const got = new Set(words(inside.join(' ')).map(stem));
    const hit = sw.filter(x => got.has(x)).length;
    if (!inside.length || (sw.length && hit / sw.length < COVER)) {
      const miss = words(ns).filter(x => !got.has(stem(x)));
      gaps.push('[' + i + '] ' + Math.round(100 * hit / (sw.length || 1)) + '% · ' + s.slice(0, 90) + '…\n        λείπουν: ' + miss.join(' '));
    }
  });
  return gaps;
}

/* v2: ό,τι το page2.tpl χρειάζεται για να μη ζωγραφίσει ψέματα ή τρύπες */
function validateV2(d, E, all, src) {
  if (!d.acts) return;
  /* ⭐ Η v2 ΔΕΝ ζωγραφίζει τα παλιά `diagram` → κάθε πρόταση του βιβλίου πρέπει να καλύπτεται ΧΩΡΙΣ αυτά */
  gapsOf(all.filter(it => !/\.σχέδιο\d+$/.test(it.where)), src).forEach(g => E('ΚΕΝΟ v2', 'χωρίς τα παλιά σχέδια, η πρόταση δεν φαίνεται στη νέα σελίδα:\n      ' + g));
  const seen = [];
  d.acts.forEach((a, i) => {
    if (!(a.q || '').trim() || a.q.length > 40) E('acts[' + i + ']', 'η ερώτηση του δρόμου θέλει 1–40 χαρακτήρες');
    (a.st || []).forEach(n => seen.push(n));
  });
  const nums = d.stations.map(s => s.n);
  if (seen.join() !== nums.join()) E('acts', 'ο δρόμος πρέπει να περνάει από ΟΛΕΣ τις στάσεις με τη σειρά (' + seen.join(',') + ')');
  if (d.acts.length < 2 || d.acts.length > 4) E('acts', 'ο δρόμος θέλει 2–4 ενότητες');
  /* σχεδιάγραμμα-χάρτης: ή ΟΛΕΣ οι ενότητες με blocks ή καμία· κάθε κομμάτι/κάρτα δείχνει σε στάση που υπάρχει */
  const OL = d.outline || [], key = new Set((d.outlineKey || []).map(x => x.id));
  if (OL.some(a => a.blocks) && !OL.every(a => a.blocks)) E('outline', 'ή όλες οι ενότητες με blocks ή καμία');
  OL.forEach((a, i) => {
    if (a.next && a.next.length > 40) E('outline[' + i + ']', 'το βέλος προς την επόμενη ενότητα θέλει ≤40 χαρακτήρες');
    (a.blocks || []).forEach((b, j) => {
      const w = 'outline[' + i + '].blocks[' + j + ']';
      if (nums.indexOf(b.s) < 0) E(w, 'δείχνει σε στάση που δεν υπάρχει: ' + b.s);
      if (!b.h || !b.h.t) E(w, 'θέλει επικεφαλίδα h');
      if (['vs', 'row', 'chain'].indexOf(b.shape) < 0) E(w, 'σχήμα vs / row / chain');
      if (!(b.cards || []).length) E(w, 'κομμάτι χωρίς κάρτες');
      (b.cards || []).forEach((c, k) => {
        if (c.s != null && nums.indexOf(c.s) < 0) E(w + '.cards[' + k + ']', 'δείχνει σε στάση που δεν υπάρχει: ' + c.s);
        if (c.c && !key.has(c.c)) E(w + '.cards[' + k + ']', 'χρώμα «' + c.c + '» που δεν είναι στο outlineKey');
      });
    });
  });
  d.stations.forEach(st => {
    const w = 'στάση ' + st.n, f = st.fig, al = st.al;
    if (al) {
      if (!(al.one || '').trim() || al.one.length > 260) E(w + '.al', 'το one θέλει 1–260 χαρακτήρες');
      if (!Array.isArray(al.why) || al.why.length < 2 || al.why.length > 5) E(w + '.al', 'το why θέλει 2–5 κρίκους');
      (al.why || []).forEach((x, i) => { if (x.length > 330) E(w + '.al.why' + i, 'κρίκος ≤330 χαρακτήρες'); });
      if (al.like != null && (al.like.length < 30 || al.like.length > 330)) E(w + '.al', 'το like θέλει 30–330 χαρακτήρες');
      (al.terms || []).forEach((x, i) => { if (!Array.isArray(x) || x.length !== 2 || !x[0] || !x[1]) E(w + '.al.terms' + i, 'όρος = [όρος, τι σημαίνει]'); });
    }
    if (st.bridge && st.bridge.length > 90) E(w, 'η γέφυρα είναι μία σύντομη γραμμή (≤90)');
    (st.sl || []).forEach((t, i) => { if (!t.f || !t.t) E(w + '.sl' + i, 'θέλει f (ψευδής) και t (σωστή)');
      if (t.tf && !(d.check.tf || []).some(x => x.id === t.tf && x.ok === false)) E(w + '.sl' + i, 'το tf «' + t.tf + '» δεν είναι ψευδές Σ/Λ του Ελέγχου'); });
    if (!f) return;
    if (f.type !== 'none' && (f.why || '').length < 30) E(w, 'σχέδιο χωρίς why: πες σε μία πρόταση τι βλέπει που δεν βλέπει στο κείμενο');
    if (f.type === 'scene') {
      const ids = new Set((st.prose || []).map((_, i) => 'p' + (i + 1)).concat((st.points || []).map((_, i) => 'k' + (i + 1))));
      (f.steps || []).forEach((p, i) => {
        if (p.n !== i + 1) E(w, 'τα νούμερα της σκηνής πάνε 1, 2, 3… (βρήκα ' + p.n + ')');
        if (!ids.has(p.at)) E(w, 'το νούμερο ' + p.n + ' δείχνει σε παράγραφο που δεν υπάρχει: ' + p.at);
      });
    }
  });
}

module.exports = { REPO, load, readSource, fixSource, sentences, resolve, validate, items, plain, norm, bare, words, dgTypes };
