"""Builds run-glass.html — the DEMO of the running app's new look — from run.html.

The demo is run.html, byte for byte, plus exactly these mechanical changes, each
asserted to hit ONCE (so a change to run.html that moves them breaks the build
loudly instead of producing a demo that quietly differs):
  1. no topbar / supabase / sync / nova scripts — nothing that can reach an account
  2. the sample data (tools/run-glass/demo-data.js) is inlined before the app
  3. identity is fixed to the read-only PEEK store, seeded with the sample, and
     never resolved over the network: writes die in memory, no import, no sync
  4. the new look (tools/run-glass/glass.css) is appended after run.html's styles
Run:  python3 tools/run-glass/build.py
"""
import os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.join(ROOT, 'tools', 'run-glass')
s = open(os.path.join(ROOT, 'run.html'), encoding='utf-8').read()
def one(old, new):
    global s
    n = s.count(old)
    if n != 1: sys.exit('build: expected exactly 1 of %r, found %d' % (old[:70], n))
    s = s.replace(old, new)
def drop_line(needle):
    global s
    lines = s.split('\n'); keep = [l for l in lines if needle not in l]
    if len(lines) - len(keep) != 1: sys.exit('build: expected 1 line with %r, found %d' % (needle, len(lines) - len(keep)))
    s = '\n'.join(keep)
for n in ['<script src="topbar.js"', '<script src="vendor/supabase.min.js"', '<script src="sync.js"', '<script src="nova.js"', '<script src="nova-coach.js']:
    drop_line(n)
data = open(os.path.join(HERE, 'demo-data.js'), encoding='utf-8').read()
one('<html lang="en">', '<html lang="el">')   # Greek page: CSS uppercase then drops the accents («ΜΗΝΑΣ», not «ΜΉΝΑΣ»)
one("var __RUN_PEEK = (__uidHint() === OWNER_UID);",
    "var __RUN_PEEK = true;   /* DEMO: always the read-only store, seeded below — nothing is written anywhere */")
one("if (__RUN_PEEK) window.__RUN_PEEK_INSTALL();",
    "window.__RUN_PEEK_INSTALL(); window.__RUN_PEEK_SET(window.__RUN_DEMO_DATA);")
one("      if (__modeResolved) return __modeResolved;\n      __modeResolved = runUid().then(",
    "      if (__modeResolved) return __modeResolved;\n      __modeResolved = Promise.resolve('demo'); return __modeResolved;   /* DEMO: no identity, no sync, no import */\n      __modeResolved = runUid().then(")
css = open(os.path.join(HERE, 'glass.css'), encoding='utf-8').read() if os.path.exists(os.path.join(HERE, 'glass.css')) else ''
one('  </style>\n', '  </style>\n<style id="glass">\n' + css + '\n</style>\n')
HEAD = """<link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Doto:wght@700;900&family=Manrope:wght@400;500;600;700;800&family=Noto+Serif+Display:ital,wght@1,400;1,500&display=swap" rel="stylesheet">
  <script>/* her theme from «Η μέρα μου» (read only, never written): pearl unless she chose dusk */
  (function(){ var t='pearl'; try{ ['mera:v1','mera:demo'].some(function(k){ var r=JSON.parse(localStorage.getItem(k)||'null'); var s=r&&(typeof r.s==='string'?JSON.parse(r.s):r); if(s&&s.theme){ t=s.theme; return true; } }); }catch(e){}
    document.documentElement.setAttribute('data-theme', t==='dusk'?'dusk':'pearl');
    var m=document.querySelector('meta[name="theme-color"]'); if(m) m.content = t==='dusk' ? '#1a1020' : '#f7efee'; })();</script>"""
one('  <link rel="stylesheet" href="aurora.css">\n', '  <link rel="stylesheet" href="aurora.css">\n  ' + HEAD + '\n')
BACK = '<a class="g-back" href="mera.html" aria-label="Πίσω στο «Η μέρα μου»"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>Η μέρα μου</a>'
one('      <div class="rn-eyebrow">', '      ' + BACK + '\n      <div class="rn-eyebrow">')
one('<div class="rn-eyebrow">Ο δρόμος για την Αθήνα · The road to Athens</div>', '<div class="rn-eyebrow g-date" id="gDate"></div>')
# the title speaks like her app: «Το τρέξιμό σου, <name>» — the name in the serif gradient (esc'd)
one("$('rnTitle').textContent = (prof.name?prof.name.split(' ')[0]:'Chrissie')+'’s runs';",
    "$('rnTitle').innerHTML = 'Το τρέξιμό σου,<br><span class=\"g-acc\">'+esc(prof.name?prof.name.split(' ')[0]:'Chrissie')+'</span>';")
one('<div class="rn-hero-line" id="rnTitle">Chrissie’s runs</div>', '<div class="rn-hero-line" id="rnTitle">Το τρέξιμό σου</div>')
# ── four real tabs, one screen each (was: one long scroll the tabs jumped along) ──
one("""    <button type="button" role="tab" aria-selected="true" data-view="today" class="on">Σήμερα</button>
    <button type="button" role="tab" aria-selected="false" data-view="prog">Ο Δρόμος</button>
    <button type="button" role="tab" aria-selected="false" data-view="runs">Τρεξίματα</button>""",
"""    <button type="button" role="tab" aria-selected="true" data-view="today" class="on">Σήμερα</button>
    <button type="button" role="tab" aria-selected="false" data-view="plan">Εβδομάδα</button>
    <button type="button" role="tab" aria-selected="false" data-view="runs">Τρεξίματα</button>
    <button type="button" role="tab" aria-selected="false" data-view="prog">Πρόοδος</button>""")
one("var NAVOF={today:'today',plan:'today',str:'today',prog:'prog',runs:'runs'};",
    "var NAVOF={today:'today',plan:'plan',str:'plan',prog:'prog',runs:'runs'};")
one("      var el=$('view-'+v); if(el) el.scrollIntoView({behavior:(rm?'auto':'smooth'), block:'start'});",
    "      var tab=NAVOF[v]||v, el=$('view-'+v); document.body.setAttribute('data-tab',tab); window.scrollTo(0,0);   /* a tab is a screen: show it from the top */\n"
    "      if(el && v!==tab) el.scrollIntoView({behavior:(rm?'auto':'smooth'), block:'start'});")
one("    (function(){ setNav('today');", "    (function(){ setNav('today'); document.body.setAttribute('data-tab','today');")
# ── the one big button says what she did ──
one("'Καταγραφή · Log this run'", "'Έγινε! Κατέγραψέ το'")
one('<script src="water.js"></script>', '<script src="water.js"></script>\n<script>\n' + data + '\n</script>')
for bad in ['src="sync.js', 'src="topbar.js', 'supabase.min.js', 'pocoach-sync', 'initCloudSync({ appKey']:
    if bad in s and bad != 'initCloudSync({ appKey': sys.exit('build: %s survived' % bad)
greek = open(os.path.join(HERE, 'greek.js'), encoding='utf-8').read()
one('</body>', '<script>\n' + greek + '\n</script>\n</body>')
open(os.path.join(ROOT, 'run-glass.html'), 'w', encoding='utf-8').write(s)
print('run-glass.html built (%d bytes)' % len(s))
