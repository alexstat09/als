# AURORA — where everything lives

The repo is **flat on purpose**. There are no rewrites in `vercel.json`, so a
page's filename *is* its URL: `gym.html` is live at `/gym.html`. Moving a page
into a folder would change its URL and break every link, the service-worker
precache, your bookmarks, and the installed PWAs. So: **live pages stay in the
root, and this file is the index.**

Everything in the root is live. Anything retired is in `archive/`.

---

## The 36 live pages

**Home & shell**
| Page | What it is |
|---|---|
| `index.html` | **The home screen** (als-v684). Answer + day card («Tonight», read-only) · 24h ruler · Nutrition/Sleep/Training/Weight · week · Nova · forecasts · every page. Painted by `home-live.js`; ⌘K list in `home-motion.js`; test `tests/home-page.test.js`. |
| `hero-vt.js` | (als-v685) The tapped Home number travels into the page that opens (shared-element View Transition). Loaded non-defer by index · nutrition · sleep · weight · gym. |
| `main.html` | The "Mind" hub — reached from the bottom-nav Mind tab. |
| `identity.html` | Identity / who-you're-becoming. |
| `arc.html` | Your Arc — the long-view story of your data. |
| `settings.html` | **Settings.** Owns editing your details; the only route in is the account button in `topbar.js` (initials, top-right). Unreachable otherwise — don't "tidy" that link away. |

**Body & training**
| Page | What it is |
|---|---|
| `gym.html` | Fitness — the big one (164 KB). Workouts, sessions, lifts. |
| `body.html` | Body hub. |
| `weight.html` | Weigh-ins, **als-v759 — the approved mockup v3 (amber, Home/Sleep family)**: answer headline + morning card, the Ruler, ONE-line trend chart (Weight · Fat % · Muscle once the scale sends them), «What the number is made of» (muscle/fat/bone bar vs 12 weeks ago), calendar + month columns + stats, Every weigh-in list (source per row). Logging = native `<dialog>`. Withings data is READ ONLY from `wt:withings` (not yet filled by anything). Storage functions untouched since als-v423 (`tests/weight-chart.test.js`). See CLAUDE.md §5. |
| `measure.html` | Body measurements. |
| `pr.html` | PR board. |
| `health.html` | Health. |
| `trends.html` | Trends across metrics. |

**Fuel**
| Page | What it is |
|---|---|
| `nutrition.html` | Nutrition (155 KB). Macros, photo→macros, and **composite meals** — foods logged together share a `grp` and draw as one row that opens (als-v439; see CLAUDE.md constraint 20 before touching an entry's `ts`). |
| `planner.html` | Meal planner. |
| `po-water.html` | Water tracker (the home water chip links here). |
| `caffeine.html` | Caffeine. |
| `supps.html` | Supplement timing. |

**Sleep** — `sleep.html` (sleep & recovery).

**Mind & life** — `ideas.html`, `movies.html`, `improve.html` (**the Library** — four worlds in one
shell: the YouTube queue, saved TikToks, **The Room** and Habits. The Room is the
archive read as a page — every grounded CORE line by shelf, what is due for
recall, and the practice list the DO lines feed. Keys `improve:videos`,
`improve:tiktoks`, `improve:habits`, `improve:profile`, **`improve:actions`**,
appKey `improve`; `improve:paused` is device-local), `scripture.html` (Bible reading tracker: page-based progress across all 66 books, the canon map, S.O.A.P. journal; key `bible:sessions`, appKey `scripture`).

**Money** — `finance.html` (the Money tab), `bills.html`.

**Nova & intelligence**
| Page | What it is |
|---|---|
| `nova-chat.html` | Nova — the conversational coach. |
| `coach.html` | Coach — the *action* view ("what to do"). |
| `insights.html` | Insight Engine — the *evidence* view ("why we think so"). |
| `morning.html` | Morning briefing. |
| `weekly.html` | Weekly review. |

**Running** — `run.html` — Chrissie's running app. Has its own manifest
(`run.webmanifest`, starts at `/run.html`) so it installs as a standalone icon,
**but since als-v326 it is a full citizen of the app**: Chrissie has her own
account, so `topbar.js` now renders the shared top bar on it — and with it the
same Back button every other page has. It keeps its own 5-tab `.rn-tabs` nav,
which is Chrissie's whole navigation, so it is the one page that gets no All
button (als-v438). The page sizes itself to the bar via `--tbh` / `setTbh()`.

**Her day** — `mera.html` — «Η μέρα μου», Chrissie's planner (als-v825). Its own
icon (`mera.webmanifest`, `mera-icon-*.png`, `mera-apple-touch.png`), Greek,
Pearl glass — the ΕΞΩΦΥΛΛΟ/Midnight rules do NOT apply. Sets `window.ALS_BARE`
so `topbar.js` gives only the login gate + SW + sync watchdog, no chrome.
Syncs ONE key, `mera:v1` (appKey `mera`) = `{_ts, v, s:"<state JSON>"}` —
whole-state last-write-wins, a string so sync.js never stamps tombstones; a seed
is `_ts:0` and a fresh phone asks the cloud before the setup can open. Cycle +
weights stay on the phone (`mera:private`, never synced). Reads `run:*` with
`readOnly:true` (never writes them — run.html stays their writer) and her
`sleep:inbox` row. `?demo=1` = the sample, own keys. Source of the design:
`design-mockups/glass-planner/` (PLAN.md). Test `tests/mera-page.test.js`.
⭐ **Push to her phone (als-v826, Φάση 3):** the PAGE plans — `st.push = {tz, days}`,
≤6 items a day with an hourly-tick window each, recomputed on every save — and
`api/_mera.js` (helper, called from `run-reminders.js` on the hourly tick) only
sends what is due. Rows, all on HER account (RUNNER_ID): `mera:push` (her phones,
written by the page with a read-before and read-back), `mera:pushlog` (what went
out today, server-written). Never Alex's `push:*`. Diag: `?mera=diag`. Test
`tests/mera-push.test.js`.
⭐ **It understands (als-v829, Φάση 6):** rules first (`parse()`); only the
parts they miss go to `api/nova-chat.js?mera=understand` → `api/_meraBrain.js`
(Groq `text` role, her JWT, 20/min). `mera-brain.js` is the ONE validator both
ends share (allow-list of actions; weight/cycle never sent, never accepted).
Corpus `tests/mera-brain.corpus.json` + `tools/mera-brain-eval.js` (`--model`
needs `GROQ_API_KEY`). Test `tests/mera-brain.test.js`; page env `tests/mera-env.js`.
Phase 4 (als-v828): the daily loop — glance strip, leftovers at the close, Sunday
taps + insights (`st.weekly`), ≤3 WOOP goals, 100 quotes, movable name days
(Orthodox Easter), monthly/yearly appointments, month view, swipe, brain dump,
voice «αναίρεση», tiered medals, hide/reorder cards — all inside `mera:v1`.

⭐ **`istoria-themata.html` ΕΙΝΑΙ Η ΤΡΙΤΗ ΓΩΝΙΑ ΤΗΣ ΙΣΤΟΡΙΑΣ (als-v573).**
Η `istoria.html` ΕΞΕΤΑΖΕΙ, το βοήθημα ΕΞΗΓΕΙ, και το ράνταρ απαντάει στο
**«τι σε ρωτάνε»**: οι αληθινές εκφωνήσεις πανελλαδικών και διαγωνισμάτων του
Κεφ. 1 ανά ενότητα, τα ζευγάρια ενοτήτων που συνδυάζουν οι εξεταστές, και
αναζήτηση λέξης → ενότητες (δείκτης ή παγίδα). Τρία αρχεία:
- `istoria-themata-index.js` — **ΠΑΡΑΓΟΜΕΝΟ**, `node tools/istoria-themata-build.js`
  (διαβάζει τις ελεγμένες παραγράφους μέσω του `tools/istoria-unit.js`). Μην το
  πειράξεις με το χέρι.
- `istoria-themata-themes.js` — **ΜΕ ΤΟ ΧΕΡΙ**, και κάθε εκφώνηση κουβαλάει το
  είδος της: `pan` (αυτούσιο PDF) · `panx` (αληθινό θέμα, φράση σε απόδοση) ·
  `diag` (αυτούσιο κριτήριο) · `mine` (**δεν έχει πέσει**).
- ⛔⛔ **ΤΟ ΣΗΜΑ ΔΕΝ ΑΝΕΒΑΙΝΕΙ ΠΟΤΕ.** Ο φρουρός `tests/istoria-themata.test.js`
  απαιτεί κάθε `pan`/`diag` να υπάρχει ΑΥΤΟΥΣΙΟ στο ανεξάρτητο
  `tests/istoria-themata.source.txt` (curl από minedu/klimaka/filologika),
  **σύγκριση ΧΩΡΙΣ ΚΕΝΑ** γιατί τα PDF σπάνε λέξεις. Έπιασε 6 δικές μου
  αποκλείσεις με την πρώτη.

⭐ **`istoria-grapto.html` — ΤΙ ΘΑ ΑΠΟΔΩΣΕΙΣ (als-v575).** Το ράνταρ λέει τι
ρωτάνε· αυτό λέει **τι γράφεις**. Ανά ζητούμενο: ΠΟΙΕΣ ΠΑΡΑΓΡΑΦΟΙ το
απαντάνε, πώς ΑΝΟΙΓΕΙ η καθεμία, και τα ΣΤΟΙΧΕΙΑ που μετράει ο διορθωτής.
- ⭐⭐ **Το Β1/Β2 δεν ζητάει ενότητα — ζητάει ΠΑΡΑΓΡΑΦΟΥΣ.** Μετρημένο:
  μικρή ενότητα (1-3 παρ.) ζητιέται ολόκληρη, μεγάλη (4-8) σε φέτα.
- ⛔⛔ **Η ΓΕΙΩΣΗ ΕΙΝΑΙ ΔΙΠΛΗ** (`tests/istoria-grapto.test.js`): κάθε
  ΑΡΙΘΜΟΣ στοιχείου + τα 2/3 του λεξιλογίου του πρέπει να υπάρχουν στις
  παράγραφους που δηλώνει, με γείωση `tests/istoria-grapto.source.txt`.
  ⚠️ Η σύγκριση λεξιλογίου γίνεται σε **ΘΕΜΑ** (κόβει ως 3 χαρακτήρες
  κατάληξης) — αλλιώς η ελληνική κλίση βγάζει 12 ψεύτικα σφάλματα.
- ⛔ **Το Γ/Δ ΔΕΝ προβλέπεται** — 11/21 ενότητες έχουν ήδη σταθεί Γ1/Δ1.
  Η σελίδα δίνει ΤΕΧΝΙΚΗ· ο φρουρός απαγορεύει να υποσχεθεί πρόβλεψη.
- ⛔ **Η σειρά βγαίνει από το `THI_THEMES`, όχι από το πλήθος των καρτών.**
  Ένα μέτρο που μετράει τον μετρητή έβαλε τη Β.2 πάνω από τη Γ.1.

⭐ **`istoria-sarosi.html` — Η ΣΑΡΩΣΗ (als-v576).** Το τελευταίο δεκάλεπτο:
ΚΑΙ ΟΙ 21 ενότητες, παράγραφο-παράγραφο — η αρχή κάθε παραγράφου (παραγόμενη)
και από κάτω τα σημεία. 310 σημεία. Καμία αλληλεπίδραση επίτηδες.
⛔⛔ Ο φρουρός γειώνει ΑΝΑ ΠΑΡΑΓΡΑΦΟ, όχι ανά ενότητα: ένα σωστό σημείο κάτω
από λάθος παράγραφο δίνει λάθος ΣΕΙΡΑ — που είναι ακριβώς αυτό που η σελίδα
ήρθε να φτιάξει.

**Study** — `latinika.html` (Λατινικά, **als-v587 — ΤΟ ΕΞΩΦΥΛΛΟ · + `latinika-eisagogi.html` /
`latinika-lectio16.html` / `latinika-lectio17.html` / `latinika-lectio18.html` /
`latinika-lectio19.html` / `latinika-lectio20.html` / `latinika-lectio21.html` / `latinika-lectio22.html` / `latinika-lectio23.html` / `latinika-lectio24.html` / `latinika-lectio25.html` / `latinika-lectio26.html` / `latinika-lectio27.html` / `latinika-lectio28.html` / `latinika-lectio29.html` / `latinika-lectio30.html` / `latinika-lectio31.html` / `latinika-lectio32.html` / `latinika-lectio33.html` / `latinika-lectio34.html` / `latinika-lectio35.html`**), `tonos.html` (Τονισμός,
als-v450), `istoria.html` (Ιστορία, als-v451, **+ `istoria-voithima.html`
(als-v542) + `istoria-themata.html` (als-v573) + `istoria-grapto.html`
(als-v575) + `istoria-sarosi.html` (als-v576)**), `arxaia.html` (Αρχαία, **ΓΝΩΣΤΟ = ΤΟ ΕΞΩΦΥΛΛΟ, als-v588**,
als-v454, **+ `arxaia-sokratis-ideas.html` (als-v538) / `arxaia-sokratis.html` /
`arxaia-platon.html` (als-v497) / `arxaia-aristotelis.html` (als-v536)**),
**`arxaia-agnosto.html` (Αρχαία · ΑΔΙΔΑΚΤΟ, als-v586 — δικό της `agn:v1`,
appKey `arxaia-agn`, τα κείμενα ζουν ως JSON στο `data/`)** and
**`arxaia-lexilogio.html` (Αρχαία · ΛΕΞΙΛΟΓΙΟ, als-v601 — το φυλλάδιο του
Πυθαγόρα σελίδα-σελίδα· λογική = `lexilogio-core.js` (το core του kit,
sha256 καρφωμένο), σελίδες = `data/lexilogio.json` + `S.extra`, πρόοδος =
`metron.lexilogio.v2`, appKey `lexilogio`· als-v780: καρτέλα «Ενότητες» =
`data/lexilogio-units.json` (μόνο ids, χτίζεται από `tools/lexilogio/units.js`)·
περίληψη χωρίς πρόγραμμα στο ράφι `arxaia.html#ag` και στην κάρτα 04, μόνο ανάγνωση)**,
**`arxaia-grammatiki.html` (Αρχαία · ΓΡΑΜΜΑΤΙΚΗ, als-v725 — το βιβλίο γραμματικής
του Πυθαγόρα ενότητα-ενότητα, «Γραφίτης»· λογική = `grammatiki-core.js`, ενότητες =
`data/grammatiki/<id>.json` + `index.json` (τα περιεχόμενα του βιβλίου), πρόοδος =
`metron.grammatiki.v1`, appKey `grammatiki`· πόρτα = κάρτα 02 της `arxaia-agnosto.html`)**,
`ekthesi.html` (Έκθεση, als-v495) are the study pages, and
**`homework.html` (School Studies, als-v483)** is the room above them.

⭐⭐⭐ **als-v586 — ΤΟ ΑΔΙΔΑΚΤΟ ΕΓΙΝΕ ΔΙΚΗ ΤΟΥ ΣΕΛΙΔΑ: `arxaia-agnosto.html`.**
Από το brief του «App Αρχαία Άγνωστο» (κατεύθυνση C του PDF, σελ. 3–10).
Έξι χώροι: Κείμενα & Μετάφραση · Γραμματική · Συντακτικό · Λεξιλόγιο ·
Πινακάκια · Αρχικοί χρόνοι.
- ⭐ **ΤΑ ΚΕΙΜΕΝΑ ΕΙΝΑΙ ΔΕΔΟΜΕΝΑ, ΟΧΙ ΚΩΔΙΚΑΣ.** `data/index.json` κρατάει τη
  λίστα· κάθε κείμενο είναι ένα `data/<id>.json`. **Νέο κείμενο = ένα αρχείο +
  ένα id. Καμία γραμμή κώδικα.** Πρώτο μέσα: `lysias-7-27-29`.
- ⛔ **ΤΟ ΕΛΛΗΝΙΚΟ ΠΕΡΙΕΧΟΜΕΝΟ ΤΩΝ JSON ΕΙΝΑΙ ΚΛΕΙΔΩΜΕΝΟ ΜΕ sha256** στο
  `tests/agnosto-page.test.js` (σταθ. 46/50) — είναι ελεγμένο λέξη προς λέξη
  από εκείνον και δεν υπάρχει μηχανή που να το ξαναβγάζει.
- ⭐ **ΚΑΜΙΑ ΚΛΗΣΗ ΜΟΝΤΕΛΟΥ.** Η διόρθωση είναι αντιγραφή-επικόλληση: η σελίδα
  φτιάχνει το μήνυμα «#διόρθωση», εκείνος το δίνει στο Claude, και κολλάει
  πίσω το JSON. Μηδέν κλειδιά, μηδέν endpoint, καμία 13η function.
- ⭐ Το πολυτονικό γράφεται από **κανονικό ελληνικό πληκτρολόγιο**: γράμμα →
  σημάδι (`⌥1`–`⌥7` ή τα κουμπιά) → το σημάδι μπαίνει στο ΤΕΛΕΥΤΑΙΟ φωνήεν.
  ⚠️ Η σειρά χτίζεται ΜΕ ΤΟ ΧΕΡΙ (βάση + πνεύμα/διαλυτικά + τόνος +
  υπογεγραμμένη): πνεύμα και τόνος έχουν την ΙΔΙΑ combining class, άρα το NFC
  **δεν** τα αναδιατάσσει και «α + οξεία + ψιλή» δεν συντίθεται ποτέ σε ἄ.
- Η κάρτα «Αρχαία · άγνωστο» του School Studies δείχνει εδώ· **οι σελίδες του
  φυλλαδίου (αρχικοί χρόνοι) μένουν στο `arxaia.html#ag`**, που ξέρει τα ids
  τους. Τίποτα δεν σβήστηκε.

⭐⭐⭐ **als-v581 — ΟΙ ΕΡΓΑΣΙΕΣ ΕΓΙΝΑΝ ΔΙΚΗ ΤΟΥΣ ΣΕΛΙΔΑ: `ergasies.html` («Ατζέντα»).**
Δική του εντολή, 26/09/26: *«το πατζε εργασιες μεσα στο αππ — θελω να κανεις
ακριβως αυτο το αρτιφακτ, ακριβως οπως ειναι»*. Η σελίδα είναι το αρτιφακτ
ΑΥΤΟΥΣΙΟ (CSS, markup, μηχανή, κινήσεις, ήχος) με ΔΥΟ αλλαγές ουσίας και
καμία στην εμφάνιση:
- **Αποθήκη = `hw:v1`**, όχι δικό της κλειδί. Οι `tasks` γίνονται εργασίες, τα
  `exams` γίνονται διαγωνίσματα, το `timetable` ΕΙΝΑΙ το πρόγραμμα
  φροντιστηρίου των ρυθμίσεων. Ίδιο `appKey:'homework'`, ίδια `BUNDLES`,
  καμία νέα γραμμή στο cloud, καμία νέα θέση στο `vercel.json`.
- **Η έξυπνη ανάγνωση = το ΔΩΡΕΑΝ μυαλό μας** (`role:'text'` → Groq), σαν
  κούριερ `?agenda=1` μέσα στο `api/run-reminders.js`. Πέφτει ΠΑΝΤΑ πίσω στον
  τοπικό parser και το λέει στην οθόνη.

⭐ **als-v582 — Η ΣΕΛΙΔΑ ΑΠΕΚΤΗΣΕ ΕΞΟΔΟ.** Δική του αναφορά, 27/09/26:
*«μπήκα μέσα και δεν μπορώ να πάω κάπως πίσω»*. Δεν φοράει το topbar, και στο
εγκατεστημένο PWA δεν υπάρχει μπάρα browser — ήταν κυριολεκτικά αδιέξοδο. Το
`.back` είναι **σύνδεσμος** προς `homework.html#kentro` (όχι `history.back()`),
**με ΛΕΞΗ** («School Studies», όπως ονομάζεται ο προορισμός), δανεική γεωμετρία
από το `.iconbtn` των ρυθμίσεων, **μετρημένη αντίθεση 10,15:1**. Στο κινητό
γίνεται μπάρα πλοήγησης σε δική της γραμμή, αλλιώς έσπαγε την ημερομηνία.
Σταθ. 64 · φρουρός: ενότητα Η του `tests/ergasies-store.test.js`.

⭐⭐ **als-v584 — ΤΟ ΣΥΡΤΑΡΙ ΔΕΝ ΣΥΜΠΙΕΖΕΤΑΙ ΠΙΑ.** Δική του αναφορά: το
διαγώνισμα Αρχαίων ζωγράφιζε την ύλη ΠΑΝΩ στα πεδία. Το `.dw-b` είναι
flex-στήλη με περιορισμένο ύψος, άρα μάζευε τα παιδιά του αντί να κυλήσει
(ύλη **74px ενώ το περιεχόμενο 473px**). `.dw-b>*{flex-shrink:0}`. Σταθ. 66 ·
φρουρός: ενότητα Ι, σε **αληθινό** ύψος οθόνης — στα 2350px το bug δεν υπάρχει.

⭐⭐ **als-v583 — ΤΟ ΣΚΕΤΟ ΔΙΑΓΩΝΙΣΜΑ ΜΠΑΙΝΕΙ ΤΩΡΑ.** Δική του αναφορά:
*«δεν με αφήνει να πατήσω enter»*. Στο «διαγ ιστορια τεταρτη» κάθε λέξη είναι
λέξη-κλειδί, άρα ο τίτλος έβγαινε ΚΕΝΟΣ — και ο τίτλος ήταν υποχρεωτικός, με
**δύο σιωπηλά `return`** και κουμπί ζωγραφισμένο `disabled`. Τώρα η σελίδα λέει
τι λείπει, βάφει το πεδίο, και το Enter πάει τον κέρσορα εκεί. Σταθ. 65 ·
φρουρός: ενότητα Θ του `tests/ergasies-store.test.js`.

⛔⛔ **ΤΟ `t.src` ΤΟΥ `hw:v1` ΔΕΝ ΕΙΝΑΙ Η ΠΗΓΗ — ΕΙΝΑΙ Η ΦΩΤΟΓΡΑΦΙΑ**
(`{type:'photo', id}` → `hw:pics`). Το αρτιφακτ λέει `src` τη ΠΗΓΗ
(σχολείο/φροντιστήριο)· αν είχαν πέσει στο ίδιο όνομα, η πρώτη αλλαγή πηγής θα
έσβηνε τη φωτογραφία της εργασίας του, σιωπηλά και μόνιμα. Η πηγή γράφεται στο
ΝΕΟ πεδίο **`from`**. Νέα πεδία που προσθέτει η Ατζέντα, όλα αθώα για την παλιά
σελίδα: `from` · `cat` · `steps[{t,d}]` · `important` · `grade` · `lathi` ·
`hw:v1.agenda` (χάρτης εγγραφών με `_ts`: `prefs` + `sch0…sch6`).

🔴 **ΤΟ ΠΑΛΙΟ ΔΩΜΑΤΙΟ `#ergasies` ΤΗΣ `homework.html` ΖΕΙ ΑΚΟΜΗ** και είναι
πλέον ΑΠΡΟΣΙΤΟ από την πλοήγηση (μόνο με hash). **ΕΠΟΜΕΝΗ ΚΙΝΗΣΗ: να ξακριστεί
ολόκληρο** — markup, τα ~130 `body.hw-door-ergasies` του CSS, και η πόρτα από
το `DOORS`. Μια νεκρή πόρτα έζησε εδώ **50 εκδόσεις** την προηγούμενη φορά.
Ο έλεγχός της είναι το `tests/ergasies-store.test.js` — ο ΜΟΝΟΣ του repo που
ανοίγει αληθινό Chrome, επειδή δύο σοβαρά bugs αυτής της έκδοσης ήταν αόρατα
σε κάθε στατικό έλεγχο.

⭐⭐⭐ **als-v546 — Ο ΜΕΤΑΦΡΑΣΤΗΣ ΕΝΟΤΗΤΑΣ + ΤΟ SKILL.** Δική του απαίτηση:
*«δεν μπορω να σπαταλησω ενα βεεκλυ λιμιτ απλα για να φτιαχνουμε τα προηγουμενα»*.
`tools/istoria-unit.js <id>` κατεβάζει την ενότητα από το ebooks.edu.gr και την
ενώνει με ό,τι είναι **ΗΔΗ ελεγμένο** στο `istoria-data.js`. **Μηδέν μοντέλο,
μηδέν κόστος, τρέχει όσες φορές θες.** Βγάζει παραγράφους · `sic` · λεξιλόγιο ·
όρους Α1 · χρονολόγιο · σκελετό · υποψήφια Σ/Λ · **και τον χάρτη «ποια**
**παράγραφος»** για τα Β1/Β2. Ό,τι θέλει άνθρωπο είναι σημειωμένο `ΣΥΜΠΛΗΡΩΣΕ`.
**13/13 ενότητες, 68 παράγραφοι, 214 λεξιλόγιο, 63 όροι, 156 Σ/Λ, ΜΗΔΕΝ άγκυρα
εκτός κειμένου.** Το μόνιμο recipe ζει στο `~/.claude/skills/istoria-enotita/`.

⚠️ **ΤΕΣΣΕΡΑ ΠΡΑΓΜΑΤΑ ΤΟΥ EBOOK ΠΟΥ ΔΕΝ ΕΙΝΑΙ ΚΕΙΜΕΝΟ ΤΟΥ ΒΙΒΛΙΟΥ**, και κάθε ένα
σταμάτησε τον μεταφραστή μέχρι να αντιμετωπιστεί ΔΟΜΙΚΑ: λεζάντες εικόνων
(`.image_text`) · πλαϊνά πλαίσια (`.box_cyan`) · **δείκτες υποσημείωσης `<sup>`**
(«χαμηλά επίπεδα1.») · **λέξεις σπασμένες σε αλλαγή γραμμής** («Αμβρακικού-
Παγασητικού»). ⛔ Ο δείκτης υποσημείωσης βγαίνει από το `<sup>`, **ΠΟΤΕ με regex
σε ψηφία** — θα έτρωγε αληθινούς αριθμούς.

⭐⭐ **als-v545 — Ο ΧΑΡΤΗΣ ΕΓΙΝΕ ΠΙΝΑΚΑΣ ΠΕΡΙΕΧΟΜΕΝΩΝ.** Ήταν 105 πανομοιότυπα
κουτιά με **ΕΝΑ** που είχε περιεχόμενο, και η φράση «Δεν έχει φτιαχτεί ακόμα»
τυπωμένη **68 φορές** ενώ τη λέει ήδη το υπόμνημα (σταθ. 53). Τώρα: τυπογραφική
λίστα, και **κουτί φοράει ΜΟΝΟ ό,τι έχει περιεχόμενο**. Μηδέν απώλεια — ίδιοι
τίτλοι, ίδια σειρά. Μαζί: τίτλοι κεφαλαίων σε πεζά με τόνους (5, στο χέρι, ίδιες
λέξεις), `align-items:start` σε 6 πλέγματα (καμία κάρτα δεν κρατάει τον αέρα της
διπλανής), ενιαία γραφή «X / Y», και υπόμνημα που δείχνει **ΤΙ ΒΛΕΠΕΙΣ ΟΝΤΩΣ**.
⚠️ **ΤΡΕΙΣ ΜΕΤΡΗΣΕΙΣ ΑΝΤΙΘΕΣΗΣ, ΟΧΙ ΕΙΚΑΣΙΕΣ:** το `--faint` ήταν **2,69:1**
στην ετικέτα «Εκτός ύλης» και στο **✕ που σβήνει πλαγιότιτλο** (als-v525 ξανά)·
και το `--muted` πέφτει σε **4,34:1 ΜΕΣΑ στην έτοιμη κάρτα**, γιατί το
κεχριμπαρένιο φόντο ανεβάζει το φόντο σε ~rgb(53,48,45). Όλα ανέβηκαν.

⭐⭐⭐ **als-v544 — ΤΟ ΒΟΗΘΗΜΑ ΕΓΙΝΕ Η ΠΟΡΤΑ ΤΗΣ ΙΣΤΟΡΙΑΣ.** Από το School
Studies, η κάρτα «Ιστορία» ανοίγει το **`istoria-voithima.html`**.
⚠️⚠️ **ΔΥΟ ΠΟΡΤΕΣ, ΚΑΙ ΔΕΝ ΓΙΝΟΝΤΑΙ ΜΙΑ:** το `SUBJ.istoria` έχει πλέον
`door` (η κάρτα → βοήθημα) ΚΑΙ `page` (βαθύ link ενότητας → `istoria.html`).
Η μηχανή ανάκλησης διαβάζει `#recall:u:<id>` και κατέχει το `ist:v1`· το
βοήθημα έχει ΜΙΑ ενότητα, άρα κάθε βαθύ link προς τα εκεί θα προσγειωνόταν
σιωπηλά σε αδιέξοδο. **Η `istoria.html` ΔΕΝ πέθανε**: στέκει μόνη της, με
ρητό σύνδεσμο «Η μηχανή ανάκλησης · Ο πλαγιότιτλος» στο τέλος της Αρχικής.

⭐⭐⭐ **als-v543 — ΤΟ ΒΟΗΘΗΜΑ ΕΓΙΝΕ ΟΛΟΚΛΗΡΟ ΤΟ ΒΙΒΛΙΟ.** Δική του απόφαση:
το βοήθημα **αντικαθιστά** την `istoria.html` ως το σπίτι της Ιστορίας, και κάθε
ενότητα φτιάχνεται μία-μία. Τώρα έχει **Αρχική** («Όλη η ύλη, στη θέση της»),
**χάρτη ύλης** με 5 κεφάλαια / 27 υποενότητες / **105 ενότητες**, και δύο
συγκεντρωτικές οθόνες: **Όλοι οι ορισμοί μου** και **Όλες οι χρονολογίες**.
Πλοήγηση με hash (`#/` · `#/k1-g4/text` · `#/orismoi` · `#/xronologies`).

- **Οι τίτλοι ΔΕΝ γράφτηκαν από μνήμη**: curl σε 24 σελίδες του ebooks.edu.gr.
  ⚠️ Δύο παγίδες πληρώθηκαν: το «1. Τα δημογραφικά δεδομένα» ζει σε
  `span.bold` (όχι `div.title`), και το βιβλίο γράφει **«1.Η έξοδος» χωρίς κενό** —
  ένα φίλτρο που απαιτούσε κενό εξαφάνισε **3 ενότητες σιωπηλά**. Επίσης όλος ο
  **20ός αιώνας του Προσφυγικού** ζει σε `index3_7…3_11`, εκτός της πρώτης σάρωσης.
- ⭐ **ΤΑ ID ΕΙΝΑΙ ΣΥΜΒΟΛΑΙΟ** (`k<κεφ>-<λατινικό><αρ>`): κουβαλάνε τις σημειώσεις.
  **Το κεφ. 3 έχει ΔΥΟ μέρη που ξεκινούν και τα δύο από το «Α»** → 11 διπλά id,
  δηλαδή δύο ενότητες με κοινούς πλαγιότιτλους. Ο 20ός πήρε **`k3b-`**.
  Το **`k1-g4` δεν αλλάζει ΠΟΤΕ**.
- **Η εξεταστέα ύλη σημειώνεται, ΔΕΝ φιλτράρει** (Υ.Α. 90176/Δ2/06-07-2026,
  ΦΕΚ Β΄ 4210 — **μία πηγή**). Λάθος πηγή χάνει ετικέτα, ποτέ ενότητα.
- ⭐ Έλεγχος σε **αληθινό 400px μέσω CDP**: το `--window-size` του Chrome
  **κλειδώνει στα 500**, οπότε κάθε «screenshot στα 400» είναι κρόπ ενός 500άρη
  — δείχνει υπερχείλιση που δεν υπάρχει και κρύβει αυτήν που υπάρχει.

⭐⭐ **`istoria-voithima.html` ΕΙΝΑΙ Η ΑΛΛΗ ΜΙΣΗ ΔΟΥΛΕΙΑ ΤΗΣ ΙΣΤΟΡΙΑΣ (als-v542).**
Η `istoria.html` ΕΞΕΤΑΖΕΙ (πλαγιότιτλος, βαθμολόγηση ανά στοιχείο)· το βοήθημα
σε κάνει να ΚΑΤΑΛΑΒΕΙΣ πρώτα (⭐ als-v805: ΚΑΘΕ ενότητα, Κεφ.1–3, ανοίγει στην «Η αλυσίδα»· το «Κατάλαβέ το» κρύβεται όπου υπάρχει αλυσίδα, και το test απαιτεί αλυσίδα σε κάθε νέα ενότητα). Επτά καρτέλες ανά ενότητα — **Κατάλαβέ το ·
Σχεδιάγραμμα · Χρονολόγιο · Λεξικό · Fun facts · Κείμενο · Πηγές** — και
**22 έτοιμες ενότητες** από τις 105 του χάρτη: **ΟΛΟΚΛΗΡΟ το κεφάλαιο 1**
(Α.1-Α.2 · Β.1-Β.10 · Γ.1-Γ.9, δηλαδή 21/21 εντός ύλης) και, από την
**als-v589**, η πρώτη ενότητα του **κεφαλαίου 2**: **Κεφ. 2 · Α.1**
«Πελατειακά δίκτυα επί τουρκοκρατίας». Νέα ενότητα = ένα νέο
αντικείμενο στον πίνακα `CHAPTERS` + ένα `CHAPTERS[n].diagram` στο δεύτερο
`<script>` + **δικό της αρχείο γείωσης** `tests/istoria-voithima-<id>.source.txt`
και δικό της μπλοκ «ζωγραφίζει» στον φρουρό. Το μηχανικό μέρος το τρέχει
δωρεάν το `tools/istoria-unit.js` (skill `istoria-enotita`). ⭐ Ο φρουρός έχει
και **οριζόντιο** έλεγχο (§3γ): δάπεδα ποιότητας και πληρότητα πεδίων σε **όλες**
τις ενότητες μαζί — τον χρειάστηκε, γιατί η Γ.4 είχε δύο πηγές χωρίς «δικό μου
σχόλιο» και κανένας κάθετος έλεγχος δεν μπορούσε να το δει. Ο ίδιος πίνακας
τυπώνεται και με το χέρι: `node tools/istoria-audit.js`.

⭐ **ΟΙ ΧΑΡΤΕΣ (als-v806, δική του εντολή 01/12/26).** Καρτέλα «Ο χάρτης» (3η, ΠΡΟΑΙΡΕΤΙΚΗ,
`needs:"xartis"`, πλήκτρο F = όλη η οθόνη) σε κάθε ενότητα του `XUNITS` · σελίδα
`#/kefalaio-N-xartes` (ο δρόμος + οι χάρτες κεφαλαίου του `XCH` + ένας ανά ενότητα) · στοίβα
χαρτιών στην αρχική. Εικόνες: `xartes/istoria/<id>-{t,m,f}.webp` (720/2000/3600) από τα PNG του
`~/School study /Ιστορία/Χάρτες Ιστορίας/` (`cwebp -resize`). Νέος χάρτης = 3 webp + μία λέξη
στο `XUNITS`/`XCH`· το test κοκκινίζει αν λείπει αρχείο. Η μεγέθυνση = native `<dialog id="xv">`.

⭐ **ΚΑΡΤΕΛΑ «Βίντεο» (als-v590) — η 8η, ΠΡΟΑΙΡΕΤΙΚΗ.** Μια ενότητα με πεδίο
`video: { src, poster }` στο `CHAPTERS` αποκτά καρτέλα «Βίντεο» (πλήκτρο 8,
μετά τις επτά)· χωρίς το πεδίο, ούτε καρτέλα ούτε πάνελ, και ένα `#/…/video`
πέφτει στο «Κατάλαβέ το». Το `TABS[i].needs` + `tabsFor(CH)` το κάνει αυτό.
Τα αρχεία ζουν στο `videos/istoria/<id>.mp4` (+ `<id>.jpg` poster),
remux με `-movflags +faststart`. Πρώτη: **Γ.4** (`k1-g4`). Τα βίντεο τα φτιάχνει
το **`video-kit/`** (skill `historically-video`, διάβασε ΟΛΑ τα `video-kit/docs/`
πρώτα· το επίπεδο της Γ.4 είναι το ελάχιστο). ⚠️ Το `sw.js` ΔΕΝ περνάει
Range requests (`<video>`): το Safari αρνείται βίντεο με ranges από worker.
Το `video-kit/` είναι εργαλείο του Mac: `.vercelignore` + εκτός smoke-test.

- **Ο σχεδιασμός δεν είναι δικός μου** και μπήκε ΑΥΤΟΥΣΙΟΣ: τον έφτιαξε ο Αλεξ
  με το Claude Cowork και είπε *«αυτη η δομη μαρεσει πολυ περισσοτερο απο ο,τι
  μου χεις φτιαξει εσυ για την ιστορια»*. Οι αλλαγές γίνονται **μία-μία**.
- **Δικές του σημειώσεις πάνω στο βιβλίο:** διαλέγεις κομμάτι του κειμένου και
  το κάνεις **Πλαγιότιτλο** (μπαίνει στο περιθώριο) ή **Ορισμό**. Κλειδιά
  `istoria:notes:<chapterId>`, appKey **`istoria`**, prefix δηλωμένο στο
  `backup.html` — αλλιώς συγχρονίζονται και **δεν ανακτώνται**.
- ⛔⛔ **ΚΑΜΙΑ `topbar.js` ΕΔΩ, ΚΑΙ ΕΙΝΑΙ ΚΑΝΟΝΑΣ.** Η σελίδα έχει τέσσερα
  `position:fixed` παιδιά (`.selbar` · `.pop` · `.tip` · `.toast`) και το
  `topbar.js` βάζει animation με fill-mode στο ίδιο το `<body>` (σταθερή αρχή
  18) — και τα τέσσερα θα σχεδιάζονταν εκτός οθόνης, χωρίς κανένα σφάλμα.
  Γι αυτό η σελίδα δίνει μόνη της τον δρόμο πίσω (`.back` → `istoria.html`),
  ίδιο σχήμα με τα δορυφορικά πακέτα των Αρχαίων.
- **Τα τρία τυπογραφικά του βιβλίου μένουν** («μεγάλο δάνεια» · «Το ποσά αυτά» ·
  «προέβει») και σημειώνονται με κυματιστή υπογράμμιση. Το κείμενο είναι
  ταυτόσημο με το ebooks.edu.gr χαρακτήρα προς χαρακτήρα, με **δύο ανεξάρτητους
  εξαγωγείς** — ένα αρχείο γείωσης **ανά ενότητα** κρατάει την πηγή και το sha
  (`istoria-voithima.source.txt` Γ.4 · `-g3` · `-g2` · `-a1` · `-a2` · `-b1` … `-b10` · `-g1` … `-g9` ·
  `-k2a1` · `-k2a2` · `-k2a4`). ⚠️ Η Α.1 ζει σε
  ΑΛΛΗ σελίδα του βιβλίου (`index1_2`): το κεφ. 1 είναι μοιρασμένο σε **τρία
  αρχεία, ένα ανά τμήμα** — `index1_2` = Α, `index1_3` = Β, `index1_4` = Γ.
  Το κεφ. 2 έχει **πέντε** (`index2_2` … `index2_6`, ένα ανά τμήμα Α-Ε).
- ⭐⭐ **als-v589 · Η ΠΡΩΤΗ ΕΝΟΤΗΤΑ ΕΞΩ ΑΠΟ ΤΟ ΚΕΦΑΛΑΙΟ 1 ΕΒΓΑΛΕ ΔΥΟ BUG ΤΟΥ
  ΕΡΓΑΛΕΙΟΥ ΚΑΙ ΕΝΑ ΚΑΡΦΩΜΕΝΟ ΝΟΥΜΕΡΟ ΤΟΥ ΦΡΟΥΡΟΥ.** Κανένα δεν μπορούσε να
  φανεί όσο υπήρχε ένα κεφάλαιο:
  1. `corpusFor()` κρατούσε μόνο το «a1» από το «k2-a1» και **έπιανε το «a1a»
     του κεφ. 1** (δημογραφικά δεδομένα) — το `istoria-data.js` είναι corpus
     ΜΟΝΟ του κεφ. 1 και τα id του δεν λένε κεφάλαιο. Μπήκε ρητός έλεγχος.
  2. Η ενότητα έχει **κουκκιδολίστα** (`<ul>` με τρία `<li>`), σχήμα που δεν
     υπάρχει πουθενά στο κεφ. 1. Ο εξαγωγέας Α μαζεύει μόνο `<p>` και **έχανε
     τους τρεις λόγους**· ο Β τους έβλεπε: 3 vs 4. ⭐ Η διόρθωση μπήκε στο
     **ΚΟΙΝΟ** `stripChrome()` ώστε να μείνουν **ανεξάρτητοι μάρτυρες** — αν
     διόρθωνα μόνο τον Α, θα είχα δύο εξαγωγείς που συμφωνούν γιατί τους έκανα
     ίδιους. Και οι 22 ενότητες του κεφ. 1 ξανατρέχτηκαν πριν/μετά:
     **byte-ταυτόσημες**.
  3. Ο φρουρός απαιτούσε **≥5 γεγονότα χρονολογίου**. Ήταν το ελάχιστο του
     κεφ. 1, όχι κανόνας: η Κεφ.2 · Α.1 αναλύει κοινωνικό μηχανισμό και η
     πρόζα της γράφει **μία** περίοδο («1715-1821»). Το κατώφλι βγαίνει πλέον
     **από το υλικό** (≥ τα διακριτά έτη της πρόζας, ποτέ <2) και μπήκε
     ισχυρότερος έλεγχος **κάλυψης**: κάθε έτος της πρόζας πρέπει να είναι
     προσιτό από το χρονολόγιο ή την `period`.
  ⭐ Τρίτος μάρτυρας για τη γείωση: tokenizer+στοίβα γονέων αντί regex —
  έβγαλε τις ίδιες 4 παραγράφους χαρακτήρα προς χαρακτήρα.
- ⭐ **als-v592 · Κεφ.2 · Α.4 «Τα κόμματα ως εκφραστές του πνεύματος της εποχής»** (23 ενότητες).
  Δύο από τις πέντε παραγράφους είναι **γυμνό κείμενο έξω από `<p>`** στο ebook (η 3η
  ανοίγει νέα σελίδα μέσα σε `<td>`, η 5η κάθεται μετά τον πίνακα διάταξης): ο Α τις
  έχανε, 3 vs 5. Διόρθωση στο κοινό `stripChrome()` (`wrapBare`) + δύο κενά που βγήκαν
  μαζί (`box_cyan` με `style`, υπότιτλοι σε `div.title`). Και οι 105 ενότητες
  ξανατρέχτηκαν: όσες έβγαιναν (69) **byte-ταυτόσημες**, και άλλες 17 βγαίνουν τώρα.
  Πηγές: υποσημ. 8 (Hering 1992) · 9 («Αθηνά» 1838) · και η Α.3 του ίδιου βιβλίου.
- ⭐ **als-v595 · Κεφ.2 · Α.2 «Η διαμόρφωση νέων δεδομένων κατά την Επανάσταση»** (24 ενότητες).
  Ο εξαγωγέας της als-v592 την έβγαλε καθαρή με την πρώτη: τρεις μάρτυρες 7/7. Το ebook έχει
  **τέσσερα** πλαίσια πηγών ενώ το σχήμα θέλει ακριβώς 3 — ο Βακαλόπουλος/Κασομούλης (υποσημ. 5)
  μπήκε στο σώμα της πράξης του 2ου εμφυλίου, με φρουρό. Πηγές: Δραγούμης · Σύνταγμα Τροιζήνας ·
  Δεσποτόπουλος. Κανένα τυπογραφικό· χρονολόγιο 1822-1825 του βιβλίου + 1821/1827/1828 «Πλαίσιο».
- ⭐ **als-v597 · Κεφ.2 · Β.1 «Το σύνταγμα του 1844»** (25 ενότητες). Πρώτη από το `index2_3`
  (νέο sha `a2c3447b…`): τρεις μάρτυρες 9/9 (ο τρίτος σε Python, δεντρικός). **Πέντε** τυπογραφικά
  στην πρόζα, ανάμεσά τους **λατινικό v** («vέους») και αριθμός υποσημείωσης κολλημένος στη λέξη
  («ψηφοφορίας10»). Μία μόνο υποσημείωση δίπλα της (10, Διαμαντούρος)· οι άλλες δύο πηγές είναι
  του ίδιου αρχείου, δηλωμένα: υποσημ. 12 (Δραγούμης, νοθεία — Β.2) και 16 (σύνταγμα 1864 — Β.4).
  Χρονολόγιο: 1843 · 1843-44 του βιβλίου + 1844/1862/1864 «Πλαίσιο».
- ⭐ **als-v603 · Κεφ.2 · Α.3 «Τα πρώτα ελληνικά κόμματα»** (26 ενότητες — το τμήμα Α ΚΛΕΙΣΕ).
  Ίδιο `index2_2`, ίδιο sha· τρεις μάρτυρες 12/12, η 11η γυμνό κείμενο μετά από λεζάντα.
  **Δύο** τυπογραφικά που το script δεν είδε (χαμένος τόνος πριν από εγκλιτικό: «αποκατάσταση
  τους», «πρότυπο τους»). Μηδέν υποσημειώσεις δίπλα της — πηγές του ίδιου αρχείου, δηλωμένα:
  υποσημ. 9 («Αθηνά» 1838) · υποσημ. 7 (Δεσποτόπουλος) · Α.2 («δεν επιβεβαιώνεται»).
  ⭐ Δική του ζήτηση: το σχεδιάγραμμα ΚΛΕΙΝΕΙ με **αντιπαραβολή των τριών κομμάτων**
  (τρεις κόμβοι + πίνακας 8 κριτηρίων). Χρονολόγιο: 1820 · 1844 + 1828/1831/1833 «Πλαίσιο».
- ⭐ **als-v604 · Κεφ.2 · Β.2 «Η παρακμή των «ξενικών» κομμάτων…»** (27 ενότητες) — `index2_3`, ίδιο sha με τη Β.1, τρεις εξαγωγείς 5/5· δύο τυπογραφικά («νέεςανάγκες», «κόμματος του»)· πηγές = υποσημ. 11 · 12 · 13-14· σχεδιάγραμμα που κλείνει με αντιπαραβολή + πίνακα κριτηρίων.
- ⭐ **als-v605 · Κεφ.2 · Β.3 «Η «νέα γενιά»»** (28 ενότητες) — `index2_3`, ίδιο sha, τρεις εξαγωγείς 3/3· τρία τυπογραφικά («καταβολές.Οι», «πρόγονοι τους», «Οκτωβοίου»)· μηδέν υποσημειώσεις δίπλα → πηγές = 2 λεζάντες + υποσημ. 15 (Ψήφισμα)· σχεδιάγραμμα που κλείνει με αντιπαραβολή 3 πρωταγωνιστών· `tests/istoria-voithima-k2b3.source.txt`.
- ⭐ **als-v606 · Κεφ.2 · Β.4 «Η Εθνοσυνέλευση του 1862-1864»** (29 ενότητες) — ⭐ **ΤΟ ΤΜΗΜΑ Β ΚΛΕΙΣΕ** (Β.1-Β.4). `index2_3`, ίδιο sha, τρεις εξαγωγείς 7/7 ως το ΤΕΛΟΣ του αρχείου (χωρίς Matomo)· ΠΕΝΤΕ τυπογραφικά («ποτ», όνομα που λείπει μετά το «και τον», πρόταση τυπωμένη ΔΥΟ φορές, δύο ορφανοί αστερίσκοι — εδώ ΜΕ λήμμα)· πηγές = υποσημ. 15 · 16 · 17· σχεδιάγραμμα κλείνει με αντιπαραβολή πεδινοί · ορεινοί · Εθνικόν Κομιτάτον. ΕΠΟΜΕΝΟ: Γ.1 «Η εδραίωση του δικομματισμού» (νέο αρχείο βιβλίου).
- ⭐ **als-v612 · Κεφ.2 · Γ.2 «Η οργάνωση των κομμάτων κατά το τελευταίο τέταρτο του 19ου αιώνα»** (31 ενότητες) — ίδιο `index2_4`, ίδιο sha (`tests/istoria-voithima-k2g2.source.txt`), τρεις εξαγωγείς 9/9 χωρίς αλλαγή εξαγωγέα (η 5η § = γυμνό κείμενο σε `<td>`)· **μηδέν τυπογραφικά πρόζας** — «όνο κυρίαρχων»/«Ααφνής» είναι του χρωμίου, στις Πηγές, όχι στο `sic`· Πηγές = υποσημ. 19 + 2 λεζάντες· αντιπαραβολή βάση · υποψήφιοι · βουλευτές.
- ⭐ **als-v642 · Κεφ.2 · Γ.3 «Από τη χρεοκοπία στο στρατιωτικό κίνημα στο Γουδί (1893-1909)»** (32 ενότητες, ΤΟ ΤΜΗΜΑ Γ ΚΛΕΙΣΕ) — ίδιο `index2_4`, ίδιο sha (`tests/istoria-voithima-k2g3.source.txt`), η ΤΕΛΕΥΤΑΙΑ ενότητα του αρχείου (ex3 end `""`), τρεις εξαγωγείς 6/6· ένα τυπογραφικό πρόζας («τους.Στο»)· τα «τον» των λεζαντών = χρώμιο, στις Πηγές· Πηγές = υποσημ. 20 + 21 + 4 λεζάντες· αντιπαραβολή κόμματα · Ιάπωνες · Στρατιωτικός Σύνδεσμος.
- ⭐ **als-v643 · Κεφ.2 · Δ.1 «Το κόμμα των Φιλελευθέρων»** (33 ενότητες, ΤΟ ΤΜΗΜΑ Δ ΑΝΟΙΞΕ) — ΝΕΟ αρχείο βιβλίου `index2_5`, νέο sha (`tests/istoria-voithima-k2d1.source.txt`), τρεις εξαγωγείς 8/8· τέσσερα τυπογραφικά πρόζας (ορφανός αστερίσκος «σοσιαλδημοκρατική*» με λήμμα · «συμμετάσχουνστις» · δύο κτητικά χωρίς 2ο τόνο)· Πηγές = υποσημ. 22 + 1 λεζάντα + η Κεφ.2 Γ.3· αντιπαραβολή οι τρεις εκλογές (Αύγ. 1910 · Νοέ. 1910 · Μάρ. 1912).
- ⭐ **als-v644 · Κεφ.2 · Δ.2 «Τα αντιβενιζελικά κόμματα»** (34 ενότητες) — ίδιο `index2_5`, ίδιο sha (`tests/istoria-voithima-k2d2.source.txt`), τρεις εξαγωγείς 4/4· ένα τυπογραφικό πρόζας («εκπρόσωποι του»)· ⭐ η πρώτη ενότητα ΧΩΡΙΣ υποσημείωση/λεζάντα → Πηγές = Κεφ.2 Δ.1 · Γ.3 (+λεζάντα Θεοτόκη) · Δ.4, κάθε παράθεμα ελεγμένο αυτολεξεί· αντιπαραβολή Φιλελεύθεροι (Δ.1) · ραλλικό · θεοτοκικό.
- ⭐ **als-v649 · Κεφ.2 · Δ.3 «Τα αριστερά κόμματα»** (35 ενότητες) — ίδιο `index2_5`, ίδιο sha (`tests/istoria-voithima-k2d3.source.txt`), τρεις εξαγωγείς 2/2 (end «Ήδη από το 1912»· τίτλος/υπότιτλος της Δ.4 ΕΞΩ)· **μηδέν τυπογραφικά** («δηλώσεις του» παροξύτονη, «υποψήφιοι του κόμματος» άρθρο)· χωρίς υποσημείωση/λεζάντα → Πηγές = Κεφ.2 Δ.1 · Δ.2 · Δ.5, αυτολεξεί· χρονολόγιο «μέσα 1910» + «εκλ. 1910», `m` ΜΟΝΟ στο δεύτερο (η `gapText` δεν βγάζει μήνες)· αντιπαραβολή Φιλελεύθεροι (Δ.1) · αντιβενιζελικοί (Δ.2) · Λαϊκό Κόμμα. ΕΠΟΜΕΝΟ: Δ.4 «Ο εθνικός διχασμός (1915-1922)» — έχει υπότιτλους α/β.
- ⭐ **als-v671 · Κεφ.2 · Δ.4 «Ο εθνικός διχασμός (1915-1922)»** (36 ενότητες) — ίδιο `index2_5`, ίδιο sha (`tests/istoria-voithima-k2d4.source.txt`), τρεις εξαγωγείς 8/8, υπότιτλοι α./β. ΕΞΩ· **4 τυπογραφικά** (Γης · ήτανυπέρ · Νοέμβριοι · «Γερμανούς.)»)· Πηγές = οι 4 λεζάντες· χρονολόγιο 9 book + Πλαίσιο 1917/1922· αντιπαραβολή Βενιζελικοί · Αντιβενιζελικοί · βασιλιάς. ΕΠΟΜΕΝΟ: Δ.5 «Το Σοσιαλιστικό κόμμα».
- ⭐ **als-v698 · Κεφ.2 · Δ.5 «Το Σοσιαλιστικό κόμμα»** (37 ενότητες) — τελευταία του `index2_5`, ίδιο sha (`tests/istoria-voithima-k2d5.source.txt`), εξαγωγείς 2/2· με `grammi` (`tools/istoria-grammi/k2-d5.json`).
- ⭐ **als-v774 · Κεφ.2 · Ε.1 «Οι συνέπειες της Μικρασιατικής καταστροφής»** (38 ενότητες) — ΝΕΟ αρχείο `index2_6` (`tests/istoria-voithima-k2e1.source.txt`), εξαγωγείς 10/10 (ex3 `box_cyan\w*` · `<br>` σε `<li>` = νέα παράγραφος)· 2 τυπογραφικά μόνο από το PDF· με `grammi` (`tools/istoria-grammi/k2-e1.json`, 8 πλαγιότιτλοι)· πηγές = υποσημ. 23 · 24 · 25. ΕΠΟΜΕΝΟ: Ε.2.
- ⭐⭐ **als-v775 · Κεφ.2 · Ε.2 «Τα κόμματα … μέχρι τη δικτατορία του I. Μεταξά» — ΤΟ ΚΕΦ.2 ΚΛΕΙΣΕ** (39 ενότητες) — ίδιο `index2_6` ως το τέλος (`tests/istoria-voithima-k2e2.source.txt`), εξαγωγείς 9/9· 5 τυπογραφικά (4 μόνο από το PDF)· με `grammi` (`tools/istoria-grammi/k2-e2.json`, 8 πλαγιότιτλοι)· πηγές = υποσημ. 26 · 27 · 28+29.
- ⭐ **als-v785 · Κεφ.3 · Α.2 «Πρόσφυγες από τον ελλαδικό χώρο»** (42 ενότητες) — ίδιο `index3_2`, δύο box_cyan ΕΞΩ· φρουρός `tests/istoria-voithima-k3a2.source.txt`
- ⭐ **als-v807 · Κεφ.3 · Α.3 «Πρόσφυγες από τα νησιά του Αιγαίου και την Κρήτη»** (43 ενότητες) — ίδιο `index3_2`, υπότιτλοι α.-δ. ΜΕΣΑ στην ενότητα (σχεδιάγραμμα), λεζάντα Αρκαδίου = κάρτα πηγής· φρουρός `tests/istoria-voithima-k3a3.source.txt` · grammi `tools/istoria-grammi/k3-a3.json`
- ⭐ **als-v808 · Κεφ.3 · Α.4 «Η στάση της πολιτικής ηγεσίας απέναντι στο προσφυγικό ζήτημα»** (44 ενότητες, ΤΟ ΤΜΗΜΑ Α ΚΛΕΙΣΕ) — ΤΕΛΕΥΤΑΙΑ του `index3_2` (ex3 end ""), μία παράγραφος· φρουρός `tests/istoria-voithima-k3a4.source.txt` · grammi `tools/istoria-grammi/k3-a4.json`
- ⭐ **als-v814 · Κεφ.3 · Γ.1 «Η πρόνοια για τους πρόσφυγες κατά την Οθωνική περίοδο»** (45 ενότητες, ΤΟ ΤΜΗΜΑ Γ ΑΝΟΙΞΕ) — ΝΕΟ αρχείο `index3_4` (Γ.1 + Γ.2)· φρουρός `tests/istoria-voithima-k3g1.source.txt`· grammi `tools/istoria-grammi/k3-g1.json`· σκηνή «Στον χάρτη» στο `TAXIDI`.
- ⭐ **als-v816 · Κεφ.3 · Δ · ΕΙΣΑΓΩΓΗ «Πρόσφυγες και αλυτρωτικά κινήματα κατά το 19ο αιώνα»** (47 ενότητες, Η ΠΡΩΤΗ ΕΙΣΑΓΩΓΗ ΤΜΗΜΑΤΟΣ) — ΝΕΟ `index3_5`· μονάδα `intro:true` n:0 πρώτη στο τμήμα Δ (`sectionIntroSegment` στο `istoria-unit.js`)· φρουρός `tests/istoria-voithima-k3d0.source.txt`.
- ⭐ **als-v817 · Κεφ.3 · Δ.1 «Θεσσαλία, Ήπειρος, Μακεδονία»** (48 ενότητες) — ίδιο `index3_5`· 4 παράγραφοι (η 4η = `<p>` χωρίς `</p>` σε νέο div.page → το `wrapBare` του `istoria-unit.js` κλείνει πια ανοιχτό `<p>`)· «Στον χάρτη» 12 βήματα· φρουρός `tests/istoria-voithima-k3d1.source.txt`.
- ⭐ **als-v815 · Κεφ.3 · Γ.2 «Η διαμάχη αυτοχθόνων και ετεροχθόνων»** (46 ενότητες, ΤΟ ΤΜΗΜΑ Γ ΚΛΕΙΣΕ) — ίδιο `index3_4`, τελευταία του· φρουρός `tests/istoria-voithima-k3g2.source.txt`· grammi `tools/istoria-grammi/k3-g2.json` (5 κρίκοι, ο 1ος ps:2)· ⛔ χωρίς «Στον χάρτη» (πολιτική διαμάχη).
- ⭐ **als-v809 · «Στον χάρτη»** (καρτέλα `taxidi` στις k3-eis/a1/a2/a3) — η σκηνή κάθε ενότητας βήμα βήμα πάνω σε αληθινό ανάγλυφο· δεδομένα `TAXIDI` στην `istoria-voithima.html` · ανάγλυφο `xartes/istoria/anaglyfo-{vasi,mesogeios,aigaio}.webp` από `tools/istoria-anaglyfo.py`
- ⭐ **als-v784 · Κεφ.3 · Α.1 «Πρόσφυγες από τη Μικρά Ασία, την Κωνσταντινούπολη και την Κύπρο»** (41 ενότητες) — 1η αριθμημένη του Κεφ.3, ΝΕΟ αρχείο `index3_2`· φρουρός `tests/istoria-voithima-k3a1.source.txt`· grammi `tools/istoria-grammi/k3-a1.json`.
- ⭐ **als-v783 · Κεφ.3 · ΕΙΣΑΓΩΓΗ «Πρόσφυγες στην Ελλάδα κατά το 19ο αιώνα»** (40 ενότητες) — η ΠΡΩΤΗ εισαγωγή κεφαλαίου: τμήμα YLI με `intro:true` (L:"", n:0) πριν από το Α, ΝΕΟ αρχείο `index3_1` (`tests/istoria-voithima-k3eis.source.txt`, `tools/istoria-grammi/k3-eis.json`)
- ⭐ **als-v611 · Κεφ.2 · Γ.1 «Η εδραίωση του δικομματισμού»** (30 ενότητες) — ⭐ **ΤΟ ΤΜΗΜΑ Γ ΑΝΟΙΞΕ**. ΝΕΟ αρχείο `index2_4`, νέο sha (`tests/istoria-voithima-k2g1.source.txt`), τρεις εξαγωγείς 9/9· ⛔ η λίστα του προγράμματος του Τρικούπη την κόβει ο πίνακας της υποσημ. 18 (1 `<li>` μέσα στο `<td>` + 3 μετά) → 10 vs 9· διόρθωση στο ΚΟΙΝΟ `stripChrome` του `tools/istoria-unit.js` (δύο λίστες με μόνο ετικέτες ανάμεσα = μία) + ανεξάρτητα στο `ex3.py` του skill· 86/86 ενότητες byte-identical. ΕΝΑ τυπογραφικό («τον έλεγχο τους»)· πηγές = υποσημ. 18 + 2 λεζάντες· σχεδιάγραμμα Α–Ε, αντιπαραβολή «Τρία κράτη» (κράτος ως το 1870 · τρικουπικοί · δηλιγιαννικοί). Φρουρός 1613/0.
- ⭐ **Ο φρουρός ΤΡΕΧΕΙ τη σελίδα, δεν τη διαβάζει** (`tests/istoria-voithima.test.js`
  §9): τα αληθινά inline scripts σε `vm`, 7 καρτέλες / 7 πάνελ, και κάθε
  καρτέλα ελέγχεται με ΔΙΚΟ ΤΗΣ σημάδι. Γεννήθηκε επειδή μια ορφανή κλήση
  `applyThemeIcon();` άφησε τη σελίδα ΜΑΥΡΗ ενώ 64 στατικές βεβαιώσεις ήταν
  πράσινες.

⭐⭐ **`ekthesi.html` closed the last empty 30%.** Έκθεση ties with Αρχαία for
weight and had **zero data** until als-v495 — `homework.html` said so in as many
words (`page:null` → «δεν υπάρχει σελίδα ακόμη»). It owns the synonym/antonym
lexicon: `ekthesi-data.js` (the material, **hand-verified from the photographed
book page, never model-read at runtime**) and `ekthesi-engine.js` (the grader).
Store `ekt:v1` — `els` (**the truth**: one Leitner record per ΣΤΟΙΧΕΙΟ, keys
`cardId:groupId:index` where **groupId is a word, not a number**) + `words` (a
**derived translation** for `ladders.js`, rebuilt on every save, never edited by
hand) + `sessions`.

⛔⛔ **THERE IS NO SCORE, AND THAT IS HIS DECISION** (19/08/26): *«δεν μας
βαθμολογεί· όσα περισσότερα ξέρεις καλύτερο για σένα όταν γράψεις έκθεση — δεν
θέλω να με σκοτώνεις σε βαθμολογίες»*. The teacher gives a word and wants as
many synonyms/antonyms as he can recall. So there is no `PASS`, no percentage,
no `✗`. The unit of progress is **the item**: 89 words you collect, and the only
question is «το έχεις ή όχι ακόμη». The counter only goes up. Anything that
looks like a mark is pressure with nothing behind it.

⭐ **It is the only study page graded on WRITING, not speech,** which is why it
has its own engine instead of `lesson-grade.js`. Recitation pages can forgive
spelling because speech recognition does the typing; here Alex types and the
exam is on paper. Three tiers count — `ok` / `spell` / `form` — plus `cross`
(right word, **wrong column**: it re-asks, charges nothing, and is the most
useful feedback the page can give) and `extra` (outside the book — **never
penalised**).

**Two screens, and that is the whole page.** *Η ΣΕΛΙΔΑ*: the lexicon typeset as
a lexicon — no cards, no chips, no borders — where words you own are bright
ivory and the rest are dim; a fully-owned entry turns its own headword coral,
the only progress indicator inside the page. *Η ΕΞΑΣΚΗΣΗ*: **one item at a
time** — word, column, one line to type. It never re-asks what you own, it
serves one item per word before deepening (breadth first), and the shrinking
cue is always one tap away.

⚠️ **The cue never punishes.** A correct answer given with the cue leaves the
box where it is and books tomorrow — it does not advance and it does **not**
drop. An early build dropped a box for asking for help, which is the surest way
to make him never ask again.

⚠️⚠️ **«το έχω» ≠ «μου ζητείται τώρα».** An owned item that falls due is *both*,
and conflating them meant a review could never be answered — the page replied
«το έχεις ήδη, δώσε άλλο» forever. Invisible until the third night. `live()`
is the distinction; `tests/ekthesi-page.test.js` drives the real page to prove
it.

🔴🔴 **IT IS PHASES 0–4 OF AN 8-PHASE SPEC, AND IT WAS REPORTED AS FINISHED.**
Read **`docs/XREOS_V2_SPEC.md` first** (the current truth — it says what changes
and in what order; ✅ its Φάση 0, ΤΟ ΣΥΜΒΟΛΑΙΟ, shipped als-v471), then
`docs/HOMEWORK_SPEC.md` §15 (phases) and §16 (acceptance) before you touch
it or describe it. ✅ **Φάση 1 (ΤΟ ΞΑΚΡΙΣΜΑ) shipped als-v478**: the page is
**four blocks — ΜΙΑ ΑΠΟΦΑΣΗ · Η ΣΥΛΛΗΨΗ · Η ΜΕΡΑ · ΤΟ ΧΡΕΟΣ** — the dead `est`
placeholders and the «10′/20′/45′/90′» chips are gone, the seven-bar horizon is
one sentence with a **button that actually moves a task** (`hw:v1` only, never a
ladder, never an exam, never into the past), and nothing is drawn twice: one
ranking per paint, the card shows the top item and every list below shows **the
rest**.
✅ **Φάση 2 (ΟΙ ΤΡΕΙΣ ΠΟΡΤΕΣ) shipped als-v479** — one file, three doors:
`homework.html` (full) · **`#capture`** (the field, focused, everything else
folded) · **`#tonight`** (today's lessons, in order, with their real times).
✅ **ΦΑΣΗ 1 ΤΟΥ ΚΕΝΤΡΟΥ shipped als-v482** — a FOURTH door, **`#mathimata`**
(«Τα μαθήματά μου»): the four subjects over the five ladder stores, entered
from a link in the spine. ⚠️ The grouping is **read from `ladders.js`'s own
`subject` field, never re-derived here** — which is why ο τονισμός correctly
sits inside Αρχαία. Additive: the page is still THREE `hw-sec` blocks, the room
is `display:none` outside its hash, and `renderLessons4()` never writes.
✅⭐⭐ **ΤΑ ΔΙΑΓΩΝΙΣΜΑΤΑ — shipped als-v537, 5 Σεπ 2026.** Πέμπτη πόρτα,
**`#diagonismata`**: γράφει διαγώνισμα μόλις του το πουν (μάθημα · ημερομηνία ·
τίτλος με τα ΔΙΚΑ ΤΟΥ λόγια · η ύλη σε γραμμές), και όταν γυρίσει ο βαθμός τον
γράφει από πάνω. Νέος χάρτης **`hw:v1.exams`** — κανένα νέο κλειδί, κανένα νέο
appKey, τίποτα στο `sync.js`/`BUNDLES`. ⚠️ Είναι ΧΑΡΤΗΣ ΕΓΓΡΑΦΩΝ ΠΟΥ
ΞΑΝΑΓΡΑΦΟΝΤΑΙ (η ύλη διορθώνεται, ο βαθμός έρχεται μέρες μετά), άρα ζει στο
readMaps του `study-stamp.js` (σταθ. 31) και έχει ταφόπλακα `tombExam`
(σταθ. 32). ⛔ **ΔΕΝ είναι εργασία**: μια εργασία ΤΕΛΕΙΩΝΕΙ, ένα διαγώνισμα
ΓΡΑΦΕΤΑΙ και μετά γυρίζει με βαθμό — δύο κύκλοι ζωής σε μία λίστα θα σήμαιναν
ότι το «τελείωσε» λέει δύο πράγματα. Τρεις καταστάσεις, τρεις προτάσεις:
έρχεται · γραμμένο χωρίς βαθμό · γραμμένο με βαθμό (γι᾿ αυτό `grade` είναι
`null`, ποτέ `0`). Ο βαθμός κρατάει την **κλίμακά του** (/20 ή /100) — ένα «17»
χωρίς κλίμακα είναι άριστα ή αποτυχία. ⛔ Κανένας μέσος όρος από δύο κλίμακες.
⭐ **Και έκλεισε νεκρή πόρτα:** το `#programma` ήταν στο `DOORS` με κανόνα CSS
και renderer, αλλά **χωρίς γραμμή `cl.toggle`** από την als-v485 — δηλαδή ΛΕΥΚΗ
ΟΘΟΝΗ πίσω από σύνδεσμο της αρχικής. Το `tests/homework-exams.test.js` απαιτεί
τώρα, για ΚΑΘΕ κλειδί του `DOORS`, να συμφωνούν toggle και κανόνας CSS.

✅⭐⭐ **ΟΙ ΕΡΓΑΣΙΕΣ ΓΙΝΟΝΤΑΙ ΟΜΑΔΕΣ — shipped als-v487, 14 Aug 2026.** Το δωμάτιο
`#ergasies` έπαψε να είναι επίπεδη λίστα. ⭐⭐ **ΟΜΑΔΟΠΟΙΕΙ ΑΝΑ ΓΡΑΠΤΟ
(`exam || subject`), ΟΧΙ ΑΝΑ ΚΛΕΙΔΙ — και αυτό ΜΕΤΡΗΘΗΚΕ ΠΡΙΝ ΣΧΕΔΙΑΣΤΕΙ:** από
τις έξι ανοιχτές του εργασίες, **οι ΤΡΕΙΣ κάθονται στο παλιό σκέτο `arxaia`**,
κλειδί που ΔΕΝ υπάρχει στο `SUBJ_ORDER`. Ομαδοποίηση από εκείνη τη λίστα θα τις
**εξαφάνιζε σιωπηλά** και θα άφηνε τρεις άδειες στήλες δίπλα. Είναι ο κανόνας
της als-v485 («αθροίζουμε ανά `exam`, ποτέ ανά κλειδί») εφαρμοσμένος στην ΟΘΟΝΗ.
- ⭐ **Η ΔΙΑΓΝΩΣΗ ΗΤΑΝ Ο ΑΡΙΘΜΟΣ ΤΩΝ ΚΟΥΜΠΙΩΝ, ΟΧΙ ΤΟ ΧΡΩΜΑ:** κάθε γραμμή
  φορούσε ΕΞΙ chips — 36 στόχοι σε μία οθόνη, καμία ιεραρχία. Σε ηρεμία η γραμμή
  δείχνει τώρα **μηδέν κουμπιά**: κύκλος, τίτλος, είδος, ημερομηνία. Οι πράξεις
  έρχονται στο hover, **απόλυτα τοποθετημένες πάνω στην ημερομηνία**, άρα μηδέν
  μετατόπιση διάταξης. ⛔ Στο κινητό ξεδιπλώνονται — μια διαδρομή κρυμμένη πίσω
  από χειρονομία που η συσκευή δεν έχει δεν είναι κομψή, είναι σπασμένη.
- **Ο κύκλος ΑΝΤΙΚΑΘΙΣΤΑ το «Έγινε»** (ίδιο `data-done`, ίδια `toggleDone`) και
  γεμίζει με το χρώμα του μαθήματος. **Τα τελειωμένα φεύγουν σε `<details>`** —
  ως τώρα ήταν ανακατεμένα με τα ανοιχτά· «τι χρωστάω» και «τι έκανα» είναι δύο
  ερωτήσεις. ⭐⭐ Εκεί προσγειώνεται το **DONE ≠ LEARNED**.
- ⚠️⚠️ **ΤΟ ΣΟΒΑΡΟ, ΚΑΙ ΤΟ ΕΙΣΗΓΑΓΑ ΕΓΩ: σταθερή αρχή 26, ξανά.** Ένας γυμνός
  κανόνας `.hw-tacts{opacity:0}` άφηνε τα κουμπιά της **κάρτας ΜΙΑ ΑΠΟΦΑΣΗ**
  (που φοράει την ίδια κλάση χωρίς να είναι `.hw-task`) **μόνιμα αόρατα** — η
  πιο επείγουσα εργασία θα ήταν η μόνη που δεν σβήνεται από πουθενά. **Ο,τι
  κρύβει, κρύβει ΜΕΣΑ στο συστατικό του.**
- ⚠️ **ΤΡΙΑ ΠΟΥ ΒΡΗΚΕ ΤΟ RENDER:** το «Καθάρισε τα τελειωμένα» κρεμόταν ΚΑΤΩ από
  το κλειστό δίπλωμα (κουμπί που δρα σε περιεχόμενο που δεν φαίνεται) · «1
  έγιναν» αντί «1 έγινε» · και μια **τελειωμένη** εργασία τύπωνε «Δευτέρα · η
  επόμενη» — παραγόμενη προθεσμία σε κάτι που έγινε, δηλαδή απάντηση σε ερώτηση
  που δεν έγινε (σταθ. 33).
- ⚠️ **ΚΑΙ ΜΙΑ ΔΙΚΗ ΜΟΥ ΒΕΒΑΙΩΣΗ ΔΕΝ ΔΑΓΚΩΝΕ:** ο φρουρός του διχτυού ήταν
  **regex**, και ένα `if (0)` μπροστά στην κλήση άφηνε το κείμενο στη θέση του
  ενώ ο κώδικας ήταν ΝΕΚΡΟΣ (η παγίδα της als-v484). Έγινε συμπεριφορικός: το
  `l4Groups()` τρέχει σε vm και κάθε μάθημα του `SUBJ_ORDER` πρέπει να βγαίνει
  ΣΤΗΝ ΟΘΟΝΗ. ⭐ Η ομαδοποίηση ζει σε **ένα συνεχόμενο μπλοκ λογικής** με φρουρό
  στο τέλος, ώστε να κόβεται και να δοκιμάζεται με τις ΑΛΗΘΙΝΕΣ του εργασίες.
- **ΜΕΤΡΗΜΕΝΟ:** δωμάτιο @1440 **1.073 → 1.013px** (−6% ΜΕ τρεις κεφαλίδες και
  ένα δίπλωμα παραπάνω) · chips στο DOM **31 → 23** · και **0 ορατά σε ηρεμία**.
  Το όνομα «Οι εργασίες μου» έπαψε να λέγεται δύο φορές (σταθ. της als-v477).
- Δοκιμασμένο ότι δαγκώνει: **6 μεταλλάξεις**, καθαρό 0. Suite 386 → **414**.

✅⭐⭐ **ΟΙ ΚΑΡΤΕΣ ΒΓΗΚΑΝ ΜΠΡΟΣΤΑ — shipped als-v486, 14 Aug 2026.** Τα πέντε
μαθήματα έπαψαν να είναι μια γραμμή κειμένου («Τα μαθήματά μου —») και έγιναν
**η αρχική οθόνη**. Αφορμή: ένα Notion template που του άρεσε — από εκεί
κρατήθηκε **ΜΟΝΟ η πινακίδα** (`.hw-plate`), και απορρίφθηκαν ρητά οι stock
φωτογραφίες (δανεική ταυτότητα, μία με watermark TikTok) και το άδειο
ημερολόγιο. ⭐ **Η ΓΕΩΜΕΤΡΙΑ ΕΙΝΑΙ ΟΙ ΣΥΝΤΕΛΕΣΤΕΣ ΤΟΥ:** τα Αρχαία στέκονται
μαζί κάτω από ΕΝΑ γραπτό (30%), η Έκθεση πιάνει ολόκληρη γραμμή (30%, χωρίς
σελίδα ακόμη), Ιστορία+Λατινικά μοιράζονται τη σειρά (20% το καθένα). Το βάρος
γράφεται **μία φορά ανά `exam`** — δύο κάρτες με «30%» διαβάζονται 60.
- ⛔ **Η ΠΟΡΤΑ `#mathimata` ΠΕΘΑΝΕ ΜΑΖΙ, ΚΑΙ ΕΙΝΑΙ ΤΟ ΝΟΗΜΑ:** το δωμάτιό της
  περιείχε ΑΚΡΙΒΩΣ αυτές τις κάρτες (μετρημένο) — κρατώντας το, ο σύνδεσμος θα
  οδηγούσε σε αντίγραφο της οθόνης που μόλις είδες. Η πλοήγηση: **3 tabs → 2**.
  Ένα παλιό `#mathimata` bookmark δεν σπάει: άγνωστο hash → πλήρης σελίδα.
- **ΜΕΤΡΗΜΕΝΟ, και το κόστος δηλώνεται:** αρχική @1440 **830 → 1.653px**,
  @393 **821 → 1.756px**. Στο κινητό η ΣΥΛΛΗΨΗ μένει ΠΡΩΤΗ, άρα το ύψος
  προστίθεται κάτω από αυτό που χρησιμοποιεί στις 18:00. Πίσω από πόρτα τίποτα
  δεν διέρρευσε: `#capture` 160px · `#tonight` 197 · `#programma` 265 ·
  `#ergasies` 401. Overflow-x: **μηδέν σε 9 σκηνές**.
- ⚠️⚠️ **ΤΟ RENDER ΕΠΙΑΣΕ ΔΥΟ ΑΟΡΑΤΑ ΣΕ 385 ΒΕΒΑΙΩΣΕΙΣ:** (1) η πρόζα
  κεντραριζόταν στα 560 μέσα σε 880, οπότε **δύο αριστερές ακμές** ζιγκ-ζαγκάραν
  σε κάθε εναλλαγή — σωστό markup, σωστό `max-width`, λάθος γεωμετρία. Ο
  κανόνας: **ΜΙΑ αριστερή ακμή**· η στήλη κειμένου ξεκινάει από το ίδιο σημείο
  και απλώς σταματάει νωρίτερα. (2) **Το ίδιο το harness**: σκέτο
  `.hw-wrap{max-width:393px}` αφήνει το viewport στα ~500 και το PNG κόβει τη
  δεξιά στήλη — διαβάζεται σαν overflow ΤΗΣ ΣΕΛΙΔΑΣ ενώ είναι κόψιμο ΤΗΣ
  ΦΩΤΟΓΡΑΦΙΑΣ (σταθ. 30). Πρέπει να καρφωθεί ΚΑΙ το `body`.
- ⭐ **Ο κανόνας των στηλών εφαρμόστηκε ΑΝΑΠΟΔΑ, επίτηδες:** η als-v484 έκλεισε
  το κέντρο στα 560 επειδή είχε ΕΝΑ μπλοκ. Τώρα υπάρχει όγκος, άρα 880 — αλλά
  **η πρόζα και τα πεδία μένουν 560**, γιατί ο κανόνας των 75 χαρακτήρων δεν
  καταργείται επειδή δίπλα του κάθεται πλέγμα.

✅⭐⭐ **ΤΟ ΞΑΚΡΙΣΜΑ shipped als-v484 — Η ΑΡΧΙΚΗ ΟΘΟΝΗ ΕΙΝΑΙ ΤΕΣΣΕΡΑ ΠΡΑΓΜΑΤΑ.**
Alex: *«δεν μ' αρέσει υπερβολικά το οργκανάιζινγκ και το αισθητικ του πέιτζ
μόλις μπαίνω· νιώθω ότι έχει πολλά πράγματα που δεν κάνουν και τίποτα»*. Η
διάγνωση ήταν πιο άσχημη από το παράπονο: **η σελίδα δεν σχεδιάστηκε,
συσσωρεύτηκε** — κάθε φάση πρόσθετε δωμάτιο και ΚΡΑΤΟΥΣΕ ό,τι υπήρχε, ώσπου
οκτώ μπλοκ πάλευαν για την ίδια οθόνη και τρία δεν είχαν ΚΑΝΕΝΑ κουμπί.
Έμειναν: **ΤΟ ΟΝΟΜΑ · Η ΣΥΛΛΗΨΗ · ΜΙΑ ΑΠΟΦΑΣΗ · ΤΡΕΙΣ ΠΟΡΤΕΣ.**
- **Έφυγαν, με τον λόγο τους:** Ο ΧΡΟΝΟΣ (πέντε γραμμές αφαίρεσης = αριθμητική
  πριν την πράξη) · Η ΜΕΡΑ (ζωγράφιζε το πρόγραμμα που ΖΕΙ, και οι εξηγήσεις
  κάτω από κάθε slot ήμουν εγώ που του εξηγούσα τον σχεδιασμό μου) · ΤΙ ΞΕΧΝΑΩ
  (έλεγε ΑΚΡΙΒΩΣ ό,τι το δωμάτιο «Τα μαθήματά μου» — σταθ. 15) · το υποσέλιδο
  (δικαιολογούσε την αρχιτεκτονική του).
- ⛔ **Ο,ΤΙ ΣΒΗΣΤΗΚΕ ΕΙΝΑΙ ΟΘΟΝΗ, ΠΟΤΕ ΑΠΟΘΗΚΗ.** Καμία γραμμή δεδομένων, κανένα
  κλειδί, καμία σκάλα. Το `budget()` **δεν σβήστηκε** — τρέφει ακόμη το «χωράει»
  της κατάταξης· έφυγε μόνο η ζωγραφική του. Το `ladders.js` διαβάζεται σε κάθε
  paint και η μνήμη φαίνεται ΟΛΟΚΛΗΡΗ πίσω από την πόρτα των μαθημάτων.
- ⭐ **ΤΡΙΤΗ ΠΟΡΤΑ «ΑΠΟΨΕ», ΚΑΙ ΕΙΝΑΙ ΑΠΑΙΤΗΣΗ ΤΗΣ ΤΟΜΗΣ, ΟΧΙ ΠΡΟΣΘΗΚΗ.** Η μόνη
  είσοδος στο `#tonight` από τη σελίδα ήταν το «Μόνο αυτό» ΜΕΣΑ στη ΜΕΡΑ (η άλλη
  είναι το push των 21:45, που **δεν έχει χτυπήσει ποτέ**). Κόβοντας τη ΜΕΡΑ
  χωρίς αυτό, το ξαναδιάβασμα ΚΑΙ το «πες μου τα σημερινά» θα γίνονταν απρόσιτα.
  Η πόρτα είναι **μόνιμη** και η υπογραμμή της λέει «δεν ξέρω ακόμη» αντί για
  μηδέν (σταθ. 33) — μια πόρτα που εμφανίζεται μόνο όταν ξέρουμε τα μαθήματα
  είναι πόρτα που δεν μπορείς να ανοίξεις για να μας ΠΕΙΣ τα μαθήματα.
- ⭐ Η ΣΥΣΣΩΡΕΥΣΗ (`hwOver`) μετακόμισε ΜΕΣΑ στο δωμάτιο των εργασιών: μετακινεί
  ΕΡΓΑΣΙΑ, άρα η αιτία και το αποτέλεσμα είναι πλέον στην ίδια οθόνη.
- ⚠️⚠️ **ΤΟ RENDER ΒΡΗΚΕ ΔΕΥΤΕΡΟ ΠΡΑΓΜΑ, ΑΟΡΑΤΟ ΣΕ 366 ΒΕΒΑΙΩΣΕΙΣ: η δεξιά
  στήλη άδειασε.** Οι δύο στήλες (320px + περιεχόμενο) υπήρχαν για να κρατάνε
  τέσσερα μπλοκ· έμεινε ένα, δηλαδή **146px περιεχομένου σε 790px στήλη** στα
  1440. ⭐ **Ο κανόνας που γενικεύεται: μια διάταξη πολλών στηλών είναι απάντηση
  στον ΟΓΚΟ, όχι στο πλάτος της οθόνης — όταν κόβεις περιεχόμενο, ξαναμέτρα τη
  διάταξη που το κρατούσε** (σταθ. 36 από την ανάποδη). Το ΚΕΝΤΡΟ είναι πλέον
  μία κεντραρισμένη στήλη 560px· ⛔ τα ΔΩΜΑΤΙΑ κρατάνε τα δικά τους πλάτη.
- **ΜΕΤΡΗΜΕΝΟ, ΟΧΙ ΙΣΧΥΡΙΣΜΕΝΟ** (ίδιο harness σε `git show HEAD:` και στο νέο):

  | | ΠΡΙΝ als-v483 | ΜΕΤΑ als-v484 |
  |---|---|---|
  | ύψος αρχικής @393 | 2.336px | **756px** (−68%) |
  | ύψος αρχικής @1440 | 1.472px | **770px** |
  | πού ξεκινάει Η ΑΠΟΦΑΣΗ @393 | 863px | **374px** |
  | Η ΜΕΡΑ @393 | 712px (30% του ύψους) | — |
  | ΤΙ ΞΕΧΝΑΩ · Ο ΧΡΟΝΟΣ · υποσέλιδο @393 | 424 · 277 · 97 | — |
  | πόρτες @1440 | 2 × 320px | **3 × 524px**, καμία κοπή |
  | overflow-x | 0 | **0** σε 10 σκηνές |

- ⭐ **9 μεταλλάξεις, καθαρό 0:** δεύτερο `hw-sec` → 6 fail · σβήσιμο `budget()`
  → 2 · η πόρτα «Απόψε» φεύγει → 3 · η πόρτα γράφει «0» → 1 · καρφωμένη τιμή
  μπροστά από τον αναγνώστη → 1 · `renderLessons4` σε σχόλιο → 1 · η συσσώρευση
  δεν ζωγραφίζεται → 1 · βγαίνει έξω από τις εργασίες → 1 · το κέντρο ξαναγίνεται
  φαρδύ → 1 · χάνεται το πλάτος δωματίου → 1 · σειρά έξω από media query → 1.
  ⚠️ **ΤΡΕΙΣ δικές μου βεβαιώσεις ΔΕΝ δάγκωναν με την πρώτη γραφή**, και η
  διόρθωσή τους είναι το χρήσιμο μέρος: (α) έλεγχαν **ΠΑΡΟΥΣΙΑ** (`κάπου μέσα
  στα 300 chars υπάρχει tv.state`) αντί για **ΣΧΗΜΑ**, που περνάει κάθε
  μετάλλαξη που ΠΡΟΣΘΕΤΕΙ μπροστά· (β) το `CODE` σβήνει μόνο σχόλια **μπλοκ**,
  οπότε ένα `// renderLessons4();` άφηνε το κείμενο και ο έλεγχος περνούσε ενώ η
  κλήση ήταν νεκρή — ελέγχεται πλέον το ΣΩΜΑ του `paint()` σε αρχή γραμμής.
  ⚠️ Και **σταθ. 19 για τέταρτη φορά σε αυτό το αρχείο, ΔΥΟ φορές εδώ**: ο
  φρουρός «το Τι ξεχνάω έφυγε» έπιασε το ΣΧΟΛΙΟ που τεκμηριώνει τη διαγραφή, και
  ο φρουρός του harness έπιασε το δικό μου placeholder `__blocked_supabase…`.
- ⚠️ **ΔΗΛΩΜΕΝΟ ΑΝΤΑΛΛΑΓΜΑ:** οι τέσσερις προτάσεις κατάστασης του ημερολογίου
  («δεν έχω το ημερολόγιο» / «δεν το διάβασα ακόμη» / «δεν φόρτωσε το gcal.js»)
  έφυγαν μαζί με το ρολόι. Υπήρχαν επειδή η κορυφή ΔΗΛΩΝΕ αριθμό βγαλμένο από το
  ημερολόγιο· κανένας αριθμός δεν δηλώνεται πια, άρα δεν υπάρχει ισχυρισμός να
  συνοδευτεί. **Το φορτίο επιβιώνει ακέραιο και ελέγχεται:** το «δεν ξέρω» δεν
  γράφεται ΠΟΤΕ σαν «δεν έχεις» (σταθ. 10), στο `#tonight` και στην πόρτα του.
- 🔴 **Αδοκίμαστο στο κινητό του.** 370 βεβαιώσεις, 10 σκηνές ρεντεραρισμένες σε
  αληθινό Chrome (κέντρο + 4 πόρτες × 393/1440) και διαβασμένες ως PNG.
  **Κανένα δάχτυλο.** Θέλει πλήρες reopen του PWA.
- 🔴 **Δικό του:** στο κινητό η σειρά μένει ΣΥΛΛΗΨΗ → όνομα → απόφαση → πόρτες
  (als-v479, δική του εντολή για τις 18:00). Με τέσσερα μόνο πράγματα, το όνομα
  ανάμεσα στη σύλληψη και την απόφαση φαίνεται πιο πολύ από πριν. Ένα `order`.

✅ **ΦΑΣΕΙΣ 2+3 shipped als-v483** — the page is now **three rooms behind one
nav**: ΚΕΝΤΡΟ (default) · **`#ergasies`** (ΟΙ ΕΡΓΑΣΙΕΣ, its own room) ·
**`#mathimata`**. ⭐ `renderTasks` is handed **`null`** — the card and the list
are never on one screen, so nothing is omitted and «all my homework» really is
all of it. The debt block kept only the memory half and is now called
**«Τι ξεχνάω»**. ⛔ `#capture`/`#tonight` are **moments, not rooms**: they hide
the nav and keep their own one-exit bar, so the 18:00 push is untouched.
⚠️ The doors are ONE column — they live in the ~300px spine and two columns
clipped them; the demo's 2-col grid assumed FULL width.
The page is now named **School Studies** in all six human-facing places;
⛔ the filename, `hw:v1` and the appKey are machine-read and stay frozen.
**On the phone capture is now FIRST with no hash**, done with `order` +
`display:contents` so there is still exactly **one markup tree** and the laptop's
sticky spine is untouched. The **18:00 push opens `#capture` directly** — one
entry in the existing reminder cron, a `url` on the payload, and `sw.js` learning
to `navigate` rather than only focus (⛔ no 13th `api/*.js`). And **his words are
now stored verbatim**: stopwords come off only when they are the entire title.
⛔ **Deep links here are DECLARED, not guessed** — the closed `DOORS` table in
the page is what the cron's `url` is asserted against, from both ends.
⛔⛔ **Two live bugs fell out of rendering it**, both invisible to 140 green
assertions: `subjectOfText()` matched **substrings**, and «φροντ**ιστ**ήριο»
contains «ιστ» — so **every lesson in his calendar was labelled Ιστορία** since
als-v470 (σταθερή αρχή 38); and behind `#capture` the one visible block was born
`opacity:0` waiting for an IntersectionObserver, i.e. a **black screen** at the
one moment the feature exists for (σταθερή αρχή 39).
Still live and wrong: **the 14:30 and 21:45 rituals are still empty without
Google Calendar and have no manual path** (φάση 3 — the door says so honestly
rather than pretending). Unbuilt: the third task state (ΣΤΟ ΠΡΟΓΡΑΜΜΑ),
replanning, exams, ΤΟ ΕΔΑΦΟΣ, and measured `est`.
⚠️ On iPhone the capture door **cannot raise the keyboard by itself** — iOS
refuses a programmatic `focus()` without a user gesture, and a push arrival is
not one. The field is first and carries the caret; the keyboard is one tap.
⚠️ **`hw:pics` still shares the `homework` appKey** (σταθερή αρχή 34): photos can
still starve `flushOnUnload`'s 64 KiB keepalive for the tasks.

⭐⭐ **`homework.html` IS THE ONLY SURFACE THAT SEES BOTH DEBTS.** Every night he
closes four subjects' worth of debt: **new work** the φροντιστήριο gave him at
15:15–18:00, and **old work his memory is quietly losing**. Five stores already
compute a `due` and none of them can see the other four. This page can, and that
is the whole feature — true without a single AI call.
- **It owns exactly one key**, `hw:v1` (+ `hw:pics`), appKey `homework`. The five
  study stores are **READ-ONLY** here (σταθερή αρχή 16); anything that has to
  reach another page leaves through a **LINK**. `tests/homework-plan.test.js`
  drives the shipped helpers and asserts nothing else is ever written.
- ⭐⭐ **`ladders.js` is why the page could be built at all.** The five stores have
  **FOUR different shapes** — `lat:v1.cells` is an **ARRAY**, `ton:v1.cells` and
  `arx:v1.cells` are **MAPS** (`arx:v1` was an array until als-v458), `ist:v1`
  and `arx:gn` keep the ladder in `.units` with accuracy in a separate `.els`
  map, and `arx:v1` keeps its ladder in **`.pages`** while its cells are keyed by
  VERB. A naive `store.cells.forEach` returns **silent zero** for at least two.
  `home-live.js` was refactored onto it in the same commit and
  `tests/ladders.test.js` proves the four Home tiles are **byte-identical** to
  `git show HEAD:`.
- ⭐⭐ **ΤΟ ΣΥΜΒΟΛΑΙΟ (als-v471) — `sessions`.** Every study page owes the
  command center a session log **inside its own store** (`ton:v1.sessions`,
  `ist:v1.sessions`, …): `{id, ts, ms, unit, mode, asked, right, pass, fin}`,
  append-only, no `_ts` (records never change, so `mergeArray`'s union by `id`
  is enough). `ladders.js` is the only reader and derives `typical` (median
  minutes per mode, **finished sessions only**, ≥3 samples or `null`), `byHour`
  and `abandoned`. **`tonos.html` is the only writer so far** — the contract is
  proven on one page before it is written into five (`docs/XREOS_V2_SPEC.md`
  §2.3). Full brief in that file; the record shape is repeated in `ladders.js`.
- **The day, not the evening.** The morning block (11:15–15:00) is bigger than
  the evening one, so the unit is Η ΜΕΡΑ with the φροντιστήριο as its spine.
  21:45–22:30 is reserved for **today's three lessons** and never for homework.
- **Ο ΧΡΟΝΟΣ shows the SUBTRACTION**, never asserts a number: horizon − each
  named block − the declared travel constant = what is left. It deliberately does
  **not** use `GCal.day(0).gaps` (its 30-minute floor would stop the lines from
  adding up, and the only thing that makes that number trustworthy is that it can
  be checked by eye). `gcal:*` is **device-local and never synced**, so an
  unauthorised device says so in words and falls back to a labelled blueprint.
- **Capture is a one-line deterministic parser**, never a model — plus
  `add_homework` / `get_homework` inside the existing `api/mcp.js` (zero new
  serverless functions). ⛔ **No photograph is ever read by a machine here.**
- ⚠️ **The parser must not treat `-` as a date separator.** «ασκήσεις 4-7 για
  Τρίτη» read `4-7` as 4 July — an exercise RANGE becoming a deadline, with his
  own words vanishing into it. Greek dates are `20/8` or `20.8`; the dash is his.

⭐⭐ **`arxaia.html` IS TWO WORLDS BEHIND ONE DOOR (als-v460).** His words:
*«βαλε το μεσα στα αρχαια αλλα πριν μπαινω να διαλεγω ειτε αρχαια αγνωστο ειτε
αρχαια γνωστο»*. The page now opens on a **chooser**, never on a world, and the
chooser is shown **every time** — a door that opens itself into yesterday's
world is not a door. Each card carries a status line, and both use the same
colour rule: **accent only when something is due**, faint otherwise.
- **ΑΓΝΩΣΤΟ** = the αρχικοί χρόνοι drill, unchanged. Key `arx:v1`, appKey `arxaia`.
- **ΓΝΩΣΤΟ** = **two kinds of work since als-v497**, not one.
  Key **`arx:gn`**, appKey **`arxaia-gn`**. ⚠️ Its `initCloudSync` writes the key
  **literally**, not through `var KEY` — two worlds in one file means no `var KEY`
  is unambiguous any more, and `smoke-test.sh` resolves that name statically.
- ⭐⭐ **Η ΕΙΣΑΓΩΓΗ LEFT THE RECALL ENGINE (als-v497).** It used to be six units,
  *«Οι φιλοσοφικές ιδέες του Σωκράτη»*, read in four layers and then recalled
  out loud — Ιστορία's shape. His words: *«το γνωστό δεν το μαθαίνουμε απέξω
  αλλά πρέπει απλά να ξέρουμε όλες τις πληροφορίες που δίνει»*. Right engine,
  **wrong material**. The εισαγωγή is now **four standalone study packets**,
  linked from the top of the ΓΝΩΣΤΟ world: **`arxaia-sokratis-ideas.html`**
  (οι φιλοσοφικές ιδέες — als-v538· **από την als-v673 ΠΑΡΑΓΕΤΑΙ από `tools/eisagogi/arxaia/`**
  (json + page.tpl → build): Διάβασμα σε 8 σταθμούς + Έλεγχος, κλειδί συσκευής `eisarx-d2-v1`, το καλούπι
  όλης της εισαγωγής), **`arxaia-sokratis.html`** (η δίκη
  και ο θάνατος του Σωκράτη), **`arxaia-platon.html`** (ο βίος του Πλάτωνα)
  and **`arxaia-aristotelis.html`** (ο βίος και τα έργα — als-v536).
  ⭐ ΚΕΦΑΛΑΙΑ ΤΟΥ ΚΑΛΟΥΠΙΟΥ (μία γραμμή το καθένα, τη γράφει το `tools/eisagogi/arxaia/wire.js`):
  - `arxaia-sokratis-ideas.html` — Δ2 «Οι φιλοσοφικές ιδέες του Σωκράτη» · `tools/eisagogi/arxaia/sokratis-d2.json` · κλειδί `eisarx-d2-v1`
  - `arxaia-sokratis.html` — Δ3 «Η δίκη και ο θάνατος του Σωκράτη» · `tools/eisagogi/arxaia/sokratis-d3.json` · κλειδί `eisarx-sokratis-d3-v1`
  - `arxaia-platon.html` — Ε1 «Ο βίος του» · `tools/eisagogi/arxaia/platon-e1.json` · κλειδί `eisarx-platon-e1-v1`
  - `arxaia-protagoras-eisagogi.html` — Πρωταγόρας «Πρωταγόρας» · `tools/eisagogi/arxaia/protagoras.json` · κλειδί `eisarx-protagoras-v1`
  - `arxaia-aristotelis-periodoi.html` — Αριστοτέλης «Ο Αριστοτέλης στη Μακεδονία» · `tools/eisagogi/arxaia/aristotelis-b.json` · κλειδί `eisarx-aristotelis-b-v1`
  - `arxaia-aristotelis.html` — Αριστοτέλης «Ο Αριστοτέλης στην Ακαδημία του Πλάτωνα» · `tools/eisagogi/arxaia/aristotelis-a.json` · κλειδί `eisarx-aristotelis-a-v1`
  - `arxaia-politeia-eisagogi.html` — Πολιτεία «Οι τρεις τάξεις» · ⭐ ΝΕΑ ΜΟΡΦΗ από als-v761 (μπλε του Β, μία συνεχής σελίδα, σκηνή/όροφοι/σκαλιά/ροή/σύγκριση, Σχεδιάγραμμα, Έλεγχος + Αντιστοίχιση) · `"tpl": 2` στο `tools/eisagogi/arxaia/politeia-a.json` → `page2.tpl` · κλειδί `eisarx-politeia-a-v1` (+ `mt`) · test `tests/arxaia-eisagogi-v2.test.js` · η ΠΑΛΙΑ μορφή: `archive/arxaia-politeia-eisagogi.html`
  - `arxaia-politeia-dikaiosyni.html` — Πολιτεία «Η δικαιοσύνη» · `tools/eisagogi/arxaia/politeia-b.json` · κλειδί `eisarx-politeia-b-v1`
  - `arxaia-ithika-eisagogi.html` — Ηθικά Νικομάχεια «Ηθικά Νικομάχεια» · `tools/eisagogi/arxaia/ithika.json` · κλειδί `eisarx-ithika-v1`
  - `arxaia-politika-eisagogi.html` — Πολιτικά «Πολιτικά» · `tools/eisagogi/arxaia/politika.json` · κλειδί `eisarx-politika-v1`
  ⭐⭐⭐ **als-v640 — ΤΟ «ΟΡΓΑΝΟ» ΜΙΑΣ ΕΝΟΤΗΤΑΣ: `arxaia-gk9.html`** (Πολιτεία 518b-519a).
  Τα 4 μέρη που εξετάζεται, ένα ανά καρτέλα: **Μετάφραση** (Απλά λόγια · Διάβασε με
  κάρτα λέξης λήμμα/τύπος/συντακτικό · Μετάφρασε ✗/↻/✓ · Δομή με αγκύλες · Ολόκληρο
  + Γρυπάρης, φακοί) · **Σχόλια** (του Φακέλου, αυτολεξεί, «Σκέπασε») ·
  **Ερμηνευτικά** (δραστηριότητες Α/Β/Γ + παράλληλα, αυτολεξεί, με υπόδειγμα
  «δικό μου» και χώρο για τη δική του απάντηση) · **Λεξιλογικά** (ομόρριζα).
  ⛔ **ΠΑΡΑΓΕΤΑΙ**: `node tools/gnosto/build.js gk9` από `tools/gnosto/gk.tpl` +
  `gk9.json` + το ΑΥΤΟΥΣΙΟ `arxaia-gnosto-data.js` (το κείμενο δεν αντιγράφεται).
  Ο `lib.check` αρνείται ό,τι δεν είναι αυτολεξεί στο `tests/arxaia-gk9-fakelos.source.txt`
  (sha), και κάθε πολυτονικό «…» δικό μου που δεν υπάρχει στο αρχαίο.
  Πρόοδος ΜΟΝΟ στη συσκευή (`gk9_tr_v1`, `gk9_sx_v1`, `gk9_ans_v1`, `gk9_ui_v1`)· η
  πόρτα: ⭐ als-v645 η γραμμή IX της λίστας του Γνωστού ΕΙΝΑΙ σύνδεσμος εδώ (`INSTRUMENT` στο
  `arxaia.html`)· το παλιό μάθημα της gk9 δεν ανοίγει πια, το `#gn/gk9` κάνει `replace` εδώ, και η
  γραμμή διαβάζει την πρόοδο από το `gk9_tr_v1` (✓ ανά περίοδο).
  Φρουρός: `tests/arxaia-gnosto-organo.test.js` — ΓΕΝΙΚΟ, κάθε `tools/gnosto/gkN.json` μόνο του
  (στατικά + μεταλλάξεις + Chrome/CDP 1440→393· `GK_ONLY=gkN`, `GK_SHOTS=φάκελος`).
  ⭐⭐ **als-v646 — gk10 (Πολιτεία 519b-520a, οι φιλόσοφοι): κείμενο στον Γνωστό ΚΑΙ όργανο `arxaia-gk10.html`** — πηγή `tests/arxaia-enotita10.source.txt` (κείμενο) + `tests/arxaia-gk10-fakelos.source.txt` (όργανο)· το PDF γράφει «.» όπου το βιβλίο τυπώνει ΑΝΩ ΤΕΛΕΙΑ (ελεγμένο σε render) — βλ. CLAUDE.md §5.
  ⭐⭐ **als-v713 — gk12 (Αριστοτέλης, Ηθικά Νικομάχεια Β1, 1-4, η ηθική αρετή): κείμενο (Δ. Λυπουρλής) + όργανο `arxaia-gk12.html` + απλή** — `tools/gnosto/gk12.text.json` + `tools/gnosto/gk12.json`· ΠΡΩΤΗ ενότητα χωρίς 2η μετάφραση (`"second": null`)· βλ. CLAUDE.md §5.
  ⭐⭐ **als-v776 — gk13 (Αριστοτέλης, Ηθικά Νικομάχεια Β 1.5-8, η ηθική αρετή και η ηθική πράξη): κείμενο (Δ. Λυπουρλής, = η φωτογραφία του βιβλίου του, σελ. 140) + όργανο `arxaia-gk13.html` στον Γραφίτη + απλή** — `tools/gnosto/gk13.text.json` + `tools/gnosto/gk13.json`· `"second": null` όπως η gk12· σχόλια σε 2 σελίδες (124+125)· βλ. CLAUDE.md §5.
  ⭐⭐ **als-v777 — gk14 (Αριστοτέλης, Ηθικά Νικομάχεια Β 6.4-8, ηθική αρετή και μεσότητα): κείμενο (Δ. Λυπουρλής, = η φωτογραφία του βιβλίου του, σελ. 152, με 2 λεκτικές διαφορές ως `fixes`) + όργανο `arxaia-gk14.html` στον Γραφίτη + απλή** — `tools/gnosto/gk14.text.json` + `tools/gnosto/gk14.json`· `"second": null`· μία σελίδα κειμένου (130)· βλ. CLAUDE.md §5.
  ⭐⭐ **als-v788 — gk15 (Αριστοτέλης, Ηθικά Νικομάχεια Β 6.10-13·16, ο ορισμός της αρετής): κείμενο (Δ. Λυπουρλής) + όργανο `arxaia-gk15.html` στον Γραφίτη + απλή** — `tools/gnosto/gk15.text.json` + `tools/gnosto/gk15.json`· διάταξη σαν gk2–11 (αρχαίο πάνω, 2 στήλες)· ΠΡΑΓΜΑΤΙΚΟ `second` = Π. Λεκατσάς· 4 παράλληλα· βλ. CLAUDE.md §5.
  ⭐⭐ **als-v682 — gk11 (Αριστοτέλης, Πολιτικά Θ 1.3-2.1, η παιδεία): κείμενο (Β. Μοσκόβης) στον Γνωστό ΚΑΙ όργανο `arxaia-gk11.html`** με τα skills `arxaia-gnosto-enotita` + `arxaia-gnosto-organo` — `tools/gnosto/gk11.text.json` + `tools/gnosto/gk11.json`· βλ. CLAUDE.md §5.
  ⭐⭐⭐ **als-v723 — «ΤΙ ΓΙΝΕΤΑΙ ΕΔΩ» (gk8 πρώτη)**: η κάρτα δεξιά, όταν δεν έχει πατηθεί λέξη, ΑΚΟΛΟΥΘΕΙ την περίοδο που διαβάζει — τι λέει · γιατί εδώ · ο αρχαίος σύνδεσμος με την επόμενη · ποιος μιλάει · κόμβος του χάρτη (ίδιοι τίτλοι με τους χάρτες στο χαρτί) · «σχόλιο «Χ»» = κουμπί. Κρύβεται στο «Μετάφρασε»· στο κινητό κουμπί κάτω από κάθε περίοδο. Πεδίο `flow` στο `gkN.json` (δικά μου λόγια) — validator `lib.js` §10 (αρχαίο αυτολεξεί μόνο σε διπλές αγκύλες, σύνδεσμος μέσα στην ΕΠΟΜΕΝΗ περίοδο, περ./σχόλιο υπαρκτά, κόμβοι 1→N, ομιλητής ↔ «ἔφη»/«ἦν δ’ ἐγώ»). `paraOf` μετακόμισε στο `lib.js`. Tests `arxaia-flow` (16 μεταλλάξεις) + Chrome +20 — και τα δύο νέα tests τρέχουν πλέον στο `finish`.
  ⭐⭐ **als-v722 — «Διόρθωσε» ΔΕΝ ΣΠΑΕΙ ΠΟΤΕ ΤΑ ΖΕΥΓΑΡΙΑ** (gk.tpl `apAlign`, όλα τα όργανα gk8–gk12): η διόρθωσή του μένει αυτούσια ως κείμενο, τα ζευγάρια ξαναβρίσκονται λέξη-λέξη από την απόδοση απ' όπου ξεκίνησε — η λέξη που άλλαξε παίρνει το κλειδί της παλιάς. Test `tests/arxaia-aplh-edit.test.js` (κάθε λέξη κάθε περιόδου) + 5 βεβαιώσεις ανά όργανο στο Chrome test.
  ⭐⭐ **als-v762 — gk4 (Πλάτων, Πρωταγόρας 320c-321b, η μοιρασιά του Επιμηθέα): όργανο `arxaia-gk4.html` ΣΤΟΝ ΓΡΑΦΙΤΗ, ίδιο με 8–12** — `tools/gnosto/gk4.json` (176 κάρτες, 31 προτάσεις, 4 σχόλια, 10+4 υποδείγματα, απλή 34 αλλαγές, 62 ετυμολογικά / 354 ομόρριζα ΛΚΝ, flow 6 κόμβοι)· πηγή `tests/arxaia-gk4-fakelos.source.txt`· `SKIN` += gk4· βλ. CLAUDE.md §5.
  ⭐⭐ **als-v763 — gk5 (Πλάτων, Πρωταγόρας 321b-322a, η κλοπή της φωτιάς): όργανο `arxaia-gk5.html` ΣΤΟΝ ΓΡΑΦΙΤΗ, ίδιο με 4 και 8–12** — `tools/gnosto/gk5.json` (132 κάρτες, 23 προτάσεις, 4 σχόλια, 8+3 υποδείγματα, απλή 25 αλλαγές, 48 ετυμολογικά / 272 ομόρριζα ΛΚΝ, flow 6 κόμβοι)· πηγή `tests/arxaia-gk5-fakelos.source.txt`· `SKIN` += gk5· βλ. CLAUDE.md §5.

  ⭐⭐ **als-v765 — gk7 (Αριστοτέλης, Πολιτικά 1253a29-39, η συγκρότηση της πόλεως): όργανο `arxaia-gk7.html` ΣΤΟΝ ΓΡΑΦΙΤΗ, ίδιο με 4–6 και 8–12** — `tools/gnosto/gk7.json` (65 κάρτες, 11 προτάσεις, 4 σχόλια, 9+1 υποδείγματα, απλή 13 αλλαγές, 40 ετυμολογικά / 205 ομόρριζα ΛΚΝ, flow 6 κόμβοι)· πηγή `tests/arxaia-gk7-fakelos.source.txt`· `SKIN` += gk7· βλ. CLAUDE.md §5.
  ⭐⭐ **als-v764 — gk6 (Πλάτων, Πρωταγόρας 322a-323a, το δώρο του Δία): όργανο `arxaia-gk6.html` ΣΤΟΝ ΓΡΑΦΙΤΗ, ίδιο με 4, 5 και 8–12** — `tools/gnosto/gk6.json` (231 κάρτες, 45 προτάσεις, 5 σχόλια — «αἰδώς»/«δίκη» από τη σελ. 62 μπήκαν als-v769, 10+3 υποδείγματα, απλή 39 αλλαγές, 60 ετυμολογικά / 338 ομόρριζα ΛΚΝ, flow 6 κόμβοι)· πηγή `tests/arxaia-gk6-fakelos.source.txt`· `SKIN` += gk6· βλ. CLAUDE.md §5.
  ⭐ **als-v721 — gk8 «παραβάν» → «χώρισμα/χωρίσματα» και στα 13 σημεία** (απλή περ. 6 «τα χωρίσματά τους», χωρίς «χαμηλά» που δεν είναι στο αρχαίο· εξηγήσεις data.js + gk8.json) — δική του εντολή «δεν ξέρω τι σημαίνει».
  ⭐⭐ **als-v670 — gk8 ΟΡΓΑΝΟ `arxaia-gk8.html` + ΑΠΛΗ** (186 κάρτες, 32 προτάσεις, 11 υποδείγματα, 11 λεξιλογικά· απλή 22/22, 40 αλλαγές) + οι 15 «. πεζό» = ΑΝΩ ΤΕΛΕΙΕΣ (render σελ. 80/84–86).
  ⭐ **als-v669 — gk9 ΑΠΛΗ** (`aplh`, 13/17 περίοδοι, 22 αλλαγές) + οι 6 «. πεζό» της = ΑΝΩ ΤΕΛΕΙΕΣ (render σελ. 90/93).
  ⭐⭐⭐ **als-v667 — ΚΑΘΕ όργανο έχει ΑΠΛΗ ΜΕΤΑΦΡΑΣΗ δίπλα στην ακριβή** (πεδίο `aplh` του `gkN.json`, πρότυπο gk10, ΥΠΟΧΡΕΩΤΙΚΟ — skill `arxaia-gnosto-organo` §4β): `tools/gnosto/aplh.js gkN --init` (στήνει από τον μεταφραστή) → αλλάζεις ΜΟΝΟ `aplh.align` → `--segs` → φύλλο ως 0 ✗· validator `lib.check` 9/9β. ⭐ als-v668: τέλος κάθε ενότητας = `tools/gnosto/finish.js gkN` (όλο το μηχανικό + tests, σύντομο output).
  ⭐⭐ **als-v647 — ΤΟ ΚΕΙΜΕΝΟ ΜΙΑΣ ΝΕΑΣ ΕΝΟΤΗΤΑΣ = skill `arxaia-gnosto-enotita`:** το μοντέλο γράφει ΜΟΝΟ `tools/gnosto/gkN.text.json` (συμπαγή `segs` ⟨κείμενο|κλειδί⟩ + `pairs` + `fixes` + `counts`)· `tools/gnosto/keimeno.js` scaffold → source (κόψιμο + σάρωση υπόπτων με PNG) → check → wire (block ⟪gkN⟫ στο UNITS, deep-equal) · πρότυπο `gk10.text.json` · γενικός φρουρός §2δ στο `tests/arxaia-gnosto.test.js`.
  ⭐⭐⭐ **als-v681 — Η ΑΡΧΙΚΗ ΤΟΥ ΓΝΩΣΤΟΥ ΑΠΛΗ:** «Επόμενο» πάνω-πάνω · εισαγωγή σε κάρτες φιλοσόφων (`.gn-phs`, τη γράφει το `tools/eisagogi/arxaia/wire.js` από το `BOOK` = [αρχείο, φιλόσοφος]) · κείμενα ανά έργο (`groups()`). Δες CLAUDE.md §5.
  ⭐⭐ **als-v641 — Η ΜΗΧΑΝΗ:** νέα ενότητα = skill **`arxaia-gnosto-organo`**
  (`.claude/skills/`). `scaffold.js` (2 φάσεις) → `source.js` (PDFKit μέσω `fakelos.swift`,
  sha του PDF, κάθε rect διασταυρωμένο με τη σελίδα) → το μοντέλο γράφει ΜΟΝΟ τα «δικά μου»
  στο JSON → `fmt.js` · `validate.js` · `build.js` → `wire.js` (πόρτα, sw CORE + bump, launcher).
  ⭐⭐ **als-v615: το παλιό `arxaia-protagoras.html` → `archive/`** («σβήσε το άλλο»)· η πλάκα **5** είναι πια **`arxaia-protagoras-eisagogi.html`** =
  το artifact «Πρωταγόρας · Εισαγωγή» αυτούσιο (sha256), με κουίζ Σ/Λ που κρατά
  απαντήσεις στο `protag-intro-v1` — η μόνη δηλωμένη εξαίρεση στο «δεν γράφουν».
  ⭐⭐ **ΠΕΝΤΕ από την als-v551**: μπήκε το **`arxaia-protagoras.html`** (πλάκα
  **V** — ο σοφιστής και ο διάλογος), ίδιο σχήμα με τη δίκη, CSS byte-για-byte.
  ⛔ **ΕΙΝΑΙ ΔΥΟ ΚΕΦΑΛΑΙΑ ΤΟΥ ΒΙΒΛΙΟΥ, ΟΧΙ ΕΝΑ** — το μέρος «Πρωταγόρας» του
  «Γ. Οι σοφιστές…» (4510,20308) **συν** τα μέρη Β και Γ του κεφαλαίου
  «ΠΡΩΤΑΓΟΡΑΣ» (4511,20312). Μια αναζήτηση σε ΕΝΑ κεφάλαιο δεν το βρίσκει.
  ⚠️⚠️ **ΕΔΩ Η ΗΛΕΚΤΡΟΝΙΚΗ ΕΚΔΟΣΗ ΕΧΕΙ ΑΔΙΚΟ, ΟΧΙ ΤΟ ΤΥΠΩΜΕΝΟ** — αντίστροφα
  από τα Λατινικά. Τρεις αποκλίσεις, δηλωμένες στο test ΚΑΙ στο υποσέλιδο:
  «ΙΙρωταγόρας» με δύο γιώτα, και **δύο βαρείες γραμμένες ως οξείες**
  («ὤν» αντί «ὢν», «ἤ» αντί «ἢ»). Η πηγή μένει ΩΜΗ· η σελίδα τυπώνει το σωστό.
  ⛔ **Όποιο πακέτο προστεθεί, αλλάζουν ΤΡΙΑ σημεία μαζί**: το `PACKS` του
  `tests/arxaia-gnosto.test.js`, η κεφαλίδα «N πακέτα · χωρίς βαθμό», και ο
  μετρητής `.gn-pl` σε **κάθε** test πακέτου (aristotelis + sokratis-ideas).

  ⭐⭐ **als-v538 — ΤΟ ΠΡΩΤΟ ΠΑΚΕΤΟ ΜΠΗΚΕ ΤΕΛΕΥΤΑΙΟ, ΚΑΙ ΚΑΘΕΤΑΙ ΠΡΩΤΟ.**
  Ο Άλεξ έστειλε **τρεις φωτογραφίες** του φυλλαδίου του (σελ. 3-5). Οι τρεις
  σελίδες είναι, λέξη προς λέξη, το **«Δ2. Οι φιλοσοφικές ιδέες του Σωκράτη»**
  του σχολικού βιβλίου (`old.ebooks.edu.gr/.../DSGL-C128/680/4510,20309/`),
  που **ΠΡΟΗΓΕΙΤΑΙ** του «Δ3. Η δίκη και ο θάνατος» — γι' αυτό η πλάκα του
  είναι η **I** και η δίκη έγινε **II**. ⛔ **ΤΙΠΟΤΑ ΔΕΝ ΜΕΤΑΓΡΑΦΗΚΕ ΑΠΟ
  ΦΩΤΟΓΡΑΦΙΑ**: μια φωτογραφία υπό γωνία είναι η χειρότερη πηγή για πολυτονικό
  ενώ το ίδιο κείμενο κατεβαίνει καθαρό με curl. Η φωτογραφία ΒΡΗΚΕ το
  κεφάλαιο· το βιβλίο το έδωσε. Ό,τι είναι ΜΟΝΟ στη φωτογραφία (οι κόκκινοι
  πλαγιότιτλοι, οι δύο εξηγήσεις στο περιθώριο) ζει σε **δική του κάρτα με
  ✍️** και δηλώνεται στο υποσέλιδο· οι ημερομηνίες φροντιστηρίου **δεν
  μπήκαν πουθενά** (κανένα πακέτο δεν κρατάει προθεσμία).
  - ⛔ **They carry NO progress, NO deadline, NO grade** — that was the entire
    point. `tests/arxaia-gnosto.test.js` §9 forbids `localStorage` inside them.
  - ⛔ **They went in VERBATIM, on explicit instruction** («ακριβώς όπως είναι,
    χωρίς καμία αλλαγή»). Copied with `cp`, never retyped. The **only** edit is
    one `← Αρχαία` line, and §9 strips exactly that line and compares the rest
    against a **pinned sha256**. If you "improve" a sentence in there, the test
    fails — which is the intent.
  - ⛔ **The six units were NOT deleted**: `archive/arxaia-gnosto-eisagogi.js`
    (the corpus, with his margin notes) and
    `archive/arxaia-gnosto-eisagogi.source.txt` (his raw, **uncorrected**
    transcription). §9 proves both are still there. The handout does not exist
    online — if that transcription goes, it is gone.
  - ⚠️ **`verbatim` is retired.** It meant one specific thing (the two
    paragraphs ΓΤΠ demanded word-for-word) and left with them. Texts declare
    `byHeart`. The test forbids the field from coming back.
- ⭐⭐ **THE ΓΝΩΣΤΟ WORLD IS LAPTOP-WIDE NOW (als-v498).** His words: *«ούτε το
  αισθητικό ούτε ότι είναι φτιαγμένο για κινητή χρήση ενώ θα διαβάζω συνήθως
  από το λάπτοπ»*. The diagnosis was **measurable, not taste**: `.ar-wrap` is
  620px, so on his ~2000px laptop the page was a ribbon in a field of black
  and the two packets — now the main thing — read as two empty list rows.
  - **Every rule is locked to `#gnWrap`.** ΑΓΝΩΣΤΟ and the door share the same
    `.ar-*` classes and are untouched. ⛔ Never write a bare `.ar-row` /
    `.ar-wrap` rule in that block. Below 1040px it collapses back to one
    column at 640px — the phone is not sacrificed.
  - ⭐⭐ **THE FONT WAS THE REAL CULPRIT, AND IT IS CHECKABLE.** `aurora.css`
    *names* Instrument Serif in `--au-serif`, but the `@import` lives in
    `aurora-page.css`, which only **ideas · caffeine · main** load. So every
    serif headline on `arxaia.html` had been **Georgia** (the fallback) its
    whole life. The page now links the font directly — *not* `aurora-page.css`,
    which would also repaint the background and the ΑΓΝΩΣΤΟ world.
    ⚠️ CDN failure degrades to Georgia and the page still stands; the
    "never CDN" rule is about **sync deps**, where failure is silent.
  - **The material is not invented here**: the warm sky, the 1px inner top
    highlight and the hairline that lights on hover are `aurora.css`'s own
    `.au-card` signatures — they had simply never reached this page.
  - ⚠️⚠️ **A SILENT REGRESSION THIS CHANGE CAUSED, AND THE GUARD FOR IT.**
    `paintDoorStatus()` counts the packets from the DOM. The plates changed
    class (`.ar-row[href]` → `.gn-pl`), the selector returned **0**, and the
    door line dropped its packet count with **no error**. §8 of the test now
    resolves the selector out of the page and asserts it matches exactly as
    many plates as there are declared packets. Mutation-tested: reverting the
    selector fails the suite.
- ⛔⛔ **NO MICROPHONE IN ΑΡΧΑΙΑ AT ALL (als-v499).** His words: *«δεν θέλω να
  υπάρχει ο μηχανισμός που με ακούει να το λέω σωστά, δεν με νοιάζει, μόνο στην
  ιστορία το θέλω αυτό πουθενά αλλού»*, then *«Α, βγάλε το και από άγνωστο και
  από γνωστό»*. **Speech recognition now lives in `istoria.html` only**, and the
  test guards it from **both** sides — forbidden in `arxaia.html`, required in
  `istoria.html`, so nobody can satisfy the rule by deleting it everywhere.
  - ⚠️ **THE RECALL *WAS* THE MICROPHONE — that is why it left whole.** Grading
    ran only off the transcript, and «το είπα αυτό» *selected* the phrase out of
    his own words («ένα σύστημα που μπορεί να γράψει την απόδειξη μπορεί και να
    την εφεύρει»). With no listener there is no evidence, so anything kept would
    have been a percentage nobody measured.
  - **What replaced it: «Το ξέρω απέξω»** — already built, already honest, always
    labelled ΔΗΛΩΜΕΝΟ. The ladder runs on it. Gone with the recall: «Τα λάθη
    μου», «Τα αδύναμά μου», «Κατευθείαν στην ανάκληση», per-element accuracy.
  - ⭐ On the ΑΓΝΩΣΤΟ side the removal also **fixes something broken**: `el-GR`
    has a *modern* Greek model and replaces an unknown ancient form with a real
    modern word (his words: «δν μπορει να ακουσει αρχαια»). No measurement was
    lost — one that never held was.
  - ⛔ **Stored data untouched.** `arx:gn.els` / `.heard` and `arx:v1.cells` stay;
    nothing writes them any more. His only ΓΝΩΣΤΟ recall was 7 Aug on `gn4`,
    a unit already archived — checked with `get_raw` before cutting.
  - ⚠️⚠️ **A DELETION-BY-REGION TRAP, PAID FOR TWICE.** Cutting `weakest()` also
    swallowed `elCount()` sitting in the same region: the whole ΓΝΩΣΤΟΣ world
    died at load with `elCount is not defined` — a black screen, no visible
    error. **The vm driver caught it, reading did not.** And `s.index()` on a
    comment both worlds share targeted the *wrong* world; only an assertion
    stopped it. Region deletes in this file must be driven afterwards, never
    just re-read.
  - ⭐⭐ **THE LESSON VIEW IS LAPTOP-WIDE TOO (als-v500).** `#gnLesson` opens at
    **1180px** and **each layer takes its own measure**: prose stays at a ~70ch
    reading width (at 1180 it would be unreadable), while **Η αντιστοιχία** and
    **Το κλειδί** take the full width — ancient ‖ translation side by side, and
    80 pairs in two columns. One width for everything would ruin one or the other.
  - ⛔ **PURE CSS, the lesson-building code was not touched.** After two
    targeting mistakes in als-v499, a redesign is not allowed near the logic.
- ⭐⭐ **THE DOOR CAN NOW BE SKIPPED — BUT ONLY BY A CHOICE ALREADY MADE (als-v501).**
  `arxaia.html` reads `location.hash`: **`#gn` / `#gnosto`** lands straight in
  ΓΝΩΣΤΟ, **`#ag` / `#agnosto`** in ΑΓΝΩΣΤΟ, and `homework.html` sends it.
  - ⚠️ **This does not repeal the door rule, it completes it.** The rule was
    *«a door that opens itself into yesterday's world is not a door»* — i.e. it
    may not **remember**. A hash is not memory; it is a choice made one screen
    earlier. Arrive bare and the door is still there, every time.
  - An unrecognised hash **says so** and leaves you at the door.
  - ⛔ **`ladders.js` keeps a bare `arxaia.html`** — `home-live.js` `switch`es on
    that value and a hash would silently drop its tile to the default. The world
    is appended in `homework.html` instead (`SUBJECTS`, `knownUnits`,
    `worldLink()`), and the test forbids the hash from reaching `ladders.js`.
  - ⚠️ `fromHash()` runs **after** `renderHome()`: a deep link must never land on
    a world that has not been filled yet.
  - ⚠️⚠️ **`#arLesson` SHARES 8 OF THESE CLASSES AND STAYS AT 620px.** Every rule
    is scoped to `#gnLesson`; a bare `.al-per{display:grid}` would silently
    reflow the ΑΓΝΩΣΤΟ world. The test greps for exactly that leak.
- **ΤΑ ΚΕΙΜΕΝΑ** = what stayed behind the recall engine, and it belongs there:
  ancient original + official translation, and the translation genuinely is
  said out loud. `gk1` (Αριστοτέλης, *Μετὰ τὰ Φυσικά*) is the first.
  ⭐⭐ **NINE of them since als-v639**, and eight share one shape — `onlyAlign`:
  `gk2` (Αριστοτέλης, *Προτρεπτικός*), `gk3` (Επίκουρος, *πρὸς Μενοικέα*),
  `gk4` (Πλάτων, *Πρωταγόρας* 320c-321b — η διανομή των ιδιοτήτων στα ζώα),
  `gk5` (Πλάτων, *Πρωταγόρας* 321b-322a — η κλοπή της φωτιάς),
  `gk6` (Πλάτων, *Πρωταγόρας* 322a-323a — **το δώρο του Δία**, 20 περίοδοι /
  231 ζευγάρια, the longest by text), `gk7` (Αριστοτέλης, *Πολιτικά* 1253a29-39 —
  **η συγκρότηση της πόλεως**, 8 περίοδοι / 65 ζευγάρια, μτφρ. **Β. Μοσκόβης**,
  σελ. 68 — ancient AND translation on ONE page; Λεκατσάς is the right column
  and stays out) and `gk8` (Πλάτων, *Πολιτεία* 514a-515c — **η αλληγορία του
  σπηλαίου: οι δεσμώτες**, μτφρ. **Ν. Μ. Σκουτερόπουλος**, σελ. 79-81 — the FIRST
  DIALOGUE: 14 ατάκες = 14 paragraphs per side, 22 περίοδοι / 186 ζευγάρια;
  Γρυπάρης is the right column and stays out; the left column ends at x=303 on
  p.80 but x=280 on p.81) and `gk9` (Πλάτων, *Πολιτεία* 518b-519a — **η
  αλληγορία του σπηλαίου: η παιδεία**, Σκουτερόπουλος again, σελ. 89-90 —
  7 ατάκες = 7 paragraphs per side, 17 περίοδοι / 154 ζευγάρια; the column
  widths are gk8's mirrored: x=280 on p.89, x=303 on p.90). His words for every
  one of them:
  *«φτιάξε ακριβώς το ίδιο»* / *«ΟΛΟΙΔΙΟ»* / *«ακριβώς όπως τα άλλα»* /
  *«όπως και για όλες τις άλλες μεταφράσεις των αρχαίων γνωστών»* /
  *«ακριβώς όπως μου έκανες τα άλλα ολοιδιο»* /
  *«φτιαξε … αυτο που φτιαχνεις και για τις αλλες ενοτητες»* /
  *«φτιαξε … ακριβως οπως τα προηγουμενα τη μεταφραση»*.
  ⭐ `gk9`: he sent TEXT, and his translation paste had **Γρυπάρης lines
  interleaved** (copy from PDF reads page order, not column order) plus the
  unit header and page number «89». Without those it matched the PDF
  character for character → no `srcNote`. The PDF's «¯» is the book's
  parenthetical dash (checked on a render) → normalisation 5, like gk3/gk5.
  The test names the leaked Γρυπάρης lines explicitly as absent.
  ⭐ `gk8`: his photo zoomed and compared — iota subscripts printed, same text,
  no `srcNote`. Skouteropoulos HAS the lowercase-after-period pattern (3×, locked).
  ⭐ `gk7` is the first unit he sent as TEXT, not a photo — compared to the PDF
  character by character, identical, so no `srcNote`. Moskovis is FREE: he
  merges «ἡ δὲ δικαιοσύνη πολιτικόν· ἡ γὰρ δίκη …» into one sentence, so
  «ἡ … δίκη» carries key `0` and the loss is explained on pair `g3`. No
  Tatakis lowercase-after-period pattern — locked as 0.
  ⚠️⚠️⚠️ **`gk4`, `gk5` AND `gk6` ARE THE SAME WORK, THE SAME TRANSLATOR,
  CONSECUTIVE PAGES** — which makes the separate-haystack rule below more
  important, not less. The test locks it from every direction: the 5th haystack
  must NOT contain *«ισορροπώντας»* (4th), the 4th must NOT contain *«έντεχνον»*
  (5th), and the 6th must contain neither — while neither the 4th nor the 5th
  may contain *«μερδικό»* or *«αρρώστεια»* (6th).
  ⭐⭐ **`gk6` ADDED A THIRD MEASUREMENT: THE HEIGHT.** Its ancient sits whole on
  σελ. 59 at full width; the Τατάκης column runs over σελ. 60-61 — and on σελ. 61
  the book's **commentary starts below the translator's signature and runs at
  FULL width (x=73,02), i.e. INSIDE the column**. The cut is made with `y ≥ 525`,
  not with the width; a lower frame would pull the footnotes silently into the
  translation. The test pins three footnote phrases as ABSENT.
  ⛔ **Each unit points at ITS OWN page of the Φάκελος Υλικού** — one
  `tests/arxaia-enotitaN.source.txt` per unit, raw PDF lines with a pinned
  sha256, never a shared haystack (a shared one would let a period of Επίκουρος
  "verify" inside Πλάτων).
  ⚠️⚠️ **THE COLUMN CUT IS A MEASUREMENT, NOT AN INHERITANCE.** The book prints
  TWO translations side by side and a different pair of translators every time
  (2η Μπενάκης/Πέτρου · 3η Ζωγραφίδης/Σκουτερόπουλος · 4η **Τατάκης**/Σπυρόπουλος).
  Reusing the 3rd unit's `x < 305` on σελ. 45 ate the LAST CHARACTER of every
  line — *«καθέν»*, *«ζητ»* — and did it **silently**: the text came out whole
  and almost right. Measure the line boxes per page, then cut. It happened again
  in `gk5`: σελ. 51 ends at x=279,97 and σελ. 52 at x=303,08 — **two widths in
  one unit** — and again in `gk6`, **the other way round**: σελ. 60 ends at
  x=303,08 and σελ. 61 at x=279,98. There is no inheritance, not even from the
  unit before. ⭐ And `gk5` added a second habit: **two independent extractors
  (PDFKit + pypdf), compared with all whitespace stripped.** They agree only
  where it matters, so a disagreement is always a real one.
  ⚠️⚠️ **HIS ΦΥΛΛΑΔΙΟ CAN BE WRONG, AND THE DIVERGENCE IS DECLARED IN THREE
  PLACES.** It prints *«Ἄτε»* with ψιλή (U+1F0C); the book has *«Ἅτε»* with
  δασεία (U+1F0D), and the book is right — the particle is `ἅτε`. Source header,
  test (written as **codepoints**, never letters — the two capital alphas look
  identical), and a `srcNote` field that the page prints in its own footer.
  ⭐ **`gk6` HAS NO `srcNote`, AND THAT IS A DECISION.** No divergence was found
  between his φυλλάδιο and the book — and «not found» is not «does not exist»:
  the photo cannot be read letter by letter, so only PHRASE-level comparison was
  claimed. A `srcNote` invented «for consistency» would be a lie printed on the
  page, so the test pins its ABSENCE.
  ⚠️ `homework.html` builds its unit index from `ARXGN.UNITS`, so the parser no
  longer resolves `gn1`…`gn6` — checked against his live homework first: **no
  row references them**, so nothing of his degraded.
- ⚠️ **The voice recall WORKS here**, unlike the ΑΓΝΩΣΤΟ side: this material is
  **modern** Greek prose, so `el-GR` transcribes it properly. Hard constraint 28
  killed voice for ancient FORMS only.
- ⭐ **A FOURTH level of truth.** Ιστορία has three (book / my words / out of
  syllabus); this adds **`mine`** — his own handwritten margin notes, in their own
  colour, and `tests/arxaia-gnosto.test.js` forbids them an `anchor` so they can
  never look like text he must recite.
- ⭐ **`verbatim: true`** marks the **two** paragraphs the teacher assigned word
  for word (gn2, gn3 — the two after the Apology excerpt). The badge shows on the
  row, the lesson head and the recall. The test pins that there are exactly two.
- **`lesson-grade.js`** is the shared grader (`matched` / `gradePoint` /
  `gradeUnit` / `bodyOf` / `nextDue`, PASS 0.9, ladder 0/3/10/30/90). ⚠️ It
  requires **only `greek-ear.js`** — constraint 25. `istoria-data.js` still holds
  its own copies on purpose (that page works and is used daily), so the test
  asserts the two implementations are **byte-identical**. If that fails, change
  BOTH or neither.
- **Script order in the head is load-bearing and tested**: `greek-ear.js` →
  `lesson-grade.js` → `arxaia-gnosto-data.js`.
- ⭐⭐ **`study-stamp.js`** (als-v468) is what keeps a repeat recital from being
  undone by the next sync. Every study page whose progress lives in a nested
  **object map** (`ist:v1` units/els · `arx:v1` pages/cells · `arx:gn`
  units/els · `ton:v1` cells) wires it: `reload()` seeds, `save()` stamps. See
  hard constraint 31 — without it `sync.js` resolves each scalar leaf in favour
  of the cloud and every edit after a record's first reverts in ~400ms.
  Λατινικά needs nothing: its cells are an array of `{id, ts}`.
- ⚠️ `home-live.js`'s `arxaia.html` tile reads **both** keys now (constraint 23) —
  it read only `arx:v1`, so a term spent on ΓΝΩΣΤΟ alone would have left Home
  saying «ξεκίνα» for ever. All locals stay `arx*` prefixed (constraint 14).
⭐⭐ **`arxaia.html` WAS REBUILT AGAIN IN ΙΣΤΟΡΙΑ'S SHAPE (als-v458)**, because
Alex reported the drill *"περισσοτερο με μπερδευε"* while Ιστορία *"με βοηθαει
πολυ"*. The diagnosis: **Ιστορία is a LESSON that ends in an exam; Αρχαία was
only an exam** — it opened on «Σήμερα · 12 ερωτήσεις» of four different kinds in
random order, with no teaching first. Now **the unit is a PAGE of the handout**
(one per φροντιστήριο lesson, `added` IS the assignment) and it is read in
layers — `01 ΜΕ ΑΠΛΑ ΛΟΓΙΑ` → `02 Ο ΠΙΝΑΚΑΣ` **re-sorted by family, never
alphabetically** → `03 ΤΙ ΒΓΑΙΝΕΙ ΜΟΝΟ ΤΟΥ` (ΠΡΤ and ΥΠΡ are derived, so 12
cells become 3) → `04 ΟΙ ΑΛΥΣΙΔΕΣ` → **Η ΑΝΑΚΛΗΣΗ, out loud**. Nothing was
dropped: the families became the ORDER, the ΣΤΗΛΗ became the recall, the ΧΑΡΤΗΣ
became «τα λάθη μου» per CELL. Recognition (multiple choice) belongs to the
unbuilt **spelling** pass, which is where it was always right.
⚠️ **The voice checks WHICH form, not how it is spelled** («ἤγγειλα» and
«ήγγηλα» sound identical) and the page says so on screen.
⭐ **`greek-ear.js` is the shared ear** (constraint 15): Greek homophone folding,
number expansion, `bestSentence`, and **stress position** — the last one exists
because `ἀγγέλλω` (ΕΝΣ) and `ἀγγελῶ` (ΜΕΛ) are the same sound, which will recur
on every υγρόληκτο verb. It requires nothing (constraint 25).
⚠️ In Αρχαία the ear needed a NEW limit, not a copied workaround (constraint 24):
forms are whole words that hide inside each other — **«ἄγω» is literally inside
«ἀγορεύω»** — so matching is word-by-word with rejoined split words, never a
substring of the whole blob. Below, the als-v454 build it replaced:

⭐ **`arxaia.html` is LIVE again (als-v454)** and it is a rebuild, not a revert:
the retired page was a 31-day plan bound to July 2026 dates, and **nothing in
the new one is bound to a date at all**, so it cannot go stale the same way.
It drills the **αρχικοί χρόνοι** and nothing else. The ύλη is TRANSCRIBED BY
HAND from photos of his φροντιστήριο handout into `arxaia-data.js` — there is
no OCR and no generation, because a principal part is exactly the thing no rule
can derive. `arxaia-engine.js` never invents a form; it audits the transcription
(ending signature per tense, augment on the historic tenses, a breathing on
every initial vowel, an accent on every word), gates reverse questions on
uniqueness, and builds traps from neighbouring cells of the same verb.
⭐ **Nothing written in the prompt is asked or used as a trap** — the lemma
«αἰδέομαι – αἰδοῦμαι» spells out its own present, so that cell is never a
production question and neither word is ever a wrong option. New key **`arx:v1`**,
appKey `arxaia`; the dead plan's `arxaia:v1` is untouched beside it in the same
row, in `BUNDLES` and in `api/mcp.js`'s `BUNDLE`. **Τονισμός is the same
shape as Λατινικά**: `tonos-engine.js` reads a hand-accented word apart with
Unicode combining marks, derives its syllables, accent position, breathing and
name, and then CHECKS all of it against the three laws — so a wrong quantity
declaration fails the build instead of teaching him a wrong accent. The corpus
declares only what no rule can derive (the quantity of a δίχρονο α/ι/υ). Mastery
is per RULE, not per word. Key `ton:v1`, appKey `tonos`.
**`istoria.html` is back (als-v451)** and it is the opposite kind of page: history
has no rule to derive from, so the guarantee is GROUNDING instead. `istoria-data.js`
holds the corpus; every verbatim paragraph is checked word-for-word against the real
textbook pasted by hand into `tests/istoria-data.test.js`, and **every skeleton point
carries an `anchor` phrase that must exist inside that text**, so a point the book
does not make cannot ship. Three levels of truth stay visibly separate on screen: the
book's words, my plain-Greek vocabulary, and out-of-syllabus context. A unit is read
in seven layers and then RECALLED against a blank screen, **out loud**. The page
listens with the browser's own speech recognition, says nothing while he recites,
and then grades **element by element** (als-v452): each point breaks into the
separate facts inside it, so a point is complete only when every one of them was
said, and the summary shows exactly which were missed. Key `ist:v1`, appKey `istoria` (the retired page's `istoria:v1` is untouched in
the same row). **ΔΕΚΑΟΧΤΩ ενότητες, 286 σημεία, 952 στοιχεία (als-v534)** — τελευταίες
η `b10` «10. Η πτώχευση του 1893 και ο Διεθνής Οικονομικός Έλεγχος», ολόκληρη η
υποενότητα σε 4 παραγράφους (27 σημεία / 79 στοιχεία), και η `c1` «1. Το
αγροτικό ζήτημα», **ΜΟΝΟ οι τρεις πρώτες παράγραφοι** (18 σημεία / 50 στοιχεία).
⭐ Η `c1` είναι η ΠΡΩΤΗ κάρτα του κεφαλαίου **Γ. Οι οικονομικές εξελίξεις κατά
τον 20ό αιώνα**, άρα και η πρώτη που γειώνεται σε ΑΛΛΗ σελίδα του ebook
(`index1_4.html`, δικό της sha256) — όλες οι προηγούμενες ζούσαν στο
`index1_3.html`. Με τη `b10` το κεφάλαιο **Β κλείνει ως το «10.»**· η «11. Το
εξωελλαδικό ελληνικό κεφάλαιο» δεν έχει ανατεθεί.

⭐⭐ **als-v489: ΤΟ `istoria-demo.html` ΕΓΙΝΕ Η `istoria.html`.** Δική του απόφαση
(17/08/26): *«θέλω να παραμείνει μόνο το πλαγιότιτλοι page, και να σβηστεί το
history page· μόλις συμβεί αυτό να ονομαστεί το πλαγιότιτλοι page history και να
μπει μέσα στο School Studies»*. Η παλιά σελίδα σβήστηκε, το αρχείο μετονομάστηκε
στη θέση της, και **το URL δεν άλλαξε** — bookmarks και home-screen shortcut
ζουν. Καθαρίστηκαν στο ίδιο commit: `index.html` (Study 7 → **6** πλακίδια,
2 φαρδιά· μετρημένο σε render 393px: 4 σειρές, κανένα ορφανό) · `launcher.js` ·
`home-motion.js` (οι λέξεις «Πλαγιότιτλοι/Πλαγιότιτλος» δείχνουν εδώ) ·
`als-profile.js` · `home-live.js` (**ένα** case τώρα: `plag` πρώτα, εφεδρεία τα
`units`, ίδια σειρά με το `nowTarget()` της σελίδας) · `sw.js` `CORE` + `CACHE`.
⚠️ **Ο ΠΑΛΙΟΣ ΒΑΘΥΣ ΣΥΝΔΕΣΜΟΣ `#recall:<id>` ΖΕΙ ΑΚΟΜΗ, ΕΠΙΤΗΔΕΣ** — τον στέλνουν
το `istoria-video-demo.html` και το `homework.html`, και χωρίς αυτόν η `fromHash`
έκανε `return` **χωρίς λέξη** (σταθερή αρχή 10). Το `tests/video-timing.test.js`
δείχνει πλέον σε ΕΚΕΙΝΗ τη γραμμή.
⭐ **Και το School Studies βλέπει τους ΠΛΑΓΙΟΤΙΤΛΟΥΣ:** το `ladders.js` απέκτησε
`altLadder: 'plag'` (δεύτερη σκάλα στο ΙΔΙΟ κλειδί· εφεδρεία οι υποενότητες όσο
δεν υπάρχει κανένας), τα items κουβαλάνε `unitKind` + `title`, και το
`deepLink()` γράφει `#recall:p:` ή `#recall:u:`. Οδηγημένο σε αληθινό Chrome:
η κάρτα «Μία απόφαση» γράφει **«Ιστορία · Γιατί δεν μοιράστηκαν οι εθνικές
γαίες»** — τα λόγια του καθηγητή, όχι «b3».

Το ιστορικό, γιατί εξηγεί το σχήμα: **`istoria-demo.html` (als-v473) sat BESIDE it and did not replace it** — his
explicit instruction, and `docs/ISTORIA_SPEC.md`'s Φάση 0.5. The unit of examination
there is the **πλαγιότιτλος του καθηγητή**, not the υποενότητα: he writes the
teacher's own words as a title and PICKS paragraphs, and `I.pointsOf()` resolves them
to points deterministically because every skeleton `anchor` already lives in exactly
one paragraph (154/154 as of als-v494, enforced by `tests/istoria-plag.test.js`). No new syllabus, no
model, no server. **It writes the SAME `ist:v1` / appKey `istoria`** — a new `plag`
map plus a measured `pace` — so nothing changed in `BUNDLES` or `BUNDLE`.
⚠️ That sharing is why `istoria.html`'s `load()` had to stop being an allow-list
(constraint 35): it was silently deleting any field it did not name. The one grader
lives in `lesson-grade.js` **and** its deliberate twin inside `istoria-data.js`;
both gained `gradePoints()` in the same commit, proven identical.
⭐ **als-v474 το έβαλε ΜΕΣΑ στο MÉTRON**: Home tile (w2), `launcher.js`,
search index, `als-profile.js` (⚠️ **ΚΑΙ** `OWNER_ONLY` — «άγνωστη σελίδα =
ορατή» την είχε δώσει στον λογαριασμό της Χριστίνας για μία έκδοση), και ένα
`metric()` case που διαβάζει `ist:v1.plag` **έξω από το `ladders.js`**, επειδή
εκεί το `ist:v1` είναι ήδη πιασμένο και μια δεύτερη εγγραφή θα σκίαζε σιωπηλά
το πλακίδιο «Ιστορία».
⭐⭐ **Λατινικά ΔΕΝ είναι πια drill — είναι ΒΙΒΛΙΟΘΗΚΗ ΕΝΟΤΗΤΩΝ (als-v502).**
Δική του εντολή, 22/08/26: *«πρόσθεσε αυτές τις δύο μεταφράσεις όπως είναι
ακριβώς … και σβήσε αυτό με τις κλίσεις που έχει μέσα»*. Η `latinika.html`
είναι τώρα ΜΟΝΟ το browse: μία κάρτα ανά ενότητα, με τα νούμερά της
**μετρημένα από τα ίδια τα πακέτα** (σκηνές / προτάσεις / παγίδες) και την
πρόοδό του διαβασμένη ζωντανά. Τα δύο πρώτα πακέτα, `latinika-lectio16.html`
(Lectio XVI, 16 προτάσεις) και `latinika-lectio17.html` (Lectio XVII, 11
ενότητες), μπήκαν **αυτούσια** — η μόνη προσθήκη είναι η γραμμή «← Λατινικά»,
και το `tests/latinika-lectio.test.js` τα κλειδώνει με **sha256** (ίδιο σχήμα
με το §9 των Αρχαίων· το `8596fc…` του XVII είναι, byte προς byte, το hash του
αρχείου που έστειλε).

⭐⭐ **ΤΡΙΤΟ ΠΑΚΕΤΟ — `latinika-lectio18.html`, als-v516 (27/08/26).** Lectio
XVIII, «Ο Ηρακλής στην Ιταλία», 3 σκηνές / **11 ενότητες** / 7 παγίδες. Δική
του εντολή: *«δες ακριβώς τι μου έχεις φτιάξει για τα άλλα δύο κείμενα … κάνε
ΑΚΡΙΒΩΣ το ίδιο»* — άρα η μηχανή του XVII αυτούσια (ομάδες `g` που δένουν
λατινική λέξη με ελληνικό κομμάτι, `d` μετάφραση + `x` συντακτικό ανά λέξη,
«✓ το ξέρω» ανά ενότητα), **συν** το μπλοκ «Οι παγίδες» του XVI.

- ⭐⭐ **ΚΛΕΙΔΩΝΕΤΑΙ ΑΛΛΙΩΣ, ΚΑΙ ΑΥΤΟ ΕΙΝΑΙ ΤΟ ΣΗΜΑΝΤΙΚΟ.** Τα XVI/XVII τα
  ΕΣΤΕΙΛΕ έτοιμα → sha256. Το XVIII το **έγραψα εγώ** από φωτογραφία του
  φυλλαδίου· ένα sha256 πάνω σε δικό μου αρχείο θα συμφωνούσε με κάθε λάθος
  μου τέλεια. Πήρε λοιπόν τη **γείωση της Ιστορίας**: το λατινικό κείμενο ζει
  χωριστά στο `tests/latinika-lectio18.source.txt` (**curl στο ebooks.edu.gr**,
  ΜΑΘΗΜΑ XVIII, sha256 του κατεβάσματος καρφωμένο) και το test ενώνει τις 11
  ενότητες και απαιτεί να το δίνουν **αυτολεξεί**.
- ⚠️⚠️ **ΔΥΟ ΔΗΛΩΜΕΝΕΣ ΑΠΟΚΛΙΣΕΙΣ, ΚΑΜΙΑ ΤΡΙΤΗ.** (α) οι αστερίσκοι
  (`adduxisse*`) είναι παραπομπές του βιβλίου, όχι κείμενο· (β) ⭐ **το
  «proximan» είναι ΤΥΠΟΓΡΑΦΙΚΟ ΤΟΥ ΒΙΒΛΙΟΥ** — το `spelunca` είναι θηλυκό σε
  αιτιατική, ο μόνος δυνατός τύπος είναι `proximam`, έτσι το τυπώνει και το
  φυλλάδιο. ⛔ Μη «διορθώσεις» τη σελίδα προς το βιβλίο. Και οι δύο
  επιβάλλονται **θετικά** (το test απαιτεί να ΥΠΑΡΧΟΥΝ στην πηγή), αλλιώς ο
  μετασχηματισμός γίνεται σιωπηλά no-op και θα έκρυβε πραγματική απόκλιση.
- ⚠️ **Η ΜΕΤΑΦΡΑΣΗ ΔΕΝ ΕΙΝΑΙ ΤΟΥ ΒΙΒΛΙΟΥ** — είναι μεταγραμμένη από τη
  φωτογραφία της σελ. 27 του φυλλαδίου (ΦΡΟΝΤΙΣΤΗΡΙΟ ΠΥΘΑΓΟΡΑΣ). Το λέει η
  πηγή, το λέει το υποσέλιδο της σελίδας, το ελέγχει το test. Αν στείλει ποτέ
  το αρχείο, αντικαθίσταται το μπλοκ και ξαναγίνεται πράσινο μόνο του.
- ⛔ Δικό του κλειδί, **`lectio18_known_v1`** — το test αποδεικνύει ότι ΔΕΝ
  δανείζεται την πρόοδο του XVII (μοιράζονται μηχανή· ένα copy-paste κλειδί θα
  έδειχνε την ίδια πρόοδο σε δύο κάρτες και θα φαινόταν αληθινό).
⭐⭐ **ΤΕΤΑΡΤΟ ΠΑΚΕΤΟ — `latinika-lectio19.html`, als-v535 (04/09/26).** Lectio
XIX, «Η συνωμοσία του Κατιλίνα», 3 σκηνές / **10 ενότητες** / 8 παγίδες / 6
σημειώσεις. Ίδια μηχανή με τα XVII/XVIII, ίδιο σχήμα εγγύησης με το XVIII:
δικό μου αρχείο → **γείωση**, όχι sha256.

- **Η ΠΗΓΗ:** `tests/latinika-lectio19.source.txt` — curl στο ebooks.edu.gr
  (ΜΑΘΗΜΑ XIX, `index19.htm`, sha256 του κατεβάσματος καρφωμένο) + η μετάφραση
  του φυλλαδίου. Το test (§2γ) ενώνει τις 10 ενότητες και απαιτεί να δίνουν
  **αυτολεξεί** και το λατινικό και τη μετάφραση.
- ⚠️⚠️ **ΔΥΟ ΔΗΛΩΜΕΝΕΣ ΑΠΟΚΛΙΣΕΙΣ, ΚΑΜΙΑ ΤΡΙΤΗ, ΞΑΝΑ.** (α) οι αστερίσκοι
  (`erant*`, `esse*`) είναι παραπομπές του βιβλίου· (β) ⭐ **«coniuārvit» είναι
  ΤΥΠΟΓΡΑΦΙΚΟ ΤΟΥ ΒΙΒΛΙΟΥ** — μια **αντιμετάθεση δύο χαρακτήρων**: το `ā`
  στέκει πριν από το `r` (`coniu|ā|rvit`) ενώ ο τύπος του `coniūro` είναι
  `coniurāvit`, όπως τον τυπώνει και το φυλλάδιο. Η διόρθωση είναι ελάχιστη —
  κανένας χαρακτήρας δεν μπαίνει και κανένας δεν φεύγει. ⛔ Μη «διορθώσεις» τη
  σελίδα προς το βιβλίο. Δεύτερη φορά που η ψηφιακή έκδοση έχει άδικο
  (`proximan` στο XVIII): **γείωση ≠ αλάθητη πηγή.**
- ⭐ **ΚΑΙ ΤΟ ΛΕΕΙ ΚΑΙ ΣΤΟΝ ΙΔΙΟ.** Το υποσέλιδο της σελίδας εξηγεί γιατί
  διαφωνεί με το βιβλίο σε μία λέξη· μια σιωπηλή διόρθωση σε κείμενο
  Πανελληνίων είναι ακριβώς αυτό που δεν επιτρέπεται να είναι σιωπηλό. Το test
  το απαιτεί.
- ⚠️ **ΟΥΤΕ Η ΜΕΤΑΦΡΑΣΗ ΟΥΤΕ ΤΟ ΣΥΝΤΑΚΤΙΚΟ ΕΙΝΑΙ ΔΙΚΑ ΜΟΥ** — και τα δύο
  μεταγράφηκαν από τη φωτογραφία της σελίδας του φυλλαδίου (ΦΡΟΝΤΙΣΤΗΡΙΟ
  ΠΥΘΑΓΟΡΑΣ) που έστειλε στις 04/09/26: ιδιόμορφη αφαιρετική απόλυτη, γενική
  ιδιότητας, εμπρόθετος συνοδείας, η ανάλυση του `proelio victus`
  (*postquam victus est* / *cum victus esset*) και τα παραθετικά του `gravis`
  που έχει γράψει ο ίδιος κάτω κάτω.
- ⛔ Δικό του κλειδί, **`lectio19_known_v1`**. **ΤΡΙΑ** πακέτα μοιράζονται τώρα
  τη μηχανή, άρα ένα ξεχασμένο κλειδί θα έδειχνε την ίδια πρόοδο σε τρεις
  κάρτες και θα φαινόταν απόλυτα αληθινό· το test το αποδεικνύει και προς τις
  δύο κατευθύνσεις.
- Το hero της βιβλιοθήκης: **«Τέσσερις ενότητες · 48 προτάσεις»** — και τα δύο
  μετρημένα από τα πακέτα (σταθ. 33). ⚠️ Το test απαγορεύει πια τη φράση
  «τρεις ενότητες» **και** απαιτεί να ΕΠΙΖΕΙ το σχόλιο της σταθ. 10 («Τρεις
  απαντήσεις, όχι δύο»), που ένα τυφλό search/replace θα το είχε φάει.

- ⛔ **Τίποτα δεν χάθηκε.** Ολόκληρη η μηχανή κλίσεων σώζεται στο
  `archive/latinika-drill.html`, το `latin-engine.js` και τα 137 assertions του
  μένουν, και **η `latinika.html` συνεχίζει να συγχρονίζει το `lat:v1`** ώστε
  τα κελιά του να μη μείνουν ορφανά σε μία συσκευή. Τα διαβάζουν ακόμη
  `ladders.js`, `home-live.js`, `backup.html`, `api/mcp.js`.
- ⚠️ Το πλακίδιο του Home λέει ακόμη «% σωστά · κλίση» και είναι **αληθινό αλλά
  παγωμένο**: δείχνει ό,τι όντως έκανε, απλώς δεν μεγαλώνει πια. ΔΕΝ
  επινοήθηκε νούμερο για να το γεμίσει (σταθ. 33). Η σκάλα των Λατινικών στο
  School Studies παγώνει με τον ίδιο τρόπο — αν χρειαστεί να ξαναζωντανέψει,
  θέλει **νέο `kind` στο `ladders.js`**, όχι μαντεψιά από το «το ξέρω».
⭐⭐ **ΑΡΧΙΚΟΙ ΧΡΟΝΟΙ — `latinika-archikoi.html`, als-v800 (30/11/26) = η εγκεκριμένη μακέτα `design-mockups/latinika-archikoi-v2`
(«είναι τέλειο, το λατρεύω»), ΟΛΑ τα 35 κείμενα XVI–L: 749 τύποι · 338 ρήματα · φύλλο 749 ασκήσεων.** Κάρτες: μπροστά ο τύπος ΟΠΩΣ ΕΙΝΑΙ
ΣΤΟ ΚΕΙΜΕΝΟ + η φράση, πίσω 4 χρόνοι (πατάς όποιον έχασες)· als-v801: ΣΚΕΤΗ ΕΞΑΣΚΗΣΗ, χωρίς μέρες — σωστό = το ξέρεις, λάθος (και σε ρήμα που ήξερες) → δύσκολο, βγαίνει με ένα σωστό σε ΕΠΟΜΕΝΟ γύρο (`missedNow`: η επανάληψη στον ίδιο γύρο δεν το βγάζει). Στη latinika.html το «Σε όλη την ύλη» (Εισαγωγή · Σύνταξε · Αρχικοί) κάθεται ΚΑΤΩ ΑΠΟ ΤΟ «Συνέχισε», πριν από τα κείμενα (παλιά: archive/latinika.2026-11-30.html). Φύλλο γραμματικής
(μόνο ρήματα), απαντήσεις από τη `latin-engine.js` μέσω `tools/latinika/archikoi-sheet.js`. ⛔ ΠΑΡΑΓΕΤΑΙ: `node tools/latinika/archikoi.js`
(πρότυπο `tools/latinika/archikoi.tpl`, δεδομένα XVI–XXXI από lectioNN.json/xvi-xx.json + XXX, XXXII–L από `archikoi-data.json`· τίτλοι
XXX–L με τόνους στο `TITLE` του builder, φρουρός ↔ ΚΕΦΑΛΑΙΑ του βιβλίου). Γράφει ΚΑΙ την κάρτα της latinika.html (μετρημένα νούμερα).
ΣΥΓΧΡΟΝΙΣΜΟΣ: `latarx:v2`, appKey `latinika-archikoi` (δικό του row), `_ts` ανά ρήμα/κείμενο από `study-stamp.js`, BUNDLES στο backup.html.
Επιλογή κειμένων = `latarx_ui_v2` (μόνο συσκευή). Τα παλιά `latarx_cards_v1`/`latarx_hard_v1` διαβάζονται ΜΙΑ φορά (`latarx_mig_v2`).
Παλιά σελίδα (πίνακες + κάρτες ✗↻✓): `archive/latinika-archikoi.html` + `archive/archikoi.tpl`.
⭐ ΕΝΘΕΣΗ (als-v823, 16/12/26): `latinika-archikoi.html?t=NN` = η ίδια σελίδα κλειδωμένη σε ΕΝΑ κείμενο (χωρίς επιλογή κειμένων, `saveUI` σιωπά). Τη δείχνει η καρτέλα «Αρχικοί χρόνοι» των πακέτων με `"arx": 1` (σήμερα ΜΟΝΟ XX) σε iframe — `build.js` ARX_TAB/ARX_PANEL. Πριν: `archive/*.pre-embed.*`, `archive/*.pre-arx.*`. Φρουρός: `tests/latinika-archikoi.test.js`
(build === αρχείο + τρέχει σε vm με το αληθινό study-stamp.js).

⭐⭐ **ΣΥΝΤΑΞΕ ΜΟΝΟΣ ΣΟΥ v2 — `latinika-syntaxi-v2.html`, als-v787 (28/11/26) — ΜΟΝΟ ΤΟ XXIX.**
Συντομογραφίες χαρτιού + πάτημα στον όρο → αυτόματη κρίση ✓/½/✗/«κρίνε εσύ» (άγραφη = ουδέτερη,
η τελευταία λέξη δική του). Το κλειδί ΠΑΡΑΓΕΤΑΙ από το `x` του πακέτου (ΚΕΦΑΛΑΙΑ = ρόλος, «του/στο X»
= όρος). Καρτέλες Κείμενο · Προτάσεις (`CL`) · Τα λάθη μου (+ «Άσκηση» = φακός). Επανάληψη 3/7/21/60
μέρες. Αποθήκη `latsyn:v2` (τοπική, παίρνει μία φορά τα κλειδώματα του v1). Η παλιά σελίδα (από κάτω)
στέλνει εδώ ό,τι έχει `v2:` στο TEXTS. Φρουρός `tests/latinika-syntaxi-v2.test.js`. Λεπτομέρειες: CLAUDE.md 2026-11-28.

⭐⭐ **ΣΥΝΤΑΞΕ ΜΟΝΟΣ ΣΟΥ — `latinika-syntaxi.html`, als-v595 (03/10/26).**
Δικά του λόγια: «ολο το κειμενο της ενοτητας σκετο και να το συντασσω οπως αν
ειχα χαρτι… μεχρι να κλειδωσω ολη τη συνταξη ακομα και τις παραξενιες της».
- ⭐ **ΚΑΜΙΑ ΔΙΚΗ ΤΗΣ ΥΛΗ.** Διαβάζει ΖΩΝΤΑΝΑ τα 7 πακέτα (`fetch` + `parsePack`
  πάνω στο `const S/SC = [...]`) και κρύβει το συντακτικό. Το «σωστό» στη
  διόρθωση είναι το `x` (ή το `t` του XVI) **αυτούσιο** — μια διόρθωση σε πακέτο
  φτάνει εδώ μόνη της. Προθέσεις (`x` που αρχίζει «Πρόθεση») δεν παίρνουν κουτί.
- Ροή: σημειώνεις πάνω από κάθε λέξη → «Διόρθωση» → εσύ πατάς ✓/✗ ανά λέξη →
  «Τέλος γύρου»: ✓ κλειδώνει, ✗ ξεκλειδώνει. Ο επόμενος γύρος ρωτάει ΜΟΝΟ τα
  ανοιχτά (ή όλο το κείμενο με ένα κουμπί)· όλα κλειδωμένα → ξανά όλο.
- ⛔ **ΚΑΝΕΝΑΣ ΑΥΤΟΜΑΤΟΣ ΒΑΘΜΟΣ** — μια ελεύθερη συντακτική σημείωση δεν
  συγκρίνεται με κώδικα. Ο κριτής είναι εκείνος.
- Αποθήκη `latsyn:v1`, **τοπική στη συσκευή** (όπως τα `lectioNN_known_v1`),
  με μήνυμα σε αποτυχία εγγραφής. Φρουρός: `tests/latinika-syntaxi.test.js`.

⭐⭐⭐ **als-v625 (17/10/26) — ΤΑ ΠΑΚΕΤΑ ΠΑΡΑΓΟΝΤΑΙ: `tools/latinika/` + skill `latinika-lectio`.**
Ένα πακέτο είναι πλέον ΔΕΔΟΜΕΝΑ: `tools/latinika/lectioNN.json` → `build.js` + το
**ΠΑΓΩΜΕΝΟ πρότυπο `tools/latinika/lectio.tpl`** (CSS + μηχανή του XXIV) →
`latinika-lectioNN.html`. ⛔ Η HTML δεν αγγίζεται με το χέρι: το
`tests/latinika-lectio.test.js` απαιτεί `build(json) === αρχείο`. Οι κανόνες
(βιβλίο/φυλλάδιο αυτολεξεί · m/q/n/g/f · ελληνικά σε λήμμα · φακός = αστερίσκοι ·
αρχικοί χρόνοι/γένη = πρόχειρο study4exams `lectioNN.s4e.json`) ζουν ΜΙΑ φορά στο
`lib.js`, κοινοί σε `validate.js` και test· τα ειδικά κάθε κειμένου στα `checks` του
JSON. `wire.js` = σειρά βιβλιοθήκης + SHAPE + σύνολα (υπολογισμένα) + TEXTS της
syntaxi + sw. Νέο κείμενο = **μηδέν γραμμές στο test** (αποδείχτηκε με ψεύτικο XXV:
5.045/0, test byte-ίδιο). Το XXIV ξαναπαράχθηκε: DOM ίδιο σε 8 όψεις, 2.490 → 3.396
βεβαιώσεις. Η ροή (fetch-book → fetch-s4e → crop-photo → JSON → validate → build →
wire → test → render) ζει στο `~/.claude/skills/latinika-lectio/SKILL.md`.

⭐⭐ **als-v635 (17/10/26) — ΤΟ XXIII ΠΕΡΑΣΕ ΣΤΗ ΝΕΑ ΜΟΡΦΗ (πρώτη μετατροπή, §8 του skill).**
`tools/latinika/lectio23.json` (+ `lectio23.s4e.json`, study4exams course **33**,
βρέθηκε από τη λίστα `latin/course/index.php`, όχι σάρωση): τα w/d/g/gr του παλιού
`S` αυτούσια, + m/f/q/n, 79 λήμματα, 25 προτάσεις, 14 κάρτες σημειώσεων, 9 παγίδες,
μάθημα = υποτακτική παρατατικού. Δύο «Να ρωτήσεις τον καθηγητή» (suae άμεση/έμμεση ·
ακολουθία στο ut ignorarētur). Κλειδί προόδου ΙΔΙΟ (`lectio23_known_v1`). Στο test:
το XXIII βγήκε από τη στατική `PACKS`/`NS`/§3 (μπαίνει ως JSON), το §2ζ ΕΜΕΙΝΕ και περνάει.

⭐⭐ **als-v716 (10/11/26) — ΔΕΚΑΤΟ ΤΕΤΑΡΤΟ ΠΑΚΕΤΟ `latinika-lectio28.html` (Στα ίχνη ενός δραπέτη δούλου) + ΦΑΚΟΣ «Τόπος και χρόνος».**
`tools/latinika/lectio28.json` (+ `lectio28.s4e.json`, study4exams): 3 σκηνές / 7 ενότητες / 16 προτάσεις / 13 κάρτες /
7 παγίδες, 67 λήμματα, μάθημα = `seq` «ο τόπος και ο χρόνος». Μετάφραση + σημειώσεις από τη ΦΩΤΟΓΡΑΦΙΑ (Πυθαγόρας, σελ. 73).
Οι 8 αστερίσκοι = 7 ονόματα τόπου + menses → νέος φακός `loc` (σημάδι «(τόπ. · …)» / «(χρόν. · …)» στο `f`)· XXI–XXVII, XXIX
ξαναχτίστηκαν, diff = μόνο οι γραμμές του φακού. ΤΥΠΟΓΡΑΦΙΚΟ: δεν βρέθηκε. mitto/fugio/comprehendo/trado/possum βγήκαν από το
`archikoi.xvi-xx.json`. ⚠️ Το test της βιβλιοθήκης έψαχνε «τέσσερις ενότητες» ως κομμάτι λέξης (σκάει στο «Δεκατέσσερις»)·
τώρα ελέγχει ολόκληρη λέξη.

⭐⭐ **als-v803 (30/11/26) — `latinika-lectio30.html` (Ο Λικίνιος Μουρήνας και τα ήθη της Ανατολής) + ΦΑΚΟΣ «Δοτικές».**
`tools/latinika/lectio30.json` (+ `lectio30.s4e.json`, study4exams course **165**): 3 σκηνές / 8 ενότητες / 11 προτάσεις /
8 κάρτες / 6 παγίδες, 64 λήμματα, μάθημα = `seq` «η δοτική» (έμμ. αντικ. · χαριστική · του σκοπού). Μετάφραση = «Translatio» της
φωτογραφίας αυτολεξεί· η υποσημ. 18 («πολυτέλεια, χλιδή») στο d του luxuriae. Οι σημειώσεις του: Asiā visā / habente Asiā ·
quod susceptum/deportātum est/erat · patre imperatōre → dum … est · cum … erat · cum … esset · ex quā προσθετική · Meruisse/fuisse
υποκ. του fuit · in eo bello χρόνου · libenter/libentius · qui-quae-quod = is-ea-id (Quam ob rem). Δύο «Να ρωτήσεις τον καθηγητή»
(ex quā προσθετική vs s4e προσδιοριστική · σε ποια πρόταση πάει το habente Asiā + το λευκό σημείο). Οι 7 αστερίσκοι = δοτικές →
νέος φακός `dat` (σημάδι «(δοτ. …)» στο `f`). ΤΥΠΟΓΡΑΦΙΚΟ: «in Asia susceptum» → Asiā. Το XXX βγήκε από το `archikoi-data.json`
(φύλλο 749 → 750: το πακέτο δίνει έναν τύπο παραπάνω)· τα 2 tests των Αρχικών χρόνων δεν κρατάνε πια το laudo/texts[30] καρφωμένα.

⭐⭐ **als-v822 (14/12/26) — `latinika-lectio20.html` ΣΤΗ ΝΕΑ ΜΟΡΦΗ (Πίσω από τις κουρτίνες · Κλαύδιος) + ΠΡΩΤΟΣ ΦΑΚΟΣ «Μετοχές».**
`tools/latinika/lectio20.json` (+ `lectio20.s4e.json`, study4exams course **225**): 3 σκηνές / 12 ενότητες / 12 προτάσεις / 12 κάρτες /
8 παγίδες, 64 λήμματα, μάθημα = `seq` «η μετοχή» (ενεστ. -ns · παθ. παρακ. -us · μέλλ. -tūrus · μτχ. + sum). `S` αυτούσιο από την
παλιά σελίδα (w/d/g/gr ίδια· στο x μόνο συμπλήρωμα αναλύσεων + χωρίς emoji)· η παλιά στο `archive/latinika-lectio20.html`. Κλειδί
`lectio20_known_v1` + s1…s12 ίδια → η πρόοδός του μένει. Τέσσερα «Να ρωτήσεις»: Exclūsus χρονική/αιτιολογική · exterritus est/erat ·
extractum παθητικά/ενεργητικά · Hermaeum κατηγορούμενο/παράθεση (+ esset/sit στο moritūrum). ΤΥΠΟΓΡΑΦΙΚΟ: ΔΕΝ ΒΡΕΘΗΚΕ.
Test: το XX βγήκε από PACKS/NS/checkRow (μπαίνει μόνο του)· Αρχικοί 756 → 758 τύποι.

⭐⭐ **als-v824 (18/12/26) — `latinika-lectio35.html` (Ο φιλόσοφος μπροστά στα δεινά της εξορίας) + ΦΑΚΟΣ «Αιτιολογικές».**
`tools/latinika/lectio35.json` (+ `lectio35.s4e.json`, study4exams course **178**): 3 σκηνές / 8 ενότητες / 15 προτάσεις /
10 κάρτες / 5 παγίδες, 75 λήμματα, μάθημα = `seq` «οι αιτιολογικές» (quod/quia/quoniam + οριστ. · quod + υποτ. · cum + υποτ.).
Μετάφραση = «Translatio» της φωτογραφίας (Πυθαγόρας σελ. 113). Σημειώσεις του: σύνταξη λέξη-λέξη · aere collato (postquam … / cum …) ·
fundens · Regulo absente · nullā re eis relictā a patre · ipse «αναφέρεται στο populum». Δύο «Να ρωτήσεις»: «(αμ. αυτοπ.)» στο suum
(ο κανόνας λέει πλάγια) · «Εξαίρεση κανόνα» δίπλα στο Unum. ΤΥΠΟΓΡΑΦΙΚΑ ebook (`fixes`): «ad sentum» → senatum · ελληνικό «Ο» → O.
⭐ Αλλαγή προτύπου/lib: νέος φακός `ait` = σημάδι «(αιτιολ. · …)» στο `f` του ΣΥΝΔΕΣΜΟΥ (όλα τα πακέτα ξαναχτίστηκαν, diff = μόνο
γραμμές φακού). Archikoi 758 → 760 τύποι, 338 → 339 ρήματα (placet απρόσωπο, 2 περιφραστικοί χωριστά· τα 2 tests).

⭐⭐ **als-v821 (14/12/26) — `latinika-lectio34.html` (Ο Σκιπίωνας ο Αφρικανός και οι λήσταρχοι) + ΦΑΚΟΣ «Σουπίνα».**
`tools/latinika/lectio34.json` (+ `lectio34.s4e.json`, study4exams course **176**): 3 σκηνές / 7 ενότητες / 15 προτάσεις /
10 κάρτες / 5 παγίδες, 64 λήμματα, μάθημα = `seq` «το σουπίνο» (-um σκοπός · -u αναφορά). Δύο φάσεις: φάση 1 = μόνο η μετάφραση
(commit 93118b4), φάση 2 = όλα τα υπόλοιπα. Μετάφραση = «Translatio» της φωτογραφίας (Πυθαγόρας σελ. 107) + υποσημ. 27 (existimasset).
Σημειώσεις του: σουπίνα + se ipsum αντικ. του captum · quod incredibile auditu est · abiectis armis (postquam … / cum …) · his relatis
Scipioni a domesticis · donis positis · tamquam sanctum templum essent · domi/domum. Τρία «Να ρωτήσεις»: ο αστερίσκος tecto/audītu ·
templum (κατηγ. στο postes ή μέσω essent) · in Literno με πρόθεση. ΤΥΠΟΓΡΑΦΙΚΟ ebook: ο 4ος αστερίσκος στο «tecto*conlocāvit» →
δηλωμένα `fixes` τον βάζουν στο audītu. ⭐ Αλλαγή προτύπου/lib: νέος φακός `sup` (όλα τα πακέτα ξαναχτίστηκαν, diff = μόνο γραμμές
φακού)· τα `fixes` εφαρμόζονται στο ΩΜΟ βιβλίο και τα `stars` τα σέβονται· `clean` σβήνει `()`· `abbrSame` δέχεται το «-avi, -atum»
του s4e. Archikoi 754 → 756 (τα 2 tests).

⭐⭐ **als-v813 (06/12/26) — `latinika-lectio33.html` (Καιρός για ανασυγκρότηση) + ΦΑΚΟΣ «Γερουνδιακά».**
`tools/latinika/lectio33.json` (+ `lectio33.s4e.json`, study4exams course **174**): 3 σκηνές / 7 ενότητες / 15 προτάσεις /
6 κάρτες / 5 παγίδες, 64 λήμματα, μάθημα = `seq` «η παθητική περιφραστική συζυγία» (προσωπική με/χωρίς sum · απρόσωπη · ποιητικό
αίτιο σε δοτική). Μετάφραση = κείμενο του chat, ελεγμένο με τη φωτογραφία (Πυθαγόρας σελ. 100), αυτολεξεί με «ριγμένα» και «(πολλά)».
Σημειώσεις του: ΠΠΣ/ΚΡ στα γερουνδιακά · tibi = δοτ. ενεργούντος προσώπου · dilapsa χρονική («postquam dilapsa sunt / ή cum dilapsa
essent») · quassata = quae quassata est. Τρία «Να ρωτήσεις»: «ΔΠΕ tibi;» στο subveniendum · impetu Π.Α. (s4e) vs αφαιρ. του μέσου
(Βιβλίο Καθηγητή)· το prohibuisset ΣΥΜΦΩΝΟΥΝ (βιβλίο: απραγματοποίητο · s4e: δυνητική, λανθάνων υποθ. λόγος). Οι 8 αστερίσκοι =
γερουνδιακά → νέος φακός `pps` (σημάδι «(ΠΠΣ · προσωπική|απρόσωπη)» στο `f`, ⛔ όχι «γερούνδ.»). ΤΥΠΟΓΡΑΦΙΚΟ: ΔΕΝ ΒΡΕΘΗΚΕ.
Archikoi 750 → 754 (τα 2 tests)· το `archikoi.js` δέχεται πλέον ελλειπτικό αποθετικό με 2 τύπους (medeor, medēri).

⭐⭐ **als-v802 (30/11/26) — `latinika-lectio32.html` (Ένας πανηγυρικός της λογοτεχνίας) + ΦΑΚΟΣ «Γερούνδια».**
`tools/latinika/lectio32.json` (+ `lectio32.s4e.json`, study4exams course **171**): 3 σκηνές / 6 ενότητες / 9 προτάσεις /
8 κάρτες / 6 παγίδες, 68 λήμματα, μάθημα = `seq` «το γερούνδιο» (γεν. · δοτ. · αιτ. · αφαιρ.). Μετάφραση = «Translatio» της
φωτογραφίας (Πυθαγόρας σελ. 95) αυτολεξεί με το «(ή: στην επιθυμία μου)»· οι σημειώσεις του: *1* nisi … accederet → non litterarum
lumine accedente · τα 8 γερούνδια ανά πτώση · plures/plurimas · fortium/fortiorum · melius/optime. Δύο «Να ρωτήσεις τον καθηγητή»
(litterārum γεν. αντικ. vs s4e υποκειμενική · το σημάδι του περιθωρίου του *1*). Οι 8 αστερίσκοι = γερούνδια → νέος φακός `ger`
(σημάδι «γερούνδ.» στο `f`), `lib.clean` βγάζει και τις παύλες –—. ΤΥΠΟΓΡΑΦΙΚΟ: «verurn» → verum + οι κολλημένες παύλες
(virorum-non κ.λπ.) με κενό. Το XXXII βγήκε από το `archikoi-data.json` (texts + 12 ρήματα, skill `archikoi-prune.js`)· το
`tests/latinika-archikoi-data.test.js` βγάζει πια τα «χωρίς πακέτο» από τα αρχεία. Skill: `crop-photo` σε Swift (το sips έκοβε λάθος).

⭐⭐ **als-v786 (26/11/26) — `latinika-lectio31.html` (Η γενναιότητα δε βγαίνει πάντα σε καλό) + ΦΑΚΟΣ «Αφαιρετικές».**
`tools/latinika/lectio31.json` (+ `lectio31.s4e.json`, study4exams course **170**): 3 σκηνές / 9 ενότητες / 16 προτάσεις /
12 κάρτες / 9 παγίδες, 69 λήμματα, μάθημα = `seq` «η αφαιρετική» (κυρίως · οργανική · τοπική). Μετάφραση αυτολεξεί (μήνυμα + φωτογραφία
φυλλαδίου, Πυθαγόρας σελ. 89) + οι σημειώσεις του (viribus = πάντα οργανικού μέσου · cuius operā → auxilio / per quem / beneficio ·
βουλητικές = ουσιαστικές · πτώσεις γερουνδίου). Οι 19 αστερίσκοι = αφαιρετικές → νέος φακός `afr` (σημάδι «(αφαιρ. …)» στο `f`).
ΤΥΠΟΓΡΑΦΙΚΑ: «Turn» → Tum · «Τ. Manlius» με ελληνικό Ταυ → T. ΤΟ XXX ΔΕΝ ΥΠΑΡΧΕΙ ΑΚΟΜΑ (πρώτη τρύπα στη σειρά). Μαζί:
κενό πριν από το `<br>` στο `h1` ΟΛΩΝ των XXI–XXIX (το skin Γραφίτης κρύβει το `<br>` → «παπουτσήςκαι»)· wire/archikoi
γράφουν μόνα τους τα `synN` + «Τα N ρήματα…» της latinika.html· το wire δεν ξανακάνει bump· το SKILL.md ξεκολλήθηκε
(ήταν δύο αντίγραφα από το c44f4ed).

⭐⭐ **als-v715 (10/11/26) — ΔΕΚΑΤΟ ΤΡΙΤΟ ΠΑΚΕΤΟ `latinika-lectio29.html` (Ο Οκταβιανός, ο παπουτσής και το κοράκι) + ΦΑΚΟΣ «Γενικές».**
`tools/latinika/lectio29.json` (+ `lectio29.s4e.json`, study4exams course **158**): 3 σκηνές / 9 ενότητες / 21 προτάσεις /
14 κάρτες / 7 παγίδες, 69 λήμματα, μάθημα = `seq` «η γενική». Μετάφραση + κόκκινες/μπλε σημειώσεις από τη ΦΩΤΟΓΡΑΦΙΑ του
φυλλαδίου (Πυθαγόρας, σελ. 79). Οι 6 αστερίσκοι = γενικές → νέος φακός `gen` (σημάδι «(γεν. …)» στο `f`) σε `lectio.tpl` +
`lib.js`· XXI–XXVII ξαναχτίστηκαν, diff = μόνο οι γραμμές του φακού. ΤΥΠΟΓΡΑΦΙΚΟ: «Turn vēnit» → Tum (`fixes`). Το XXVIII
ΔΕΝ υπάρχει ακόμα (έρχεται μετά). Η `archikoi.js` + το test της παίρνουν πια ΚΑΘΕ lectioNN.json (όχι «ως το 27»)· occurro/
teneo/audio βγήκαν από το `archikoi.xvi-xx.json` (τα δίνει το XXIX). `fetch-s4e` κόβει πια το «&rarr; …» από τους αρχικούς χρόνους.

⭐⭐ **als-v659 (24/10/26) — ΔΩΔΕΚΑΤΟ ΠΑΚΕΤΟ `latinika-lectio27.html` (Άκκιος και Πακούβιος, «Το πνεύμα ωριμάζει όπως οι καρποί»).**
`tools/latinika/lectio27.json` (+ `lectio27.s4e.json`, study4exams course **37**): 3 σκηνές / 9 ενότητες / 20 προτάσεις /
14 σημειώσεις. Φακός `deg` «Παραθετικά» = οι 4 αστερίσκοι (multo · minor · duriōra · meliōra: ανώμαλα + απόλυτη σύγκριση)·
το acerbiōra ΔΕΝ έχει αστερίσκο στο βιβλίο, άρα δεν ανάβει (εξηγείται στην κάρτα «Οι 4 αστερίσκοι»). Μετάφραση από τη φωτογραφία
του φυλλαδίου (σελ. 68), χωρίς χειρόγραφες σημειώσεις → σύνταξη από study4exams, δηλωμένο. ΤΥΠΟΓΡΑΦΙΚΟ: δεν βρέθηκε.
Δύο «Να ρωτήσεις τον καθηγητή»: προσωπική/απρόσωπη σύνταξη του vidēri · quae = ea quae (προσδιοριστική ή ουσιαστική).

⭐⭐ **als-v658 (24/10/26) — ΕΝΔΕΚΑΤΟ ΠΑΚΕΤΟ `latinika-lectio26.html` (Πλίνιος, «Ένα θλιβερό γεγονός») + ΦΑΚΟΣ «Παραθετικά».**
`tools/latinika/lectio26.json` (+ `lectio26.s4e.json`, study4exams course **36**): 3 σκηνές / 12 ενότητες / 12 προτάσεις /
14 κάρτες / 6 παγίδες, 67 λήμματα, μάθημα = `seq` «παραθετικά και επιρρήματα». Μετάφραση + κόκκινες/μπλε σημειώσεις από
τη ΦΩΤΟΓΡΑΦΙΑ του φυλλαδίου (Πυθαγόρας). ⭐ Η προσφώνηση «C. Plinius … salūtem.» είναι κείμενο: το `fetch-book` πιάνει
πλέον το `<p class="latintxt">` πριν από το `lusidaFont` (XXI–XXV αποδείχτηκαν ίδια). ΤΥΠΟΓΡΑΦΙΚΟ: «Marcelllno» →
Marcellino (`fixes`). Οι 11 αστερίσκοι = ΟΜΑΛΑ παραθετικά + επιρρήματα → νέος φακός `deg` (σημάδι «(παραθ.)» στο `f`)
σε `lectio.tpl` + `lib.js`· XXI–XXV ξαναχτίστηκαν, diff = μόνο οι γραμμές του φακού. `crop-photo` γυρίζει πια τα πλάγια
pixel χωρίς EXIF· `fetch-s4e` κάνει το «---» παύλα.

⭐⭐ **als-v648 (22/10/26) — ΔΕΚΑΤΟ ΠΑΚΕΤΟ `latinika-lectio25.html` (Κάτων, το σύκο) + ΦΑΚΟΣ «Προσταγές».**
`tools/latinika/lectio25.json` (+ `lectio25.s4e.json`, study4exams course **35**, id από `latin/course/index.php`):
3 σκηνές / 11 ενότητες / 18 προτάσεις / 12 κάρτες / 10 παγίδες, 64 λήμματα (αρχικοί χρόνοι από το λεξιλόγιο του
βιβλίου), μάθημα = `seq` «προσταγή και απαγόρευση». Μετάφραση = όσα έστειλε σε ΚΕΙΜΕΝΟ (η μτφρ. του s4e με τις δικές
του επιλογές), μείον δύο δηλωμένα υπολείμματα αντιγραφής («)», διπλό κενό). Χωρίς φωτογραφία/PDF. Τυπογραφικό ΔΕΝ
βρέθηκε. ⭐ Οι 7 αστερίσκοι = προστακτικές + η απαγόρευση `credideritis` (υποτ.) → ΝΕΟΣ φακός `imp` σε `lectio.tpl` +
`lib.js`: ανάβει «προστ.» ή «απαγόρ.» στο `f`, κρύβεται όπου 0 (XXI–XXIV ξαναχτίστηκαν· το XXIV δείχνει πλέον
«Προσταγές 1», το Accipe). s4eDiffs: tutor/confido (σουπίνο), scio (scīvi/scii), ficus (β΄+δ΄). Πρόχειρο s4e: «–»→«-»,
ελληνικό «ο» στο Cato, scito/sum (bugs του fetch-s4e). Δύο «Να ρωτήσεις»: memento (μέλλ./παρακ.) · ex Carthagine.

⭐⭐ **als-v637 (17/10/26) — ΤΟ XXI ΠΕΡΑΣΕ ΣΤΗ ΝΕΑ ΜΟΡΦΗ (τρίτη μετατροπή, §8) + ΝΕΟΣ ΦΑΚΟΣ.**
`tools/latinika/lectio21.json` (+ `lectio21.s4e.json`, study4exams course **30**): w/d/g/gr αυτούσια,
x χωρίς emoji, + m/f/q/n· 63 λήμματα (PDF `1_Κείμενα/XXI_Κάμιλλος και Γαλάτες`), 11 προτάσεις, 13 κάρτες,
10 παγίδες (οι 8 παλιές + legio/ius + factum του PDF), μάθημα = πίνακας μετοχών (συνημμένη / απόλυτη).
Τυπογραφικό «Turn» → «Tum» στο `fixes`· δεύτερο ΔΕΝ βρέθηκε. Καμία αλλαγή σε g. ⭐ Οι 3 αστερίσκοι
(duce · delētis · interemptis) δεν είναι κατηγορία λέξης → ΝΕΟΣ φακός `abl` «Απόλυτες αφαιρετικές» σε
`lectio.tpl` + `lib.js`: ανάβει όποια λέξη έχει «απόλ. αφαιρ.» στο `f`· το κουμπί κρύβεται όπου βγάζει 0
(XXII–XXIV ξαναχτίστηκαν, μόνο αυτές οι γραμμές άλλαξαν). Πρόχειρο s4e διορθωμένο: «–» → «-» στα ονόματα,
και χωρίς «γ΄» στα sum/absum (bug του fetch-s4e: κρατούσε την επικεφαλίδα πριν από «ΒΟΗΘΗΤΙΚΑ ΡΗΜΑΤΑ»).
Πέντε «Να ρωτήσεις»: abeuntes/rogātus (2ος χαρακτηρισμός του s4e) · appensum est/erat · quibus = eis/et eis ·
reversus ημιαποθ./αποθ. Κλειδί ΙΔΙΟ. Test: XXI έξω από PACKS/NS/§3/ζεύγη g/fixture (stKnown 16→14), §2στ ΕΜΕΙΝΕ.

⭐⭐ **als-v636 (17/10/26) — ΤΟ XXII ΠΕΡΑΣΕ ΣΤΗ ΝΕΑ ΜΟΡΦΗ (δεύτερη μετατροπή, §8).**
`tools/latinika/lectio22.json` (+ `lectio22.s4e.json`, study4exams course **32**): w/d/gr
του παλιού `S` αυτούσια, x χωρίς emoji, + m/f/q/n· 59 λήμματα (αρχικοί χρόνοι από το PDF
`1_Κείμενα/XXII_…`), 15 προτάσεις, 16 κάρτες σημειώσεων, 9 παγίδες (οι 8 παλιές + «-ium
αλλά hominum» του PDF), μάθημα = υποτακτική ενεστώτα (5 πίνακες). Μόνη αλλαγή σε g: το
`ac` από 0 σε 3 (ο κανόνας θέλει g>0 στα λατινικά· ανήκει στο ἓν διὰ δυοῖν «στη χορεία»).
Τρία «Να ρωτήσεις τον καθηγητή»: acciderit (το PDF το αφήνει ανοιχτό) · deōrum/animi
(κτητική vs υποκειμενική/διαιρετική του s4e) · rectissimum (το PDF λέει αιτ., είναι ονομ.).
Κλειδί προόδου ΙΔΙΟ. Test: το XXII βγήκε από PACKS/NS/§3/ζεύγη g/fixture (stKnown 20→16), το §2δ ΕΜΕΙΝΕ.

⭐⭐⭐ **ΕΝΑΤΟ ΠΑΚΕΤΟ — `latinika-lectio24.html`, als-v624 (17/10/26) — ΤΟ ΠΡΩΤΟ «ΟΡΓΑΝΟ ΜΕΛΕΤΗΣ».**
Lectio XXIV, «Το πάθημα ενός ψεύτη» (Νασικάς & Έννιος), 3 σκηνές / **12 ενότητες**
/ 9 παγίδες / **13 κάρτες σημειώσεων**, κλειδί `lectio24_known_v1`. Hero 98 →
**110 προτάσεις**, «Οκτώ» → «Εννέα». Στο `TEXTS` της `latinika-syntaxi.html`.
- ⭐ **ΤΕΣΣΕΡΙΣ ΚΑΡΤΕΛΕΣ** αντί για μία σελίδα: **Κείμενο** (Ανάγνωση · Μετάφρασε
  με ✗/↻/✓ ανά ενότητα + «Μόνο τα κόκκινα» · **Δομή** = οι αγκύλες του [ ] / ( )
  με 19 προτάσεις · **Φακοί** που ανάβουν υποτακτικές/απαρέμφατα/μετοχές/αποθετικά
  κ.λπ. · καρτέλα λέξης δεξιά στο λάπτοπ, κάτω από την ενότητα στο κινητό) ·
  **Γραμματική** (26 ρηματικοί τύποι με αρχικούς χρόνους + «κρύψε», ουσιαστικά,
  επίθετα/αντωνυμίες, οι 4 πίνακες υποτακτικής, ακολουθία χρόνων, άκλιτα, παγίδες) ·
  **Σημειώσεις** (13 κάρτες, κάθε μία λέει την πηγή της) · **Κάρτες** τύπου Anki
  (Ρήματα/Ουσιαστικά/Επίθετα/Αντωνυμίες/Συντακτικό/Όλα, σκάλα επανάληψης, 1/2/3).
- ⭐ **ΔΕΔΟΜΕΝΑ:** το `S` κρατάει το σχήμα των XVII–XXIII (ώστε βιβλιοθήκη, syntaxi
  και test να το διαβάζουν αυτούσιο) + νέα πεδία ανά λέξη `m` (λήμμα στο `M`),
  `f` (τύπος), `q` (πρόταση στο `CL`), `n` (σημειώσεις). Γραμματική, φακοί και
  κάρτες **παράγονται** από αυτά — καμία δεύτερη αλήθεια.
- **ΠΗΓΕΣ:** λατινικό = Β΄ Τεύχος (`indexB_24.html`, sha f4cd71…), 7 αστερίσκοι =
  οι 7 υποτακτικές, **κανένα τυπογραφικό**. Μετάφραση = φυλλάδιο σελ. 54. Συντακτικό =
  οι σημειώσεις του + **study4exams.gr** (ΙΤΥΕ, LECTIO XXIV, course id=34, πόροι
  3731–3734). Διαφωνία δηλωμένη: «quod indignatus **est**» (φυλλάδιο) vs **erat** (s4e).
- Τοπικά κλειδιά: `lectio24_known_v1` (χάρτης), `lectio24_tr_v1` (✗/↻/✓),
  `lectio24_cards_v1` (SRS), `lectio24_ui_v1` (καρτέλα/τρόπος). **Κανένα στο sync.**
- 🔴 Τα XVI–XXIII ΔΕΝ έχουν ακόμη γραμματική/κάρτες· τα XVI–XXII έχουν PDF στο
  `~/School study /Λατινικά/1_Κείμενα/` για αυτολεξεί μεταφορά.

⭐⭐ **ΟΓΔΟΟ ΠΑΚΕΤΟ — `latinika-lectio23.html`, als-v596 (05/10/26).** Lectio
XXIII, «Ένας υπέροχος άνθρωπος» (Αρρία & Καικίνας Παίτος), 3 σκηνές / **14
ενότητες** / 8 παγίδες / 7 σημειώσεις, κλειδί `lectio23_known_v1`, μετά το XXII.
Hero 84 → **98 προτάσεις**, «Επτά» → «Οκτώ». Μπήκε και στο `TEXTS` της
`latinika-syntaxi.html`.
- **ΠΗΓΗ:** `tests/latinika-lectio23.source.txt` — Β΄ Τεύχος (`indexB_23.html`),
  sha256 καρφωμένο. Οι **5 αστερίσκοι = οι 5 υποτακτικές παρατατικού** (το
  μάθημα), μετρημένοι και ονομασμένοι στο test (§2ζ). **Κανένα τυπογραφικό** —
  δηλωμένο σε πηγή + test + υποσέλιδο.
- ✅ **als-v599 (07/10/26) — ΗΡΘΕ ΤΟ ΦΥΛΛΑΔΙΟ (σελ. 48, `IMG_3548.JPG`).**
  Μετάφραση **και** συντακτικό αντικαταστάθηκαν από εκείνο: η TRANSLATIO
  λέξη προς λέξη (μόνη αλλαγή: το κόμμα που πρόσθεσε ο ίδιος μετά το
  «Αρρίας»), και οι ετικέτες του πάνω στις λέξεις (siccis = κατηγορηματικός,
  in partibus = κατάστασης, Huic = δοτ. προσωπική χαριστική κ.λπ.). Η
  μετάφραση του βιβλίου (`23.JPG`) έμεινε ως δεύτερος μάρτυρας στην πηγή.
  Το test (§2ζ) απαιτεί πλέον φυλλάδιο και απαγορεύει την επιστροφή στο βιβλίο.

⭐⭐ **ΕΒΔΟΜΟ ΠΑΚΕΤΟ — `latinika-lectio21.html`, als-v594 (03/10/26).** Lectio
XXI, «Πώς πήρε το όνομά του το Pisaurum», 3 σκηνές / **13 ενότητες** / 8
παγίδες / 6 σημειώσεις, κλειδί `lectio21_known_v1`, ανάμεσα σε XX και XXII.
- **ΠΗΓΗ:** `tests/latinika-lectio21.source.txt` — Β΄ Τεύχος
  (`indexB_21.html`), sha256 καρφωμένο· μετάφραση + συντακτικό από το
  φυλλάδιο (σελ. 39). Οι **3 αστερίσκοι = οι 3 απόλυτες αφαιρετικές**.
- ⭐⭐ **ΤΡΙΤΟ ΤΥΠΟΓΡΑΦΙΚΟ ΤΟΥ ebooks:** «Turn Camillus» αντί «Tum» (το m
  έγινε rn). Επιβεβαιωμένο από το φυλλάδιο ΚΑΙ από τη μετάφραση του ίδιου
  του βιβλίου («Τότε»). Η σελίδα γράφει Tum· το test (§2στ) απαιτεί το Turn
  να ζει στην πηγή και να λείπει από τη σελίδα.
- Οι κανόνες του καθηγητή (νόθη αφαιρετική απόλυτη · qui/quae/quod στην αρχή
  περιόδου) είναι μέσα· η ανάλυση του `quibus interemptis` είναι ΠΑΡΑΓΟΜΕΝΗ
  από τον κανόνα του και δηλώνεται ως τέτοια.

⭐⭐ **ΕΚΤΟ ΠΑΚΕΤΟ — `latinika-lectio20.html`, als-v593 (03/10/26).** Lectio XX,
«Πίσω από τις κουρτίνες ή πώς ο Κλαύδιος έγινε αυτοκράτορας», 3 σκηνές / **12
ενότητες** / 8 παγίδες / 6 σημειώσεις. Μηχανή του XIX αυτούσια, δικό του κλειδί
`lectio20_known_v1`. Κάθεται στη σειρά του βιβλίου, ανάμεσα σε XIX και XXII.
- **ΠΗΓΗ:** `tests/latinika-lectio20.source.txt` — curl στο Α΄ Τεύχος
  (`index20.htm`, το τελευταίο του), sha256 καρφωμένο· μετάφραση + συντακτικό
  από τη φωτογραφία του φυλλαδίου (σελ. 35). Το test (§2ε) απαιτεί αυτολεξεί
  βιβλίο ΚΑΙ φυλλάδιο, και ονομάζει τις **επτά μετοχές** που σημαδεύουν οι
  επτά αστερίσκοι — το μάθημα ΕΙΝΑΙ η μετοχή.
- **Δεύτερος μάρτυρας:** η μετάφραση του ebook ως εικόνα
  (`extras/texts/metafraseis/index20/20.JPG`) — διαφέρει μόνο σε διατύπωση.
- **Κανένα τυπογραφικό**· μόνο ασυνέπεια σήμανσης μακρού
  (`imperatōrem` / `imperātor`), που ΔΕΝ διορθώνεται.
- als-v593 και: ο μεγάλος αριθμός κάθε σειράς είναι πλέον ο **αριθμός του
  βιβλίου** (XVI…XXII), όχι η θέση I…V — δική του εντολή.

⭐⭐ **ΠΕΜΠΤΟ ΠΑΚΕΤΟ — `latinika-lectio22.html`, als-v578 (25/09/26).** Lectio
XXII, «Προτροπές προς τους Ρωμαίους» (Κικέρων), 3 σκηνές / **11 ενότητες** / 8
παγίδες / 6 σημειώσεις. Ίδια μηχανή με τα XVII/XVIII/XIX, ίδιο σχήμα εγγύησης:
δικό μου αρχείο → **γείωση**, όχι sha256. Δική του εντολή: *«φτιάξε για τη
μτφραση των λατινικών όπως όλα τα άλλα τέλεια και για αυτό το κείμενο»*.

- ⚠️⚠️ **ΤΟ ΤΕΥΧΟΣ ΑΛΛΑΞΕ ΚΑΙ ΜΑΖΙ ΤΟΥ Η ΔΙΕΥΘΥΝΣΗ — ΚΑΙ ΤΟ 404 ΕΙΝΑΙ ΣΕΛΙΔΑ.**
  Το Α΄ Τεύχος (`8547/2706/…/indexNN.htm`) **σταματάει στο XX**: το `index21` /
  `index22` εκεί γυρίζουν **HTTP 404 με κανονική σελίδα μενού**, οπότε ένα
  `curl -s` χωρίς έλεγχο κωδικού θα κατέβαζε το μενού του αποθετηρίου και θα το
  περνούσε για βιβλίο. Η XXII ζει στο **Β΄ Τεύχος** (XXI–L):
  `8547/2708/Latinika-B_G-Lykeiou-AnthrSp_html-empl/**indexB_22.html**` — άλλο
  πρόθεμα, άλλη κατάληξη. Ο κατάλογος βρίσκεται στο `<select name="section">`
  του `index.html`, όχι σε href.
- **Η ΠΗΓΗ:** `tests/latinika-lectio22.source.txt` (sha256 του κατεβάσματος
  καρφωμένο) + η μετάφραση του φυλλαδίου. Το test (§2δ) ενώνει τις 11 ενότητες
  και απαιτεί να δίνουν **αυτολεξεί** και το λατινικό και τη μετάφραση.
- ⭐⭐⭐ **ΜΙΑ ΑΠΟΚΛΙΣΗ ΜΟΝΟ — ΚΑΙ ΤΟ «ΔΕΝ ΒΡΗΚΑ ΤΥΠΟΓΡΑΦΙΚΟ» ΕΙΝΑΙ ΕΥΡΗΜΑ.**
  Μετά το `proximan` (XVIII) και το `coniuārvit` (XIX) — δύο στη σειρά, δηλαδή
  μοτίβο — το κείμενο διαβάστηκε **λέξη-λέξη σαν λατινιστή** πριν καρφωθεί
  (αποθετικά, χαρακτηριστικά φωνήεντα υποτακτικής, δ΄ κλίση, `coĕtu`) και
  **δεν βρέθηκε κανένα**. Αυτό γράφεται ΡΗΤΑ στην πηγή, στο test και στο
  υποσέλιδο της σελίδας: ένα «δεν βρήκα» που δεν γράφεται πουθενά μοιάζει με
  «δεν κοίταξα», και η επόμενη ενότητα πρέπει να ξαναψαχτεί από την αρχή.
  Η μόνη απόκλιση είναι οι **ΔΕΚΑ αστερίσκοι** — και είναι δέκα επειδή
  σημαδεύουν **κάθε προτρεπτική υποτακτική** του κειμένου, οπότε το test τους
  **μετράει και τους ονομάζει** αντί να τους σβήνει τυφλά.
- ⭐ **ΔΕΥΤΕΡΟΣ ΜΑΡΤΥΡΑΣ ΓΙΑ ΤΗ ΜΕΤΑΦΡΑΣΗ, ΚΑΙ ΔΙΑΦΩΝΕΙ.** Το ebooks.edu.gr
  έχει τη δική του μετάφραση, αλλά **ως εικόνα** (`…/metafraseis/index_22/22.JPG`).
  Διαβάστηκε και συγκρίθηκε: συμφωνεί παντού εκτός από **δύο** σημεία («τους
  τοποθετώ στη χορεία» ↔ «δίνω μια θέση ανάμεσα», και «ας πιστεύουμε ότι» ↔
  «πως»). Καμία δεν είναι λάθος· η σελίδα κράτησε **του φυλλαδίου**, γιατί από
  αυτό διαβάζει, και το **υποσέλιδο δείχνει και τις δύο** ώστε να μην τρομάξει
  αν δει άλλο στο βιβλίο. Το test το απαιτεί.
- ⚠️ **ΟΥΤΕ Η ΜΕΤΑΦΡΑΣΗ ΟΥΤΕ ΤΟ ΣΥΝΤΑΚΤΙΚΟ ΕΙΝΑΙ ΔΙΚΑ ΜΟΥ** — από τη
  φωτογραφία του φυλλαδίου (25/09/26): το κόκκινο **«quos: αρχή περιόδου =
  κύρια, καθώς αντικαθιστά το eos»**, οι τέσσερις αναφορικές με το ΕΙΔΟΣ της
  καθεμιάς (προσδιοριστική στα αντικείμενα · προσδιοριστική στο `id` ·
  **ουσιαστικές** ως αντικείμενα στα `sperēmus` / `ferāmus`), η δοτική
  χαριστική στο `bonis`, ο εμπρόθετος τόπου και τα δύο ειδικά απαρέμφατα.
- ⛔ Δικό του κλειδί, **`lectio22_known_v1`**. **ΤΕΣΣΕΡΑ** πακέτα μοιράζονται
  πια τη μηχανή — και το XXII γράφτηκε με copy-paste **της μηχανής του XIX**,
  δηλαδή ακριβώς εκεί που ξεχνιέται το κλειδί. Το test το κόβει και προς τις
  **τέσσερις** κατευθύνσεις.
- Το hero της βιβλιοθήκης: **«Πέντε ενότητες · 59 προτάσεις»**, μετρημένα.
  ⭐⭐⭐ **Ο ΦΡΟΥΡΟΣ ΤΗΣ ΛΕΞΗΣ ΒΓΗΚΕ ΑΠΟ ΤΟ ΥΛΙΚΟ.** Ο παλιός έλεγχος έλεγε
  «όχι τρεις, τέσσερις» και **ξανάσκασε μόλις μπήκε η πέμπτη** — το νούμερο
  ήταν καρφωμένο ΜΕΣΑ ΣΤΟΝ ΦΡΟΥΡΟ. Τώρα ο κανόνας είναι «το hero λέει το
  αριθμητικό **των πακέτων που υπάρχουν**, και κανένα άλλο»: πρόσθεσε έκτη
  ενότητα και περνάει μόνο του. Το σχόλιο της σταθ. 10 («Τρεις απαντήσεις, όχι
  δύο») εξακολουθεί να **απαιτείται να επιζεί**.
- ⚠️ **Και το ίδιο το test κατηγόρησε σωστό περιεχόμενο**: `indexOf(v) > 0` σε
  λέξη που κάθεται στη **θέση 0** («Imitēmur», η πρώτη του κειμένου) είπε
  «λείπει» δύο φορές. Η βελόνα ήταν λάθος, όχι το κείμενο.
- ⭐ **ΑΠΟΔΕΙΓΜΕΝΟ ΖΩΝΤΑΝΑ (CDP):** κλικ στο `sempiternam` άναψε το ελληνικό
  του ζευγάρι και το συντακτικό, δεύτερο κλικ το έσβησε, «✓ το ξέρω» έγραψε
  **ΜΟΝΟ** στο `lectio22_known_v1` (μοναδικό κλειδί στο localStorage), «μηδένισε»
  το άδειασε. **390px: μηδέν οριζόντια υπερχείλιση**, και η κάρτα ελέγχθηκε στα
  **560px** — η σειρά `rn → src → t → d → in → pr → go` στέκει.

⭐⭐⭐ **als-v638 — Η ΕΙΣΑΓΩΓΗ ΕΓΙΝΕ ΤΗΛΕΣΚΟΠΙΟ ΚΑΙ ΠΑΡΑΓΕΤΑΙ.** ⛔ Η `latinika-eisagogi.html`
ΔΕΝ γράφεται με το χέρι: `tools/eisagogi/eisagogi.json` (σημάδια = δείκτες `{l,t,n}` στην πηγή)
+ `eisagogi.tpl` → `node tools/eisagogi/build.js` (τρέχει πρώτα τον validator του `lib.js`·
`validate.js` για σκέτο έλεγχο). Το test απαιτεί η σελίδα να ΕΙΝΑΙ η έξοδος του build, και ότι
οι θέσεις χαρακτήρων ανά κεφάλαιο είναι ίδιες με την als-v579 (οι πλαγιότιτλοί του μένουν).
Δύο φωνές (Ελλάδα = GFS Didot πλάγια/γαλάζια · Ρώμη = GFS Didot όρθια/πορτοκαλί · Instrument
Serif ΜΟΝΟ σε λατινικούς χαρακτήρες), χάρακας ετών ανά κεφάλαιο, κλωστές πρότυπο→μιμητής,
ταινία εποχών (πλάτος = διάρκεια), συγκριτικός πίνακας V·VI, 15 πορτρέτα, σύνοψη, «Σκέπασε».

⭐⭐ **Η ΕΙΣΑΓΩΓΗ — `latinika-eisagogi.html`, als-v503.** Δική του εντολή,
22/08/26: *«μέσα στο λατινικά page εκτός από τις ενότητες έχουμε να μάθουμε και
την εισαγωγή … αυτό θα το κοιτάω και θα το διαβάζω και θα κάνω επανάληψη μέσα
στη χρονιά μέχρι να δώσω πανελλήνιες … να είναι πολύ ωραία και όμορφες οι
σημειώσεις, κάτι που δεν γίνεται από βιβλίο»*. Οκτώ κεφάλαια, από την
ινδοευρωπαϊκή ρίζα ως τον Βιτρούβιο. **ΑΝΑΓΝΩΣΜΑ, ΟΧΙ ΜΗΧΑΝΗ: κανένας
βαθμός** — μόνο «το διάβασα» ανά κεφάλαιο, κλειδί `eisagogi:v1`, χάρτης
`{id:true}`, **τρίτο σχήμα** στη σελίδα δίπλα στα δύο των Lectio και εκτός sync
για τον ίδιο ακριβώς λόγο.
- ⭐⭐ **ΤΟ ΚΕΙΜΕΝΟ ΕΙΝΑΙ ΑΥΤΟΥΣΙΟ, ΚΑΙ ΑΠΟΔΕΙΚΝΥΕΤΑΙ.** Εδώ δεν υπήρχε αρχείο
  να μπει με `cp`+sha256 όπως τα Lectio — η εισαγωγή ήρθε ως κείμενο. Άρα το
  `tests/latinika-eisagogi.test.js` κλειδώνει το ΙΔΙΟ πράγμα με άλλο σχήμα:
  η πηγή ζει χωριστά στο **`tests/latinika-eisagogi.source.txt`** (μία
  παράγραφος ανά γραμμή) και το τεστ απαιτεί **και οι 75 να υπάρχουν αυτολεξεί**
  μέσα στο `DATA[]`. Βγάζει μόνο τις ΤΙΜΕΣ των string literals και τις ενώνει,
  ώστε μια πρόταση μοιρασμένη σε πεδία (χρονογραμμή: `nm`/`yr`/`ex`) να
  ξαναγίνεται συνεχής. **Πρώτη έκδοση ήταν OCR από φωτογραφίες και είχε
  αληθινά λάθη· ο ίδιος έστειλε το σωστό κείμενο και αντικαταστάθηκε ολόκληρο.**
- ⛔ **ΚΑΜΙΑ ΔΙΚΗ ΜΑΣ ΛΕΞΗ ΣΤΙΣ ΚΑΡΤΕΣ.** Είχα βάλει ετικέτες τύπου «ρήτορας ·
  φιλόσοφος · πολιτικός» στα πρόσωπα — δεν υπάρχουν πουθενά. Το τεστ απαιτεί
  κάθε ετικέτα να είναι **τίτλος έργου που υπάρχει στην πηγή** (`Carmina`,
  `Metamorphoses`, `De rerum natura`, `Αινειάδα`, `De architectura`) και
  απαγορεύει διαχωριστικό ` · ` μέσα σε ετικέτα ή λεζάντα — «Γάιος Βαλέριος
  Κάτουλλος» και «Λουκρήτιος» είναι **δύο** λεζάντες, όχι μία ενωμένη.
- ⭐ **ΤΟ ΚΕΙΜΕΝΟ ΓΕΝΝΙΕΤΑΙ ΟΡΑΤΟ (σταθ. 10).** Η είσοδος `opacity:0` ζει ΜΟΝΟ
  κάτω από `html.anim`, που το προσθέτει η JS **αφού** δεσμευτεί να τα ανάψει,
  συν `setTimeout(revealAll, 1500)` για δίχτυ. Στην πρώτη έκδοση ένα
  IntersectionObserver που δεν χτύπησε έβγαλε **ολόκληρη μαύρη σελίδα** στο
  render — σιωπηλό μηδέν, όχι σφάλμα.
- ⭐ **Μια κλάση, μια δουλειά (σταθ. 14, σε CSS).** Το `.wk` ήταν ΚΑΙ ετικέτα
  κάρτας (`display:block`) ΚΑΙ τίτλος έργου μέσα σε πρόταση, οπότε το «Για τη
  φύση των πραγμάτων» έσπασε τη γραμμή στα τρία. Ο inline είναι τώρα `.ttl`
  και το τεστ απαγορεύει `<span class="wk">`.
- Οι εικόνες των σημειώσεων δεν υπάρχουν εδώ· **οι λεζάντες τους ναι**, ως
  δικό τους στοιχείο. Δεν προσποιούμαστε ότι δεν υπήρχε τίποτα (σταθ. 10).

- ⛔ **Τα `lectio16:v1` / `lectio17_known_v1` / `lectio18_known_v1` /
  `lectio19_known_v1` / `lectio22_known_v1` ΔΕΝ συγχρονίζονται, επίτηδες:**
  το πρώτο είναι πίνακας από πρωτόγονα, πέφτει στο `allPrim` του `mergeArray`
  και **ενώνεται** — το «μηδένισε» θα γύριζε πίσω από την άλλη συσκευή σαν να
  μην έγινε ποτέ (σταθ. 31). Οι σελίδες το λένε ήδη μόνες τους: «η πρόοδος
  αποθηκεύεται σε αυτή τη συσκευή».
Το παλιό συμβόλαιο του drill, για όποιον ξαναγυρίσει σε αυτό: `latin-engine.js`
derives every declension and conjugation from rules, and a pattern is only
drillable once `tests/latin-engine.test.js` holds a hand-verified paradigm for
it. Key `lat:v1`, appKey `latinika`. `study.html`
(«Η Χρονιά») is still a **redirect** to the Notion **«Η ΧΡΟΝΙΑ»** workspace that
replaced it (als-v447); its seven `study:*` keys are untouched in Supabase and in
the Vault.

**Tools** — `import.html` (MyFitnessPal), `import-strong.html` (Strong), `backup.html` (backup & restore).

**The icon** — settled: **Pulse** (one heartbeat in the brand gradient) is the
mark. It lives in `icon.svg` (`puBg` / `puStroke`), rasterised to `icon-192.png`,
`icon-512.png` and `apple-touch-icon.png`. The chooser that picked it,
`icon-lab.html`, is retired to `archive/` — the decision is made and the other
three concepts (Nova Gem, Ribbon, Dawn) are rejected.

**Nova** — settled (2026-07-16): Nova IS the Pulse. Same heartbeat as the app
mark, scaled 512→100 (`M18.8 50 H38.3 …`), with a bright run travelling it and
the node firing at the peak. The old rotated diamond with two dark eyes is gone
from all 11 hosts. Its chooser, `nova-lab.html`, retires to `archive/` like
icon-lab did — the decision is made.

- **Everything that MOVES lives in `aurora.css`, once** (`novaTrace`, `novaNode`,
  `novaRingBeat`, plus `--nova-beat`, which `is-thinking` and `nova-look` retune).
  Never redefine those keyframes in a page.
- **The geometry is inline in each host on purpose** — flat files, no flash, no
  JS dependency. `smoke-test.sh` pins it: it fails if the diamond returns, if a
  page redefines the beat, or if any copy of the path drifts from icon.svg's.
- **Timing is derived, not guessed.** The path is 157.4 units; the peak sits at
  56.7; the comet's centre is at `200p+12`, so it hits the peak at p=22.4% —
  hence the node fires at 22%. The 24/176 dash period (200 > 157.4) keeps
  exactly one beat on the path and leaves a real rest between beats.
- **Small marks** (coach.html's 22–24px orbs) use heavier strokes and are
  static — at that size a 2.6 stroke on a 100-box is sub-pixel and vanishes.
- `nova-gem.js` (three.js) and `nova-life.js` are now **dead** — nothing loads
  them, and neither is precached. The gem was nova-chat's intro hero; it painted
  the old eyes onto a spinning crystal and cost 600KB of CDN three.js.

---

## The scripts

**Shell (on every page)** — `topbar.js` injects the top bar and the **All**
button, runs the login gate, registers the service worker, and lazy-loads the
engines below. `launcher.js` is the **"All" sheet** (als-v437): every page as an
index, one press, from anywhere. It is loaded lazily by `topbar.js` and **owns
no state** — no storage write, no key, no network — so it can be reverted with
nothing to migrate. ⚠️ Adding a new live page means adding it to `GROUPS` there;
`tests/launcher.test.js` fails if a root `.html` page is unreachable from it.
⭐ **als-v686 — the redesign.** The panel is the home's own language (near-black,
hairlines, Instrument Serif figures, champagne): six live "today" tiles, School
Studies as ONE big card (the subject pages are NOT rows — his rule, they live
inside it; searching «λατ» lands on it), Body · Train · Life · Mind with a
14-day activity strip each, rows that say where the page stands, and "Gone
quiet". Its numbers come from **`launcher-data.js`** = a BYTE-IDENTICAL copy of
`home-live.js` `ls … sparkPts` (the test fails on any drift — re-paste, never
edit), loaded lazily on first open together with `ladders.js` / `water.js`.

⚠️ **There is no bottom BAR any more (als-v438).** The five tabs (Home · Mind ·
All · Money · Nova) are gone and the single floating `.alx-fab` that `gym.html`
had is now the one control on every page. `topbar.js` styles it, because
`topbar.js` creates it and `launcher.js` arrives on a later fetch. `run.html`
is the only page without it. Home's private `<nav class="nav">` and its
`#bottombar{display:none}` override went at the same time, so Home no longer
draws a second, stale bottom nav of its own.

⚠️⚠️ **`body { animation: _tbIn … }` must never regain a fill mode.** The
keyframes animate `transform`; a filled transform animation keeps a transform
applied and makes `<body>` a containing block, so every `position: fixed` child
was laid out against the ~5,000px body box instead of the viewport. That is why
the old bar sat at the foot of the *document* rather than the screen.
`tests/launcher.test.js` pins it.
`sync.js` is the Supabase layer. `lock.js` is the gate. `als-dialog.js` is the
modal helper (native `<dialog>`).

**Home only** — `home-live.js` (data → the home tiles, incl. the water chip),
`home-motion.js` (entrance choreography).
⭐ **`home-live.js` owns EVERY number on Home.** `index.html` authors none of
them: each tile ships a `—` placeholder that `metric()` + `paintTile()` replace
at runtime. **Never hardcode a value into the home markup** — a fixture there is
indistinguishable from real data when a paint fails, which is exactly how the
whole home screen showed demo numbers for two weeks (als-v433, CLAUDE.md §5).
`tests/home-tiles.test.js` fails the build if an authored `data-to` reappears.

**Engines (lazy-loaded)** — `insights-engine.js` (correlations, t-gated),
`forecast-engine.js` (trend projections), `chapters-engine.js`,
`nova.js` / `nova-life.js` / `nova-coach.js` / `nova-actions.js` / `nova-gem.js`.

**Motion** — `aurora-motion.js`, `page-motion.js`, `aurora-bg.js`.

**Other** — `water.js`, `tdee.js`, `push.js`, `reminders.js`,
`pocoach-sync.js`, `gcal.js`, `error-toast.js`, `insights.js`.
(`xp.js` was deleted in als-v438 with the last of the game layer.)

**Styles** — `aurora.css` (35 pages), `aurora-page.css`, `jarvis.css`.
Home has its own token set inline in `index.html`.

**`api/`** — 12 serverless functions, plus `_`-prefixed helpers that Vercel
neither routes nor counts (`_model`, `_supa`, `_auth`, `_vault`, `_movies`,
`_prices`, `_youtube`, `_tiktok`, `_recap`, `_garmin`, `_core-foods`,
`_food-know`, `_nut-check`, …).
New server logic goes into a helper and is called from an existing function.

The Library's two worlds: `_youtube.js` (playlist mirror, `?ytdistill`,
`?ytorganize`, `?ytrecap`) and `_tiktok.js` (`?tiktok=`, `?ttread`, `?ttrecap`,
and the **nine shelves**, which `_youtube.js` `require`s rather than restating).
**`_recap.js` holds the reading-page contract they SHARE** — the prompt, the
parser, the word count — so a recap cannot mean two things. ⚠️ It requires
nothing on purpose: `_youtube` → `_tiktok` already exists, and a cycle in Node
yields a half-built module instead of an error (hard constraint 25).

Food lookup specifically: `food-search.js` (databases + barcode),
`nutrition-web.js` (classify → retrieve → verify, and the dish-from-ingredients
route), `nutrition-estimate.js` (last-resort estimate + per-piece weights),
`meal-photo.js` (plate photos **and** `mode:'label'`, the label transcriber).
The knowledge and the judgement live in the two helpers: `_food-know.js`
(what kind of food is this, Greek→English, source tiers, portion and category
priors) and `_nut-check.js` (grounding, label arithmetic, priors, consensus).

**`vendor/`** — GSAP, Lenis, Supabase, `html5-qrcode` (self-hosted: a CDN'd
scanner leaves `window.Html5Qrcode` undefined and the Scan tab dies silently).

---

## Folders

- **`archive/`** — retired pages kept for reference: the demos that became the
  current design, the pre-redesign homes (`index-classic.html`), and
  `gym-classic.html` / `body-classic.html`. **Nothing links here.** Not deployed
  (see `.vercelignore`).
- **`docs/`** — setup notes and older write-ups. Not deployed.
- **`tests/`** — 22 suites, run with plain `node`. Three cover her runs end to
  end: `run-inbox` (the drain, and the ack that may never precede a confirmed
  cloud write), `run-identity` (whose app is this — owner window vs her app), and
  `run-courier` (the server's delivery bookkeeping, where her cloud row is the
  proof). Also holds
  `garmin-probe.js`, an interactive **tool** (not a suite) for re-issuing
  Chrissie's Garmin token, and `garmin-probe-out/` — gitignored, because it
  holds a live credential and her raw sleep data.

---

## Rules that will bite you

1. **≤12 entries in `vercel.json` → `functions`. All 12 are used.** Adding a
   13th routed `api/*.js` breaks the deploy. Free LLMs only (Groq / Gemini).
2. **Bump `CACHE` in `sw.js` (line 15) on every deploy.** It's network-first;
   a stale version serves stale files. Never move the number *backwards*.
3. **`sync.js` merges any object child named `logs` with `Math.max`** — a
   counter can't decrease unless the write stamps `_ts`.
4. **Never run a sync script in a render harness.** `home-live.js` and the sync
   layer write to *live* Supabase; a headless render of a page with its scripts
   intact touches real data. Strip every `<script>` first. (This corrupted a
   weigh-in once.) **Then delete the artifact the moment you're done** —
   `_pv-*.html`, `_gympv.html`, `_hpv.html`, `render-*.html`. `.gitignore` stops
   them deploying, but it does not stop them piling up: a 2026-07-16 audit found
   **31** of them in the root — 45% of the .html files — and one still had its
   sync layer wired in. Gitignored is not the same as gone.
5. **Run `./smoke-test.sh` before pushing.** It parses every JS file and inline
   script and checks that every local link resolves.

## Known inconsistency — RESOLVED als-v438

The **Mind tab used to point to two different pages**: the bottom nav in
`topbar.js` sent it to `main.html`, Home's own nav sent it to `identity.html`.
Both navs are gone. The launcher lists Goals (`main.html`) and Identity
(`identity.html`) as the separate pages they are, so there is nothing left to
disagree.
