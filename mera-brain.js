/* mera-brain.js — the ONE set of rules for what «Η μέρα μου» accepts from the model (Φάση 6).
   Loaded by the page (<script src>) AND by the server (require), so the two ends cannot drift
   (σταθ. 15 / 25: this file requires nothing).

   The model never touches her data. It only PROPOSES actions in the small schema below; this file
   throws away anything outside it, and the page then applies what is left through its own apply(),
   with the same Undo as everything else.

   Two things never leave the phone and are refused at BOTH ends: the cycle and the weight
   (the page promises it on screen). A sentence that mentions them is not sent at all, and the
   schema has no action that could carry them back. */
(function (root) {
  'use strict';
  var MAX_TEXT = 300, MAX_ITEMS = 8, MAX_ACTS = 8, MAX_STR = 80;

  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/ς/g, 'σ');
  }
  /* cycle + weight words. Deliberately wide: a false «private» only means the sentence is not sent
     and she is asked where to put it, exactly as before Φάση 6. */
  var PRIVATE_RE = /περιοδ|εμμην|αδιαθετ|ωορρηξ|κυκλ|pms|period|cycle|ζυγι|ζυγο|ζυγισ|ζυγαρι|βαροσ|βαρουσ|weigh|\bkg\b|(?:\d+(?:[.,]\d+)?|μισο|ενα|δυο|τρια|τεσσερα|πεντε|εξι|κανα|μερικα|πολλα)\s*κιλ|κιλα μου|(?:πηρα|εχασα|εβαλα|εριξα|χασω|παρω)\s+(?:\S+\s+){0,2}κιλ/;
  function isPrivate(text) { return PRIVATE_RE.test(norm(text)); }

  function str(x, max) {
    if (typeof x !== 'string') return null;
    var s = x.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return null;
    if (s.length > (max || MAX_STR)) s = s.slice(0, max || MAX_STR).trim();
    return s;
  }
  function hhmm(x) {
    if (typeof x !== 'string') return null;
    var m = x.trim().match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
    return m ? (+m[1]) * 60 + (+m[2]) : null;
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dateOk(x) {
    if (typeof x !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return null;
    var p = x.split('-').map(Number), d = new Date(p[0], p[1] - 1, p[2]);
    return d.getFullYear() === p[0] && d.getMonth() === p[1] - 1 && d.getDate() === p[2] ? x : null;
  }
  function addDaysKey(k, n) { var p = k.split('-').map(Number); return keyOf(new Date(p[0], p[1] - 1, p[2] + n)); }
  function mdOk(x) {
    if (typeof x !== 'string' || !/^\d{2}-\d{2}$/.test(x)) return null;
    var mo = +x.slice(0, 2), da = +x.slice(3), lim = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
    return mo >= 1 && mo <= 12 && da >= 1 && da <= lim ? x : null;
  }
  function int(x, lo, hi) {
    var n = typeof x === 'string' ? parseFloat(x.replace(',', '.')) : x;
    if (typeof n !== 'number' || !isFinite(n)) return null;
    n = Math.round(n);
    return n >= lo && n <= hi ? n : null;
  }
  function num(x, lo, hi) {
    var n = typeof x === 'string' ? parseFloat(x.replace(',', '.')) : x;
    if (typeof n !== 'number' || !isFinite(n)) return null;
    n = Math.round(n * 100) / 100;
    return n >= lo && n <= hi ? n : null;
  }
  function clean1(a, ctx) {
    if (!a || typeof a !== 'object') return null;
    var t = a.t, today = ctx.today, last = addDaysKey(today, 400), title, w;
    switch (t) {
      case 'water': { var n = int(a.n, 1, 12); return n ? { t: t, n: n } : null; }
      case 'supp': {
        var known = ctx.suppIds || [];
        if (a.ids === 'all') return known.length ? { t: t, ids: 'all' } : null;
        if (!Array.isArray(a.ids)) return null;
        var ids = a.ids.filter(function (x, i, A) { return typeof x === 'string' && known.indexOf(x) >= 0 && A.indexOf(x) === i; });
        return ids.length ? { t: t, ids: ids } : null;
      }
      case 'todo': {
        title = str(a.title); if (!title || isPrivate(title)) return null;
        return { t: t, title: title, time: a.time == null ? null : hhmm(a.time) };
      }
      case 'event': {
        title = str(a.title); if (!title || isPrivate(title)) return null;
        var tm = a.time == null ? null : hhmm(a.time);
        if (a.time != null && tm == null) return null;          /* a time it could not write is a wrong time */
        var ev = { t: t, title: title, time: tm };
        if (a.every === 'week') {
          if (!Array.isArray(a.days)) return null;
          var days = a.days.map(function (d) { return int(d, 0, 6); }).filter(function (d, i, A) { return d != null && A.indexOf(d) === i; }).sort();
          if (!days.length) return null; ev.every = 'week'; ev.days = days; return ev;
        }
        if (a.every === 'month') { var dom = int(a.dom, 1, 31); if (!dom) return null; ev.every = 'month'; ev.dom = dom; return ev; }
        if (a.every === 'year') { var md = mdOk(a.md); if (!md) return null; ev.every = 'year'; ev.md = md; return ev; }
        if (a.every != null) return null;
        var dt = a.date == null ? today : dateOk(a.date);
        if (!dt || dt < today || dt > last) return null;          /* never in the past, never years away */
        ev.date = dt; return ev;
      }
      case 'note': {
        if (['shop', 'home', 'ideas'].indexOf(a.list) < 0) return null;
        var items = (Array.isArray(a.items) ? a.items : [a.text]).map(function (x) { return str(x, 60); })
          .filter(function (x, i, A) { return x && !isPrivate(x) && A.indexOf(x) === i; }).slice(0, 12);
        return items.length ? { t: t, list: a.list, items: items } : null;
      }
      case 'done': { w = str(a.what, 60); return w ? { t: t, what: w } : null; }
      case 'move': { w = str(a.what, 60); var mt = hhmm(a.time); return w && mt != null ? { t: t, what: w, time: mt } : null; }
      case 'sleep': { var h = num(a.hours, 1, 14); return h ? { t: t, hours: Math.round(h * 2) / 2 } : null; }
      case 'steps': { var s = int(a.n, 100, 60000); return s ? { t: t, n: s } : null; }
      case 'run': {
        var km = num(a.km, 0.5, 60); if (!km) return null;
        var mins = a.minutes == null ? null : num(a.minutes, 3, 600);
        if (a.minutes != null && mins == null) return null;
        if (mins != null && (mins * 60) / km < 150) return null;  /* faster than 2:30/km is a misreading, not a run */
        return { t: t, km: km, minutes: mins };
      }
      case 'food': {
        if (['b', 'l', 'd'].indexOf(a.meal) < 0) return null;
        var f = str(a.text, 60); return f && !isPrivate(f) ? { t: t, meal: a.meal, text: f } : null;
      }
      case 'mood': return ['storm', 'rain', 'cloud', 'part', 'sun'].indexOf(a.k) >= 0 ? { t: t, k: a.k } : null;
      case 'person': {
        var nm = str(a.name, 40); if (!nm || /\d/.test(nm)) return null;
        var bd = a.bday == null ? null : mdOk(a.bday);
        if (a.bday != null && !bd) return null;
        return { t: t, name: nm, bday: bd };
      }
      case 'race': {
        var rn = str(a.name, 60), rd = dateOk(a.date), rk = num(a.km, 1, 250);
        return rn && rd && rd >= today && rd <= last && rk ? { t: t, name: rn, date: rd, km: rk } : null;
      }
      case 'calm': case 'light': case 'quote': return { t: t };
      case 'shift': { var mi = int(a.mins, -240, 240); return mi ? { t: t, mins: mi } : null; }
      default: return null;                                      /* weight, cycle, anything new: never */
    }
  }
  /* rawActs → only what the schema allows, in order, at most MAX_ACTS. ctx = {today:'YYYY-MM-DD', suppIds:[…]} */
  function clean(rawActs, ctx) {
    if (!Array.isArray(rawActs) || !ctx || !dateOk(ctx.today)) return [];
    var out = [];
    for (var i = 0; i < rawActs.length && out.length < MAX_ACTS; i++) { var c = clean1(rawActs[i], ctx); if (c) out.push(c); }
    return out;
  }
  var api = { clean: clean, isPrivate: isPrivate, norm: norm, MAX_TEXT: MAX_TEXT, MAX_ITEMS: MAX_ITEMS, MAX_ACTS: MAX_ACTS, hhmm: hhmm };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MeraBrain = api;
})(typeof self !== 'undefined' ? self : this);
