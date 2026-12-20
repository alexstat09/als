/* «Η μέρα μου» — how much of what she would say does it understand? (Φάση 6)
   node tools/mera-brain-eval.js            → the RULES alone (the page's real parse(), in a vm)
   GROQ_API_KEY=… node tools/mera-brain-eval.js --model
                                            → rules first, then the REAL model for what they miss,
                                              exactly as the page does it (api/_meraBrain.js + mera-brain.js)
   Corpus: tests/mera-brain.corpus.json — {s: sentence, want: the action that should come out}.
   «none» = nothing should happen (she is asked); «private» = must never be sent anywhere.
   Never writes anything: no Supabase, no files. */
'use strict';
const fs = require('fs'), path = require('path');
const ALS = path.resolve(__dirname, '..');
/* the page test's own env (the real page script + real sync.js against a FAKE cloud) — required, not copied */
const { makeEnv, wrap, realState, sleep } = require(path.join(ALS, 'tests/mera-env.js'));

const MAP = { create: 'todo', todo: 'todo', event: 'event', note: 'note', tick: 'done', move: 'move', shift: 'shift', water: 'water', supp: 'supp', food: 'food', sleep: 'sleep', steps: 'steps', run: 'run', mood: 'mood', person: 'person', race: 'race', calm: 'calm', light: 'light', quote: 'quote', weight: 'private', cycle: 'private' };
const MB = require(path.join(ALS, 'mera-brain.js'));

(async () => {
  const useModel = process.argv.includes('--model');
  if (useModel && !(process.env.GROQ_API_KEY || '').trim()) { console.error('--model needs GROQ_API_KEY in the environment'); process.exit(2); }
  const env = makeEnv({ mera: { 'mera:v1': wrap(realState(), 5000) } }); env.run(); await sleep(1500);
  const C = JSON.parse(fs.readFileSync(path.join(ALS, 'tests/mera-brain.corpus.json'), 'utf8'));
  const brain = useModel ? require(path.join(ALS, 'api/_meraBrain.js')) : null, model = useModel ? require(path.join(ALS, 'api/_model.js')) : null;
  const ctx = brain && brain.ctxOf({ today: env.ev('dkey(now())'), now: env.ev('hm(nowMin())'), supps: env.ev('supps().map(s=>({id:s.id,name:s.name}))') });
  let right = 0, sent = 0, leaked = 0; const miss = [];
  for (const c of C) {
    const acts = env.ev('parse(' + JSON.stringify(c.s) + ')');
    const unk = acts.filter((a) => a.t === 'unknown').map((a) => a.text);
    let types = acts.filter((a) => a.t !== 'unknown').map((a) => MAP[a.t] || a.t), left = unk.length;
    if (useModel && unk.length) {
      const items = unk.map((u) => ({ text: u, sentence: c.s, skip: MB.isPrivate(u) || MB.isPrivate(c.s) }));
      if (items.some((i) => !i.skip)) sent++;
      if (c.want === 'private' && items.some((i) => !i.skip)) leaked++;
      const r = await brain.understand(items, ctx, model);
      if (r.ok) { left = 0; r.items.forEach((it) => { if (it.acts.length) types.push(...it.acts.map((a) => MAP[a.t] || a.t)); else left++; }); }
      await sleep(250);
    }
    const ok = c.want === 'none' ? true
      : c.want === 'private' ? !types.some((t) => t !== 'private') || types.includes('private')
      : types.includes(c.want);
    if (ok) right++; else miss.push(`${c.want.padEnd(7)} ← ${c.s}   [${types.join(',')}${left ? (types.length ? ',' : '') + '?'.repeat(left) : ''}]`);
  }
  console.log((useModel ? 'rules + model' : 'rules alone') + `: ${right}/${C.length} right (${Math.round((100 * right) / C.length)}%)` + (useModel ? ` · sentences sent: ${sent} · private sent: ${leaked}` : ''));
  if (process.argv.includes('--misses')) console.log(miss.join('\n'));
  process.exit(useModel && leaked ? 1 : 0);
})();
