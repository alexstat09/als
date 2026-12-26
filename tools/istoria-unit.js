/* τρέξε με: node tools/istoria-unit.js <id>   (χωρίς shebang: ο έλεγχος
   σύνταξης του smoke-test.sh δεν το δέχεται) */
/* ══════════════════════════════════════════════════════════════════════
   tools/istoria-unit.js — Ο ΜΕΤΑΦΡΑΣΤΗΣ ΕΝΟΤΗΤΑΣ

     node tools/istoria-unit.js k1-b8            → στην οθόνη
     node tools/istoria-unit.js k1-b8 --out x.js → σε αρχείο

   ⭐ ΓΙΑΤΙ ΥΠΑΡΧΕΙ. Κάθε ενότητα του βοηθήματος χρειάζεται: κείμενο
   βιβλίου, τυπογραφικά, λεξιλόγιο, όρους, χρονολογίες, σκελετό. ΟΛΑ
   ΑΥΤΑ ΥΠΑΡΧΟΥΝ ΗΔΗ — το κείμενο στο ebooks.edu.gr, τα υπόλοιπα στο
   `istoria-data.js` (19 υπο-ενότητες, ελεγμένες λέξη-προς-λέξη).
   Αυτό το script τα ΑΝΤΙΓΡΑΦΕΙ. Δεν σκέφτεται, δεν επινοεί, δεν καλεί
   μοντέλο — άρα το κόστος του είναι ΜΗΔΕΝ και τρέχει όσες φορές θέλεις.

   ⛔ ΤΙ ΔΕΝ ΚΑΝΕΙ, ΚΑΙ ΤΟ ΛΕΕΙ: σχεδιάγραμμα · fun facts · πηγές.
      Αυτά θέλουν άνθρωπο/μοντέλο και αναφέρονται ρητά στο τέλος.

   ⚠️ ΔΥΟ ΑΝΕΞΑΡΤΗΤΟΙ ΕΞΑΓΩΓΕΙΣ, ΠΑΝΤΑ. Το κεφάλαιο Γ χώνει δύο
      παραγράφους βιβλίου σε ΕΝΑ <p>· ένας εξαγωγέας που δούλεψε αλλού
      δεν είναι επαλήθευση. Αν διαφωνήσουν, ΣΤΑΜΑΤΑΕΙ.
   ══════════════════════════════════════════════════════════════════════ */
'use strict';
const fs = require('fs');
const path = require('path');
const ALS = path.resolve(__dirname, '..');
const BOOK = 'http://ebooks.edu.gr/ebooks/v/html/8547/2758/Themata-Neoellinikis-Istorias_G-Lykeiou_html-apli/';
/* ⛔ Η ΚΡΥΦΗ ΜΝΗΜΗ ΖΕΙ ΕΞΩ ΑΠΟ ΤΟ REPO, ΚΑΙ ΕΙΝΑΙ ΚΑΝΟΝΑΣ.
   Μέσα στο δέντρο, το `smoke-test.sh` σάρωσε τις σελίδες του ebook και
   βρήκε 49 «σπασμένους συνδέσμους» προς τα δικά ΤΟΥΣ assets — σωστά, γιατί
   ό,τι κάθεται στη ρίζα ΕΙΝΑΙ ΣΕΛΙΔΑ ΤΟΥ SITE. Ένα build artifact δεν
   ανεβαίνει και δεν ελέγχεται σαν σελίδα. */
const CACHE = path.join(require('os').homedir(), '.cache', 'metron-istoria-book');

const die = m => { console.error('\n⛔ ' + m + '\n'); process.exit(1); };
const ent = s => s.replace(/&nbsp;/g, ' ').replace(/&laquo;/g, '«').replace(/&raquo;/g, '»')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(+d)).replace(/&[a-z]+;/g, ' ');
/* ⚠️ ΥΠΟΛΕΙΜΜΑ ΤΥΠΩΜΕΝΗΣ ΣΕΛΙΔΑΣ, ΟΧΙ ΚΕΙΜΕΝΟ ΤΟΥ ΒΙΒΛΙΟΥ.
   Στο τυπωμένο βιβλίο η λέξη έσπασε σε αλλαγή γραμμής («Αμβρακικού-
   Παγασητικού») και το HTML κράτησε την παύλα ΜΕ το κενό. Η σωστή
   ανάγνωση είναι η ενωμένη — γι' αυτό την είχε ενώσει και ο ελεγμένος
   κορμός. ⛔ ΔΕΝ είναι σιωπηλή διόρθωση: μετριέται και αναφέρεται. */
let ARTIFACTS = 0, PARENS = 0;
/* ⛔⛔ ΔΥΟ ΔΙΑΦΟΡΕΤΙΚΑ ΠΡΑΓΜΑΤΑ ΕΧΟΥΝ ΤΟ ΙΔΙΟ ΑΚΡΙΒΩΣ ΣΧΗΜΑ «λέξη- λέξη»:
   (α) η σπασμένη λέξη της τυπωμένης σελίδας («πληροφο- ρίαι») — ΕΝΩΝΕΤΑΙ·
   (β) η ΚΛΕΙΣΤΙΚΗ ΠΑΡΕΝΘΕΤΙΚΗ ΠΑΥΛΑ («…της -ο εκσυγχρονισμός του κράτους-
       αποτέλεσαν…») — ΔΕΝ ενώνεται ΠΟΤΕ: το «κράτους-αποτέλεσαν» δεν είναι λέξη.
   Η παλιά γραφή τα έκανε και τα δύο. Σαρώθηκαν και οι 24 σελίδες του βιβλίου:
   η αλλαγή γραμμής ΔΕΝ αφήνει ίχνος (όλα είναι σκέτο κενό, μηδέν \n), άρα το
   μόνο σήμα που ξεχωρίζει το (β) είναι η ΑΝΟΙΧΤΙΚΗ παύλα « -γράμμα» πριν από
   αυτό, μέσα στην ίδια παράγραφο. Γι' αυτό εδώ σαρώνουμε με κατάσταση αντί για
   σκέτο regex — και οι δύο μετρητές αναφέρονται, καμία σιωπηλή αλλαγή. */
const GRK = /[Α-Ωα-ωΆ-Ώά-ώϊϋΐΰ]/;
function deArtifact(s) {
  let out = '', open = false, i = 0;
  while (i < s.length) {
    if (s[i] === '-') {
      const prev = s[i - 1] || '', next = s[i + 1] || '';
      if (/\s/.test(prev) && GRK.test(next)) { open = true; out += '-'; i++; continue; }
      if (GRK.test(prev) && /\s/.test(next)) {
        let j = i + 1;
        while (j < s.length && /\s/.test(s[j])) j++;
        if (j < s.length && GRK.test(s[j])) {
          if (open) { open = false; PARENS++; out += '- '; i = j; continue; }
          ARTIFACTS++; out += '-'; i = j; continue;
        }
      }
    }
    out += s[i]; i++;
  }
  return out;
}
const clean = s => deArtifact(ent(String(s).replace(/<[^>]+>/g, '')).replace(/ /g, ' ').replace(/\s+/g, ' ').trim());

/* ── ο χάρτης της ύλης ζει ΜΕΣΑ στη σελίδα: μία αλήθεια, όχι δύο ── */
function loadYli() {
  const p = fs.readFileSync(path.join(ALS, 'istoria-voithima.html'), 'utf8');
  const m = p.match(/const YLI = (\[[\s\S]*?\]);\n<\/script>/);
  if (!m) die('δεν βρήκα το YLI μέσα στην istoria-voithima.html');
  return JSON.parse(m[1]);
}
function findUnit(YLI, id) {
  for (const c of YLI) for (const s of c.secs) for (const u of s.units)
    if (u.id === id) return { c, s, u };
  die('άγνωστο id «' + id + '». Δες τα διαθέσιμα με: node tools/istoria-unit.js --list');
}

/* ── το βιβλίο, με cache: δεύτερη φορά = μηδέν δίκτυο ── */
async function page(src) {
  if (!fs.existsSync(CACHE)) fs.mkdirSync(CACHE, { recursive: true });
  const f = path.join(CACHE, src + '.html');
  if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8');
  const r = await fetch(BOOK + src + '.html');
  if (!r.ok) die('το ebooks.edu.gr απάντησε ' + r.status + ' για ' + src);
  const t = await r.text();
  fs.writeFileSync(f, t);
  return t;
}

/* ── ΕΞΑΓΩΓΕΑΣ Α: ανά <p> μέσα στο τμήμα του τίτλου ──
   ⚠️ Ο τίτλος μπορεί να ζει σε <div class="title"> Ή σε <span class="bold">
   (π.χ. «1. Τα δημογραφικά δεδομένα»), και το βιβλίο γράφει «1.Η έξοδος»
   ΧΩΡΙΣ κενό μετά την τελεία. Και τα δύο πληρώθηκαν μία φορά. */
function marks(h) {
  const out = [];
  for (const m of h.matchAll(/<div class="title">([\s\S]*?)<\/div>/g)) out.push({ i: m.index, t: clean(m[1]) });
  for (const m of h.matchAll(/<span class="bold">([\s\S]*?)<\/span>/g)) out.push({ i: m.index, t: clean(m[1]) });
  return out.sort((a, b) => a.i - b.i);
}
function segmentFor(h, n) {
  const ms = marks(h);
  const isUnit = t => /^(\d{1,2})\.\s*\S/.test(t);
  const start = ms.find(m => { const x = t2n(m.t); return x === n; });
  if (!start) return null;
  const after = ms.filter(m => m.i > start.i && isUnit(m.t) && t2n(m.t) !== n);
  const end = after.length ? after[0].i : h.length;
  return h.slice(start.i, end);
}
/* ⭐ ΕΙΣΑΓΩΓΗ ΚΕΦΑΛΑΙΟΥ (Κεφ.3, als-v783): ΟΛΗ η σελίδα είναι μία ενότητα χωρίς
   αριθμό («ΕΙΣΑΓΩΓΗ», index3_1). Στο YLI ζει σε δικό της τμήμα με `intro:true`,
   `n:0`. Το τμήμα αρχίζει στον ΠΡΩΤΟ τίτλο της σελίδας (όχι στο header_r, που
   είναι τρεχούσα κεφαλίδα) και φτάνει ως το τέλος· το Matomo το τρώει το stripChrome.
   ⛔ Δεν αγγίζει το segmentFor: καμία αριθμημένη ενότητα δεν περνάει από εδώ. */
function introSegment(h) {
  const i = h.indexOf('<div class="title">');
  return i < 0 ? null : h.slice(i);
}
/* ⭐ ΕΙΣΑΓΩΓΗ ΤΜΗΜΑΤΟΣ (als-v816, k3-d0): η πρόζα ανάμεσα στον τίτλο του
   τμήματος («Δ. ΠΡΟΣΦΥΓΕΣ…») και στον ΠΡΩΤΟ αριθμημένο τίτλο («1. …»). Στο YLI
   ζει ως ΠΡΩΤΗ μονάδα του τμήματος, με `intro:true` και n:0.
   ⛔ Δεν αγγίζει το segmentFor ούτε το introSegment. */
function sectionIntroSegment(h, L) {
  const ms = marks(h);
  const start = ms.find(m => m.t.indexOf(L + '.') === 0);
  if (!start) return null;
  const end = ms.find(m => m.i > start.i && /^(\d{1,2})\.\s*\S/.test(m.t));
  return h.slice(start.i, end ? end.i : h.length);
}
const t2n = t => { const m = /^(\d{1,2})\.\s*\S/.exec(t); return m ? +m[1] : null; };

/* ⛔ ΤΟ ΧΡΩΜΙΟ ΤΟΥ ΒΙΒΛΙΟΥ ΔΕΝ ΕΙΝΑΙ ΚΕΙΜΕΝΟ ΤΟΥ ΒΙΒΛΙΟΥ.
   Οι λεζάντες εικόνων ζουν σε <div class="image_text …> και τα πλαϊνά
   πλαίσια σε <div class="box_cyan">. Ο ένας εξαγωγέας τα έπαιρνε, ο
   άλλος όχι — γι' αυτό διαφώνησαν. Φεύγουν ΠΡΙΝ μετρήσει κανείς. */
function stripChrome(seg) {
  return seg
    /* ⛔⛔ Η ΤΕΛΕΥΤΑΙΑ ΕΝΟΤΗΤΑ ΚΑΘΕ ΣΕΛΙΔΑΣ ΚΑΤΑΠΙΝΕΙ ΤΟ MATOMO.
       Το segmentFor() κόβει στο ΕΠΟΜΕΝΟ <div class="title">· όταν δεν
       υπάρχει επόμενο (τελευταία υποενότητα της σελίδας), το παράθυρο
       φτάνει ως το τέλος του αρχείου και μαζεύει το <script> του Matomo
       και το <noscript> του. Ο εξαγωγέας Α δεν το έβλεπε (δεν είναι <p>),
       ο Β το μετρούσε παράγραφο — 4 vs 5 στην k1-g9.
       ⭐ Η διόρθωση είναι ΔΟΜΙΚΗ, όχι λίστα εξαιρέσεων: κώδικας ΔΕΝ είναι
       ποτέ κείμενο βιβλίου, σε καμία σελίδα, για καμία ενότητα. */
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<div class="image_text[^"]*">[\s\S]*?<\/div>/g, ' ')
    /* ⚠️ το πλαίσιο μπορεί να κουβαλάει ΚΑΙ `style` (Κεφ.1 Β.11) — άρα ό,τι
       ακολουθεί την κλάση, όχι σκέτο `">`. */
    .replace(/<div class="box_cyan[^"]*"[^>]*>[\s\S]*?<\/div>/g, ' ')
    /* ⛔⛔ Ο ΠΙΝΑΚΑΣ ΑΡΙΘΜΩΝ ΔΕΝ ΕΙΝΑΙ ΠΑΡΑΓΡΑΦΟΣ (als-v837, k3b-b1).
       Ο παλιός κανόνας ζητούσε `<table class="centered…` — αλλά ΚΑΘΕ πίνακας
       του βιβλίου γράφει πρώτα `summary="table" border="1"`, άρα δεν έπιανε
       κανέναν. Στο Κεφ.1 περνούσε από τύχη (κάθε κελί κοντό, ο Β το πετούσε
       <40 χαρ.). Στη Β.1 του 20ού αι. η 1η στήλη («Μικρά Ασία<br>Ανατ.
       Θράκη…») είναι ΕΝΑ κελί με <br>: ο Α κρατούσε τις γραμμές αριθμών, ο Β
       όχι — 8 vs 6, λάθος και οι δύο. ⭐ Δομικά: <table> με κλάση centered…
       όπου κι αν στέκεται το class, ΜΑΖΙ με την πηγή του πίνακα που
       τυπώνεται αμέσως μετά σε <em><small>. */
    .replace(/<table\b[^>]*\bclass="centered[^"]*"[^>]*>[\s\S]*?<\/table>(?:\s*<em>\s*<small>[\s\S]*?<\/small>\s*<\/em>)?/g, ' ')
    /* ⚠️ Η ΛΕΖΑΝΤΑ ΤΟΥ ΠΙΝΑΚΑ ΕΙΝΑΙ ΚΙ ΑΥΤΗ ΧΡΩΜΙΟ, ΚΑΙ ΖΕΙ ΕΞΩ ΑΠΟ ΤΟΝ
       ΠΙΝΑΚΑ. Ο τίτλος («Πίνακας 8 / Η μετανάστευση στο εξωτερικό κατά την
       περίοδο 1896-1935») κάθεται σε δικό του <div class="centered"> ΠΡΙΝ το
       <table>. Ο εξαγωγέας Α δεν τον έβλεπε (δεν είναι <p>), ο Β τον μετρούσε
       παράγραφο — 4 vs 5 στην k1-g3. Ελέγχθηκε: σε ΟΛΟ το κεφ. 1 αυτή η κλάση
       κρατάει ΜΟΝΟ λεζάντες πινάκων (Πίνακες 3-8) ή είναι κενή. */
    .replace(/<div class="centered">[\s\S]*?<\/div>/g, ' ')
    .replace(/<img[^>]*>/g, ' ')
    /* ⚠️ ΟΙ ΔΕΙΚΤΕΣ ΥΠΟΣΗΜΕΙΩΣΗΣ ΕΙΝΑΙ ΤΥΠΟΓΡΑΦΙΑ, ΟΧΙ ΚΕΙΜΕΝΟ.
       Το βιβλίο γράφει «χαμηλά επίπεδα<sup>1</sup>.» και ένα αφελές
       ξεγύμνωμα το αφήνει ως «επίπεδα1.». Βγαίνει ΔΟΜΙΚΑ από το <sup>,
       ποτέ με regex πάνω σε ψηφία — θα έτρωγε αληθινούς αριθμούς. */
    .replace(/<sup>[\s\S]*?<\/sup>/g, '')
    /* ⛔⛔ Η ΚΟΥΚΙΔΟΛΙΣΤΑ ΕΙΝΑΙ ΚΕΙΜΕΝΟ ΤΟΥ ΒΙΒΛΙΟΥ, ΚΑΙ ΜΟΝΟ Ο ΕΝΑΣ
       ΕΞΑΓΩΓΕΑΣ ΤΗΝ ΕΒΛΕΠΕ. Το κεφ. 2 ανοίγει με «οδήγησαν οι εξής λόγοι:»
       και μετά ένα <ul> με τρία <li> — σχήμα που ΔΕΝ υπάρχει σε καμία
       ενότητα του κεφ. 1. Ο Α μαζεύει μόνο <p>, άρα ΕΧΑΝΕ τους τρεις
       λόγους· ο Β ξεγυμνώνει τα tags, άρα τους έβλεπε: 3 vs 4.
       ⭐ Η ΔΙΟΡΘΩΣΗ ΕΙΝΑΙ ΣΤΟ ΚΟΙΝΟ ΜΕΡΟΣ, ΟΧΙ ΣΕ ΕΝΑΝ ΕΞΑΓΩΓΕΑ: η λίστα
       γίνεται ΜΙΑ παράγραφος εδώ, οπότε ΚΑΙ ΟΙ ΔΥΟ τη βλέπουν ίδια και
       εξακολουθούν να είναι ανεξάρτητοι μάρτυρες. Αν τη διόρθωνα μόνο στον
       Α, θα είχα δύο εξαγωγείς που συμφωνούν γιατί τους έκανα ίδιους.
       ⚠️ Τα <li> ενώνονται με κενό ΚΑΙ ΜΟΝΟ: το βιβλίο τα τελειώνει ήδη με
       κόμμα, άρα η ενωμένη ανάγνωση είναι η φυσική («ο ανταγωνισμός…, η
       ελλιπής παροχή…, η απουσία…»). Καμία λέξη δεν προστίθεται. */
    /* ⛔⛔ ΜΙΑ ΛΙΣΤΑ ΠΟΥ ΤΗΝ ΚΟΒΕΙ Ο ΠΙΝΑΚΑΣ ΥΠΟΣΗΜΕΙΩΣΗΣ ΕΙΝΑΙ ΜΙΑ ΛΙΣΤΑ.
       Κεφ.2 Γ.1: το πρόγραμμα του Τρικούπη έχει τέσσερα <li>· το πρώτο
       («συγκρότηση κράτους δικαίου,») ζει σε <ul> ΜΕΣΑ στο <td> δίπλα στην
       υποσημ. 18, τα άλλα τρία σε δεύτερο <ul> ΜΕΤΑ τον πίνακα. Ο Α το έβγαζε
       δική του «παράγραφο», ο Β το πετούσε (<40 χαρ.): 10 vs 9, λάθος και οι δύο.
       ⭐ Δομικά: δύο λίστες ίδιου είδους με ΜΟΝΟ ετικέτες/κενά ανάμεσα (όχι <p>,
       όχι κείμενο) γίνονται μία — εδώ, στο κοινό, όπως η κουκκιδολίστα. */
    .replace(/<\/([uo])l>((?:\s|&nbsp;|<(?!\/?(?:p|[uo]l|li)\b)[^>]*>)*)<\1l[^>]*>/gi, (_, k, mid) => mid)
    /* ⛔ ΤΟ <br> ΜΕΣΑ ΣΕ <li> ΕΙΝΑΙ ΤΕΛΟΣ ΛΙΣΤΑΣ. Κεφ.2 Ε.1 (index2_6): μετά
       το 4ο <li> το ebook συνεχίζει ΜΕΣΑ στο ίδιο <li>, μετά από <br>, με την
       επόμενη παράγραφο («Γι' αυτούς τους λόγους…» — εσοχή στο έντυπο, νέα
       παράγραφος). Ό,τι ακολουθεί <br> μέσα σε <li> γίνεται δική του <p>. */
    .replace(/<[uo]l[^>]*>([\s\S]*?)<\/[uo]l>/gi, (_, inner) => {
      const out = []; let items = [];
      for (const m of inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)) {
        const [head, ...rest] = m[1].split(/<br\s*\/?>/i);
        if (clean(head)) items.push(clean(head));
        for (const r of rest) if (clean(r)) {
          if (items.length) out.push('<p>' + items.join(' ') + '</p>'); items = [];
          out.push('<p>' + clean(r) + '</p>');
        }
      }
      if (items.length) out.push('<p>' + items.join(' ') + '</p>');
      return out.length ? out.join('') : ' ';
    })
    /* ⛔⛔ Η ΓΥΜΝΗ ΠΑΡΑΓΡΑΦΟΣ ΕΙΝΑΙ ΚΕΙΜΕΝΟ ΤΟΥ ΒΙΒΛΙΟΥ ΚΑΙ ΔΕΝ ΕΙΝΑΙ <p>.
       Κεφ.2 Α.4: η σελίδα του ebook ανοίγει με κείμενο ΚΑΤΕΥΘΕΙΑΝ μέσα στο
       <td> («Όλα τα κόμματα συμφωνούσαν…») και κλείνει με κείμενο ΜΕΤΑ τον
       <table>, μέσα στο <div class="page"> («Σε ακραίες περιπτώσεις…»). Ο Α
       μαζεύει μόνο <p>, άρα έχανε και τα δύο: 3 vs 5, σωστός ο Β.
       ⭐ Ίδια αρχή με την κουκκιδολίστα: η διόρθωση μπαίνει ΕΔΩ, στο κοινό,
       ώστε οι δύο να μείνουν ανεξάρτητοι μάρτυρες. Ένα ΣΥΝΕΧΕΣ τρέξιμο κειμένου
       (μαζί με inline ετικέτες) που ζει ΕΞΩ από κάθε <p> και έχει ≥40
       ελληνικά γράμματα τυλίγεται σε <p>. Το όριο είναι κάθε ετικέτα ΜΠΛΟΚ —
       ποτέ το σχήμα του κειμένου. Ελέγχθηκε: καμία από τις 69 ενότητες που
       περνούσαν δεν κουνήθηκε. */
    /* οι ΤΙΤΛΟΙ δεν είναι κείμενο, και φεύγουν πριν τυλιχτεί τίποτα: ο τίτλος
       της ενότητας (το στοιχείο απ' όπου ΑΡΧΙΖΕΙ το τμήμα, segmentFor) και
       κάθε υπότιτλος «α. …» μέσα της, που ζει σε <div class="title"><em>. */
    .replace(/^<span class="bold">[\s\S]*?<\/span>/, ' ')
    .replace(/<div class="title">[\s\S]*?<\/div>/g, ' ')
    .replace(/[\s\S]*/, wrapBare);
}
const INLINE = /^<\/?(strong|b|em|i|span|a|u|sub|br)\b/i;
const BLOCK_OPEN = /^<(p|div|table|ul|ol|h\d|blockquote)[\s>]/i;
function wrapBare(seg) {
  const toks = seg.split(/(<[^>]+>)/);
  let out = '', run = '', inP = 0;
  const flush = () => {
    const greek = (run.replace(/<[^>]+>/g, '').match(/[Α-Ωα-ωΆ-Ώά-ώϊϋΐΰ]/g) || []).length;
    out += greek >= 40 ? '<p>' + run.replace(/<br\s*\/?>/gi, ' ') + '</p>' : run;
    run = '';
  };
  for (const t of toks) {
    if (!t) continue;
    if (t[0] !== '<') { if (inP) out += t; else run += t; continue; }
    /* ⭐ ΑΝΟΙΧΤΟ <p> (als-v817, k3-d1): «Το τελευταίο ρεύμα… 1897» ζει σε
       <div class="page"> ως <p> ΧΩΡΙΣ </p> — το κλείνει ο τίτλος «2. Κρήτη».
       Όπως ο browser: ετικέτα ΜΠΛΟΚ ή το τέλος του τμήματος κλείνει το <p>. */
    if (inP && BLOCK_OPEN.test(t)) { out += '</p>'; inP = 0; }
    if (/^<p[\s>]/i.test(t)) { flush(); inP++; out += t; continue; }
    if (/^<\/p>/i.test(t)) { inP = Math.max(0, inP - 1); out += t; continue; }
    if (inP) { out += t; continue; }
    if (INLINE.test(t)) { run += t; continue; }
    flush(); out += t;
  }
  flush();
  if (inP) out += '</p>';
  return out;
}
function extractA(seg) {
  seg = stripChrome(seg);
  return [...seg.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map(m => clean(m[1])).filter(Boolean);
}
/* ── ΕΞΑΓΩΓΕΑΣ Β: ξεγύμνωμα + σπάσιμο σε ΚΕΝΕΣ ΓΡΑΜΜΕΣ ── */
function extractB(seg) {
  seg = stripChrome(seg);
  const t = ent(seg.replace(/<p[^>]*>/g, '\n\n').replace(/<\/p>/g, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''))
    .replace(/ /g, ' ').replace(/\r/g, '');
  return t.split(/\n[ \t]*\n/).map(s => deArtifact(s.replace(/\s+/g, ' ').trim()))
    .filter(s => s && !/^\d{1,2}\.\s*\S/.test(s) && !/^[α-στ]\.\s/.test(s) && s.length > 40);
}

/* ── τα τυπογραφικά ΤΟΥ ΒΙΒΛΙΟΥ: εντοπίζονται, δεν διορθώνονται ── */
const SIC_RULES = [
  [/\bμεγάλο δάνεια\b/, 'μεγάλα δάνεια'], [/\bΤο ποσά\b/, 'Τα ποσά'], [/\bπροέβει\b/, 'προέβη'],
  [/([α-ωά-ώ])([Α-ΩΆ-Ώ][α-ωά-ώ]{2,})/, null]   /* κολλημένες λέξεις: «τηνΚύπρο» */
];
function findSic(full) {
  const out = [];
  for (const [re, fix] of SIC_RULES) {
    const m = re.exec(full);
    if (!m) continue;
    if (fix) out.push({ m: m[0], fix });
    else out.push({ m: m[0], fix: m[1] + ' ' + m[2] });
  }
  return out;
}

/* ── ό,τι έχουμε ΗΔΗ γράψει για την ενότητα ── */
function corpusFor(id) {
  const D = require(path.join(ALS, 'istoria-data.js'));
  /* ⛔⛔ ΤΟ CORPUS ΕΙΝΑΙ ΜΟΝΟ ΤΟΥ ΚΕΦΑΛΑΙΟΥ 1, ΚΑΙ ΤΑ ID ΤΟΥ ΔΕΝ ΛΕΝΕ ΚΕΦΑΛΑΙΟ.
     Το `istoria-data.js` γράφει «a1a», «b1», «c1» — χωρίς πρόθεμα κεφαλαίου,
     γιατί όταν γράφτηκε υπήρχε ΕΝΑ κεφάλαιο. Άρα το `k2-a1` έσπαγε σε
     lat='a', n='1' και ΕΠΙΑΝΕ ΤΟ «a1a» ΤΟΥ ΚΕΦΑΛΑΙΟΥ 1 — τα δημογραφικά
     δεδομένα — και μετά «αποδείκνυε» ότι η σελίδα των πελατειακών δικτύων
     δεν συμφωνεί μαζί τους. Ίδιο σχήμα με το «b1 δεν πιάνει το b10» πιο
     κάτω: ο αριθμός τελειώνει κάπου, ΚΑΙ ΤΟ ΚΕΦΑΛΑΙΟ ΑΡΧΙΖΕΙ ΚΑΠΟΥ.
     ⚠️ Αν ποτέ μπει corpus για άλλο κεφάλαιο, θα έχει ΔΙΚΟ ΤΟΥ πρόθεμα —
     μην χαλαρώσεις αυτόν τον έλεγχο, πρόσθεσε χαρτογράφηση. */
  if (id.split('-')[0] !== 'k1') return [];
  const lat = id.split('-')[1].replace(/\d+$/, '');
  const n = id.match(/(\d+)$/)[1];
  const pre = ({ a: 'a', b: 'b', g: 'c' })[lat];
  if (!pre) return [];
  /* ⚠️ «b1» ΔΕΝ πρέπει να πιάσει το «b10». Ο αριθμός τελειώνει εδώ. */
  const re = new RegExp('^' + pre + n + '(?![0-9])');
  return (D.UNITS || []).filter(u => re.test(u.id));
}

/* ── ο χάρτης «ποια παράγραφος» — αυτό που ζήτησε για τα Β1/Β2 ── */
function paraOf(pars, phrase) {
  for (let i = 0; i < pars.length; i++) if (pars[i].includes(phrase)) return i + 1;
  return 0;
}

(async () => {
  const args = process.argv.slice(2);
  const YLI = loadYli();
  if (!args.length || args[0] === '--list') {
    YLI.forEach(c => c.secs.forEach(s => s.units.forEach(u =>
      console.log(u.id.padEnd(9) + (u.yli ? '   ' : ' ⊘ ') + 'Κεφ.' + c.n + ' ' + (s.intro ? 'Εισαγωγή' : u.intro ? s.L + '. Εισαγωγή' : s.L + '. ' + u.n) + '. ' + u.title))));
    process.exit(0);
  }
  const id = args[0];
  const outFile = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;
  const { c, s, u } = findUnit(YLI, id);

  const h = await page(s.src);
  const seg = s.intro ? introSegment(h) : u.intro ? sectionIntroSegment(h, s.L) : segmentFor(h, u.n);
  if (!seg) die('δεν βρήκα την ενότητα ' + u.n + ' μέσα στο ' + s.src + '.html');
  const A = extractA(seg), B = extractB(seg);
  /* ⭐⭐ ΤΡΙΤΟΣ ΜΑΡΤΥΡΑΣ. Όπου υπάρχει παλιό corpus, οι παράγραφοί του
     είναι ΗΔΗ ελεγμένες με curl λέξη-προς-λέξη. Τότε ΑΥΤΕΣ είναι η
     αλήθεια, και οι δύο εξαγωγείς απλώς αποδεικνύουν ότι η σελίδα του
     βιβλίου δεν άλλαξε. Δύο μάρτυρες πιάνουν λάθος· τρεις το ονομάζουν. */
  const oldPre = corpusFor(id);
  const C = oldPre.flatMap(x => (x.text || []).map(p => String(p.p || p.t || p)));
  if (C.length) {
    /* ⛔ Η ΣΥΓΚΡΙΣΗ ΚΑΝΟΝΙΚΟΠΟΙΕΙ ΚΑΙ ΤΙΣ ΔΥΟ ΠΛΕΥΡΕΣ, ΠΟΤΕ ΜΙΑ.
       Η πρώτη γραφή ένωνε τις σπασμένες λέξεις ΜΟΝΟ στο βιβλίο, οπότε
       παράγραφοι που ο κορμός τις κρατάει σπασμένες έβγαιναν «λείπουν».
       Ένας κανονικοποιητής σε μία πλευρά ΔΕΝ είναι σύγκριση. */
    const cmp = s => s.normalize('NFC').replace(/[\u2018\u2019\u02BC\u0384]/g, "'")
      .replace(/([\u0386-\u03CE])-\s+([\u0386-\u03CE])/g, '$1-$2').replace(/\s+/g, ' ').trim();
    const bSet = new Set(B.map(cmp));
    const missing = C.filter(p => !bSet.has(cmp(p)));
    if (missing.length) {
      console.error('\n⚠️  ΤΟ ΒΙΒΛΙΟ ΔΕΝ ΣΥΜΦΩΝΕΙ ΜΕ ΤΟ ΕΛΕΓΜΕΝΟ CORPUS (' + missing.length + ' παρ.):');
      missing.forEach(p => console.error('    λείπει: ' + p.slice(0, 90)));
      die('Ή άλλαξε η σελίδα του βιβλίου, ή ο εξαγωγέας κόβει λάθος. ΔΕΝ γράφω τίποτα.');
    }
    var pars = C;                       /* η ελεγμένη εκδοχή κερδίζει */
  } else if (!(A.length === B.length && A.every((x, i) => x === B[i]))) {
    console.error('\n⚠️  ΟΙ ΔΥΟ ΕΞΑΓΩΓΕΙΣ ΔΙΑΦΩΝΗΣΑΝ (' + A.length + ' vs ' + B.length + ').');
    console.error('    Α:'); A.forEach((x, i) => console.error('      ' + i + ' ' + x.slice(0, 70)));
    console.error('    Β:'); B.forEach((x, i) => console.error('      ' + i + ' ' + x.slice(0, 70)));
    die('ΔΕΝ γράφω τίποτα. Το κεφάλαιο Γ χώνει δύο παραγράφους σε ένα <p> — έλεγξέ το με το μάτι.');
  } else { pars = B; }
  if (!pars || !pars.length) die('βγήκαν μηδέν παράγραφοι — κάτι άλλαξε στο markup του βιβλίου.');
  const full = pars.join('\n');

  const old = oldPre;
  const vocab = old.flatMap(x => x.vocab || []);
  const terms = old.flatMap(x => x.terms || []);
  const tl = old.flatMap(x => x.timeline || []);
  const ctx = old.flatMap(x => x.context || []);
  const simple = old.flatMap(x => x.simple || []);
  const points = old.flatMap(x => (x.skeleton && x.skeleton.points) || []);

  /* ── ΤΟ ΛΕΞΙΛΟΓΙΟ ΧΡΕΙΑΖΕΤΑΙ ΤΗ ΦΡΑΣΗ ΟΠΩΣ ΕΙΝΑΙ ΣΤΟ ΚΕΙΜΕΝΟ ──
     Το corpus κρατάει το ΛΗΜΜΑ («Όγκος») ενώ το βιβλίο γράφει τον κλιτό
     τύπο («όγκου»). Ψάχνουμε πρώτα αυτούσια, μετά με ΘΕΜΑ χωρίς τόνους.
     ⚠️ Το θέμα πρέπει να είναι ≥5 χαρακτήρες, αλλιώς το «Όγκος» πιάνει
     το «ογκώδης». Ό,τι δεν βρεθεί ΑΝΑΦΕΡΕΤΑΙ — δεν μαντεύεται. */
  const nrm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const nFull = nrm(full);
  const gl = [], glMiss = [];
  vocab.forEach(v => {
    const w = String(v.t);
    let hit = full.includes(w) ? w : (full.includes(w.toLowerCase()) ? w.toLowerCase() : null);
    if (!hit) {
      const nw = nrm(w);
      const stem = nw.length > 7 ? nw.slice(0, nw.length - 2) : nw;
      if (stem.length >= 5) {
        const at = nFull.indexOf(stem);
        if (at >= 0) {
          /* επέκταση ως το τέλος της λέξης, πάνω στο ΠΡΩΤΟΤΥΠΟ κείμενο */
          let end = at + stem.length;
          while (end < full.length && /[Α-Ωα-ωΆ-Ώά-ώϊϋΐΰ]/.test(full[end])) end++;
          hit = full.slice(at, end);
        }
      }
    }
    if (hit) gl.push({ m: hit, t: v.t, cat: 'gen', d: String(v.d) });
    else glMiss.push(v.t);
  });
  const tMiss = terms.filter(t => !t.anchor || !full.includes(t.anchor)).map(t => t.t);

  const chapter = {
    id, num: (s.intro || u.intro) ? 'Εισαγωγή' : String(u.n), title: u.title,
    crumbs: ['Κεφ. ' + c.n + ' · ' + c.title, s.intro ? 'Εισαγωγή' : s.L + '. ' + s.title + (u.intro ? ' · Εισαγωγή' : '')],
    period: tl.length ? tl[0].y + ' – ' + tl[tl.length - 1].y : 'ΣΥΜΠΛΗΡΩΣΕ',
    paragraphs: pars,
    sic: findSic(full),
    glossary: gl,
    terms: terms.map(t => ({ t: t.t, d: t.d, anchor: t.anchor, par: paraOf(pars, t.anchor || '') })),
    timeline: {
      events: [
        ...tl.map((e, i) => ({ id: 'e' + e.y + '_' + i, y: e.y, label: String(e.y), book: true, cat: 'eco', title: String(e.l), text: String(e.l) })),
        ...ctx.map((x, i) => ({ id: 'c' + i, y: 0, label: 'ΣΥΜΠΛΗΡΩΣΕ', book: false, cat: 'pol', title: String(x.t), text: String(x.d), note: 'Το γεγονός δεν είναι στο βιβλίο.' }))
      ], spans: []
    },
    explain: {
      lede: 'ΣΥΜΠΛΗΡΩΣΕ — υπάρχει πρώτη ύλη στα «απλά λόγια» πιο κάτω',
      glance: { who: 'ΣΥΜΠΛΗΡΩΣΕ', keywords: terms.map(t => t.t).slice(0, 7), numbers: [] },
      acts: points.slice(0, 6).map(p => ({
        when: 'ΣΥΜΠΛΗΡΩΣΕ', cat: 'eco', title: p.label,
        body: p.detail, think: 'ΣΥΜΠΛΗΡΩΣΕ — η αναλογία', quote: p.anchor
      })),
      concepts: [], pitfalls: [], chain: points.map(p => p.label)
    },
    /* ⭐ ΤΟ ΣΩΣΤΟ/ΛΑΘΟΣ ΔΕΝ ΕΠΙΝΟΕΙΤΑΙ: κάθε ισχυρισμός είναι ΤΟΥ ΒΙΒΛΙΟΥ
       και κουβαλάει την παράγραφο που τον κρίνει. */
    sl: points.flatMap(p => (p.must || []).map(mm => ({
      s: mm.k, right: true, anchor: p.anchor, par: paraOf(pars, p.anchor || '')
    }))).slice(0, 12),
    /* ⭐ ΤΑ Β1/Β2 ΜΕ ΤΙΣ ΠΑΡΑΓΡΑΦΟΥΣ — δική του απαίτηση, υπολογισμένη */
    b: points.slice(0, 4).map(p => ({
      q: 'ΣΥΜΠΛΗΡΩΣΕ — ερώτηση στη διατύπωση του γραπτού', mon: 0,
      pars: [paraOf(pars, p.anchor || '')], keep: [p.label]
    })),
    facts: [], sources: { intro: 'ΣΥΜΠΛΗΡΩΣΕ', list: [], how: [] }, diagram: 'ΣΥΜΠΛΗΡΩΣΕ'
  };

  const R = [];
  R.push('/* ' + id + ' — Κεφ.' + c.n + ' · ' + s.L + '. ' + s.title + ' · ' + u.n + '. ' + u.title + ' */');
  R.push('/* ΠΗΓΗ: ebooks.edu.gr ' + s.src + '.html · ' + pars.length + ' παράγραφοι · '
    + (C.length ? 'ΕΠΑΛΗΘΕΥΜΕΝΕΣ με το ελεγμένο corpus' : 'δύο ανεξάρτητοι εξαγωγείς συμφώνησαν') + ' */');
  R.push(JSON.stringify(chapter, null, 1));
  const outText = R.join('\n');
  if (outFile) fs.writeFileSync(outFile, outText); else console.log(outText);

  const e = s => console.error(s);
  e('\n── ' + id + ' · ' + u.title + ' ' + (u.yli ? '' : '⊘ ΕΚΤΟΣ ΥΛΗΣ'));
  e('   ΑΥΤΟΜΑΤΑ: ' + pars.length + ' παράγραφοι (2 εξαγωγείς ✓) · ' + chapter.sic.length + ' τυπογραφικά · '
    + gl.length + ' λεξιλόγιο · ' + terms.length + ' όροι · ' + chapter.timeline.events.length + ' χρονολογίες · '
    + points.length + ' σημεία · ' + chapter.sl.length + ' Σ/Λ');
  if (ARTIFACTS) e('   ℹ️  ' + ARTIFACTS + ' λέξεις ενώθηκαν — το βιβλίο τις είχε σπασμένες σε αλλαγή γραμμής.');
  if (PARENS) e('   ℹ️  ' + PARENS + ' παρενθετικές παύλες ΕΜΕΙΝΑΝ ως έχουν — δεν είναι σπασμένες λέξεις.');
  if (!old.length) e('   ⚠️  ΚΑΝΕΝΑ παλιό corpus γι’ αυτή — μόνο το κείμενο βγήκε αυτόματα.');
  if (glMiss.length) e('   ⚠️  λεξιλόγιο που ΔΕΝ βρέθηκε αυτούσιο (' + glMiss.length + '): ' + glMiss.slice(0, 6).join(' · '));
  if (tMiss.length) e('   ⚠️  όροι με άγκυρα εκτός κειμένου: ' + tMiss.join(' · '));
  e('   ✍️  ΘΕΛΟΥΝ ΕΣΕΝΑ: lede · glance · acts.when/think · concepts · pitfalls · diagram · facts · sources · b[].q');
  e('   (ψάξε τα «ΣΥΜΠΛΗΡΩΣΕ» — δεν υπάρχει τίποτα άλλο κρυφό)\n');
})();
