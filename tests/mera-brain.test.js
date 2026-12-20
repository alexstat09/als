/* «Η μέρα μου» Φάση 6 — the model only PROPOSES; this pins what it may propose, who may ask,
 * and what never leaves the phone. Real mera-brain.js + real api/_meraBrain.js, FAKE model and
 * FAKE Supabase (σταθ. 8: nothing here talks to a live service).
 *   A · the schema: only known actions, only sane values, never weight or cycle
 *   B · privacy: a cycle/weight sentence is never put in a prompt — at either end
 *   C · the server: signed-in only, bounded input, one model call, cleaned output, no echo
 *   D · wiring: no 13th function, the branch sits behind nova-chat's guard, shared file requires nothing
 */
'use strict';
const fs = require('fs'), path = require('path');
const ALS = path.resolve(__dirname, '..');
const rd = (f) => fs.readFileSync(path.join(ALS, f), 'utf8');
let pass = 0, fail = 0;
function ok(name, cond, extra) { cond ? pass++ : fail++; console.log((cond ? '  ✓ ' : '  ✗ FAIL ') + name + (cond || extra === undefined ? '' : '\n      ' + extra)); }
function section(s) { console.log('\n' + s); }

const MB = require(path.join(ALS, 'mera-brain.js'));
const BR = require(path.join(ALS, 'api/_meraBrain.js'));
const pad = (n) => String(n).padStart(2, '0');
const key = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const T = new Date(), TODAY = key(T), TMR = key(new Date(T.getFullYear(), T.getMonth(), T.getDate() + 1)), YDAY = key(new Date(T.getFullYear(), T.getMonth(), T.getDate() - 1));
const FAR = key(new Date(T.getFullYear() + 2, T.getMonth(), T.getDate()));
const CTX = { today: TODAY, suppIds: ['mv', 'mg'] };
const one = (a) => MB.clean([a], CTX)[0] || null;

(async function main() {
  section('A · the schema');
  ok('a plain appointment passes, time to minutes', JSON.stringify(one({ t: 'event', title: 'Γιατρός', date: TMR, time: '18:00' })) === JSON.stringify({ t: 'event', title: 'Γιατρός', time: 1080, date: TMR }));
  ok('no date = today; no time = null (the page decides 09:00)', (() => { const e = one({ t: 'event', title: 'Λογιστής' }); return e && e.date === TODAY && e.time === null; })());
  ok('an appointment in the past is refused', one({ t: 'event', title: 'Χ', date: YDAY, time: '10:00' }) === null);
  ok('…and one two years away', one({ t: 'event', title: 'Χ', date: FAR }) === null);
  ok('an impossible date or time is refused, not guessed', one({ t: 'event', title: 'Χ', date: '2027-02-30' }) === null && one({ t: 'event', title: 'Χ', date: TMR, time: '25:00' }) === null && one({ t: 'event', title: 'Χ', date: TMR, time: '6μμ' }) === null);
  ok('weekly needs real weekdays (0–6, unique, sorted)', JSON.stringify((one({ t: 'event', title: 'Κ', every: 'week', days: [3, 0, 3, 9], time: '11:00' }) || {}).days) === '[0,3]' && one({ t: 'event', title: 'Κ', every: 'week', days: [] }) === null);
  ok('monthly needs 1–31, yearly a real MM-DD', (one({ t: 'event', title: 'Ε', every: 'month', dom: 31 }) || {}).dom === 31 && one({ t: 'event', title: 'Ε', every: 'month', dom: 32 }) === null && (one({ t: 'event', title: 'Ε', every: 'year', md: '02-29' }) || {}).md === '02-29' && one({ t: 'event', title: 'Ε', every: 'year', md: '13-01' }) === null);
  ok('an unknown «every» is refused', one({ t: 'event', title: 'Ε', every: 'fortnight' }) === null);
  ok('shopping: one item each, deduplicated, ≤12, no empties', JSON.stringify((one({ t: 'note', list: 'shop', items: ['Γάλα', 'Ψωμί', 'Γάλα', '  ', 5] }) || {}).items) === '["Γάλα","Ψωμί"]');
  ok('a list that does not exist is refused', one({ t: 'note', list: 'secret', items: ['x'] }) === null);
  ok('supplements: only ids she has; «all» only if she has any', JSON.stringify((one({ t: 'supp', ids: ['mv', 'zz', 'mv'] }) || {}).ids) === '["mv"]' && one({ t: 'supp', ids: ['zz'] }) === null && MB.clean([{ t: 'supp', ids: 'all' }], { today: TODAY, suppIds: [] }).length === 0);
  ok('numbers in range: water 1–12, steps, sleep (rounded to ½), run', one({ t: 'water', n: 40 }) === null && (one({ t: 'water', n: '2' }) || {}).n === 2 && one({ t: 'steps', n: 99999 }) === null && (one({ t: 'sleep', hours: 7.3 }) || {}).hours === 7.5 && one({ t: 'sleep', hours: 30 }) === null);
  ok('a run faster than 2:30/km is a misreading, refused', one({ t: 'run', km: 10, minutes: 20 }) === null && (one({ t: 'run', km: 8, minutes: 45 }) || {}).km === 8);
  ok('mood only on her five-step scale', one({ t: 'mood', k: 'sun' }).k === 'sun' && one({ t: 'mood', k: 'ecstatic' }) === null);
  ok('a person needs a name without digits; a birthday must be a real date', (one({ t: 'person', name: 'Ελένη', bday: '03-14' }) || {}).bday === '03-14' && one({ t: 'person', name: 'Ελένη', bday: '14/3' }) === null && one({ t: 'person', name: 'R2D2' }) === null);
  ok('⛔ weight and cycle actions do not exist, whatever the model says', MB.clean([{ t: 'weight', kg: 61 }, { t: 'cycle' }, { t: 'period' }], CTX).length === 0);
  ok('unknown actions and junk are dropped; the rest kept in order', JSON.stringify(MB.clean([{ t: 'rm-rf' }, null, 'x', { t: 'calm' }, { t: 'water', n: 1 }], CTX).map((a) => a.t)) === '["calm","water"]');
  ok('at most 8 actions', MB.clean(Array.from({ length: 20 }, () => ({ t: 'water', n: 1 })), CTX).length === 8);
  ok('titles: no control characters, ≤80 chars', (() => { const e = one({ t: 'todo', title: 'Α\nΒ\u0007' + 'γ'.repeat(200) }); return e && !/[\n\u0007]/.test(e.title) && e.title.length <= 80; })());
  ok('a bad context cleans nothing', MB.clean([{ t: 'calm' }], { today: 'yesterday' }).length === 0 && MB.clean({ t: 'calm' }, CTX).length === 0);

  section('B · privacy (the cycle and the weight stay on the phone)');
  const PRIV = ['ζυγίστηκα 61 και κάτι', 'ήρθε η περίοδος', 'έχω πόνους περιόδου', 'πήρα δυο κιλά αυτές τις γιορτές', 'ο κύκλος μου άργησε', 'βάρος σήμερα', 'I weigh 60 kg'];
  ok('every cycle/weight sentence is private', PRIV.every(MB.isPrivate), PRIV.filter((x) => !MB.isPrivate(x)).join(' | '));
  const PUB = ['αύριο έχω γιατρό στις 6', 'να πάρω γάλα', 'μου την έδωσε άσχημα η προϊσταμένη', 'έτρεξα 8 χιλιόμετρα', 'βαρέθηκα όλα', 'θέλω ένα ήσυχο βράδυ'];
  ok('ordinary sentences are not', !PUB.some(MB.isPrivate), PUB.filter(MB.isPrivate).join(' | '));
  ok('a private title or note item is dropped even if the model proposes it', one({ t: 'todo', title: 'Ζύγισμα' }) === null && one({ t: 'note', list: 'ideas', items: ['περίοδος'] }) === null);
  {
    const calls = [];
    const model = { json: async (role, p) => { calls.push(p); return { ok: true, model: 'fake', obj: { items: [{ acts: [{ t: 'event', title: 'Γιατρός', date: TMR, time: '18:00' }] }] } }; } };
    const items = BR.itemsOf({ items: [{ text: 'ήρθε η περίοδος', sentence: 'ήρθε η περίοδος' }, { text: 'αύριο γιατρός στις 6', sentence: 'αύριο γιατρός στις 6' }] });
    const r = await BR.understand(items, BR.ctxOf({ today: TODAY, now: '10:00', supps: [] }), model);
    const sentText = JSON.stringify(calls);
    ok('the server never puts a private sentence in the prompt', calls.length === 1 && !/περ[ιί]οδ/.test(sentText) && /γιατρ/.test(sentText), sentText.slice(0, 200));
    ok('…and answers both items in order (the private one empty, marked)', r.ok && r.items.length === 2 && r.items[0].private === true && r.items[0].acts.length === 0 && r.items[1].acts[0].t === 'event');
    calls.length = 0;
    const r2 = await BR.understand(BR.itemsOf({ items: [{ text: 'κιλά', sentence: 'πήρα 2 κιλά' }] }), BR.ctxOf({ today: TODAY }), model);
    ok('if everything is private the model is not called at all', calls.length === 0 && r2.ok && r2.items[0].acts.length === 0);
  }

  section('C · the server');
  const res = () => { const o = { statusCode: 0, headers: {}, body: '' }; o.setHeader = (k, v) => { o.headers[k] = v; }; o.end = (b) => { o.body = b; }; return o; };
  const supaAs = (uid) => ({ uidFromRequest: async () => uid });
  const auth = require(path.join(ALS, 'api/_auth.js'));
  let modelCalls = 0;
  const model = { json: async (role, p) => { modelCalls++; return { ok: true, model: 'fake', obj: { items: [{ acts: [{ t: 'weight', kg: 61 }, { t: 'event', title: 'Γιατρός', date: TMR, time: '18:00' }] }] } }; } };
  const body = { today: TODAY, now: '10:00', supps: [{ id: 'mv', name: 'Πολυβιταμίνη' }], items: [{ text: 'αυριο γιατρος στις 6', sentence: 'αυριο γιατρος στις 6' }] };
  const prevKey = process.env.GROQ_API_KEY; process.env.GROQ_API_KEY = 'test-key';
  {
    const o = res(); await BR.handle({ headers: {}, body }, o, { supa: supaAs(null), model, auth });
    ok('not signed in → 401, and the model is not called', o.statusCode === 401 && modelCalls === 0);
  }
  {
    const o = res(); await BR.handle({ headers: {}, body }, o, { supa: supaAs('u-1'), model, auth });
    const j = JSON.parse(o.body);
    ok('signed in → one model call, the weight dropped, the appointment kept', o.statusCode === 200 && j.ok && modelCalls === 1 && j.items[0].acts.length === 1 && j.items[0].acts[0].t === 'event', o.body);
    ok('the answer never echoes her sentence back', !/γιατρος στις/.test(o.body));
    ok('no-store', o.headers['Cache-Control'] === 'no-store');
  }
  const bad = async (b) => { const o = res(); await BR.handle({ headers: {}, body: b }, o, { supa: supaAs('u-2'), model, auth }); return o.statusCode; };
  ok('bad requests → 400: no items, 9 items, a 301-char text, a date far from ours', (await bad({ ...body, items: [] })) === 400 && (await bad({ ...body, items: Array.from({ length: 9 }, () => ({ text: 'x' })) })) === 400 && (await bad({ ...body, items: [{ text: 'x'.repeat(301) }] })) === 400 && (await bad({ ...body, today: '2020-01-01' })) === 400);
  {
    let n = 0; for (let i = 0; i < 25; i++) { const o = res(); await BR.handle({ headers: {}, body }, o, { supa: supaAs('u-rate'), model, auth }); if (o.statusCode === 429) n++; }
    ok('one account: at most 20 a minute', n === 5, n);
  }
  {
    const failing = { json: async () => ({ ok: false, kind: 'rate', status: 429 }) };
    const o = res(); await BR.handle({ headers: {}, body }, o, { supa: supaAs('u-3'), model: failing, auth });
    ok('a model failure says so (the page then asks her) — never a fake empty success', JSON.parse(o.body).error === 'rate' && !JSON.parse(o.body).ok);
    const weird = { json: async () => ({ ok: true, obj: { nope: 1 } }) };
    const o2 = res(); await BR.handle({ headers: {}, body }, o2, { supa: supaAs('u-4'), model: weird, auth });
    ok('an answer of the wrong shape is a failure, not «nothing to do»', JSON.parse(o2.body).error === 'shape');
    const thrower = { json: async () => { throw new Error('boom'); } };
    const o3 = res(); await BR.handle({ headers: {}, body }, o3, { supa: supaAs('u-5'), model: thrower, auth });
    ok('a thrown error is caught and reported', JSON.parse(o3.body).error === 'exception');
  }
  delete process.env.GROQ_API_KEY;
  { const o = res(); await BR.handle({ headers: {}, body }, o, { supa: supaAs('u-6'), model, auth }); ok('no Groq key → says no-key', JSON.parse(o.body).error === 'no-key'); }
  if (prevKey !== undefined) process.env.GROQ_API_KEY = prevKey;
  {
    const sys = BR.system(BR.ctxOf({ today: TODAY, now: '10:00', supps: [{ id: 'mv', name: 'Πολυβιταμίνη' }] }));
    ok('the prompt carries a 15-day calendar starting today, Mon=0, and her supplement ids', sys.includes(TODAY + ' ') && sys.includes('(αύριο)') && sys.includes('0=Δευτέρα') && sys.includes('mv: Πολυβιταμίνη'));
    ok('the prompt never asks for weight or cycle and forbids them', /NEVER produce anything about her weight or her menstrual cycle/.test(sys) && !/"t":"weight"|"t":"cycle"/.test(sys));
    ok('the prompt holds no name, no account, no email', !/Chrissie|Χρυσούλα|Alex|@/.test(sys));
    ok('supplement names are cut to 40 chars and ids must be simple', BR.ctxOf({ today: TODAY, supps: [{ id: 'a b', name: 'x' }, { id: 'ok', name: 'y'.repeat(90) }] }).supps.map((s) => s.name.length).join() === '40');
  }

  section('D · wiring');
  const nc = rd('api/nova-chat.js');
  const g = nc.indexOf("auth.guard(req, res, { name: 'nova'"), b = nc.indexOf('meraBrain.handle('), k = nc.indexOf("var key = (process.env.GROQ_API_KEY");
  ok('the branch sits AFTER nova-chat\'s guard and BEFORE its plain-text key message', g > 0 && b > g && b < k);
  const vj = JSON.parse(rd('vercel.json'));
  ok('still 12 functions, and no new routed file', Object.keys(vj.functions).length === 12 && !vj.functions['api/_meraBrain.js']);
  ok('the shared file requires nothing (σταθ. 25)', !/require\(/.test(rd('mera-brain.js')));
  ok('_meraBrain reads/writes no row', !/readRow|writeRow|\.upsert\(|\.from\(/.test(rd('api/_meraBrain.js')));
  const page = rd('mera.html');
  ok('the page loads mera-brain.js before its own script, and SW CORE has it', page.indexOf('src="mera-brain.js"') > 0 && page.indexOf('src="mera-brain.js"') < page.indexOf('const S = STRINGS') && /'mera-brain\.js'/.test(rd('sw.js')));
  ok('the page sends its token, never the anon key, and only to its own origin', /Authorization:'Bearer '\+tok/.test(page) && /fetch\('\/api\/nova-chat\?mera=understand'/.test(page) && !/anon/i.test(page.slice(page.indexOf('async function askBrain'), page.indexOf('/* ════════════ toast'))));
  const corpus = JSON.parse(rd('tests/mera-brain.corpus.json'));
  ok('the corpus: 150 different sentences, each with an expected outcome', corpus.length === 150 && new Set(corpus.map((c) => c.s)).size === 150 && corpus.every((c) => /^(todo|event|note|done|move|shift|water|supp|food|sleep|steps|run|mood|person|race|calm|light|quote|none|private)$/.test(c.want)));
  ok('every «private» sentence in the corpus is caught by isPrivate', corpus.filter((c) => c.want === 'private').every((c) => MB.isPrivate(c.s)));

  console.log('\n' + pass + ' passed, ' + fail + ' failed');
  process.exit(fail ? 1 : 0);
})();
