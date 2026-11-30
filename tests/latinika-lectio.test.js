/* ══════════════════════════════════════════════════════════════════════
   tests/latinika-lectio.test.js — ΟΙ ΤΡΕΙΣ ΕΝΟΤΗΤΕΣ ΤΩΝ ΛΑΤΙΝΙΚΩΝ

   als-v502. Δική του εντολή, 22/08/26: «πρόσθεσε αυτές τις δύο μεταφράσεις
   ΟΠΩΣ ΕΙΝΑΙ ΑΚΡΙΒΩΣ … και σβήσε αυτό με τις κλίσεις που έχει μέσα».
   Η `latinika.html` έπαψε να είναι μηχανή κλίσεων και έγινε ΒΙΒΛΙΟΘΗΚΗ.

   Άρα αυτό το test φυλάει τέσσερα πράγματα:

     1. ⭐ ΤΑ ΔΥΟ ΠΑΚΕΤΑ, ΜΕ HASH. Μπήκαν αυτούσια· η ΜΟΝΗ επιτρεπτή διαφορά
        είναι η μία γραμμή «← Λατινικά». Ίδιο σχήμα εγγύησης με το
        tests/arxaia-gnosto.test.js §9 — και εκεί ήταν που αποδείχθηκε ότι
        χρειάζεται: ένα «μικρό φτιάξιμο» μέσα σε δικό του κείμενο δεν
        φαίνεται πουθενά αλλού.
     2. ⭐⭐ ΤΑ ΝΟΥΜΕΡΑ ΤΗΣ ΒΙΒΛΙΟΘΗΚΗΣ ΕΙΝΑΙ ΜΕΤΡΗΜΕΝΑ, ΟΧΙ ΓΡΑΜΜΕΝΑ ΜΕ ΤΟ
        ΜΑΤΙ. «16 προτάσεις», «11 ενότητες», «5 παγίδες» — καθένα από αυτά
        διαβάζεται από ΤΟ ΙΔΙΟ ΤΟ ΠΑΚΕΤΟ και συγκρίνεται με ό,τι λέει η
        κάρτα. (Στα Αρχαία τα είχα γράψει με το μάτι και ο Πλάτων ήταν
        λάθος — σταθ. 33: κανένα επινοημένο νούμερο.)
     3. ⛔ ΟΤΙ Η ΜΗΧΑΝΗ ΚΛΙΣΕΩΝ ΕΦΥΓΕ ΑΠΟ ΤΗ ΣΕΛΙΔΑ ΑΛΛΑ ΟΧΙ ΑΠΟ ΤΟ REPO.
        Το `lat:v1` συγχρονίζεται ακόμη, το `latin-engine.js` ζει, και
        ολόκληρη η παλιά σελίδα σώζεται στο `archive/latinika-drill.html`.
        «Σβήστηκε από τη σελίδα» και «χάθηκε» είναι δύο διαφορετικά πράγματα.
     4. ⭐⭐ ΤΟ XVIII ΚΛΕΙΔΩΝΕΤΑΙ ΜΕ ΑΛΛΟ ΤΡΟΠΟ (als-v516). Τα XVI/XVII τα
        ΕΣΤΕΙΛΕ έτοιμα, άρα τα φυλάει sha256. Το XVIII το έγραψα ΕΓΩ από τη
        φωτογραφία της σελ. 27 του φυλλαδίου — ένα sha256 πάνω σε δικό μου
        αρχείο δεν εγγυάται τίποτα, θα συμφωνούσε με κάθε λάθος μου τέλεια.
        Άρα παίρνει τη ΓΕΙΩΣΗ της Ιστορίας και των Αρχαίων: το λατινικό
        κείμενο του βιβλίου ζει ΧΩΡΙΣΤΑ στο tests/latinika-lectio18.source.txt
        (curl στο ebooks.edu.gr) και το test απαιτεί οι 11 ενότητες, ενωμένες,
        να το δίνουν ΑΥΤΟΛΕΞΕΙ — με ΔΥΟ δηλωμένες αποκλίσεις και καμία τρίτη.
     4γ. ⭐⭐ ΚΑΙ ΤΟ XXII ΤΟ ΙΔΙΟ (als-v578) — με ΔΥΟ διαφορές που μετράνε.
        (α) Το Β΄ ΤΕΥΧΟΣ ΕΙΝΑΙ ΑΛΛΟ ΒΙΒΛΙΟ: το Α΄ σταματάει στο XX, και το
        `index22.htm` της παλιάς διεύθυνσης γυρίζει **404 με κανονική
        σελίδα** — ένα curl χωρίς έλεγχο κωδικού θα κατέβαζε το μενού του
        αποθετηρίου και θα το περνούσε για βιβλίο. Η XXII ζει στο
        `8547/2708/…/indexB_22.html`.
        (β) ⭐ ΜΙΑ ΜΟΝΟ δηλωμένη απόκλιση, όχι δύο: οι δέκα αστερίσκοι.
        Τυπογραφικό ΔΕΝ ΒΡΕΘΗΚΕ — και αυτό το λέει το test ΘΕΤΙΚΑ, γιατί
        μετά από «proximan» (XVIII) και «coniuārvit» (XIX) το «δεν βρήκα»
        πρέπει να είναι εύρημα, όχι παράλειψη.
     4β. ⭐⭐ ΚΑΙ ΤΟ XIX ΤΟ ΙΔΙΟ (als-v535). Ούτε αυτό ήρθε ως αρχείο του:
        η φωτογραφία του φυλλαδίου έδωσε τη ΜΕΤΑΦΡΑΣΗ και το ΣΥΝΤΑΚΤΙΚΟ, το
        ebooks.edu.gr (index19.htm) το ΛΑΤΙΝΙΚΟ. Ίδια γείωση, δικό του
        source.txt, ΔΥΟ δηλωμένες αποκλίσεις — και η δεύτερη είναι ξανά
        τυπογραφικό ΤΟΥ ΒΙΒΛΙΟΥ («coniuārvit», αντιμετάθεση δύο χαρακτήρων).
     5. ⛔ ΟΤΙ ΤΑ ΚΛΕΙΔΙΑ ΤΩΝ ΕΝΟΤΗΤΩΝ ΔΕΝ ΣΥΓΧΡΟΝΙΖΟΝΤΑΙ. Το `lectio16:v1`
        είναι ΠΙΝΑΚΑΣ ΑΠΟ ΠΡΩΤΟΓΟΝΑ: πέφτει στο `allPrim` του mergeArray και
        ΕΝΩΝΕΤΑΙ. Αν έμπαινε στο sync, το «μηδένισε» θα γύριζε πίσω από την
        άλλη συσκευή σαν να μην έγινε ποτέ (σταθ. 31).
   ══════════════════════════════════════════════════════════════════════ */
'use strict';

var fs = require('fs');
var vm = require('vm');
var path = require('path');
var crypto = require('crypto');

var ALS = path.join(__dirname, '..');
var R = function (f) { return fs.readFileSync(path.join(ALS, f), 'utf8'); };

/* ⭐ ΤΑ ΔΥΟ ΠΑΚΕΤΑ, ΜΕ ΤΟ ΑΠΟΤΥΠΩΜΑ ΤΟΥΣ.
   Το `sha` είναι το sha256 του αρχείου ΧΩΡΙΣ τη γραμμή «← Λατινικά».
   ⭐ ΤΟ 8596fc… ΤΟΥ XVII ΔΕΝ ΕΙΝΑΙ ΑΠΛΩΣ ΕΝΑ HASH: είναι, byte προς byte,
   το hash ΤΟΥ ΑΡΧΕΙΟΥ ΠΟΥ ΕΣΤΕΙΛΕ (~/Downloads/lectio17_1.html). Δηλαδή η
   απόδειξη ότι η μοναδική διαφορά είναι όντως η μία γραμμή επιστροφής. */
var PACKS = [
  { id: '16', file: 'latinika-lectio16.html', v: 'SC', sha: 'cae5f04d02391cd44411d5634591aa553faf65d2e74cef0304810b7487725c5c' },
  { id: '17', file: 'latinika-lectio17.html', v: 'S',  sha: '8596fc903d1a2a4e54f5cb569530f9b7a5168568721fe9bb1d5dc5869c36ddbd' },
  /* ⛔ ΧΩΡΙΣ sha ΕΠΙΤΗΔΕΣ. Το XVIII δεν ήρθε ως αρχείο του — γράφτηκε εδώ.
     Το φυλάει το §2β, που το συγκρίνει με ΤΟ ΒΙΒΛΙΟ, όχι με τον εαυτό του. */
  { id: '18', file: 'latinika-lectio18.html', v: 'S' },
  /* ⛔ ΚΑΙ ΤΟ XIX ΧΩΡΙΣ sha, ΓΙΑ ΤΟΝ ΙΔΙΟ ΛΟΓΟ. Το φυλάει το §2γ. */
  { id: '19', file: 'latinika-lectio19.html', v: 'S' },
  /* ⛔ ΚΑΙ ΤΟ XXII. Το φυλάει το §2δ. */
  /* ⛔ ΚΑΙ ΤΟ XX (als-v593). Το φυλάει το §2ε. */
  { id: '20', file: 'latinika-lectio20.html', v: 'S' }
  /* Τα XXI (als-v637), XXII (als-v636) και XXIII (als-v635) έγιναν πακέτα από
     JSON: μπαίνουν μόνα τους παρακάτω. Τα §2στ / §2δ / §2ζ τα φυλάνε ακόμη
     έναντι βιβλίου + φυλλαδίου. */
];

/* ⭐⭐ als-v625 — ΤΑ ΠΑΚΕΤΑ ΑΠΟ JSON. Κάθε tools/latinika/lectioNN.json μπαίνει
   ΜΟΝΟ ΤΟΥ σε κάθε έλεγχο αυτού του αρχείου (§1–§6): νέο κείμενο = ΜΗΔΕΝ
   γραμμές εδώ. Τα ειδικά του κάθε κειμένου ζουν στα `checks` του JSON του,
   και οι γενικοί κανόνες ΜΙΑ φορά στο tools/latinika/lib.js — τους ίδιους που
   τρέχει το validate.js πριν γραφτεί σελίδα. Το XXIV είναι το πρώτο. */
var LIB = require('../tools/latinika/lib.js');
var BUILD = require('../tools/latinika/build.js');
var AUTO = LIB.listPacks();
AUTO.forEach(function (nn) {
  PACKS.push({ id: String(nn), file: 'latinika-lectio' + nn + '.html', v: 'S', json: true });
});

var pass = 0, fail = 0, sect = '';
function section(t) { sect = t; console.log('\n── ' + t); }
function ok(cond, msg) { if (cond) pass++; else { fail++; console.error('  ✗ ' + msg); } }
function eq(a, b, msg) { ok(a === b, msg + '\n      περίμενα: ' + b + '\n      πήρα:     ' + a); }

/* Διαβάζει τον πίνακα δεδομένων ΑΠΟ ΤΟ ΖΩΝΤΑΝΟ ΑΡΧΕΙΟ, χωρίς DOM. Ο μόνος
   τρόπος να μετρήσεις κάτι χωρίς να το ξαναγράψεις κάπου αλλού. */
function data(file, name) {
  var src = R(file);
  var start = src.indexOf('const ' + name + ' = [');
  var end = src.indexOf('\n];', start);
  ok(start > 0 && end > start, file + ': βρέθηκε ο πίνακας ' + name);
  var ctx = {};
  vm.createContext(ctx);
  vm.runInContext('var ' + src.slice(start + 6, end + 3), ctx);
  return ctx[name];
}

/* ══ 1 · ΤΑ ΠΑΚΕΤΑ ΜΠΗΚΑΝ ΑΥΤΟΥΣΙΑ ═══════════════════════════════════ */
section('1 · τα οκτώ πακέτα (τα δύο δικά του, με hash)');

PACKS.forEach(function (pk) {
  var abs = path.join(ALS, pk.file);
  if (!fs.existsSync(abs)) { ok(false, 'λείπει το πακέτο ' + pk.file); return; }
  var raw = R(pk.file);

  var backs = raw.split('\n').filter(function (l) { return l.indexOf('href="latinika.html"') >= 0; });
  eq(backs.length, 1, pk.file + ': ακριβώς μία γραμμή επιστροφής «← Λατινικά»');

  var stripped = raw.split('\n').filter(function (l) { return l.indexOf('href="latinika.html"') < 0; }).join('\n');
  if (pk.sha) eq(crypto.createHash('sha256').update(stripped, 'utf8').digest('hex'), pk.sha,
    '⛔ ΤΟ ΠΑΚΕΤΟ ' + pk.file + ' ΑΛΛΑΞΕ. Μπήκε αυτούσιο κατόπιν ρητής εντολής\n' +
    '      («όπως είναι ακριβώς»). Αν η αλλαγή είναι σκόπιμη, ΑΥΤΟΣ είναι ο νέος\n' +
    '      hash — και θέλει τη δική του κουβέντα μαζί του, όχι σιωπηλό update.');

  ok(/<html lang="el">/.test(raw), pk.file + ': είναι αυτοτελής σελίδα στα ελληνικά');
  ok(/<meta charset="UTF-8">|<meta charset="utf-8">/i.test(raw), pk.file + ': δηλώνει UTF-8 — τα ελληνικά δεν γίνονται mojibake');
  ok(R('sw.js').indexOf("'" + pk.file + "'") > 0, pk.file + ': είναι στο SW CORE — αλλιώς πεθαίνει offline');
});

/* ══ 2 · ΤΑ ΔΕΔΟΜΕΝΑ ΤΩΝ ΜΑΘΗΜΑΤΩΝ ═══════════════════════════════════ */
section('2 · τα κείμενα στέκουν μόνα τους');

var SC = data('latinika-lectio16.html', 'SC');
var S17 = data('latinika-lectio17.html', 'S');
var S18 = data('latinika-lectio18.html', 'S');
var S19 = data('latinika-lectio19.html', 'S');
var S20 = data('latinika-lectio20.html', 'S');
var S21 = data('latinika-lectio21.html', 'S');
var S22 = data('latinika-lectio22.html', 'S');
var S23 = data('latinika-lectio23.html', 'S');
var SD = {};   /* το S κάθε πακέτου από JSON, διαβασμένο ΑΠΟ ΤΗ ΣΕΛΙΔΑ */
AUTO.forEach(function (nn) { SD[nn] = data('latinika-lectio' + nn + '.html', 'S'); });

var n16 = SC.reduce(function (a, s) { return a + s.s.length; }, 0);
var n17 = S17.reduce(function (a, s) { return a + s.s.length; }, 0);
var n18 = S18.reduce(function (a, s) { return a + s.s.length; }, 0);
var n19 = S19.reduce(function (a, s) { return a + s.s.length; }, 0);
var n20 = S20.reduce(function (a, s) { return a + s.s.length; }, 0);
var n21 = S21.reduce(function (a, s) { return a + s.s.length; }, 0);
var n22 = S22.reduce(function (a, s) { return a + s.s.length; }, 0);
var n23 = S23.reduce(function (a, s) { return a + s.s.length; }, 0);
/* ΤΟ ΠΛΗΘΟΣ ΚΑΘΕ ΠΑΚΕΤΟΥ, ΜΕΤΡΗΜΕΝΟ — ΜΙΑ ΠΗΓΗ για το TOTAL, τη σειρά, τον χάρτη. */
var NS = { '16': n16, '17': n17, '18': n18, '19': n19, '20': n20 };
AUTO.forEach(function (nn) { NS[String(nn)] = SD[nn].reduce(function (a, s) { return a + s.s.length; }, 0); });
eq(SC.length, 3, 'XVI: τρεις σκηνές');
eq(n16, 16, 'XVI: δεκαέξι προτάσεις');
eq(S17.length, 3, 'XVII: τρεις σκηνές');
eq(n17, 11, 'XVII: έντεκα ενότητες');
eq(S18.length, 3, 'XVIII: τρεις σκηνές');
eq(n18, 11, 'XVIII: έντεκα ενότητες');
eq(S19.length, 3, 'XIX: τρεις σκηνές');
eq(n19, 10, 'XIX: δέκα ενότητες');
eq(S20.length, 3, 'XX: τρεις σκηνές');
eq(n20, 12, 'XX: δώδεκα ενότητες');
eq(S21.length, 3, 'XXI: τρεις σκηνές');
eq(n21, 13, 'XXI: δεκατρείς ενότητες');
eq(S22.length, 3, 'XXII: τρεις σκηνές');
eq(n22, 11, 'XXII: έντεκα ενότητες');
eq(S23.length, 3, 'XXIII: τρεις σκηνές');
eq(n23, 14, 'XXIII: δεκατέσσερις ενότητες');
/* (οι σκηνές/ενότητες των πακέτων από JSON: `checks` του καθενός, §2η) */

/* ⚠️ Το `o` είναι η ΕΛΛΗΝΙΚΗ ΣΕΙΡΑ των ίδιων κομματιών. Αν δεν είναι
   μετάθεση των δεικτών, η μετάφραση χάνει ή διπλασιάζει ένα κομμάτι
   ΣΙΩΠΗΛΑ — τίποτα δεν σκάει, απλώς λείπει μια λέξη από τα ελληνικά. */
SC.forEach(function (sc) {
  sc.s.forEach(function (sn, i) {
    var tag = 'XVI ' + sc.n + '/' + (i + 1);
    sn.c.forEach(function (c, k) {
      ok(!!c.la && !!c.el && !!c.t, tag + ' κομμάτι ' + k + ': έχει λατινικά, ελληνικά ΚΑΙ σημείωση');
    });
    if (!sn.o) return;
    eq(sn.o.length, sn.c.length, tag + ': το `o` καλύπτει όλα τα κομμάτια');
    var srt = sn.o.slice().sort(function (a, b) { return a - b; });
    var perm = srt.every(function (v, k) { return v === k; });
    ok(perm, tag + ': το `o` είναι μετάθεση, δεν χάνει ούτε διπλασιάζει κομμάτι');
  });
});

/* Στα XVII τα χρώματα δένουν λατινικά με ελληνικά μέσω του `g`. Ένα `g` που
   ζει μόνο στη μια πλευρά είναι ένας δεσμός που δεν ανάβει ποτέ. */
[['XVII', S17], ['XVIII', S18], ['XIX', S19], ['XX', S20]].concat(
  AUTO.map(function (nn) { return [LIB.roman(nn), SD[nn]]; })).forEach(function (pair) {
pair[1].forEach(function (sc) {
  sc.s.forEach(function (sn, i) {
    var tag = pair[0] + ' ' + sc.n + '/' + (i + 1);
    var la = {}, gr = {};
    sn.la.forEach(function (w) {
      ok(!!w.w && !!w.d && !!w.x, tag + ' «' + w.w + '»: έχει λέξη, μετάφραση ΚΑΙ συντακτικό');
      if (w.g) la[w.g] = 1;
    });
    sn.gr.forEach(function (g) { if (g.g) gr[g.g] = 1; });
    Object.keys(gr).forEach(function (g) {
      ok(la[g] === 1, tag + ': η ομάδα ' + g + ' των ελληνικών υπάρχει και στα λατινικά');
    });
  });
});
});

/* ══ 2β · ⭐⭐ ΤΟ XVIII ΕΝΑΝΤΙ ΤΟΥ ΒΙΒΛΙΟΥ, ΟΧΙ ΤΟΥ ΕΑΥΤΟΥ ΤΟΥ ═══════════
   Ο μόνος έλεγχος που έχει σημασία σε σελίδα που έγραψα ΕΓΩ: ενώνω τις 11
   ενότητες και απαιτώ να ξαναδίνουν, γράμμα προς γράμμα, το κείμενο του
   σχολικού βιβλίου (curl στο ebooks.edu.gr, index18.htm) και τη μετάφραση
   του φυλλαδίου. Ένα χαμένο «et», ένας τόνος, ένα μακρό — σκάει εδώ.

   ⚠️ ΔΥΟ ΑΠΟΚΛΙΣΕΙΣ ΕΙΝΑΙ ΔΗΛΩΜΕΝΕΣ ΚΑΙ ΚΑΜΙΑ ΤΡΙΤΗ ΔΕΝ ΠΕΡΝΑΕΙ:
     · οι αστερίσκοι είναι παραπομπές του βιβλίου, όχι κείμενο,
     · «proximan» είναι ΤΥΠΟΓΡΑΦΙΚΟ ΤΟΥ ΒΙΒΛΙΟΥ (spelunca θηλυκό σε
       αιτιατική → proximam). Η σελίδα έχει δίκιο, το βιβλίο όχι.
   Και οι δύο επιβάλλονται ΘΕΤΙΚΑ: αν το βιβλίο πάψει να τις χρειάζεται, ο
   μετασχηματισμός γίνεται σιωπηλά no-op και θα έκρυβε πραγματική απόκλιση. */
section('2β · το XVIII λέει ό,τι λέει το βιβλίο');

var SRC18 = R('tests/latinika-lectio18.source.txt')
  .split('\n').filter(function (l) { return l.charAt(0) !== '#'; }).join('\n').trim().split('@@@');
var bookLa = SRC18[0].trim();
var sheetGr = SRC18[1].trim();

ok(bookLa.indexOf('*') > 0, 'η πηγή κρατάει τους αστερίσκους του βιβλίου (αλλιώς η αφαίρεση είναι no-op)');
ok(bookLa.indexOf('proximan') > 0, '⭐ η πηγή κρατάει το «proximan» του βιβλίου — το λάθος μένει ορατό στην πηγή');
var expectLa = bookLa.replace(/\*/g, '').replace(/proximan/g, 'proximam');

function joinPack(pack, pick) {
  return pack.map(function (sc) {
    return sc.s.map(function (u) { return pick(u).join(' '); }).join(' ');
  }).join(' ');
}
function pickLa(u) { return u.la.map(function (w) { return w.w; }); }
function pickGr(u) { return u.gr.map(function (g) { return g.t; }); }
var pageLa = joinPack(S18, pickLa);
var pageGr = joinPack(S18, pickGr);

eq(pageLa, expectLa,
  '⛔ ΤΟ ΛΑΤΙΝΙΚΟ ΤΟΥ XVIII ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΒΙΒΛΙΟΥ ΠΙΑ. Η πηγή είναι το\n' +
  '      ebooks.edu.gr (ΜΑΘΗΜΑ XVIII) — αν άλλαξε η σελίδα, έχει άδικο η σελίδα.');
eq(pageGr, sheetGr,
  '⛔ Η ΜΕΤΑΦΡΑΣΗ ΤΟΥ XVIII ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΦΥΛΛΑΔΙΟΥ ΠΙΑ. Δεν είναι δική μου\n' +
  '      μετάφραση να τη «βελτιώσω» — είναι τα λόγια του καθηγητή του.');

ok(pageLa.indexOf('proximam') > 0, '   και η ίδια η σελίδα γράφει proximam');
ok(pageLa.indexOf('*') < 0, '   και δεν κουβαλάει τους αστερίσκους του βιβλίου');

/* Η ΜΕΤΑΦΡΑΣΗ ΕΙΝΑΙ ΜΕΤΑΓΡΑΜΜΕΝΗ ΑΠΟ ΦΩΤΟΓΡΑΦΙΑ — και το λέει. Σταθερά:
   μια όμορφη σελίδα με λάθος λέξεις για Πανελλήνιες είναι χειρότερη από
   καμία σελίδα, άρα η αβεβαιότητα ΓΡΑΦΕΤΑΙ, δεν σιωπάται. */
ok(R('tests/latinika-lectio18.source.txt').indexOf('φωτογραφία') > 0,
  '⚠️ η πηγή ομολογεί ότι η μετάφραση ήρθε από φωτογραφία, όχι από αρχείο');
ok(R('latinika-lectio18.html').indexOf('ebooks.edu.gr') > 0,
  '   και η ίδια η σελίδα λέει στον αναγνώστη από πού είναι το κείμενο');

/* ══ 2γ · ⭐⭐ ΤΟ XIX ΕΝΑΝΤΙ ΤΟΥ ΒΙΒΛΙΟΥ, ΟΧΙ ΤΟΥ ΕΑΥΤΟΥ ΤΟΥ ════════════
   als-v535. Ίδια σταθ. 50: η σελίδα γράφτηκε ΕΔΩ, άρα ένα sha256 πάνω της
   δεν εγγυάται τίποτα. Το λατινικό ζει χωριστά στο
   tests/latinika-lectio19.source.txt (curl στο ebooks.edu.gr, index19.htm)
   και οι 10 ενότητες, ενωμένες, πρέπει να το ξαναδίνουν ΑΥΤΟΛΕΞΕΙ.

   ⚠️ ΔΥΟ ΑΠΟΚΛΙΣΕΙΣ ΔΗΛΩΜΕΝΕΣ, ΚΑΜΙΑ ΤΡΙΤΗ:
     · οι αστερίσκοι είναι παραπομπές του βιβλίου στις ΠΑΡΑΤΗΡΗΣΕΙΣ,
     · «coniuārvit» είναι ΤΥΠΟΓΡΑΦΙΚΟ ΤΟΥ ΒΙΒΛΙΟΥ — αντιμετάθεση δύο
       χαρακτήρων· ο τύπος του coniūro είναι coniurāvit, και έτσι τον
       τυπώνει το φυλλάδιο. Η σελίδα έχει δίκιο, το βιβλίο όχι.
   Και οι δύο επιβάλλονται ΘΕΤΙΚΑ: ένας μετασχηματισμός που δεν χτυπάει
   τίποτα είναι ένας έλεγχος που δεν ελέγχει τίποτα. */
section('2γ · το XIX λέει ό,τι λέει το βιβλίο');

var SRC19 = R('tests/latinika-lectio19.source.txt')
  .split('\n').filter(function (l) { return l.charAt(0) !== '#'; }).join('\n').trim().split('@@@');
var bookLa19 = SRC19[0].trim();
var sheetGr19 = SRC19[1].trim();

ok(bookLa19.indexOf('*') > 0, 'η πηγή του XIX κρατάει τους αστερίσκους του βιβλίου (αλλιώς η αφαίρεση είναι no-op)');
ok(bookLa19.indexOf('coniuārvit') > 0, '⭐ η πηγή κρατάει το «coniuārvit» του βιβλίου — το λάθος μένει ορατό στην πηγή');
var expectLa19 = bookLa19.replace(/\*/g, '').replace(/coniuārvit/g, 'coniurāvit');

var pageLa19 = joinPack(S19, pickLa);
var pageGr19 = joinPack(S19, pickGr);

eq(pageLa19, expectLa19,
  '⛔ ΤΟ ΛΑΤΙΝΙΚΟ ΤΟΥ XIX ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΒΙΒΛΙΟΥ ΠΙΑ. Η πηγή είναι το\n' +
  '      ebooks.edu.gr (ΜΑΘΗΜΑ XIX) — αν άλλαξε η σελίδα, έχει άδικο η σελίδα.');
eq(pageGr19, sheetGr19,
  '⛔ Η ΜΕΤΑΦΡΑΣΗ ΤΟΥ XIX ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΦΥΛΛΑΔΙΟΥ ΠΙΑ. Δεν είναι δική μου\n' +
  '      μετάφραση να τη «βελτιώσω» — είναι τα λόγια του καθηγητή του.');

ok(pageLa19.indexOf('coniurāvit') > 0, '   και η ίδια η σελίδα γράφει coniurāvit');
ok(pageLa19.indexOf('coniuārvit') < 0, '   και ΠΟΤΕ το ανακατεμένο του βιβλίου');
ok(pageLa19.indexOf('*') < 0, '   και δεν κουβαλάει τους αστερίσκους του βιβλίου');

/* Η ΑΒΕΒΑΙΟΤΗΤΑ ΓΡΑΦΕΤΑΙ, ΔΕΝ ΣΙΩΠΑΤΑΙ — και εδώ δεν είναι μόνο η μετάφραση
   που ήρθε από φωτογραφία, είναι ΚΑΙ ΤΟ ΣΥΝΤΑΚΤΙΚΟ (το χέρι του καθηγητή). */
ok(R('tests/latinika-lectio19.source.txt').indexOf('φωτογραφία') > 0,
  '⚠️ η πηγή ομολογεί ότι η μετάφραση ήρθε από φωτογραφία, όχι από αρχείο');
ok(R('tests/latinika-lectio19.source.txt').indexOf('ΣΥΝΤΑΚΤΙΚΟ') > 0,
  '⚠️ και ότι το ίδιο ισχύει για το ΣΥΝΤΑΚΤΙΚΟ των λέξεων');
ok(R('latinika-lectio19.html').indexOf('ebooks.edu.gr') > 0,
  '   και η ίδια η σελίδα λέει στον αναγνώστη από πού είναι το κείμενο');
ok(R('latinika-lectio19.html').indexOf('coniuārvit') > 0,
  '⭐ ΚΑΙ ΤΟ ΛΕΕΙ ΚΑΙ ΣΤΟΝ ΙΔΙΟ: το υποσέλιδο εξηγεί γιατί η σελίδα διαφωνεί\n' +
  '      με το βιβλίο σε μία λέξη. Μια σιωπηλή διόρθωση σε κείμενο Πανελληνίων\n' +
  '      είναι ακριβώς το πράγμα που δεν επιτρέπεται να είναι σιωπηλό.');

/* ══ 2δ · ⭐⭐ ΤΟ XXII ΕΝΑΝΤΙ ΤΟΥ ΒΙΒΛΙΟΥ, ΟΧΙ ΤΟΥ ΕΑΥΤΟΥ ΤΟΥ ═══════════
   als-v578. Σταθ. 50 για τρίτη φορά: η σελίδα γράφτηκε ΕΔΩ, άρα sha256
   πάνω της δεν εγγυάται τίποτα. Το λατινικό ζει χωριστά στο
   tests/latinika-lectio22.source.txt — curl στο **Β΄ ΤΕΥΧΟΣ**
   (8547/2708/…/indexB_22.html), ΟΧΙ στο index22.htm του Α΄ που είναι 404.

   ⚠️ ΜΙΑ ΑΠΟΚΛΙΣΗ ΔΗΛΩΜΕΝΗ, ΚΑΜΙΑ ΔΕΥΤΕΡΗ:
     · οι ΔΕΚΑ αστερίσκοι είναι παραπομπές του βιβλίου στις ΠΑΡΑΤΗΡΗΣΕΙΣ
       για την υποτακτική — και είναι ακριβώς δέκα επειδή σημαδεύουν ΚΑΘΕ
       προτρεπτική υποτακτική του κειμένου. Γι' αυτό μετριούνται, δεν
       σβήνονται απλώς.
   ⭐⭐ ΚΑΙ ΤΟ «ΔΕΝ ΒΡΕΘΗΚΕ ΤΥΠΟΓΡΑΦΙΚΟ» ΕΙΝΑΙ ΕΥΡΗΜΑ, ΟΧΙ ΠΑΡΑΛΕΙΨΗ.
   Η XVIII είχε «proximan», η XIX «coniuārvit» — δύο στη σειρά, δηλαδή
   μοτίβο. Εδώ το κείμενο διαβάστηκε λέξη-λέξη πριν καρφωθεί και η αλυσίδα
   έσπασε. Το test το δηλώνει ΘΕΤΙΚΑ (το expect δεν έχει δεύτερο replace)
   ώστε η επόμενη ενότητα να ξαναψαχτεί από την αρχή. */
section('2δ · το XXII λέει ό,τι λέει το βιβλίο');

var SRC22 = R('tests/latinika-lectio22.source.txt')
  .split('\n').filter(function (l) { return l.charAt(0) !== '#'; }).join('\n').trim().split('@@@');
var bookLa22 = SRC22[0].trim();
var sheetGr22 = SRC22[1].trim();

var stars22 = (bookLa22.match(/\*/g) || []).length;
eq(stars22, 10,
  '⭐ Η ΠΗΓΗ ΚΡΑΤΑΕΙ ΚΑΙ ΤΟΥΣ ΔΕΚΑ ΑΣΤΕΡΙΣΚΟΥΣ — ένας λιγότερος σημαίνει ότι\n' +
  '      μια προτρεπτική υποτακτική ξέφυγε, όχι ότι το βιβλίο άλλαξε στίξη.');
var expectLa22 = bookLa22.replace(/\*/g, '');

var pageLa22 = joinPack(S22, pickLa);
var pageGr22 = joinPack(S22, pickGr);

eq(pageLa22, expectLa22,
  '⛔ ΤΟ ΛΑΤΙΝΙΚΟ ΤΟΥ XXII ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΒΙΒΛΙΟΥ ΠΙΑ. Η πηγή είναι το\n' +
  '      ebooks.edu.gr (Β΄ Τεύχος, ΜΑΘΗΜΑ XXII) — αν άλλαξε η σελίδα, έχει\n' +
  '      άδικο η σελίδα.');
eq(pageGr22, sheetGr22,
  '⛔ Η ΜΕΤΑΦΡΑΣΗ ΤΟΥ XXII ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΦΥΛΛΑΔΙΟΥ ΠΙΑ. Δεν είναι δική μου\n' +
  '      μετάφραση να τη «βελτιώσω» — είναι τα λόγια του καθηγητή του.');

ok(pageLa22.indexOf('*') < 0, '   και δεν κουβαλάει τους αστερίσκους του βιβλίου');

/* ⭐ ΟΙ ΔΕΚΑ ΠΡΟΤΡΕΠΤΙΚΕΣ, ΟΝΟΜΑΣΤΙΚΑ. Είναι ΟΛΟ το μάθημα (υποτακτική
   ενεστώτα), άρα δεν αρκεί να «υπάρχει το κείμενο» — πρέπει να υπάρχει
   κάθε μία από τις δέκα, και να είναι ακριβώς αυτές που σημαδεύει το
   βιβλίο με αστερίσκο. */
var ADH = ['Imitēmur', 'Amēmus', 'pareāmus', 'consulāmus', 'neglegāmus',
           'serviāmus', 'putēmus', 'sperēmus', 'ferāmus', 'arbitrēmur'];
eq(ADH.length, stars22, '   και οι δέκα αστερίσκοι αντιστοιχούν σε δέκα ονομασμένες προτροπές');
/* ⚠️ `>= 0`, ΟΧΙ `> 0`: το «Imitēmur» είναι η ΠΡΩΤΗ λέξη του κειμένου, άρα
   κάθεται στη θέση 0 — και το `indexOf(...) > 0` το έλεγε «λείπει» δύο
   φορές. Το ίδιο λάθος στην αρχή ενός κειμένου δεν το πιάνει κανένα μάτι. */
ADH.forEach(function (v) {
  ok(bookLa22.indexOf(v + '*') >= 0, '   το βιβλίο σημαδεύει με αστερίσκο το «' + v + '»');
  ok(pageLa22.indexOf(v) >= 0, '   και η σελίδα το κρατάει καθαρό: ' + v);
});

/* ⛔ ΚΑΙ ΤΟ ΠΙΟ ΕΥΚΟΛΟ ΛΑΘΟΣ ΤΟΥ ΚΕΙΜΕΝΟΥ: «quos» ΣΤΗΝ ΑΡΧΗ ΠΕΡΙΟΔΟΥ ΕΙΝΑΙ
   ΚΥΡΙΑ ΠΡΟΤΑΣΗ (quos = eos, το λέει το λεξιλόγιο του ίδιου του βιβλίου).
   Είναι το πρώτο που γράφει με κόκκινο ο καθηγητής του πάνω δεξιά στη
   φωτογραφία — αν φύγει από τη σελίδα, φεύγει η μισή ερώτηση. */
var X22 = R('latinika-lectio22.html');
ok(X22.indexOf('quos = eos') > 0 || X22.indexOf('quos = eos') > 0,
  '⭐ η σελίδα λέει ρητά «quos = eos» — αναφορική στην αρχή περιόδου = ΚΥΡΙΑ');
ok(X22.indexOf('ΠΡΟΤΡΕΠΤΙΚΗ') > 0, '   και ονομάζει την προτρεπτική υποτακτική');
ok(X22.indexOf('ne</b>') > 0 || X22.indexOf('<b>ne</b>') > 0,
  '   και ότι η άρνησή της είναι ne, όχι non');

/* Η ΑΒΕΒΑΙΟΤΗΤΑ ΓΡΑΦΕΤΑΙ, ΔΕΝ ΣΙΩΠΑΤΑΙ — μετάφραση ΚΑΙ συντακτικό από τη
   φωτογραφία, και εδώ υπάρχει ΚΑΙ δεύτερος μάρτυρας που διαφωνεί. */
ok(R('tests/latinika-lectio22.source.txt').indexOf('φωτογραφία') > 0,
  '⚠️ η πηγή ομολογεί ότι η μετάφραση ήρθε από φωτογραφία, όχι από αρχείο');
ok(R('tests/latinika-lectio22.source.txt').indexOf('ΣΥΝΤΑΚΤΙΚΟ') > 0,
  '⚠️ και ότι το ίδιο ισχύει για το ΣΥΝΤΑΚΤΙΚΟ των λέξεων');
ok(R('tests/latinika-lectio22.source.txt').indexOf('404') > 0,
  '⭐ και ότι η παλιά διεύθυνση γυρίζει 404 — ο επόμενος δεν θα το ξαναψάξει');
ok(R('tests/latinika-lectio22.source.txt').indexOf('22.JPG') > 0,
  '⭐ και ονομάζει τον ΔΕΥΤΕΡΟ ΜΑΡΤΥΡΑ (η μετάφραση του βιβλίου, ως εικόνα)');
ok(X22.indexOf('ebooks.edu.gr') > 0,
  '   και η ίδια η σελίδα λέει στον αναγνώστη από πού είναι το κείμενο');
ok(X22.indexOf('χορεία') > 0 && X22.indexOf('δίνω μια θέση') > 0,
  '⭐⭐ ΚΑΙ ΤΟ ΛΕΕΙ ΚΑΙ ΣΤΟΝ ΙΔΙΟ: το υποσέλιδο δείχνει ΚΑΙ ΤΙΣ ΔΥΟ αποδόσεις,\n' +
  '      του φυλλαδίου και του βιβλίου, και ποια διάλεξε η σελίδα. Αν δει κάτι\n' +
  '      άλλο στο βιβλίο, πρέπει να ξέρει ότι δεν είναι λάθος — είναι επιλογή.');
ok(X22.indexOf('proximan') > 0 && X22.indexOf('coniuārvit') > 0,
  '⭐⭐ και ότι ΕΔΩ δεν βρέθηκε τυπογραφικό, ονομάζοντας τα δύο προηγούμενα —\n' +
  '      ένα «δεν βρήκα» που δεν γράφεται πουθενά μοιάζει με «δεν κοίταξα».');

/* ══ 2ε · ⭐⭐ ΤΟ XX ΕΝΑΝΤΙ ΤΟΥ ΒΙΒΛΙΟΥ, ΟΧΙ ΤΟΥ ΕΑΥΤΟΥ ΤΟΥ ════════════
   als-v593. Σταθ. 50 για τέταρτη φορά: γράφτηκε ΕΔΩ, άρα γείωση. curl στο
   Α΄ Τεύχος (index20.htm — το ΤΕΛΕΥΤΑΙΟ μάθημα του Α΄, από το XXI αρχίζει
   το Β΄ με άλλο πρόθεμα).
   ⚠️ ΜΙΑ ΑΠΟΚΛΙΣΗ ΔΗΛΩΜΕΝΗ: οι ΕΠΤΑ αστερίσκοι. Είναι επτά επειδή
   σημαδεύουν ΚΑΘΕ ΜΕΤΟΧΗ του κειμένου — μετριούνται και ονομάζονται.
   ⭐ Και ΔΕΝ βρέθηκε τυπογραφικό: το expect δεν έχει δεύτερο replace, και
   το «imperatōrem» χωρίς ā μένει ΟΠΩΣ ΤΟ ΓΡΑΦΕΙ ΤΟ ΒΙΒΛΙΟ (σήμανση, όχι
   λάθος τύπος). Αν κάποιος το «διορθώσει», σκάει εδώ. */
section('2ε · το XX λέει ό,τι λέει το βιβλίο');

var SRC20 = R('tests/latinika-lectio20.source.txt')
  .split('\n').filter(function (l) { return l.charAt(0) !== '#'; }).join('\n').trim().split('@@@');
var bookLa20 = SRC20[0].trim();
var sheetGr20 = SRC20[1].trim();

var stars20 = (bookLa20.match(/\*/g) || []).length;
eq(stars20, 7,
  '⭐ Η ΠΗΓΗ ΚΡΑΤΑΕΙ ΚΑΙ ΤΟΥΣ ΕΠΤΑ ΑΣΤΕΡΙΣΚΟΥΣ — ένας λιγότερος σημαίνει ότι\n' +
  '      μια μετοχή ξέφυγε, όχι ότι το βιβλίο άλλαξε στίξη.');
var expectLa20 = bookLa20.replace(/\*/g, '');
var pageLa20 = joinPack(S20, pickLa);
var pageGr20 = joinPack(S20, pickGr);

eq(pageLa20, expectLa20,
  '⛔ ΤΟ ΛΑΤΙΝΙΚΟ ΤΟΥ XX ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΒΙΒΛΙΟΥ ΠΙΑ. Η πηγή είναι το\n' +
  '      ebooks.edu.gr (Α΄ Τεύχος, ΜΑΘΗΜΑ XX) — αν άλλαξε η σελίδα, έχει άδικο η σελίδα.');
eq(pageGr20, sheetGr20,
  '⛔ Η ΜΕΤΑΦΡΑΣΗ ΤΟΥ XX ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΦΥΛΛΑΔΙΟΥ ΠΙΑ. Δεν είναι δική μου\n' +
  '      μετάφραση να τη «βελτιώσω» — είναι τα λόγια του καθηγητή του.');
ok(pageLa20.indexOf('*') < 0, '   και δεν κουβαλάει τους αστερίσκους του βιβλίου');
ok(pageLa20.indexOf('imperatōrem') > 0 && pageLa20.indexOf('imperātor ') > 0,
  '⭐ και κρατάει τη ΣΗΜΑΝΣΗ του βιβλίου όπως είναι (imperatōrem / imperātor)');

/* ⭐ ΟΙ ΕΠΤΑ ΜΕΤΟΧΕΣ, ΟΝΟΜΑΣΤΙΚΑ — είναι ΟΛΟ το μάθημα. Και η καθεμιά
   πρέπει να έχει ΑΝΑΛΥΣΗ ή ΧΑΡΑΚΤΗΡΙΣΜΟ στο συντακτικό της σελίδας. */
var PART = ['Exclūsus', 'exterritus', 'praetenta', 'Discurrens', 'latentem', 'extractum', 'moritūrum'];
eq(PART.length, stars20, '   και οι επτά αστερίσκοι αντιστοιχούν σε επτά ονομασμένες μετοχές');
var W20 = {};
S20.forEach(function (sc) { sc.s.forEach(function (u) { u.la.forEach(function (w) { W20[w.w] = w; }); }); });
PART.forEach(function (v) {
  ok(bookLa20.indexOf(v + '*') >= 0, '   το βιβλίο σημαδεύει με αστερίσκο το «' + v + '»');
  ok(!!W20[v] && W20[v].x.indexOf('ΜΕΤΟΧΗ') >= 0, '   και η σελίδα τη χαρακτηρίζει ως ΜΕΤΟΧΗ: ' + v);
});
/* Οι αναλύσεις του καθηγητή, αυτολεξεί από τη φωτογραφία. */
[['Exclūsus', 'postquam exclusus est'], ['Exclūsus', 'cum exclusus esset'],
 ['exterritus', 'quod exterritus est'], ['exterritus', 'quod exterritus esset'],
 ['Discurrens', 'qui discurrebat'], ['Discurrens', 'dum discurrit'],
 ['extractum', 'postquam extractus est'], ['extractum', 'cum extractus esset'],
 ['moritūrum', 'quasi is moriturus esset']].forEach(function (p) {
  ok(W20[p[0]].x.indexOf(p[1]) >= 0, '⭐ ανάλυση του καθηγητή στο «' + p[0] + '»: ' + p[1]);
});
/* ⛔ Τα πιο εύκολα λάθη του κειμένου, το καθένα στη λέξη του. */
ok(W20['cui'].x.indexOf('ΔΟΤΙΚΗ ΚΤΗΤΙΚΗ') >= 0, 'cui = δοτική κτητική (το λέει το βιβλίο)');
ok(W20['Hermaeum.'].x.indexOf('ΚΑΤΗΓΟΡΟΥΜΕΝΟ') >= 0, 'Hermaeum = κατηγορούμενο, όχι αντικείμενο');
ok(W20['latentem'].x.indexOf('ΚΑΤΗΓΟΡΗΜΑΤΙΚΗ ΜΕΤΟΧΗ') >= 0, 'latentem = κατηγορηματική μετοχή');
ok(W20['imperatōrem'].x.indexOf('ΚΑΤΗΓΟΡΟΥΜΕΝΟ ΤΟΥ ΑΝΤΙΚΕΙΜΕΝΟΥ') >= 0, 'imperatōrem = κατηγορούμενο του αντικειμένου');
ok(W20['imperātor'].x.indexOf('ΚΑΤΗΓΟΡΟΥΜΕΝΟ') >= 0 && W20['imperātor'].x.indexOf('ΟΝΟΜΑΣΤΙΚΗ') >= 0,
  'imperātor = κατηγορούμενο του υποκειμένου, σε ονομαστική');
ok(W20['rumōre'].x.indexOf('ΑΨΥΧΟ') >= 0 && W20['insidiatōribus'].x.indexOf('έμψυχο') >= 0,
  'ποιητικό αίτιο: άψυχο σκέτη αφαιρετική ≠ έμψυχο ab + αφαιρετική');
ok(W20['eius'].x.indexOf('suos') >= 0, 'eius ≠ suus — η αυτοπάθεια λέγεται ρητά');
ok(W20['miserātur.'].x.indexOf('miserabātur') >= 0 && W20['miserātur.'].x.indexOf('ΑΠΟΘΕΤΙΚΟ') >= 0,
  'miserātur = miserabātur (το βιβλίο), και αποθετικό');
ok(W20['anno'].x.indexOf('ΑΦΑΙΡΕΤΙΚΗ ΤΟΥ ΧΡΟΝΟΥ') >= 0 && W20['die'].x.indexOf('ΑΦΑΙΡΕΤΙΚΗ ΤΟΥ ΧΡΟΝΟΥ') >= 0,
  'anno / die = αφαιρετική του χρόνου');

var X20 = R('latinika-lectio20.html');
var SRCT20 = R('tests/latinika-lectio20.source.txt');
ok(SRCT20.indexOf('φωτογραφία') > 0, '⚠️ η πηγή ομολογεί ότι η μετάφραση ήρθε από φωτογραφία');
ok(SRCT20.indexOf('ΣΥΝΤΑΚΤΙΚΟ') > 0, '⚠️ και ότι το ίδιο ισχύει για το ΣΥΝΤΑΚΤΙΚΟ των λέξεων');
ok(SRCT20.indexOf('20.JPG') > 0, '⭐ και ονομάζει τον ΔΕΥΤΕΡΟ ΜΑΡΤΥΡΑ (η μετάφραση του βιβλίου, ως εικόνα)');
ok(SRCT20.indexOf('a909c5b431a25e0291454777eea0f2d47b620f166928db71d2f97290db61c2cf') > 0,
  '   και κρατάει το sha256 του κατεβάσματος του βιβλίου');
ok(X20.indexOf('ebooks.edu.gr') > 0, '   και η ίδια η σελίδα λέει από πού είναι το κείμενο');
ok(X20.indexOf('σκυθρωπό και περιδεή') > 0 && X20.indexOf('λυπημένος κι έντρομος') > 0,
  '⭐⭐ ΚΑΙ ΤΟ ΛΕΕΙ ΣΤΟΝ ΙΔΙΟ: το υποσέλιδο δείχνει ΚΑΙ ΤΙΣ ΔΥΟ αποδόσεις');
ok(X20.indexOf('proximan') > 0 && X20.indexOf('coniuārvit') > 0,
  '⭐⭐ και ότι ΕΔΩ δεν βρέθηκε τυπογραφικό, ονομάζοντας τα προηγούμενα');

/* ══ 2στ · ⭐⭐ ΤΟ XXI ΕΝΑΝΤΙ ΤΟΥ ΒΙΒΛΙΟΥ, ΟΧΙ ΤΟΥ ΕΑΥΤΟΥ ΤΟΥ ══════════
   als-v594. Β΄ Τεύχος (indexB_21.html). ΔΥΟ ΑΠΟΚΛΙΣΕΙΣ ΔΗΛΩΜΕΝΕΣ:
     · οι ΤΡΕΙΣ αστερίσκοι = οι τρεις απόλυτες αφαιρετικές,
     · ⭐ «Turn Camillus» = ΤΥΠΟΓΡΑΦΙΚΟ του βιβλίου (Tum = τότε· το m
       τυπώθηκε rn). Τρίτο του ebooks μετά το proximan και το coniuārvit.
   Και οι δύο επιβάλλονται ΘΕΤΙΚΑ: αν το βιβλίο πάψει να τις χρειάζεται, ο
   μετασχηματισμός γίνεται no-op και θα έκρυβε πραγματική απόκλιση. */
section('2στ · το XXI λέει ό,τι λέει το βιβλίο');

var SRC21 = R('tests/latinika-lectio21.source.txt')
  .split('\n').filter(function (l) { return l.charAt(0) !== '#'; }).join('\n').trim().split('@@@');
var bookLa21 = SRC21[0].trim();
var sheetGr21 = SRC21[1].trim();

var stars21 = (bookLa21.match(/\*/g) || []).length;
eq(stars21, 3, '⭐ η πηγή κρατάει τους ΤΡΕΙΣ αστερίσκους του βιβλίου (μία ανά απόλυτη αφαιρετική)');
ok(bookLa21.indexOf('Turn Camillus') >= 0,
  '⭐ η πηγή κρατάει το «Turn» του βιβλίου — το λάθος μένει ορατό στην πηγή (αλλιώς η διόρθωση είναι no-op)');
var expectLa21 = bookLa21.replace(/\*/g, '').replace(/Turn Camillus/g, 'Tum Camillus');
var pageLa21 = joinPack(S21, pickLa);
var pageGr21 = joinPack(S21, pickGr);

eq(pageLa21, expectLa21,
  '⛔ ΤΟ ΛΑΤΙΝΙΚΟ ΤΟΥ XXI ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΒΙΒΛΙΟΥ ΠΙΑ. Η πηγή είναι το\n' +
  '      ebooks.edu.gr (Β΄ Τεύχος, ΜΑΘΗΜΑ XXI) — αν άλλαξε η σελίδα, έχει άδικο η σελίδα.');
eq(pageGr21, sheetGr21,
  '⛔ Η ΜΕΤΑΦΡΑΣΗ ΤΟΥ XXI ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΦΥΛΛΑΔΙΟΥ ΠΙΑ — είναι τα λόγια του καθηγητή του.');
ok(pageLa21.indexOf('Tum Camillus') >= 0, '   και η ίδια η σελίδα γράφει «Tum»');
ok(pageLa21.indexOf('Turn') < 0, '   και ΠΟΤΕ το «Turn» του βιβλίου');
ok(pageLa21.indexOf('*') < 0, '   και δεν κουβαλάει τους αστερίσκους');

var W21 = {};
S21.forEach(function (sc) { sc.s.forEach(function (u) { u.la.forEach(function (w) { W21[w.w] = w; }); }); });
[['duce', 'duce*'], ['delētis', 'delētis*'], ['interemptis', 'interemptis*']].forEach(function (p) {
  ok(bookLa21.indexOf(p[1]) >= 0, '   το βιβλίο σημαδεύει με αστερίσκο το «' + p[0] + '»');
  ok(!!W21[p[0]] && W21[p[0]].x.indexOf('ΑΦΑΙΡΕΤΙΚΗ ΑΠΟΛΥΤΗ') >= 0, '   και η σελίδα το ονομάζει ΑΦΑΙΡΕΤΙΚΗ ΑΠΟΛΥΤΗ: ' + p[0]);
});
ok(W21['duce'].x.indexOf('ΙΔΙΟΜΟΡΦΗ') >= 0, '⭐ Brenno duce = ΙΔΙΟΜΟΡΦΗ (χωρίς μετοχή)');
ok(W21['delētis'].x.indexOf('ΝΟΘΗ') >= 0 && W21['interemptis'].x.indexOf('ΝΟΘΗ') >= 0,
  '⭐ delētis ΚΑΙ interemptis = ΝΟΘΕΣ (κανόνας του καθηγητή)');
[['duce', 'dum Brennus dux est'], ['duce', 'cum Brennus dux erat'], ['duce', 'cum Brennus dux esset'],
 ['delētis', 'postquam (Galli) legiones delevērunt'], ['delētis', 'cum (Galli) legiones delevissent'],
 ['abeuntes', 'dum abeunt'], ['abeuntes', 'cum abibant'], ['abeuntes', 'cum abirent'],
 ['absens', 'etsi aberat'], ['absens', 'licet abesset'],
 ['divīsam,', 'quae (non aequo iure) divisa erat'],
 ['appensum', 'quod appensum est'], ['appensum', 'quod appensum esset'], ['appensum', 'cum appensum esset'],
 ['rogātus', 'postquam rogatus est'], ['rogātus', 'cum rogatus esset'],
 ['diu', 'diu — diutius — diutissime']].forEach(function (p) {
  ok(W21[p[0]].x.indexOf(p[1]) >= 0, '⭐ ανάλυση του καθηγητή στο «' + p[0] + '»: ' + p[1]);
});
ok(W21['Quod'].x.indexOf('Quod = id') >= 0 && W21['quod'].x.indexOf('Αιτιολογικός σύνδεσμος') >= 0,
  '⛔ Quod (αντωνυμία = id) ≠ quod (αιτιολογικός σύνδεσμος) — λέγεται και στις δύο λέξεις');
ok(W21['quibus'].x.indexOf('quibus = eis') >= 0, 'quibus = eis (το βιβλίο)');
ok(W21['exilio'].x.indexOf('ΚΑΤΑΣΤΑΣΗΣ') >= 0 && W21['exilium,'].x.indexOf('ΚΙΝΗΣΗΣ') >= 0,
  'in exilio (κατάσταση) ≠ in exilium (κίνηση)');
ok(W21['Pisaurum'].x.indexOf('ΚΑΤΗΓΟΡΟΥΜΕΝΟ') >= 0, 'Pisaurum = κατηγορούμενο, όχι υποκείμενο');
ok(W21['omne'].x.indexOf('ΚΑΤΗΓΟΡΗΜΑΤΙΚΟΣ') >= 0, 'omne = κατηγορηματικός προσδιορισμός');
ok(W21['secūtus'].x.indexOf('ΑΠΟΘΕΤΙΚΟ') >= 0 && W21['reversus'].x.indexOf('ΗΜΙΑΠΟΘΕΤΙΚΟ') >= 0,
  'secūtus = αποθετικό, reversus = ημιαποθετικό/αποθετικό (το βιβλίο)');
ok(W21['Tum'].x.indexOf('Turn') >= 0, '⭐ και η λέξη Tum εξηγεί το τυπογραφικό του βιβλίου επιτόπου');

var X21 = R('latinika-lectio21.html');
var SRCT21 = R('tests/latinika-lectio21.source.txt');
ok(SRCT21.indexOf('φωτογραφία') > 0, '⚠️ η πηγή ομολογεί ότι η μετάφραση ήρθε από φωτογραφία');
ok(SRCT21.indexOf('ΣΥΝΤΑΚΤΙΚΟ') > 0, '⚠️ και ότι το ίδιο ισχύει για το ΣΥΝΤΑΚΤΙΚΟ');
ok(SRCT21.indexOf('21.JPG') > 0, '⭐ και ονομάζει τον ΔΕΥΤΕΡΟ ΜΑΡΤΥΡΑ');
ok(SRCT21.indexOf('19fa0e3aad656d8da907dbe765486cc665f64f1fa7d00b529a9534d17da89b07') > 0,
  '   και κρατάει το sha256 του κατεβάσματος');
ok(SRCT21.indexOf('interemisset') > 0 && X21.indexOf('δεν είναι γραμμένη στο φυλλάδιο') > 0,
  '⚠️ η ανάλυση του quibus interemptis ΔΗΛΩΝΕΤΑΙ ως παραγόμενη από τον κανόνα, όχι του φυλλαδίου');
ok(X21.indexOf('Turn Camillus') > 0 && X21.indexOf('<b>Tum</b>') > 0,
  '⭐⭐ ΚΑΙ ΤΟ ΛΕΕΙ ΣΤΟΝ ΙΔΙΟ: το υποσέλιδο εξηγεί γιατί η σελίδα διαφωνεί με το βιβλίο');
ok(X21.indexOf('με αρχηγό το Βρέννο') > 0 && X21.indexOf('αν και βρισκόταν μακριά') > 0,
  '⭐⭐ και δείχνει ΚΑΙ ΤΙΣ ΔΥΟ μεταφράσεις');

/* ══ 2ζ · ⭐⭐ ΤΟ XXIII ΕΝΑΝΤΙ ΤΟΥ ΒΙΒΛΙΟΥ, ΟΧΙ ΤΟΥ ΕΑΥΤΟΥ ΤΟΥ ══════════
   als-v596. Β΄ Τεύχος (indexB_23.html). ΜΙΑ ΑΠΟΚΛΙΣΗ ΔΗΛΩΜΕΝΗ: οι ΠΕΝΤΕ
   αστερίσκοι = οι πέντε υποτακτικές παρατατικού. ⭐ ΚΑΝΕΝΑ τυπογραφικό —
   και αυτό το «δεν βρέθηκε» επιβάλλεται ρητά, όπως στο XX/XXII.
   ⭐⭐ als-v599 (07/10/26): ΗΡΘΕ ΤΟ ΦΥΛΛΑΔΙΟ (σελ. 48, φωτογραφία). Η
   μετάφραση ΚΑΙ το συντακτικό αντικαταστάθηκαν από εκείνο — η μετάφραση
   του βιβλίου (23.JPG) έμεινε ως δεύτερος μάρτυρας στην πηγή. Το test
   απαιτεί τώρα η σελίδα να λέει ΦΥΛΛΑΔΙΟ και να ΜΗΝ ξαναγυρίσει στη
   μετάφραση του βιβλίου ή στο «δικό μου» συντακτικό. */
section('2ζ · το XXIII: λατινικά του βιβλίου, μετάφραση + συντακτικό του φυλλαδίου');

var SRCT23 = R('tests/latinika-lectio23.source.txt');
var SRC23 = SRCT23.split('\n').filter(function (l) { return l.charAt(0) !== '#'; }).join('\n').trim().split('@@@');
var bookLa23 = SRC23[0].trim();
var sheetGr23 = SRC23[1].trim();

var stars23 = (bookLa23.match(/\*/g) || []).length;
eq(stars23, 5, '⭐ η πηγή κρατάει τους ΠΕΝΤΕ αστερίσκους του βιβλίου (μία ανά υποτακτική παρατατικού)');
var expectLa23 = bookLa23.replace(/\*/g, '');
var pageLa23 = joinPack(S23, pickLa);
var pageGr23 = joinPack(S23, pickGr);
eq(pageLa23, expectLa23,
  '⛔ ΤΟ ΛΑΤΙΝΙΚΟ ΤΟΥ XXIII ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΒΙΒΛΙΟΥ ΠΙΑ. Η πηγή είναι το\n' +
  '      ebooks.edu.gr (Β΄ Τεύχος, ΜΑΘΗΜΑ XXIII) — αν άλλαξε η σελίδα, έχει άδικο η σελίδα.');
eq(pageGr23, sheetGr23,
  '⛔ Η ΜΕΤΑΦΡΑΣΗ ΤΟΥ XXIII ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΦΥΛΛΑΔΙΟΥ ΠΙΑ — είναι τα λόγια του καθηγητή του (σελ. 48).');
ok(pageLa23.indexOf('*') < 0, '   και η σελίδα δεν κουβαλάει τους αστερίσκους');
eq((sheetGr23.match(/·/g) || []).length, 4, '   οι ΤΕΣΣΕΡΙΣ άνω τελείες του φυλλαδίου μένουν (˙ → ·)');
ok(sheetGr23.indexOf('Αρρίας, ήταν') > 0, '   με το κόμμα που πρόσθεσε ο ίδιος με μπλε μετά το «Αρρίας»');
['νικούσαν και ξεσπούσαν', 'να αγνοείται από τον σύζυγο', 'να επιβιβαστεί μαζί', 'ψαράδικο καραβάκι'].forEach(function (f) {
  ok(pageGr23.indexOf(f) >= 0, '   φράση του φυλλαδίου: «' + f + '»');
});
['ήταν έτοιμα να ξεσπάσουν', 'ψαροκάικο', 'πελώριο', '(έτσι)'].forEach(function (f) {
  ok(pageGr23.indexOf(f) < 0, '⛔ η μετάφραση του ΒΙΒΛΙΟΥ δεν γύρισε: «' + f + '»');
});

var W23 = {};
S23.forEach(function (sc) { sc.s.forEach(function (u) { u.la.forEach(function (w) { W23[w.w] = w; }); }); });
[['ignorarētur', 'ignorarētur*'], ['ageret', 'ageret*'], ['vincerent', 'vincerent*'],
 ['prorumperentque,', 'prorumperentque*'], ['imponerētur.', 'imponerētur*']].forEach(function (p) {
  ok(bookLa23.indexOf(p[1]) >= 0, '   το βιβλίο σημαδεύει με αστερίσκο το «' + p[0] + '»');
  ok(!!W23[p[0]] && W23[p[0]].x.indexOf('ΥΠΟΤΑΚΤΙΚΗ') >= 0 && W23[p[0]].x.indexOf('ΠΑΡΑΤΑΤΙΚΟΥ') >= 0,
    '   και η σελίδα το ονομάζει ΥΠΟΤΑΚΤΙΚΗ ΠΑΡΑΤΑΤΙΚΟΥ: ' + p[0]);
});
ok(W23['ignorarētur'].x.indexOf('ΠΑΘΗΤΙΚΟΥ') >= 0 && W23['imponerētur.'].x.indexOf('ΠΑΘΗΤΙΚΟΥ') >= 0 &&
   W23['ageret'].x.indexOf('ΕΝΕΡΓΗΤΙΚΟΥ') >= 0, '   με τη ΦΩΝΗ τους σωστή (2 παθητικές, 3 ενεργητικές)');
/* Παρατήρηση 4 του βιβλίου, αυτολεξεί: οι τρεις δευτερεύουσες σε υποτακτική. */
ok(W23['ut'] && W23['ignorarētur'].x.indexOf('συμπερασματικ') >= 0, '⭐ ut ignorarētur = συμπερασματική (Παρατήρηση 4)');
ok(W23['quid'].x.indexOf('ΠΛΑΓΙΑ ΕΡΩΤΗΣΗ') >= 0 && W23['ageret'].x.indexOf('πλάγια ερώτηση') >= 0, '⭐ quid ageret = πλάγια ερωτηματική (Παρατήρηση 4)');
ok(W23['imponerētur.'].x.indexOf('βουλητικ') >= 0, '⭐ ut … imponerētur = βουλητική (Παρατήρηση 4)');
ok(W23['funus'] && W23['ignorarētur'].x.indexOf('funus') >= 0, '⭐ υποκείμενο του ignorarētur = funus (το λεξιλόγιο), όχι η Αρρία');
ok(W23['Huic'].x.indexOf('huic = filio') >= 0, 'huic = filio (το λεξιλόγιο)');
/* ⭐⭐ ΟΙ ΣΗΜΕΙΩΣΕΙΣ ΤΟΥ ΣΤΟ ΦΥΛΛΑΔΙΟ — όπου διαφωνούν με ό,τι είχα γράψει, νικάνε. */
ok(W23['Huic'].x.indexOf('ΔΟΤΙΚΗ ΠΡΟΣΩΠΙΚΗ ΧΑΡΙΣΤΙΚΗ') >= 0 && W23['Huic'].x.indexOf('έμμεσο αντικείμενο') < 0,
  '⭐ Huic = δοτική προσωπική χαριστική ΜΟΝΟ (φυλλάδιο)');
ok(W23['interroganti,'].x.indexOf('ΧΡΟΝΙΚΗ') < 0, '⭐ interroganti = επιθετική ΜΟΝΟ (φυλλάδιο)');
ok(W23['siccis'].x.indexOf('ΚΑΤΗΓΟΡΗΜΑΤΙΚΟΣ') >= 0, '⭐ siccis = κατηγορηματικός προσδιορισμός (φυλλάδιο)');
ok(W23['partibus'].x.indexOf('ΚΑΤΑΣΤΑΣΗΣ') >= 0, '⭐ in partibus = εμπρόθετος της κατάστασης (φυλλάδιο)');
ok(W23['Claudium'].x.indexOf('ΣΕ ΠΡΟΣΩΠΟ') >= 0, '⭐ contra Claudium = εχθρικής διάθεσης σε πρόσωπο (φυλλάδιο)');
ok(W23['suae,'].x.indexOf('ΕΜΜΕΣΗ') >= 0, '⭐ suae = έμμεση αυτοπάθεια (φυλλάδιο)');
ok(W23['cohibitae,'].x.indexOf('ΣΥΝΗΜΜΕΝΗ') >= 0 && W23['cohibitae,'].x.indexOf('quae cohibitae sunt / erant') >= 0,
  '⭐ cohibitae = επιθετική μετοχή συνημμένη, quae cohibitae sunt/erant (φυλλάδιο)');
ok(W23['orābat,'].x.indexOf('ΕΜΜΕΣΟ ΑΝΤΙΚΕΙΜΕΝΟ') >= 0, '⭐ ut … imponerētur = Ε.Α. στο orābat (φυλλάδιο)');
ok(W23['Erat'].x.indexOf('Τον χρόνο τον λέει το sum') >= 0, '⭐ ascensūrus erat: ο χρόνος από το sum (φυλλάδιο)');
ok(W23['paulo'].x.indexOf('post paulum') >= 0 && W23['quid'].x.indexOf('Quid agit puer?') >= 0,
  '⭐ paulo post = post paulum · Quid agit puer? (φυλλάδιο)');
ok(W23['«Bene'].x.indexOf('melius — optime') >= 0 && W23['libenter'].x.indexOf('libentius — libentissime') >= 0,
  '⭐ τα παραθετικά που γράφει στο φυλλάδιο');
/* Τα δύο cum, και το μόνο που τα ξεχωρίζει είναι η έγκλιση. */
var cums = [];
S23.forEach(function (sc) { sc.s.forEach(function (u) { u.la.forEach(function (w) { if (w.w === 'cum') cums.push(w.x); }); }); });
eq(cums.length, 2, 'δύο cum στο κείμενο');
ok(cums[0].indexOf('ΕΠΑΝΑΛΗΠΤΙΚΟΣ') >= 0 && cums[0].indexOf('ΟΡΙΣΤΙΚΗ') >= 0,
  '⭐⭐ cum … intraverat = ΕΠΑΝΑΛΗΠΤΙΚΟΣ, με ΟΡΙΣΤΙΚΗ');
ok(cums[1].indexOf('ΙΣΤΟΡΙΚΟΣ-ΔΙΗΓΗΜΑΤΙΚΟΣ') >= 0 && cums[1].indexOf('ΥΠΟΤΑΚΤΙΚΗ') >= 0,
  '⭐⭐ cum … vincerent = ΙΣΤΟΡΙΚΟΣ-ΔΙΗΓΗΜΑΤΙΚΟΣ, με ΥΠΟΤΑΚΤΙΚΗ');
ok(W23['intraverat,'].x.indexOf('ΥΠΕΡΣΥΝΤΕΛΙΚΟΥ') >= 0, '   intraverat = υπερσυντέλικος (προτερόχρονο)');
/* Οι λέξεις που ζητάνε οι ΑΣΚΗΣΕΙΣ του βιβλίου. */
ok(W23['vivere'].x.indexOf('ΕΙΔΙΚΟ ΑΠΑΡΕΜΦΑΤΟ') >= 0 && W23['filium'].x.indexOf('ετεροπροσωπία') >= 0,
  '⭐ vivere = ειδικό απαρέμφατο, filium = υποκείμενό του (ετεροπροσωπία)');
ok(W23['interroganti,'].x.indexOf('ΕΠΙΘΕΤΙΚΗ ΜΕΤΟΧΗ') >= 0 && W23['interroganti,'].x.indexOf('qui (persaepe) interrogābat') >= 0,
  '⭐ interroganti = επιθετική μετοχή, με ανάλυση');
ok(W23['cohibitae,'].x.indexOf('ΕΠΙΘΕΤΙΚΗ ΜΕΤΟΧΗ') >= 0 && W23['cohibitae,'].x.indexOf('quae (diu) cohibitae erant') >= 0,
  '⭐ cohibitae = επιθετική μετοχή, με ανάλυση');
ok(W23['se'].x.indexOf('ΑΜΕΣΗ') >= 0 && W23['suae,'].x.indexOf('ΠΛΑΓΙΑ ΑΥΤΟΠΑΘΕΙΑ') >= 0 && W23['eius'].x.indexOf('ΟΧΙ suus') >= 0,
  '⭐⭐ se = άμεση · suae = πλάγια αυτοπάθεια · eius = καμία');
ok(W23['occīso'].x.indexOf('ΑΦΑΙΡΕΤΙΚΗ ΑΠΟΛΥΤΗ') >= 0 && W23['occīso'].x.indexOf('postquam Scribonianus occisus est') >= 0 &&
   W23['occīso'].x.indexOf('cum Scribonianus occisus esset') >= 0, '⭐ occīso Scribōniāno = αφαιρετική απόλυτη, με τις δύο αναλύσεις');
ok(W23['Erat'].x.indexOf('ΕΝΕΡΓΗΤΙΚΗ ΠΕΡΙΦΡΑΣΤΙΚΗ') >= 0 &&
   W23['ascensūrus'].x.indexOf('ascensūri, -ae, -a erāmus, erātis, erant') >= 0, '⭐ ascensūrus erat = ενεργητική περιφραστική, και κλίνεται');
ok(W23['conduxit'].x.indexOf('conducit · conducēbat · conducet · conduxit · conduxerat · conduxerit') >= 0,
  '⭐ conduxit: η χρονική αντικατάσταση που ζητάει το βιβλίο');
/* ⚠️ το «et» υπάρχει ΔΥΟ φορές (aegrotābat et filius · dabat et paulo) — το W23 κρατάει
   το τελευταίο, άρα ο έλεγχος πάει στη ΘΕΣΗ του, στην πρώτη ενότητα. */
var et1 = S23[0].s[0].la.filter(function (w) { return w.w === 'et'; })[0];
ok(et1 && et1.x.indexOf('ΕΠΙΔΟΤΙΚΟ') >= 0, '⛔ aegrotābat et filius: et = etiam, όχι συμπλεκτικός');
ok(W23['et'].x.indexOf('Συμπλεκτικός') >= 0, '   ενώ το δεύτερο (dabat et paulo) ΕΙΝΑΙ συμπλεκτικός');
ok(W23['post'].x.indexOf('ΟΧΙ πρόθεση') >= 0 && W23['paulo'].x.indexOf('ΜΕΤΡΟΥ') >= 0, 'paulo post: επίρρημα + αφαιρετική του μέτρου');
ok(W23['Rōmam'].x.indexOf('ΧΩΡΙΣ ΠΡΟΘΕΣΗ') >= 0, 'Rōmam: κίνηση σε τόπο χωρίς πρόθεση');
['mortuus', 'egrediebātur;', 'secūta'].forEach(function (k) {
  ok(W23[k].x.indexOf('ΑΠΟΘΕΤΙΚΟ') >= 0, '⭐ αποθετικό: ' + k);
});
ok(W23['secūta'].x.indexOf('ΘΗΛΥΚΟ') >= 0, '   και το secūta είναι θηλυκό γιατί υποκείμενο είναι η Αρρία');

var X23 = R('latinika-lectio23.html');
ok(SRCT23.indexOf('e4eb65ebe22a44249d6ade79c7b9feba6c824e2e87d5be54fa8e1aef9af72747') > 0,
  '   η πηγή κρατάει το sha256 του κατεβάσματος');
ok(SRCT23.indexOf('4ee49d0238a7c24686575fa2ac154dcc063158f726dce126e2b94e401232a932') > 0 && SRCT23.indexOf('23.JPG') > 0,
  '⭐ και το sha256 της εικόνας-μετάφρασης από την οποία μεταγράφηκε');
ok(SRCT23.indexOf('Η ΜΕΤΑΦΡΑΣΗ ΕΙΝΑΙ ΤΟΥ ΦΥΛΛΑΔΙΟΥ ΤΟΥ') > 0 && SRCT23.indexOf('ΣΥΝΤΑΚΤΙΚΟ ΤΩΝ ΛΕΞΕΩΝ ΕΙΝΑΙ ΤΩΝ ΣΗΜΕΙΩΣΕΩΝ ΤΟΥ') > 0 && SRCT23.indexOf('IMG_3548') > 0,
  '⭐⭐ η πηγή λέει: μετάφραση ΚΑΙ συντακτικό του φυλλαδίου, από ποια φωτογραφία');
ok(SRCT23.indexOf('το πρόσθεσε ο ίδιος') > 0, '   και δηλώνει τη μία αλλαγή (το κόμμα του)');
ok(X23.indexOf('Η μετάφραση είναι <b>του φυλλαδίου σου</b>') > 0 && X23.indexOf('<b>οι σημειώσεις σου</b>') > 0,
  '⭐⭐ ΚΑΙ ΤΟ ΛΕΕΙ ΣΤΟΝ ΙΔΙΟ, στο υποσέλιδο της σελίδας');
ok(X23.indexOf('Η μετάφραση είναι <b>του βιβλίου</b>') < 0 && X23.indexOf('όχι από τις σημειώσεις του καθηγητή σου') < 0,
  '⛔ και η παλιά δήλωση («του βιβλίου», «όχι από τις σημειώσεις σου») έφυγε — θα ήταν πια ψέμα');
ok(SRCT23.indexOf('ΤΥΠΟΓΡΑΦΙΚΟ: ΔΕΝ ΒΡΕΘΗΚΕ') > 0 && X23.indexOf('Εδώ δεν βρέθηκε τυπογραφικό') > 0,
  '⭐⭐ το «δεν βρέθηκε τυπογραφικό» γράφεται ΚΑΙ στην πηγή ΚΑΙ στη σελίδα');
ok(X23.indexOf('proximan') > 0 && X23.indexOf('coniuārvit') > 0 && X23.indexOf('Turn') > 0,
  '   ονομάζοντας τα τρία προηγούμενα');

/* ══ 2η · ⭐⭐ ΤΑ ΠΑΚΕΤΑ ΑΠΟ JSON — ΕΝΑΝΤΙ ΤΟΥ ΒΙΒΛΙΟΥ, ΚΑΙ build === ΑΡΧΕΙΟ ══
   als-v624 → v625. Ως την v624 εδώ ζούσαν ~100 γραμμές μόνο για το XXIV. Τώρα:
     · build(lectioNN.json) === latinika-lectioNN.html, byte προς byte — κανένα
       χέρι στην HTML· το look και η μηχανή ζουν ΜΙΑ φορά στο πρότυπο,
     · οι κανόνες του tools/latinika/lib.js (βιβλίο · φυλλάδιο · m/q/n/g/f ·
       ελληνικά σε λήμμα · emoji · φακός == αστερίσκοι · study4exams),
     · τα `checks` του ίδιου του πακέτου (οι αρχικοί χρόνοι σε ΔΕΥΤΕΡΗ,
       ανεξάρτητη γραφή · τα γένη · οι σημειώσεις του, αυτολεξεί στο νόημα).
   ⛔ Τα PARTS του XXIV ΔΕΝ παράγονται από το M — μεταφέρθηκαν ΑΥΤΟΥΣΙΑ στα
   checks.parts, γραμμένα ξεχωριστά, ώστε να μην μπορούν να συμφωνήσουν με
   ένα λάθος του M «αυτόματα». */
section('2η · τα πακέτα από JSON: build === αρχείο, βιβλίο, γραμματική, checks');

var TEMPLATE = R('tools/latinika/lectio.tpl');
ok(!/@media\s*\(\s*min-width/.test(TEMPLATE), '⛔ κανένα min-width στο πρότυπο (σταθ. 51)');
ok(!/font-family:[^;]*Georgia/.test(TEMPLATE.slice(0, TEMPLATE.indexOf('</style>'))) && /--serif:"Instrument Serif",Georgia/.test(TEMPLATE),
  '   Georgia μόνο ως fallback του λατινικού serif');
ok(!/<script[^>]*\ssrc=/i.test(TEMPLATE), '⛔ το πρότυπο δεν φορτώνει κανένα <script src> (σταθ. 8)');
/* ⭐ ΓΡΑΦΙΤΗΣ (als-v770): η στρώση ζει σε ΔΕΥΤΕΡΟ μπλοκ στυλ. Ένα «</style>» γραμμένο
   μέσα σε σχόλιο CSS έκλεινε το μπλοκ νωρίς και ΟΛΟ το look χανόταν σιωπηλά (πιάστηκε
   μόνο μετρώντας το computed φόντο). Άρα: ίσα ανοίγματα/κλεισίματα, και το μπλοκ περιέχει
   ολόκληρη τη στρώση ως το τέλος του. */
(function(){
  var op = (TEMPLATE.match(/<style>/g) || []).length, cl = (TEMPLATE.match(/<\/style>/g) || []).length;
  eq(op, 2, 'ΓΡΑΦΙΤΗΣ: ακριβώς δύο μπλοκ στυλ (μηχανή + στρώση)');
  eq(cl, 2, 'ΓΡΑΦΙΤΗΣ: ακριβώς δύο κλεισίματα στυλ — κανένα κρυμμένο σε σχόλιο');
  var a2 = TEMPLATE.indexOf('<style>', TEMPLATE.indexOf('<style>') + 1), b2 = TEMPLATE.indexOf('</style>', a2);
  var blk = TEMPLATE.slice(a2, b2);
  ok(blk.indexOf('body.skin-graf{--bg:') > 0 && blk.indexOf('@media (max-width:560px)') > 0, 'ΓΡΑΦΙΤΗΣ: ολόκληρη η στρώση μέσα στο δεύτερο μπλοκ');
  ok(/<body class="skin-graf">/.test(TEMPLATE), 'ΓΡΑΦΙΤΗΣ: το body φοράει τη στρώση');
  ok(/family=Literata[^"]*family=Commissioner/.test(TEMPLATE), 'ΓΡΑΦΙΤΗΣ: φορτώνονται Literata + Commissioner (ελληνικά γλυφά)');
  ok(!/localStorage|lsSet/.test(TEMPLATE.slice(TEMPLATE.lastIndexOf('<script>'))), 'ΓΡΑΦΙΤΗΣ: το script της στρώσης δεν γράφει storage');
})();
ok(AUTO.length >= 1 && AUTO.indexOf(24) >= 0, '⭐ το XXIV είναι πακέτο από JSON (το πρώτο)');

AUTO.forEach(function (nn) {
  var P = LIB.load(nn), file = 'latinika-lectio' + nn + '.html', X = R(file), RN = LIB.roman(nn);
  eq(P.nn, nn, RN + ': το nn του JSON == το όνομα του αρχείου');
  ok(BUILD.build(P, TEMPLATE) === X,
    '⛔ ' + file + ' ≠ build(tools/latinika/lectio' + nn + '.json). Η HTML ΔΕΝ αγγίζεται με το\n' +
    '      χέρι — άλλαξε το JSON (ή το πρότυπο) και τρέξε node tools/latinika/build.js ' + nn);
  eq(JSON.stringify(SD[nn]), JSON.stringify(P.S), RN + ': το S της σελίδας == το S του JSON');
  var src = LIB.readSource(nn), s4e = LIB.loadS4e(nn);
  ok(!!s4e, RN + ': υπάρχει το πρόχειρο του study4exams (tools/latinika/lectio' + nn + '.s4e.json, fetch-s4e)');
  LIB.rules(P, { src: src, s4e: s4e }).concat(LIB.runChecks(P, X, src)).forEach(function (r) { ok(r.ok, r.msg); });
  ok(Object.keys(P.checks || {}).length > 0, RN + ': το πακέτο έχει δικά του `checks`');

  /* ⭐ «Κατά κατηγορία» (als-v626): τρέχει το ΑΛΗΘΙΝΟ catOf της σελίδας πάνω
     σε ΚΑΘΕ λήμμα — κανένα σε ομάδα «άλλα», κάθε ρήμα στη συζυγία που γράφει. */
  ok(X.indexOf('data-grp="txt"') > 0 && X.indexOf('data-grp="cat"') > 0, RN + ': ο διακόπτης «Σειρά κειμένου / Κατά κατηγορία» υπάρχει');
  var ca = X.indexOf('function catOf(L){'), cb = X.indexOf('/* ΤΕΛΟΣ ΚΑΤΗΓΟΡΙΑΣ */');
  ok(ca > 0 && cb > ca, RN + ': βρέθηκε το catOf');
  var cctx = {}; vm.createContext(cctx); vm.runInContext(X.slice(ca, cb) + '\nthis.catOf = catOf;', cctx);
  Object.keys(P.M).forEach(function (k) {
    var L = P.M[k]; if (L.p === 'x') return;
    var c = cctx.catOf(L), m;
    ok(!!c.label && !/άλλ/.test(c.label) && isFinite(c.ord), RN + ' ' + k + ': ομάδα «' + c.label + '»');
    if ((m = /^([αβγδ])΄ συζυγία/.exec(L.k)) && L.p === 'v') eq(c.label, m[1] + '΄ συζυγία', RN + ' ' + k + ': στη συζυγία του');
    if ((m = /^([αβγδε])΄ κλίση/.exec(L.k)) && L.p === 'n') eq(c.label, m[1] + '΄ κλίση', RN + ' ' + k + ': στην κλίση του');
  });
});

/* ══ 3 · ⭐⭐ ΤΑ ΝΟΥΜΕΡΑ ΤΗΣ ΣΕΙΡΑΣ ΕΙΝΑΙ ΜΕΤΡΗΜΕΝΑ ═══════════════════
   als-v587 — ΤΟ ΕΞΩΦΥΛΛΟ: η κάρτα έγινε ΣΕΙΡΑ μέσα σε ένα πλαίσιο, και
   κάθε νούμερο ζει πλέον ΔΥΟ φορές: ως `data-*` (τι διαβάζει Η ΜΗΧΑΝΗ για
   τον χάρτη και την ταινία των μετρήσεων) και ως ψηφίο με ετικέτα (τι
   διαβάζει ΑΥΤΟΣ). Αν τα δύο αποκλίνουν, η σελίδα δείχνει στον άνθρωπο
   άλλο νούμερο από αυτό που αθροίζει ο κώδικας — και κανένα από τα δύο
   δεν θα φαινόταν λάθος μόνο του. Άρα ελέγχονται ΚΑΙ ΤΑ ΔΥΟ, και τα δύο
   απέναντι στο ΠΑΚΕΤΟ.
   ⛔ ΚΑΙ Η ΕΤΙΚΕΤΑ ΕΙΝΑΙ ΤΟΥ ΠΑΚΕΤΟΥ, ΟΧΙ ΔΙΚΗ ΜΟΥ: το XVI μετράει
   «προτάσεις», τα υπόλοιπα «ενότητες» (έτσι το λέει το lede τους), και το
   XVII έχει ΣΗΜΕΙΩΣΕΙΣ — δεν έχει καν μπλοκ «παγίδες». Μια στήλη που τα
   έλεγε όλα «παγίδες» θα ήταν ωραία και ψεύτικη. */
section('3 · η βιβλιοθήκη λέει ό,τι μετράνε τα πακέτα');

var HUB = R('latinika.html');
var L16 = R('latinika-lectio16.html');
var L17 = R('latinika-lectio17.html');
var L18 = R('latinika-lectio18.html');
var L19 = R('latinika-lectio19.html');
var L20 = R('latinika-lectio20.html');
var L21 = R('latinika-lectio21.html');
var L22 = R('latinika-lectio22.html');
var L23 = R('latinika-lectio23.html');

function rowBlock(lec) {
  var i = HUB.indexOf('data-lec="' + lec + '"');
  if (i < 0) return '';
  /* als-v773: κάθε κείμενο είναι ένα <details class="lt-row"> */
  var open = HUB.lastIndexOf('<details ', i), j = HUB.indexOf('</details>', i);
  return HUB.slice(open, j);
}
function attrOf(block, name) {
  var m = new RegExp(name + '="(\\d+)"').exec(block);
  return m ? +m[1] : null;
}
/* Τα ψηφία της σειράς, κλειδωμένα στην ΕΤΙΚΕΤΑ τους — ποτέ σε θέση μέσα σε
   πίνακα: μια αναδιάταξη στηλών θα περνούσε αθόρυβα έναν έλεγχο θέσης. */
function statsOf(block) {
  var out = {}, re = /<b>(\d+)<\/b><i>([^<]+)<\/i>/g, m;
  while ((m = re.exec(block))) out[m[2]] = +m[1];
  return out;
}
function count(src, tagOpen) {
  var n = 0, i = 0;
  while ((i = src.indexOf(tagOpen, i)) >= 0) { n++; i += tagOpen.length; }
  return n;
}

var ROWS = {};
PACKS.forEach(function (pk) {
  ROWS[pk.id] = rowBlock(pk.id);
  ok(ROWS[pk.id].length > 0, 'υπάρχει σειρά για το ' + pk.file);
});

/* Οι «παγίδες» και οι «σημειώσεις» είναι χειροποίητες λίστες μέσα στα
   πακέτα — μετριούνται από ΕΚΕΙ, ποτέ από το μάτι μου (σταθ. 33). */
var traps16 = count(L16.slice(L16.indexOf('class="traps"'), L16.indexOf('class="plan"')), '<li>');
var notes17 = count(L17.slice(L17.indexOf('class="notes"'), L17.indexOf('class="foot"')), '<li>');
var traps18 = count(L18.slice(L18.indexOf('class="traps"'), L18.indexOf('class="notes"')), '<li>');
var notes18 = count(L18.slice(L18.indexOf('class="notes"'), L18.indexOf('class="foot"')), '<li>');
var traps19 = count(L19.slice(L19.indexOf('class="traps"'), L19.indexOf('class="notes"')), '<li>');
var notes19 = count(L19.slice(L19.indexOf('class="notes"'), L19.indexOf('class="foot"')), '<li>');
var traps20 = count(L20.slice(L20.indexOf('class="traps"'), L20.indexOf('class="notes"')), '<li>');
var notes20 = count(L20.slice(L20.indexOf('class="notes"'), L20.indexOf('class="foot"')), '<li>');

ok(L17.indexOf('class="traps"') < 0,
  '⭐ ΤΟ XVII ΔΕΝ ΕΧΕΙ ΚΑΝ ΜΠΛΟΚ «ΠΑΓΙΔΕΣ» — γι᾽ αυτό η σειρά του λέει\n' +
  '      «σημειώσεις». Η στήλη δεν ενοποιεί λέξεις που το υλικό ξεχωρίζει.');
ok(notes18 >= 1, 'XVIII: και το μπλοκ των σημειώσεων στέκει ακόμη (' + notes18 + ')');
ok(notes19 >= 1, 'XIX: και το μπλοκ των σημειώσεων στέκει ακόμη (' + notes19 + ')');
ok(notes20 >= 1, 'XX: και το μπλοκ των σημειώσεων στέκει (' + notes20 + ')');

function checkRow(id, scenes, units, unitWord, third, thirdWord) {
  var blk = ROWS[id], st = statsOf(blk);
  eq(st[unitWord], units, id + ': οι «' + unitWord + '» της σειράς == του πακέτου');
  eq(st['σκηνές'], scenes, id + ': οι σκηνές της σειράς == του πακέτου');
  eq(st[thirdWord], third, id + ': οι «' + thirdWord + '» της σειράς == του πακέτου');
  eq(attrOf(blk, 'data-n'), units, id + ': ⭐ και το data-n — ό,τι διαβάζει Ο ΧΑΡΤΗΣ — συμφωνεί με το ψηφίο');
  eq(attrOf(blk, 'data-sc'), scenes, id + ': ⭐ και το data-sc — ό,τι αθροίζει Η ΤΑΙΝΙΑ — συμφωνεί');
  eq(attrOf(blk, 'data-tr'), third, id + ': ⭐ και το data-tr συμφωνεί');
}
checkRow('16', SC.length,  n16, 'προτάσεις', traps16, 'παγίδες');
checkRow('17', S17.length, n17, 'ενότητες',  notes17, 'σημειώσεις');
checkRow('18', S18.length, n18, 'ενότητες',  traps18, 'παγίδες');
checkRow('19', S19.length, n19, 'ενότητες',  traps19, 'παγίδες');
checkRow('20', S20.length, n20, 'ενότητες',  traps20, 'παγίδες');
/* Τα πακέτα από JSON: παγίδες + σημειώσεις μετρημένες ΑΠΟ ΤΗ ΣΕΛΙΔΑ.
   ⚠️ Οι σημειώσεις τους είναι κάρτες με id (`<li class="nt" id="n-…">`), όχι σκέτο <li>. */
AUTO.forEach(function (nn) {
  var id = String(nn), X = R('latinika-lectio' + id + '.html');
  var tr = count(X.slice(X.indexOf('class="traps"'), X.indexOf('class="notes"')), '<li>');
  var nt = count(X.slice(X.indexOf('class="notes"'), X.indexOf('class="foot"')), '<li class="nt"');
  eq(nt, LIB.load(nn).notes.length, LIB.roman(nn) + ': οι κάρτες σημειώσεων της σελίδας == του JSON (' + nt + ')');
  checkRow(id, SD[nn].length, NS[id], 'ενότητες', tr, 'παγίδες');
});

/* ⭐⭐ ΕΝΑΣ ΑΡΙΘΜΟΣ ΑΝΑ ΚΕΙΜΕΝΟ — Ο ΑΡΙΘΜΟΣ ΤΟΥ ΒΙΒΛΙΟΥ (als-v593).
   Ως την als-v592 η σειρά είχε ΚΑΙ «I … V» (θέση στη βιβλιοθήκη) δίπλα στο
   «Lectio XVI» — δύο αριθμοί για το ίδιο κείμενο. Δική του εντολή: «θέλω εκεί
   να λέει απλά το lectio XXII». Ο μεγάλος αριθμός ΕΙΝΑΙ πλέον το id του
   πακέτου σε λατινικούς, και η θέση δεν εμφανίζεται ΠΟΥΘΕΝΑ. */
function romanOf(n) {
  var T = [[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']], o = '';
  T.forEach(function (p) { while (n >= p[0]) { o += p[1]; n -= p[0]; } });
  return o;
}
eq(romanOf(38), 'XXXVIII', 'το όργανο: 38 → XXXVIII');
eq(romanOf(49), 'XLIX', 'το όργανο: 49 → XLIX (η ύλη φτάνει ως το L)');
PACKS.forEach(function (pk) {
  var R_ = romanOf(+pk.id);
  ok(ROWS[pk.id].indexOf('<span class="rn">' + R_ + '</span>') > 0,
    pk.file + ': ο μεγάλος αριθμός της σειράς είναι ο αριθμός του ΒΙΒΛΙΟΥ (' + R_ + ')');
  ok(!/Lectio [IVXL]+ ·/.test(ROWS[pk.id]),
    pk.file + ': ⛔ καμία δεύτερη αρίθμηση στη γραμμή «Lectio …» της σειράς');
  ok(/<span class="lo">Lectio [a-z ]+<\/span>/.test(ROWS[pk.id]),
    pk.file + ': η γραμμή «Lectio» λέει το ΤΑΚΤΙΚΟ ολογράφως, όχι δεύτερο νούμερο');
});
ok(HUB.indexOf('roman(i + 1)') < 0, '⛔ η θέση στη βιβλιοθήκη (roman(i + 1)) δεν παράγεται πια');
ok(HUB.indexOf("'<div class=\"lt-mf\"><b>' + num_ + '</b>' + mFoot") > 0,
  '⭐ ο χάρτης γράφει ΕΝΑΝ αριθμό ανά ενότητα (του βιβλίου)');

/* Και το σύνολο του hero. Ένα «27» γραμμένο στο χέρι θα ξεχνιόταν με την
   τρίτη ενότητα· εδώ το πληρώνει το test την ίδια μέρα. */
var TOTAL = Object.keys(NS).reduce(function (a, k) { return a + NS[k]; }, 0);
ok(HUB.indexOf('<b>' + TOTAL + '</b> προτάσεις') > 0,
  'το hero λέει το ΑΘΡΟΙΣΜΑ των πακέτων (' + TOTAL + ')');

/* ⭐ ΚΑΙ ΟΙ ΛΕΞΕΙΣ ΤΟΥ HERO ΜΕΤΡΑΝΕ ΟΣΟ ΚΑΙ ΤΑ ΝΟΥΜΕΡΑ. Το «Τρεις ενότητες»
   έμεινε αληθινό για τρεις εκδόσεις και θα γινόταν ψέμα σιωπηλά. */
/* ⭐⭐⭐ Ο ΑΝΑΛΛΟΙΩΤΟΣ ΒΓΗΚΕ ΑΠΟ ΤΟ ΥΛΙΚΟ. Πρώτα έλεγε «όχι τρεις, τέσσερις»
   και ΞΑΝΑΣΚΑΣΕ μόλις μπήκε η πέμπτη ενότητα — δηλαδή το νούμερο ήταν
   καρφωμένο ΜΕΣΑ ΣΤΟΝ ΦΡΟΥΡΟ. Τώρα ο κανόνας είναι: «το hero λέει το
   αριθμητικό ΤΩΝ ΠΑΚΕΤΩΝ ΠΟΥ ΥΠΑΡΧΟΥΝ, και κανένα άλλο». Πρόσθεσε έκτη
   ενότητα και περνάει μόνο του.
   ⚠️ als-v587: Ο ΕΛΕΓΧΟΣ ΕΙΝΑΙ ΣΤΗ ΦΡΑΣΗ, ΟΧΙ ΣΤΟ MARKUP. Ο τίτλος του
   εξωφύλλου σπάει σε τρεις σειρές με <br>, άρα ένα σκέτο indexOf πάνω στο
   HTML θα έλεγε «λείπει» για κάτι που ο αναγνώστης ΔΙΑΒΑΖΕΙ ολόκληρο. */
/* ⚠️⚠️ ΚΑΙ ΤΟ ΞΕΓΥΜΝΩΜΑ ΘΕΛΕΙ ΟΡΙΟ. Ένα `replace(/<[^>]+>/g)` πάνω σε ΟΛΟ
   το αρχείο καταβροχθίζει κώδικα: το `first < next.arr.length` μοιάζει με
   άνοιγμα ετικέτας και σβήνει τα πάντα ως το επόμενο `>` — έφαγε ολόκληρη
   τη φράση «Και οι πέντε ενότητες κλειδωμένες» και κατηγόρησε σωστό
   περιεχόμενο (σταθ. 42/44 ξανά). Το markup ξεγυμνώνεται, το <script> ΟΧΙ. */
var CUT = HUB.lastIndexOf('<script>');
var TEXT = HUB.slice(0, CUT).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') + ' ' + HUB.slice(CUT);
/* Το αριθμητικό βγαίνει από ΤΟ ΙΔΙΟ lib που χρησιμοποιεί το wire.js. */
var ORD = {}; for (var o_ = 1; o_ <= 40; o_++) ORD[o_] = LIB.ordF(o_);
eq(ORD[9] + ' · ' + ORD[10] + ' · ' + ORD[13], 'Εννέα · Δέκα · Δεκατρείς', 'το όργανο: τα θηλυκά αριθμητικά του lib');
var WORD = ORD[PACKS.length];
ok(!!WORD, 'υπάρχει ελληνικό αριθμητικό για ' + PACKS.length + ' πακέτα (αλλιώς συμπλήρωσέ το)');
ok(TEXT.indexOf(WORD + ' ενότητες') > 0 && TEXT.indexOf(WORD.toLowerCase() + ' ενότητες') > 0,
  '   το hero λέει «' + WORD.toLowerCase() + ' ενότητες», και στον τίτλο και στο κλείσιμο');
Object.keys(ORD).forEach(function (k) {
  if (+k === PACKS.length) return;
  var w = ORD[k];
  /* ΟΛΟΚΛΗΡΗ λέξη (XXVIII, 14 πακέτα): το «Δεκατέσσερις ενότητες» περιέχει το «τέσσερις ενότητες» */
  var whole = new RegExp('(^|[^Α-Ωα-ωΆ-ώ])(' + w + '|' + w.toLowerCase() + ') ενότητες');
  ok(!whole.test(TEXT),
    '⛔ και ΔΕΝ λέει πουθενά «' + w.toLowerCase() + ' ενότητες» — είναι ' + WORD.toLowerCase());
});
ok(HUB.indexOf('Τρεις απαντήσεις') > 0,
  '⚠️ ΚΑΙ ΤΟ ΣΧΟΛΙΟ ΤΗΣ ΣΤΑΘ. 10 ΕΜΕΙΝΕ: «Τρεις απαντήσεις, όχι δύο» δεν\n' +
  '      είναι μετρητής ενοτήτων — ένα τυφλό search/replace θα το είχε φάει.');

/* ⭐ Η ΤΥΠΟΓΡΑΦΙΑ ΤΟΥ ΕΞΩΦΥΛΛΟΥ (CLAUDE.md §③). Η Instrument Serif έχει
   ΜΗΔΕΝ ελληνικά γλυφά και πέφτει στη Georgia — η αιτία του «οι τόνοι δεν
   είναι σωστοί» (als-v504). Ο φρουρός είναι αντιγραμμένος από το
   tests/homework-look.test.js §7b, όπως λέει το CLAUDE.md. */
/* als-v773 — Η ΓΛΩΣΣΑ ΤΟΥ ΒΟΗΘΗΜΑΤΟΣ ΙΣΤΟΡΙΑΣ: οι ελληνικοί τίτλοι φοράνε
   Geologica (`--f-display`, έχει ελληνικά), και η Instrument Serif (`--f-lat`)
   επιτρέπεται ΜΟΝΟ σε στοιχεία που γράφουν λατινικά γράμματα ή αριθμούς.
   Ο κατάλογος είναι ΚΛΕΙΣΤΟΣ: ένας νέος κανόνας με --f-lat πρέπει να μπει εδώ
   με λόγο, αλλιώς κοκκινίζει. */
ok(/family=Geologica/.test(HUB) && /family=IBM\+Plex\+Sans/.test(HUB) && /family=JetBrains\+Mono/.test(HUB),
  '⭐ φορτώνονται οι τρεις φωνές του βοηθήματος Ιστορίας (Geologica · IBM Plex · JetBrains Mono)');
ok(HUB.indexOf('GFS+Didot') < 0 && HUB.indexOf('--lt-gr') < 0, '   και η παλιά GFS Didot δεν φορτώνεται πια (archive/latinika.html)');
var CSS_ = HUB.slice(HUB.indexOf('<style>'), HUB.indexOf('</style>')).replace(/\/\*[\s\S]*?\*\//g, '');
[['.lt-h', 'ο τίτλος της μπάντας'], ['.lt-sec h2', 'οι κεφαλίδες ενοτήτων'],
 ['.lt-row .t', 'οι τίτλοι των κειμένων'], ['.nx-ttl span', 'ο τίτλος στο «Συνέχισε»'],
 ['.tc b', 'οι τίτλοι των καρτελών'], ['.ac b', 'οι τίτλοι «Σε όλη την ύλη»']].forEach(function (p) {
  var i = CSS_.indexOf('  ' + p[0] + '{');
  ok(i > 0 && CSS_.slice(i, CSS_.indexOf('}', i)).indexOf('var(--f-display)') > 0,
    '⛔ ' + p[1] + ' (' + p[0] + ') φοράει Geologica (--f-display), ΠΟΤΕ Instrument Serif');
});
var LAT_OK = ['.lt-logo', '.lt-mf b', '.nx-ttl b', '.nx-la', '.lt-row .rn', '.lt-open .la', '.tc .g.lat',
  '.lt-scn li i', '.nx-scn li i', '.lt-foot > span'];
var latRules = CSS_.match(/[^{}]+\{[^}]*var\(--f-lat\)[^}]*\}/g) || [];
ok(latRules.length >= LAT_OK.length, '   (βρέθηκαν ' + latRules.length + ' κανόνες με --f-lat)');
latRules.forEach(function (r) {
  var sel = r.slice(0, r.indexOf('{')).trim();
  ok(LAT_OK.indexOf(sel) >= 0, '⛔ Instrument Serif μόνο σε λατινικά/αριθμούς — «' + sel + '» είναι στον κατάλογο');
});
ok(fs.existsSync(path.join(ALS, 'archive', 'latinika.html')) &&
   R('archive/latinika.html').indexOf('GFS+Didot') > 0,
  '⭐ η προηγούμενη μορφή (als-v587, «ΤΟ ΕΞΩΦΥΛΛΟ») σώζεται στο archive/latinika.html');
/* ⚠️ Ο ΕΛΕΓΧΟΣ ΘΕΛΕΙ ΤΟ ΠΛΑΙΣΙΟ, ΟΧΙ ΤΗ ΛΕΞΗ (σταθ. 19). Ένα σκέτο
   indexOf('Georgia') θα απαγόρευε την ΙΔΙΑ ΤΗΝ ΕΞΗΓΗΣΗ στην κορυφή της
   σελίδας — που είναι ο λόγος που ξέρουμε γιατί απαγορεύεται. */
ok(!/font-family:[^;}]*Georgia/.test(HUB) && !/--[a-z-]+:[^;}]*Georgia/.test(HUB),
  '⛔ και η Georgia δεν είναι ΓΡΑΜΜΑΤΟΣΕΙΡΑ πουθενά, ούτε ως fallback');

/* ⭐ ΤΟ ΛΑΠΤΟΠ ΔΕΝ ΕΙΝΑΙ ΜΕΓΑΛΟ ΚΙΝΗΤΟ (σταθ. 51). */
ok(/\.lt-wrap\{ max-width:1180px/.test(HUB), '⭐ κέλυφος 1180px, όχι στήλη κινητού');
ok(HUB.indexOf('min-width:') >= 0, '(η σελίδα χρησιμοποιεί min-width μόνο ως ιδιότητα flex)');
ok(!/@media \([^)]*min-width/.test(HUB),
  '⛔ ΚΑΝΕΝΑ media query σε `min-width` — μετράει το VIEWPORT ενώ η στήλη\n' +
  '      ζει μέσα σε ΓΟΝΕΑ (σταθ. 51)');

/* Και ότι υπάρχει όντως πόρτα προς κάθε πακέτο. */
PACKS.forEach(function (pk) {
  ok(HUB.indexOf('href="' + pk.file + '"') > 0, 'η βιβλιοθήκη ανοίγει το ' + pk.file);
});

/* ══ 4 · Η ΜΗΧΑΝΗ ΚΛΙΣΕΩΝ ΕΦΥΓΕ — ΚΑΙ ΔΕΝ ΧΑΘΗΚΕ ════════════════════ */
section('4 · «σβήσε αυτό με τις κλίσεις» — από τη σελίδα, όχι από το repo');

/* ⚠️ Ο έλεγχος είναι στο <script src>, ΟΧΙ σε σκέτη αναφορά: το σχόλιο στην
   κορυφή της σελίδας ΠΡΕΠΕΙ να μπορεί να λέει πού πήγε η μηχανή. Ένα
   `indexOf('latin-engine.js')` θα απαγόρευε την ίδια την εξήγηση. */
ok(HUB.indexOf('src="latin-engine.js"') < 0, 'δεν φορτώνεται πια το latin-engine.js');
['ltMapBody', 'startFill', 'Κλίση ολόκληρη', 'ltWordList', 'declineNoun', 'LatinEngine'].forEach(function (gone) {
  ok(HUB.indexOf(gone) < 0, 'έφυγε από τη σελίδα: ' + gone);
});

ok(fs.existsSync(path.join(ALS, 'archive', 'latinika-drill.html')),
  '⭐ αλλά ΟΛΟΚΛΗΡΗ η παλιά σελίδα σώζεται στο archive/latinika-drill.html');
ok(R('archive/latinika-drill.html').indexOf('Κλίση ολόκληρη') > 0,
  '   και το αρχείο είναι όντως η μηχανή, όχι ένα άδειο κέλυφος');
ok(fs.existsSync(path.join(ALS, 'latin-engine.js')), 'το latin-engine.js δεν σβήστηκε');
ok(fs.existsSync(path.join(ALS, 'tests', 'latin-engine.test.js')), 'ούτε τα 137 assertions του');

/* ⚠️ ΤΟ ΠΙΟ ΕΥΚΟΛΟ ΛΑΘΟΣ ΟΛΗΣ ΤΗΣ ΑΛΛΑΓΗΣ: να φύγει η μηχανή και μαζί της,
   αθόρυβα, ο συγχρονισμός — και τα κελιά του να μείνουν ορφανά σε μία
   συσκευή. Το `lat:v1` το διαβάζουν ακόμη ladders.js, home-live.js,
   backup.html και api/mcp.js. */
ok(HUB.indexOf("appKey:'latinika'") > 0, '⭐ το appKey «latinika» συνεχίζει να συγχρονίζεται');
ok(HUB.indexOf("syncedKeys:['lat:v1']") > 0, '⭐ και το κλειδί lat:v1 μαζί του');
ok(R('ladders.js').indexOf("key: 'lat:v1'") > 0, 'το ladders.js εξακολουθεί να το διαβάζει');

/* ⛔ ΚΑΙ Η ΒΙΒΛΙΟΘΗΚΗ ΔΕΝ ΓΡΑΦΕΙ. Είναι αναγνώστης δύο ξένων κλειδιών·
   ένας αναγνώστης που γράφει είναι ακριβώς ο τρόπος που χάνεται πρόοδος. */
ok(HUB.indexOf('setItem') < 0, '⛔ η βιβλιοθήκη δεν γράφει τίποτα — κανένα setItem');

/* ══ 5 · ΤΑ ΚΛΕΙΔΙΑ ΤΩΝ ΕΝΟΤΗΤΩΝ ΜΕΝΟΥΝ ΤΟΠΙΚΑ ═════════════════════ */
section('5 · και μένουν τοπικά, επίτηδες');

eq(count(L16, 'lectio16:v1') > 0, true, 'το XVI κρατάει το δικό του κλειδί');
eq(count(L17, 'lectio17_known_v1') > 0, true, 'το XVII κρατάει το δικό του κλειδί');
eq(count(L18, 'lectio18_known_v1') > 0, true, 'το XVIII κρατάει το δικό του κλειδί');
eq(count(L19, 'lectio19_known_v1') > 0, true, 'το XIX κρατάει το δικό του κλειδί');
eq(count(L20, 'lectio20_known_v1') > 0, true, 'το XX κρατάει το δικό του κλειδί');
ok(['lectio17_known_v1', 'lectio18_known_v1', 'lectio19_known_v1', 'lectio22_known_v1'].every(function (k) { return L20.indexOf(k) < 0; }),
  '⛔ ούτε το XX — copy-paste της μηχανής του XIX, ΕΞΙ πακέτα πια στην ίδια μηχανή');
ok(L22.indexOf('lectio20_known_v1') < 0, '⛔ και το XXII δεν διαβάζει το κλειδί του XX');
eq(count(L21, 'lectio21_known_v1') > 0, true, 'το XXI κρατάει το δικό του κλειδί');
ok(['lectio17_known_v1', 'lectio18_known_v1', 'lectio19_known_v1', 'lectio20_known_v1', 'lectio22_known_v1'].every(function (k) { return L21.indexOf(k) < 0; }),
  '⛔ ούτε το XXI — copy-paste της μηχανής του XX, ΕΠΤΑ πακέτα στη βιβλιοθήκη');
ok(L20.indexOf('lectio21_known_v1') < 0 && L22.indexOf('lectio21_known_v1') < 0, '⛔ και κανένας γείτονας δεν διαβάζει το κλειδί του XXI');
eq(count(L22, 'lectio22_known_v1') > 0, true, 'το XXII κρατάει το δικό του κλειδί');
eq(count(L23, 'lectio23_known_v1') > 0, true, 'το XXIII κρατάει το δικό του κλειδί');
ok(['lectio17_known_v1', 'lectio18_known_v1', 'lectio19_known_v1', 'lectio20_known_v1', 'lectio21_known_v1', 'lectio22_known_v1'].every(function (k) { return L23.indexOf(k) < 0; }),
  '⛔ ούτε το XXIII — copy-paste της μηχανής του XXI, ΟΚΤΩ πακέτα στη βιβλιοθήκη');
ok([L17, L18, L19, L20, L21, L22].every(function (L) { return L.indexOf('lectio23_known_v1') < 0; }), '⛔ και κανένα άλλο πακέτο δεν διαβάζει το κλειδί του XXIII');
/* ⭐ Τα πακέτα από JSON: κάθε ένα με τα ΤΕΣΣΕΡΑ δικά του κλειδιά, και κανένα
   άλλο πακέτο δεν τα αγγίζει — ούτε αυτό αγγίζει ξένα (copy-paste μηχανής). */
AUTO.forEach(function (nn) {
  var RN = LIB.roman(nn), X = R('latinika-lectio' + nn + '.html'), k = 'lectio' + nn + '_known_v1';
  eq(count(X, k) > 0, true, 'το ' + RN + ' κρατάει το δικό του κλειδί');
  ['tr', 'cards', 'ui'].forEach(function (s_) {
    ok(X.indexOf("'lectio" + nn + '_' + s_ + "_v1'") > 0, '   και το lectio' + nn + '_' + s_ + '_v1');
  });
  PACKS.forEach(function (pk) {
    if (pk.id === String(nn)) return;
    ok(R(pk.file).indexOf(k) < 0, '⛔ το ' + pk.file + ' δεν διαβάζει το κλειδί του ' + RN);
    ok(X.indexOf('lectio' + pk.id + '_known_v1') < 0 && X.indexOf('lectio' + pk.id + ':v1') < 0, '⛔ ούτε το ' + RN + ' το κλειδί του ' + pk.id);
  });
  ok(HUB.indexOf(k) > 0, 'η βιβλιοθήκη ΔΙΑΒΑΖΕΙ το ' + k);
});
ok(L18.indexOf('lectio17_known_v1') < 0,
  '⛔ και ΔΕΝ κληρονόμησε το κλειδί του XVII με copy-paste — θα μοιράζονταν πρόοδο');
ok(L19.indexOf('lectio17_known_v1') < 0 && L19.indexOf('lectio18_known_v1') < 0,
  '⛔ ούτε το XIX — ΤΕΣΣΕΡΑ πακέτα μοιράζονται τώρα την ίδια μηχανή, άρα ένα\n' +
  '      ξεχασμένο κλειδί θα έδειχνε την ίδια πρόοδο σε τέσσερις κάρτες');
ok(L22.indexOf('lectio17_known_v1') < 0 && L22.indexOf('lectio18_known_v1') < 0 &&
   L22.indexOf('lectio19_known_v1') < 0,
  '⛔ ούτε το XXII — γράφτηκε με copy-paste ΤΗΣ ΜΗΧΑΝΗΣ του XIX, και ακριβώς\n' +
  '      εκεί ξεχνιέται το κλειδί: η κάρτα θα έδειχνε αληθοφανή πρόοδο που δεν\n' +
  '      έγινε ποτέ σε αυτή την ενότητα');
['lectio16:v1', 'lectio17_known_v1', 'lectio18_known_v1', 'lectio19_known_v1',
 'lectio20_known_v1', 'lectio21_known_v1', 'lectio22_known_v1', 'lectio23_known_v1'].forEach(function (k) {
  ok(HUB.indexOf(k) > 0, 'η βιβλιοθήκη ΔΙΑΒΑΖΕΙ το ' + k);
});

/* Η απόδειξη, όχι η υπόσχεση: τα δύο κλειδιά δεν εμφανίζονται πουθενά μέσα
   στη γραμμή του initCloudSync. */
var syncLine = HUB.slice(HUB.indexOf('initCloudSync({ appKey'), HUB.indexOf('initCloudSync({ appKey') + 120);
ok(syncLine.indexOf('lectio') < 0,
  '⛔ ΚΑΙ ΔΕΝ ΜΠΑΙΝΟΥΝ ΣΤΟ SYNC: το lectio16:v1 είναι πίνακας από πρωτόγονα,\n' +
  '      το mergeArray θα τα ΕΝΩΝΕ και το «μηδένισε» θα γύριζε πίσω (σταθ. 31)');

/* Και ότι το ίδιο το mergeArray όντως συμπεριφέρεται έτσι — η αιτία που
   γράφτηκε ο κανόνας, αποδεδειγμένη αντί για δηλωμένη. */
ok(R('sync.js').indexOf('allPrim') > 0,
  '   (η ένωση πρωτογόνων ζει όντως στο sync.js — γι\' αυτό ο κανόνας)');

/* ══ 6 · ⭐⭐ Η ΣΕΛΙΔΑ ΟΔΗΓΕΙΤΑΙ ΑΛΗΘΙΝΑ ═════════════════════════════
   Οι έλεγχοι 1-5 διαβάζουν ΚΕΙΜΕΝΟ. Αυτός ΤΡΕΧΕΙ το ίδιο το <script> της
   `latinika.html` μέσα σε `vm`, με ψεύτικο localStorage και ένα DOM όσο
   ακριβώς χρειάζεται. Είναι το ίδιο σχήμα με το tests/ekthesi-page.test.js
   — εκεί ήταν που βρέθηκαν δύο ζωντανά bugs που 140 πράσινα assertions
   δεν είχαν δει. Τα πράγματα που πρέπει να αποδειχθούν:
     · τα ΤΡΙΑ διαφορετικά σχήματα (πίνακας / χάρτης sN / χάρτης εισαγωγής),
     · «άδειο» και «δεν διαβάστηκε» ΔΕΝ ζωγραφίζονται ίδια (σταθ. 10),
     · χαλασμένα δεδομένα δεν γίνονται σιωπηλό μηδέν,
     · ⭐ als-v587: ο ΧΑΡΤΗΣ βάζει ΜΙΑ ΓΡΑΜΜΗ ΑΝΑ ΠΡΟΤΑΣΗ και την ανάβει
       ΣΤΗ ΣΩΣΤΗ ΘΕΣΗ — ένα `[0,3,7]` που θα ζωγράφιζε τις τρεις πρώτες θα
       ήταν απολύτως αληθοφανές και εντελώς λάθος,
     · ⭐ και η ΤΑΙΝΙΑ αθροίζει ΤΑ ΙΔΙΑ data-* που ελέγχει το §3. */
section('6 · η ίδια η σελίδα, οδηγημένη');

/* ⚠️ ΤΟ STUB ΠΡΕΠΕΙ ΝΑ ΣΥΜΠΕΡΙΦΕΡΕΤΑΙ ΣΑΝ DOM, ΟΧΙ ΣΑΝ ΑΝΤΙΚΕΙΜΕΝΟ JS:
   το πραγματικό `textContent = 15` αποθηκεύει τη ΣΥΜΒΟΛΟΣΕΙΡΑ "15". Ένα
   στείρο `{textContent:''}` κρατάει αριθμό και κάνει το test να βλέπει
   διαφορά που ο browser δεν έχει — ψεύτικο κόκκινο. */
function El() {
  var o = { innerHTML: '', className: '', _a: {}, _t: '' };
  Object.defineProperty(o, 'textContent', {
    get: function () { return this._t; },
    set: function (v) { this._t = String(v); },
    enumerable: true
  });
  o.getAttribute = function (k) { return (k in this._a) ? this._a[k] : null; };
  o.setAttribute = function (k, v) { this._a[k] = String(v); };
  return o;
}
var IDS = ['ltMap', 'ltN', 'ltSub', 'ltHead', 'stKnown', 'stKnownOf', 'stDone', 'stDoneOf',
  'stScenes', 'stTraps', 'eisPct', 'eisCnt', 'eisDash',
  'nxKind', 'nxLec', 'nxRn', 'nxTtl', 'nxDash', 'nxNext', 'nxCnt', 'nxGo', 'nxGoT'];

/* Η σειρά φτιάχνεται ΑΠΟ ΤΟ ΙΔΙΟ ΤΟ HTML της σελίδας — όχι από έναν πίνακα
   εδώ μέσα που θα μπορούσε να διαφωνήσει μαζί της. */
function makeRow(id) {
  var blk = ROWS[id], r = El();
  r._a = {
    'data-lec': id,
    'data-n': String(attrOf(blk, 'data-n')),
    'data-sc': String(attrOf(blk, 'data-sc')),
    'data-tr': String(attrOf(blk, 'data-tr')),
    'href': (/href="([^"]+)"/.exec(blk) || [])[1] || '',
    'data-href': (/data-href="([^"]+)"/.exec(blk) || [])[1] || ''
  };
  r.pct = El(); r.cnt = El(); r.dash = El(); r.nxt = El(); r.ttl = El(); r.lo = El();
  /* ⚠️ Πακέτο χωρίς σειρά (δεν τρέχτηκε wire): το §3 το λέει ήδη με βεβαίωση —
     εδώ δεν επιτρέπεται να γίνει crash που κρύβει όλα τα υπόλοιπα. */
  r.ttl.textContent = (/<span class="t">([^<]+)<\/span>/.exec(blk) || [])[1] || '';
  r.lo.textContent  = (/<span class="lo">([^<]+)<\/span>/.exec(blk) || [])[1] || '';
  r.querySelector = function (sel) {
    return sel === '.pct' ? r.pct : sel === '.cnt' ? r.cnt : sel === '.dash' ? r.dash
         : sel === '.t' ? r.ttl : sel === '.nxt' ? r.nxt : sel === '.lo' ? r.lo : null;
  };
  return r;
}

function drive(store, more) {
  if (more) more(store);
  var rows = PACKS.map(function (pk) { return makeRow(pk.id); });
  var byId = {}; IDS.forEach(function (k) { byId[k] = El(); });
  var doc = {
    querySelectorAll: function (sel) {
      return sel === '.lt-row[data-lec]' ? rows : [];
    },
    getElementById: function (id) { return byId[id] || null; }
  };
  var sandbox = {
    document: doc,
    localStorage: {
      getItem: function (k) {
        if (store[k] === '__THROW__') throw new Error('SecurityError');
        return (k in store) ? store[k] : null;
      }
    },
    setTimeout: function () { },
    requestAnimationFrame: function () { },
    window: {}
  };
  sandbox.window = sandbox;
  var src = HUB.slice(HUB.lastIndexOf('<script>') + 8, HUB.lastIndexOf('</script>'));
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  var cards = {};
  PACKS.forEach(function (pk, i) { cards[pk.id] = rows[i]; });
  return { cards: cards, els: byId, rows: rows };
}

/* Οι γραμμές του χάρτη, διαβασμένες όπως τις βλέπει το μάτι. */
function lines(html) {
  var out = [], re = /<i(?: class="([^"]*)")?><\/i>/g, m;
  while ((m = re.exec(html))) out.push(m[1] || '');
  return out;
}
function onAt(html) {
  return lines(html).map(function (c, i) { return c === 'on' ? i : -1; })
    .filter(function (i) { return i >= 0; });
}
function nowAt(html) {
  var L = lines(html);
  for (var i = 0; i < L.length; i++) if (L[i] === 'now') return i;
  return -1;
}

/* — καθαρή εγκατάσταση: τίποτα δεν ξεκίνησε — */
var A = drive({});
PACKS.forEach(function (pk) {
  eq(A.cards[pk.id].pct.textContent, 'δεν ξεκίνησε', 'άδειο ' + pk.id + ' → «δεν ξεκίνησε»');
  eq(A.cards[pk.id].pct.className, 'pct', '   και χωρίς χρώμα — το μηδέν δεν βάφεται');
});
eq(A.cards['16'].cnt.textContent, '0 / ' + n16, 'και ο μετρητής λέει 0 / ' + n16);
eq(lines(A.cards['16'].dash.innerHTML).length, n16,
  '⭐ ΠΛΗΘΟΣ = ΠΛΗΘΟΣ: μία γραμμή ανά πρόταση (' + n16 + '), όχι ένα ποσοστό');
eq(onAt(A.cards['16'].dash.innerHTML).length, 0, '   και καμία αναμμένη');
eq(nowAt(A.cards['16'].dash.innerHTML), -1,
  '   ⭐ ούτε «επόμενη» σε ενότητα που δεν ξεκίνησε — θα ήταν επινοημένη θέση');
eq(A.els.ltN.textContent, PACKS.length + ' ενότητες · ' + TOTAL + ' προτάσεις', 'ο μετρητής της ενότητας');
eq(A.els.stKnown.textContent, '0', 'η ταινία: μηδέν γνωστές');
eq(A.els.stKnown.className, '', '   ⭐ και ΑΒΑΦΤΗ — ένα κοράλλι «0» διαβάζεται επίτευγμα');
eq(A.els.stDone.textContent, '0', 'η ταινία: καμία ενότητα δεν έκλεισε');
eq(A.els.stKnownOf.textContent, '/' + TOTAL, '   και το σύνολο βγαίνει από τις σειρές');
eq(A.els.stDoneOf.textContent, '/' + PACKS.length, '   όπως και το πλήθος των ενοτήτων');

/* ⭐ Η ΤΑΙΝΙΑ ΑΘΡΟΙΖΕΙ ΤΑ ΙΔΙΑ data-* ΠΟΥ ΕΛΕΓΞΕ ΤΟ §3 — ένα δεύτερο
   άθροισμα γραμμένο με το χέρι θα διαφωνούσε σιωπηλά (σταθ. 15). */
var SUM_SC = PACKS.reduce(function (a, pk) { return a + attrOf(ROWS[pk.id], 'data-sc'); }, 0);
var SUM_TR = PACKS.reduce(function (a, pk) { return a + attrOf(ROWS[pk.id], 'data-tr'); }, 0);
eq(A.els.stScenes.textContent, String(SUM_SC), 'οι σκηνές της ταινίας == το άθροισμα των σειρών (' + SUM_SC + ')');
eq(A.els.stTraps.textContent, String(SUM_TR), 'οι παγίδες+σημειώσεις == το άθροισμα των σειρών (' + SUM_TR + ')');
ok(HUB.indexOf('παγίδες και σημειώσεις') > 0,
  '⛔ και η ΕΤΙΚΕΤΑ της λέει και τα δύο: το XVII δίνει σημειώσεις, όχι παγίδες');

/* — η κάρτα «συνέχισε» σε καθαρή εγκατάσταση — */
eq(A.els.nxKind.textContent, 'Ξεκίνα', '⭐ τίποτα δεν ξεκίνησε → λέει «ξεκίνα», όχι «συνέχισε»');
eq(A.els.nxLec.textContent, 'Lectio sexta decima · XVI', '   και δείχνει το πρώτο κείμενο, με το τακτικό ολογράφως');
eq(A.els.nxRn.textContent, 'XVI', '   ⭐ με τον αριθμό του ΒΙΒΛΙΟΥ — ποτέ πια τη θέση «I»');
eq(A.els.nxTtl.textContent, 'Η τελευταία μάχη του Καίσαρα στη Γαλατία', '   και τον τίτλο του, από την ίδια τη σειρά');
eq(A.els.nxNext.textContent, 'επόμενη: πρόταση 1', '   η επόμενη πράξη είναι η πρόταση 1');
eq(A.els.nxCnt.textContent, '0 / ' + n16, '   0 / ' + n16);
eq(A.els.nxGo.getAttribute('href'), 'latinika-lectio16.html', '   και το κουμπί πάει όντως εκεί');
ok(A.cards['16'].className.indexOf('is-next') >= 0, '   η σειρά του σημαδεύεται ως επόμενη');
eq(A.cards['16'].nxt.textContent, '— επόμενο', '   και το λέει με λέξεις');
ok(A.cards['17'].className.indexOf('is-next') < 0, '⛔ και ΜΟΝΟ αυτή — όχι δεύτερη «επόμενη»');
eq(A.els.eisPct.textContent, 'δεν ξεκίνησε', 'η εισαγωγή: δεν ξεκίνησε');
eq(A.els.eisCnt.textContent, '0 / 8', '   0 / 8 κεφάλαια');

/* — ⭐ ΤΑ ΔΥΟ ΣΧΗΜΑΤΑ. ΠΙΝΑΚΑΣ αριστερά, ΧΑΡΤΗΣ δεξιά, στην ίδια σελίδα. — */
var B = drive({
  'lectio16:v1': JSON.stringify([0, 3, 7, 15]),
  'lectio17_known_v1': JSON.stringify({ s1: true, s2: false, s5: true, s9: true }),
  'lectio18_known_v1': JSON.stringify({ s2: true, s3: true }),
  'lectio19_known_v1': JSON.stringify({ s1: true, s4: true, s7: false, s10: true }),
  'lectio20_known_v1': JSON.stringify({ s1: true, s5: false, s12: true })
}, function (st) {
  /* κάθε πακέτο από JSON: η ΠΡΩΤΗ και η ΤΕΛΕΥΤΑΙΑ ενότητα, και ένα `false` στη μέση */
  AUTO.forEach(function (nn) {
    var n = NS[String(nn)], m = {}; m.s1 = true; m['s' + Math.ceil(n / 2)] = false; m['s' + n] = true;
    st['lectio' + nn + '_known_v1'] = JSON.stringify(m);
  });
});
eq(B.cards['16'].cnt.textContent, '4 / 16', '⭐ ΠΙΝΑΚΑΣ: 4 δείκτες → 4');
eq(B.cards['17'].cnt.textContent, '3 / 11', '⭐ ΧΑΡΤΗΣ: τα `false` ΔΕΝ μετράνε → 3');
eq(B.cards['18'].cnt.textContent, '2 / 11', '⭐ και το τρίτο κλειδί μετριέται χωριστά');
eq(B.cards['19'].cnt.textContent, '3 / 10', '⭐ και το ΤΕΤΑΡΤΟ — τα `false` ξανά δεν μετράνε');
eq(B.cards['20'].cnt.textContent, '2 / 12', '⭐ και το XX — τα `false` ξανά δεν μετράνε');
eq(onAt(B.cards['20'].dash.innerHTML).join(','), '0,11', '⭐⭐ και στο XX η ΘΕΣΗ: s1 → πρώτη, s12 → τελευταία γραμμή');
eq(B.cards['23'].cnt.textContent, '2 / 14', '⭐ και το XXIII — τα `false` ξανά δεν μετράνε');
eq(onAt(B.cards['23'].dash.innerHTML).join(','), '0,13', '⭐⭐ και στο XXIII η ΘΕΣΗ: s1 → πρώτη, s14 → τελευταία γραμμή');
AUTO.forEach(function (nn) {
  var id = String(nn), n = NS[id], RN = LIB.roman(nn);
  eq(B.cards[id].cnt.textContent, '2 / ' + n, '⭐ και το ' + RN + ' — τα `false` ξανά δεν μετράνε');
  eq(onAt(B.cards[id].dash.innerHTML).join(','), '0,' + (n - 1), '⭐⭐ και στο ' + RN + ' η ΘΕΣΗ: s1 → πρώτη, s' + n + ' → τελευταία γραμμή');
});
PACKS.forEach(function (pk) {
  eq(B.cards[pk.id].pct.textContent, 'σε εξέλιξη', pk.id + ': ξεκίνησε και δεν έκλεισε → «σε εξέλιξη»');
  eq(B.cards[pk.id].pct.className, 'pct on', '   και ανάβει');
});

/* ⭐⭐ Η ΘΕΣΗ, ΟΧΙ ΜΟΝΟ ΤΟ ΠΛΗΘΟΣ. Ένας χάρτης που άναβε τις 4 ΠΡΩΤΕΣ
   γραμμές για το `[0,3,7,15]` θα έδειχνε το ίδιο νούμερο και θα έλεγε
   ψέματα για το ΠΟΥ βρίσκεται μέσα στο κείμενο — που είναι ο λόγος που
   υπάρχει ο χάρτης. */
eq(onAt(B.cards['16'].dash.innerHTML).join(','), '0,3,7,15',
  '⭐⭐ ΠΙΝΑΚΑΣ: οι αναμμένες γραμμές είναι ΑΚΡΙΒΩΣ οι δείκτες του (0-based)');
eq(onAt(B.cards['17'].dash.innerHTML).join(','), '0,4,8',
  '⭐⭐ ΧΑΡΤΗΣ: το `s1` είναι η ΠΡΩΤΗ γραμμή (1-based → 0-based), όχι η δεύτερη');
eq(nowAt(B.cards['16'].dash.innerHTML), 1,
  '⭐ και η «επόμενη» είναι η πρώτη ΑΣΒΗΣΤΗ (η 2η), όχι η επόμενη μετά την τελευταία αναμμένη');
eq(B.els.stKnown.textContent, String(14 + 2 * AUTO.length), 'η ταινία αθροίζει όλες (14 + 2 ανά πακέτο από JSON)');
eq(B.els.stKnown.className, 'hot', '   και τώρα βάφεται, γιατί δεν είναι μηδέν');
eq(B.els.stDone.textContent, '0', '   καμία δεν έκλεισε ακόμη');
eq(B.els.nxRn.textContent, 'XVI', 'η κάρτα δείχνει την ΠΡΩΤΗ ανοιχτή ενότητα');
eq(B.els.nxKind.textContent, 'Συνέχισε', '   και τώρα λέει «συνέχισε»');
eq(B.els.nxNext.textContent, 'επόμενη: πρόταση 2', '   με την πρώτη πρόταση που λείπει');

/* Ο χάρτης: πέντε ομάδες, και η καθεμιά με τον ΛΟΓΟ της ως --n. */
eq(count(B.els.ltMap.innerHTML, '<div class="lt-mg'), PACKS.length, 'ο χάρτης έχει μία ομάδα ανά ενότητα');
PACKS.forEach(function (pk) {
  ok(B.els.ltMap.innerHTML.indexOf('--n:' + attrOf(ROWS[pk.id], 'data-n')) > 0,
    '   το πλάτος της ομάδας ' + pk.id + ' είναι ΟΙ ΠΡΟΤΑΣΕΙΣ της (--n), όχι ίσο μερίδιο');
});
eq(lines(B.els.ltMap.innerHTML).length, TOTAL,
  '⭐ και όλος ο χάρτης έχει ΑΚΡΙΒΩΣ ' + TOTAL + ' γραμμές — μία ανά πρόταση');

/* ⛔ ΤΟ ΠΙΟ ΕΥΚΟΛΟ ΛΑΘΟΣ ΤΗΣ ΠΡΟΣΘΗΚΗΣ: τα XVII-XXII μοιράζονται μηχανή,
   άρα ένα copy-paste κλειδί θα έδειχνε την ΙΔΙΑ πρόοδο σε δύο σειρές και
   κανείς δεν θα το πρόσεχε — και οι δύο θα ήταν «αληθινές». */
var B2 = drive({ 'lectio17_known_v1': JSON.stringify({ s1: true, s2: true, s3: true }) });
eq(B2.cards['17'].cnt.textContent, '3 / 11', 'το XVII βλέπει το δικό του κλειδί');
eq(B2.cards['18'].cnt.textContent, '0 / 11', '⛔ και το XVIII ΔΕΝ δανείζεται την πρόοδό του');
eq(B2.cards['19'].cnt.textContent, '0 / 10', '⛔ ούτε το XIX');
eq(B2.cards['20'].cnt.textContent, '0 / 12', '⛔ ούτε το XX');
eq(B2.cards['21'].cnt.textContent, '0 / 13', '⛔ ούτε το XXI');
eq(B2.cards['22'].cnt.textContent, '0 / 11', '⛔ ούτε το XXII');
eq(B2.cards['23'].cnt.textContent, '0 / 14', '⛔ ούτε το XXIII');
eq(B2.els.nxRn.textContent, 'XVI', '   και η κάρτα δείχνει το XVI, που δεν ξεκίνησε καν');

var B3 = drive({ 'lectio19_known_v1': JSON.stringify({ s1: true, s2: true }) });
eq(B3.cards['19'].cnt.textContent, '2 / 10', 'το XIX βλέπει το δικό του κλειδί');
eq(B3.cards['17'].cnt.textContent, '0 / 11', '   και δεν το δανείζει στο XVII');
eq(B3.cards['18'].cnt.textContent, '0 / 11', '   ούτε στο XVIII');
eq(B3.cards['20'].cnt.textContent, '0 / 12', '   ούτε στο XX');
eq(B3.cards['22'].cnt.textContent, '0 / 11', '   ούτε στο XXII');

var B4 = drive({ 'lectio22_known_v1': JSON.stringify({ s1: true, s2: true, s3: true }) });
eq(B4.cards['22'].cnt.textContent, '3 / 11', 'το XXII βλέπει το δικό του κλειδί');
eq(B4.cards['17'].cnt.textContent, '0 / 11', '   και δεν το δανείζει στο XVII');
eq(B4.cards['18'].cnt.textContent, '0 / 11', '   ούτε στο XVIII');
eq(B4.cards['19'].cnt.textContent, '0 / 10', '   ούτε στο XIX');
eq(B4.cards['20'].cnt.textContent, '0 / 12', '   ούτε στο XX');

var B5 = drive({ 'lectio20_known_v1': JSON.stringify({ s1: true, s2: true, s3: true, s4: true }) });
eq(B5.cards['20'].cnt.textContent, '4 / 12', 'το XX βλέπει το δικό του κλειδί');
['17', '18', '19', '21', '22', '23'].forEach(function (id) {
  eq(B5.cards[id].cnt.textContent, '0 / ' + attrOf(ROWS[id], 'data-n'), '   και δεν το δανείζει στο ' + id);
});

/* ⛔ Και κάθε πακέτο από JSON, σε βρόχο: βλέπει ΜΟΝΟ το δικό του κλειδί, και
   κανένα άλλο δεν δανείζεται την πρόοδό του. */
AUTO.forEach(function (nn) {
  var id = String(nn), st = {}; st['lectio' + nn + '_known_v1'] = JSON.stringify({ s1: true, s2: true });
  var Bx = drive(st);
  eq(Bx.cards[id].cnt.textContent, '2 / ' + NS[id], 'το ' + LIB.roman(nn) + ' βλέπει το δικό του κλειδί');
  PACKS.forEach(function (pk) {
    if (pk.id === id) return;
    eq(Bx.cards[pk.id].cnt.textContent, '0 / ' + NS[pk.id], '   και δεν το δανείζει στο ' + pk.id);
  });
});

/* ⭐ ΚΑΙ Η ΕΙΣΑΓΩΓΗ ΕΧΕΙ ΤΟ ΔΙΚΟ ΤΗΣ, ΤΡΙΤΟ ΣΧΗΜΑ — κλειδιά που ΔΕΝ είναι
   `sN`. Ένας μετρητής που έψαχνε `sN` θα γύριζε σιωπηλό μηδέν εδώ. */
var G = drive({ 'eisagogi:v1': JSON.stringify({ a: true, g: true, d: false, z: true }) });
eq(G.els.eisPct.textContent, 'σε εξέλιξη', 'η εισαγωγή μετριέται με ΤΑ ΔΙΚΑ ΤΗΣ κλειδιά');
eq(G.els.eisCnt.textContent, '3 / 8', '   3 από 8, και τα `false` δεν μετράνε');
eq(G.els.stKnown.textContent, '0',
  '⛔ και ΔΕΝ μπαίνει στο σύνολο των προτάσεων — είναι ΑΝΑΓΝΩΣΜΑ, όχι εξάσκηση');

/* — ⛔ Η ΑΣΘΕΝΕΙΑ: κλειδωμένος δίσκος. ΔΕΝ επιτρέπεται «δεν ξεκίνησε». — */
var C = drive({
  'lectio16:v1': '__THROW__', 'lectio17_known_v1': '__THROW__',
  'lectio18_known_v1': '__THROW__', 'lectio19_known_v1': '__THROW__',
  'lectio20_known_v1': '__THROW__', 'lectio21_known_v1': '__THROW__', 'lectio23_known_v1': '__THROW__',
  'lectio22_known_v1': '__THROW__', 'eisagogi:v1': '__THROW__'
}, function (st) { AUTO.forEach(function (nn) { st['lectio' + nn + '_known_v1'] = '__THROW__'; }); });
PACKS.forEach(function (pk) {
  eq(C.cards[pk.id].pct.textContent, 'δεν διαβάστηκε', '⛔ getItem πετάει → «δεν διαβάστηκε», ΟΧΙ 0');
  eq(C.cards[pk.id].pct.className, 'pct dead', '   και ζωγραφίζεται στο ΔΙΚΟ του κανάλι');
  eq(C.cards[pk.id].cnt.textContent, '— / ' + attrOf(ROWS[pk.id], 'data-n'),
    '   και ο μετρητής λέει «—», όχι «0»');
  ok(C.cards[pk.id].dash.className.indexOf('dead') >= 0,
    '   ⭐ και ΟΙ ΠΑΥΛΙΤΣΕΣ το λένε κι αυτές — σβηστές γραμμές χωρίς σήμανση\n' +
    '         διαβάζονται «δεν ξέρεις καμία», που είναι άλλο πράγμα');
  eq(onAt(C.cards[pk.id].dash.innerHTML).length, 0, '   και καμία αναμμένη');
});
eq(C.els.stKnown.textContent, '—', '⛔ ούτε η ταινία επινοεί μηδέν');
eq(C.els.stKnown.className, 'dead', '   και το λέει στο κανάλι του σφάλματος');
eq(C.els.stDone.textContent, '—', '   το ίδιο και οι κλειστές ενότητες');
ok(C.els.ltSub.innerHTML.indexOf('Δεν μπόρεσα να διαβάσω') >= 0, '   και το λέει και το εξώφυλλο');
eq(C.els.nxKind.textContent, 'Δεν διαβάστηκε', '⛔ και η κάρτα δεν προτείνει «ξεκίνα από το XVI»');
eq(C.els.nxTtl.textContent, 'Δεν ξέρω πού έμεινες', '   το λέει με λέξεις');
eq(C.els.eisPct.textContent, 'δεν διαβάστηκε', '   και η εισαγωγή το ίδιο');
ok(C.els.ltMap.innerHTML.indexOf('lt-mg dead') > 0, '   και ο χάρτης σημαδεύει τις ομάδες του');

/* ⭐ ΚΑΙ ΤΟ ΜΕΡΙΚΟ ΣΦΑΛΜΑ ΕΧΕΙ ΔΙΚΗ ΤΟΥ ΦΩΝΗ: τέσσερις σειρές αληθινές,
   μία άγνωστη. Ένα σκέτο «όλα καλά» θα έκρυβε ότι ένα νούμερο λείπει. */
var H = drive({ 'lectio18_known_v1': '__THROW__', 'lectio16:v1': JSON.stringify([0, 1]) });
eq(H.cards['18'].pct.textContent, 'δεν διαβάστηκε', 'η μία σειρά λέει ότι δεν διαβάστηκε');
eq(H.cards['16'].cnt.textContent, '2 / 16', '   και οι υπόλοιπες μετράνε κανονικά');
ok(H.els.ltSub.innerHTML.indexOf('Κάποια κείμενα δεν διαβάστηκαν') >= 0,
  '⭐ και το εξώφυλλο το ΛΕΕΙ, αντί να δείξει ένα σύνολο που λείπει κομμάτι');

/* — σπασμένο JSON, και λάθος σχήμα στο σωστό κλειδί — */
var D = drive({
  'lectio16:v1': '{not json', 'lectio17_known_v1': JSON.stringify([1, 2, 3]),
  'lectio18_known_v1': JSON.stringify([1, 2, 3]), 'lectio19_known_v1': JSON.stringify([1, 2, 3]),
  'lectio20_known_v1': JSON.stringify([1, 2, 3]), 'lectio21_known_v1': JSON.stringify([1, 2, 3]), 'lectio23_known_v1': JSON.stringify([1, 2, 3]),
  'lectio22_known_v1': JSON.stringify([1, 2, 3]), 'eisagogi:v1': JSON.stringify([1, 2])
}, function (st) { AUTO.forEach(function (nn, i) { st['lectio' + nn + '_known_v1'] = i % 2 ? '{not json' : JSON.stringify([1, 2, 3]); }); });
eq(D.cards['16'].pct.textContent, 'δεν διαβάστηκε', 'σπασμένο JSON → «δεν διαβάστηκε»');
eq(D.cards['17'].pct.textContent, 'δεν διαβάστηκε', '⭐ ΠΙΝΑΚΑΣ σε κλειδί ΧΑΡΤΗ → «δεν διαβάστηκε», ΟΧΙ 0');
eq(D.cards['18'].pct.textContent, 'δεν διαβάστηκε', '   και στο XVIII, που μοιράζεται τον ίδιο μετρητή');
eq(D.cards['19'].pct.textContent, 'δεν διαβάστηκε', '   και στο XIX');
eq(D.cards['20'].pct.textContent, 'δεν διαβάστηκε', '   και στο XX');
eq(D.cards['21'].pct.textContent, 'δεν διαβάστηκε', '   και στο XXI');
eq(D.cards['22'].pct.textContent, 'δεν διαβάστηκε', '   και στο XXII');
eq(D.cards['23'].pct.textContent, 'δεν διαβάστηκε', '   και στο XXIII');
AUTO.forEach(function (nn) {
  eq(D.cards[String(nn)].pct.textContent, 'δεν διαβάστηκε', '   και στο ' + LIB.roman(nn) + ' (πίνακας ή σκουπίδια → «δεν διαβάστηκε», ΟΧΙ 0)');
});
eq(D.els.eisPct.textContent, 'δεν διαβάστηκε', '   και η εισαγωγή με πίνακα αντί για χάρτη');

/* — και ένα παλιό αρχείο με παραπάνω δείκτες δεν ξεχειλίζει τον χάρτη — */
var E = drive({ 'lectio16:v1': JSON.stringify([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18]) });
eq(E.cards['16'].cnt.textContent, '16 / 16', 'δεν ξεπερνάει ποτέ το σύνολο');
eq(E.cards['16'].pct.textContent, 'ολοκληρώθηκε', '   και λέει ότι έκλεισε');
eq(lines(E.cards['16'].dash.innerHTML).length, n16, '   και ο χάρτης κρατάει ' + n16 + ' γραμμές, ούτε μία παραπάνω');
eq(nowAt(E.cards['16'].dash.innerHTML), -1, '   ⛔ και καμία «επόμενη» σε ενότητα που έκλεισε');
eq(E.els.stDone.textContent, '1', '   η ταινία μετράει μία κλειστή');
eq(E.els.nxRn.textContent, 'XVII', '⭐ και η κάρτα προχωράει μόνη της στην επόμενη ανοιχτή — με τον αριθμό του ΒΙΒΛΙΟΥ');

/* — όλα κλειστά: ΤΟ ΜΟΝΟ ΣΗΜΕΙΟ ΠΟΥ ΛΕΕΙ «πέντε ενότητες» ΠΕΖΑ — */
var all16 = []; for (var z = 0; z < n16; z++) all16.push(z);
function allMap(n) { var o = {}; for (var i2 = 1; i2 <= n; i2++) o['s' + i2] = true; return o; }
var F = drive({
  'lectio16:v1': JSON.stringify(all16),
  'lectio17_known_v1': JSON.stringify(allMap(n17)),
  'lectio18_known_v1': JSON.stringify(allMap(n18)),
  'lectio19_known_v1': JSON.stringify(allMap(n19)),
  'lectio20_known_v1': JSON.stringify(allMap(n20)),
  'lectio21_known_v1': JSON.stringify(allMap(n21)),
  'lectio22_known_v1': JSON.stringify(allMap(n22)),
  'lectio23_known_v1': JSON.stringify(allMap(n23))
}, function (st) { AUTO.forEach(function (nn) { st['lectio' + nn + '_known_v1'] = JSON.stringify(allMap(NS[String(nn)])); }); });
eq(F.els.stKnown.textContent, String(TOTAL), 'όλα κλειστά → η ταινία λέει ' + TOTAL);
eq(F.els.stDone.textContent, String(PACKS.length), '   και ' + PACKS.length + ' ενότητες έκλεισαν');
eq(F.els.nxTtl.textContent, 'Και οι ' + WORD.toLowerCase() + ' ενότητες κλειδωμένες.',
  '⭐ και η κάρτα αλλάζει φωνή αντί να δείχνει κενό');
eq(F.els.nxGoT.textContent, 'Ξανά από την αρχή', '   με την επόμενη πράξη, όχι με συγχαρητήρια');
PACKS.forEach(function (pk) {
  ok(F.cards[pk.id].className.indexOf('is-next') < 0, '⛔ και καμία σειρά δεν είναι «επόμενη» (' + pk.id + ')');
});

/* ══ 7 · als-v773 — Η ΑΠΑΝΤΗΣΗ ΣΕ ΜΙΑ ΠΡΟΤΑΣΗ + ΤΑ ΧΡΩΜΑΤΑ ΤΩΝ ΚΟΥΤΙΩΝ ══
   Όπως η αρχική του βοηθήματος Ιστορίας («Το Κεφάλαιο 1 είναι ολόκληρο…»):
   βγαίνει ΜΟΝΟ από ό,τι διαβάστηκε. Οι σειρές συνεχόμενων αριθμών γίνονται
   «XVIII–XX», και ένα κείμενο που δεν διαβάστηκε δεν μπαίνει σε καμία λίστα. */
section('7 · η απάντηση της μπάντας και τα χρώματα');
var LAST = LIB.roman(+PACKS[PACKS.length - 1].id);
/* XXXI: οι αριθμοί ΔΕΝ είναι πάντα συνεχόμενοι (το XXX έλειπε όταν μπήκε το XXXI) — οι «σειρές» που περιμένουμε
   βγαίνουν από τα ΠΡΑΓΜΑΤΙΚΑ πακέτα. Χωρίς τρύπα δίνει ακριβώς τις παλιές προτάσεις («XVII–' + LAST + '»). */
var PNUMS = PACKS.map(function (p) { return +p.id; }).sort(function (a, b) { return a - b; });
function OFF(skip) {
  var l = PNUMS.filter(function (n) { return skip.indexOf(n) < 0; }), o = [], s0 = 0;
  for (var k = 1; k <= l.length; k++) if (k === l.length || l[k] !== l[k - 1] + 1) { o.push(k - 1 > s0 ? LIB.roman(l[s0]) + '–' + LIB.roman(l[k - 1]) : LIB.roman(l[s0])); s0 = k; }
  return o.length < 2 ? o.join('') : o.slice(0, -1).join(', ') + ' και ' + o[o.length - 1];
}
ok(A.els.ltSub.innerHTML.indexOf('Δεν έχεις ξεκινήσει ακόμα') === 0, 'άδειο → «Δεν έχεις ξεκινήσει ακόμα»');
ok(A.els.ltSub.innerHTML.indexOf('<b>XVI</b>') > 0, '   και δείχνει το πρώτο κείμενο (XVI)');
eq(E.els.ltSub.innerHTML, 'Το <b>XVI είναι ολόκληρο</b>. Τα ' + OFF([16]) + ' δεν έχουν ξεκινήσει.',
  '⭐ ένα κλειστό → «Το XVI είναι ολόκληρο. Τα XVII–' + LAST + ' δεν έχουν ξεκινήσει.»');
var J = drive({ 'lectio16:v1': JSON.stringify(all16), 'lectio17_known_v1': JSON.stringify({ s1: true, s2: true }),
  'lectio21_known_v1': JSON.stringify({ s1: true }) });
eq(J.els.ltSub.innerHTML,
  'Το <b>XVI είναι ολόκληρο</b>. Στο XVII μένουν <b>9 από 11</b> και στο XXI <b>' + (NS['21'] - 1) + ' από ' + NS['21'] + '</b>. Τα ' + OFF([16, 17, 21]) + ' δεν έχουν ξεκινήσει.',
  '⭐⭐ μικτό: ολόκληρο · μένουν (με πραγματικά νούμερα) · σειρές «XVIII–XX και XXII–…»');
ok(F.els.ltSub.innerHTML.indexOf('Όλα τα κείμενα είναι ολόκληρα') > 0, 'όλα κλειστά → «Όλα τα κείμενα είναι ολόκληρα»');
eq(H.els.ltSub.innerHTML, '<span class="dead">Κάποια κείμενα δεν διαβάστηκαν σε αυτή τη συσκευή</span> — στον χάρτη τους λείπει ο αριθμός. ' +
  'Στο XVI μένουν <b>14 από 16</b>. Τα ' + OFF([16, 18]) + ' δεν έχουν ξεκινήσει.',
  '⛔⭐ το κείμενο που δεν διαβάστηκε (XVIII) ΔΕΝ λέγεται «δεν ξεκίνησε» — η σειρά σπάει γύρω του');
ok(J.cards['16'].className.indexOf('is-full') >= 0, 'το ολόκληρο κουτί παίρνει is-full (πράσινο σήμα)');
ok(J.cards['17'].className.indexOf('is-on') >= 0, 'το ξεκινημένο παίρνει is-on (τιρκουάζ)');
ok(J.cards['18'].className.indexOf('is-on') < 0 && J.cards['18'].className.indexOf('is-full') < 0, '   ⭐ και το μηδέν δεν βάφεται');
ok(J.cards['17'].open === true, '⭐ το «επόμενο» κουτί ανοίγει μόνο του');
ok(!J.cards['16'].open, '   και ΜΟΝΟ αυτό');
eq(J.els.nxGo.getAttribute('href'), 'latinika-lectio17.html', '   και το κουμπί «Συνέχισε» πάει στο data-href του');
ok(J.els.ltMap.innerHTML.indexOf('<div class="lt-mg full"') >= 0, 'στον χάρτη το ολόκληρο κείμενο είναι πράσινο (full)');
eq(count(J.els.ltMap.innerHTML, '<div class="lt-vg"'), 2, '⭐ ο χάρτης χωρίζεται σε δύο τεύχη');
ok(J.els.ltMap.innerHTML.indexOf('Α΄ τεύχος') > 0 && J.els.ltMap.innerHTML.indexOf('Β΄ τεύχος') > 0, '   με τις ετικέτες τους');

/* ⭐ Το wire.js γράφει τις σειρές XXI+: κάθε μία έχει την ΑΡΧΗ ΤΟΥ ΚΕΙΜΕΝΟΥ αυτολεξεί
   από το JSON, τις σκηνές του με τη σειρά, και τις τέσσερις καρτέλες με το σωστό #hash. */
AUTO.forEach(function (nn) {
  var id = String(nn), blk = ROWS[id], P_ = LIB.load(nn), file = 'latinika-lectio' + id + '.html';
  var la = P_.S[0].s[0].la.map(function (w) { return w.w; }).join(' ');
  ok(blk.indexOf('<span class="la">' + la + '</span>') > 0, LIB.roman(nn) + ': η αρχή του κειμένου == η 1η ενότητα του JSON');
  var scn = P_.S.map(function (sc, i) { return '<li><i>' + LIB.roman(i + 1) + '</i><span>' + sc.title + '</span></li>'; }).join('');
  ok(blk.indexOf('<ol class="scn">' + scn + '</ol>') > 0, '   οι σκηνές του, με τη σειρά');
  ['keimeno', 'grammatiki', 'simeioseis', 'kartes'].forEach(function (h) {
    ok(blk.indexOf('href="' + file + '#' + h + '"') > 0, '   η καρτέλα #' + h);
  });
  ok(blk.indexOf('data-href="' + file + '"') > 0, '   και το data-href για το «Συνέχισε»');
});
/* ⭐ Τα νούμερα των καρτών «Σε όλη την ύλη» ΜΕΤΡΙΟΥΝΤΑΙ (η als-v587 έλεγε «7 κείμενα»
   και «156 ρήματα · XVI–XXVII» ενώ είχαν γίνει 14 και 173 — σταθ. 33 ξανά). */
var SYN = R('latinika-syntaxi.html'), synN = (/var TEXTS = \[\n([\s\S]*?)\n\];/.exec(SYN)[1].match(/file:'/g) || []).length;
ok(HUB.indexOf('<span class="g" id="synN">' + synN + '</span>') > 0, '«Σύνταξε μόνος σου» λέει ' + synN + ' κείμενα, όσα έχει το TEXTS της');
/* 30/11/26: η σελίδα των αρχικών = η μακέτα με ΟΛΑ τα κείμενα· η κάρτα λέει ΠΟΣΑ ρήματα,
   ΠΟΣΑ κείμενα, ως ΠΟΙΟ, και ΠΟΣΕΣ ασκήσεις — μετρημένα ΑΠΟ ΤΗ ΣΕΛΙΔΑ, όχι αντιγραμμένα. */
var ARX = R('latinika-archikoi.html'), ARXD = new Function(ARX.slice(ARX.lastIndexOf('<script>') + 8).split('const LIVE')[0] + '; return {DATA:DATA, TARGETS:TARGETS};')();
var arxNs = ARXD.DATA.TEXTS.map(function (t) { return t.n; }), arxLast = LIB.roman(Math.max.apply(null, arxNs));
var arxLem = Object.keys(ARXD.DATA.LEX).length, arxEx = Object.keys(ARXD.TARGETS).reduce(function (a, k) { return a + ARXD.TARGETS[k].length; }, 0);
ok(HUB.indexOf('<span class="g">' + arxLem + '</span>') > 0 && HUB.indexOf('Τα ' + arxLem + ' ρήματα των ' + arxNs.length + ' κειμένων XVI–' + arxLast + ':') > 0 && HUB.indexOf('με ' + arxEx + ' ασκήσεις.') > 0,
  '«Αρχικοί χρόνοι» λέει ' + arxLem + ' ρήματα · ' + arxNs.length + ' κείμενα XVI–' + arxLast + ' · ' + arxEx + ' ασκήσεις, όσα έχει η σελίδα του');
ok(R('tools/latinika/lectio.tpl').indexOf("['keimeno','grammatiki','simeioseis','kartes'].includes(h0)") > 0,
  '   (το πακέτο ανοίγει όντως την καρτέλα από το #hash)');

console.log('\n  ' + pass + ' πέρασαν, ' + fail + ' απέτυχαν\n');
if (fail) process.exit(1);
