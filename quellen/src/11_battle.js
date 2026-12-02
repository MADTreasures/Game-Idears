
// ===== [11] KAMPFSYSTEM ======================================================
// Rundenbasierter Kampf. Battle.start(cfg) ist eine async-Funktion und liefert
// 'win' | 'lose' | 'flee' | 'caught'. cfg: { kind:'wild'|'trainer', enemy:[Monster], trainer? }
// Nach Battle.start ist der Bildschirm weiss ausgeblendet -> Aufrufer ruft World.afterBattle().
const STRUGGLE = { id: '_struggle', name: 'Verzweifler', type: '', cat: 'phys', power: 40, acc: 100, pp: 1, prio: 0, target: 'enemy', effects: [{ k: 'recoil', pct: 50 }], anim: 'hit', sfx: 'hit' };

const Battle = {
  active: false, cfg: null, foes: [], pi: 0, ei: 0, ps: null, es: null, part: null, fleeTries: 0, levelled: null, v: null,
  P() { return G.party[Battle.pi]; },
  E() { return Battle.foes[Battle.ei]; },
  mon(side) { return side === 'p' ? Battle.P() : Battle.E(); },
  st(side) { return side === 'p' ? Battle.ps : Battle.es; },
  other(side) { return side === 'p' ? 'e' : 'p'; },
  nm(side) { return side === 'p' ? Mon.name(Battle.P()) : (Battle.cfg.kind === 'wild' ? 'Wildes ' : 'Gegn. ') + Mon.name(Battle.E()); },
  newSide() { return { stages: { atk: 0, def: 0, spc: 0, spd: 0, acc: 0, eva: 0 }, confuse: 0, flinch: false, moved: false }; },
  async say(t) { await UI.say(t, { keep: true, auto: 55 }); },      // Kampfmeldung: läuft nach kurzer Zeit von selbst weiter
  async sayWait(t) { await UI.say(t, { keep: true }); },             // Meldung, die bestätigt werden muss

  // ---------------------------------------------------------------------------
  async start(cfg) {
    const B = Battle; B.cfg = cfg; B.foes = cfg.enemy; B.ei = 0; B.pi = Math.max(0, Mon.firstAlive(G.party));
    B.ps = B.newSide(); B.es = B.newSide(); B.part = {}; B.bait = 0; B.onceSt = new Set(); B.fleeTries = 0; B.levelled = []; B.trItems = null; B.lastMove = 0;
    B.v = { pKind: 'none', eKind: 'none', pX: 0, eX: 0, pHp: B.P().hp, eHp: B.E().hp, pHide: false, eHide: false, pScale: 1, eScale: 1, pSink: 0, eSink: 0, pHud: false, eHud: false, fx: [], shake: 0, leash: null, pY: 0, eY: 0, pAtk: false, eAtk: false, pFlash: 0, eFlash: 0, pSq: 0, eSq: 0, pOuch: 0, eOuch: 0, pPose: '', expShow: Mon.expFrac(B.P()) };
    const tr = cfg.trainer, songs = DB.meta.songs || {};
    Sound.playSong(tr ? (tr.song || (Gyms.byLeader(tr.id) ? songs.leader : songs.trainer)) : songs.wild);
    await B.transition();
    B.active = true; Gfx.fade = -3;
    let result = 'win';
    try { result = await B.main(); }
    catch (e) { console.error('Leinenmeister: Kampf-Fehler', e); result = result || 'win'; }
    B.unburst(); for (const m of G.party) if (m && (STATUS[m.status] || {}).volatile) { m.status = ''; m.sleep = 0; }      // flüchtige Zustände enden mit dem Kampf
    UI.tbHide();
    await UI.fadeOut();
    B.active = false; B.v = null;
    return result;
  },
  // Übergang Welt -> Kampf: Blitzen und Jalousie-Wischer.
  async transition() {
    for (let i = 0; i < 3; i++) { Gfx.invert = true; await wait(4); Gfx.invert = false; await wait(4); }
    let t = 0; const l = UI.push({ draw() { for (let r = 0; r < 9; r++) { const w = Math.round(160 * t); Gfx.rect(r & 1 ? 160 - w : 0, r * 16, w, 16, 3); } } });
    for (let i = 1; i <= 20; i++) { t = i / 20; await frame(); }
    await wait(6); UI.pop(l);
  },
  async main() {
    const B = Battle, v = B.v, cfg = B.cfg, tr = cfg.trainer;
    // --- Einmarsch ---
    v.pKind = 'trainer'; v.eKind = tr ? 'trainer' : 'mon'; v.pX = 90; v.eX = -110;
    UI.tbSet('');
    const slide = (async () => { for (let i = 0; i < 30; i++) { v.pX = Math.round(90 * (1 - (i + 1) / 30)); v.eX = Math.round(-110 * (1 - (i + 1) / 30)); await frame(); } })();
    await UI.fadeIn(true); await slide;
    if (tr) {
      await B.sayWait((tr.cls ? tr.cls + ' ' : '') + tr.name + ' möchte kämpfen!');
      for (let i = 0; i < 16; i++) { v.eX = i * 5; await frame(); }
      v.eKind = 'none'; v.eX = 0;
      await UI.say((tr.cls ? tr.cls + ' ' : '') + tr.name + ' setzt ' + Mon.name(B.E()) + ' ein!', { keep: true, wait: false });
      await B.appear('e');
    } else {
      Mon.see(B.E().species); v.eHud = true;
      await B.sayWait(B.cfg.boss ? 'Rudelführer ' + Mon.name(B.E()) + ' stellt sich dir in den Weg!' : 'Ein wildes ' + Mon.name(B.E()) + ' erscheint!');
    }
    for (let i = 0; i < 14; i++) { v.pX = -i * 6; v.pPose = i < 5 ? '_b' : '_c'; await frame(); }      // der Spieler holt aus und wirft die Leine
    v.pPose = '';
    v.pKind = 'none'; v.pX = 0;
    await UI.say('Los, ' + Mon.name(B.P()) + '!', { keep: true, wait: false });
    await B.appear('p');
    // --- Rundenschleife ---
    for (;;) {
      B.part[B.pi] = true;
      const act = await B.chooseAction();
      const eAct = B.aiAction();
      B.ps.moved = B.es.moved = false; B.ps.flinch = B.es.flinch = false;
      let res = null;
      if (act.type === 'flee') { res = await B.tryFlee(act.sure); if (res) return res; }
      else if (act.type === 'switch') await B.switchTo(act.to);
      else if (act.type === 'item') await B.useItem(act);
      else if (act.type === 'leash') { res = await B.tryCatch(act.item); if (res) return res; }
      else if (act.type === 'bait') await B.useBait(act.item);
      if (act.type === 'move') {
        const pm = B.moveOf('p', act.idx), em = eAct.type === 'move' ? B.moveOf('e', eAct.idx) : null;
        let first = 'p';
        if (em) {
          if ((em.prio | 0) !== (pm.prio | 0)) first = (pm.prio | 0) > (em.prio | 0) ? 'p' : 'e';
          else { const ps = B.speed('p'), es = B.speed('e'); first = ps === es ? (Math.random() < 0.5 ? 'p' : 'e') : (ps > es ? 'p' : 'e'); }
        } else { await B.enemyItem(eAct); }
        for (const side of first === 'p' ? ['p', 'e'] : ['e', 'p']) {
          if (!Mon.alive(B.P()) || !Mon.alive(B.E())) break;
          if (side === 'p') await B.doMove('p', act.idx);
          else if (em) await B.doMove('e', eAct.idx);
        }
      } else if (Mon.alive(B.E()) && Mon.alive(B.P())) {
        if (eAct.type === 'move') await B.doMove('e', eAct.idx); else await B.enemyItem(eAct);
      }
      res = await B.resolveFaints(); if (res) return res;
      await B.endOfTurn();
      res = await B.resolveFaints(); if (res) return res;
    }
  },

  // --- Auswahl des Spielers ---------------------------------------------------
  async chooseAction() {
    const B = Battle, P = B.P(); let sel = 0;
    for (;;) {
      UI.tbSet('');
      sel = await UI.menu({ x: 16, y: 96, w: 144, cols: 2, cw: 64, items: ['KAMPF', 'ANIMORA', 'BEUTEL', 'FLUCHT'], sel: sel, cancel: false });
      if (sel === 0) {
        if (!P.moves.some(m => m.pp > 0)) { await B.sayWait(Mon.name(P) + ' hat keine AP mehr!'); return { type: 'move', idx: -1 }; }
        let info = 0;
        const box = UI.push({ draw() { const mv = P.moves[info]; if (!mv) return; const d = Data.move(mv.id); Gfx.box(0, 52, 96, 36); Gfx.text(Data.type(d.type).name.toUpperCase().substr(0, 10), 8, 60); Gfx.text('AP ' + U.pad(mv.pp, 2) + '/' + U.pad(d.pp, 2), 8, 72); } });
        const i = await UI.menu({ x: 32, y: 88, w: 128, h: 56, pitch: 10, rows: 4, items: P.moves.map(m => Data.move(m.id).name.substr(0, 13)), sel: B.lastMove | 0, onSel: n => { info = n; } });
        UI.pop(box);
        if (i < 0) continue;
        if (P.moves[i].pp <= 0) { await B.sayWait('Keine AP mehr für diese Attacke!'); continue; }
        if (Mon.moveLocked(P, Data.move(P.moves[i].id))) { await B.sayWait((Mon.sp(P).hurt.lockText || '{NAME} kann diese Attacke erst einsetzen, wenn es beschädigt ist!').replace('{NAME}', Mon.name(P))); continue; }
        B.lastMove = i; return { type: 'move', idx: i };
      }
      if (sel === 1) { const to = await Menus.party({ mode: 'battle', cur: B.pi }); if (to >= 0) return { type: 'switch', to: to }; continue; }
      if (sel === 2) {
        const r = await Menus.bag({ mode: 'battle' }); if (!r) continue;
        if (r.item.cat === 'leash') {
          if (B.cfg.kind !== 'wild') { await B.sayWait('Der Trainer stellt sich schützend davor! Animoras anderer Trainer kann man nicht anleinen!'); continue; }
          const need = Mon.sp(B.E()).needLeash;      // z.B. legendäre Monster: nur eine bestimmte Leine hält
          if (need && Data.idx.items[need] && r.item.id !== need) { await B.sayWait(Mon.name(B.E()) + ' würde diese Leine sofort zerreissen! Nur die ' + Data.item(need).name + ' kann es bändigen.'); continue; }
          return { type: 'leash', item: r.item };
        }
        if (r.item.bait > 0) { if (B.cfg.kind !== 'wild') { await B.sayWait('Das Animora eines Trainers nimmt von Fremden nichts an!'); continue; } return { type: 'bait', item: r.item }; }
        if (r.item.cat === 'escape') { if (B.cfg.kind !== 'wild') { await B.sayWait('Aus einem Trainerkampf kannst du nicht fliehen!'); continue; } if (B.cfg.noFlee) { await B.sayWait(B.nm('e') + ' lässt dich nicht entkommen!'); continue; } Bag.remove(r.item.id, 1); return { type: 'flee', sure: true, item: r.item }; }
        return { type: 'item', item: r.item, target: r.target };
      }
      if (sel === 3) {
        if (B.cfg.kind !== 'wild') { await B.sayWait('Du kannst aus einem Trainerkampf nicht fliehen!'); continue; }
        if (B.cfg.noFlee) { await B.sayWait(B.nm('e') + ' versperrt den Weg. Flucht unmöglich!'); continue; }
        return { type: 'flee' };
      }
    }
  },
  moveOf(side, idx) { const m = Battle.mon(side); return idx < 0 || !m.moves[idx] ? STRUGGLE : Data.move(m.moves[idx].id); },

  // --- Gegner-KI ---------------------------------------------------------------
  aiAction() {
    const B = Battle, E = B.E(), P = B.P(), tr = B.cfg.trainer;
    const ai = Game.diff().ai || 'normal';                           // Schwierigkeitsstufe: dumb | normal | sharp
    if (tr && tr.items && ai !== 'dumb' && E.hp > 0 && E.hp < Mon.maxHp(E) * 0.3) { // Trainer benutzt Heilgegenstand
      B.trItems = B.trItems || tr.items.map(i => ({ item: i.item, n: i.n | 0 || 1 }));
      const it = B.trItems.find(i => i.n > 0 && Data.item(i.item).heal > 0);
      if (it && Math.random() < 0.7) return { type: 'item', it: it };
    }
    const usable = E.moves.map((m, i) => ({ i: i, d: Data.move(m.id), pp: m.pp })).filter(m => m.pp > 0 && !Mon.moveLocked(E, m.d));
    if (!usable.length) return { type: 'move', idx: -1 };
    if (!tr || tr.ai === 'random' || Math.random() < (ai === 'dumb' ? 0.5 : ai === 'sharp' ? 0 : 0.15)) return { type: 'move', idx: U.pick(usable).i };
    let best = usable[0], bestScore = -1;
    for (const m of usable) {
      let s;
      if (m.d.cat !== 'status') s = Math.min(P.hp * 1.2, B.calcDamage('e', m.d, false, 0.92)) * (m.d.acc ? m.d.acc / 100 : 1);
      else {
        const ef = m.d.effects[0] || {}; s = Mon.maxHp(P) * 0.1;
        if (ef.k === 'status') s = P.status ? 0 : Mon.maxHp(P) * 0.3;
        else if (ef.k === 'stat') { const tgt = (ef.target || m.d.target) === 'self' ? B.es : B.ps; s = Math.abs(tgt.stages[ef.stat] || 0) >= 2 ? 0 : Mon.maxHp(P) * 0.18; }
        else if (ef.k === 'confuse') s = B.ps.confuse ? 0 : Mon.maxHp(P) * 0.25;
        else if (ef.k === 'heal') s = E.hp < Mon.maxHp(E) / 2 ? Mon.maxHp(P) * 0.4 : 0;
      }
      s *= 0.85 + Math.random() * 0.3;
      if (s > bestScore) { bestScore = s; best = m; }
    }
    return { type: 'move', idx: best.i };
  },
  async enemyItem(a) {
    const B = Battle, it = Data.item(a.it.item), E = B.E(); a.it.n--;
    await B.say((B.cfg.trainer.cls ? B.cfg.trainer.cls + ' ' : '') + B.cfg.trainer.name + ' setzt ' + it.name + ' ein!');
    Bag.useOnMon(it, E); Sound.sfx('heal_tick'); await B.hpAnim('e');
  },

  // --- Werte & Schaden ---------------------------------------------------------
  stageMult(n) { return n >= 0 ? (2 + n) / 2 : 2 / (2 - n); },
  accMult(n) { return n >= 0 ? (3 + n) / 3 : 3 / (3 - n); },
  speed(side) { const m = Battle.mon(side); return Mon.stat(m, 'spd') * Battle.stageMult(Battle.st(side).stages.spd) * (m.status === 'para' ? 0.5 : 1); },
  // Schadensformel (physisch: Angriff/Verteidigung, speziell: Spezial/Spezial).
  calcDamage(side, move, crit, rand) {
    const B = Battle, A = B.mon(side), D = B.mon(B.other(side)), as = B.st(side), ds = B.st(B.other(side));
    if (!move.power) return 0;
    const phys = move.cat !== 'spec';
    let a = Mon.stat(A, phys ? 'atk' : 'spc') * B.stageMult(as.stages[phys ? 'atk' : 'spc']);
    const d = Math.max(1, Mon.stat(D, phys ? 'def' : 'spc') * B.stageMult(ds.stages[phys ? 'def' : 'spc']));
    if (phys && A.status === 'burn') a *= 0.5;
    let dmg = Math.floor(Math.floor((Math.floor(2 * A.level / 5) + 2) * move.power * a / d) / 50) + 2;
    if (move.type && Mon.types(A).includes(move.type)) dmg *= 1.5;
    dmg *= move.type ? Data.typeFactor(move.type, Mon.types(D)) : 1;
    dmg *= rand == null ? 0.85 + Math.random() * 0.15 : rand;
    if (crit) dmg *= 1.5;
    if (D.status === 'micro') dmg *= 1.25;      // zerbröseltes Plastik hält weniger aus
    return Math.max(1, Math.floor(dmg));
  },
  async doMove(side, idx) {
    const B = Battle, o = B.other(side), A = B.mon(side), D = B.mon(o), as = B.st(side), nm = B.nm(side), move = B.moveOf(side, idx);
    as.moved = true;
    // -- Statusprüfungen vor dem Zug --
    if (A.status === 'sleep') { A.sleep--; if (A.sleep > 0) { Sound.sfx('sleep'); await B.say(nm + ' schläft tief und fest.'); return; } A.status = ''; await B.say(nm + ' ist aufgewacht!'); }
    if (A.status === 'freeze') { if (Math.random() < 0.2) { A.status = ''; await B.say(nm + ' ist wieder aufgetaut!'); } else { await B.say(nm + ' ist eingefroren!'); return; } }
    if (as.flinch) { await B.say(nm + ' schreckt zurück!'); return; }
    if (A.status === 'shake') { A.sleep--; if (A.sleep <= 0) A.status = ''; Sound.sfx('stat_down'); await B.say(nm + ' zittert am ganzen Leib und kann nicht angreifen!'); return; }
    if (A.status === 'blind' || A.status === 'fear') { A.sleep--; if (A.sleep <= 0) { const was = A.status; A.status = ''; await B.say(nm + (was === 'blind' ? ' kann wieder klar sehen!' : ' fasst wieder Mut!')); } else if (A.status === 'fear' && Math.random() < 0.4) { await B.say(nm + ' zittert vor Angst und greift nicht an!'); return; } }
    if (A.status === 'para' && Math.random() < 0.25) { await B.say(nm + ' ist paralysiert! Es kann nicht angreifen!'); return; }
    if (as.confuse > 0) {
      as.confuse--;
      if (as.confuse === 0) await B.say(nm + ' ist nicht mehr verwirrt!');
      else {
        await B.say(nm + ' ist verwirrt...');
        if (Math.random() < 0.33) {
          const dmg = Math.max(1, Math.floor((Math.floor(2 * A.level / 5) + 2) * 40 * Mon.stat(A, 'atk') / Math.max(1, Mon.stat(A, 'def')) / 50) + 2);
          Sound.sfx('hit'); await B.blink(side); A.hp = Math.max(0, A.hp - dmg); await B.hpAnim(side);
          await B.say('Es hat sich vor Verwirrung selbst verletzt!'); return;
        }
      }
    }
    if (Mon.moveLocked(A, move)) { await B.say((Mon.sp(A).hurt.lockText || '{NAME} kann diese Attacke erst einsetzen, wenn es beschädigt ist!').replace('{NAME}', nm)); return; }   // z.B. FLASCHI ohne Riss: keine Wasser-Attacken
    if (idx >= 0 && A.moves[idx]) A.moves[idx].pp = Math.max(0, A.moves[idx].pp - 1);
    await UI.say(nm + ' setzt ' + move.name + ' ein!', { keep: true, wait: false }); await wait(14);
    const self = move.target === 'self';
    // -- Treffer? --
    if (!self && move.acc > 0) {
      const chance = move.acc * B.accMult(as.stages.acc - B.st(o).stages.eva) * (A.status === 'blind' ? 0.5 : 1);     // geblendet: halbe Trefferchance
      if (Math.random() * 100 >= chance) { await wait(10); await B.say('Die Attacke ging daneben!'); return; }
    }
    if (move.cat === 'status') {
      await B.playAnim(move, side);
      for (const ef of move.effects) await B.applyEffect(ef, side, move, 0, true);
      return;
    }
    const ohko = move.effects.some(e => e.k === 'ohko');      // besiegt jeden Gegner mit einem Schlag (auch gegen Typ-Immunität)
    const f = ohko ? 1 : move.type ? Data.typeFactor(move.type, Mon.types(D)) : 1, wasHurt = !!Mon.hurtForm(D);
    if (f === 0) { await wait(10); await B.say('Es hat keine Wirkung auf ' + B.nm(o) + '...'); return; }
    const crit = !ohko && Math.random() < (move.effects.some(e => e.k === 'crit') ? 0.25 : 0.0625);
    const dmg = ohko ? D.hp : Math.min(D.hp, B.calcDamage(side, move, crit));
    await B.playAnim(move, side);
    Sound.sfx(f > 1 ? 'hit_super' : f < 1 ? 'hit_weak' : 'hit');
    await B.blink(o); D.hp -= dmg; await B.hpAnim(o);
    if (!wasHurt && Mon.hurtForm(D)) await B.crack(o);         // z.B. FLASCHI bekommt einen Riss und wird zum Wasser-Typ
    if (crit) await B.say('Volltreffer!'); if (ohko) await B.say('Ein K.-o.-Schlag!');
    if (f > 1) await B.say('Das ist sehr effektiv!'); else if (f < 1) await B.say('Das ist nicht sehr effektiv...');
    if (D.status === 'freeze' && Data.type(move.type).thaws && D.hp > 0) { D.status = ''; await B.say(B.nm(o) + ' ist aufgetaut!'); }
    for (const ef of move.effects) await B.applyEffect(ef, side, move, dmg, false);
    // Typ-Schwäche mit Folgen (DB.types[].hitStatus): z.B. PLASTIK fängt bei Feuer-Treffern Feuer und zerbröselt bei Wasser-Treffern zu Mikroplastik.
    if (D.hp > 0 && !D.status && move.type) {
      const ty = Mon.types(D);
      for (const t of ty) {
        const h = (Data.type(t).hitStatus || []).find(x => x.type === move.type); if (!h || !STATUS[h.status] || ty.some(x => (Data.type(x).immune || []).includes(h.status))) continue;
        D.status = h.status; Sound.sfx(h.status === 'burn' ? 'burn' : 'stat_down');
        await B.say(B.nm(o) + (h.status === 'burn' ? ' fängt Feuer! Es brennt!' : h.status === 'micro' ? ' weicht auf und zerbröselt zu Mikroplastik!' : ' ist jetzt ' + STATUS[h.status].name + '!')); break;
      }
    }
  },
  // Wendet einen Zusatzeffekt an. primary = Effekt einer Statusattacke (Fehlschlag wird gemeldet).
  async applyEffect(ef, side, move, dmg, primary) {
    const B = Battle, tSide = (ef.target || (ef.k === 'heal' ? 'self' : move.target === 'self' ? 'self' : 'enemy')) === 'self' ? side : B.other(side);
    const T = B.mon(tSide), ts = B.st(tSide), U_ = B.mon(side), tn = B.nm(tSide);
    if (ef.chance != null && ef.chance < 100 && Math.random() * 100 >= ef.chance) return;
    if (ef.k === 'status') {
      if (T.hp <= 0) return; const types = Mon.types(T);
      const immune = types.some(t => (Data.type(t).immune || []).includes(ef.status));   // z.B. Feuer-Typen brennen nicht (DB.types[].immune)
      if (T.status || immune || !STATUS[ef.status]) { if (primary) await B.say('Es hat keine Wirkung...'); return; }
      const sd = STATUS[ef.status]; if (sd.once) { if (B.onceSt.has(T)) { if (primary) await B.say(tn + ' lässt sich nicht noch einmal einschüchtern!'); return; } B.onceSt.add(T); }
      T.status = ef.status; if (ef.status === 'sleep') T.sleep = U.randInt(2, 4); else if (sd.turns) T.sleep = sd.turns; else if (sd.volatile) T.sleep = U.randInt(3, 5);
      Sound.sfx(ef.status === 'poison' ? 'poison' : ef.status === 'burn' ? 'burn' : ef.status === 'sleep' ? 'sleep' : 'stat_down');
      await B.say(tn + ({ poison: ' wurde vergiftet!', burn: ' erleidet Verbrennungen!', para: ' ist paralysiert! Es kann eventuell nicht angreifen!', sleep: ' ist eingeschlafen!', freeze: ' wurde eingefroren!', blind: ' wird geblendet! Seine Attacken gehen oft daneben!', fear: ' bekommt es mit der Angst zu tun!', shake: ' erzittert! Es kann drei Runden nicht angreifen!', micro: ' zerbröselt zu Mikroplastik!' })[ef.status] || ' ist jetzt ' + ((STATUS[ef.status] || {}).name || ef.status) + '!');
    } else if (ef.k === 'stat') {
      if (T.hp <= 0) return; const cur = ts.stages[ef.stat]; if (cur == null) return; const n = ef.stages | 0;
      const nv = U.clamp(cur + n, -6, 6);
      if (nv === cur) { if (primary) await B.say(STAT_NAME[ef.stat] + ' von ' + tn + ' kann nicht weiter ' + (n > 0 ? 'steigen!' : 'sinken!')); return; }
      ts.stages[ef.stat] = nv; Sound.sfx(n > 0 ? 'stat_up' : 'stat_down'); await B.runAnim(n > 0 ? 'buff' : 'debuff', tSide);
      await B.say(STAT_NAME[ef.stat] + ' von ' + tn + (n > 0 ? ' steigt' : ' sinkt') + (Math.abs(n) > 2 ? ' gewaltig!' : Math.abs(n) > 1 ? ' stark!' : '!'));
    } else if (ef.k === 'confuse') {
      if (T.hp <= 0) return; if (ts.confuse > 0) { if (primary) await B.say(tn + ' ist bereits verwirrt!'); return; }
      ts.confuse = U.randInt(2, 4); await B.say(tn + ' ist verwirrt!');
    } else if (ef.k === 'flinch') { if (T.hp > 0 && !ts.moved) ts.flinch = true; }
    else if (ef.k === 'heal') {
      const max = Mon.maxHp(U_); if (U_.hp >= max) { if (primary) await B.say('Die LP von ' + B.nm(side) + ' sind bereits voll!'); return; }
      U_.hp = Math.min(max, U_.hp + Math.max(1, Math.floor(max * (ef.pct || 50) / 100))); Sound.sfx('heal_tick'); await B.hpAnim(side); await B.say(B.nm(side) + ' erholt sich!');
    } else if (ef.k === 'drain') {
      if (dmg <= 0 || U_.hp <= 0) return; U_.hp = Math.min(Mon.maxHp(U_), U_.hp + Math.max(1, Math.floor(dmg * (ef.pct || 50) / 100))); await B.hpAnim(side); await B.say(B.nm(side) + ' saugt Energie ab!');
    } else if (ef.k === 'recoil') {
      if (dmg <= 0 || U_.hp <= 0) return; U_.hp = Math.max(0, U_.hp - Math.max(1, Math.floor(dmg * (ef.pct || 25) / 100))); await B.hpAnim(side); await B.say(B.nm(side) + ' wird vom Rückstoss getroffen!');
    }
  },
  async endOfTurn() {
    const B = Battle;
    for (const side of ['p', 'e']) {
      const m = B.mon(side); if (!Mon.alive(m)) continue;
      if (m.status === 'poison' || m.status === 'burn' || m.status === 'micro') {
        const d = Math.max(1, Math.floor(Mon.maxHp(m) / (m.status === 'burn' ? 16 : 8)));
        Sound.sfx(m.status === 'poison' ? 'poison' : m.status === 'burn' ? 'burn' : 'rock'); await B.blink(side); m.hp = Math.max(0, m.hp - d); await B.hpAnim(side);
        await B.say(B.nm(side) + (m.status === 'poison' ? ' leidet unter der Vergiftung!' : m.status === 'burn' ? ' leidet unter der Verbrennung!' : ' zerbröselt weiter zu Mikroplastik!'));
      }
    }
  },

  // --- Besiegte Monster, EP, Wechsel -------------------------------------------
  async resolveFaints() {
    const B = Battle, v = B.v, tr = B.cfg.trainer;
    // Platzende Monster (Monster.burst): statt besiegt zu sein, verwandeln sie sich einmal pro Kampf in eine andere Art mit halben LP.
    for (const s of ['e', 'p']) { const m = B.mon(s), to = Mon.sp(m).burst; if (!Mon.alive(m) && to && Data.hasMon(to) && !m.burstFrom) await B.burst(s, to); }
    if (!Mon.alive(B.E())) {
      const E = B.E(), enm = B.nm('e');
      await B.faintAnim('e'); await B.sayWait(enm + ' wurde besiegt!');
      const lastFoe = !B.foes.some(Mon.alive);
      if (lastFoe && Mon.alive(B.P())) Sound.playSong((DB.meta.songs || {}).victory);
      await B.giveExp(E);
      if (lastFoe) {
        if (!G.party.some(Mon.alive)) return await B.lose();
        if (tr) {
          v.eKind = 'trainer'; v.eHud = false; v.eHide = false; v.eSink = 0; v.eScale = 1;
          for (let i = 16; i >= 0; i--) { v.eX = i * 5; await frame(); }
          await B.sayWait('{PLAYER} besiegt ' + (tr.cls ? tr.cls + ' ' : '') + tr.name + '!');
          if (tr.defeat) await B.sayWait(tr.defeat);
          const money = Math.round((tr.reward | 0) * (Game.diff().money || 1)); if (money > 0) { Game.addMoney(money); Sound.sfx('buy'); await B.sayWait('{PLAYER} gewinnt $' + money + '!'); }
        }
        await B.evolutions();
        return 'win';
      }
      // Nächstes gegnerisches Monster
      B.ei = B.foes.findIndex(Mon.alive); B.es = B.newSide(); B.part = {}; B.part[B.pi] = true;
      const next = B.E();
      if (Mon.alive(B.P()) && G.party.filter(Mon.alive).length > 1) {
        if (await UI.ask((tr.cls ? tr.cls + ' ' : '') + tr.name + ' setzt als Nächstes ' + Mon.name(next) + ' ein. Animora wechseln?', true)) {
          const to = await Menus.party({ mode: 'battle', cur: B.pi }); if (to >= 0) await B.switchTo(to, true);
        }
      }
      v.eHp = next.hp; v.eSink = 0; v.eHide = false;
      await UI.say((tr.cls ? tr.cls + ' ' : '') + tr.name + ' setzt ' + Mon.name(next) + ' ein!', { keep: true, wait: false });
      await B.appear('e');
    }
    if (!Mon.alive(B.P())) {
      await B.faintAnim('p'); await B.sayWait(B.nm('p') + ' wurde besiegt!');
      if (!G.party.some(Mon.alive)) return await B.lose();
      for (;;) {
        if (B.cfg.kind === 'wild' && !(await UI.ask('Nächstes Animora einsetzen?'))) { const r = await B.tryFlee(false, true); if (r) return r; }
        const to = await Menus.party({ mode: 'battle', cur: B.pi, forced: true });
        if (to >= 0) { await B.switchTo(to, true); break; }
      }
    }
    return null;
  },
  // Ein Monster platzt auf: Art wechselt (z.B. Müllsack -> Müll), halbe LP, der Kampf geht weiter.
  async burst(side, to) {
    const B = Battle, v = B.v, m = B.mon(side), e = side === 'e', X = e ? 'eX' : 'pX', S = e ? 'eScale' : 'pScale', p = B.pos(side);
    const old = B.nm(side), was = { species: m.species, level: m.level };
    await UI.say(old + ' bläht sich auf...', { keep: true, wait: false });
    Sound.sfx('shake'); for (let i = 0; i < 36; i++) { v[X] = (i & 2 ? 1 : -1) * (1 + (i >> 4)); v[S] = 1 + i * 0.007; await frame(); }
    v[X] = 0; Sound.sfx('snap'); Gfx.invert = true; await wait(3); Gfx.invert = false; v.shake = 10;
    m.burstFrom = { species: m.species, moves: m.moves }; m.species = to; m.status = '';
    if (e) { m.moves = Mon.create(to, m.level).moves; B.es = B.newSide(); Mon.see(to); } else B.ps = B.newSide();
    v[S] = 0.4;
    const fly = B.fx(44, k => {                                  // der Inhalt fliegt in alle Richtungen
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2 + 0.3, sp = 1.1 + (i % 3) * 0.5, x = Math.round(p.x + Math.cos(a) * k * sp), y = Math.round(p.y - 6 + Math.sin(a) * k * sp * 0.6 - k * 0.8 + k * k * 0.035);
        if (i % 3 === 0) { Gfx.rect(x, y, 4, 6, 3); Gfx.rect(x + 1, y + 1, 2, 4, 1); Gfx.rect(x + 1, y + 1, 1, 1, 0); }      // Dose
        else if (i % 3 === 1) { Gfx.rect(x, y + 1, 6, 1, 3); Gfx.rect(x, y, 1, 3, 3); Gfx.rect(x + 5, y, 1, 3, 3); }          // Knochen
        else { Gfx.rect(x, y, 3, 3, 3); Gfx.rect(x + 1, y + 1, 1, 1, 2); }                                                  // Krümel
      }
    });
    for (let i = 1; i <= 6; i++) { v[S] = 0.4 + i * 0.1; await wait(3); }
    await fly;
    m.hp = Math.max(1, Math.floor(Mon.maxHp(m) / 2)); Sound.sfx('heal_tick'); await B.hpAnim(side);
    await B.sayWait(old + ' ist geplatzt!');
    await B.sayWait('Aus dem Inneren kommt ' + Mon.sp(m).name + ' zum Vorschein!');
    if (e && Mon.alive(B.P())) await B.giveExp(was);
  },
  // Ein Monster wechselt durch den ersten Treffer in seine beschädigte Form (Monster.hurt): kurzer Effekt und Meldung.
  async crack(side) {
    const B = Battle, m = B.mon(side), h = Mon.sp(m).hurt, p = B.pos(side); Sound.sfx('snap'); B.v.shake = 6;
    await B.fx(22, k => { for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, r = 4 + k * 0.9; Gfx.rect(Math.round(p.x + Math.cos(a) * r), Math.round(p.y - 4 + Math.sin(a) * r * 0.7 + k * k * 0.03), 2, 3, 3); Gfx.rect(Math.round(p.x + Math.cos(a) * r), Math.round(p.y - 5 + Math.sin(a) * r * 0.7 + k * k * 0.03), 1, 1, 1); } let x = p.x - 6, y = p.y - 14; for (let i = 0; i < Math.min(6, k >> 1); i++) { const nx = x + (i & 1 ? 5 : -3), ny = y + 5; Gfx.line(x, y, nx, ny, 3); x = nx; y = ny; } });
    await B.sayWait((h.text || '{NAME} ist beschädigt und verändert sich!').replace('{NAME}', B.nm(side)).replace('{TYP}', h.types.map(t => Data.type(t).name.toUpperCase()).join('/')));
  },
  // Nach dem Kampf nehmen geplatzte Monster des Spielers wieder ihre ursprüngliche Gestalt an.
  unburst() { for (const m of G.party) if (m && m.burstFrom) { m.species = m.burstFrom.species; delete m.burstFrom; m.hp = Math.min(m.hp, Mon.maxHp(m)); } },
  async lose() {
    await Battle.sayWait('{PLAYER} hat kein kampffähiges Animora mehr!');
    await Battle.sayWait('{PLAYER} wird schwarz vor Augen...');
    return 'lose';
  },
  async giveExp(E) {
    const B = Battle, sp = Mon.sp(E), ids = Object.keys(B.part).map(Number).filter(i => Mon.alive(G.party[i]));
    if (!ids.length) return;
    const each = Math.max(1, Math.floor(Math.floor(sp.expYield * E.level / 5 * (B.cfg.trainer ? 1.5 : 1) * (Game.diff().exp || 1)) / ids.length));
    for (const i of ids) {
      const m = G.party[i]; if (m.level >= MAX_LEVEL) continue;
      await B.sayWait(Mon.name(m) + ' erhält ' + each + ' EP!');
      const ups = Mon.addExp(m, each);
      if (i === B.pi) { if (ups.length) { Sound.sfx('exp'); await B.expAnim(1); B.v.expShow = 0; } await B.expAnim(Mon.expFrac(m)); B.v.pHp = m.hp; }
      for (const up of ups) await B.levelUp(m, up);
      if (ups.length && !B.levelled.includes(m)) B.levelled.push(m);
    }
    B.part = {}; B.part[B.pi] = true;
  },
  async expAnim(to) { const v = Battle.v; while (Math.abs(v.expShow - to) > 0.02) { v.expShow += Math.sign(to - v.expShow) * 0.03; await frame(); } v.expShow = to; },
  async levelUp(m, up) {
    const d = Sound.jingle('j_levelup');
    await UI.say(Mon.name(m) + ' erreicht Level ' + up.level + '!', { keep: true, auto: Math.max(50, d * 60) });
    const l = UI.push({ draw() { Gfx.box(56, 16, 104, 80); ['hp', 'atk', 'def', 'spc', 'spd'].forEach((k, i) => { Gfx.text(STAT_LABEL[k], 64, 26 + i * 12); Gfx.textR('+' + (up.after[k] - up.before[k]), 124, 26 + i * 12, 2); Gfx.textR(up.after[k], 152, 26 + i * 12); }); } });
    await UI.waitPress(false); UI.pop(l);
    for (const mv of up.learn) await Menus.learnMove(m, mv);
  },
  async evolutions() {
    Battle.unburst();
    for (const m of Battle.levelled) { if (!Mon.alive(m)) continue; const e = Mon.evolution(m, { kind: 'level' }); if (e) await Menus.evolve(m, e.to); }
    Battle.levelled = [];
  },
  async switchTo(to, silent) {
    const B = Battle, v = B.v;
    if (!silent && Mon.alive(B.P())) { await UI.say(Mon.name(B.P()) + ', komm zurück!', { keep: true, wait: false }); for (let i = 0; i < 4; i++) { v.pScale = 1 - (i + 1) / 4; await wait(3); } }
    B.pi = to; B.ps = B.newSide(); B.part[to] = true; v.pHp = B.P().hp; v.pSink = 0; v.pHide = false; v.expShow = Mon.expFrac(B.P()); B.lastMove = 0;
    await UI.say('Los, ' + Mon.name(B.P()) + '!', { keep: true, wait: false });
    await B.appear('p');
  },
  async useItem(act) {
    const B = Battle, m = G.party[act.target], r = Bag.useOnMon(act.item, m);
    await B.say('{PLAYER} setzt ' + act.item.name + ' ein!');
    if (r.ok) { Bag.remove(act.item.id, 1); Sound.sfx('heal_tick'); if (act.target === B.pi) await B.hpAnim('p'); }
    await B.say(r.msg);
  },
  async tryFlee(sure, silentFail) {
    const B = Battle, ps = B.speed('p'), es = Math.max(1, B.speed('e')); B.fleeTries++;
    const chance = sure || ps >= es ? 1 : 0.35 * ps / es + 0.25 + 0.15 * B.fleeTries;
    if (Math.random() < chance) { Sound.sfx('flee'); await B.sayWait('Du bist entkommen!'); return 'flee'; }
    await B.sayWait('Die Flucht ist gescheitert!'); return null;
  },

  // --- Hundeleinen-Fangsystem --------------------------------------------------
  // Fangchance P = Fangrate der Art x Leinenstärke x LP-Faktor x Statusbonus / 255.
  catchChance(E, item) {
    const max = Mon.maxHp(E), power = +item.leash || 1;
    if (power >= 255) return 1;
    const hpF = (3 * max - 2 * E.hp) / (3 * max);                       // volle LP: 1/3, fast besiegt: ~1
    const st = E.status === 'sleep' || E.status === 'freeze' ? 2 : E.status ? 1.5 : 1;
    return U.clamp(Mon.sp(E).catchRate * power * hpF * st / 255 * (Game.diff().catch || 1) * (Battle.active && Battle.bait > 1 ? Battle.bait : 1), 0, 1);
  },
  // Leckerli: macht das wilde Monster zutraulich – die nächste Leine hält besser (Item.bait = Faktor).
  async useBait(item) {
    const B = Battle, E = B.E(); Bag.remove(item.id, 1); B.bait = Math.max(B.bait || 1, +item.bait || 1.5);
    await B.say('{PLAYER} wirft ' + item.name + '!'); Sound.sfx('heal_tick'); for (const o of [3, 5, 6, 5, 3, 0, 2, 3, 2, 0]) { B.v.eY = -o; await wait(3); }
    await B.sayWait(B.nm('e') + ' schnuppert, schmatzt und wird zutraulich. Die nächste Leine hält besser!');
  },
  async tryCatch(item) {
    const B = Battle, v = B.v, E = B.E();
    Bag.remove(item.id, 1);
    await UI.say('{PLAYER} wirft die ' + item.name + ' aus!', { keep: true, wait: false });
    const P = B.catchChance(E, item), step = Math.pow(P, 1 / 3); B.bait = 0;      // das Leckerli wirkt nur für einen Wurf
    let tugs = 0; while (tugs < 3 && Math.random() < step) tugs++;
    const caught = tugs === 3;
    // 1) Die Schlaufe wirbelt im Bogen zum Monster
    const L = v.leash = { t: 0, sag: 0, on: false, wig: 0, broken: 0, style: B.leashStyle(item), spin: 0, click: 0, taut: 0 };
    Sound.sfx('throw');
    for (let i = 1; i <= 22; i++) { L.t = i / 22; L.spin = i; L.sag = 10 * Math.sin(Math.PI * L.t); await frame(); }
    // 2) Die Schlaufe zieht sich zu, der Karabiner rastet am Halsband ein
    L.on = true; L.sag = 9; Sound.sfx('catch_click');
    for (let i = 1; i <= 22; i++) { L.click = i; v.eY = i < 6 ? -2 : 0; await frame(); }
    L.click = 0;
    // 3) Das Monster zerrt an der Leine
    for (let n = 0; n < (caught ? 3 : tugs + 1); n++) {
      if (!caught && n === tugs) break;
      Sound.sfx('shake');
      for (let i = 0; i < 26; i++) { const k = Math.sin(i / 26 * Math.PI * 4); v.eX = Math.round(Math.abs(k) * 6); v.eY = (i & 4) ? -1 : 0; L.taut = Math.abs(k); L.sag = 9 - L.taut * 8; L.wig = i; await frame(); }
      v.eX = 0; v.eY = 0; L.sag = 9; L.taut = 0; L.wig = 0; L.knots = n + 1; await wait(24);
    }
    if (!caught) {
      Sound.sfx('snap'); for (let i = 1; i <= 22; i++) { L.broken = i; v.eX = i < 8 ? (i & 1 ? 3 : -3) : 0; await frame(); }
      v.leash = null; v.eX = 0;
      await B.sayWait(['Mist! Das Animora hat die Leine sofort abgeschüttelt!', 'Oh nein! Es hat sich losgerissen!', 'Argh! Fast hätte es geklappt!'][Math.min(2, tugs)]);
      return null;
    }
    L.sag = 6; L.star = 0; Sound.sfx('catch_click');
    const d = Sound.jingle('j_catch');
    for (let i = 0; i < 48; i++) { L.star = i; L.sag = 6 + Math.sin(i / 7) * 2; v.eY = i < 24 ? -Math.round(Math.abs(Math.sin(i / 12 * Math.PI)) * 4) : 0; await frame(); }
    v.eY = 0;
    await UI.say('Geschafft! ' + Mon.name(E) + ' wurde angeleint!', { keep: true, auto: Math.max(70, d * 60) });
    delete E.burstFrom;                                         // ein geplatztes Monster bleibt in seiner neuen Gestalt
    const isNew = !G.caught[E.species];
    if (isNew) { Mon.own(E.species); if (!DB.meta.dexFlag || Game.flag(DB.meta.dexFlag)) await B.sayWait('Die Daten von ' + Mon.sp(E).name + ' wurden im Lexikon gespeichert.'); }
    E.ot = G.name;
    await Menus.nickname(E);
    if (Mon.give(E) === 'storage') await B.sayWait(Mon.name(E) + ' wurde in den Animora-Speicher gebracht.');
    else await B.sayWait(Mon.name(E) + ' gehört jetzt zu deinem Team!');
    v.leash = null;
    return 'caught';
  },

  // --- Animationen -------------------------------------------------------------
  pos(side) { return side === 'p' ? { x: 36, y: 70 } : { x: 124, y: 30 }; },
  // Zeichnet einen Effekt für ticks Ticks; draw(t) mit t = 0..ticks-1.
  async fx(ticks, draw) { const f = { t: 0, draw: draw, pal: Battle.animPal }; Battle.v.fx.push(f); for (let i = 0; i < ticks; i++) { f.t = i; await frame(); } const k = Battle.v.fx.indexOf(f); if (k >= 0) Battle.v.fx.splice(k, 1); },
  // Treffer: das Monster blinkt und wird kurz zurückgestossen.
  async blink(side) {
    const v = Battle.v, k = side === 'p' ? 'pHide' : 'eHide', x = side === 'p' ? 'pX' : 'eX', f = side === 'p' ? 'pFlash' : 'eFlash', d = side === 'p' ? -1 : 1;
    v[side === 'p' ? 'pOuch' : 'eOuch'] = 70; v[f] = 5; v[x] = d * 5; await wait(5);                       // weiss aufblitzen, verzogenes Gesicht
    for (let i = 0; i < 3; i++) { v[k] = true; v[x] = d * (3 - i); await wait(4); v[k] = false; await wait(4); } v[x] = 0;
  },
  async hpAnim(side) {
    const v = Battle.v, k = side === 'p' ? 'pHp' : 'eHp', m = Battle.mon(side), step = Math.max(1, Math.ceil(Mon.maxHp(m) / 60));
    while (v[k] !== m.hp) { v[k] += U.clamp(m.hp - v[k], -step, step); await frame(); }
    await wait(8);
  },
  async faintAnim(side) { const v = Battle.v, k = side === 'p' ? 'pSink' : 'eSink'; Sound.sfx('faint'); for (let i = 1; i <= 14; i++) { v[k] = i * 4; await frame(); } v[side === 'p' ? 'pKind' : 'eKind'] = 'none'; v[side === 'p' ? 'pHud' : 'eHud'] = false; v[k] = 0; },
  async appear(side) {
    const v = Battle.v, ks = side === 'p' ? 'pScale' : 'eScale';
    if (side === 'e') Mon.see(Battle.E().species);
    v[side === 'p' ? 'pKind' : 'eKind'] = 'mon'; v[side === 'p' ? 'pHp' : 'eHp'] = Battle.mon(side).hp; Sound.sfx('confirm');
    for (let i = 1; i <= 4; i++) { v[ks] = i / 4; await wait(4); }
    v[side === 'p' ? 'pHud' : 'eHud'] = true; await wait(16);
  },
  async playAnim(move, side) {
    const v = Battle.v, a = side === 'p' ? 'pAtk' : 'eAtk', y = side === 'p' ? 'pY' : 'eY', sp = Mon.sp(Battle.mon(side)).sprites || {};
    const has = !!(DB.sprites[sp.frontAtk] || DB.sprites[sp.backAtk]);      // eigenes Angriffsbild (z.B. BODENLOS: das Monster schnellt aus dem Loch)
    if (has) { v[a] = true; Sound.sfx('exclaim'); for (const o of [3, 5, 6, 5, 3, 1, 0]) { v[y] = -o; await wait(2); } await wait(6); }
    else { const q = side === 'p' ? 'pSq' : 'eSq'; for (const [o, z] of [[0, -3], [0, -4], [2, 2], [4, 4], [5, 3], [4, 1], [2, 0], [0, -2], [0, 0]]) { v[y] = -o; v[q] = z; await wait(2); } }  // ducken, hochschnellen, landen
    Sound.sfx(move.sfx || 'hit'); await Battle.runAnim(move.anim || 'hit', move.target === 'self' ? side : Battle.other(side), side);
    if (has) { await wait(10); v[a] = false; }
  },
  async runAnim(name, tSide, uSide) {
    const a = Battle.ANIMS[name] || Battle.ANIMS.hit; Battle.animPal = Opt.hd !== false ? Battle.ANIM_COLORS[Battle.ANIMS[name] ? name : 'hit'] || null : null;
    try { await a(Battle.pos(tSide), tSide, uSide || tSide); } catch (e) { /* Animation darf den Kampf nie stoppen */ } finally { Battle.animPal = null; }
  },
  // Farben der Kampfanimationen im Modus FARBIG (Stufen 0 hell .. 3 kräftig, wie Gfx.css): Feuer orange, Wasser blau, Blatt grün …
  ANIM_COLORS: {
    hit: ['#ffffff', '#fff4b0', '#ffd040', '#f08020'], punch: ['#ffffff', '#fff4b0', '#ffd040', '#f06020'], slash: ['#ffffff', '#e8f0ff', '#b8c8e8', '#4a5a8a'],
    bite: ['#ffffff', '#f0f0f4', '#c8c8d4', '#5a5a70'], fire: ['#fff8c0', '#ffd040', '#ff9030', '#e8401c'], water: ['#ffffff', '#78c8f8', '#4aa0e8', '#1e5ab8'],
    leaf: ['#ffffff', '#90d860', '#58a840', '#2a6a28'], spark: ['#ffffff', '#fff8a0', '#f8e040', '#f0b000'], rock: ['#ffffff', '#d8c8b0', '#a08868', '#5a4630'],
    wind: ['#ffffff', '#e0f4f0', '#b0dcd0', '#4a8a80'], poison: ['#ffffff', '#e0b8f0', '#b070d8', '#6a2a98'], ice: ['#ffffff', '#e0f6ff', '#a8dcf8', '#3a88c8'],
    ghost: ['#ffffff', '#e0d0ff', '#a890e0', '#5a3a98'], psy: ['#ffffff', '#ffd0f0', '#f090d0', '#b03a98'], bug: ['#ffffff', '#e0f0a0', '#a8c848', '#5a7a1a'],
    dust: ['#ffffff', '#f0e4cc', '#c8b090', '#7a6448'], buff: ['#ffffff', '#ffe0c0', '#f8a060', '#e05a2a'], debuff: ['#ffffff', '#d0e0ff', '#90a8e0', '#3a58a8'],
    heal: ['#ffffff', '#d8ffe0', '#90e8a8', '#38a860'], sleep: ['#ffffff', '#e0e0ff', '#a8a8e8', '#5a5ab0'], paper: ['#ffffff', '#f8f8f0', '#d8d8cc', '#6a6a60'],
    glitter: ['#ffffff', '#fff4c0', '#ffe070', '#e8a820'], goo: ['#ffffff', '#b8b8f0', '#7a7ad8', '#3a3a98'], bag: ['#ffffff', '#c8d0e0', '#8090b0', '#3a4660'],
    hole: ['#ffffff', '#d8c0a0', '#9a7a58', '#3a2a1a'], claw: ['#ffffff', '#ffd0c0', '#f07a5a', '#a02a2a'], crown: ['#ffffff', '#fff8b0', '#ffe050', '#e0a010'],
    status: ['#ffffff', '#e8d8f8', '#b898e0', '#6a4a9a']
  },
  star(x, y, r, shade) { Gfx.line(x - r, y, x + r, y, shade); Gfx.line(x, y - r, x, y + r, shade); Gfx.line(x - r + 2, y - r + 2, x + r - 2, y + r - 2, shade); Gfx.line(x - r + 2, y + r - 2, x + r - 2, y - r + 2, shade); },
  async lunge(side) { const v = Battle.v, k = side === 'p' ? 'pX' : 'eX', s = side === 'p' ? 1 : -1; for (const o of [3, 7, 10, 7, 3, 0]) { v[k] = o * s; await wait(2); } },
  // Kampfanimationen: Funktion(Zielposition, Zielseite, Anwenderseite). Neue Einträge erscheinen automatisch im Attacken-Editor.
  ANIMS: {
    hit: async (p, t, u) => { if (u !== t) await Battle.lunge(u); await Battle.fx(8, k => Battle.star(p.x, p.y, 4 + k, 3)); },
    punch: async (p, t, u) => { if (u !== t) await Battle.lunge(u); Battle.v.shake = 8; await Battle.fx(12, k => { Battle.star(p.x, p.y, 6 + k, 3); Gfx.rect(p.x - 3, p.y - 3, 6, 6, 0); }); },
    slash: async p => { await Battle.fx(14, k => { for (let i = 0; i < 3; i++) { const o = i * 7 - 7, n = Math.min(22, k * 3); Gfx.line(p.x + 12 + o, p.y - 14, p.x + 12 + o - n, p.y - 14 + n, 3); Gfx.line(p.x + 13 + o, p.y - 14, p.x + 13 + o - n, p.y - 14 + n, 0); } }); },
    bite: async p => { await Battle.fx(16, k => { const g = Math.max(0, 12 - k * 2); for (let i = 0; i < 5; i++) { const x = p.x - 14 + i * 7; Gfx.line(x, p.y - 16 - g + 16, x + 3, p.y - 8 - g + 16, 3); Gfx.line(x + 3, p.y - 8 - g + 16, x + 6, p.y - 16 - g + 16, 3); Gfx.line(x, p.y + 16 + g - 16, x + 3, p.y + 8 + g - 16, 3); Gfx.line(x + 3, p.y + 8 + g - 16, x + 6, p.y + 16 + g - 16, 3); } }); },
    fire: async p => { await Battle.fx(30, k => { for (let i = 0; i < 6; i++) { const x = p.x - 15 + i * 6 + ((k >> 1) & 1), h = 6 + ((k * 3 + i * 5) % 14), y = p.y + 16 - h; Gfx.rect(x, y + 2, 4, h - 2, 3); Gfx.rect(x + 1, y, 2, h, 3); Gfx.rect(x + 1, y + 4, 2, Math.max(0, h - 5), i & 1 ? 1 : 0); } }); },
    water: async (p, t, u) => { const s = Battle.pos(u); await Battle.fx(14, k => { for (let i = 0; i < 4; i++) { const f = U.clamp((k - i * 2) / 10, 0, 1), x = s.x + (p.x - s.x) * f, y = s.y + (p.y - s.y) * f - Math.sin(f * Math.PI) * 10; Gfx.rect(x - 2, y - 2, 5, 5, 3); Gfx.rect(x - 1, y - 1, 3, 3, 1); Gfx.rect(x - 1, y - 1, 1, 1, 0); } }); await Battle.fx(12, k => { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 4 + k * 1.6; Gfx.rect(p.x + Math.cos(a) * r - 1, p.y + Math.sin(a) * r * 0.7 - 1, 3, 3, i & 1 ? 3 : 2); } }); },
    leaf: async p => { await Battle.fx(26, k => { for (let i = 0; i < 6; i++) { const x = p.x + 26 - ((k * 3 + i * 11) % 52), y = p.y - 18 + ((k * 2 + i * 9) % 36); Gfx.line(x, y, x + 5, y + 3, 3); Gfx.line(x + 1, y - 1, x + 5, y + 1, 2); Gfx.rect(x + 2, y, 2, 2, 1); } }); },
    spark: async p => { for (let n = 0; n < 3; n++) { Gfx.invert = true; await wait(2); Gfx.invert = false; await Battle.fx(7, () => { let x = p.x + (n - 1) * 8, y = p.y - 30; for (let i = 0; i < 6; i++) { const nx = x + (i & 1 ? 7 : -7), ny = y + 8; Gfx.line(x, y, nx, ny, 3); Gfx.line(x + 1, y, nx + 1, ny, 3); x = nx; y = ny; } }); } },
    rock: async p => { await Battle.fx(22, k => { for (let i = 0; i < 3; i++) { const x = p.x - 16 + i * 14, y = Math.min(p.y + 6, p.y - 44 + (k - i * 3) * 5); if (k < i * 3) continue; Gfx.rect(x, y + 2, 10, 6, 3); Gfx.rect(x + 2, y, 6, 10, 3); Gfx.rect(x + 2, y + 2, 5, 4, 1); Gfx.rect(x + 2, y + 2, 2, 2, 0); } }); Battle.v.shake = 6; await wait(6); },
    wind: async p => { await Battle.fx(24, k => { for (let i = 0; i < 5; i++) { const y = p.y - 16 + i * 8, x = p.x + 30 - ((k * 5 + i * 13) % 60); Gfx.rect(x, y, 12, 1, 3); Gfx.rect(x + 3, y + 2, 7, 1, 2); } }); },
    poison: async p => { await Battle.fx(28, k => { for (let i = 0; i < 5; i++) { const x = p.x - 14 + i * 7, y = p.y + 14 - ((k * 2 + i * 7) % 30), r = 2 + (i & 1); Gfx.rect(x - r + 1, y - r, r * 2 - 1, r * 2 + 1, 3); Gfx.rect(x - r, y - r + 1, r * 2 + 1, r * 2 - 1, 3); Gfx.rect(x - r + 1, y - r + 1, r * 2 - 1, r * 2 - 1, 1); } }); },
    ice: async p => { await Battle.fx(26, k => { for (let i = 0; i < 4; i++) { if (k < i * 4) continue; const x = p.x - 15 + i * 10, y = p.y - 10 + (i & 1) * 12, r = Math.min(5, (k - i * 4)); for (let j = 0; j <= r; j++) { Gfx.rect(x - j, y - r + j, j * 2 + 1, 1, j === r ? 3 : 0); Gfx.rect(x - j, y + r - j, j * 2 + 1, 1, 3); } Gfx.line(x, y - r, x - r, y, 3); Gfx.line(x, y - r, x + r, y, 3); } }); },
    ghost: async p => { for (let n = 0; n < 3; n++) { Gfx.invert = true; await Battle.fx(6, k => { const r = 4 + k * 2; Gfx.rect(p.x - r, p.y - r / 2, r * 2, r, 3); }); Gfx.invert = false; await wait(4); } },
    psy: async p => { await Battle.fx(30, k => { for (let n = 0; n < 3; n++) { const r = ((k * 2 + n * 9) % 27) + 3; for (let a = 0; a < 20; a++) { const an = a / 20 * Math.PI * 2; Gfx.rect(p.x + Math.cos(an) * r, p.y + Math.sin(an) * r * 0.8, 2, 2, n & 1 ? 2 : 3); } } }); },
    bug: async p => { await Battle.fx(26, k => { for (let i = 0; i < 9; i++) { const x = p.x + Math.sin(k * 0.5 + i * 2.1) * 16, y = p.y + Math.cos(k * 0.37 + i * 1.3) * 12; Gfx.rect(x, y, 2, 2, 3); Gfx.rect(x + 2, y - 1, 1, 1, 2); } }); },
    dust: async p => { await Battle.fx(24, k => { for (let i = 0; i < 14; i++) { const x = p.x - 22 + ((k * 3 + i * 17) % 44), y = p.y - 12 + ((i * 7 + k) % 26); Gfx.rect(x, y, 2, 1, i & 1 ? 2 : 3); } }); },
    buff: async p => { await Battle.fx(22, k => { for (let i = 0; i < 4; i++) { const x = p.x - 15 + i * 10, y = p.y + 16 - ((k * 2 + i * 5) % 30); Gfx.rect(x, y, 1, 7, 3); Gfx.line(x - 3, y + 3, x, y, 3); Gfx.line(x + 3, y + 3, x, y, 3); } }); },
    debuff: async p => { await Battle.fx(22, k => { for (let i = 0; i < 4; i++) { const x = p.x - 15 + i * 10, y = p.y - 18 + ((k * 2 + i * 5) % 30); Gfx.rect(x, y, 1, 7, 3); Gfx.line(x - 3, y + 4, x, y + 7, 3); Gfx.line(x + 3, y + 4, x, y + 7, 3); } }); },
    heal: async p => { await Battle.fx(30, k => { for (let i = 0; i < 6; i++) { const x = p.x - 16 + ((i * 13) % 32), y = p.y + 14 - ((k + i * 6) % 30); if ((k + i) & 2) { Gfx.rect(x, y - 2, 1, 5, 3); Gfx.rect(x - 2, y, 5, 1, 3); } else Gfx.rect(x, y, 1, 1, 3); } }); },
    sleep: async p => { await Battle.fx(36, k => { for (let i = 0; i < 3; i++) { if (k < i * 8) continue; Gfx.text(i === 2 ? 'Z' : 'z', p.x + 6 + i * 7, p.y - 8 - i * 8 - ((k - i * 8) >> 3), 3); } }); },
    // --- Animationen der neuen Typen ---
    paper: async p => { await Battle.fx(30, k => { for (let i = 0; i < 6; i++) { const x = p.x - 26 + ((k * 3 + i * 19) % 52), y = p.y - 26 + ((k * 2 + i * 11) % 44), f = ((k >> 2) + i) & 1; Gfx.rect(x, y, f ? 7 : 9, f ? 9 : 6, 3); Gfx.rect(x + 1, y + 1, f ? 5 : 7, f ? 7 : 4, 0); Gfx.rect(x + 2, y + 2, f ? 3 : 5, 1, 2); Gfx.rect(x + 2, y + 4, f ? 3 : 4, 1, 2); } }); },
    glitter: async p => { await Battle.fx(30, k => { for (let i = 0; i < 9; i++) { const a = i * 2.4 + k * 0.08, r = 6 + ((i * 7 + k) % 20), x = Math.round(p.x + Math.cos(a) * r), y = Math.round(p.y + Math.sin(a) * r * 0.8), s = ((k + i * 3) % 8) < 4 ? 3 : 1; Gfx.rect(x - s, y, s * 2 + 1, 1, 3); Gfx.rect(x, y - s, 1, s * 2 + 1, 3); Gfx.rect(x, y, 1, 1, 0); } }); Gfx.invert = true; await wait(2); Gfx.invert = false; },
    goo: async p => { await Battle.fx(30, k => { for (let i = 0; i < 5; i++) { const x = p.x - 18 + i * 9, h = Math.min(30, 4 + ((k * 2 + i * 9) % 34)), y = p.y - 22; Gfx.rect(x, y, 6, h, 3); Gfx.rect(x + 1, y, 4, h - 1, 1); Gfx.rect(x + 1, y + 1, 1, Math.max(0, h - 4), 0); Gfx.rect(x - 1, y + h - 3, 8, 4, 3); Gfx.rect(x, y + h - 2, 6, 2, 1); } Gfx.rect(p.x - 22, p.y - 24, 46, 3, 3); }); },
    bag: async p => { await Battle.fx(26, k => { const w = Math.min(34, 8 + k * 2), h = Math.min(30, 6 + k * 2), x = p.x - (w >> 1), y = p.y - 24 + Math.max(0, 14 - k), f = (k >> 2) & 1; Gfx.rect(x, y, w, 1, 3); Gfx.rect(x - 1 + f, y + 1, 1, h, 3); Gfx.rect(x + w - f, y + 1, 1, h, 3); for (let i = 0; i < w; i += 4) Gfx.rect(x + i, y + h + ((i >> 2) + f & 1), 3, 1, 3); for (let i = 3; i < h; i += 6) Gfx.rect(x + 3 + (i % 5), y + i, w - 8, 1, 2); Gfx.rect(x + (w >> 1) - 5, y - 3, 3, 3, 3); Gfx.rect(x + (w >> 1) + 2, y - 3, 3, 3, 3); }); },
    hole: async p => { await Battle.fx(34, k => { const w = k < 12 ? k * 2 : k > 24 ? (34 - k) * 2.4 : 24, h = w * 0.36, y = p.y + 14; for (let j = -h; j <= h; j++) { const ww = Math.round(w * Math.sqrt(Math.max(0, 1 - (j * j) / (h * h || 1)))); Gfx.rect(p.x - ww, Math.round(y + j), ww * 2, 1, 3); } if (k > 8 && k < 28) for (let i = 0; i < 4; i++) { const x = p.x - 12 + i * 8, t = (k * 2 + i * 5) % 16; Gfx.rect(x, y - 4 - t, 2, 3, 3); } }); Battle.v.shake = 6; await wait(6); },
    // Superkante: eine riesige Schere holt aus, saust über den Gegner, schnappt zu – und die geschlossene Schere schlägt von oben zu
    // (Sprites fx_claw_open / fx_claw_shut; ohne sie werden einfache Balken gezeichnet).
    claw: async (p, t, u) => {
      const s = Battle.pos(u), flip = p.x < s.x, d = flip ? -1 : 1, ok = !!(DB.sprites.fx_claw_open && DB.sprites.fx_claw_shut);
      const claw = (open, x, y) => { x = Math.round(x); y = Math.round(y); if (ok) Gfx.spr(open ? 'fx_claw_open' : 'fx_claw_shut', x - 12, y - 12, flip); else { Gfx.rect(x - 10, y - 9, 20, open ? 5 : 8, 3); Gfx.rect(x - 10, y + (open ? 4 : 1), 20, open ? 5 : 8, 3); Gfx.rect(x - d * 10 - 2, y - 9, 5, 18, 3); } };
      const x0 = s.x + d * 6, y0 = s.y - 34, hx = p.x - d * 4, hy = Math.max(13, p.y - 28);
      await Battle.fx(8, k => claw(true, x0, s.y - 22 - k * 1.5));                                                   // 1) offene Schere holt über dem Angreifer aus
      Sound.sfx('throw');
      await Battle.fx(7, k => { const f = (k + 1) / 7, x = x0 + (hx - x0) * f, y = y0 + (hy - y0) * f - Math.sin(f * Math.PI) * 8; for (let i = 1; i <= 3; i++) Gfx.rect(Math.round(x - d * (10 + i * 7)), Math.round(y + (hy < y0 ? i * 3 : -i * 3)), 6, 1, i === 3 ? 1 : 2); claw(true, x, y); });      // 2) sie saust über den Gegner
      Sound.sfx('catch_click');
      await Battle.fx(6, k => { claw(k < 1, hx, hy - (k < 3 ? k : 5 - k)); Battle.star(hx + d * 13, hy, 2 + (k >> 1), 3); });   // 3) Schnapp – die Schere schliesst sich
      await Battle.fx(4, k => { const y = hy + (p.y - 4 - hy) * (k + 1) / 4; Gfx.rect(Math.round(hx - 7), Math.round(hy - 6), 2, Math.round(y - hy), 2); Gfx.rect(Math.round(hx + 6), Math.round(hy - 6), 2, Math.round(y - hy), 1); claw(false, hx, y); });      // 4) ... und schlägt von oben zu
      Sound.sfx('hit_super'); Battle.v.shake = 12;
      await Battle.fx(11, k => {                                                                                         //    Einschlag: Sterne und Schlaglinien, die Schere federt zurück
        claw(false, hx, p.y - 4 - (k < 4 ? 0 : Math.min(8, (k - 3) * 2)));
        Battle.star(p.x + d * 12, p.y + 6, 4 + (k >> 1), 3); Battle.star(p.x - d * 12, p.y + 10, 2 + (k >> 1), 3);
        for (let i = 0; i < 6; i++) { const a = Math.PI * (0.05 + i * 0.18), r0 = 13 + k * 1.5, r1 = r0 + 5; Gfx.line(Math.round(p.x + Math.cos(a) * r0), Math.round(p.y + 6 + Math.sin(a) * r0 * 0.7), Math.round(p.x + Math.cos(a) * r1), Math.round(p.y + 6 + Math.sin(a) * r1 * 0.7), 3); }
      });
    },
    // Kronenblitz (DONRATH): Funken sammeln sich am Anwender, über dem Gegner wächst Zacke um Zacke eine Krone aus Blitzen,
    // dann schlagen aus ihr drei Blitze ein – und die Krone zerfällt.
    crown: async (p, t, u) => {
      const s = Battle.pos(u), cy = Math.max(10, p.y - 32), W = 18, pts = [];
      for (let i = 0; i <= 6; i++) pts.push([p.x - W + i * 6, cy - (i & 1 ? 7 : 0)]);
      const crown = (n, shade) => {
        for (let i = 0; i < Math.min(n, 6); i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; Gfx.line(x0, y0 + 1, x1, y1 + 1, 3); Gfx.line(x0, y0, x1, y1, shade); Gfx.line(x0, y0 - 1, x1, y1 - 1, 3); }
        if (n >= 6) { Gfx.rect(p.x - W, cy + 1, W * 2 + 1, 1, shade); Gfx.rect(p.x - W, cy + 2, W * 2 + 1, 1, 3); for (let i = 1; i < 6; i += 2) Battle.star(pts[i][0], pts[i][1] - 2, 2, 3); }      // Funken auf den Zacken
      };
      await Battle.fx(8, k => { for (let i = 0; i < 4; i++) { const a = k * 0.6 + i * 1.57, r = 14 - k; Gfx.rect(Math.round(s.x + Math.cos(a) * r), Math.round(s.y - 20 + Math.sin(a) * r * 0.6), 2, 2, 3); } });
      await Battle.fx(14, k => crown(k >> 1, (k & 2) ? 0 : 1));
      Gfx.invert = true; await wait(2); Gfx.invert = false;
      Sound.sfx('hit_super'); Battle.v.shake = 10;
      await Battle.fx(14, k => {
        crown(6, k & 1 ? 0 : 1);
        for (const bx of [p.x - 12, p.x, p.x + 12]) {
          let x = bx, y = cy + 3; const end = Math.min(p.y + 14, cy + 3 + (k + 1) * 6);
          while (y < end) { const nx = x + (((y >> 2) & 1) ? 3 : -3), ny = Math.min(end, y + 5); Gfx.line(x - 1, y, nx - 1, ny, 3); Gfx.line(x, y, nx, ny, 0); Gfx.line(x + 1, y, nx + 1, ny, 3); x = nx; y = ny; }
        }
        if (k > 6) { Battle.star(p.x - 12, p.y + 12, 2 + (k - 6), 3); Battle.star(p.x + 12, p.y + 12, 2 + (k - 6), 3); }
      });
      Gfx.invert = true; await wait(2); Gfx.invert = false;
      await Battle.fx(8, k => crown(6 - (k >> 1) * 2, 1));
    },
    status: async p => { await Battle.fx(24, k => { for (let i = 0; i < 4; i++) { const y = p.y - 14 + i * 8; for (let x = -16; x < 16; x += 2) Gfx.rect(p.x + x, y + Math.round(Math.sin((x + k * 2) / 4) * 2), 2, 1, 3); } }); }
  },

  // --- Zeichnen ----------------------------------------------------------------
  hpBar(x, y, hp, max) {
    Gfx.text('LP', x, y - 2, 3); const bx = x + 18;
    Gfx.rect(bx - 1, y, 50, 5, 3); Gfx.rect(bx - 2, y + 1, 52, 3, 3); Gfx.rect(bx, y + 1, 48, 3, 0);
    const w = hp <= 0 ? 0 : Math.max(1, Math.round(48 * hp / Math.max(1, max)));
    if (Opt.hd !== false) { Gfx.ctx.fillStyle = hp * 2 > max ? '#48c050' : hp * 5 > max ? '#f0c030' : '#e04040'; Gfx.ctx.fillRect(bx, y + 1, w, 3); }      // farbig: grün / gelb / rot
    else Gfx.rect(bx, y + 1, w, 3, hp * 5 <= max ? 3 : 2);
  },
  drawMon(side) {
    const v = Battle.v, m = Battle.mon(side), p = side === 'p', kind = p ? v.pKind : v.eKind;
    if (kind === 'none' || (p ? v.pHide : v.eHide)) return;
    let key, base = 1, spc = null; const atk = p ? v.pAtk : v.eAtk;
    if (kind === 'trainer') { key = p ? 'tr_hero_back' : ((Battle.cfg.trainer && Battle.cfg.trainer.sprite) || ''); if (!p && !DB.sprites[key]) { const cs = Data.charset(Battle.cfg.trainer && Battle.cfg.trainer.charset); key = cs ? cs.d[0] : '?'; base = 3; } if (p && !DB.sprites[key]) { const cs = Data.charset(DB.meta.playerCharset); key = cs ? cs.u[0] : '?'; base = 3; } }
    else {
      spc = Mon.sp(m); const sp = spc.sprites; key = p ? Mon.backKey(m) : Mon.frontKey(m); if (p && !DB.sprites[key]) key = Mon.frontKey(m);
      if (atk) { const ak = p && DB.sprites[sp.backAtk] ? sp.backAtk : p && DB.sprites[sp.back] ? '' : sp.frontAtk; if (DB.sprites[ak]) key = ak; }
    }
    // Mimik: getroffen (ouch) bzw. gelegentliches Blinzeln – nur für das unveränderte Vorderbild, wenn die Art solche Bilder hat.
    const ouchT = p ? v.pOuch : v.eOuch, flash = p ? v.pFlash : v.eFlash; if (ouchT > 0) { if (p) v.pOuch--; else v.eOuch--; } if (flash > 0) { if (p) v.pFlash--; else v.eFlash--; }
    if (spc && key === spc.sprites.front && !atk && m.status !== 'sleep') {
      const sp = spc.sprites, weak = m.hp > 0 && m.hp * 4 <= Mon.maxHp(m), bt = (Engine.ticks + (p ? 61 : 0) + (spc.no | 0) * 37) % 190;
      if ((ouchT > 0 || (weak && (Engine.ticks & 32))) && DB.sprites[sp.ouch]) key = sp.ouch; else if ((bt < 7 || (bt > 16 && bt < 21 && (spc.no & 1))) && DB.sprites[sp.blink]) key = sp.blink;
    } else if (spc && key === spc.sprites.front && m.status === 'sleep' && DB.sprites[spc.sprites.blink]) key = spc.sprites.blink;      // schlafend: Augen zu
    if (kind === 'trainer' && p && v.pPose && DB.sprites[key + v.pPose]) key += v.pPose;
    const c = Gfx.mon(key, false, flash > 0 ? 'white' : ''), cw = Gfx.dw(c), ch = Gfx.dh(c); if (p && base === 1 && cw <= 32) base = 2;      // kleine Rückansichten werden 2x gezeichnet; Animoras farbig in 4-facher Auflösung
    const scl = kind === 'mon' ? (p ? v.pScale : v.eScale) : 1, sc = base * scl, sink = p ? v.pSink : v.eSink, sq = kind === 'mon' ? ((p ? v.pSq : v.eSq) | 0) * base : 0;
    let w = cw * sc - sq * 0.7, h = ch * sc + sq, cx = (p ? 36 : 124) + (p ? v.pX : v.eX) + (v.shake ? ((v.shake & 2) ? 2 : -2) : 0), by = (p ? 96 : 50) + ((p ? v.pY : v.eY) | 0);
    if (kind === 'mon' && sink <= 0 && scl > 0.5) {            // Schatten am Boden (wird kleiner, wenn das Monster springt)
      const gy = (p ? 96 : 50), lift = Math.max(0, gy - by), sw = Math.round(cw * sc * 0.36 * (1 - Math.min(0.5, lift / 24)));
      if (!p) { Gfx.rect(cx - sw, gy - 2, sw * 2, 1, 1); Gfx.rect(cx - sw - 2, gy - 1, sw * 2 + 4, 2, 1); Gfx.rect(cx - sw, gy + 1, sw * 2, 1, 1); for (let i = -sw; i < sw; i += 4) Gfx.rect(cx + i, gy - 1 + ((i >> 2) & 1), 2, 1, 2); }
    }
    const calm = !!spc && sink <= 0 && scl === 1 && !atk && !sq && !(p ? v.pX : v.eX) && !(p ? v.pY : v.eY);
    if (calm && m.status !== 'freeze') {          // Leerlauf: atmen, schweben, hüpfen, wackeln; bei wenig LP zittern
      const t = Engine.ticks + (p ? 19 : 0), idle = m.status === 'sleep' ? 'breathe' : Mon.idleOf(spc);
      if (idle === 'hover') by += Math.round(Math.sin(t / 15) * 2) - 2;
      else if (idle === 'hop') { const k = t % 84; if (k < 14) by -= Math.round(Math.sin(k / 14 * Math.PI) * 4); else h -= (Math.floor(t / 30) & 1) * base; }
      else if (idle === 'wobble') { cx += Math.round(Math.sin(t / 13) * 1.4); h -= (Math.floor(t / 26) & 1) * base; }
      else if (idle !== 'none') h -= (Math.floor(t / (m.status === 'sleep' ? 46 : 28)) & 1) * base;
      if (m.hp > 0 && ((m.hp * 5 <= Mon.maxHp(m) && !m.status && (t & 16)) || m.status === 'shake')) cx += (t & 2) ? 1 : -1;
    }
    if (sink > 0) { const vis = Math.max(0, ch - sink / base); Gfx.drawC(c, Math.round(cx - w / 2), Math.round(by - vis * sc), w, vis * sc, 0, 0, cw, vis); }
    else Gfx.drawC(c, Math.round(cx - w / 2), Math.round(by - h), Math.round(w), Math.round(h));
    if (calm) { const hf = Mon.hurtForm(m), fx = Battle.STATUS_FX[m.status] || (hf && hf.fx) || (m.teach ? 'twinkle' : '') || Mon.fxOf(spc); if (fx) Battle.monFx(fx, cx, by, w, ch * sc, p ? 1 : 0); }      // Träger eines Lehr-Gegenstands (Goldband) funkeln
  },
  STATUS_FX: { poison: 'bubble', burn: 'ember', para: 'spark', freeze: 'flake', sleep: 'zzz', blind: 'twinkle', fear: 'drip', shake: 'drip', micro: 'dust' },
  // Dauer-Effekte um ein Monster (MON_FX): cx = Mitte, by = Unterkante, w/h = Grösse des Bildes. Rein dekorativ.
  // Farben der kleinen Kampfeffekte im Modus FARBIG (Stufen 0..3 wie Gfx.css); im Game-Boy-Look die vier Grüntöne.
  FX_COLORS: {
    ember: ['#fffbe0', '#ffe070', '#ffb030', '#f05a1c'], drip: ['#ffffff', '#c8ecff', '#8ccff8', '#3a90e0'], spark: ['#ffffff', '#fff4b0', '#f8e060', '#f8c020'],
    flake: ['#ffffff', '#e8f8ff', '#a8dcf8', '#ffffff'], wisp: ['#ffffff', '#e8d8ff', '#d0b8ff', '#8a5ad8'], twinkle: ['#ffffff', '#fff4b0', '#ffe070', '#f8c030'],
    bubble: ['#ffffff', '#e8c8f8', '#c890e8', '#8a4ab8'], smell: ['#ffffff', '#d8f0a0', '#b0d070', '#7a9a3a'], paper: ['#ffffff', '#f4f4ec', '#d8d8cc', '#7a7a70'],
    leaf: ['#ffffff', '#a8e070', '#68b048', '#3a8a30'], dust: ['#ffffff', '#e8dcc8', '#c8b498', '#8a7660']
  },
  monFx(kind, cx, by, w, h, s) {
    const fc = Opt.hd !== false && Battle.FX_COLORS[kind], keep = Gfx.css; if (fc) Gfx.css = fc;
    try { Battle.monFx2(kind, cx, by, w, h, s); } finally { Gfx.css = keep; }
  },
  monFx2(kind, cx, by, w, h, s) {
    const t = Engine.ticks + s * 41, R = Gfx.rect, top = by - h;
    const ph = (i, per) => (t + i * 23) % per, rnd = (i, per, range) => ((i * 29 + Math.floor((t + i * 23) / per) * 17) % 37) / 37 * range;
    if (kind === 'flies') for (let i = 0; i < 3; i++) {
      const a = t / (9 + i * 2) + i * 2.1, x = Math.round(cx + Math.sin(a) * w * 0.42 + Math.sin(a * 2.7 + i) * 4), y = Math.round(top + h * 0.3 + Math.cos(a * 1.3) * h * 0.26 + Math.sin(a * 3.1) * 3);
      if (DB.sprites.s_fly_a) Gfx.spr((t >> 1) & 1 ? 's_fly_a' : 's_fly_b', x - 2, y - 2); else { R(x, y, 2, 1, 3); R(x + ((t >> 1) & 1), y - 1, 1, 1, 2); }
    }
    else if (kind === 'ember') for (let i = 0; i < 3; i++) { const k = ph(i, 56), x = cx - w * 0.3 + rnd(i, 56, w * 0.6) + Math.sin(k / 5) * 2, y = top + h * 0.5 - k * 0.5; if (k < 40) R(x, y, k < 18 ? 2 : 1, k < 18 ? 2 : 1, k < 28 ? 3 : 2); }
    else if (kind === 'drip') for (let i = 0; i < 2; i++) { const k = ph(i, 64), x = cx - w * 0.3 + rnd(i, 64, w * 0.6), y = top + h * 0.55 + k * 0.6; if (y < by - 1) { R(x, y, 1, 2, 3); R(x, y - 1, 1, 1, 2); } else if (k < 52) R(x - 1, by - 1, 3, 1, 2); }
    else if (kind === 'spark') for (let i = 0; i < 2; i++) { const k = ph(i, 46); if (k < 7) { const x = Math.round(cx - w * 0.4 + rnd(i, 46, w * 0.8)), y = Math.round(top + h * 0.15 + rnd(i + 3, 46, h * 0.6)); Gfx.line(x, y, x + 2, y + 2, 3); Gfx.line(x + 2, y + 2, x, y + 3, 3); Gfx.line(x, y + 3, x + 3, y + 6, 3); } }
    else if (kind === 'flake') for (let i = 0; i < 3; i++) { const k = ph(i, 70), x = Math.round(cx - w * 0.45 + rnd(i, 70, w * 0.9) + Math.sin(k / 9) * 3), y = Math.round(top + k * h / 70); R(x - 1, y, 3, 1, 2); R(x, y - 1, 1, 3, 2); R(x, y, 1, 1, 3); }
    else if (kind === 'wisp') for (let i = 0; i < 2; i++) { const a = t / 22 + i * Math.PI, x = Math.round(cx + Math.cos(a) * w * 0.5), y = Math.round(top + h * 0.45 + Math.sin(a) * h * 0.22 + Math.sin(t / 7 + i) * 2); R(x, y, 2, 3, 3); R(x, y - 1 - ((t >> 3) & 1), 1, 1, 2); R(x + 1, y + 1, 1, 1, 0); }
    else if (kind === 'twinkle') for (let i = 0; i < 3; i++) { const k = ph(i, 40); if (k < 14) { const x = Math.round(cx - w * 0.45 + rnd(i, 40, w * 0.9)), y = Math.round(top + rnd(i + 5, 40, h * 0.8)), r = k < 7 ? 1 + (k >> 2) : 2 - ((k - 7) >> 2); R(x - r, y, r * 2 + 1, 1, 3); R(x, y - r, 1, r * 2 + 1, 3); R(x, y, 1, 1, 0); } }
    else if (kind === 'bubble') for (let i = 0; i < 2; i++) { const k = ph(i, 50), x = Math.round(cx - w * 0.35 + rnd(i, 50, w * 0.7) + Math.sin(k / 6) * 2), y = Math.round(top + h * 0.5 - k * 0.5); if (k < 42) { R(x, y - 1, 2, 1, 3); R(x, y + 2, 2, 1, 3); R(x - 1, y, 1, 2, 3); R(x + 2, y, 1, 2, 3); } else { R(x - 2, y, 1, 1, 3); R(x + 3, y, 1, 1, 3); R(x, y - 2, 1, 1, 3); } }
    else if (kind === 'smell') for (let i = 0; i < 2; i++) { const k = ph(i, 60), x = Math.round(cx - w * 0.25 + i * w * 0.4), y = Math.round(top + 6 - k * 0.25); if (k < 48) for (let j = 0; j < 7; j++) R(x + Math.round(Math.sin((j + k / 4) * 0.9) * 2), y - j, 1, 1, k < 34 ? 2 : 1); }
    else if (kind === 'paper') for (let i = 0; i < 2; i++) { const k = ph(i, 76), x = Math.round(cx - w * 0.45 + rnd(i, 76, w * 0.9) + Math.sin(k / 8) * 5), y = Math.round(top + k * h / 76), f = (k >> 3) & 1; R(x, y, f ? 4 : 5, f ? 5 : 3, 3); R(x + 1, y + 1, f ? 2 : 3, f ? 3 : 1, 0); }
    else if (kind === 'leaf') for (let i = 0; i < 2; i++) { const k = ph(i, 80), x = Math.round(cx + w * 0.4 - k * w / 90 - rnd(i, 80, w * 0.3)), y = Math.round(top + k * h / 84 + Math.sin(k / 7) * 3); R(x, y, 3, 1, 3); R(x + 1, y + 1, 3, 1, 2); }
    else if (kind === 'dust') for (let i = 0; i < 3; i++) { const k = ph(i, 44), d = i & 1 ? 1 : -1; if (k < 22) { const x = Math.round(cx + d * (w * 0.3 + k * 0.5)), y = Math.round(by - 2 - k * 0.2); R(x, y, 2, 1, 2); R(x + d, y - 1, 1, 1, 2); } }
    else if (kind === 'zzz') for (let i = 0; i < 2; i++) { const k = ph(i * 2, 92); if (k < 70) Gfx.text(k > 34 ? 'Z' : 'z', Math.round(cx + w * 0.25 + k * 0.12 + i * 3), Math.round(top + h * 0.3 - k * 0.22), k > 54 ? 2 : 3); }
  },
  // Aussehen der Leine je Stärke: 0 normal, 1 verstärkt, 2 Profi, 3 Meister (Item.leashStyle legt es fest).
  leashStyle(item) { if (item.leashStyle != null && item.leashStyle !== '') return U.clamp(item.leashStyle | 0, 0, 3); const p = +item.leash || 1; return p >= 255 ? 3 : p >= 2 ? 2 : p > 1 ? 1 : 0; },
  drawLeash() {
    const L = Battle.v.leash; if (!L) return;
    const v = Battle.v, S = L.style | 0, has = k => !!DB.sprites[k];
    const hx = 7, hy = 89, nx = 124 + v.eX, ny = 35 + (v.eY | 0), ax = nx - 11, ay = ny + 2;      // Hand unten links -> Halsband des Monsters
    const ex = hx + (ax - hx) * L.t, ey = hy + (ay - hy) * L.t - (L.on ? 0 : Math.sin(Math.PI * L.t) * 26);
    const mx = (hx + ex) / 2, my = (hy + ey) / 2 + L.sag * 2 + (L.wig ? Math.sin(L.wig * 1.3) * 1.5 : 0);
    // Seil: dunkler Rand, heller Kern, schräge Flechtstreifen. Dicke und Muster je nach Leinenart.
    const th = S === 0 ? 2 : 3, core = S === 0 ? 2 : S === 1 ? 1 : 0, N = 44, pts = [];
    for (let i = 0; i <= N; i++) { const t = i / N; pts.push([(1 - t) * (1 - t) * hx + 2 * (1 - t) * t * mx + t * t * ex, (1 - t) * (1 - t) * hy + 2 * (1 - t) * t * my + t * t * ey]); }
    const cut = L.broken ? N >> 1 : -1;
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i <= N; i++) {
      let a = pts[i - 1], b = pts[i];
      if (L.broken) {            // gerissen: die vordere Hälfte fällt herab, die hintere schnellt zum Monster zurück
        const k = L.broken, near = i <= cut, f = near ? i / cut : (N - i) / (N - cut), dy = near ? f * k * 1.6 : -f * k * 0.4 + f * k * k * 0.06, dx = near ? -f * k * 0.9 : f * k * 1.2;
        if (i === cut + 1) continue; a = [a[0] + dx, a[1] + dy]; b = [b[0] + dx, b[1] + dy];
        if (!near && k > 14) continue;
      }
      if (pass === 0) { for (let j = 0; j < th; j++) Gfx.line(a[0], a[1] + j - 1, b[0], b[1] + j - 1, 3); continue; }
      const x = Math.round(b[0]), y = Math.round(b[1]), ph = i + (S === 3 ? Engine.ticks >> 3 : 0);
      if (th === 2) { if (ph % 3 !== 0) Gfx.rect(x, y - 1, 1, 1, core); }                                    // einfaches Seil: gedrehte Kordel
      else if (S === 2) { if ((ph >> 1) & 1) Gfx.rect(x - 1, y, 2, 1, 0); else Gfx.rect(x, y, 1, 1, 2); }      // Profi: Streifen hell/dunkel
      else if (ph % 3 !== 0) Gfx.rect(x, y, 1, 1, core);                                                      // verstärkt / Meister: heller Kern mit Flechtstichen
      if (S === 3 && !L.broken && (i * 7 + (Engine.ticks >> 2)) % 23 === 0) { Gfx.rect(x - 1, y - 4, 3, 1, 3); Gfx.rect(x, y - 5, 1, 3, 3); }   // Meisterleine funkelt
    }
    if (L.taut > 0.5 && !L.broken) for (let i = 0; i < 3; i++) { const q = pts[12 + i * 10]; Gfx.rect(Math.round(q[0]) - 1, Math.round(q[1]) - 6 - (i & 1), 1, 3, 3); Gfx.rect(Math.round(q[0]) + 2, Math.round(q[1]) - 7 + (i & 1), 1, 3, 3); }      // Spannungsstriche
    if (has('s_leash_handle')) Gfx.spr('s_leash_handle', hx - 7, hy - 6); else { Gfx.rect(hx - 4, hy - 3, 5, 7, 3); Gfx.rect(hx - 3, hy - 2, 3, 5, 0); }
    if (L.broken) {              // das Halsband springt ab
      const k = L.broken, cx2 = nx - 11 + k * 1.5, cy2 = ny - 2 - k * 2.2 + k * k * 0.14;
      if (k < 20) { if (has('s_collar')) Gfx.spr('s_collar', Math.round(cx2), Math.round(cy2)); else Gfx.rect(cx2, cy2, 18, 3, 3); }
      for (let i = 0; i < 4; i++) { const a = i * 1.6 + 0.4; Gfx.rect(Math.round(pts[cut][0] + Math.cos(a) * k * 1.4), Math.round(pts[cut][1] + Math.sin(a) * k * 1.1 + k * k * 0.05), 2, 1, 3); }
      return;
    }
    if (!L.on) {                 // fliegende Schlaufe
      const lk = (L.spin >> 1) & 1 ? 's_lasso_a' : 's_lasso_b';
      if (has(lk)) Gfx.spr(lk, Math.round(ex) - 7, Math.round(ey) - 7); else { Gfx.rect(ex - 4, ey - 4, 9, 9, 3); Gfx.rect(ex - 2, ey - 2, 5, 5, 0); }
      return;
    }
    if (has('s_collar')) Gfx.spr('s_collar', nx - 11, ny - 2); else { Gfx.rect(nx - 9, ny - 1, 18, 4, 3); Gfx.rect(nx - 8, ny, 16, 2, 1); }
    if (has('s_leash_hook')) Gfx.spr('s_leash_hook', Math.round(ex) - 6, Math.round(ey) - 4); else { Gfx.rect(ex - 2, ey - 2, 5, 5, 3); Gfx.rect(ex - 1, ey - 1, 3, 3, 0); }
    if (S === 2 && has('s_tag_star')) Gfx.spr('s_tag_star', nx - 3, ny + 5); else if (S === 3 && has('s_tag_crown')) Gfx.spr('s_tag_crown', nx - 4, ny + 5); else Gfx.rect(nx - 1, ny + 5, 3, 3, 3);
    if (L.click && L.click < 14) { const r = 2 + (L.click >> 1); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; Gfx.rect(Math.round(ax + Math.cos(a) * r * 1.6), Math.round(ay + Math.sin(a) * r), 2, 1, 3); } }   // "Klick!"
    if (L.star != null) {        // gefangen: Herzchen steigen auf, Sterne kreisen
      for (let i = 0; i < 3; i++) { const k = L.star - i * 9; if (k < 0 || k > 30) continue; const x = Math.round(nx - 14 + i * 12 + Math.sin(k / 5 + i) * 3), y = Math.round(ny - 14 - k * 0.8); if (has('s_heart')) Gfx.spr('s_heart', x - 4, y - 4); else { Gfx.rect(x - 2, y - 1, 5, 2, 3); Gfx.rect(x - 1, y + 1, 3, 1, 3); Gfx.rect(x, y + 2, 1, 1, 3); } }
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + L.star * 0.1, r = 16 + L.star * 0.4; if ((L.star + i * 3) & 4) Battle.star(Math.round(nx + Math.cos(a) * r), Math.round(ny - 6 + Math.sin(a) * r * 0.7), 2, 3); }
    }
  },
  draw() {
    const B = Battle, v = B.v; if (!v) { Gfx.clear(0); return; }
    Gfx.clear(0); if (v.shake > 0) v.shake--;
    B.drawMon('e'); B.drawMon('p');
    if (v.eHud) {
      const m = B.E(); Gfx.text(Mon.name(m).substr(0, 10), 8, 2);
      Gfx.text(m.status ? STATUS[m.status].tag : 'Lv' + m.level, 40, 11);
      B.hpBar(8, 22, v.eHp, Mon.maxHp(m)); Gfx.rect(4, 12, 1, 19, 3); Gfx.rect(4, 30, 74, 1, 3); Gfx.rect(76, 28, 2, 2, 3);
    }
    if (v.pHud) {
      const m = B.P(); Gfx.textR(Mon.name(m).substr(0, 10), 152, 50);
      Gfx.text(m.status ? STATUS[m.status].tag : 'Lv' + m.level, 112, 59);
      B.hpBar(82, 70, v.pHp, Mon.maxHp(m)); Gfx.textR(U.pad(Math.max(0, v.pHp), 3) + '/' + U.pad(Mon.maxHp(m), 3), 152, 77);
      Gfx.rect(88, 88, 64, 2, 1); Gfx.rect(88, 88, Math.round(64 * U.clamp(v.expShow, 0, 1)), 2, 3);
      Gfx.rect(155, 58, 1, 34, 3); Gfx.rect(78, 92, 78, 1, 3); Gfx.rect(78, 90, 2, 2, 3);
    }
    B.drawLeash();
    for (const f of v.fx) { const keep = Gfx.css; if (f.pal) Gfx.css = f.pal; try { f.draw(f.t); } finally { Gfx.css = keep; } }      // farbige Animationen (ANIM_COLORS)
    Gfx.box(0, 96, 160, 48);
  }
};
