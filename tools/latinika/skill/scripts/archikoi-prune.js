#!/usr/bin/env node
/* archikoi-prune.js NN — όταν ένα κείμενο XXXII–L γίνεται πακέτο (lectioNN.json),
   οι αρχικοί χρόνοι του παύουν να ζουν στο tools/latinika/archikoi-data.json:
   ένα ρήμα = μία μορφή (archikoi-sheet.js, «υπάρχει ήδη στα XVI–…»).
   Βγάζει: texts[NN] + κάθε λήμμα του LEX που υπάρχει πια σε lectioNN.json (p:'v')
   ή στο archikoi.xvi-xx.json. Λήμμα που το χρειάζεται ακόμη άλλο κείμενο του json
   ΜΕΝΕΙ ζωντανό από το πακέτο (merge: LEX0 + D.LEX). Το αρχείο είναι
   JSON.stringify(…, null, 1) — το ξαναγράφει ίδιο, μόνο χωρίς τα σβησμένα.
   Μετά: node tools/latinika/archikoi-sheet.js --write && node tools/latinika/archikoi.js
   (XXXII, 30/11/26: 12 ρήματα με το χέρι → script). */
'use strict';
const fs = require('fs'), path = require('path');
const NN = +process.argv[2];
if (!NN) { console.error('χρήση: archikoi-prune.js NN'); process.exit(2); }
const ROOT = path.resolve(process.cwd());
const F = path.join(ROOT, 'tools/latinika/archikoi-data.json');
const raw = fs.readFileSync(F, 'utf8'), D = JSON.parse(raw);
if (JSON.stringify(D, null, 1) !== raw.trim()) { console.error('✗ το archikoi-data.json δεν είναι πια JSON.stringify(…,null,1) — σταμάτα, μην το ξαναγράψεις'); process.exit(1); }
if (!fs.existsSync(path.join(ROOT, 'tools/latinika/lectio' + NN + '.json'))) { console.error('✗ δεν υπάρχει lectio' + NN + '.json — πρώτα το πακέτο'); process.exit(1); }
const have = new Set();
fs.readdirSync(path.join(ROOT, 'tools/latinika')).filter(f => /^lectio\d+\.json$/.test(f)).forEach(f => {
  const j = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/latinika', f), 'utf8'));
  Object.entries(j.M || {}).forEach(([k, L]) => { if (L.p === 'v') have.add(k); });
});
const X = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/latinika/archikoi.xvi-xx.json'), 'utf8'));
Object.keys(X.M || {}).forEach(k => have.add(k));
const gone = [];
if (D.texts[NN]) { delete D.texts[NN]; gone.push('texts.' + NN); }
Object.keys(D.LEX).forEach(k => { if (have.has(k)) { delete D.LEX[k]; gone.push(k); } });
if (!gone.length) { console.log('τίποτα να σβηστεί για το ' + NN); process.exit(0); }
fs.writeFileSync(F, JSON.stringify(D, null, 1) + (raw.endsWith('\n') ? '\n' : ''));
console.log('✓ archikoi-data: σβήστηκαν ' + gone.length + ' → ' + gone.join(' · '));
