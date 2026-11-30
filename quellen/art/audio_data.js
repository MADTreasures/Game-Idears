// Leinenmeister – Audiodaten (Songs, Jingles, Soundeffekte). Originalkompositionen.
// Export: { songs: [...], sfx: [...] } – reine Daten (Strings werden hier nur per Helfer zusammengesetzt).
// Song: { id, name, bpm, loop, tracks:[{ wave, vol, seq }] }, Token: <note><oktave>:<sechzehntel> | r:n | k/s/h:n (noise)
// SFX:  { id, name, steps:[{ w, f, f2?, d, v }] }
'use strict';

// ---------- Helfer zum Zusammensetzen ----------
const bars = (...b) => b.join(' ');
// wendet fn(...table[akkord]) auf jeden Takt der Akkordfolge an
const each = (prog, table, fn) => prog.map(ch => { if (!table[ch]) throw new Error('Akkord fehlt: ' + ch); return fn(...table[ch]); }).join(' ');
const arp8 = (a, b, c, d) => [a, b, c, d, a, b, c, d].map(n => n + ':2').join(' ');   // Achtel-Arpeggio
const arp4 = (a, b, c) => `${a}:4 ${b}:4 ${c}:4 ${b}:4`;                               // Viertel-Arpeggio
const half = (r, f) => `${r}:8 ${f}:8`;                                               // ruhiger Bass
const walk = (r, f) => `${r}:6 ${r}:2 ${f}:4 ${r}:4`;                                 // getragener Bass
const bounce = (r, f) => `${r}:4 ${f}:2 ${r}:2 ${r}:4 ${f}:4`;                        // hüpfender Bass
const busy = (r, f) => [r, r, f, r, r, r, f, f].map(n => n + ':2').join(' ');         // geschäftiger Achtelbass
const drive = (r, f) => [r, r, r, r, r, r, f, r].map(n => n + ':2').join(' ');        // treibender Achtelbass
const gallop = (r, f) => `${r}:2 ${r}:1 ${r}:1 ${r}:2 ${r}:1 ${r}:1 ${r}:2 ${r}:1 ${r}:1 ${f}:2 ${r}:2`;
const octs = (lo, hi) => [lo, hi, lo, hi, lo, hi, lo, hi].map(n => n + ':2').join(' ');
const epic = (lo, hi, f) => [lo, lo, hi, lo, lo, lo, hi, f].map(n => n + ':2').join(' ');
const offbeat = (x, y) => `r:2 ${x}:2 r:2 ${y}:2 r:2 ${x}:2 r:2 ${y}:2`;              // Pizzicato auf den Nachschlägen
const trem = (x, y) => Array(8).fill(`${x}:1 ${y}:1`).join(' ');                       // Sechzehntel-Tremolo

const songs = [];

// ---------- TITLE: C-Dur, heroisch ----------
(() => {
  const prog = ['C', 'C', 'F', 'G', 'Am', 'F', 'G', 'G', 'C', 'Em', 'F', 'G', 'F', 'G', 'C', 'C'];
  const H = { C: ['c4', 'e4', 'g4', 'e4'], F: ['c4', 'f4', 'a4', 'f4'], G: ['b3', 'd4', 'g4', 'd4'], Am: ['c4', 'e4', 'a4', 'e4'], Em: ['b3', 'e4', 'g4', 'e4'] };
  const B = { C: ['c3', 'g3'], F: ['f2', 'c3'], G: ['g2', 'd3'], Am: ['a2', 'e3'], Em: ['e2', 'b2'] };
  songs.push({
    id: 'title', name: 'Leinenmeister (Titel)', bpm: 132, loop: true, tracks: [
      { wave: 'sq50', vol: 0.5, seq: bars(
        'c5:6 g4:2 c5:2 e5:2 g5:4', 'g5:6 e5:2 c5:4 e5:4', 'f5:6 c5:2 f5:2 a5:2 c6:4', 'b5:4 a5:2 g5:2 d5:8',
        'e5:6 a4:2 c5:2 e5:2 a5:4', 'a5:4 g5:2 f5:2 c5:8', 'd5:4 g5:4 b5:4 d6:4', 'd6:8 r:2 g5:2 a5:2 b5:2',
        'c6:6 g5:2 e5:4 g5:4', 'b5:6 g5:2 e5:4 g5:4', 'a5:6 f5:2 c5:4 f5:4', 'g5:4 a5:2 b5:2 d6:8',
        'c6:4 a5:4 f5:4 a5:4', 'b5:4 g5:4 d5:4 g5:4', 'c6:12 g5:4', 'c6:8 r:8') },
      { wave: 'sq25', vol: 0.28, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.6, seq: each(prog, B, walk) },
      { wave: 'noise', vol: 0.3, seq: 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2' }
    ]
  });
})();

// ---------- DORF (Welpenhain): G-Dur, ruhig ----------
(() => {
  const prog = ['G', 'D', 'Em', 'C', 'G', 'Em', 'Am', 'D', 'C', 'D', 'Bm', 'Em', 'C', 'D', 'G', 'G'];
  const H = { G: ['g3', 'b3', 'd4'], D: ['f#3', 'a3', 'd4'], Em: ['g3', 'b3', 'e4'], C: ['g3', 'c4', 'e4'], Am: ['a3', 'c4', 'e4'], Bm: ['f#3', 'b3', 'd4'] };
  const B = { G: ['g2', 'd3'], D: ['d3', 'a2'], Em: ['e2', 'b2'], C: ['c3', 'g2'], Am: ['a2', 'e3'], Bm: ['b2', 'f#3'] };
  songs.push({
    id: 'dorf', name: 'Welpenhain', bpm: 100, loop: true, tracks: [
      { wave: 'sq25', vol: 0.45, seq: bars(
        'd5:4 b4:2 d5:2 g5:6 d5:2', 'f#5:4 e5:2 d5:2 a4:8', 'g4:4 b4:2 e5:2 g5:6 e5:2', 'e5:4 d5:2 c5:2 g4:8',
        'd5:4 b4:2 d5:2 g5:6 a5:2', 'b5:4 a5:2 g5:2 e5:8', 'c5:4 e5:4 a5:4 g5:2 e5:2', 'f#5:6 e5:2 d5:8',
        'e5:6 g5:2 c6:4 g5:4', 'f#5:6 a5:2 d6:4 a5:4', 'b5:4 f#5:2 d5:2 f#5:8', 'g5:4 e5:2 b4:2 e5:8',
        'c5:4 e5:2 g5:2 e5:4 c5:4', 'd5:4 f#5:2 a5:2 f#5:4 d5:4', 'g5:8 d5:4 b4:4', 'g4:12 r:4') },
      { wave: 'sq12', vol: 0.25, seq: each(prog, H, arp4) },
      { wave: 'tri', vol: 0.55, seq: each(prog, B, half) }
    ]
  });
})();

// ---------- ROUTE (Pfotenpfad): D-Dur, beschwingt ----------
(() => {
  const prog = ['D', 'D', 'G', 'A', 'D', 'Bm', 'G', 'A', 'G', 'A', 'F#m', 'Bm', 'G', 'A', 'D', 'D'];
  const H = { D: ['d4', 'f#4', 'a4', 'f#4'], G: ['d4', 'g4', 'b4', 'g4'], A: ['c#4', 'e4', 'a4', 'e4'], Bm: ['d4', 'f#4', 'b4', 'f#4'], 'F#m': ['c#4', 'f#4', 'a4', 'f#4'] };
  const B = { D: ['d3', 'a2'], G: ['g2', 'd3'], A: ['a2', 'e3'], Bm: ['b2', 'f#3'], 'F#m': ['f#2', 'c#3'] };
  songs.push({
    id: 'route', name: 'Pfotenpfad', bpm: 144, loop: true, tracks: [
      { wave: 'sq50', vol: 0.5, seq: bars(
        'd5:2 r:1 d5:1 f#5:2 a5:2 d6:4 a5:4', 'b5:2 a5:2 f#5:2 d5:2 f#5:4 a5:4', 'g5:2 r:1 g5:1 b5:2 d6:2 e6:4 d6:4', 'c#6:2 b5:2 a5:2 e5:2 a5:8',
        'd5:2 r:1 d5:1 f#5:2 a5:2 d6:4 f#6:4', 'e6:2 d6:2 b5:2 f#5:2 b5:4 d6:4', 'd6:4 b5:2 g5:2 b5:4 d6:4', 'c#6:6 e6:2 a5:8',
        'b5:4 g5:2 b5:2 d6:6 b5:2', 'c#6:4 a5:2 c#6:2 e6:6 c#6:2', 'a5:4 f#5:2 a5:2 c#6:6 a5:2', 'b5:4 d6:4 f#6:8',
        'g6:2 f#6:2 e6:2 d6:2 b5:4 g5:4', 'a5:2 b5:2 c#6:2 e6:2 a5:4 c#6:4', 'd6:6 a5:2 f#5:4 a5:4', 'd6:8 r:4 a5:2 c#6:2') },
      { wave: 'sq25', vol: 0.26, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.6, seq: each(prog, B, bounce) },
      { wave: 'noise', vol: 0.3, seq: 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2' }
    ]
  });
})();

// ---------- STADT (Bellstadt): F-Dur, fröhlich-geschäftig ----------
(() => {
  const prog = ['F', 'C', 'Dm', 'Bb', 'F', 'Dm', 'Gm', 'C', 'Bb', 'F', 'Gm', 'C', 'Bb', 'C', 'F', 'F'];
  const H = { F: ['c4', 'f4', 'a4', 'f4'], C: ['c4', 'e4', 'g4', 'e4'], Dm: ['d4', 'f4', 'a4', 'f4'], Bb: ['d4', 'f4', 'a#4', 'f4'], Gm: ['d4', 'g4', 'a#4', 'g4'] };
  const B = { F: ['f2', 'c3'], C: ['c3', 'g2'], Dm: ['d3', 'a2'], Bb: ['a#2', 'f3'], Gm: ['g2', 'd3'] };
  songs.push({
    id: 'stadt', name: 'Bellstadt', bpm: 126, loop: true, tracks: [
      { wave: 'sq50', vol: 0.48, seq: bars(
        'c5:2 f5:2 a5:2 c6:2 a5:4 f5:4', 'e5:2 g5:2 c6:2 e6:2 c6:4 g5:4', 'd5:2 f5:2 a5:2 d6:2 a5:4 f5:4', 'd5:2 f5:2 a#5:2 d6:2 a#5:8',
        'a5:3 c6:3 a5:2 f5:4 a5:4', 'f5:3 a5:3 f5:2 d5:4 f5:4', 'g5:2 a#5:2 d6:2 a#5:2 g5:4 a#5:4', 'g5:4 e5:4 c5:4 e5:2 g5:2',
        'a#5:4 d6:2 a#5:2 f5:4 d5:4', 'a5:4 c6:2 a5:2 f5:4 c5:4', 'g5:4 a#5:2 g5:2 d5:4 g5:4', 'e5:2 g5:2 c6:2 g5:2 e6:8',
        'd6:2 c6:2 a#5:2 a5:2 a#5:4 d6:4', 'c6:2 a#5:2 a5:2 g5:2 e5:4 g5:4', 'f5:4 a5:4 c6:4 f6:4', 'f6:8 r:4 c5:4') },
      { wave: 'sq25', vol: 0.26, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.58, seq: each(prog, B, busy) },
      { wave: 'noise', vol: 0.28, seq: 'k:2 h:1 h:1 s:2 h:2 k:1 k:1 h:2 s:2 h:2' }
    ]
  });
})();

// ---------- HAUS: C-Dur, gemütlich ----------
(() => {
  const prog = ['C', 'Am', 'F', 'G', 'Em', 'Am', 'Dm', 'G'];
  const H = { C: ['c4', 'e4', 'g4'], Am: ['a3', 'c4', 'e4'], F: ['a3', 'c4', 'f4'], G: ['b3', 'd4', 'g4'], Em: ['b3', 'e4', 'g4'], Dm: ['a3', 'd4', 'f4'] };
  const B = { C: ['c3', 'g2'], Am: ['a2', 'e3'], F: ['f2', 'c3'], G: ['g2', 'd3'], Em: ['e2', 'b2'], Dm: ['d3', 'a2'] };
  songs.push({
    id: 'haus', name: 'Daheim', bpm: 104, loop: true, tracks: [
      { wave: 'sq25', vol: 0.45, seq: bars(
        'e5:4 g5:4 c6:6 g5:2', 'a5:4 e5:4 c5:8', 'f5:4 a5:4 c6:6 a5:2', 'b5:4 g5:4 d5:8',
        'g5:4 b5:2 g5:2 e5:8', 'a5:4 c6:2 a5:2 e5:8', 'f5:4 d5:4 f5:4 a5:4', 'g5:6 f5:2 d5:4 b4:4') },
      { wave: 'sq12', vol: 0.24, seq: each(prog, H, arp4) },
      { wave: 'tri', vol: 0.55, seq: each(prog, B, half) }
    ]
  });
})();

// ---------- LABOR: a-Moll, neugierig-verspielt (Staccato) ----------
(() => {
  const prog = ['Am', 'F', 'G', 'Em', 'Am', 'F', 'G', 'Am'];
  const H = { Am: ['c4', 'e4'], F: ['a3', 'c4'], G: ['b3', 'd4'], Em: ['g3', 'b3'] };
  const B = { Am: ['a2', 'e3'], F: ['f2', 'c3'], G: ['g2', 'd3'], Em: ['e2', 'b2'] };
  const pizz = (r, f) => `${r}:2 r:2 r:4 ${f}:2 r:2 ${r}:2 r:2`;
  songs.push({
    id: 'labor', name: 'Forschungslabor', bpm: 118, loop: true, tracks: [
      { wave: 'sq12', vol: 0.5, seq: bars(
        'a4:1 r:1 c5:1 r:1 e5:1 r:1 a5:2 r:2 g#5:1 a5:1 r:2 e5:2', 'f5:1 r:1 a5:1 r:1 c6:1 r:1 a5:2 r:2 f5:2 r:2 c5:2',
        'g4:1 r:1 b4:1 r:1 d5:1 r:1 g5:2 r:2 f#5:1 g5:1 r:2 d5:2', 'e5:2 r:2 b4:2 r:2 e5:1 f5:1 e5:1 d#5:1 e5:4',
        'a5:1 r:1 e5:1 r:1 c5:1 r:1 e5:2 r:2 a5:1 b5:1 c6:2 r:2', 'c6:1 r:1 a5:1 r:1 f5:1 r:1 a5:2 r:2 c6:1 d6:1 c6:2 r:2',
        'b5:2 d6:2 b5:2 g5:2 a5:2 b5:2 g5:2 d5:2', 'a5:2 r:2 e5:2 r:2 a4:4 r:4') },
      { wave: 'sq25', vol: 0.25, seq: each(prog, H, offbeat) },
      { wave: 'tri', vol: 0.58, seq: each(prog, B, pizz) },
      { wave: 'noise', vol: 0.2, seq: 'h:2 r:2 h:2 r:2 h:2 r:2 h:1 h:1 r:2' }
    ]
  });
})();

// ---------- HEILZENTRUM: A-Dur, sanft ----------
(() => {
  const prog = ['A', 'E', 'F#m', 'D', 'A', 'E', 'D', 'E'];
  const H = { A: ['a3', 'c#4', 'e4', 'c#4'], E: ['g#3', 'b3', 'e4', 'b3'], 'F#m': ['a3', 'c#4', 'f#4', 'c#4'], D: ['a3', 'd4', 'f#4', 'd4'] };
  const B = { A: ['a2', 'e3'], E: ['e2', 'b2'], 'F#m': ['f#2', 'c#3'], D: ['d3', 'a2'] };
  songs.push({
    id: 'heilzentrum', name: 'Heilzentrum', bpm: 92, loop: true, tracks: [
      { wave: 'sq25', vol: 0.45, seq: bars(
        'c#5:4 e5:4 a5:8', 'g#5:4 e5:4 b4:8', 'a4:4 c#5:4 f#5:8', 'f#5:4 e5:2 d5:2 a4:8',
        'c#5:4 e5:4 a5:6 b5:2', 'g#5:4 b5:4 e5:8', 'f#5:4 a5:4 d6:4 a5:4', 'g#5:6 f#5:2 e5:8') },
      { wave: 'sq12', vol: 0.22, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.55, seq: each(prog, B, half) }
    ]
  });
})();

// ---------- ARENA: d-Moll, angespannt-entschlossen ----------
(() => {
  const prog = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Gm', 'A'];
  const H = { Dm: ['d4', 'a4', 'f4', 'a4'], Bb: ['d4', 'a#4', 'f4', 'a#4'], C: ['c4', 'g4', 'e4', 'g4'], Gm: ['d4', 'a#4', 'g4', 'a#4'], A: ['c#4', 'a4', 'e4', 'a4'] };
  const B = { Dm: ['d3', 'a2'], Bb: ['a#2', 'f3'], C: ['c3', 'g2'], Gm: ['g2', 'd3'], A: ['a2', 'e3'] };
  songs.push({
    id: 'arena', name: 'Arena', bpm: 138, loop: true, tracks: [
      { wave: 'sq50', vol: 0.5, seq: bars(
        'd5:4 d5:2 a4:2 d5:2 e5:2 f5:4', 'e5:2 f5:2 e5:2 d5:2 a4:8', 'a#4:4 a#4:2 f4:2 a#4:2 c5:2 d5:4', 'c5:2 d5:2 e5:2 g5:2 e5:8',
        'f5:4 f5:2 d5:2 f5:2 g5:2 a5:4', 'g5:2 a5:2 g5:2 f5:2 d5:8', 'g5:4 a#5:4 d6:4 a#5:4', 'a5:4 c#6:4 e6:4 c#6:2 a5:2') },
      { wave: 'sq25', vol: 0.26, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.6, seq: each(prog, B, drive) },
      { wave: 'noise', vol: 0.3, seq: 'k:2 r:2 s:2 k:2 r:2 k:2 s:2 s:1 s:1' }
    ]
  });
})();

// ---------- KAMPF (wild): e-Moll, schnell und treibend ----------
(() => {
  const prog = ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'B', 'Am', 'Am', 'Em', 'Em', 'C', 'D', 'Em', 'B'];
  const H = { Em: ['e4', 'g4', 'b4', 'g4'], C: ['e4', 'g4', 'c5', 'g4'], D: ['d4', 'f#4', 'a4', 'f#4'], B: ['d#4', 'f#4', 'b4', 'f#4'], Am: ['e4', 'a4', 'c5', 'a4'] };
  const B = { Em: ['e3', 'b2'], C: ['c3', 'g2'], D: ['d3', 'a2'], B: ['b2', 'f#3'], Am: ['a2', 'e3'] };
  songs.push({
    id: 'kampf_wild', name: 'Kampf! (Wildes Monster)', bpm: 160, loop: true, tracks: [
      { wave: 'sq50', vol: 0.5, seq: bars(
        'e5:2 b4:2 e5:2 g5:2 f#5:2 e5:2 b4:2 e5:2', 'g5:3 f#5:3 e5:2 b5:8', 'c5:2 g4:2 c5:2 e5:2 d5:2 c5:2 g4:2 c5:2', 'f#5:3 e5:3 d5:2 a5:8',
        'e5:2 b4:2 e5:2 g5:2 f#5:2 e5:2 g5:2 b5:2', 'e6:3 d6:3 b5:2 g5:8', 'e5:2 g5:2 c6:2 g5:2 e5:2 g5:2 c6:2 e6:2', 'd#6:4 b5:4 f#5:4 b5:2 d#6:2',
        'c6:6 b5:2 a5:4 e5:4', 'a5:2 b5:2 c6:2 e6:2 c6:8', 'b5:6 a5:2 g5:4 e5:4', 'g5:2 a5:2 b5:2 e6:2 b5:8',
        'c6:4 g5:2 c6:2 e6:4 c6:4', 'd6:4 a5:2 d6:2 f#6:4 d6:4', 'e6:2 d6:2 b5:2 g5:2 e5:2 g5:2 b5:2 e6:2', 'd#6:2 r:2 d#6:2 r:2 b5:2 f#5:2 b5:2 d#6:2') },
      { wave: 'sq25', vol: 0.26, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.6, seq: each(prog, B, gallop) },
      { wave: 'noise', vol: 0.3, seq: 'k:2 h:1 h:1 s:2 h:1 h:1 k:1 k:1 h:2 s:2 h:1 h:1' }
    ]
  });
})();

// ---------- KAMPF (Trainer): a-Moll, dramatisch ----------
(() => {
  const prog = ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'F', 'E', 'Dm', 'Dm', 'Am', 'Am', 'F', 'G', 'E', 'E'];
  const H = { Am: ['e4', 'a4', 'c5', 'a4'], F: ['f4', 'a4', 'c5', 'a4'], G: ['d4', 'g4', 'b4', 'g4'], E: ['e4', 'g#4', 'b4', 'g#4'], Dm: ['d4', 'f4', 'a4', 'f4'] };
  const B = { Am: ['a2', 'a3'], F: ['f2', 'f3'], G: ['g2', 'g3'], E: ['e2', 'e3'], Dm: ['d3', 'd4'] };
  songs.push({
    id: 'kampf_trainer', name: 'Kampf! (Trainer)', bpm: 165, loop: true, tracks: [
      { wave: 'sq50', vol: 0.5, seq: bars(
        'a5:2 r:1 a5:1 e5:2 a5:2 c6:2 b5:2 a5:2 e5:2', 'c6:2 r:1 c6:1 a5:2 c6:2 e6:8', 'f6:2 e6:2 c6:2 a5:2 f5:2 a5:2 c6:2 f6:2', 'd6:6 b5:2 g5:4 b5:2 d6:2',
        'a5:2 r:1 a5:1 e5:2 a5:2 c6:2 b5:2 c6:2 e6:2', 'a6:4 g6:2 e6:2 c6:4 e6:4', 'f6:3 e6:3 c6:2 a5:3 c6:3 f6:2', 'e6:4 g#5:4 b5:4 e6:4',
        'd6:6 f6:2 a5:4 d6:4', 'f6:2 e6:2 d6:2 a5:2 d6:8', 'c6:6 e6:2 a5:4 c6:4', 'e6:2 d6:2 c6:2 a5:2 e5:8',
        'f5:2 a5:2 c6:2 f6:2 e6:4 c6:4', 'g5:2 b5:2 d6:2 g6:2 f6:4 d6:4', 'e6:2 r:2 e6:2 r:2 g#5:2 b5:2 e6:2 g#6:2', 'e6:4 d6:2 b5:2 g#5:2 b5:2 d6:2 e6:2') },
      { wave: 'sq25', vol: 0.26, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.6, seq: each(prog, B, octs) },
      { wave: 'noise', vol: 0.3, seq: 'k:2 h:2 s:2 k:2 k:2 h:2 s:2 s:1 s:1' }
    ]
  });
})();

// ---------- KAMPF (Arenaleiter): c-Moll, episch ----------
(() => {
  const prog = ['Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'Cm', 'Ab', 'G', 'Fm', 'Fm', 'Cm', 'Cm', 'Ab', 'Bb', 'Cm', 'G'];
  const H = { Cm: ['d#4', 'g4', 'c5', 'g4'], Ab: ['d#4', 'g#4', 'c5', 'g#4'], Bb: ['d4', 'f4', 'a#4', 'f4'], G: ['d4', 'g4', 'b4', 'g4'], Fm: ['f4', 'g#4', 'c5', 'g#4'] };
  const B = { Cm: ['c3', 'c4', 'g3'], Ab: ['g#2', 'g#3', 'd#3'], Bb: ['a#2', 'a#3', 'f3'], G: ['g2', 'g3', 'd3'], Fm: ['f2', 'f3', 'c3'] };
  songs.push({
    id: 'kampf_leiter', name: 'Kampf! (Arenaleiter)', bpm: 170, loop: true, tracks: [
      { wave: 'sq50', vol: 0.5, seq: bars(
        'c5:4 g5:4 d#5:2 f5:2 g5:4', 'c6:6 a#5:2 g5:8', 'g#5:4 c6:4 d#6:2 d6:2 c6:4', 'd6:6 f6:2 a#5:8',
        'c6:4 g6:4 d#6:2 f6:2 g6:4', 'g6:2 f6:2 d#6:2 d6:2 c6:8', 'g#5:2 c6:2 d#6:2 g#6:2 g6:4 d#6:4', 'd6:4 b5:4 g5:4 b5:2 d6:2',
        'f6:6 d#6:2 c6:4 g#5:4', 'c6:2 d6:2 d#6:2 f6:2 g#6:8', 'g6:6 f6:2 d#6:4 c6:4', 'd#6:2 d6:2 c6:2 g5:2 c6:8',
        'g#5:3 c6:3 d#6:2 g#5:3 c6:3 d#6:2', 'a#5:3 d6:3 f6:2 a#5:3 d6:3 f6:2', 'g6:4 d#6:4 c6:4 g5:4', 'b5:2 r:2 b5:2 r:2 d6:2 g6:2 d6:2 b5:2') },
      { wave: 'sq25', vol: 0.26, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.6, seq: each(prog, B, epic) },
      { wave: 'noise', vol: 0.32, seq: 'k:2 k:1 k:1 s:2 h:2 k:2 k:2 s:2 h:1 h:1' }
    ]
  });
})();

// ---------- SIEG: C-Dur, Fanfare + fröhliche Schleife ----------
(() => {
  const prog = ['C', 'F', 'G', 'C', 'Am', 'F', 'G', 'C'];
  const H = { C: ['e4', 'g4', 'c5', 'g4'], F: ['f4', 'a4', 'c5', 'a4'], G: ['d4', 'g4', 'b4', 'g4'], Am: ['e4', 'a4', 'c5', 'a4'] };
  const B = { C: ['c3', 'g2'], F: ['f2', 'c3'], G: ['g2', 'd3'], Am: ['a2', 'e3'] };
  songs.push({
    id: 'sieg', name: 'Sieg!', bpm: 150, loop: true, tracks: [
      { wave: 'sq50', vol: 0.5, seq: bars(
        'c5:2 c5:1 c5:1 e5:2 g5:2 c6:4 g5:4', 'a5:2 a5:1 a5:1 c6:2 a5:2 f5:4 a5:4', 'b5:2 b5:1 b5:1 d6:2 b5:2 g5:4 b5:4', 'c6:4 e6:4 c6:8',
        'e6:2 c6:2 a5:2 c6:2 e6:4 c6:4', 'f6:2 c6:2 a5:2 c6:2 f6:4 c6:4', 'g6:2 d6:2 b5:2 d6:2 g6:2 f6:2 d6:2 b5:2', 'c6:4 g5:4 c6:4 r:4') },
      { wave: 'sq25', vol: 0.26, seq: each(prog, H, arp8) },
      { wave: 'tri', vol: 0.6, seq: each(prog, B, bounce) },
      { wave: 'noise', vol: 0.3, seq: 'k:2 h:2 s:2 h:2 k:2 k:2 s:2 h:2' }
    ]
  });
})();

// ---------- EVOLUTION: in Ganztonschritten aufsteigende Dur-Dreiklänge, geheimnisvoll ----------
(() => {
  songs.push({
    id: 'evolution', name: 'Entwicklung', bpm: 112, loop: true, tracks: [
      { wave: 'sq25', vol: 0.45, seq: bars(
        'c5:2 e5:2 g5:2 c6:2 g5:8', 'd5:2 f#5:2 a5:2 d6:2 a5:8', 'e5:2 g#5:2 b5:2 e6:2 b5:8', 'f#5:2 a#5:2 c#6:2 f#6:2 c#6:8',
        'g#5:2 c6:2 d#6:2 g#6:2 d#6:4 c6:4', 'a#5:2 d6:2 f6:2 a#6:2 f6:4 d6:4', 'c6:2 e6:2 g6:2 e6:2 c6:2 e6:2 g6:2 e6:2', 'c6:2 e6:2 g6:2 e6:2 c6:2 e6:2 g6:2 b6:2') },
      { wave: 'sq12', vol: 0.2, seq: bars(trem('c4', 'g4'), trem('d4', 'a4'), trem('e4', 'b4'), trem('f#4', 'c#5'), trem('g#4', 'd#5'), trem('a#4', 'f5'), trem('c5', 'g5'), trem('c5', 'g5')) },
      { wave: 'tri', vol: 0.6, seq: 'c3:16 d3:16 e3:16 f#3:16 g#3:16 a#3:16 c4:16 c4:16' },
      { wave: 'noise', vol: 0.18, seq: 'h:2 r:2 h:2 r:2 h:2 r:2 h:2 r:2' }
    ]
  });
})();

// ---------- JINGLES (loop:false; alle Tracks gleich lang) ----------
songs.push({
  id: 'j_heal', name: 'Jingle: Heilung', bpm: 120, loop: false, tracks: [
    { wave: 'sq25', vol: 0.5, seq: 'c5:2 e5:2 g5:2 e5:2 a5:2 g5:2 c6:6' },
    { wave: 'sq12', vol: 0.28, seq: 'e4:2 g4:2 c5:2 g4:2 c5:2 e5:2 e5:6' },
    { wave: 'tri', vol: 0.6, seq: 'c3:4 e3:4 f3:4 c3:6' }
  ]
});
songs.push({
  id: 'j_levelup', name: 'Jingle: Levelaufstieg', bpm: 150, loop: false, tracks: [
    { wave: 'sq50', vol: 0.5, seq: 'c5:1 e5:1 g5:1 c6:2 g5:1 c6:1 e6:6' },
    { wave: 'sq25', vol: 0.3, seq: 'e4:1 g4:1 c5:1 e5:2 c5:1 e5:1 g5:6' },
    { wave: 'tri', vol: 0.6, seq: 'c3:3 g3:3 c4:7' }
  ]
});
songs.push({
  id: 'j_item', name: 'Jingle: Gegenstand erhalten', bpm: 140, loop: false, tracks: [
    { wave: 'sq50', vol: 0.5, seq: 'e5:2 g5:2 e6:2 c6:2 d6:2 g6:6' },
    { wave: 'sq25', vol: 0.3, seq: 'c5:2 e5:2 c6:2 g5:2 b5:2 e6:6' },
    { wave: 'tri', vol: 0.6, seq: 'c3:4 c3:4 g3:2 c4:6' }
  ]
});
songs.push({
  id: 'j_catch', name: 'Jingle: Monster angeleint', bpm: 150, loop: false, tracks: [
    { wave: 'sq50', vol: 0.5, seq: 'g5:2 g5:1 g5:1 c6:2 e6:2 d6:2 e6:1 f6:1 g6:8' },
    { wave: 'sq25', vol: 0.3, seq: 'e5:2 e5:1 e5:1 g5:2 c6:2 b5:2 c6:1 d6:1 e6:8' },
    { wave: 'tri', vol: 0.6, seq: 'c3:4 c3:4 g3:4 c3:8' }
  ]
});
songs.push({
  id: 'j_badge', name: 'Jingle: Arenamedaille', bpm: 132, loop: false, tracks: [
    { wave: 'sq50', vol: 0.5, seq: 'c5:2 c5:1 c5:1 f5:4 a5:2 a5:1 a5:1 c6:4 a#5:2 d6:2 c6:2 e6:2 f6:8' },
    { wave: 'sq25', vol: 0.3, seq: 'a4:2 a4:1 a4:1 c5:4 f5:2 f5:1 f5:1 a5:4 f5:2 a#5:2 g5:2 g5:2 a5:8' },
    { wave: 'tri', vol: 0.6, seq: 'f2:8 f3:8 a#2:4 c3:4 f3:8' },
    { wave: 'noise', vol: 0.3, seq: 'r:16 s:1 s:1 s:1 s:1 s:2 s:2 k:8' }
  ]
});

// ---------- SOUNDEFFEKTE ----------
const S = (w, f, d, v, f2) => (f2 ? { w, f, f2, d, v } : { w, f, d, v });
const GAP = d => S('sq50', 100, d, 0); // stille Pause
const sfx = [
  { id: 'select', name: 'Cursor', steps: [S('sq25', 1047, 0.03, 0.25)] },
  { id: 'confirm', name: 'Bestätigen', steps: [S('sq25', 784, 0.04, 0.3), S('sq25', 1175, 0.07, 0.3)] },
  { id: 'cancel', name: 'Zurück', steps: [S('sq25', 523, 0.04, 0.3), S('sq25', 392, 0.07, 0.3)] },
  { id: 'bump', name: 'Gegen Wand', steps: [S('tri', 110, 0.09, 0.6, 70), S('noise', 200, 0.04, 0.25)] },
  { id: 'door', name: 'Tür', steps: [S('noise', 600, 0.12, 0.35, 2000), S('sq12', 330, 0.08, 0.25, 220)] },
  { id: 'stairs', name: 'Treppe', steps: [S('noise', 1200, 0.05, 0.3), GAP(0.04), S('noise', 800, 0.05, 0.3), GAP(0.04), S('noise', 500, 0.06, 0.3)] },
  { id: 'hit', name: 'Treffer', steps: [S('noise', 1500, 0.1, 0.5, 400), S('tri', 160, 0.08, 0.5, 80)] },
  { id: 'hit_super', name: 'Treffer (sehr effektiv)', steps: [S('noise', 3000, 0.12, 0.6, 500), S('sq50', 330, 0.1, 0.4, 110), S('noise', 800, 0.12, 0.5, 200)] },
  { id: 'hit_weak', name: 'Treffer (nicht sehr effektiv)', steps: [S('noise', 500, 0.08, 0.35, 200), S('tri', 120, 0.06, 0.4, 90)] },
  { id: 'faint', name: 'Monster besiegt', steps: [S('sq50', 660, 0.2, 0.4, 330), S('sq50', 330, 0.35, 0.4, 110), S('noise', 300, 0.15, 0.3, 100)] },
  { id: 'stat_up', name: 'Wert steigt', steps: [S('sq25', 400, 0.12, 0.3, 800), S('sq25', 600, 0.12, 0.3, 1200), S('sq25', 800, 0.14, 0.3, 1600)] },
  { id: 'stat_down', name: 'Wert sinkt', steps: [S('sq25', 800, 0.12, 0.3, 400), S('sq25', 600, 0.12, 0.3, 300), S('sq25', 400, 0.14, 0.3, 200)] },
  { id: 'exclaim', name: 'Ausrufezeichen', steps: [S('sq50', 988, 0.05, 0.4), S('sq50', 1319, 0.18, 0.4)] },
  { id: 'flee', name: 'Flucht', steps: [S('sq12', 700, 0.06, 0.3, 1400), S('sq12', 500, 0.06, 0.3, 1000), S('sq12', 350, 0.06, 0.3, 700), S('noise', 2500, 0.12, 0.3, 600)] },
  { id: 'throw', name: 'Leine werfen', steps: [S('noise', 800, 0.18, 0.3, 5000), S('sq12', 500, 0.1, 0.2, 1200)] },
  { id: 'shake', name: 'Monster zerrt an der Leine', steps: [S('noise', 900, 0.04, 0.4), S('tri', 140, 0.06, 0.5, 100), S('noise', 700, 0.04, 0.3)] },
  { id: 'snap', name: 'Leine reisst', steps: [S('noise', 6000, 0.05, 0.6, 1500), S('sq50', 880, 0.12, 0.4, 220), S('noise', 500, 0.12, 0.35, 150)] },
  { id: 'catch_click', name: 'Karabiner rastet ein', steps: [S('sq12', 1800, 0.02, 0.4), S('noise', 5000, 0.02, 0.4), GAP(0.04), S('sq12', 2400, 0.03, 0.4), S('tri', 220, 0.06, 0.5)] },
  { id: 'save', name: 'Speichern', steps: [S('sq25', 523, 0.07, 0.3), S('sq25', 659, 0.07, 0.3), S('sq25', 784, 0.07, 0.3), S('sq25', 1047, 0.2, 0.3)] },
  { id: 'buy', name: 'Kaufen/Verkaufen', steps: [S('sq25', 988, 0.06, 0.35), S('sq25', 1319, 0.2, 0.35)] },
  { id: 'heal_tick', name: 'Heil-Tick', steps: [S('sq12', 1047, 0.05, 0.3), S('sq12', 1568, 0.08, 0.3)] },
  { id: 'exp', name: 'EP-Balken', steps: [S('sq25', 500, 0.25, 0.2, 1000)] },
  { id: 'lowhp', name: 'Wenig LP', steps: [S('sq50', 880, 0.08, 0.3), GAP(0.05), S('sq50', 880, 0.08, 0.3)] },
  { id: 'poison', name: 'Gift', steps: [S('sq12', 300, 0.1, 0.35, 200), S('sq12', 260, 0.1, 0.35, 160), S('noise', 400, 0.08, 0.25)] },
  { id: 'burn', name: 'Verbrennung', steps: [S('noise', 2500, 0.15, 0.35, 5000), S('noise', 4000, 0.15, 0.3, 1500)] },
  { id: 'sleep', name: 'Schlaf', steps: [S('tri', 440, 0.25, 0.4, 330), S('tri', 330, 0.3, 0.35, 247)] },
  { id: 'fire', name: 'Feuer-Attacke', steps: [S('noise', 1500, 0.2, 0.45, 6000), S('noise', 5000, 0.2, 0.4, 2000), S('noise', 3000, 0.15, 0.3, 800)] },
  { id: 'water', name: 'Wasser-Attacke', steps: [S('sq12', 300, 0.08, 0.3, 900), S('noise', 2500, 0.15, 0.35, 900), S('sq12', 500, 0.08, 0.25, 1200), S('noise', 1800, 0.15, 0.3, 600)] },
  { id: 'leaf', name: 'Pflanzen-Attacke', steps: [S('noise', 5000, 0.05, 0.35, 7000), S('noise', 3000, 0.06, 0.35, 6000), S('noise', 6000, 0.1, 0.35, 2500)] },
  { id: 'spark', name: 'Elektro-Attacke', steps: [S('sq50', 1800, 0.05, 0.4, 300), S('noise', 7000, 0.04, 0.45), S('sq50', 2200, 0.05, 0.4, 400), S('noise', 6000, 0.1, 0.4, 2000)] },
  { id: 'rock', name: 'Gesteins-/Boden-Attacke', steps: [S('noise', 300, 0.12, 0.6, 120), S('tri', 90, 0.12, 0.6, 55), S('noise', 250, 0.14, 0.5, 100)] },
  { id: 'wind', name: 'Flug-Attacke', steps: [S('noise', 800, 0.2, 0.3, 3500), S('noise', 3500, 0.25, 0.3, 1000)] },
  { id: 'ice', name: 'Eis-Attacke', steps: [S('sq12', 2093, 0.04, 0.3), S('sq12', 2637, 0.04, 0.3), S('sq12', 3136, 0.04, 0.3), S('noise', 7000, 0.12, 0.3, 4000), S('sq12', 3520, 0.1, 0.25)] },
  { id: 'ghost', name: 'Geist-Attacke', steps: [S('tri', 220, 0.25, 0.5, 110), S('sq12', 233, 0.2, 0.25, 466), S('tri', 180, 0.25, 0.45, 90)] },
  { id: 'psy', name: 'Psycho-Attacke', steps: [S('sq25', 600, 0.1, 0.3, 1200), S('sq25', 1200, 0.1, 0.3, 600), S('sq25', 700, 0.1, 0.3, 1400), S('sq25', 1400, 0.1, 0.3, 700)] },
  { id: 'punch', name: 'Kampf-Attacke', steps: [S('noise', 1000, 0.06, 0.6, 300), S('tri', 200, 0.1, 0.6, 60)] },
  { id: 'bug', name: 'Käfer-Attacke', steps: [S('sq12', 1400, 0.03, 0.3), S('sq12', 1700, 0.03, 0.3), S('sq12', 1400, 0.03, 0.3), S('sq12', 1700, 0.03, 0.3), S('noise', 5000, 0.05, 0.3)] },
  { id: 'bite', name: 'Biss', steps: [S('noise', 4000, 0.03, 0.5), GAP(0.03), S('noise', 2500, 0.08, 0.55, 700), S('tri', 150, 0.06, 0.5, 90)] },
  { id: 'evolve_flash', name: 'Entwicklungsblitz', steps: [S('sq25', 523, 0.15, 0.3, 1047), S('sq25', 1047, 0.15, 0.3, 2093), S('noise', 6000, 0.2, 0.3, 8000)] },
  { id: 'ledge', name: 'Sprung über Kante', steps: [S('sq25', 300, 0.1, 0.3, 600), S('sq25', 600, 0.12, 0.3, 200), S('noise', 300, 0.05, 0.35)] },
  { id: 'text', name: 'Textblip', steps: [S('sq12', 1200, 0.012, 0.15)] }
];

module.exports = { songs, sfx };
