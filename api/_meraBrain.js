/* _meraBrain.js — «Η μέρα μου» understands what the rules could not (Φάση 6).
   Not a routed function: nova-chat.js hands `?mera=understand` here (12/12 functions stay 12).

   The page sends ONLY the fragments its own rules did not understand, plus the whole sentence as
   context. The model PROPOSES actions; ../mera-brain.js keeps only what its schema allows; the
   page applies them with its normal Undo. Nothing here reads or writes any stored row.

   Refused at this end too (the page refuses first): a sentence about the cycle or the weight is
   never put in a prompt, and no action that could carry either exists in the schema. */
'use strict';
var MB = require('../mera-brain.js');

var WD = ['Δευτέρα', 'Τρίτη', 'Τετάρτη', 'Πέμπτη', 'Παρασκευή', 'Σάββατο', 'Κυριακή'];
function pad(n) { return (n < 10 ? '0' : '') + n; }
function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function fromKey(k) { var p = k.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
function wdOf(d) { return (d.getDay() + 6) % 7; }   /* Mon = 0, as everywhere in MÉTRON */

function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch (e) { return {}; }
}
function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

/* the page's clock, checked against ours: within two days either side (time zones), never more */
function ctxOf(body, nowMs) {
  var today = typeof body.today === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.today) ? body.today : null;
  if (!today) return null;
  var d = fromKey(today); if (keyOf(d) !== today) return null;
  if (Math.abs(d.getTime() - (nowMs || Date.now())) > 2.5 * 864e5) return null;
  var now = MB.hhmm(body.now || '') == null ? null : body.now.trim();
  var supps = (Array.isArray(body.supps) ? body.supps : []).slice(0, 20).map(function (s) {
    return s && typeof s.id === 'string' && /^[\w-]{1,40}$/.test(s.id) && typeof s.name === 'string'
      ? { id: s.id, name: s.name.replace(/[\u0000-\u001f]/g, ' ').slice(0, 40) } : null;
  }).filter(Boolean);
  return { today: today, now: now, supps: supps, suppIds: supps.map(function (s) { return s.id; }) };
}
function itemsOf(body) {
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > MB.MAX_ITEMS) return null;
  var out = [];
  for (var i = 0; i < body.items.length; i++) {
    var it = body.items[i] || {}, text = typeof it.text === 'string' ? it.text.trim() : '';
    var sentence = typeof it.sentence === 'string' ? it.sentence.trim() : text;
    if (!text || text.length > MB.MAX_TEXT || sentence.length > MB.MAX_TEXT) return null;
    out.push({ text: text, sentence: sentence, skip: MB.isPrivate(text) || MB.isPrivate(sentence) });
  }
  return out;
}

function calendar(today) {
  var d0 = fromKey(today), rows = [];
  for (var i = 0; i < 15; i++) { var d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + i); rows.push(keyOf(d) + ' ' + WD[wdOf(d)] + (i === 0 ? ' (σήμερα)' : i === 1 ? ' (αύριο)' : '')); }
  return rows.join('\n');
}

function system(ctx) {
  var d0 = fromKey(ctx.today);
  return [
    'You are the understanding part of «Η μέρα μου», a calm Greek day planner used by a 48-year-old woman (a runner, works days, has a family).',
    'She types or dictates short sentences, in Greek (often without accents, sometimes with typos) or English. Her own rules already understood part of the sentence; you get ONLY the parts they missed.',
    '',
    'INPUT: {"items":[{"text": the part YOU must understand, "sentence": the whole thing she said, for context only}]}',
    'OUTPUT: JSON only: {"items":[{"acts":[...]}]} with exactly one entry per input item, in the same order.',
    'Return actions ONLY for "text". If you are not sure what she means, return "acts": [] for that item — she will simply be asked where to put it. A wrong action is worse than none.',
    'Never invent a time, date or number she did not say (except the conventions below). Titles are short, in Greek as she said them, first letter capital, WITHOUT the day/time words.',
    '',
    'TODAY is ' + WD[wdOf(d0)] + ' ' + ctx.today + (ctx.now ? ', time now ' + ctx.now : '') + '. The next days:',
    calendar(ctx.today),
    '',
    'CONVENTIONS',
    '- Times are 24h "HH:MM". A bare hour 1–7 with no πμ/π.μ./πρωί means afternoon/evening (4 → "16:00"); 8–12 with no marker is as said; «μμ»/«το απόγευμα»/«το βράδυ» add 12 to 1–11. «μεσημέρι» alone = "13:00". «πρωί»/«απόγευμα» without an hour, or «μετά τη δουλειά» → time null.',
    '- Weekdays: 0=Δευτέρα 1=Τρίτη 2=Τετάρτη 3=Πέμπτη 4=Παρασκευή 5=Σάββατο 6=Κυριακή. A weekday name means the NEXT one from the table (today if it is today). Dates are "YYYY-MM-DD", month-days "MM-DD".',
    '- Water: n glasses. A 0.5 L bottle = 2, 1 L = 4.',
    '',
    'ACTIONS (only these; anything else is dropped)',
    '{"t":"todo","title":"…","time":"HH:MM"|null}  something to do TODAY (or with no day). «θύμισέ μου να πάρω τη θεία» → todo.',
    '{"t":"event","title":"…","date":"YYYY-MM-DD"|null,"time":"HH:MM"|null}  an appointment or anything on ANOTHER day.',
    '{"t":"event","title":"…","every":"week","days":[0..6],"time":…} / {"every":"month","dom":1..31,…} / {"every":"year","md":"MM-DD",…}  repeating things («κάθε Τρίτη», «κάθε μήνα στις 5», «κάθε χρόνο στις 3 Μαΐου»).',
    '{"t":"note","list":"shop"|"home"|"ideas","items":["…"]}  shop = things to buy (one item each: «γάλα, ψωμί και αυγά» → ["Γάλα","Ψωμί","Αυγά"]); home = house chores with no time; ideas = anything to remember later.',
    '{"t":"done","what":"…"}  she finished one of her tasks («τελείωσα με τη λαϊκή» → what "λαϊκή"). Use her words for the task.',
    '{"t":"move","what":"…","time":"HH:MM"}  move one of today\'s tasks («το μαγείρεμα πάνε το στις 8» → what "μαγείρεμα", "20:00").',
    '{"t":"shift","mins":20}  she is running late by that many minutes (negative = earlier).',
    '{"t":"water","n":2}',
    '{"t":"supp","ids":["id",…]|"all"}  she took supplements. Her list (id: name): ' + (ctx.supps.length ? ctx.supps.map(function (s) { return s.id + ': ' + s.name; }).join(' · ') : '(none)') + '. «πήρα τα χάπια μου» → "all".',
    '{"t":"food","meal":"b"|"l"|"d","text":"…"}  what she ate (b breakfast, l lunch, d dinner).',
    '{"t":"sleep","hours":7.5}  {"t":"steps","n":8000}  {"t":"run","km":8,"minutes":45|null}',
    '{"t":"mood","k":"storm"|"rain"|"cloud"|"part"|"sun"}  how she feels (storm worst, sun best).',
    '{"t":"person","name":"…","bday":"MM-DD"|null}  someone\'s birthday or name day she wants remembered.',
    '{"t":"race","name":"…","date":"YYYY-MM-DD","km":10}  a race she entered.',
    '{"t":"calm"} stressed/angry/upset · {"t":"light"} exhausted, wants an easier day · {"t":"quote"} wants an encouraging quote.',
    'NEVER produce anything about her weight or her menstrual cycle.',
    '',
    'EXAMPLES',
    'text «αυριο εχω γιατρο στις 6» → {"acts":[{"t":"event","title":"Γιατρός","date":"' + keyOf(new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + 1)) + '","time":"18:00"}]}',
    'text «να θυμηθω να παρω τηλεφωνο τη μαρια» → {"acts":[{"t":"todo","title":"Τηλέφωνο στη Μαρία","time":null}]}',
    'text «θελω να παρω γαλα ψωμι και φρουτα» → {"acts":[{"t":"note","list":"shop","items":["Γάλα","Ψωμί","Φρούτα"]}]}',
    'text «κομμωτρια καθε δευτερη πεμπτη στις 11 το πρωι» → {"acts":[{"t":"event","title":"Κομμώτρια","every":"week","days":[0,3],"time":"11:00"}]}',
    'text «φαγαμε κοτοπουλο με πατατες το μεσημερι» → {"acts":[{"t":"food","meal":"l","text":"Κοτόπουλο με πατάτες"}]}',
    'text «μου την εδωσε ασχημα η προισταμενη» → {"acts":[{"t":"calm"}]}',
    'text «τελειωσα με το σιδερωμα» → {"acts":[{"t":"done","what":"σιδέρωμα"}]}',
    'text «ξερεις τι» → {"acts":[]}'
  ].join('\n');
}

async function understand(items, ctx, model) {
  var send2 = items.filter(function (it) { return !it.skip; });
  if (!send2.length) return { ok: true, items: items.map(function () { return { acts: [], private: true }; }) };
  var r = await model.json('text', {
    messages: [{ role: 'system', content: system(ctx) }, { role: 'user', content: JSON.stringify({ items: send2.map(function (it) { return { text: it.text, sentence: it.sentence }; }) }) }],
    max_tokens: 2400, temperature: 0, reasoning: 'low', response_format: { type: 'json_object' }
  });
  if (!r.ok) return { ok: false, error: r.kind || 'model', status: r.status };
  var got = (r.obj && Array.isArray(r.obj.items)) ? r.obj.items : null;
  if (!got) return { ok: false, error: 'shape' };
  var j = 0;
  return {
    ok: true, model: r.model,
    items: items.map(function (it) {
      if (it.skip) return { acts: [], private: true };
      var g = got[j++] || {};
      return { acts: MB.clean(g.acts, ctx) };
    })
  };
}

/* deps = {supa, model, auth}. nova-chat.js has already run auth.guard (same origin + its rate limit). */
async function handle(req, res, deps) {
  var who = await deps.supa.uidFromRequest(req);
  if (!who) return send(res, 401, { error: 'auth' });
  if (deps.auth && !deps.auth.rateLimit('mera-u:' + who, 20, 60000)) return send(res, 429, { error: 'rate' });
  if (!(process.env.GROQ_API_KEY || '').trim()) return send(res, 200, { error: 'no-key' });
  var body = readBody(req), ctx = ctxOf(body), items = itemsOf(body);
  if (!ctx || !items) return send(res, 400, { error: 'bad-request' });
  var out;
  try { out = await understand(items, ctx, deps.model); } catch (e) { out = { ok: false, error: 'exception' }; }
  if (!out.ok) { console.warn('[mera-brain] ' + out.error + (out.status ? ' ' + out.status : '')); return send(res, 200, { error: out.error }); }
  return send(res, 200, { ok: true, items: out.items });
}

module.exports = { handle: handle, understand: understand, system: system, ctxOf: ctxOf, itemsOf: itemsOf, calendar: calendar };
