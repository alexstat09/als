/* run-glass.html — the demo of the running app's new look — and the run.html fix it surfaced.
   1. the demo is GENERATED from run.html and is current (a stale demo shows him an old app)
   2. it cannot reach an account: no sync / supabase / topbar / nova, peek store forced, no identity
   3. parity: every element id of run.html exists in the demo (nothing dropped by the restyle)
   4. run.html: rhythmHTML no longer throws when a recent week has runs (the r1 bug, als-v830)
   5. «Μόνο ελληνικά» (als-v831): the display filter drops English halves, names the run types in run.html's
      OWN Greek, and leaves alone what must stay (numbers, file types, brand and exercise names, an English sentence)
   6. one screen per tab (als-v831): four tabs, each a view of run.html; nothing of run.html is hidden for good
   Run: node tests/run-glass.test.js */
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const ROOT = path.join(__dirname, '..');
const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let pass = 0, fail = 0;
const ok = (n, c, d) => { if (c) { pass++; console.log('  ✓ ' + n); } else { fail++; console.log('  ✗ FAIL ' + n + (d ? '  — ' + d : '')); } };

console.log('\n1 · the demo is built from today\'s run.html');
const before = rd('run-glass.html');
cp.execFileSync('python3', [path.join(ROOT, 'tools/run-glass/build.py')], { stdio: 'pipe' });
const demo = rd('run-glass.html');
ok('run-glass.html is exactly what the builder makes from run.html now (not stale)', before === demo);

console.log('\n2 · it cannot reach any account');
for (const bad of ['src="sync.js', 'src="topbar.js', 'supabase.min.js', 'src="nova.js', 'nova-coach.js', 'pocoach-sync'])
  ok('no ' + bad, !demo.includes(bad));
ok('the read-only peek store is forced and seeded with the SAMPLE', demo.includes('var __RUN_PEEK = true;') && demo.includes('window.__RUN_PEEK_SET(window.__RUN_DEMO_DATA)'));
ok('identity is never resolved (no sync engine, no watch import)', demo.includes("__modeResolved = Promise.resolve('demo'); return __modeResolved;"));
ok('the sample is invented, not hers (no real ids / emails)', !/@|1655556c/.test(rd('tools/run-glass/demo-data.js')));
ok('the demo is linked from nowhere and not in the SW cache', !rd('sw.js').includes('run-glass') && !rd('mera.html').includes('run-glass') && !rd('run.html').includes('run-glass'));

console.log('\n3 · parity: nothing of run.html is dropped');
const ids = (s) => new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const a = ids(rd('run.html')), b = ids(demo), missing = [...a].filter((x) => !b.has(x));
ok('every one of run.html\'s ' + a.size + ' element ids is in the demo', missing.length === 0, missing.join(','));
const strip = (s) => s.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<script[\s\S]*?<\/script>/g, '');
const noTabs = (s) => strip(s).replace(/<nav class="rn-jump" id="rnTabs"[\s\S]*?<\/nav>/, '');
const ctl = (s) => (noTabs(s).match(/<(button|input|select|textarea)\b/g) || []).length;
ok('the same buttons/inputs (count) as run.html, outside the tab bar', ctl(rd('run.html')) === ctl(demo) && ctl(demo) > 20, ctl(rd('run.html')) + ' vs ' + ctl(demo));
const tabsOf = (s) => [...(s.match(/<nav class="rn-jump" id="rnTabs"[\s\S]*?<\/nav>/) || [''])[0].matchAll(/data-view="(\w+)"/g)].map((m) => m[1]);
ok('the tab bar is run.html\'s plus ONE («Εβδομάδα» = plan): today · plan · runs · prog', tabsOf(demo).join() === 'today,plan,runs,prog' && tabsOf(rd('run.html')).every((v) => tabsOf(demo).includes(v)), tabsOf(rd('run.html')).join() + ' → ' + tabsOf(demo).join());

console.log('\n4 · run.html: the rhythm chart no longer aborts render()');
{
  const src = rd('run.html');
  const fn = (name) => { let i = src.indexOf('\n    function ' + name + '('); if (i < 0) return null; i++;   /* exactly the IIFE's own depth — an inner helper is NOT in scope */ let d = 0, j = src.indexOf('{', i);
    for (; j < src.length; j++) { if (src[j] === '{') d++; else if (src[j] === '}' && --d === 0) break; } return src.slice(i, j + 1); };
  const r1 = fn('r1'), rh = fn('rhythmHTML'), pd = fn('parseDk');
  ok('r1 is declared at file scope, beside rhythmHTML', !!r1 && !!rh);
  const ctx = { GRMO3: ['Ιαν','Φεβ','Μαρ','Απρ','Μαΐ','Ιουν','Ιουλ','Αυγ','Σεπ','Οκτ','Νοε','Δεκ'] };
  vm.createContext(ctx);
  let html = '', err = '';
  try { vm.runInContext((pd || 'function parseDk(s){var p=s.split("-");return new Date(+p[0],p[1]-1,+p[2]);}') + '\n' + (r1 || '') + '\n' + rh, ctx);
    html = ctx.rhythmHTML([[{ dk: '2026-12-07', km: 8.4 }, { dk: '2026-12-08', km: 0 }], [{ dk: '2026-12-14', km: 25.7 }]]); } catch (e) { err = String(e); }
  ok('with runs in recent weeks it draws the chart instead of throwing', !err && html.includes('rn-rhy-bars') && html.includes('25.7'), err);
}

console.log('\n5 · «Μόνο ελληνικά» — the display filter');
{
  const ctx = { window: {}, document: { readyState: 'loading', addEventListener() {} } };
  vm.createContext(ctx); vm.runInContext(rd('tools/run-glass/greek.js'), ctx);
  const f = ctx.window.__glassGreek;
  ok('the demo carries the filter (inlined) and runs it after every render', demo.includes('window.__glassGreek = fix') && demo.includes('MutationObserver'));
  const T = [
    ['Επικόλληση · Paste', 'Επικόλληση'], ['Πρόσθεσε · Add', 'Πρόσθεσε'], ['Ρεπό · rest', 'Ρεπό'],
    ['Easy · 7 χλμ', 'Χαλαρό · 7 χλμ'], ['Long · 15 km', 'Μεγάλο · 15 χλμ'], ['Easy · 7km ✓', 'Χαλαρό · 7 χλμ ✓'],
    ['Easy · Χαλαρό', 'Χαλαρό'], ['Long · RPE 7', 'Μεγάλο · RPE 7'], ['Long · Sun 20 Dec', 'Μεγάλο · Κυρ 20 Δεκ'],
    ['624 χλμ · 56 runs', '624 χλμ · 56 τρεξίματα'], ['7:33–6:40/km', '7:33–6:40/χλμ'],
    ['Fitness 57', 'Αντοχή 57'], ['Φόρμα & Fitness', 'Φόρμα & αντοχή'],
    ['ATHENS AUTHENTIC MARATHON · 8 ΝΟΕ 2026 · 42.195', '8 ΝΟΕ 2026 · 42.195'],
    ['«Χαλαρά τα χαλαρά, και ένα δυνατό tempo την Πέμπτη.»', '«Χαλαρά τα χαλαρά, και ένα δυνατό τέμπο την Πέμπτη.»'],
    /* what must STAY */
    ['Ρίξε αρχεία ή ΟΛΟ το export .zip · GPX / TCX / FIT / gz / zip', null], ['Romanian deadlift', null], ['hip thrust', null],
    ['ASICS Novablast 4', null], ['VDOT', null], ['Από το Garmin', null], ['Easy run in the park', null],
  ];
  const bad = T.filter(([i, o]) => f(i) !== (o === null ? i : o)).map(([i, o]) => JSON.stringify(i) + ' → ' + JSON.stringify(f(i)));
  ok('every case reads right (' + T.length + ')', bad.length === 0, bad.join(' | '));
  ok('no line becomes «Φόρμα … Φόρμα» (Fitness is CTL, Φόρμα is TSB already)', !/Φόρμα/.test(f('Fitness 57')));
  ok('the page is Greek (uppercase drops the accents)', demo.includes('<html lang="el">'));
}

console.log('\n6 · one screen per tab');
{
  const css = rd('tools/run-glass/glass.css');
  ok('the views are hidden only under a chosen tab (no tab = run.html\'s long page)', /body\[data-tab\] \.rn-view\{ display:none!important; \}/.test(css));
  const shown = (t) => new RegExp('body\\[data-tab="' + t + '"\\] #view-' + t + '\\b').test(css);
  ok('each tab shows its view(s)', ['today', 'plan', 'runs', 'prog'].every(shown) && /body\[data-tab="plan"\] #view-str,/.test(css));
  ok('every view of run.html belongs to a tab', [...rd('run.html').matchAll(/id="view-(\w+)"/g)].map((m) => m[1]).every((v) => new RegExp('#view-' + v + '\\b').test(css)));
  ok('a tab sets body[data-tab] and the page starts on «Σήμερα»', demo.includes("document.body.setAttribute('data-tab',") && demo.includes("setNav('today'); document.body.setAttribute('data-tab','today');"));
  ok('run.html itself is untouched by the tabs', !rd('run.html').includes('data-tab'));
  ok('the four tabs fit a 360px phone (shrinkable, no wrap)', /\.rn-jump button\{ flex:1 1 0; min-width:0!important;/.test(css) && /white-space:nowrap/.test(css));
}

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
