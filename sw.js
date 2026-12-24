/* ════════════════════════════════════════════════════════════════
   Métron — service worker (Pillar 5: offline + notifications)
   • Offline app shell: precache core pages/assets, runtime-cache the
     rest. Same-origin requests are NETWORK-FIRST: always fresh code when
     online (so a deploy shows up on the very next load — no stale-cache
     limbo while iterating), cache only as the offline fallback. (We tried
     cache-first for gym-speed but it left deploys invisible for a launch
     or two — not worth the friction while still building.)
   • Cross-origin requests (Supabase, CDN, Google Fonts) are never
     intercepted — sync stays online-only and degrades gracefully.
   • Rest-timer notification: the app hands off the rest end-time when
     it's backgrounded; the SW fires a notification when rest is up.
   ════════════════════════════════════════════════════════════════ */
'use strict';
var CACHE = "als-v835";
var CORE = [
  './', 'index.html', 'main.html', 'gym.html', 'body.html', 'sleep.html',
  'weight.html', 'trends.html', 'health.html', 'caffeine.html', 'nutrition.html',
  'ideas.html', 'finance.html', 'morning.html', 'weekly.html', 'po-water.html', 'nova-chat.html', 'pr.html', 'measure.html', 'planner.html', 'supps.html', 'import.html', 'import-strong.html', 'movies.html', 'bills.html', 'improve.html', 'arc.html', 'coach.html', 'backup.html', 'insights.html', 'arxaia.html', 'arxaia-agnosto.html', 'kentro-exit.css', 'kentro-exit.js', 'arxaia-lexilogio.html', 'lexilogio-core.js', 'data/lexilogio.json', 'data/lexilogio-units.json', 'arxaia-grammatiki.html', 'grammatiki-core.js', 'data/grammatiki/index.json', 'data/grammatiki/a-klisi.json', 'data/grammatiki/b-klisi.json', 'data/grammatiki/g-fon.json', 'data/grammatiki/g-sym.json', 'data/grammatiki/anomala.json', 'data/grammatiki/xartis.json', 'data/index.json', 'data/lysias-7-27-29.json', 'data/pinakakia.json', 'data/arxikoi-xronoi.json', 'arxaia-sokratis.html', 'arxaia-sokratis-ideas.html', 'arxaia-politika-eisagogi.html', 'arxaia-ithika-eisagogi.html', 'arxaia-politeia-dikaiosyni.html', 'arxaia-politeia-eisagogi.html', 'eisagogi-aristotelis.webp', 'arxaia-aristotelis-periodoi.html', 'eisagogi-protagoras.webp', 'eisagogi-platon-e1.webp', 'eisagogi-sokratis.webp', 'arxaia-platon.html', 'arxaia-aristotelis.html', 'arxaia-protagoras-eisagogi.html', 'arxaia-gk9.html', 'arxaia-gk10.html', 'arxaia-gk8.html', 'arxaia-gk11.html', 'arxaia-gk12.html', 'arxaia-gk4.html', 'arxaia-gk5.html', 'arxaia-gk6.html', 'arxaia-gk7.html', 'arxaia-gk13.html', 'arxaia-gk14.html', 'arxaia-gk15.html', 'arxaia-gk18.html', 'arxaia-klisi.html', 'arxaia-klisi-data.js', 'latinika.html', 'latinika-eisagogi.html', 'latinika-lectio16.html', 'latinika-lectio17.html', 'latinika-lectio18.html', 'latinika-lectio19.html', 'latinika-lectio20.html', 'latinika-lectio21.html', 'latinika-lectio22.html', 'latinika-lectio23.html', 'latinika-lectio24.html', 'latinika-lectio25.html', 'latinika-lectio26.html', 'latinika-lectio27.html', 'latinika-lectio28.html', 'latinika-lectio29.html', 'latinika-lectio30.html', 'latinika-lectio31.html', 'latinika-lectio32.html', 'latinika-lectio33.html', 'latinika-lectio34.html', 'latinika-lectio35.html', 'latinika-lectio36.html', 'latinika-syntaxi.html', 'latinika-syntaxi-v2.html', 'latinika-archikoi.html', 'tonos.html', 'istoria.html', 'istoria-voithima.html', 'istoria-themata.html', 'istoria-grapto.html', 'istoria-sarosi.html', 'run.html', 'mera.html', 'mera-brain.js', 'scripture.html', 'study.html', 'homework.html', 'ergasies.html',
  /* als-v490 — Η ΑΤΜΟΣΦΑΙΡΑ ΤΗΣ SCHOOL STUDIES. Οι φωτογραφίες είναι ΑΡΧΕΙΑ
     επίτηδες: bytes εικόνας μέσα σε συγχρονισμένη γραμμή σκοτώνουν σιωπηλά το
     `flushOnUnload` για ΟΛΗ την εφαρμογή (σταθ. 34).
     ⚠️ Ένα αρχείο που λείπει εδώ απορρίπτει ΟΛΟΚΛΗΡΗ την εγκατάσταση του SW —
     και τα τέσσερα επαληθεύτηκαν ότι υπάρχουν πριν γραφτεί αυτή η γραμμή. */
  'hw-cover.jpg', 'hw-consistency.jpg', 'hw-side.jpg', 'hw-banner.jpg',
  /* ⛔ als-v489: ΤΟ `istoria-demo.html` ΕΦΥΓΕ ΑΠΟ ΕΔΩ ΣΤΟ ΙΔΙΟ COMMIT ΠΟΥ
     ΕΦΥΓΕ ΤΟ ΑΡΧΕΙΟ. Ένα αρχείο που λείπει μέσα σε `cache.addAll()` απορρίπτει
     ΟΛΟΚΛΗΡΗ την εγκατάσταση του service worker — δηλαδή θα χαλούσε η offline
     εφαρμογή, όχι μόνο η μία σελίδα. Ο πλαγιότιτλος δεν χάθηκε: ΕΓΙΝΕ η
     `istoria.html`, που είναι ήδη στη γραμμή από πάνω. */
  /* ⚠️ These two carry a ?v= query, so the precached URL must match the one
     index.html actually requests or the entry is dead weight. They had drifted
     (SW 206/202 vs page 208/203); realigned als-v438. */
  'aurora.css', 'aurora-page.css', 'jarvis.css', 'home-live.js?v=215', 'hero-vt.js', 'home-motion.js?v=206',
  'latin-engine.js', 'tonos-engine.js', 'tonos-fyllo.js', 'greek-ear.js', 'istoria-data.js', 'arxaia-data.js', 'arxaia-engine.js',
  /* ΤΟ ΓΝΩΣΤΟ (als-v460): ο κοινός βαθμολογητής + το corpus του Σωκράτη.
     Χωρίς αυτά στο CORE, η arxaia.html φορτώνει offline και ο ΕΝΑΣ από τους
     δύο κόσμους της είναι άδειος — δηλαδή σιωπηλά μισή σελίδα. */
    /* als-v573: τα ΔΥΟ αρχεία του ράνταρ των θεμάτων. Το `-index` είναι
     ΠΑΡΑΓΟΜΕΝΟ από το βιβλίο, το `-themes` γραμμένο με το χέρι. Χωρίς αυτά
     στο CORE, η istoria-themata.html φορτώνει offline και είναι ΚΕΝΗ — η
     ίδια σιωπηλή μισή σελίδα με την arxaia.html (als-v460). */
  'istoria-themata-index.js', 'istoria-themata-themes.js', 'istoria-grapto-data.js', 'istoria-sarosi-data.js',
  'lesson-grade.js', 'arxaia-gnosto-data.js', 'arxaia-syntax-data.js',
  /* als-v468: η σφραγίδα που κρατάει την πρόοδο των σελίδων μελέτης ζωντανή
     μέσα από το sync. Χωρίς αυτό στο CORE, μια offline εκκίνηση γράφει
     ασφράγιστη πρόοδο και το επόμενο sync τη γυρίζει πίσω. */
  'study-stamp.js',
  /* als-v470: ο ΕΝΑΣ αναγνώστης των πέντε σκαλών. Χωρίς αυτό στο CORE, μια
     offline εκκίνηση αφήνει το Home ΚΑΙ το homework.html χωρίς καμία σκάλα —
     και τα τέσσερα πλακίδια μελέτης μένουν σιωπηλά στην προηγούμενη τιμή. */
  'ladders.js',
  'water.js', 'topbar.js', 'launcher.js', 'launcher-data.js', 'nova.js', 'nova-coach.js', 'sync.js', 'tdee.js', 'pocoach-sync.js',
  /* xp.js was here. Deleted als-v438 with "This week vs last", its last caller. */
  'insights.js', 'lock.js', 'push.js', 'reminders.js', 'aurora-motion.js', 'page-motion.js', 'aurora-bg.js', 'insights-engine.js', 'forecast-engine.js', 'chapters-engine.js', 'error-toast.js', 'als-dialog.js', 'nova-actions.js', 'gcal.js', 'als-sync-status.js',
  'vendor/supabase.min.js', 'vendor/html5-qrcode.min.js', 'vendor/gsap.min.js', 'vendor/ScrollTrigger.min.js', 'vendor/Flip.min.js', 'vendor/SplitText.min.js', 'vendor/lenis.min.js',
  'manifest.json', 'run.webmanifest', 'mera.webmanifest', 'mera-icon-192.png', 'mera-icon-512.png', 'mera-apple-touch.png', 'icon-192.png', 'icon-512.png', 'icon.svg', 'apple-touch-icon.png'
];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      // allSettled so one missing/renamed file can't abort the whole install
      return Promise.allSettled(CORE.map(function (u) { return c.add(new Request(u, { cache: 'reload' })); }));
    })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
     .then(function () {
       // when a new SW version activates, force every open window to reload
       // through the fresh no-store worker — breaks any stale-cache loop.
       return self.clients.matchAll({ type: 'window' }).then(function (list) {
         list.forEach(function (c) { try { c.navigate(c.url); } catch (e) {} });
       });
     })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) return; // leave Supabase / CDN / fonts to the network
  // <video>/<audio> stream with Range requests (206). Never proxy or cache them:
  // Safari refuses a video whose ranges come back through the worker.
  if (req.headers.has('range')) return;

  // Network-first for EVERYTHING same-origin: always fresh code online, cache
  // only as an offline fallback. This guarantees a deploy is visible on the
  // next load (no waiting for a service-worker generation to roll over).
  e.respondWith(
    fetch(req, { cache: 'no-store' }).then(function (res) {
      if (res && res.status === 200 && res.type === 'basic') {
        var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (r) {
        return r || (req.mode === 'navigate' ? caches.match('index.html') : undefined);
      });
    })
  );
});

/* ── Web Push: show the notification the server sent ─────────────
   Used for the rest-timer alert (delivered at the rest end-time even
   when the app is closed) and, later, daily reminders. */
self.addEventListener('push', function (e) {
  var data = {};
  try { data = e.data ? e.data.json() : {}; }
  catch (err) { try { data = { body: e.data.text() }; } catch (_) {} }
  e.waitUntil(self.registration.showNotification(data.title || 'Métron', {
    body: data.body || '',
    tag: data.tag || 'als', renotify: true,
    icon: data.icon || 'icon-192.png', badge: 'icon-192.png',
    vibrate: [300, 140, 300],
    /* ⭐ Ο ΠΡΟΟΡΙΣΜΟΣ ΤΑΞΙΔΕΥΕΙ ΜΕ ΤΗΝ ΕΙΔΟΠΟΙΗΣΗ. Το `notificationclick` δεν
       βλέπει το αρχικό payload — μόνο ό,τι μπήκε στο `data` εδώ. Χωρίς αυτή τη
       γραμμή, το `url` που στέλνει ο server φτάνει ως εδώ και πεθαίνει σιωπηλά,
       και κάθε push προσγειώνεται στο ίδιο μέρος όπως πάντα (δύο άκρα ενός
       πρωτοκόλλου, το ένα καλωδιωμένο — σταθερή αρχή 23). */
    data: { url: data.url || '' }
  }));
});

/* Ένα push μπορεί πλέον να ονομάσει ΠΟΥ ανοίγει. Η υπενθύμιση των 18:00 πάει
   κατευθείαν στο `homework.html#capture`, δηλαδή στο πεδίο σύλληψης, όρθιος,
   βγαίνοντας από το φροντιστήριο. Χωρίς `url` η συμπεριφορά μένει ΑΚΡΙΒΩΣ η
   παλιά — εστίασε ό,τι είναι ανοιχτό, αλλιώς άνοιξε το gym.html.
   ⚠️ Το `client.navigate()` απορρίπτεται όταν ο client δεν ελέγχεται από αυτόν
   τον SW· τότε πέφτουμε πίσω στο σκέτο focus αντί να μείνει το πάτημα χωρίς
   κανένα αποτέλεσμα. */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var c = list[i];
        if (!('focus' in c)) continue;
        if (url && 'navigate' in c) {
          return c.navigate(url)
            .then(function (nc) { return (nc || c).focus(); })
            .catch(function () { return c.focus(); });
        }
        return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(url || 'gym.html');
    })
  );
});
