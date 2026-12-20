/* The vm env that drives the REAL mera.html script + the REAL sync.js against a FAKE cloud
   (σταθ. 8, 57: a real initCloudSync in a harness writes to live Supabase). Shared by
   tests/mera-page.test.js and tools/mera-brain-eval.js — one env, never two copies. */
'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const ALS = path.resolve(__dirname, '..');
const rd = (f) => fs.readFileSync(path.join(ALS, f), 'utf8');

const PAGE = rd('mera.html');
const SYNC = rd('sync.js');
const scripts = [...PAGE.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter((m) => !/\bsrc=/.test(m[1] || ''));
const MAIN = scripts.map((m) => m[2]).sort((a, b) => b.length - a.length)[0];

const UID = 'chrissie-uuid';
const TODAY = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })();

function el() {
  const t = { classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } }, dataset: {}, style: {}, value: '', innerHTML: '', textContent: '', children: [], files: null, content: '' };
  return new Proxy(t, {
    get(o, p) {
      if (p in o) return o[p];
      if (typeof p === 'symbol') return undefined;
      if (p === 'querySelectorAll' || p === 'getElementsByTagName') return () => [];
      if (p === 'closest' || p === 'querySelector' || p === 'appendChild' || p === 'cloneNode') return () => el();
      if (p === 'getBoundingClientRect') return () => ({ top: 0, left: 0, width: 0, height: 0, right: 0, bottom: 0 });
      return () => {};
    },
    set(o, p, v) { o[p] = v; return true; },
  });
}

function makeEnv(rows, query) {
  const store = {};
  const localStorage = {
    get length() { return Object.keys(store).length; },
    key(i) { return Object.keys(store)[i]; },
    getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem(k, v) { store[k] = String(v); },
    removeItem(k) { delete store[k]; },
  };
  const cloud = { rows: JSON.parse(JSON.stringify(rows || {})), upserts: [], reads: [] };
  function builder() {
    const f = {};
    const b = {
      select() { return b; },
      eq(c, v) { f[c] = v; return b; },
      limit() { return Promise.resolve({ data: [], error: null }); },
      maybeSingle() {
        cloud.reads.push(f.key);
        const r = cloud.rows[f.key];
        return Promise.resolve({ data: r ? { data: r, updated_at: '2026-12-19T08:00:00.000Z' } : null, error: null });
      },
      upsert(row) { cloud.upserts.push(JSON.parse(JSON.stringify(row))); cloud.rows[row.key] = JSON.parse(JSON.stringify(row.data)); return Promise.resolve({ error: null }); },
    };
    return b;
  }
  const supa = {
    from() { return builder(); },
    auth: { getSession() { return Promise.resolve({ data: { session: { user: { id: UID }, access_token: 'jwt' } } }); }, onAuthStateChange() {} },
    channel() { const c = { on() { return c; }, subscribe() { return c; } }; return c; },
  };
  const errors = [];
  const doc = el();
  Object.assign(doc, { documentElement: el(), body: el(), activeElement: null, hidden: false, addEventListener() {}, createElement: () => el(), querySelector: () => el(), getElementById: () => el(), fonts: { ready: Promise.resolve() } });
  const g = {
    localStorage, document: doc, navigator: { userAgent: 'node', platform: 'node', maxTouchPoints: 0, onLine: true },
    location: { search: query || '', hash: '', href: 'https://x/mera.html' + (query || ''), pathname: '/mera.html' },
    history: { replaceState() {} }, matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    addEventListener() {}, removeEventListener() {}, scrollTo() {}, requestAnimationFrame: (f) => setTimeout(f, 0), cancelAnimationFrame() {},
    getComputedStyle: () => ({ getPropertyValue: () => '' }),
    setTimeout, clearTimeout, setInterval: () => 0, clearInterval,
    console: { log() {}, warn() {}, error: (...a) => errors.push(a.join(' ')) },
    confirm: () => true, alert() {}, URL, URLSearchParams, Blob: function () {}, Intl, crypto: { randomUUID: () => Math.random().toString(36).slice(2) },
    JSON, Date, Object, Array, String, Number, Math, Promise, RegExp, isNaN, Set, Map, Symbol, Error, parseInt, parseFloat,
  };
  g.supabase = { createClient: () => supa };
  g.__alsAuthClient = supa;
  const ctx = vm.createContext(g);
  ctx.window = ctx; ctx.self = ctx;
  vm.runInContext(SYNC, ctx, { filename: 'sync.js' });
  return { ctx, store, cloud, errors, run() { vm.runInContext(MAIN, ctx, { filename: 'mera.html' }); }, ev: (s) => vm.runInContext(s, ctx) };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wrap = (s, ts) => ({ _ts: ts, v: 3, s: JSON.stringify(s) });
const realState = (extra) => Object.assign({ v: 3, name: 'Χρυσούλα', theme: 'pearl', waterGoal: 9, wake: 390, bed: 1350, coffeeAt: 400, setupDone: true, people: [{ id: 'p1', name: 'Νίκος', rel: '', bday: '12-05' }], races: [], history: {}, events: [], journal: {}, notes: { shop: [{ id: 'n1', t: 'Φακές', d: false }], home: [], ideas: [] } }, extra || {});

module.exports = { ALS, rd, PAGE, SYNC, MAIN, UID, TODAY, el, makeEnv, sleep, wrap, realState };
