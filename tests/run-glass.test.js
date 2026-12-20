/* run-glass.html — the demo of the running app's new look — and the run.html fix it surfaced.
   1. the demo is GENERATED from run.html and is current (a stale demo shows him an old app)
   2. it cannot reach an account: no sync / supabase / topbar / nova, peek store forced, no identity
   3. parity: every element id of run.html exists in the demo (nothing dropped by the restyle)
   4. run.html: rhythmHTML no longer throws when a recent week has runs (the r1 bug, als-v830)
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
ok('the same buttons/inputs (count) as run.html', (strip(rd('run.html')).match(/<(button|input|select|textarea)\b/g) || []).length === (strip(demo).match(/<(button|input|select|textarea)\b/g) || []).length);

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

console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
