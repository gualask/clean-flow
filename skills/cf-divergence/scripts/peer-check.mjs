#!/usr/bin/env node
// Usage: node <skill root>/scripts/peer-check.mjs <index.scip>
//   <index.scip>: a SCIP index of the code (rust-analyzer scip, scip-typescript, scip-go, scip-python, scip-java, ...).
// Lists where peers of the code use the code they share differently: places to compare first, not divergences.
//   Two peers: the only two folders inside one folder (two clients, two capabilities). For a type both use, the
//     methods only one of them calls, with where it calls them.
//   Peers by role: the files whose folder has the same name in at least three places (commands/, handlers/, ...). A symbol at
//     least three quarters of them use, and the files that do not.
// Index files (mod.rs, lib.rs, main.rs, index.*, __init__.py, model and type files) and tests are not peers.
import { readFileSync } from 'node:fs';

const [indexPath] = process.argv.slice(2);
if (!indexPath) { console.error('usage: peer-check.mjs <index.scip>'); process.exit(2); }
const SHARE = 0.75, MIN_ROLE = 4, MIN_DIRS = 3, SHOWN = 12;

// ---- SCIP (protobuf) decoding
function* fields(buf, start = 0, end = buf.length) {
  let p = start;
  const varint = () => { let r = 0n, s = 0n, b; do { b = buf[p++]; r |= BigInt(b & 0x7f) << s; s += 7n; } while (b & 0x80); return r; };
  while (p < end) {
    const key = Number(varint()), num = key >>> 3, wire = key & 7;
    if (wire === 0) yield [num, wire, Number(varint())];
    else if (wire === 2) { const len = Number(varint()); yield [num, wire, buf.subarray(p, p + len)]; p += len; }
    else if (wire === 1) { yield [num, wire, null]; p += 8; }
    else if (wire === 5) { yield [num, wire, null]; p += 4; }
    else throw new Error(`unsupported protobuf wire type ${wire}`);
  }
}
const text = b => Buffer.from(b).toString('utf8');
function ints(wire, v) {
  if (wire === 0) return [v];
  const out = []; let p = 0;
  while (p < v.length) { let r = 0, s = 0, b; do { b = v[p++]; r += (b & 0x7f) * 2 ** s; s += 7; } while (b & 0x80); out.push(r); }
  return out;
}
function typedLine(b) { for (const [n, , v] of fields(b)) if (n === 1) return v; return 0; }
const docs = [];
for (const [n, , v] of fields(readFileSync(indexPath))) {
  if (n !== 2) continue;
  const doc = { path: '', occ: [] };
  for (const [m, , w] of fields(v)) {
    if (m === 1) doc.path = text(w);
    else if (m === 2) {
      let symbol = '', roles = 0, line = -1;
      for (const [k, wk, x] of fields(w)) {
        if (k === 1 && line < 0) line = ints(wk, x)[0]; else if (k === 2) symbol = text(x);
        else if (k === 3) roles = x; else if ((k === 8 || k === 9) && line < 0) line = typedLine(x);
      }
      doc.occ.push({ symbol, def: (roles & 1) === 1, line });
    }
  }
  docs.push(doc);
}

// ---- symbols
function descriptors(symbol) {
  const parts = []; let i = 0, spaces = 0;
  while (spaces < 4 && i < symbol.length) { if (symbol[i] === ' ') { if (symbol[i + 1] === ' ') i++; else spaces++; } i++; }
  const s = symbol.slice(i); i = 0;
  const name = () => {
    if (s[i] === '`') { let out = ''; i++; while (i < s.length) { if (s[i] === '`') { if (s[i + 1] === '`') { out += '`'; i += 2; continue; } i++; break; } out += s[i++]; } return out; }
    const m = /^[A-Za-z0-9_+\-$]*/.exec(s.slice(i))[0]; i += m.length; return m;
  };
  while (i < s.length) {
    if (s[i] === '[') { i++; const n = name(); i++; parts.push({ n, k: 'tparam' }); continue; }
    if (s[i] === '(') { i++; const n = name(); i++; parts.push({ n, k: 'param' }); continue; }
    const n = name(), c = s[i++];
    if (c === '(') { while (i < s.length && s[i] !== ')') i++; i += 2; parts.push({ n, k: 'method' }); }
    else parts.push({ n, k: { '/': 'ns', '#': 'type', '.': 'term', ':': 'meta', '!': 'macro' }[c] ?? 'term' });
  }
  return parts;
}
function method(symbol) {
  const d = descriptors(symbol); const j = d.findIndex(x => x.k !== 'ns'); const x = d[j];
  if (!x || x.k !== 'type') return null;
  if (x.n === 'impl' && d[j + 1]?.k === 'tparam') return d[j + 2]?.k === 'method' ? [d[j + 1].n, d[j + 2].n] : null;
  return d[j + 1]?.k === 'method' ? [x.n, d[j + 1].n] : null;
}
const label = symbol => { const m = method(symbol); if (m) return `${m[0]}::${m[1]}()`; return descriptors(symbol).filter(x => x.k !== 'ns' && x.k !== 'param' && x.k !== 'tparam').map(x => x.n).join('::') || symbol; };
const isTestFile = p => /(^|\/)(tests?|__tests__|spec)\//.test(p) || /\.(test|spec)\.[^/]+$/.test(p) || /(^|\/)test_[^/]+\.py$/.test(p) || /_tests?\.[^/]+$/.test(p) || /(^|\/)tests\.rs$/.test(p);
const isTestSymbol = s => descriptors(s).some(x => x.k === 'ns' && /^(tests?|test_.*|.*_tests?)$/.test(x.n));
const INDEX = /(^|\/)(mod\.rs|lib\.rs|main\.rs|index\.(ts|tsx|js|mjs)|__init__\.py|models?\.(rs|ts|py)|types?\.(rs|ts|py)|dto\.rs)$/;

const defOf = new Map();
for (const doc of docs) for (const o of doc.occ) if (o.def && !o.symbol.startsWith('local ') && !o.symbol.endsWith('/') && !defOf.has(o.symbol)) defOf.set(o.symbol, doc.path);
const uses = new Map(); // file -> Map(symbol -> first line, 1-based)
for (const doc of docs) {
  if (isTestFile(doc.path)) continue;
  const m = new Map();
  for (const o of doc.occ) { const at = defOf.get(o.symbol); if (!o.def && at && !isTestFile(at) && !isTestSymbol(o.symbol) && !m.has(o.symbol)) m.set(o.symbol, o.line + 1); }
  uses.set(doc.path, m);
}
const under = (child, f) => f === child || f.startsWith(child + '/');

// ---- two peers
const children = new Map();
for (const f of uses.keys()) {
  const parts = f.split('/');
  for (let i = 0; i < parts.length; i++) {
    const dir = parts.slice(0, i).join('/'), child = parts.slice(0, i + 1).join('/');
    if (!children.has(dir)) children.set(dir, new Set());
    children.get(dir).add(child);
  }
}
const usage = child => {
  const out = new Map();
  for (const [f, m] of uses) if (under(child, f)) for (const [s, l] of m) if (!under(child, defOf.get(s)) && !out.has(s)) out.set(s, `${f}:${l}`);
  return out;
};
const typeKey = s => { const m = method(s); return m && `${defOf.get(s)}|${m[0]}`; };
const two = [];
for (const [, kids] of children) {
  const list = [...kids].filter(c => !INDEX.test(c));
  if (list.length !== 2 || list.some(c => uses.has(c))) continue; // two folders, not two files
  const [a, b] = list, ua = usage(a), ub = usage(b);
  const ta = new Set([...ua.keys()].map(typeKey).filter(Boolean)), tb = new Set([...ub.keys()].map(typeKey).filter(Boolean));
  for (const [x, y, ux, uy, ty] of [[a, b, ua, ub, tb], [b, a, ub, ua, ta]])
    for (const [s, at] of ux) { const t = typeKey(s); if (t && ty.has(t) && !uy.has(s)) two.push(`${x} calls ${label(s)} (${at}); ${y} uses ${method(s)[0]} but not this method`); }
}

// ---- peers by role
const byRole = new Map();
for (const f of uses.keys()) {
  if (INDEX.test(f)) continue;
  const parts = f.split('/'); if (parts.length < 2) continue;
  const role = parts[parts.length - 2];
  if (!byRole.has(role)) byRole.set(role, []);
  byRole.get(role).push(f);
}
const role = [];
for (const [name, files] of byRole) {
  const dirs = new Set(files.map(f => f.split('/').slice(0, -1).join('/')));
  if (dirs.size < MIN_DIRS || files.length < MIN_ROLE) continue;
  const count = new Map();
  for (const f of files) for (const s of uses.get(f).keys()) if (!files.includes(defOf.get(s))) count.set(s, (count.get(s) ?? 0) + 1);
  for (const [s, k] of count) {
    if (k === files.length || k / files.length < SHARE) continue;
    const missing = files.filter(f => !uses.get(f).has(s));
    role.push(`${label(s)}: used by ${k} of the ${files.length} files in ${name}/ folders; not by ${missing.slice(0, SHOWN).join(', ')}${missing.length > SHOWN ? ` (+${missing.length - SHOWN})` : ''}`);
  }
}

console.log(`Index: ${uses.size} source files.\n`);
console.log(`Two peers, methods only one of them calls: ${two.length ? '' : 'none'}`);
for (const l of two) console.log('  ' + l);
console.log(`\nPeers by role, files a shared symbol skips: ${role.length ? '' : 'none'}`);
for (const l of role) console.log('  ' + l);
