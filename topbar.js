// =============================================================
// Persistent dashboard top bar + bottom tab bar.
// Drop this on any page with:
//     <script src="topbar.js" defer></script>
// It self-injects HTML + CSS, reads progress from localStorage,
// and renders the water +1 button in the top bar plus the
// Main/Health/Fitness bottom tabs. Skips chrome on finance.html
// and inside iframes (so the water tracker can embed cleanly).
// =============================================================
(function () {
  'use strict';

  /* ⭐ BARE MODE — a page that is its own app (mera.html, «Η μέρα μου») sets
     window.ALS_BARE = true BEFORE this script runs. It then gets ONLY what keeps
     data safe: the login gate, the service worker, the vault nudge, the sync
     watchdog, the dialogs and the error toast. No bar, no ambient background, no
     launcher, no Nova, no onboarding, no link interception, no extra engines —
     the page has its own design and its own navigation. */
  var BARE = !!window.ALS_BARE;

  /* ⭐ als-v622 — ARRIVED BY A VIEW TRANSITION? Mark it FOR THE LIFE OF THE PAGE.
     The browser's crossfade IS the entrance, so body's own entrance (_tbIn /
     _tbBackIn, injected below) must not run. ⚠️ Not with :active-view-transition:
     that matches only WHILE the transition runs, so the instant it ends the
     body animation would start from opacity 0 — the page would fade in TWICE.
     A class that stays put cannot do that. Set here, before the CSS exists.
     Direction (vt-back) is applied only inside pagereveal, i.e. BEFORE the
     animation starts — adding it later would RESTART the running animation. */
  (function markViewTransitionArrival(){
    const root = document.documentElement;
    try {
      if (root.matches(':active-view-transition')) root.classList.add('vt-in');
    } catch (e) {}
    if (!('onpagereveal' in window)) return;
    window.addEventListener('pagereveal', function (e) {
      if (!e.viewTransition) return;
      root.classList.add('vt-in');
      try { if (sessionStorage.getItem('_tbBackIn')) root.classList.add('vt-back'); } catch (err) {}
    });
  })();

  // ── Aurora motion engine: load the shared animation engine on every page.
  // One injection here → every page that includes topbar.js gets motion.
  // The engine is self-sufficient (no GSAP needed for its core primitives).
  (function loadAuroraMotion(){ try {
    if (BARE) return;
    if (window.AuroraMotion || document.querySelector('script[data-aurora-motion]')) return;
    var s = document.createElement('script'); s.src = 'aurora-motion.js'; s.defer = true;
    s.setAttribute('data-aurora-motion', '');
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // ── The launcher ("All"): every page, one press, from anywhere.
  // Loaded lazily and opened on demand, so a page that is never asked for it
  // pays only for the fetch. `loadLauncher(true)` means "open the moment it
  // lands" — that is the path a tap takes before the script has arrived.
  var _alxWantOpen = false;
  function loadLauncher(openOnReady) {
    try {
      if (openOnReady) _alxWantOpen = true;
      if (window.ALSLauncher) {
        if (_alxWantOpen) { _alxWantOpen = false; window.ALSLauncher.open(); }
        return;
      }
      if (document.querySelector('script[data-alx-launcher]')) return;
      var s = document.createElement('script'); s.src = 'launcher.js'; s.defer = true;
      s.setAttribute('data-alx-launcher', '');
      s.onload = function () {
        if (_alxWantOpen && window.ALSLauncher) { _alxWantOpen = false; window.ALSLauncher.open(); }
      };
      (document.head || document.documentElement).appendChild(s);
    } catch (e) {}
  }
  if (!BARE) loadLauncher(false);

  // ── Living Aurora: the data-reactive ambient background, on every page.
  (function loadAuroraBg(){ try {
    if (BARE) return;
    if (window.AuroraBG || document.querySelector('script[data-aurora-bg]')) return;
    var s = document.createElement('script'); s.src = 'aurora-bg.js'; s.defer = true;
    s.setAttribute('data-aurora-bg', '');
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // ── Nova Life: reactive orb states (think / listen / happy) API.
  (function loadNovaLife(){ try {
    if (BARE) return;
    if (window.Nova || document.querySelector('script[data-nova-life]')) return;
    var s = document.createElement('script'); s.src = 'nova-life.js'; s.defer = true;
    s.setAttribute('data-nova-life', '');
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // ── Insight Engine: available app-wide so Nova can cite cross-domain patterns.
  (function loadInsights(){ try {
    if (BARE) return;
    if (window.ALSInsights || document.querySelector('script[src*="insights-engine"]')) return;
    var s = document.createElement('script'); s.src = 'insights-engine.js'; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // ── Forecast Engine: trajectory/projection, app-wide for Nova.
  (function loadForecast(){ try {
    if (BARE) return;
    if (window.ALSForecast || document.querySelector('script[src*="forecast-engine"]')) return;
    var s = document.createElement('script'); s.src = 'forecast-engine.js'; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // ── Global error toast: surface silent runtime errors, app-wide.
  (function loadErrorToast(){ try {
    if (window.ALSToast || document.querySelector('script[src*="error-toast"]')) return;
    var s = document.createElement('script'); s.src = 'error-toast.js'; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // ── On-brand dialogs (ALSConfirm/ALSAlert/ALSPrompt), app-wide.
  (function loadDialog(){ try {
    if (window.ALSDialog || document.querySelector('script[src*="als-dialog"]')) return;
    var s = document.createElement('script'); s.src = 'als-dialog.js'; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // ── Who is using this app (ALSProfile) — the greeting, the units, the pages.
  // Loaded everywhere, like the dialogs, so no page has to remember to ask.
  (function loadProfile(){ try {
    if (BARE) return;
    if (window.ALSProfile || document.querySelector('script[src*="als-profile"]')) return;
    var s = document.createElement('script'); s.src = 'als-profile.js'; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // ── First run: ask who they are before showing them a stranger's-looking app.
  // Self-arms only when the profile has no name (and only after it has hydrated
  // from the cloud, so a returning user on a new device isn't asked twice).
  (function loadOnboard(){ try {
    if (BARE) return;
    if (window.ALSOnboard || document.querySelector('script[src*="als-onboard"]')) return;
    var s = document.createElement('script'); s.src = 'als-onboard.js'; s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {} })();

  // -------- Supabase config (replace with your own project URL + publishable key) --------
  const TOPBAR_SUPABASE_URL = 'https://oiyvadqfldwbjroiknjc.supabase.co';
  const TOPBAR_SUPABASE_KEY = 'sb_publishable_fGKn40f1Ek1Y4j0VComsFA_l4aXkKM-';

  // ── Privacy gate: require a login so Supabase RLS can protect the data.
  // Built so it can NEVER leave a stuck black screen: within ~3s it always shows
  // either the app (if signed in) or a working login form. Fail-open on errors. ──
  (function authGate(){
    if(window.__alsAuthGate) return; window.__alsAuthGate=1;
    var client;
    try{
      if(!window.supabase || !window.supabase.createClient) return; // lib missing → app runs normally
      client=window.__alsAuthClient||(window.__alsAuthClient=window.supabase.createClient(TOPBAR_SUPABASE_URL,TOPBAR_SUPABASE_KEY));
      if(!client || !client.auth) return;
    }catch(e){ return; } // client init failed → fail open, no overlay

    // Native <dialog> in the TOP LAYER — immune to ancestor transform/filter that
    // breaks position:fixed (the page backgrounds use transforms). Fills the
    // viewport and scrolls internally so the form is never clipped off-frame.
    var ov=document.createElement('dialog'); ov.id='alsAuth';
    ov.style.cssText='position:fixed;inset:0;width:100vw;max-width:100vw;height:100vh;height:100dvh;max-height:100dvh;margin:0;padding:0;border:0;z-index:99999;background:#050507;color:#F4F1EA;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:-apple-system,system-ui,sans-serif;';
    ov.addEventListener('cancel',function(e){ e.preventDefault(); }); // Esc must not dismiss the gate
    function wrapHTML(inner){ return '<div style="min-height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;padding:max(32px,env(safe-area-inset-top)) 22px max(32px,env(safe-area-inset-bottom));">'+inner+'</div>'; }
    function closeOv(){ try{ if(ov.open&&ov.close) ov.close(); }catch(e){} try{ ov.remove(); }catch(e){} try{ document.documentElement.style.overflow=''; }catch(e){} }
    ov.innerHTML=wrapHTML('<div style="font-family:ui-monospace,monospace;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:rgba(244,241,234,.4)">Securing…</div>');
    (document.body||document.documentElement).appendChild(ov);
    try{ if(ov.showModal) ov.showModal(); else { ov.setAttribute('open',''); ov.style.display='block'; } }catch(e){ try{ ov.setAttribute('open',''); ov.style.display='block'; }catch(e2){} }
    document.documentElement.style.overflow='hidden';

    var settled=false;
    function settle(){ settled=true; try{ clearTimeout(killTimer); }catch(e){} }
    function killOverlay(){ settle(); closeOv(); }
    // ── Sign-out MUST wipe this device's local data. ────────────────────────
    // localStorage is the source of truth and sync.js is merge-first (pull →
    // merge → push union). If Alex signs out and Chrissie signs in on the same
    // browser, HIS leftover local keys would be merged and pushed into HER
    // rows. So: clear everything local, THEN end the session. Nothing is lost —
    // every synced key already lives in that account's cloud row.
    function purgeLocal(){
      try{ if(window.ALSProfile && ALSProfile._forget) ALSProfile._forget(); }catch(e){}
      try{ localStorage.clear(); }catch(e){}
      try{ sessionStorage.clear(); }catch(e){}
      // Drop the service-worker caches too, so no page renders the last
      // person's numbers from cache before the new session hydrates.
      try{ if(window.caches && caches.keys) caches.keys().then(function(ks){ ks.forEach(function(k){ caches.delete(k); }); }); }catch(e){}
    }
    // `confirmed` = the caller already asked (the account button does).
    // ⚠️ The reassurance in this dialog — "your data stays safe in the cloud" —
    // is only TRUE when the cloud is reachable. In local-only mode it is a lie
    // that costs everything logged since the outage began, so the confirmation
    // is forced (even for callers that already asked) and it says the opposite.
    async function doSignOut(confirmed){
      try{
        var ok = true;
        var stranded = !!window.ALS_LOCAL_ONLY;
        if ((!confirmed || stranded) && typeof window.ALSConfirm === 'function') {
          ok = await window.ALSConfirm(stranded ? {
            title: 'Do NOT sign out yet',
            message: 'This device is not syncing right now, so everything you have logged since it went offline exists ONLY here. Signing out erases it. Wait until the banner says the cloud is back.',
            confirmText: 'Erase anyway'
          } : {
            title: 'Sign out?',
            message: 'This device will be cleared. Your data stays safe in the cloud and comes back when you sign in.',
            confirmText: 'Sign out'
          });
        } else if (stranded && typeof window.ALSConfirm !== 'function') {
          return;                        // no way to warn → refuse rather than wipe
        }
        if (!ok) return;
      }catch(e){}
      purgeLocal();
      try{ await client.auth.signOut(); }catch(e){}
      location.replace('/');
    }
    // The other half of the same trap: a DIFFERENT account signing in on a
    // browser that still holds the previous person's local data (session
    // swapped without a sign-out). Detect the switch and purge before any page
    // gets the chance to sync stale keys up into the new account.
    var UIDKEY = 'als:uid';
    function guardAccountSwitch(session){
      var id = session && session.user && session.user.id; if (!id) return false;
      var seen = null; try{ seen = localStorage.getItem(UIDKEY); }catch(e){}
      if (seen && seen !== id){
        purgeLocal();
        try{ localStorage.setItem(UIDKEY, id); }catch(e){}
        location.reload();
        return true;                       // stop here — the reload takes over
      }
      if (!seen){ try{ localStorage.setItem(UIDKEY, id); }catch(e){} }
      return false;
    }
    function done(session){
      settle();
      if (guardAccountSwitch(session)) return;
      window.ALSAuth={ user:(session&&session.user)||null, client:client, signOut:doSignOut, purgeLocal:purgeLocal };
      closeOv();
      // The session has landed. Anything that must not run for a signed-out
      // browser (the onboarding, above all) waits for this instead of guessing
      // from a timer.
      try{ document.dispatchEvent(new CustomEvent('als:auth',{ detail:{ user:window.ALSAuth.user } })); }catch(e){}
    }
    function showLogin(){
      settle();
      ov.innerHTML=wrapHTML('<div style="width:100%;max-width:340px">'+
        '<div style="text-align:center;margin-bottom:22px"><div style="font-family:Georgia,serif;font-style:italic;font-size:30px;color:#F4F1EA">Métron</div><div style="font-family:ui-monospace,monospace;font-size:9.5px;letter-spacing:.18em;text-transform:uppercase;color:rgba(52,226,176,.7);margin-top:6px">Your private dashboard</div></div>'+
        '<input id="alsEm" type="email" inputmode="email" autocomplete="username" placeholder="Email" style="width:100%;padding:13px 15px;margin-bottom:10px;border-radius:13px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#F4F1EA;font-size:15px;outline:none">'+
        '<input id="alsPw" type="password" autocomplete="current-password" placeholder="Password" style="width:100%;padding:13px 15px;margin-bottom:6px;border-radius:13px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04);color:#F4F1EA;font-size:15px;outline:none">'+
        '<div id="alsErr" style="min-height:16px;font-size:12px;color:#FF8FA3;margin:4px 2px 10px;line-height:1.4"></div>'+
        '<button id="alsGo" type="button" style="width:100%;padding:14px;margin-bottom:9px;border-radius:13px;border:none;font-size:15px;font-weight:700;color:#04130D;background:linear-gradient(120deg,#34E2B0,#18C8C0 55%,#9B8CFF);cursor:pointer">Log in</button>'+
        // Signups are closed (accounts are invited from the Supabase dashboard),
        // so the old "Create account" button was a dead end. A magic link is the
        // forgiving path instead: no password to remember, and it works for
        // anyone who has been invited.
        '<button id="alsLink" type="button" style="width:100%;padding:13px;border-radius:13px;border:1px solid rgba(52,226,176,.4);background:rgba(255,255,255,.04);font-size:14px;font-weight:700;color:#F4F1EA;cursor:pointer">Email me a sign-in link</button>'+
        '<div style="text-align:center;margin-top:14px;font-size:11.5px;color:rgba(244,241,234,.4);line-height:1.5">Forgot your password? Use the link — we\'ll email you a one-tap sign-in.</div>'+
      '</div>');
      var em=ov.querySelector('#alsEm'), pw=ov.querySelector('#alsPw'), go=ov.querySelector('#alsGo'), lk=ov.querySelector('#alsLink'), err=ov.querySelector('#alsErr');
      function submit(){
        var e=(em.value||'').trim(), p=pw.value||'';
        if(!e||!p){ err.style.color='#FF8FA3'; err.textContent='Enter your email and password first.'; return; }
        var orig = go.textContent;
        go.disabled=true; lk.disabled=true; go.textContent='…'; err.textContent='';
        function reset(){ go.disabled=false; lk.disabled=false; go.textContent=orig; }
        var pr; try{ pr = client.auth.signInWithPassword({email:e,password:p}); }
        catch(ex){ err.style.color='#FF8FA3'; err.textContent='Auth unavailable — try again.'; reset(); return; }
        Promise.resolve(pr).then(function(res){
          if(res&&res.error){ err.style.color='#FF8FA3'; err.textContent=res.error.message||'Something went wrong.'; reset(); return; }
          location.reload();
        }).catch(function(){ err.style.color='#FF8FA3'; err.textContent='Network error — try again.'; reset(); });
      }
      // Magic link — for the person who never remembers a password (and for a
      // phone where typing one is a chore). Only works for an invited account.
      function magic(){
        var e=(em.value||'').trim();
        if(!e){ err.style.color='#FF8FA3'; err.textContent='Enter your email first, then tap this.'; return; }
        var orig=lk.textContent; go.disabled=true; lk.disabled=true; lk.textContent='…'; err.textContent='';
        function reset(){ go.disabled=false; lk.disabled=false; lk.textContent=orig; }
        var pr; try{ pr = client.auth.signInWithOtp({ email:e, options:{ emailRedirectTo: location.origin, shouldCreateUser:false } }); }
        catch(ex){ err.style.color='#FF8FA3'; err.textContent='Auth unavailable — try again.'; reset(); return; }
        Promise.resolve(pr).then(function(res){
          if(res&&res.error){ err.style.color='#FF8FA3'; err.textContent=res.error.message||'Could not send the link.'; reset(); return; }
          err.style.color='#34E2B0'; err.textContent='Check your email — tap the link and you\'re in.'; reset();
        }).catch(function(){ err.style.color='#FF8FA3'; err.textContent='Network error — try again.'; reset(); });
      }
      go.addEventListener('click',submit);
      lk.addEventListener('click',magic);
      pw.addEventListener('keydown',function(ev){ if(ev.key==='Enter') submit(); });
      setTimeout(function(){ try{ em.focus(); }catch(e){} }, 60);
    }

    /* ── "No session" is TWO different facts wearing one face. ──────────────
       On 28/08/26 Supabase restricted this project for exceeding the free
       tier's monthly egress. REST *and* Auth both answered HTTP 402, so the
       silent token refresh that runs about once an hour failed, supabase-js
       dropped the session, and this gate did the only thing it knew: it threw
       up a login form — over an app whose data was sitting untouched in
       localStorage, and whose login could not possibly succeed.

       Metron is local-first. Supabase COPIES data between devices; it does not
       hold it. So a server that is down is not a reason to lock him out of his
       own phone. It is a reason to say so.

       The rule, and it is deliberately narrow:
         • never signed in on this device  → the wall stands, always;
         • the server answers normally     → you really are signed out, wall;
         • 402 / 429 / 5xx / unreachable   → the SERVER is why, run local-only.
       Only the server's own refusal opens the door, never a client-side error,
       and never on a device that has no prior session to fall back on. */
    /* Run on this device's own data — and SAY SO, permanently. Rendering local
       data exactly like synced data is this project's oldest recurring bug
       (silent-empty), so the banner is not dismissible and does not fade. It
       lives on <html>, not <body>: the page backgrounds use transforms, and a
       transformed ancestor silently breaks position:fixed — the same trap that
       forced the login gate to become a native <dialog>. */
    function localBanner(){
      var el = document.getElementById('alsLocalBar');
      if (el) return el;
      el = document.createElement('div');
      el.id = 'alsLocalBar';
      el.setAttribute('role','status');
      el.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:99998;'
        + 'padding:calc(4px + env(safe-area-inset-top)) 12px 5px;'
        + 'font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;'
        + 'letter-spacing:.08em;text-transform:uppercase;text-align:center;'
        + 'background:#3A2A08;color:#FFC65C;border-bottom:1px solid rgba(255,198,92,.28);'
        + '-webkit-tap-highlight-color:transparent;';
      el.textContent = 'Offline · saving to this device only';
      (document.documentElement || document.body).appendChild(el);
      return el;
    }
    /* The outage ends without the page knowing. Poll the tiny auth health
       endpoint (a few hundred bytes, and NOT the database) and hand him a
       button rather than reloading under him — a reload mid-entry would throw
       away exactly the data this mode exists to protect. */
    function watchForRecovery(){
      var iv = setInterval(function(){
        serverIsDown().then(function(down){
          if (down) return;
          clearInterval(iv);
          var el = localBanner();
          el.style.background = '#07301F'; el.style.color = '#34E2B0';
          el.style.borderBottom = '1px solid rgba(52,226,176,.3)';
          el.style.cursor = 'pointer';
          el.textContent = 'Cloud is back · tap to sync';
          el.addEventListener('click', function(){ location.reload(); });
        }).catch(function(){});
      }, 60000);
    }
    function localOnly(){
      settle();
      // Sync engines read this and stand down. Without it they fall back to the
      // publishable key, which RLS answers with 200 and an EMPTY array — the
      // one failure in this app that is indistinguishable from "nothing new".
      window.ALS_LOCAL_ONLY = true;
      window.ALSAuth = { user: null, localOnly: true, client: client, signOut: doSignOut, purgeLocal: purgeLocal };
      closeOv();
      localBanner();
      /* Deliberately NOT dispatching `als:auth`. Every listener of it needs a
         real session — als-onboard.js would re-run the wizard, settings.html
         would render an empty account, run.html would hunt for an intervals.icu
         token. They correctly do nothing when no session ever arrives. */
      try{ document.dispatchEvent(new CustomEvent('als:localonly')); }catch(e){}
      watchForRecovery();
    }

    var decided = false;
    function hasSignedInHere(){
      // `als:uid` is written by guardAccountSwitch on every successful sign-in.
      // ⚠️ Deliberately NOT reading sb-*-auth-token: supabase-js chunks a large
      // session across .0/.1 and neither fragment parses, so that test fails on
      // exactly the devices carrying the most data.
      try { return !!localStorage.getItem(UIDKEY); } catch(e){ return false; }
    }
    function serverIsDown(){
      var ctl = null, timer = null;
      try { ctl = new AbortController(); timer = setTimeout(function(){ try{ ctl.abort(); }catch(e){} }, 4000); } catch(e){}
      return fetch(TOPBAR_SUPABASE_URL + '/auth/v1/health', {
        headers: { apikey: TOPBAR_SUPABASE_KEY }, cache: 'no-store', signal: ctl ? ctl.signal : undefined
      }).then(function(r){
        if (r.ok) return false;                 // auth is alive → you are genuinely signed out
        // 402 restricted (egress / spend cap) · 429 throttled · 5xx broken.
        // A 401/403/404 here is a CLIENT-shaped answer from a live server, so
        // it must NOT open the door.
        return r.status === 402 || r.status === 429 || r.status >= 500;
      }).catch(function(){ return true; })      // aborted or unreachable → no network
       .then(function(v){ try{ clearTimeout(timer); }catch(e){} return v; });
    }
    function noSession(){
      if (decided) return; decided = true;
      if (!hasSignedInHere()) { showLogin('login'); return; }
      serverIsDown().then(function(down){ if (down) localOnly(); else showLogin('login'); })
                    .catch(function(){ localOnly(); });
    }

    // Hard safety: if the session check stalls, decide anyway (never a stuck
    // "Securing…"/black screen). noSession() re-enters safely via `decided`.
    var killTimer=setTimeout(function(){ if(!settled) noSession(); }, 3000);

    var gp; try{ gp=client.auth.getSession(); }catch(e){ noSession(); return; }
    Promise.resolve(gp).then(function(r){ var s=r&&r.data&&r.data.session; if(s){ decided=true; done(s); } else noSession(); })
      .catch(function(){ noSession(); });
  })();

  // -------- CSS --------
  const css = `
/* ── THE BAR (als-v790, his demo «τέλειο» 29/11/26) ─────────────────────
   The bar used to be its own near-black strip (rgba(7,7,9,.98)) laid over pages
   that are NOT that black, with four controls in four shapes and a mint accent
   from the old aurora palette. Now: no strip — the bar takes the PAGE's colour,
   and only after scroll gets a 1px hairline + a blur of the page's own ground
   (--tb-bg, read from the page by paintScrolled). One instrument group (water ·
   + · finance), one height (36px laptop / 44px phone), amber the only accent.
   The old bar is archive/topbar.js. */
.topbar {
  position: sticky; top: 0; z-index: 40;
  display: flex; justify-content: flex-end; align-items: center;
  gap: 10px;
  padding: max(14px, env(safe-area-inset-top)) max(20px, env(safe-area-inset-right)) 14px max(20px, env(safe-area-inset-left));
  background: transparent;
  border-bottom: 1px solid transparent;
  font-family: "Commissioner", -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
  transition: background-color .2s ease-out, border-color .2s ease-out;
}
.topbar.tb-scrolled {
  background: var(--tb-bg, rgba(7,7,9,.88));
  -webkit-backdrop-filter: blur(14px) saturate(1.1); backdrop-filter: blur(14px) saturate(1.1);
  border-bottom-color: rgba(237,230,216,0.07);
}
.topbar-crumb {
  position: absolute; left: 50%; top: calc(max(14px, env(safe-area-inset-top)) + 18px);
  transform: translate(-50%, -50%); pointer-events: none; white-space: nowrap;
  font-family: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace;
  font-size: 10px; letter-spacing: .26em; text-transform: uppercase; color: #8A8C94;
}
.topbar-crumb b { font-weight: 500; color: #C9C2B5; }
.topbar-crumb i { font-style: normal; opacity: .5; margin: 0 .55em; }
.topbar-acct {
  position: relative;
  display: inline-flex; align-items: center; justify-content: center;
  width: 36px; height: 36px; flex-shrink: 0;
  border-radius: 50%; cursor: pointer;
  border: 1px solid rgba(237,230,216,0.12);
  background: rgba(237,230,216,0.05);
  color: #C9C2B5;
  font-family: "JetBrains Mono", ui-monospace, monospace; font-size: 12px; font-weight: 500; letter-spacing: .02em;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, border-color 0.15s, color 0.15s, transform 0.12s;
}
.topbar-acct:hover { background: rgba(237,230,216,0.09); color: #EDE6D8; }
.topbar-acct:active { transform: scale(0.94); }
.topbar-grp {
  display: flex; align-items: stretch; height: 36px;
  border: 1px solid rgba(237,230,216,0.12); border-radius: 10px; overflow: hidden;
  background: linear-gradient(180deg, rgba(255,255,255,0.035), rgba(255,255,255,0.01));
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.05);
}
.topbar-grp > * + * { border-left: 1px solid rgba(237,230,216,0.07) !important; }
.topbar-water-wrap { display: flex; align-items: stretch; }
.topbar-water-pill {
  display: inline-flex; align-items: center; gap: 9px;
  padding: 0 12px 0 11px;
  text-decoration: none; color: #8A8C94;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, color 0.15s;
}
.topbar-water-pill:hover { background: rgba(255,255,255,0.04); }
.topbar-water-pill .topbar-water-drop { width: 14px; height: 14px; flex-shrink: 0; display: block; }
.topbar-water-pill .topbar-water-drop svg { width: 100%; height: 100%; display: block; }
.topbar-water-pill.warn { color: #E8B25C; }
.topbar-water-pill.miss { color: #E8836F; }
.topbar-water-pill.miss .topbar-water-drop {
  animation: topbar-miss-pulse 1.7s ease-in-out infinite;
}
@keyframes topbar-miss-pulse {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.35; }
}
.topbar-pill-count {
  font-family: "JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace;
  font-size: 13px; font-weight: 500; letter-spacing: .02em;
  color: #EDE6D8; line-height: 1; white-space: nowrap;
}
.topbar-pill-count s { text-decoration: none; color: #8A8C94; }
.topbar-water-pill.good .topbar-pill-count { color: #E8B25C; }
.topbar-pips { display: flex; gap: 3px; }
.topbar-pips:empty { display: none; }
.topbar-pips i { width: 4px; height: 12px; border-radius: 2px; background: rgba(237,230,216,0.12); transition: background .25s; }
.topbar-pips i.on { background: #E8B25C; }
.topbar-water-pill.good .topbar-pips i.on { box-shadow: 0 0 8px rgba(232,178,92,0.35); }
.topbar-pips i.stamp { animation: topbar-stamp .5s cubic-bezier(.16,1,.3,1); }
@keyframes topbar-stamp { 0% { transform: scaleY(.3); } 60% { transform: scaleY(1.25); box-shadow: 0 0 10px rgba(232,178,92,0.6); } 100% { transform: none; } }
.topbar-water-add {
  width: 40px;
  display: inline-flex; align-items: center; justify-content: center;
  border: 0; background: none;
  color: #A7A196; font-family: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, color 0.15s, transform 0.10s;
}
.topbar-water-add:hover { background: rgba(255,255,255,0.04); color: #EDE6D8; }
.topbar-water-add svg { width: 17px; height: 17px; display: block; }
.topbar-water-add:active { transform: scale(0.94); }
.topbar-water-add.flash { background: rgba(232,178,92,0.18); color: #E8B25C; }
.topbar-finance-btn {
  display: inline-flex; align-items: center; justify-content: center;
  width: 40px;
  text-decoration: none;
  color: #A7A196;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, color 0.15s;
}
.topbar-finance-btn:hover, .topbar-finance-btn:active { background: rgba(255,255,255,0.04); color: #EDE6D8; }
.topbar-finance-btn svg { width: 17px; height: 17px; display: block; }
.topbar-back {
  display: inline-flex; align-items: center; gap: 8px;
  height: 36px; max-width: 240px; padding: 0 14px 0 10px; border-radius: 10px;
  background: none; border: 1px solid transparent;
  color: #A7A196;
  font-family: inherit; font-size: 13px; font-weight: 500; letter-spacing: 0;
  cursor: pointer; -webkit-tap-highlight-color: transparent;
  transition: background 0.15s, color 0.15s, border-color 0.15s, transform 0.12s; white-space: nowrap;
}
.topbar-back span { overflow: hidden; text-overflow: ellipsis; }
.topbar-back svg { width: 16px; height: 16px; display: block; flex-shrink: 0; transition: transform .2s cubic-bezier(.16,1,.3,1); }
.topbar-back:hover { color: #EDE6D8; border-color: rgba(237,230,216,0.12); background: rgba(255,255,255,0.025); }
.topbar-back:hover svg { transform: translateX(-2px); }
.topbar-back:active { transform: scale(0.97); color: #EDE6D8; }
@media (max-width: 920px) { .topbar-crumb { display: none; } }
@media (prefers-reduced-motion: reduce) {
  .topbar, .topbar *, .topbar-pips i { transition: none !important; animation: none !important; }
}
/* ── THE ALL BUTTON (als-v438) ─────────────────────────────────────
   The five-tab .bottombar lived here. Alex: "code it so its only the 'all'
   button there and even if i am at the top its visible at the bottom without
   interfering with anything nice and smoothly."

   A full-width bar holding ONE control is still a bar: it reserves a 72px strip
   across the foot of every page whatever is in it, which is the "interfering"
   he is describing. So the bar is gone and the control that survives it is the
   floating button gym.html already had — now on every page, which also collapses
   what used to be TWO navigation paths (a bar for 30 pages, a button for gym)
   into one. A rule enforced on one path and not its twin is not a rule
   (constraint 15); the same is true of a control.

   ⚠️ These styles live in topbar.js, NOT launcher.js, on purpose. topbar.js
   injects the button synchronously; launcher.js arrives on a separate deferred
   fetch. Styling the only navigation control in the app from a file that has
   not landed yet means a flash of an unstyled <button> on every page load.
   The file that CREATES the element owns its CSS.

   ⚠️ It sets font-family/size/weight explicitly. A <button> does NOT inherit
   the document font, and the sibling-matching trap from als-v437 does not apply
   here — this button has no siblings left to match. */
.alx-fab {
  position: fixed; right: 18px; z-index: 39;
  bottom: calc(18px + env(safe-area-inset-bottom));
  display: inline-flex; align-items: center;
  margin: 0; height: 48px; padding: 5px 7px 5px 5px;
  border-radius: 999px; border: 0;
  background: linear-gradient(180deg, rgba(38,40,46,0.80), rgba(17,18,22,0.88));
  backdrop-filter: blur(24px) saturate(1.4);
  -webkit-backdrop-filter: blur(24px) saturate(1.4);
  color: #F2EEE6;
  font-family: Commissioner, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-size: 14.5px; font-weight: 500; line-height: 1; letter-spacing: 0.005em;
  cursor: pointer; -webkit-appearance: none; appearance: none;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.10), inset 0 1px 0 rgba(255,255,255,0.10),
              0 1px 1px rgba(0,0,0,0.55), 0 20px 44px -14px rgba(0,0,0,0.75);
  -webkit-tap-highlight-color: transparent;
  transition: transform 0.2s cubic-bezier(0.22,1,0.36,1), opacity 0.2s, padding 0.4s cubic-bezier(0.22,1,0.36,1), box-shadow 0.25s;
  animation: _alxFabIn 0.55s cubic-bezier(0.22,1,0.36,1) 0.25s both;
}
.alx-fab:hover { transform: translateY(-1px); box-shadow: inset 0 0 0 1px rgba(255,255,255,0.14), inset 0 1px 0 rgba(255,255,255,0.12), 0 1px 1px rgba(0,0,0,0.55), 0 24px 48px -14px rgba(0,0,0,0.8); }
.alx-fab:active { transform: scale(0.96); transition-duration: 0.1s; }
.alx-fab:focus-visible { outline: 2px solid #D9C49A; outline-offset: 3px; }
.alx-fab .alx-well { position: relative; width: 38px; height: 38px; flex: none; border-radius: 50%; display: grid; place-items: center;
  background: radial-gradient(120% 120% at 50% 0%, rgba(255,255,255,0.07), rgba(255,255,255,0.015));
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.07), inset 0 -1px 0 rgba(0,0,0,0.35); }
.alx-fab .alx-dots { display: grid; grid-template-columns: repeat(3,4px); gap: 3.5px; transition: gap 0.35s cubic-bezier(0.22,1,0.36,1); }
.alx-fab .alx-dots i { width: 4px; height: 4px; border-radius: 50%; background: #D9C49A; transition: transform 0.32s cubic-bezier(0.22,1,0.36,1), opacity 0.22s; }
.alx-fab .alx-dots i:nth-child(5) { background: #F2EEE6; }
.alx-fab:hover .alx-dots { gap: 4.2px; }
.alx-fab .alx-lbl { overflow: hidden; max-width: 64px; margin-left: 11px; white-space: nowrap; transition: max-width 0.4s cubic-bezier(0.22,1,0.36,1), margin 0.4s cubic-bezier(0.22,1,0.36,1), opacity 0.25s; }
.alx-fab kbd { font: 500 11.5px/1 Commissioner, -apple-system, sans-serif; color: #8E8A83; height: 24px; min-width: 24px; max-width: 30px; margin-left: 10px;
  display: grid; place-items: center; border-radius: 7px; overflow: hidden;
  box-shadow: inset 0 0 0 1px rgba(255,255,255,0.13), inset 0 -1px 0 rgba(0,0,0,0.4);
  transition: max-width 0.4s cubic-bezier(0.22,1,0.36,1), min-width 0.4s, margin 0.4s cubic-bezier(0.22,1,0.36,1), opacity 0.25s; }
.alx-fab .alx-end { width: 7px; flex: none; transition: width 0.4s cubic-bezier(0.22,1,0.36,1); }
/* open: the panel draws its own Close pill in this exact spot, inside the
   dialog (the top layer sits above everything, this button included), so the
   button steps aside and the nine dots gather into the centre as it goes. */
.alx-fab.open { opacity: 0; pointer-events: none; transition-duration: 0.15s; }
.alx-fab.open .alx-dots i { opacity: 0; }
.alx-fab.open .alx-dots i:nth-child(1) { transform: translate(7.5px,7.5px) scale(.3); }
.alx-fab.open .alx-dots i:nth-child(2) { transform: translate(0,7.5px) scale(.3); }
.alx-fab.open .alx-dots i:nth-child(3) { transform: translate(-7.5px,7.5px) scale(.3); }
.alx-fab.open .alx-dots i:nth-child(4) { transform: translate(7.5px,0) scale(.3); }
.alx-fab.open .alx-dots i:nth-child(6) { transform: translate(-7.5px,0) scale(.3); }
.alx-fab.open .alx-dots i:nth-child(7) { transform: translate(7.5px,-7.5px) scale(.3); }
.alx-fab.open .alx-dots i:nth-child(8) { transform: translate(0,-7.5px) scale(.3); }
.alx-fab.open .alx-dots i:nth-child(9) { transform: translate(-7.5px,-7.5px) scale(.3); }
/* tucked while he scrolls down; back the moment he scrolls up */
.alx-fab.mini { padding-right: 5px; }
.alx-fab.mini .alx-lbl, .alx-fab.mini kbd { max-width: 0; min-width: 0; margin-left: 0; opacity: 0; }
.alx-fab.mini .alx-end { width: 0; }
@keyframes _alxFabIn { from { opacity: 0; transform: translateY(12px) scale(0.96); } to { opacity: 1; transform: none; } }
@media (max-width: 600px) {
  .alx-fab { right: 16px; bottom: calc(22px + env(safe-area-inset-bottom)); height: 52px; padding: 6px 8px 6px 6px; font-size: 15px; }
  .alx-fab .alx-well { width: 40px; height: 40px; }
  .alx-fab kbd { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .alx-fab, .alx-fab .alx-dots, .alx-fab .alx-dots i, .alx-fab .alx-lbl, .alx-fab kbd { animation: none; transition: none; }
}
/* The bar's 72px reservation, kept as a smaller one so the last row of a page
   can never sit under the button. gym.html never carried the bar's padding and
   still does not — its own layout already ends clear of the corner. */
body.has-alxfab {
  padding-bottom: calc(76px + env(safe-area-inset-bottom)) !important;
}
@media (max-width: 480px) {
  .topbar { padding: max(6px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) 6px max(6px, env(safe-area-inset-left)); gap: 8px; }
  .topbar-grp { height: 44px; }
  .topbar-water-pill { padding: 0 10px; }
  .topbar-pill-count { font-size: 15px; }
  .topbar-pips { display: none; }
  .topbar-water-add, .topbar-finance-btn { width: 44px; }
  .topbar-back { height: 44px; padding: 0 8px 0 6px; font-size: 15px; max-width: 150px; }
  .topbar-acct { width: 44px; height: 44px; font-size: 13px; }
}
html, body { -webkit-text-size-adjust: 100%; }
@media (max-width: 768px) {
  html { touch-action: pan-y; }
  ::-webkit-scrollbar { width: 0; height: 0; display: none; }
  html, body { scrollbar-width: none; -ms-overflow-style: none; }
}
.modal-bg, .modal, .po-modal-bg, .po-modal, .wt-overlay, .wt-viewer {
  overscroll-behavior: contain;
}
body.topbar-modal-open { overflow: hidden; }
/* ── PAGE TRANSITIONS ─────────────────────────────────── */
/* ⚠️⚠️ THE FILL MODE ON THIS LINE IS LOAD-BEARING. It used to end in "both",
   and that one word is why nothing pinned to the bottom of this app ever
   stayed on screen.

   Constraint 4 says an ancestor transform breaks position:fixed. Here the
   ancestor is <body> ITSELF: these keyframes animate transform, and an
   animation held by animation-fill-mode "both" keeps a transform APPLIED
   forever, even though the value it settles on is none. A filled transform
   animation still makes the element a containing block, so every fixed child
   with bottom:0 was laid out against the BODY BOX rather than the viewport,
   and Home's body box is about 5,000px tall. The bottom bar was never pinned
   to the foot of the SCREEN; it was parked at the foot of the DOCUMENT, seven
   screens down. That is exactly what Alex reported as "even if i am at the top
   its visible at the bottom", and it had been true of the bar for as long as
   the bar existed.

   Dropping the fill is safe and sufficient: the delay is 0, so no backwards
   fill is needed, and the keyframes settle on opacity:1 / transform:none,
   which is the element's normal state anyway. The forwards fill was buying
   nothing and costing this. Measured before and after on a 4,917px Home.
   body.tb-out keeps "forwards" on purpose: it is a page-exit fade, it is meant
   to persist, and the navigation tears it down.

   ⚠️ No backticks in this comment. It lives inside a template literal, and a
   stray one terminates the whole stylesheet — smoke-test.sh catches it, but
   only after it has already wasted a render. */
body { animation: _tbIn 0.6s cubic-bezier(0.25,0.1,0.25,1); }
@keyframes _tbIn  { from { opacity:0; transform:translateY(11px) scale(.993); } to { opacity:1; transform:none; } }
@keyframes _tbOut { from { opacity:1; transform:scale(1); } to { opacity:0; transform:scale(1.018); } }
body.tb-out { animation: _tbOut 0.26s cubic-bezier(.45,0,.25,1) forwards !important; pointer-events:none; }
/* a leaving hub tile "opens" — zooms up + brightens as the page dissolves into the aurora */
.tb-tile-open { animation: _tbTileOpen 0.2s cubic-bezier(.2,.8,.2,1) forwards !important; position: relative; z-index: 6; }
@keyframes _tbTileOpen { to { transform: scale(1.07); filter: brightness(1.18); } }
/* BACK is the reverse of forward (als-v617): the leaving page sinks away
   (scale down, not up) a little slower, and the page you return to settles
   DOWN into place instead of rising up. Same easing family, so the pair reads
   as one motion played backwards. */
body.tb-back-out { animation: _tbBackOut 0.28s cubic-bezier(.45,0,.25,1) forwards !important; pointer-events:none; }
html.tb-back-in body { animation: _tbBackIn 0.62s cubic-bezier(0.25,0.1,0.25,1); }
@keyframes _tbBackOut { from { opacity:1; transform:none; } to { opacity:0; transform:scale(.985); } }
@keyframes _tbBackIn  { from { opacity:0; transform:translateY(-9px) scale(1.006); } to { opacity:1; transform:none; } }
@media (prefers-reduced-motion: reduce) {
  body, body.tb-out, body.tb-back-out, html.tb-back-in body, .tb-tile-open { animation: none !important; }
  body.tb-out, body.tb-back-out { opacity: 0; }
}
/* scan line */
.tb-scan {
  position: fixed; left:0; right:0; height:2px; z-index:9999; pointer-events:none;
  background: linear-gradient(90deg, transparent, var(--au-glow-c, rgba(63,224,176,0.7)) 50%, transparent);
  box-shadow: none;
  animation: _tbScan 0.8s cubic-bezier(0.4,0,0.2,1) forwards;
}
@keyframes _tbScan {
  0%   { top:0;    opacity:0; }
  6%   { opacity:1; }
  90%  { opacity:0.25; }
  100% { top:100vh; opacity:0; }
}
@media (max-width: 480px) {
  .modal-bg, .po-modal-bg {
    padding: 0 !important;
    align-items: stretch !important;
    justify-content: stretch !important;
  }
  .modal, .po-modal {
    width: 100% !important; max-width: 100% !important;
    max-height: 100vh !important; height: 100vh !important;
    border-radius: 0 !important;
    padding-top: max(20px, env(safe-area-inset-top)) !important;
    padding-bottom: max(28px, env(safe-area-inset-bottom)) !important;
    overflow-y: auto !important; overscroll-behavior: contain;
  }
}
`;

  const topbarHtml = `
<header class="topbar" id="topbar" role="navigation" aria-label="Quick actions">
  <button class="topbar-back" id="topbarBack" aria-label="Go back" type="button" style="display:none"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg><span id="topbarBackLbl">Πίσω</span></button>
  <div class="topbar-crumb" id="topbarCrumb" aria-hidden="true" hidden></div>
  <div style="flex:1"></div>
  <div class="topbar-grp">
  <div class="topbar-water-wrap">
    <a href="po-water.html" class="topbar-water-pill" id="topbarWater" aria-label="Water progress">
      <span class="topbar-water-drop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5c3.2 3.8 5.5 6.6 5.5 9.7A5.5 5.5 0 0 1 6.5 13.2c0-3.1 2.3-5.9 5.5-9.7z"/></svg></span>
      <span class="topbar-pill-count" id="topbarWaterCount">0/0</span>
      <span class="topbar-pips" id="topbarPips" aria-hidden="true"></span>
    </a>
    <button class="topbar-water-add" id="topbarWaterAdd" aria-label="Log one drink" type="button"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg></button>
  </div>
  <a href="finance.html" class="topbar-finance-btn" id="topbarFinance" aria-label="Finance">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16"/><path d="M7.5 19v-5M12 19V8.5M16.5 19v-8"/></svg>
  </a>
  </div>
  <button class="topbar-acct" id="topbarAcct" type="button" aria-label="Your account"><span id="topbarAcctIni">·</span></button>
</header>`;

  const tbIco = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  // The nine dots now live as real elements in makeAllButton (als-v686), in
  // the same 3x3 shape, so nothing he has learned to look for changed.
  // ⚠️ Built as an element, never as an HTML string appended to the page — the
  // "All" control is a <button>, and the shell's link interceptor walks anchors.
  function makeAllButton() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'alx-fab';
    b.id = 'tbAll';
    b.setAttribute('aria-label', 'All pages');
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-expanded', 'false');
    // als-v686: the nine dots sit in a recessed well; the label and the "/"
    // hint tuck away while he scrolls down (wireFabTuck) and come back on up.
    b.innerHTML = '<span class="alx-well" aria-hidden="true"><span class="alx-dots">' +
      '<i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></span>' +
      '<span class="alx-lbl">All</span><kbd aria-hidden="true">/</kbd><span class="alx-end"></span>';
    b.addEventListener('click', () => {
      try { window.ALSLauncher ? window.ALSLauncher.toggle() : loadLauncher(true); } catch (e) {}
    });
    return b;
  }

  // Scroll down → the button tucks to its round well; scroll up (or reach the
  // top) → it comes back. Passive and rAF-free: one class toggle per scroll event.
  function wireFabTuck() {
    let last = window.scrollY || 0;
    window.addEventListener('scroll', function () {
      const f = document.getElementById('tbAll'); if (!f) return;
      const y = window.scrollY || 0;
      if (y > last + 6 && y > 80) f.classList.add('mini');
      else if (y < last - 6 || y <= 80) f.classList.remove('mini');
      last = y;
    }, { passive: true });
  }

  function isEmbedded() {
    try { return window.self !== window.top; } catch (e) { return true; }
  }
  // run.html now lives inside the full app (Chrissie has her own account), so it
  // gets the shared top bar — and with it the identical Back button — just like
  // every other page. It keeps its own 5-tab .rn-tabs nav, which is Chrissie's
  // whole navigation, so the All button stays off it — the launcher indexes an
  // app that is not hers.
  function isRunSolo() {
    return (window.location.pathname || '').toLowerCase().endsWith('run.html');
  }
  function shouldShowChrome() { return !isEmbedded(); }
  // currentPageKey() lived here: it mapped the current page onto one of the five
  // bottom-nav "spaces" so the right tab would highlight. With one control there
  // is nothing left to highlight, and the BODY/MIND/MONEY lists it carried were
  // a second, drifting copy of the launcher's own grouping. The one question the
  // shell still asks is whether this page is the hub, which decides the Back
  // button — so that is all this answers now.
  function isHubPage() {
    const p = (window.location.pathname || '').toLowerCase();
    const f = p.split('/').pop() || '';
    return f === '' || f === 'index.html' || p === '/' || p.endsWith('/');
  }

  function isGymPage() {
    const p = (window.location.pathname || '').toLowerCase();
    return p.endsWith('gym.html');
  }

  function injectStyleAndHTML() {
    if (document.getElementById('topbar') || document.getElementById('tbAll')) return;
    if (!shouldShowChrome()) return;
    const style = document.createElement('style');
    style.id = 'topbar-style';
    style.textContent = css;
    document.head.appendChild(style);
    const topWrap = document.createElement('div');
    topWrap.innerHTML = topbarHtml.trim();
    document.body.insertBefore(topWrap.firstChild, document.body.firstChild);
    // ── ONE control, one code path, every page.
    // z-index 39 keeps it UNDER gym's own sheets (61) and modals (71), so a
    // logging sheet can never be fought for the same pixels.
    // run.html is left alone deliberately: it is Chrissie's app and carries its
    // own 5-tab nav.
    if (!isRunSolo()) {
      document.body.appendChild(makeAllButton());
      wireFabTuck();
      // gym.html never carried the bar's bottom padding and does not need the
      // button's — it ends clear of the corner on its own. Everywhere else
      // inherits the reservation the bar used to make, 8px smaller.
      if (!isGymPage()) document.body.classList.add('has-alxfab');
    }
    // ── Account button: their initials, and the only way to sign out.
    // (Signing out is also the ONLY safe way to hand this device to another
    // account — it purges the local data first. See doSignOut/purgeLocal.)
    const acctBtn = document.getElementById('topbarAcct');
    if (acctBtn) {
      const paintAcct = () => {
        const ini = document.getElementById('topbarAcctIni');
        if (!ini) return;
        let name = '';
        try { name = (window.ALSProfile && ALSProfile.get().name) || ''; } catch (e) {}
        if (name) {
          ini.textContent = name.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
        } else {
          let em = '';
          try { em = (window.ALSAuth && ALSAuth.user && ALSAuth.user.email) || ''; } catch (e) {}
          ini.textContent = em ? em[0].toUpperCase() : '·';
        }
      };
      paintAcct();
      document.addEventListener('als:profile', paintAcct);
      setTimeout(paintAcct, 800);        // ALSProfile hydrates from the cloud async
      // The account sheet: who you are, edit your details (re-runs onboarding —
      // otherwise that flow is unreachable the moment it's finished), sign out.
      acctBtn.addEventListener('click', () => {
        if (document.getElementById('alsAcctSheet')) return;
        let name = '', email = '';
        try { name = (window.ALSProfile && ALSProfile.get().name) || ''; } catch (e) {}
        try { email = (window.ALSAuth && ALSAuth.user && ALSAuth.user.email) || ''; } catch (e) {}

        const d = document.createElement('dialog');
        d.id = 'alsAcctSheet';
        d.style.cssText = 'position:fixed;inset:0;width:100vw;max-width:100vw;height:100vh;height:100dvh;max-height:100dvh;margin:0;padding:0;border:0;z-index:99997;background:rgba(5,5,7,.72);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);color:#F5F2EC;font-family:-apple-system,system-ui,sans-serif;';
        d.innerHTML =
          '<div style="min-height:100%;display:flex;align-items:flex-end;justify-content:center;padding:20px 16px max(20px,env(safe-area-inset-bottom));">' +
            '<div style="width:100%;max-width:420px;background:#0B0B0F;border:1px solid rgba(255,255,255,.08);border-radius:22px;padding:22px 20px;">' +
              '<div style="font-family:Georgia,serif;font-style:italic;font-size:24px;color:#F5F2EC;line-height:1.2">' + (name ? name : 'Your account') + '</div>' +
              (email ? '<div style="font-family:ui-monospace,monospace;font-size:11.5px;color:rgba(245,242,236,.38);margin-top:6px">' + email + '</div>' : '') +
              '<button type="button" id="acSettings" style="width:100%;margin-top:20px;padding:14px;border-radius:14px;border:1px solid rgba(52,226,176,.32);background:rgba(52,226,176,.07);color:#F5F2EC;font-size:14.5px;font-weight:700;font-family:inherit;cursor:pointer">Settings</button>' +
              '<button type="button" id="acOut" style="width:100%;margin-top:9px;padding:14px;border-radius:14px;border:1px solid rgba(255,255,255,.10);background:rgba(255,255,255,.03);color:#F5F2EC;font-size:14.5px;font-weight:700;font-family:inherit;cursor:pointer">Sign out</button>' +
              '<div style="font-size:11.5px;line-height:1.5;color:rgba(245,242,236,.34);margin-top:11px;text-align:center">Signing out clears this device. Your data stays in the cloud.</div>' +
              '<button type="button" id="acClose" style="width:100%;margin-top:14px;padding:10px;background:none;border:none;color:rgba(245,242,236,.34);font-family:ui-monospace,monospace;font-size:10px;letter-spacing:.14em;text-transform:uppercase;cursor:pointer">Close</button>' +
            '</div>' +
          '</div>';
        document.body.appendChild(d);
        try { d.showModal(); } catch (e) { d.setAttribute('open', ''); }

        const shut = () => { try { d.close(); } catch (e) {} try { d.remove(); } catch (e) {} };
        d.querySelector('#acClose').addEventListener('click', shut);
        d.addEventListener('click', (ev) => { if (ev.target === d) shut(); });
        d.querySelector('#acSettings').addEventListener('click', () => {
          shut();
          // Settings owns editing your details now (and more) — a calm page, not
          // a re-run of the onboarding wizard.
          if (location.pathname.replace(/^\//, '') !== 'settings.html') location.href = 'settings.html';
        });
        d.querySelector('#acOut').addEventListener('click', async () => {
          shut();
          let ok = true;
          if (typeof window.ALSConfirm === 'function') {
            ok = await window.ALSConfirm({
              title: 'Sign out?',
              message: 'This device will be cleared. Your data stays safe in the cloud and comes back when you sign in.',
              confirmText: 'Sign out'
            });
          }
          if (ok && window.ALSAuth && ALSAuth.signOut) ALSAuth.signOut(true);
        });
      });
    }

    // Show back button on every page except the hub
    const backBtn = document.getElementById('topbarBack');
    // A page that wears the kx-exit already has its one way back (to the Κέντρο);
    // a second «πίσω» in the bar was two buttons for one job (als-v790).
    if (backBtn) {
      if (!isHubPage() && !document.querySelector('.kx-exit')) {
        backBtn.style.display = 'inline-flex';
        const lbl = document.getElementById('topbarBackLbl');
        if (lbl) lbl.textContent = backLabel();
        backBtn.setAttribute('aria-label', 'Πίσω: ' + backLabel());
        backBtn.addEventListener('click', () => {
          const prev = sessionStorage.getItem('_tbPrev');
          if (prev) {
            sessionStorage.removeItem('_tbPrev');
            goBack(prev);
          } else {
            goBack('index.html');
          }
        });
      }
    }
    paintCrumb();
    wireScrolled();
  }

  // ── The bar's words (als-v790). The page's name is its <title> before « · ».
  function pageName() {
    if (isHubPage()) return 'Αρχική';
    const t = (document.title || '').split(' · ')[0].trim();
    return t && t !== 'MÉTRON' ? t : '';
  }
  // Where Back goes, by name. The name is stored WITH the url it belongs to, so
  // a _tbPrev written or cleared by anyone else can never borrow a stale name.
  function backLabel() {
    let prev = null, rec = null;
    try { prev = sessionStorage.getItem('_tbPrev'); rec = JSON.parse(sessionStorage.getItem('_tbPrevN') || 'null'); } catch (e) {}
    if (!prev) return 'Αρχική';
    return (rec && rec.u === prev && rec.n) ? rec.n : 'Πίσω';
  }
  var GR_DAYS = ['ΚΥΡΙΑΚΗ', 'ΔΕΥΤΕΡΑ', 'ΤΡΙΤΗ', 'ΤΕΤΑΡΤΗ', 'ΠΕΜΠΤΗ', 'ΠΑΡΑΣΚΕΥΗ', 'ΣΑΒΒΑΤΟ'];
  var upNoTone = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  // MÉTRON · ΣΕΛΙΔΑ · ΜΕΡΑ dd.mm — unless the page already writes its own route
  // (School Studies .hw-brand, Nutrition #routeDay, Library #lbEyebrow).
  function paintCrumb() {
    const el = document.getElementById('topbarCrumb');
    if (!el || isHubPage() || document.querySelector('.hw-brand, #routeDay, #lbEyebrow')) return;
    const d = new Date(), esc = (x) => x.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const name = pageName();
    el.innerHTML = 'MÉTRON' + (name ? '<i>·</i><b>' + esc(upNoTone(name)) + '</b>' : '') +
      '<i>·</i>' + GR_DAYS[d.getDay()] + ' ' + String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0');
    el.hidden = false;
  }
  // No strip at the top; after scroll, a hairline over a blur of the page's OWN ground.
  function pageGround() {
    const clear = (c) => !c || c === 'transparent' || /rgba\([^)]*,\s*0\)$/.test(c);
    let c = '';
    try { c = getComputedStyle(document.body).backgroundColor; if (clear(c)) c = getComputedStyle(document.documentElement).backgroundColor; } catch (e) {}
    if (clear(c)) return '';
    const m = c.match(/^rgba?\(([^)]+)\)$/);
    if (!m) return '';
    const p = m[1].split(',').map((x) => x.trim());
    return 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',0.88)';
  }
  function wireScrolled() {
    const bar = document.getElementById('topbar');
    if (!bar) return;
    const g = pageGround();
    if (g) bar.style.setProperty('--tb-bg', g);
    let on = null;
    const check = () => { const v = (window.scrollY || document.documentElement.scrollTop || 0) > 4; if (v !== on) { on = v; bar.classList.toggle('tb-scrolled', v); } };
    window.addEventListener('scroll', check, { passive: true });
    check();
  }

  function calendarDateKey() {
    const d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }
  /* target maths lives in water.js (ALSWater) — the single source of truth for
     every water surface. Don't inline a copy here again. */
  function getWaterProgress() {
    if (!window.ALSWater) return { done: 0, total: 0 };
    let state = null;
    try { state = JSON.parse(localStorage.getItem('po_water_v1')); } catch (e) {}
    if (!state) return { done: 0, total: 0 };
    return { done: ALSWater.count(state, calendarDateKey()), total: ALSWater.target(state).units };
  }
  function classifyStatus(done, total) {
    if (total === 0) return 'idle';
    if (done >= total) return 'good';
    if (done >= total * 0.5) return 'warn';
    const h = new Date().getHours();
    if (h >= 18 && done < total * 0.5) return 'miss';
    return 'warn';
  }
  var lastWaterDone = null;
  function setPillStatus(pillEl, status) {
    pillEl.classList.remove('good', 'warn', 'miss');
    if (status === 'warn' || status === 'miss' || status === 'good') pillEl.classList.add(status);
  }
  function render() {
    const waterEl = document.getElementById('topbarWater');
    if (!waterEl) return;
    const w = getWaterProgress();
    const countEl = document.getElementById('topbarWaterCount');
    if (countEl) countEl.innerHTML = (w.total ? w.done : 0) + '<s>/' + (w.total || 0) + '</s>';
    setPillStatus(waterEl, classifyStatus(w.done, w.total));
    // One small cell per glass (only when the target is a countable number).
    const pips = document.getElementById('topbarPips');
    if (pips) {
      const n = (w.total > 0 && w.total <= 12) ? w.total : 0;
      if (pips.children.length !== n) pips.innerHTML = '<i></i>'.repeat(n);
      for (let i = 0; i < n; i++) {
        const c = pips.children[i], was = c.classList.contains('on'), on = i < w.done;
        c.classList.toggle('on', on);
        if (on && !was && lastWaterDone !== null && i >= lastWaterDone) {
          c.classList.remove('stamp'); void c.offsetWidth; c.classList.add('stamp');
          setTimeout(() => c.classList.remove('stamp'), 520);
        }
      }
    }
    lastWaterDone = w.done;
  }

  function defaultWaterState() {
    return {
      unit: 'bottle', bottleMl: 500, glassMl: 250, weightUnit: 'kg',
      profile: { weightKg: 75, age: 25, sex: 'm', activityHrsPerWeek: 5 },
      caffeineMgPerDay: 200, substances: [], logs: {}
    };
  }
  // The quick water button lives on EVERY page, but only the water/supplement
  // pages used to run the sync engine for the 'health' row. Everywhere else, a
  // tap wrote localStorage and then relied on a hand-rolled push that used the
  // ANON key (blocked by row-level security under multi-user) and clobbered the
  // remote wholesale — so quick-adds from the home screen, gym, etc. never
  // reached the other device. Instead of reinventing auth + merge here, make the
  // real engine cover 'health' on any page that doesn't already: sync.js then
  // pushes the localStorage write with the proper session token, merge and
  // realtime, and pulls the other device's changes back into the pill. Full key
  // set (not just water) so the push never drops supplements from the row.
  function initHealthSync() {
    if (typeof window.initCloudSync !== 'function') return;
    if (window.__alsSyncApps && window.__alsSyncApps['health']) return;   // page already covers it
    try {
      window.initCloudSync({
        appKey: 'health',
        syncedKeys: ['stack:items', 'stack:low', 'po_water_v1'],
        syncedPrefixes: ['stack:taken:'],
        onApplied: render
      });
    } catch (e) {}
  }
  function ensureHealthSync() {
    if (window.__alsSyncApps && window.__alsSyncApps['health']) return;   // page already covers it
    if (typeof window.initCloudSync === 'function') { initHealthSync(); return; }
    // A couple of view pages (insights) don't load sync.js. Pull it in, then
    // init. (If the page also lacks the Supabase lib, sync.js no-ops harmlessly
    // and the write still syncs the next time a real page's reconciler runs.)
    try {
      if (document.querySelector('script[src*="sync.js"]')) return;
      var s = document.createElement('script'); s.src = 'sync.js'; s.defer = true;
      s.onload = initHealthSync;
      document.head.appendChild(s);
    } catch (e) {}
  }
  // Weigh-ins (po_coach_weights) sync through pocoach-sync.js — which historically
  // loaded on ONLY the gym / body / weight pages. If a log-time push failed there
  // and the user then used other pages, nothing ever retried, so a weight could sit
  // on one device for days (it has happened, more than once). Mirror the water fix:
  // make the real pocoach engine — its battle-tested by-dateKey weight merge,
  // deletion tombstones and confirmed-write-only retry — run on EVERY page, so a
  // stranded weigh-in flushes from wherever the app is next opened online. Guarded
  // by __pocoachSync so it can never double-install (body.html / pr.html already run
  // sync.js and pocoach-sync.js together, so the two engines coexisting is proven).
  function ensurePocoachSync() {
    if (window.__pocoachSync) return;                                     // already running here
    if (document.querySelector('script[src*="pocoach-sync.js"]')) return; // its own tag will run
    try {
      var s = document.createElement('script'); s.src = 'pocoach-sync.js'; s.defer = true;
      document.head.appendChild(s);
    } catch (e) {}
  }
  function addWater() {
    let state = null;
    try { state = JSON.parse(localStorage.getItem('po_water_v1')); } catch (e) {}
    if (!state || typeof state !== 'object') state = defaultWaterState();
    state.logs = state.logs || {};
    const k = calendarDateKey();
    state.logs[k] = (state.logs[k] || 0) + 1;
    state._ts = Date.now(); // last-write-wins so the water count stays editable across devices
    try { localStorage.setItem('po_water_v1', JSON.stringify(state)); } catch (e) {}
    render();
    const btn = document.getElementById('topbarWaterAdd');
    if (btn) { btn.classList.add('flash'); setTimeout(() => btn.classList.remove('flash'), 220); }
    // No manual push: the setItem above is caught by the sync engine that
    // ensureHealthSync() guarantees is running on this page, which pushes it
    // with the right auth and merge. A tap before the engine boots is still
    // caught by its first syncNow / 15s reconciler, which reads localStorage.
  }

  function blockGesture(e) { e.preventDefault(); }
  function lockGestures() {
    document.addEventListener('gesturestart', blockGesture, { passive: false });
    document.addEventListener('gesturechange', blockGesture, { passive: false });
    document.addEventListener('gestureend', blockGesture, { passive: false });
    let lastTouch = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - lastTouch <= 300) e.preventDefault();
      lastTouch = now;
    }, { passive: false });
  }
  function startModalLock() {
    const MODAL_SELECTORS = ['.modal-bg', '.po-modal-bg', '.wt-overlay', '.wt-viewer', '.wt-cam'];
    function anyOpen() {
      for (const sel of MODAL_SELECTORS) {
        const els = document.querySelectorAll(sel);
        for (const el of els) {
          if (el.classList.contains('show') || el.classList.contains('is-open')) return true;
        }
      }
      return false;
    }
    function sync() { document.body.classList.toggle('topbar-modal-open', anyOpen()); }
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
    sync();
  }

  /* BACK navigation with the reverse motion. Any page may call it
     (arxaia.html does, for its fixed Back to the Κέντρο). */
  /* ⭐ als-v622 — όπου ο browser κάνει cross-document View Transitions
     (Chrome 126+, Safari 18.2+), ΔΕΝ παίζουμε δικό μας fade: η πλοήγηση
     γίνεται ΑΜΕΣΑ και ο browser κάνει crossfade παλιάς→νέας (aurora.css /
     kentro-exit.css, μπλοκ VT). Δικό μας fade + VT = η εικόνα της παλιάς
     σελίδας θα ήταν ήδη μαύρη, δηλαδή «βουτιά» αντί για crossfade.
     ⚠️ Μόνο προς σελίδες που ΔΗΛΩΝΟΥΝ μετάβαση. Οι σελίδες πακέτων/κειμένων
     (χωρίς topbar, χωρίς aurora/kentro-exit — μερικές κλειδωμένες με sha)
     δεν δηλώνουν, και εκεί άμεση πλοήγηση = απότομο κόψιμο → κρατούν το fade. */
  const VT = ('onpagereveal' in window);
  const NO_VT = /^(arxaia-(politika-eisagogi|ithika-eisagogi|politeia-dikaiosyni|politeia-eisagogi|aristotelis-periodoi|aristotelis|lexilogio|grammatiki|platon|protagoras-eisagogi|sokratis|sokratis-ideas|metafrasi-demo|typo-demo|gk\d+)|latinika-(eisagogi|lectio\d+|syntaxi|archikoi)|istoria-(themata|grapto|sarosi|video-demo|dania-demo)|movies-demo|study|trends|bills|health|mera)\.html/;
  function vtTo(href) {
    if (!VT) return false;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const file = String(href).split(/[?#]/)[0].split('/').pop() || 'index.html';
    return !NO_VT.test(file);
  }

  function goBack(href) {
    try { sessionStorage.setItem('_tbBackIn', '1'); } catch (e) {}
    if (vtTo(href)) {
      document.documentElement.classList.add('vt-back');
      window.location.href = href;
      return;
    }
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.body.classList.add('tb-back-out');
    setTimeout(() => { window.location.href = href; }, reduce ? 0 : 270);
  }
  window.ALSTopbar = Object.assign(window.ALSTopbar || {}, { goBack: goBack });

  function initTransitions() {
    // Arriving from a BACK: play the reverse entrance, once.
    try {
      if (sessionStorage.getItem('_tbBackIn')) {
        sessionStorage.removeItem('_tbBackIn');
        document.documentElement.classList.add('tb-back-in');
        // (the View Transition's direction is set in pagereveal, above — never here,
        // where it could land mid-animation and restart it)
        setTimeout(() => document.documentElement.classList.remove('vt-back'), 900);
        setTimeout(() => document.documentElement.classList.remove('tb-back-in'), 600);
      }
    } catch (e) {}
    // A page restored from the back/forward cache still wears its exit class
    // (forwards fill = invisible). Take it off.
    window.addEventListener('pageshow', (ev) => {
      if (ev.persisted) {
        document.body.classList.remove('tb-out', 'tb-back-out');
        document.documentElement.classList.remove('vt-back');
      }
    });
    // Scan line on every page enter
    const scan = document.createElement('div');
    scan.className = 'tb-scan';
    document.body.appendChild(scan);
    setTimeout(() => scan.remove(), 800);

    // Intercept internal links — fade out then navigate
    document.addEventListener('click', function (e) {
      const a = e.target.closest('a[href]');
      if (!a) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') ||
          href.startsWith('//') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (a.target === '_blank') return;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
      e.preventDefault();
      // The exit to the Κέντρο is a BACK, and moves like one.
      if (a.classList && a.classList.contains('kx-exit')) {
        try { sessionStorage.removeItem('_tbPrev'); } catch (err) {}
        goBack(href);
        return;
      }
      sessionStorage.setItem('_tbPrev', window.location.href);
      try { sessionStorage.setItem('_tbPrevN', JSON.stringify({ u: window.location.href, n: pageName() })); } catch (err) {}
      if (vtTo(href)) { window.location.href = href; return; }
      // morph cue: a tapped hub tile zooms/brightens as the page dissolves
      if (a.classList && a.classList.contains('tile')) a.classList.add('tb-tile-open');
      document.body.classList.add('tb-out');
      setTimeout(() => { window.location.href = href; }, 250);
    });
  }

  function registerServiceWorker() {
    // Offline support + rest-timer notifications (Pillar 5). Top window only.
    try {
      if ('serviceWorker' in navigator && window.self === window.top) {
        window.addEventListener('load', function () {
          navigator.serviceWorker.register('sw.js').catch(function () {});
        });
      }
    } catch (e) {}
  }

  // THE VAULT — second trigger. The daily Vercel cron (vercel.json → crons,
  // /api/run-reminders?backup=auto) is the primary one, but a backup system that
  // can fail silently is worse than none, because you trust it. So the app also
  // nudges the vault once a day when it's opened: if the cron ever dies, backups
  // keep happening simply because Alex uses the app.
  // Idempotent server-side (?backup=auto is a no-op once today is done), and
  // gated locally so opening 10 pages costs at most one call.
  function nudgeVault() {
    try {
      if (window.self !== window.top) return;                 // not from iframes
      if (!navigator.onLine) return;
      var today = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem('vault:pinged') === today) return;
      if (window.__vaultNudged) return;                       // once per page load
      window.__vaultNudged = true;
      setTimeout(function () {
        fetch('/api/run-reminders?backup=auto', { method: 'GET', keepalive: true })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            var b = (j && j.backup) || {};
            // Mark today done ONLY when the server confirms it. Setting the flag up
            // front (the old behaviour) meant a failed or interrupted nudge silently
            // burned the whole day with no backup. On failure we leave it unset so
            // the next app-open retries — the request is idempotent server-side.
            if (b.ok || b.skipped) {
              localStorage.setItem('vault:pinged', today);
              localStorage.setItem('vault:lastOk', new Date().toISOString());
            } else { window.__vaultNudged = false; }
          })
          .catch(function () { window.__vaultNudged = false; });
      }, 4000);                                               // let the page settle first
    } catch (e) {}
  }

  // The sync watchdog — loaded on every page, once. It draws NOTHING unless data
  // is genuinely stuck on this device; sync.js / pocoach-sync.js report into
  // window.ALSSyncStatus defensively.
  function loadSyncStatus() {
    try {
      if (window.ALSSyncStatus || document.querySelector('script[src*="als-sync-status"]')) return;
      var s = document.createElement('script'); s.src = 'als-sync-status.js'; s.defer = true;
      document.head.appendChild(s);
    } catch (e) {}
  }

  function boot() {
    registerServiceWorker();
    nudgeVault();
    loadSyncStatus();
    if (BARE) return;
    injectStyleAndHTML();
    const btn = document.getElementById('topbarWaterAdd');
    if (btn) btn.addEventListener('click', (e) => { e.preventDefault(); addWater(); });
    render();
    lockGestures();
    startModalLock();
    initTransitions();
    window.addEventListener('storage', render);
    window.addEventListener('focus', render);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
    setInterval(render, 30 * 1000);
    // After the page's own sync inits have run (they mark the health row on
    // DOMContentLoaded), make sure SOMETHING is syncing water on this page.
    if (document.readyState === 'complete') { ensureHealthSync(); ensurePocoachSync(); }
    else window.addEventListener('load', function () { ensureHealthSync(); ensurePocoachSync(); }, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
