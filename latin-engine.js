/* latin-engine.js — Λατινικά morphology, als-v449.
 *
 * WHY THIS FILE EXISTS SEPARATELY FROM latinika.html
 * Latin morphology is the one thing in this app that is fully deterministic:
 * given a lemma, its genitive (or its four principal parts) and a pattern id,
 * every form is computable. That makes it testable — and it MUST be tested,
 * because a generator that emits a wrong form teaches Alex a wrong form with
 * total confidence. So the rules live here, in a DOM-free module that
 * tests/latin-engine.test.js checks against hand-verified paradigms.
 *
 * THE SAFETY CONTRACT (three rules, do not weaken any of them):
 *   1. A pattern is drillable only if it appears in VERIFIED — and a pattern
 *      only gets into VERIFIED once the test file holds a full hand-checked
 *      paradigm for it. Adding a pattern without its table fails the suite.
 *   2. Irregular verbs are never generated. They are literal tables (IRREGULAR).
 *   3. Reverse-identification questions ("hostium — τι είναι;") are only ever
 *      built from forms that are UNIQUE inside their own paradigm. fugae is
 *      gen.sg AND dat.sg AND nom.pl AND voc.pl, so asking it has no single
 *      right answer. uniqueForms() is what stops the app marking him wrong
 *      for an answer that is in fact correct.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LatinEngine = api;
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var CASES = ['nom', 'gen', 'dat', 'acc', 'voc', 'abl'];
  var NUMBERS = ['sg', 'pl'];
  var TENSES = ['pres', 'impf', 'fut', 'perf', 'plup', 'futp'];
  var VOICES = ['act', 'pass'];

  var CASE_EL = { nom: 'ονομαστική', gen: 'γενική', dat: 'δοτική', acc: 'αιτιατική', voc: 'κλητική', abl: 'αφαιρετική' };
  var CASE_SHORT = { nom: 'ονομ.', gen: 'γεν.', dat: 'δοτ.', acc: 'αιτ.', voc: 'κλητ.', abl: 'αφαιρ.' };
  var NUM_EL = { sg: 'ενικού', pl: 'πληθυντικού' };
  var NUM_SHORT = { sg: 'εν.', pl: 'πληθ.' };
  var TENSE_EL = {
    pres: 'ενεστώτα', impf: 'παρατατικού', fut: 'μέλλοντα',
    perf: 'παρακειμένου', plup: 'υπερσυντελίκου', futp: 'συντ. μέλλοντα'
  };
  var TENSE_SHORT = { pres: 'ΕΝΣ', impf: 'ΠΡΤ', fut: 'ΜΕΛ', perf: 'ΠΡΚ', plup: 'ΥΠΡ', futp: 'ΣΜΛ' };
  var VOICE_EL = { act: 'ενεργητικής', pass: 'παθητικής' };
  var PERSON_EL = ['α΄ ενικό', 'β΄ ενικό', 'γ΄ ενικό', 'α΄ πληθυντικό', 'β΄ πληθυντικό', 'γ΄ πληθυντικό'];
  var PERSON_LAT = ['ego', 'tu', 'is', 'nos', 'vos', 'ii'];

  /* ══════════════════════════════════════════════════════════════════
     ΟΥΣΙΑΣΤΙΚΑ
     Each pattern lists sg then pl in CASES order. A null means "the form is
     the lemma itself" (3rd-declension nominatives, 2nd-declension -er), which
     is exactly where a rule cannot predict the nominative from the stem.
     ══════════════════════════════════════════════════════════════════ */
  var NOUN_PATTERNS = {
    n1:     { decl: 1, gender: 'f', cut: 2,  label: 'Α΄ κλίση',
              sg: ['a', 'ae', 'ae', 'am', 'a', 'a'],
              pl: ['ae', 'arum', 'is', 'as', 'ae', 'is'] },
    n2m:    { decl: 2, gender: 'm', cut: 1,  label: 'Β΄ κλίση · αρσ.',
              sg: ['us', 'i', 'o', 'um', 'e', 'o'],
              pl: ['i', 'orum', 'is', 'os', 'i', 'is'] },
    n2er:   { decl: 2, gender: 'm', cut: 1,  label: 'Β΄ κλίση · αρσ. σε -er',
              sg: [null, 'i', 'o', 'um', null, 'o'],
              pl: ['i', 'orum', 'is', 'os', 'i', 'is'] },
    n2n:    { decl: 2, gender: 'n', cut: 1,  label: 'Β΄ κλίση · ουδ.',
              sg: ['um', 'i', 'o', 'um', 'um', 'o'],
              pl: ['a', 'orum', 'is', 'a', 'a', 'is'] },
    n3mf:   { decl: 3, gender: 'm', cut: 2,  label: 'Γ΄ κλίση · περιττοσύλλαβο',
              sg: [null, 'is', 'i', 'em', null, 'e'],
              pl: ['es', 'um', 'ibus', 'es', 'es', 'ibus'] },
    n3mfi:  { decl: 3, gender: 'm', cut: 2,  label: 'Γ΄ κλίση · ισοσύλλαβο',
              sg: [null, 'is', 'i', 'em', null, 'e'],
              pl: ['es', 'ium', 'ibus', 'es', 'es', 'ibus'],
              alt: { 'pl.acc': 'is' } },
    n3n:    { decl: 3, gender: 'n', cut: 2,  label: 'Γ΄ κλίση · ουδ.',
              sg: [null, 'is', 'i', null, null, 'e'],
              pl: ['a', 'um', 'ibus', 'a', 'a', 'ibus'] },
    n3ni:   { decl: 3, gender: 'n', cut: 2,  label: 'Γ΄ κλίση · ουδ. καθαρό -i',
              sg: [null, 'is', 'i', null, null, 'i'],
              pl: ['ia', 'ium', 'ibus', 'ia', 'ia', 'ibus'] },
    n4m:    { decl: 4, gender: 'm', cut: 2,  label: 'Δ΄ κλίση · αρσ.',
              sg: ['us', 'us', 'ui', 'um', 'us', 'u'],
              pl: ['us', 'uum', 'ibus', 'us', 'us', 'ibus'] },
    n4n:    { decl: 4, gender: 'n', cut: 2,  label: 'Δ΄ κλίση · ουδ.',
              sg: ['u', 'us', 'u', 'u', 'u', 'u'],
              pl: ['ua', 'uum', 'ibus', 'ua', 'ua', 'ibus'] },
    n5:     { decl: 5, gender: 'f', cut: 2,  label: 'Ε΄ κλίση',
              sg: ['es', 'ei', 'ei', 'em', 'es', 'e'],
              pl: ['es', 'erum', 'ebus', 'es', 'es', 'ebus'] }
  };

  /* ══════════════════════════════════════════════════════════════════
     ΡΗΜΑΤΑ — present system. The perfect system is identical for every
     conjugation, so it lives once in PERF_ENDINGS below.
     ══════════════════════════════════════════════════════════════════ */
  var VERB_PATTERNS = {
    v1: { conj: 1, infCut: 3, label: 'Α΄ συζυγία',
      act:  { pres: ['o', 'as', 'at', 'amus', 'atis', 'ant'],
              impf: ['abam', 'abas', 'abat', 'abamus', 'abatis', 'abant'],
              fut:  ['abo', 'abis', 'abit', 'abimus', 'abitis', 'abunt'] },
      pass: { pres: ['or', 'aris', 'atur', 'amur', 'amini', 'antur'],
              impf: ['abar', 'abaris', 'abatur', 'abamur', 'abamini', 'abantur'],
              fut:  ['abor', 'aberis', 'abitur', 'abimur', 'abimini', 'abuntur'] } },

    v2: { conj: 2, infCut: 3, label: 'Β΄ συζυγία',
      act:  { pres: ['eo', 'es', 'et', 'emus', 'etis', 'ent'],
              impf: ['ebam', 'ebas', 'ebat', 'ebamus', 'ebatis', 'ebant'],
              fut:  ['ebo', 'ebis', 'ebit', 'ebimus', 'ebitis', 'ebunt'] },
      pass: { pres: ['eor', 'eris', 'etur', 'emur', 'emini', 'entur'],
              impf: ['ebar', 'ebaris', 'ebatur', 'ebamur', 'ebamini', 'ebantur'],
              fut:  ['ebor', 'eberis', 'ebitur', 'ebimur', 'ebimini', 'ebuntur'] } },

    v3: { conj: 3, infCut: 3, label: 'Γ΄ συζυγία',
      act:  { pres: ['o', 'is', 'it', 'imus', 'itis', 'unt'],
              impf: ['ebam', 'ebas', 'ebat', 'ebamus', 'ebatis', 'ebant'],
              fut:  ['am', 'es', 'et', 'emus', 'etis', 'ent'] },
      pass: { pres: ['or', 'eris', 'itur', 'imur', 'imini', 'untur'],
              impf: ['ebar', 'ebaris', 'ebatur', 'ebamur', 'ebamini', 'ebantur'],
              fut:  ['ar', 'eris', 'etur', 'emur', 'emini', 'entur'] } },

    v3io: { conj: 3, infCut: 3, label: 'Γ΄ συζυγία σε -io',
      act:  { pres: ['io', 'is', 'it', 'imus', 'itis', 'iunt'],
              impf: ['iebam', 'iebas', 'iebat', 'iebamus', 'iebatis', 'iebant'],
              fut:  ['iam', 'ies', 'iet', 'iemus', 'ietis', 'ient'] },
      pass: { pres: ['ior', 'eris', 'itur', 'imur', 'imini', 'iuntur'],
              impf: ['iebar', 'iebaris', 'iebatur', 'iebamur', 'iebamini', 'iebantur'],
              fut:  ['iar', 'ieris', 'ietur', 'iemur', 'iemini', 'ientur'] } },

    v4: { conj: 4, infCut: 3, label: 'Δ΄ συζυγία',
      act:  { pres: ['io', 'is', 'it', 'imus', 'itis', 'iunt'],
              impf: ['iebam', 'iebas', 'iebat', 'iebamus', 'iebatis', 'iebant'],
              fut:  ['iam', 'ies', 'iet', 'iemus', 'ietis', 'ient'] },
      pass: { pres: ['ior', 'iris', 'itur', 'imur', 'imini', 'iuntur'],
              impf: ['iebar', 'iebaris', 'iebatur', 'iebamur', 'iebamini', 'iebantur'],
              fut:  ['iar', 'ieris', 'ietur', 'iemur', 'iemini', 'ientur'] } }
  };

  /* Perfect system — one table, every conjugation, built on the perfect stem. */
  var PERF_ENDINGS = {
    perf: ['i', 'isti', 'it', 'imus', 'istis', 'erunt'],
    plup: ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'],
    futp: ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erint']
  };
  /* The alternative 3rd-plural perfect (-ere) that Alex writes above his own
     tables. Accepted as correct input, never offered as the printed answer. */
  var PERF_ALT_3PL = 'ere';
  /* The auxiliary is sum itself, in the matching tense — present for the
     perfect, imperfect for the pluperfect, FUTURE for the future perfect.
     ⚠️ The future of sum ends in -erunt, not -erint: -erint belongs to the
     ACTIVE future perfect of an ordinary verb (nuntiaverint). Writing erint
     here produces "nuntiati erint", which is not a Latin form at all. The
     hand-written table in tests/latin-engine.test.js caught exactly this. */
  var AUX = {
    perf: ['sum', 'es', 'est', 'sumus', 'estis', 'sunt'],
    plup: ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'],
    futp: ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erunt']
  };

  /* Patterns whose full paradigm is hand-verified in tests/latin-engine.test.js.
     Anything absent from this list is refused by drillable(). */
  var VERIFIED = {
    n1: 1, n2m: 1, n2er: 1, n2n: 1, n3mf: 1, n3mfi: 1, n3n: 1, n3ni: 1, n4m: 1, n4n: 1, n5: 1,
    v1: 1, v2: 1, v3: 1, v3io: 1, v4: 1
  };

  /* ── helpers ─────────────────────────────────────────────── */
  function stemOf(lemma, gen, pat) {
    if (!gen) return null;
    var g = String(gen).trim();
    if (g.length <= pat.cut) return null;
    return g.slice(0, g.length - pat.cut);
  }
  function endingsFor(pat, num) { return num === 'sg' ? pat.sg : pat.pl; }

  /* ── ΟΥΣΙΑΣΤΙΚΟ ──────────────────────────────────────────── */
  function declineNoun(word) {
    var pat = NOUN_PATTERNS[word && word.pat];
    if (!pat) return null;
    var stem = stemOf(word.lemma, word.gen, pat);
    if (stem === null) return null;
    var out = { sg: {}, pl: {}, stem: stem, pat: word.pat, label: pat.label, gender: word.gender || pat.gender };
    for (var n = 0; n < NUMBERS.length; n++) {
      var num = NUMBERS[n], ends = endingsFor(pat, num);
      for (var c = 0; c < CASES.length; c++) {
        var e = ends[c];
        out[num][CASES[c]] = (e === null) ? word.lemma : stem + e;
      }
    }
    if (pat.alt) {
      out.alt = {};
      for (var k in pat.alt) { if (Object.prototype.hasOwnProperty.call(pat.alt, k)) out.alt[k] = stem + pat.alt[k]; }
    }
    return out;
  }

  /* ── ΡΗΜΑ ────────────────────────────────────────────────── */
  function verbStems(word) {
    var pat = VERB_PATTERNS[word && word.pat];
    if (!pat) return null;
    var inf = String(word.inf || '').trim();
    var perf1 = String(word.perf || '').trim();
    var sup = String(word.sup || '').trim();
    if (inf.length <= pat.infCut) return null;
    var pres = inf.slice(0, inf.length - pat.infCut);
    /* perfect stem = 1st sg minus its -i; supine stem = supine minus -um */
    var pstem = /i$/.test(perf1) ? perf1.slice(0, -1) : null;
    var sstem = /um$/.test(sup) ? sup.slice(0, -2) : null;
    return { pres: pres, perf: pstem, sup: sstem, pat: pat };
  }

  function conjugate(word) {
    var st = verbStems(word);
    if (!st || !st.perf) return null;
    if (word.irregular && IRREGULAR[word.id]) return IRREGULAR[word.id];
    var pat = st.pat, out = { act: {}, pass: {}, stems: st, pat: word.pat, label: pat.label };
    var t, i;

    for (t in pat.act) {
      if (!Object.prototype.hasOwnProperty.call(pat.act, t)) continue;
      out.act[t] = pat.act[t].map(function (e) { return st.pres + e; });
      out.pass[t] = pat.pass[t].map(function (e) { return st.pres + e; });
    }
    for (t in PERF_ENDINGS) {
      if (!Object.prototype.hasOwnProperty.call(PERF_ENDINGS, t)) continue;
      out.act[t] = PERF_ENDINGS[t].map(function (e) { return st.perf + e; });
    }
    /* Passive perfect system is periphrastic: participle + sum / eram / ero.
       Kept as display strings — they are what he has to write on paper. */
    if (st.sup) {
      for (t in AUX) {
        if (!Object.prototype.hasOwnProperty.call(AUX, t)) continue;
        out.pass[t] = AUX[t].map(function (a, idx) {
          return (idx < 3 ? st.sup + 'us, -a, -um ' : st.sup + 'i, -ae, -a ') + a;
        });
      }
      out.participle = st.sup + 'us, -a, -um';
    }
    out.altPerf3pl = st.perf + PERF_ALT_3PL;
    return out;
  }

  /* ── ΑΝΩΜΑΛΑ — literal tables, never generated ───────────── */
  var IRREGULAR = {
    sum: {
      label: 'ανώμαλο', pat: 'irr', irregular: true,
      act: {
        pres: ['sum', 'es', 'est', 'sumus', 'estis', 'sunt'],
        impf: ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'],
        fut:  ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erunt'],
        perf: ['fui', 'fuisti', 'fuit', 'fuimus', 'fuistis', 'fuerunt'],
        plup: ['fueram', 'fueras', 'fuerat', 'fueramus', 'fueratis', 'fuerant'],
        futp: ['fuero', 'fueris', 'fuerit', 'fuerimus', 'fueritis', 'fuerint']
      },
      pass: {}
    },
    possum: {
      label: 'ανώμαλο', pat: 'irr', irregular: true,
      act: {
        pres: ['possum', 'potes', 'potest', 'possumus', 'potestis', 'possunt'],
        impf: ['poteram', 'poteras', 'poterat', 'poteramus', 'poteratis', 'poterant'],
        fut:  ['potero', 'poteris', 'poterit', 'poterimus', 'poteritis', 'poterunt'],
        perf: ['potui', 'potuisti', 'potuit', 'potuimus', 'potuistis', 'potuerunt'],
        plup: ['potueram', 'potueras', 'potuerat', 'potueramus', 'potueratis', 'potuerant'],
        futp: ['potuero', 'potueris', 'potuerit', 'potuerimus', 'potueritis', 'potuerint']
      },
      pass: {}
    }
  };

  /* ── ΤΙ ΕΙΝΑΙ ΑΣΦΑΛΕΣ ΝΑ ΡΩΤΗΘΕΙ ─────────────────────────── */

  /* Forms that appear exactly once in a paradigm. Only these can be used for
     "τι είναι αυτός ο τύπος;" — everything else has more than one true answer. */
  function uniqueForms(para) {
    var count = {}, slots = [], i, n, c;
    for (n = 0; n < NUMBERS.length; n++) {
      for (c = 0; c < CASES.length; c++) {
        var f = para[NUMBERS[n]][CASES[c]];
        count[f] = (count[f] || 0) + 1;
        slots.push({ form: f, num: NUMBERS[n], cas: CASES[c] });
      }
    }
    var out = [];
    for (i = 0; i < slots.length; i++) if (count[slots[i].form] === 1) out.push(slots[i]);
    return out;
  }

  function uniqueVerbForms(conj) {
    var count = {}, slots = [], t, v, i;
    for (v = 0; v < VOICES.length; v++) {
      var voice = conj[VOICES[v]] || {};
      for (t in voice) {
        if (!Object.prototype.hasOwnProperty.call(voice, t)) continue;
        for (i = 0; i < voice[t].length; i++) {
          count[voice[t][i]] = (count[voice[t][i]] || 0) + 1;
          slots.push({ form: voice[t][i], voice: VOICES[v], tense: t, person: i });
        }
      }
    }
    var out = [];
    for (i = 0; i < slots.length; i++) if (count[slots[i].form] === 1) out.push(slots[i]);
    return out;
  }

  /* Wrong answers pulled from neighbouring cells of the SAME word, so
     recognition alone never gets him there. Never returns the answer itself,
     never returns duplicates. */
  function distractors(pool, answer, n) {
    var seen = {}, out = [];
    seen[answer] = 1;
    var bag = pool.slice();
    for (var i = bag.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = bag[i]; bag[i] = bag[j]; bag[j] = t; }
    for (var k = 0; k < bag.length && out.length < n; k++) {
      if (!seen[bag[k]]) { seen[bag[k]] = 1; out.push(bag[k]); }
    }
    return out;
  }

  function nounPool(para) {
    var out = [], n, c;
    for (n = 0; n < NUMBERS.length; n++) for (c = 0; c < CASES.length; c++) out.push(para[NUMBERS[n]][CASES[c]]);
    return out;
  }
  function verbPool(conj) {
    var out = [], v, t, i;
    for (v = 0; v < VOICES.length; v++) {
      var voice = conj[VOICES[v]] || {};
      for (t in voice) { if (!Object.prototype.hasOwnProperty.call(voice, t)) continue; for (i = 0; i < voice[t].length; i++) out.push(voice[t][i]); }
    }
    return out;
  }

  /* ── ΚΕΛΙΑ (what mastery is measured on) ─────────────────── */
  /* Deliberately keyed by PATTERN, not by word: "γεν. πληθ. γ΄ κλίσης" is the
     thing he either knows or doesn't, and it should carry over from hostis to
     the next 3rd-declension word he meets. */
  function nounCell(word, num, cas) { return 'n' + (NOUN_PATTERNS[word.pat] ? NOUN_PATTERNS[word.pat].decl : '?') + ':' + cas + ':' + num; }
  function verbCell(word, voice, tense, person) {
    var c = VERB_PATTERNS[word.pat] ? VERB_PATTERNS[word.pat].conj : '?';
    return 'v' + c + ':' + voice + ':' + tense + ':' + person;
  }

  function cellLabel(cell) {
    var p = String(cell).split(':');
    if (p[0].charAt(0) === 'n') return CASE_SHORT[p[1]] + ' ' + NUM_SHORT[p[2]];
    return TENSE_SHORT[p[2]] + ' ' + (p[1] === 'act' ? 'ε.' : 'π.') + ' ' + (+p[3] + 1) + (+p[3] < 3 ? 'εν' : 'πλ');
  }

  function drillable(word) {
    if (!word || !word.pat) return false;
    if (!VERIFIED[word.pat]) return false;
    if (word.kind === 'noun') return !!declineNoun(word);
    if (word.kind === 'verb') return !!conjugate(word);
    return false;
  }

  /* Accepts the alternative 3rd-plural perfect and ignores case / stray
     spacing, but nothing else — a near-miss is still a miss. */
  function normalise(s) {
    return String(s == null ? '' : s).toLowerCase().replace(/[̄́]/g, '')
      .replace(/\s+/g, ' ').trim();
  }
  function isCorrect(given, expected, alt) {
    var g = normalise(given);
    if (!g) return false;
    if (g === normalise(expected)) return true;
    if (alt && g === normalise(alt)) return true;
    return false;
  }

  /* ══════════════════════════════════════════════════════════════════
     ΟΛΟΚΛΗΡΟ ΤΟ ΡΗΜΑ ΑΠΟ ΤΟΥΣ ΑΡΧΙΚΟΥΣ ΧΡΟΝΟΥΣ (30/11/26 — αρχικοί χρόνοι XVI–L)
     Ό,τι πάνω από εδώ ξέρει μόνο την οριστική και μένει ΑΝΕΓΓΙΧΤΟ (το
     `conjugate()` το διαβάζουν σελίδες). Εδώ: από ΤΟ ΛΗΜΜΑ ΟΠΩΣ ΤΟ ΓΡΑΦΕΙ ΤΟ
     ΒΙΒΛΙΟ («mitto, misi, missum, mittĕre», «hortor, hortatus sum, hortari»)
     βγαίνει ΚΑΘΕ τύπος: οριστική/υποτακτική 6 χρόνων, προστακτική ενεστ./μέλλ.,
     απαρέμφατα, μετοχές (κλιμένες), γερούνδιο, γερουνδιακό, σουπίνο — για
     ενεργητικά, αποθετικά, ημιαποθετικά και τα ανώμαλα (sum/possum/fero/eo/
     volo/nolo/malo/fio + σύνθετα, inquam, coepi, memini, odi).
     ⭐ ΓΕΙΩΣΗ (σταθ. 54): tests/latin-engine.test.js §Γ παίρνει ΚΑΘΕ ρηματικό
     τύπο των 35 κειμένων με την αναγνώριση του study4exams και απαιτεί η
     μηχανή να τον ξαναβγάλει από τους αρχικούς χρόνους — αλλιώς ✗.
     Κλειδιά θέσης (slot):
       ind|sub.<pres|impf|fut|perf|plup|futp>.<act|pass>.<0-5>
       imp.<pres|fut>.<act|pass>.<1|2|4|5>
       inf.<pres|perf|fut>.<act|pass>
       ptc.<pres|perf|fut>.<nom..abl>.<sg|pl>.<m|f|n>  ·  grv.<…>  (γερουνδιακό)
       ger.<gen|dat|acc|abl>  ·  sup.<um|u>
     Αποθετικά: οι τύποι τους μπαίνουν στη φωνή `act` (σημασία ενεργητική),
     και η ετικέτα ΔΕΝ γράφει φωνή. Κάθε θέση κρατάει ΠΙΝΑΚΑ τύπων: ο πρώτος
     είναι ο κανονικός, οι υπόλοιποι διπλοί σωστοί (-ere, amasse, occucurri,
     forent…).
     ══════════════════════════════════════════════════════════════════ */
  function bare(s) { return String(s == null ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\*/g, '').trim(); }

  var PERS_ACT = ['m', 's', 't', 'mus', 'tis', 'nt'];
  var PERS_PASS = ['r', 'ris', 'tur', 'mur', 'mini', 'ntur'];
  var SUM = {
    pres: ['sum', 'es', 'est', 'sumus', 'estis', 'sunt'],
    impf: ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'],
    fut: ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erunt'],
    spres: ['sim', 'sis', 'sit', 'simus', 'sitis', 'sint'],
    simpf: ['essem', 'esses', 'esset', 'essemus', 'essetis', 'essent'],
    simpf2: ['forem', 'fores', 'foret', 'foremus', 'foretis', 'forent']
  };
  /* ενεστωτικό θέμα: υποτακτική ενεστώτα, προστακτική, μετοχή, γερούνδιο */
  var PRES_SYS = {
    1: { sub: 'e', subP: 'e', imp: ['a', 'ate'], impF: ['ato', 'ato', 'atote', 'anto'], impP: ['are', 'amini'], impFP: ['ator', 'ator', 'antor'], ptc: 'ant', ger: 'and', infP: 'ari', iAct: 'are' },
    2: { sub: 'ea', subP: 'ea', imp: ['e', 'ete'], impF: ['eto', 'eto', 'etote', 'ento'], impP: ['ere', 'emini'], impFP: ['etor', 'etor', 'entor'], ptc: 'ent', ger: 'end', infP: 'eri', iAct: 'ere' },
    3: { sub: 'a', subP: 'a', imp: ['e', 'ite'], impF: ['ito', 'ito', 'itote', 'unto'], impP: ['ere', 'imini'], impFP: ['itor', 'itor', 'untor'], ptc: 'ent', ger: 'end', infP: 'i', iAct: 'ere' },
    '3io': { sub: 'ia', subP: 'ia', imp: ['e', 'ite'], impF: ['ito', 'ito', 'itote', 'iunto'], impP: ['ere', 'imini'], impFP: ['itor', 'itor', 'iuntor'], ptc: 'ient', ger: 'iend', infP: 'i', iAct: 'ere' },
    4: { sub: 'ia', subP: 'ia', imp: ['i', 'ite'], impF: ['ito', 'ito', 'itote', 'iunto'], impP: ['ire', 'imini'], impFP: ['itor', 'itor', 'iuntor'], ptc: 'ient', ger: 'iend', infP: 'iri', iAct: 'ire' }
  };
  var PAT_OF = { 1: 'v1', 2: 'v2', 3: 'v3', '3io': 'v3io', 4: 'v4' };
  var ADJ = {
    m: { sg: ['us', 'i', 'o', 'um', 'e', 'o'], pl: ['i', 'orum', 'is', 'os', 'i', 'is'] },
    f: { sg: ['a', 'ae', 'ae', 'am', 'a', 'a'], pl: ['ae', 'arum', 'is', 'as', 'ae', 'is'] },
    n: { sg: ['um', 'i', 'o', 'um', 'um', 'o'], pl: ['a', 'orum', 'is', 'a', 'a', 'is'] }
  };
  var GENDERS = ['m', 'f', 'n'];
  /* ρήματα με δικό τους σύντομο προστακτικό (και τα σύνθετά τους, εκτός -ficio) */
  var SHORT_IMP = { dico: 'dic', duco: 'duc', facio: 'fac' };

  /* ── 1 · ΛΗΜΜΑ ΒΙΒΛΙΟΥ → ΑΡΧΙΚΟΙ ΧΡΟΝΟΙ ───────────────────────────────
     l = «mitto, misi, missum, mittĕre» · «occurro, occurri/occucurri, occursum, occurrĕre»
         «hortor, hortatus sum, hortari» · «audeo, ausus sum, audēre» · «sum, fui, -, esse»
     k = η κατηγορία της σελίδας («γ΄ συζυγία (σε -io)», «αποθετικό», …) — δίνει τη
         συζυγία όταν το απαρέμφατο δεν έχει μακρό (-ere). */
  function principal(l, k) {
    var raw = String(l || '').replace(/\([^)]*\)/g, function (m) { return '/' + m.slice(1, -1); }).replace(/\s*\/\s*/g, '/');
    var parts = raw.split(',').map(function (s) { return s.trim(); }).filter(function (s) { return s !== ''; });
    var P = { raw: l, k: k || '', pres: bare(parts[0]), perf: [], perfPass: null, sup: null, inf: null, conj: null, type: 'act', irr: null, prefix: '' };
    var rest = parts.slice(1);
    P.inf = bare(rest[rest.length - 1]);
    var infMac = String(rest[rest.length - 1] || '').normalize('NFC');
    rest.slice(0, -1).forEach(function (x) {
      bare(x).split(/\s*(?:\/|&)\s*/).forEach(function (y) {
        y = y.trim();
        if (!y || /^[-–—]+$/.test(y)) return;
        if (/ (sum|est)$/.test(y)) { if (!P.perfPass) P.perfPass = y.replace(/ (sum|est)$/, ''); return; }
        if (/um$/.test(y) && P.perf.length) { if (!P.sup) P.sup = y; return; }
        P.perf.push(y);
      });
    });
    var pres = P.pres;
    /* τύπος φωνής */
    if (/or$/.test(pres)) P.type = P.perf.length ? 'semirev' : 'dep';           /* revertor, reverti */
    else if (P.perfPass && !P.perf.length) P.type = 'semi';                       /* audeo, ausus sum */
    /* ανώμαλα */
    if (/sum$/.test(pres) && /esse$/.test(P.inf) && pres !== 'possum') { P.irr = 'sum'; P.prefix = pres.slice(0, -3); }
    else if (/est$/.test(pres) && /esse$/.test(P.inf)) { P.irr = 'sum'; P.prefix = pres.slice(0, -3); P.impers = true; }
    else if (pres === 'possum') P.irr = 'possum';
    else if (/fero$/.test(pres) && /ferre$/.test(P.inf)) { P.irr = 'fero'; P.prefix = pres.slice(0, -4); }
    else if (/eo$/.test(pres) && /ire$/.test(P.inf)) { P.irr = 'eo'; P.prefix = pres.slice(0, -2); }
    else if ({ volo: 1, nolo: 1, malo: 1, fio: 1, inquam: 1, aio: 1, coepi: 1, memini: 1, odi: 1 }[pres]) P.irr = pres;
    /* συζυγία */
    if (!P.irr || P.irr === 'eo' || P.irr === 'fero') {
      var kc = /α΄/.test(k) ? 1 : /β΄/.test(k) ? 2 : /γ΄/.test(k) ? 3 : /δ΄/.test(k) ? 4 : null;
      var mc = /āre$|āri$/.test(infMac) ? 1 : /ēre$|ēri$/.test(infMac) ? 2 : /ĕre$/.test(infMac) ? 3 : /īre$|īri$/.test(infMac) ? 4 : null;
      var c = kc || mc;
      if (!c) {
        if (P.type === 'dep' || P.type === 'semirev') c = /ari$/.test(P.inf) ? 1 : /eri$/.test(P.inf) ? 2 : /iri$/.test(P.inf) ? 4 : 3;
        else c = /are$/.test(P.inf) ? 1 : /ire$/.test(P.inf) ? 4 : /eo$/.test(pres) ? 2 : 3;
      }
      if (c === 3 && /i(o|or)$/.test(pres)) c = '3io';
      P.conj = P.irr ? null : c;
    }
    if (P.irr === 'eo' || P.irr === 'fero' || P.irr === 'sum') P.conj = null;
    /* θέμα ενεστώτα */
    if (/(it|et|at)$/.test(pres) && !P.irr) P.impers = true;
    if (P.conj) {
      if (P.type === 'dep' || P.type === 'semirev') P.stem = P.inf.slice(0, P.conj === 3 || P.conj === '3io' ? -1 : -3);
      else P.stem = P.inf.slice(0, -3);
      if (P.conj === '3io' && /i$/.test(P.stem)) P.stem = P.stem.slice(0, -1);
    }
    /* θέμα μετοχής παρακειμένου: σουπίνο, ή η μετοχή του «… sum» */
    P.pstem = P.sup ? P.sup.replace(/um$/, '') : P.perfPass ? P.perfPass.replace(/us$/, '') : null;
    return P;
  }

  /* ── 2 · ΓΕΝΝΗΤΡΙΑ ────────────────────────────────────────────── */
  function add(F, k, f) { if (!f) return; (F[k] || (F[k] = [])).indexOf(f) < 0 && F[k].push(f); }
  function decl212(F, pre, stem) {
    GENDERS.forEach(function (g) { ['sg', 'pl'].forEach(function (n) { ADJ[g][n].forEach(function (e, i) { add(F, pre + '.' + CASES[i] + '.' + n + '.' + g, stem + e); }); }); });
  }
  function declPres(F, nom, st) {   /* amans, amantis */
    var sg = [nom, st + 'is', st + 'i', st + 'em', nom, st + 'e'], pl = [st + 'es', st + 'ium', st + 'ibus', st + 'es', st + 'es', st + 'ibus'];
    GENDERS.forEach(function (g) {
      sg.forEach(function (f, i) { add(F, 'ptc.pres.' + CASES[i] + '.sg.' + g, (g === 'n' && i === 3) ? nom : f); });
      pl.forEach(function (f, i) { add(F, 'ptc.pres.' + CASES[i] + '.pl.' + g, g === 'n' && (i === 0 || i === 3 || i === 4) ? st + 'ia' : f); });
      add(F, 'ptc.pres.abl.sg.' + g, st + 'i');
      if (g !== 'n') add(F, 'ptc.pres.acc.pl.' + g, st + 'is');
    });
  }
  function gerund(F, st) {   /* mittend */
    add(F, 'ger.gen', st + 'i'); add(F, 'ger.dat', st + 'o'); add(F, 'ger.acc', st + 'um'); add(F, 'ger.abl', st + 'o');
  }
  /* περιφραστικοί: μετοχή (3 γένη) + βοηθητικό */
  function periph(F, key, pstem, aux, i) {
    GENDERS.forEach(function (g) { add(F, key, pstem + ADJ[g][i < 3 ? 'sg' : 'pl'][0] + ' ' + aux); });
  }
  /* συγκοπή: amavisti→amasti, amaverunt→amarunt, audivisse→audisse/audiisse */
  function syncope(f, pst) {
    var tl = f.slice(pst.length);
    if (/[^aeiou]i$/.test(pst) && /^is/.test(tl)) return [pst.slice(0, -1) + tl];   /* periisse → perisse, abiisti → abisti */
    if (!/v$/.test(pst)) return [];
    var tail = f.slice(pst.length), base = pst.slice(0, -1), out = [];
    if (/[aeo]$/.test(base) && /^(is|er)/.test(tail)) out.push(base + tail.slice(1));
    if (/i$/.test(base)) { out.push(base + tail); if (/^is/.test(tail)) out.push(base + tail.slice(1)); }
    return out;
  }
  function perfSystem(F, voice, pst, alt) {
    var tabs = {
      'ind.perf': ['i', 'isti', 'it', 'imus', 'istis', 'erunt'], 'ind.plup': ['eram', 'eras', 'erat', 'eramus', 'eratis', 'erant'],
      'ind.futp': ['ero', 'eris', 'erit', 'erimus', 'eritis', 'erint'], 'sub.perf': ['erim', 'eris', 'erit', 'erimus', 'eritis', 'erint'],
      'sub.plup': ['issem', 'isses', 'isset', 'issemus', 'issetis', 'issent']
    };
    Object.keys(tabs).forEach(function (t) {
      tabs[t].forEach(function (e, i) {
        var key = t + '.' + voice + '.' + i, f = pst + e;
        add(F, key, f);
        if (t === 'ind.perf' && i === 5) add(F, key, pst + 'ere');
        syncope(f, pst).forEach(function (s) { add(F, key, s); });
      });
    });
    add(F, 'inf.perf.' + voice, pst + 'isse');
    syncope(pst + 'isse', pst).forEach(function (s) { add(F, 'inf.perf.' + voice, s); });
  }
  function passPerf(F, voice, ps) {
    for (var i = 0; i < 6; i++) {
      periph(F, 'ind.perf.' + voice + '.' + i, ps, SUM.pres[i], i);
      periph(F, 'ind.plup.' + voice + '.' + i, ps, SUM.impf[i], i);
      periph(F, 'ind.futp.' + voice + '.' + i, ps, SUM.fut[i], i);
      periph(F, 'sub.perf.' + voice + '.' + i, ps, SUM.spres[i], i);
      periph(F, 'sub.plup.' + voice + '.' + i, ps, SUM.simpf[i], i);
      periph(F, 'sub.plup.' + voice + '.' + i, ps, SUM.simpf2[i], i);
    }
    GENDERS.forEach(function (g) { ['sg', 'pl'].forEach(function (n) { add(F, 'inf.perf.' + voice, ps + ADJ[g][n][3] + ' esse'); }); });
  }
  /* ενεστωτικό σύστημα κανονικού ρήματος, σε μία «μορφή» (act = ενεργητικές καταλήξεις,
     pass = παθητικές) που γράφεται στη φωνή `voice` */
  function presRegular(F, P, form, voice) {
    var st = P.stem, c = P.conj, pat = VERB_PATTERNS[PAT_OF[c]], S = PRES_SYS[c];
    var iAct = st + S.iAct;  /* mittere — βάση υποτ. παρατατικού */
    ['pres', 'impf', 'fut'].forEach(function (t) { pat[form][t].forEach(function (e, i) { add(F, 'ind.' + t + '.' + voice + '.' + i, st + e); }); });
    for (var i = 0; i < 6; i++) {
      add(F, 'sub.pres.' + voice + '.' + i, subPres(st, c, form, i));
      add(F, 'sub.impf.' + voice + '.' + i, iAct + (form === 'act' ? PERS_ACT[i] : PERS_PASS[i]));
    }
    if (form === 'act') {
      var sh = SHORT_IMP[P.pres] || (/duco$/.test(P.pres) ? P.pres.slice(0, -1) : /^(bene|male)?dico$/.test(P.pres) ? P.pres.slice(0, -1) : null);
      add(F, 'imp.pres.' + voice + '.1', sh || st + S.imp[0]);
      add(F, 'imp.pres.' + voice + '.4', st + S.imp[1]);
      [1, 2, 4, 5].forEach(function (p, j) { add(F, 'imp.fut.' + voice + '.' + p, st + S.impF[j]); });
      add(F, 'inf.pres.' + voice, iAct);
    } else {
      add(F, 'imp.pres.' + voice + '.1', st + S.impP[0]);
      add(F, 'imp.pres.' + voice + '.4', st + S.impP[1]);
      add(F, 'imp.fut.' + voice + '.1', st + S.impFP[0]); add(F, 'imp.fut.' + voice + '.2', st + S.impFP[1]); add(F, 'imp.fut.' + voice + '.5', st + S.impFP[2]);
      add(F, 'inf.pres.' + voice, st + S.infP);
    }
  }
  /* υποτακτική ενεστώτα: α΄ συζ. -em/-es/-et, οι άλλες -am/-as/-at (2: -eam, 3io/4: -iam) */
  function subPres(st, c, form, i) {
    var v = c === 1 ? 'e' : c === 2 ? 'ea' : c === 3 ? 'a' : 'ia';
    if (form === 'act') return st + v.slice(0, -1) + (i === 0 ? v.slice(-1) + 'm' : v.slice(-1) + PERS_ACT[i]);
    return st + v + PERS_PASS[i];
  }

  /* ανώμαλα: ενεστωτικό σύστημα ως πίνακες, με πρόθεμα για τα σύνθετα */
  function presSum(F, pre) {
    var pv = function (f) { return (pre === 'pro' && /^e/.test(f)) ? 'prod' + f : pre + f; };
    ['pres', 'impf', 'fut'].forEach(function (t) { SUM[t].forEach(function (f, i) { add(F, 'ind.' + t + '.act.' + i, pv(f)); }); });
    SUM.spres.forEach(function (f, i) { add(F, 'sub.pres.act.' + i, pv(f)); });
    SUM.simpf.forEach(function (f, i) { add(F, 'sub.impf.act.' + i, pv(f)); add(F, 'sub.impf.act.' + i, pre + SUM.simpf2[i]); });
    add(F, 'imp.pres.act.1', pv('es')); add(F, 'imp.pres.act.4', pv('este'));
    add(F, 'imp.fut.act.1', pv('esto')); add(F, 'imp.fut.act.2', pv('esto')); add(F, 'imp.fut.act.4', pv('estote')); add(F, 'imp.fut.act.5', pre + 'sunto');
    add(F, 'inf.pres.act', pv('esse'));
    if (pre === 'ab') { Object.keys(F).forEach(function (k) { F[k] = F[k].map(function (f) { return f.replace(/^abf/, 'af'); }); }); }
  }
  var TABLES = {
    possum: {
      'ind.pres': ['possum', 'potes', 'potest', 'possumus', 'potestis', 'possunt'], 'ind.impf': ['poteram', 'poteras', 'poterat', 'poteramus', 'poteratis', 'poterant'],
      'ind.fut': ['potero', 'poteris', 'poterit', 'poterimus', 'poteritis', 'poterunt'], 'sub.pres': ['possim', 'possis', 'possit', 'possimus', 'possitis', 'possint'],
      'sub.impf': ['possem', 'posses', 'posset', 'possemus', 'possetis', 'possent'], inf: 'posse'
    },
    volo: {
      'ind.pres': ['volo', 'vis', 'vult', 'volumus', 'vultis', 'volunt'], 'ind.impf': ['volebam', 'volebas', 'volebat', 'volebamus', 'volebatis', 'volebant'],
      'ind.fut': ['volam', 'voles', 'volet', 'volemus', 'voletis', 'volent'], 'sub.pres': ['velim', 'velis', 'velit', 'velimus', 'velitis', 'velint'],
      'sub.impf': ['vellem', 'velles', 'vellet', 'vellemus', 'velletis', 'vellent'], inf: 'velle', ptc: ['volens', 'volent']
    },
    nolo: {
      'ind.pres': ['nolo', 'non vis', 'non vult', 'nolumus', 'non vultis', 'nolunt'], 'ind.impf': ['nolebam', 'nolebas', 'nolebat', 'nolebamus', 'nolebatis', 'nolebant'],
      'ind.fut': ['nolam', 'noles', 'nolet', 'nolemus', 'noletis', 'nolent'], 'sub.pres': ['nolim', 'nolis', 'nolit', 'nolimus', 'nolitis', 'nolint'],
      'sub.impf': ['nollem', 'nolles', 'nollet', 'nollemus', 'nolletis', 'nollent'], inf: 'nolle', ptc: ['nolens', 'nolent'],
      imp: { 'imp.pres.act.1': 'noli', 'imp.pres.act.4': 'nolite', 'imp.fut.act.1': 'nolito', 'imp.fut.act.2': 'nolito', 'imp.fut.act.4': 'nolitote', 'imp.fut.act.5': 'nolunto' }
    },
    malo: {
      'ind.pres': ['malo', 'mavis', 'mavult', 'malumus', 'mavultis', 'malunt'], 'ind.impf': ['malebam', 'malebas', 'malebat', 'malebamus', 'malebatis', 'malebant'],
      'ind.fut': ['malam', 'males', 'malet', 'malemus', 'maletis', 'malent'], 'sub.pres': ['malim', 'malis', 'malit', 'malimus', 'malitis', 'malint'],
      'sub.impf': ['mallem', 'malles', 'mallet', 'mallemus', 'malletis', 'mallent'], inf: 'malle'
    },
    fio: {
      'ind.pres': ['fio', 'fis', 'fit', 'fimus', 'fitis', 'fiunt'], 'ind.impf': ['fiebam', 'fiebas', 'fiebat', 'fiebamus', 'fiebatis', 'fiebant'],
      'ind.fut': ['fiam', 'fies', 'fiet', 'fiemus', 'fietis', 'fient'], 'sub.pres': ['fiam', 'fias', 'fiat', 'fiamus', 'fiatis', 'fiant'],
      'sub.impf': ['fierem', 'fieres', 'fieret', 'fieremus', 'fieretis', 'fierent'], inf: 'fieri',
      imp: { 'imp.pres.act.1': 'fi', 'imp.pres.act.4': 'fite' }
    },
    aio: {
      'ind.pres': ['aio', 'ais', 'ait', null, null, 'aiunt'], 'ind.impf': ['aiebam', 'aiebas', 'aiebat', 'aiebamus', 'aiebatis', 'aiebant'],
      'sub.pres': [null, 'aias', 'aiat', null, null, 'aiant'], 'ind.perf': [null, null, 'ait', null, null, null]
    },
    inquam: {
      'ind.pres': ['inquam', 'inquis', 'inquit', 'inquimus', 'inquitis', 'inquiunt'], 'ind.impf': [null, null, 'inquiebat', null, null, null],
      'ind.fut': [null, 'inquies', 'inquiet', null, null, null], 'ind.perf': ['inquii', 'inquisti', 'inquit', null, null, null],
      imp: { 'imp.pres.act.1': 'inque', 'imp.fut.act.1': 'inquito' }
    }
  };
  function presTable(F, T) {
    ['ind.pres', 'ind.impf', 'ind.fut', 'sub.pres', 'sub.impf', 'ind.perf'].forEach(function (t) { (T[t] || []).forEach(function (f, i) { add(F, t + '.act.' + i, f); }); });
    if (T.inf) add(F, 'inf.pres.act', T.inf);
    if (T.imp) Object.keys(T.imp).forEach(function (k) { add(F, k, T.imp[k]); });
    if (T.ptc) { declPres(F, T.ptc[0], T.ptc[1]); gerund(F, T.ptc[1] + 'd'); }
  }
  function presFero(F, p, withPass) {
    var A = {
      'ind.pres': ['fero', 'fers', 'fert', 'ferimus', 'fertis', 'ferunt'], 'ind.impf': ['ferebam', 'ferebas', 'ferebat', 'ferebamus', 'ferebatis', 'ferebant'],
      'ind.fut': ['feram', 'feres', 'feret', 'feremus', 'feretis', 'ferent'], 'sub.pres': ['feram', 'feras', 'ferat', 'feramus', 'feratis', 'ferant'],
      'sub.impf': ['ferrem', 'ferres', 'ferret', 'ferremus', 'ferretis', 'ferrent']
    };
    var Ps = {
      'ind.pres': ['feror', 'ferris', 'fertur', 'ferimur', 'ferimini', 'feruntur'], 'ind.impf': ['ferebar', 'ferebaris', 'ferebatur', 'ferebamur', 'ferebamini', 'ferebantur'],
      'ind.fut': ['ferar', 'fereris', 'feretur', 'feremur', 'feremini', 'ferentur'], 'sub.pres': ['ferar', 'feraris', 'feratur', 'feramur', 'feramini', 'ferantur'],
      'sub.impf': ['ferrer', 'ferreris', 'ferretur', 'ferremur', 'ferremini', 'ferrentur']
    };
    Object.keys(A).forEach(function (t) { A[t].forEach(function (f, i) { add(F, t + '.act.' + i, p + f); }); if (withPass) Ps[t].forEach(function (f, i) { add(F, t + '.pass.' + i, p + f); }); });
    add(F, 'imp.pres.act.1', p + 'fer'); add(F, 'imp.pres.act.4', p + 'ferte');
    add(F, 'imp.fut.act.1', p + 'ferto'); add(F, 'imp.fut.act.2', p + 'ferto'); add(F, 'imp.fut.act.4', p + 'fertote'); add(F, 'imp.fut.act.5', p + 'ferunto');
    add(F, 'inf.pres.act', p + 'ferre'); if (withPass) add(F, 'inf.pres.pass', p + 'ferri');
    declPres(F, p + 'ferens', p + 'ferent'); gerund(F, p + 'ferend'); if (withPass) decl212(F, 'grv', p + 'ferend');
  }
  function presEo(F, p, withPass) {
    var A = {
      'ind.pres': ['eo', 'is', 'it', 'imus', 'itis', 'eunt'], 'ind.impf': ['ibam', 'ibas', 'ibat', 'ibamus', 'ibatis', 'ibant'],
      'ind.fut': ['ibo', 'ibis', 'ibit', 'ibimus', 'ibitis', 'ibunt'], 'sub.pres': ['eam', 'eas', 'eat', 'eamus', 'eatis', 'eant'],
      'sub.impf': ['irem', 'ires', 'iret', 'iremus', 'iretis', 'irent']
    };
    var Ps = {
      'ind.pres': ['eor', 'iris', 'itur', 'imur', 'imini', 'euntur'], 'ind.impf': ['ibar', 'ibaris', 'ibatur', 'ibamur', 'ibamini', 'ibantur'],
      'ind.fut': ['ibor', 'iberis', 'ibitur', 'ibimur', 'ibimini', 'ibuntur'], 'sub.pres': ['ear', 'earis', 'eatur', 'eamur', 'eamini', 'eantur'],
      'sub.impf': ['irer', 'ireris', 'iretur', 'iremur', 'iremini', 'irentur']
    };
    Object.keys(A).forEach(function (t) { A[t].forEach(function (f, i) { add(F, t + '.act.' + i, p + f); }); if (withPass) Ps[t].forEach(function (f, i) { add(F, t + '.pass.' + i, p + f); }); });
    add(F, 'imp.pres.act.1', p + 'i'); add(F, 'imp.pres.act.4', p + 'ite');
    add(F, 'imp.fut.act.1', p + 'ito'); add(F, 'imp.fut.act.2', p + 'ito'); add(F, 'imp.fut.act.4', p + 'itote'); add(F, 'imp.fut.act.5', p + 'eunto');
    add(F, 'inf.pres.act', p + 'ire'); if (withPass) add(F, 'inf.pres.pass', p + 'iri');
    declPres(F, p + 'iens', p + 'eunt'); gerund(F, p + 'eund'); if (withPass) decl212(F, 'grv', p + 'eund');
  }

  /* opts.intr = αμετάβατο (χωρίς προσωπικό παθητικό) · opts.fut = θέμα μτχ. μέλλοντα
     όταν ΔΕΝ βγαίνει από τη μετοχή παρακειμένου (morior → moritur-). */
  function forms(l, k, opts) {
    opts = opts || {};
    var P = typeof l === 'object' ? l : principal(l, k), F = {}, pass = !opts.intr;
    var dep = P.type === 'dep' || P.type === 'semirev';
    if (P.irr === 'sum') presSum(F, P.prefix);
    else if (TABLES[P.irr]) presTable(F, TABLES[P.irr]);
    else if (P.irr === 'fero') presFero(F, P.prefix, pass);
    else if (P.irr === 'eo') presEo(F, P.prefix, pass);
    else if (P.conj) {
      presRegular(F, P, dep ? 'pass' : 'act', 'act');
      if (!dep && pass && P.type !== 'semi') presRegular(F, P, 'pass', 'pass');
      var S = PRES_SYS[P.conj];
      declPres(F, P.stem + S.ptc.slice(0, -1) + 's', P.stem + S.ptc);
      gerund(F, P.stem + S.ger);
      if (pass || dep) decl212(F, 'grv', P.stem + S.ger);
      /* β΄/γ΄/δ΄: υπάρχει και -undus/-iundus στα παλιά — δεν το διδάσκει το βιβλίο, δεν μπαίνει */
    }
    /* παρακειμενικό σύστημα */
    if (P.irr === 'coepi' || P.irr === 'memini' || P.irr === 'odi') { perfSystem(F, 'act', P.pres.slice(0, -1)); }
    P.perf.forEach(function (pf) { if (/i$/.test(pf)) perfSystem(F, 'act', pf.slice(0, -1)); else if (P.impers && /it$/.test(pf)) perfSystem(F, 'act', pf.slice(0, -2)); });
    if (P.irr === 'memini') { add(F, 'imp.fut.act.1', 'memento'); add(F, 'imp.fut.act.4', 'mementote'); }
    if (P.irr === 'fio' && P.perfPass) passPerf(F, 'act', P.perfPass.replace(/us$/, ''));
    var ps = P.pstem;
    if (ps && P.irr !== 'fio') {
      var vPerf = (dep || P.type === 'semi' || (P.type === 'semirev')) ? 'act' : 'pass';
      if (P.perfPass && (dep || P.type === 'semi' || P.type === 'semirev')) passPerf(F, 'act', P.perfPass.replace(/us$/, ''));
      else if (pass && !dep) passPerf(F, 'pass', ps);
      if (pass || dep || P.type === 'semi' || P.type === 'semirev') decl212(F, 'ptc.perf', (P.perfPass ? P.perfPass.replace(/us$/, '') : ps));
      var fs = opts.fut || ps;
      decl212(F, 'ptc.fut', fs + 'ur');
      GENDERS.forEach(function (g) { ['sg', 'pl'].forEach(function (n) { add(F, 'inf.fut.act', fs + 'ur' + ADJ[g][n][3] + ' esse'); }); });
      /* σουπίνο: του βιβλίου· τα αποθετικά το έχουν κι ας μην το γράφει (admiratum, XXXIV) */
      var supF = P.sup || ((dep || P.type === 'semi') && P.perfPass ? P.perfPass.replace(/us$/, 'um') : null);
      if (supF) { add(F, 'sup.um', supF); add(F, 'sup.u', supF.replace(/um$/, 'u')); }
      if (pass && !dep && P.sup && P.type !== 'semi') add(F, 'inf.fut.pass', P.sup + ' iri');
      void vPerf;
    }
    if (P.irr === 'sum') {
      var fu = (P.perf[0] || 'fui').replace(/i$/, '');
      if (P.prefix !== 'pos') { decl212(F, 'ptc.fut', fu + 'tur'); GENDERS.forEach(function (g) { ['sg', 'pl'].forEach(function (n) { add(F, 'inf.fut.act', fu + 'tur' + ADJ[g][n][3] + ' esse'); }); }); add(F, 'inf.fut.act', P.prefix + 'fore'); }
      if (P.prefix === 'ab') { add(F, 'ptc.pres.nom.sg.m', 'absens'); declPres(F, 'absens', 'absent'); }
      if (P.prefix === 'prae') declPres(F, 'praesens', 'praesent');
    }
    if (P.irr === 'fio') { add(F, 'inf.fut.act', 'factum iri'); }
    return F;
  }

  /* ── 3 · ΕΤΙΚΕΤΕΣ — η πλήρης (άσκηση φύλλου) και η σύντομη (στήλη «τι τύπος») ── */
  var MOOD_EL = { ind: 'οριστικής', sub: 'υποτακτικής', imp: 'προστακτικής' };
  var MOOD_SH = { ind: 'οριστ.', sub: 'υποτ.', imp: 'προστ.' };
  var T_EL = { pres: 'ενεστώτα', impf: 'παρατατικού', fut: 'μέλλοντα', perf: 'παρακειμένου', plup: 'υπερσυντελίκου', futp: 'συντελεσμένου μέλλοντα' };
  var T_SH = { pres: 'ενεστ.', impf: 'παρατ.', fut: 'μέλλ.', perf: 'παρακ.', plup: 'υπερσ.', futp: 'συντ. μέλλ.' };
  var V_SH = { act: 'ενεργ.', pass: 'παθ.' };
  var P_SH = ['α΄ ενικ.', 'β΄ ενικ.', 'γ΄ ενικ.', 'α΄ πληθ.', 'β΄ πληθ.', 'γ΄ πληθ.'];
  var C_SH = { nom: 'ονομ.', gen: 'γεν.', dat: 'δοτ.', acc: 'αιτ.', voc: 'κλητ.', abl: 'αφαιρ.' };
  var N_SH = { sg: 'ενικ.', pl: 'πληθ.' };
  var G_EL = { m: 'αρσενικού', f: 'θηλυκού', n: 'ουδετέρου' };
  var G_SH = { m: 'αρσ.', f: 'θηλ.', n: 'ουδ.' };
  /* noVoice = αποθετικό / ημιαποθετικό / ρήμα χωρίς παθητική: η φωνή δεν γράφεται */
  function slotLabel(slot, short, noVoice) {
    var s = slot.split('.'), v = '';
    if (s[0] === 'ind' || s[0] === 'sub' || s[0] === 'imp') {
      v = noVoice ? '' : ' ' + (short ? V_SH[s[2]] : VOICE_EL[s[2]]);
      return short ? P_SH[+s[3]] + ' ' + MOOD_SH[s[0]] + ' ' + T_SH[s[1]] + v
                   : PERSON_EL[+s[3]] + ' ' + MOOD_EL[s[0]] + ' ' + T_EL[s[1]] + v;
    }
    if (s[0] === 'inf') return short ? 'απαρ. ' + T_SH[s[1]] + (noVoice ? '' : ' ' + V_SH[s[2]]) : 'απαρέμφατο ' + T_EL[s[1]] + (noVoice ? '' : ' ' + VOICE_EL[s[2]]);
    if (s[0] === 'ptc') return short ? 'μτχ. ' + T_SH[s[1]] + ', ' + C_SH[s[2]] + ' ' + N_SH[s[3]] + ' ' + G_SH[s[4]]
                                     : 'μετοχή ' + T_EL[s[1]] + ', ' + CASE_EL[s[2]] + ' ' + NUM_EL[s[3]] + ' ' + G_EL[s[4]];
    if (s[0] === 'grv') return short ? 'γερουνδιακό, ' + C_SH[s[1]] + ' ' + N_SH[s[2]] + ' ' + G_SH[s[3]] : 'γερουνδιακό, ' + CASE_EL[s[1]] + ' ' + NUM_EL[s[2]] + ' ' + G_EL[s[3]];
    if (s[0] === 'ger') return short ? 'γερούνδιο, ' + C_SH[s[1]] : 'γερούνδιο, ' + CASE_EL[s[1]];
    if (s[0] === 'sup') return 'σουπίνο σε -' + s[1];
    return slot;
  }
  /* ποιες θέσεις έχουν ΤΟΝ ΤΥΠΟ f (χωρίς μακρά) — η αναγνώριση από τη μηχανή */
  function slotsOf(F, f) {
    var b = bare(f).replace(/\s+/g, ' '), r = b.split(' ').reverse().join(' '), out = [];
    for (var k in F) if (F[k].some(function (x) { return x === b || x === r; })) out.push(k);
    return out;
  }

  return {
    principal: principal, forms: forms, slotLabel: slotLabel, slotsOf: slotsOf, bare: bare,
    CASES: CASES, NUMBERS: NUMBERS, TENSES: TENSES, VOICES: VOICES,
    CASE_EL: CASE_EL, CASE_SHORT: CASE_SHORT, NUM_EL: NUM_EL, NUM_SHORT: NUM_SHORT,
    TENSE_EL: TENSE_EL, TENSE_SHORT: TENSE_SHORT, VOICE_EL: VOICE_EL,
    PERSON_EL: PERSON_EL, PERSON_LAT: PERSON_LAT,
    NOUN_PATTERNS: NOUN_PATTERNS, VERB_PATTERNS: VERB_PATTERNS,
    VERIFIED: VERIFIED, IRREGULAR: IRREGULAR,
    declineNoun: declineNoun, conjugate: conjugate, verbStems: verbStems,
    uniqueForms: uniqueForms, uniqueVerbForms: uniqueVerbForms,
    distractors: distractors, nounPool: nounPool, verbPool: verbPool,
    nounCell: nounCell, verbCell: verbCell, cellLabel: cellLabel,
    drillable: drillable, normalise: normalise, isCorrect: isCorrect
  };
}));
