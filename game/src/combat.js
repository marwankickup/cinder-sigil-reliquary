// Turn-based combat rules: energy, hand, piles, intents, statuses, powers.
import { BASE_ENERGY, HAND_SIZE } from './config.js';
import { cardDef } from './cards.js';
import { encounterFor, scaleHp } from './enemies.js';
import { hasRelic } from './run.js';

export function startCombat(run, nodeType) {
  const rng = run.rng;
  const defs = encounterFor(rng, run.floor, nodeType);
  const enemies = defs.map((def, i) => {
    const hp = scaleHp(rng.int(def.hp[0], def.hp[1]), run.floor);
    return {
      def, key: def.id + '_' + i, hp, maxHp: hp, block: 0,
      str: 0, weak: 0, vuln: 0, burn: 0, intent: null, phase2: false, flash: 0,
    };
  });
  const c = {
    run, nodeType, enemies,
    drawPile: rng.shuffle(run.deck.slice()),
    hand: [], discard: [], exhaustPile: [],
    energy: BASE_ENERGY, maxEnergy: BASE_ENERGY,
    block: 0, str: 0, weak: 0, vuln: 0, burn: 0,
    turn: 0, powers: [], log: [], floaters: [],
    firstAttackDone: false, selectedUid: null, over: false, won: false,
  };
  if (hasRelic(run, 'iron_sigil')) c.block += 8;
  if (hasRelic(run, 'cinder_crown')) c.str += 1;
  for (const e of enemies) rollIntent(c, e);
  beginPlayerTurn(c, true);
  return c;
}
export function rollIntent(c, e) {
  const pool = (e.def.boss && e.phase2) ? e.def.phase2 : e.def.moves;
  const items = pool.map((m) => ({ v: m, w: m.w || 1 }));
  e.intent = c.run.rng.weighted(items);
  return e.intent;
}
export function intentInfo(e) {
  const m = e.intent;
  if (!m) return { icon: '?', label: '—', cls: '' };
  if (m.kind === 'attack') {
    const per = Math.max(1, Math.round((m.dmg + e.str) * (e.weak > 0 ? 0.75 : 1)));
    const hits = m.hits || 1;
    return { icon: '⚔', label: hits > 1 ? `${per}×${hits}` : `${per}`, cls: 'atk', detail: `Attack ${per}${hits > 1 ? ' ×' + hits : ''}` };
  }
  if (m.kind === 'block') return { icon: '⬢', label: `${m.block}`, cls: 'def', detail: `Gain ${m.block} Block` };
  if (m.kind === 'buff') return { icon: '▲', label: `+${m.str} STR`, cls: 'buff', detail: `Gain ${m.str} Strength` };
  const parts = [];
  if (m.burn) parts.push(`${m.burn} Burn`);
  if (m.weak) parts.push(`${m.weak} Weak`);
  if (m.vuln) parts.push(`${m.vuln} Vuln`);
  return { icon: '▼', label: parts.join(' '), cls: 'debuff', detail: 'Debuff: ' + parts.join(', ') };
}
function addFloater(c, target, text, cls) {
  c.floaters.push({ target, text, cls, id: Math.random().toString(36).slice(2), born: Date.now() });
  if (c.floaters.length > 14) c.floaters.shift();
}
export function drawCards(c, n) {
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = c.run.rng.shuffle(c.discard);
      c.discard = [];
    }
    if (c.hand.length >= 10) { c.discard.push(c.drawPile.pop()); continue; }
    c.hand.push(c.drawPile.pop());
  }
}
function tickStatusesStart(c) {
  // Burn ticks at the start of the owner's turn, then fades by 1.
  if (c.burn > 0) {
    damagePlayer(c, c.burn, true);
    addFloater(c, 'player', `-${c.burn} Burn`, 'burn');
    c.burn -= 1;
  }
  for (const e of c.enemies) {
    if (e.hp > 0 && e.burn > 0) {
      damageEnemy(c, e, e.burn, true);
      addFloater(c, e.key, `-${e.burn} Burn`, 'burn');
      e.burn -= 1;
    }
  }
}
export function beginPlayerTurn(c, first = false) {
  c.turn++;
  c.block = 0;
  if (!first) tickStatusesStart(c);
  if (c.over) return;
  for (const e of c.enemies) if (e.hp > 0) { if (e.weak > 0) e.weak--; if (e.vuln > 0) e.vuln--; }
  c.energy = c.maxEnergy;
  for (const p of c.powers) {
    if (p.id === 'energy_turn') c.energy += 1;
    if (p.id === 'str_turn') c.str += p.amt;
    if (p.id === 'block_turn') c.block += p.amt;
  }
  if (first && hasRelic(c.run, 'ember_charm')) c.energy += 1;
  if (c.turn % 3 === 0 && hasRelic(c.run, 'ashen_hourglass')) c.energy += 1;
  let draw = HAND_SIZE;
  if (first && hasRelic(c.run, 'soot_boots')) draw += 1;
  drawCards(c, draw);
  c.log.push(`— Turn ${c.turn} —`);
}
export function damageEnemy(c, e, raw, ignoreBlock = false) {
  if (e.hp <= 0) return 0;
  let dmg = raw;
  if (!ignoreBlock && e.block > 0) {
    const absorbed = Math.min(e.block, dmg);
    e.block -= absorbed; dmg -= absorbed;
  }
  e.hp -= dmg;
  e.flash = Date.now();
  if (e.def.boss && !e.phase2 && e.hp > 0 && e.hp < e.maxHp * 0.5) {
    e.phase2 = true; e.str += 2; rollIntent(c, e);
    c.log.push('The Reliquary Heart cracks open — its fury grows!');
    addFloater(c, e.key, 'PHASE 2!', 'buff');
  }
  if (e.hp <= 0) {
    e.hp = 0; c.run.kills++;
    if (e.def.elite) c.run.elitesKilled++;
    addFloater(c, e.key, 'SLAIN', 'kill');
  }
  checkEnd(c);
  return dmg;
}
export function damagePlayer(c, raw, ignoreBlock = false) {
  let dmg = raw;
  if (!ignoreBlock && c.block > 0) {
    const absorbed = Math.min(c.block, dmg);
    c.block -= absorbed; dmg -= absorbed;
  }
  c.run.hp -= dmg;
  if (c.run.hp <= 0) { c.run.hp = 0; c.over = true; c.won = false; }
  return dmg;
}
function checkEnd(c) {
  if (c.enemies.every((e) => e.hp <= 0)) { c.over = true; c.won = true; }
}
function attackDamage(c, base, target) {
  let d = base + c.str;
  if (c.weak > 0) d = Math.round(d * 0.75);
  if (target && target.vuln > 0) d = Math.round(d * 1.5);
  return Math.max(0, d);
}
export function needsTarget(def) { return def.target === 'enemy'; }
export function canPlay(c, inst) {
  const def = cardDef(inst);
  return !c.over && c.energy >= def.cost;
}
export function playCard(c, inst, targetKey = null) {
  const def = cardDef(inst);
  if (!canPlay(c, inst)) return { ok: false, why: 'Not enough Energy' };
  const idx = c.hand.findIndex((h) => h.uid === inst.uid);
  if (idx < 0) return { ok: false, why: 'Card not in hand' };
  c.hand.splice(idx, 1);
  c.energy -= def.cost;
  c.selectedUid = null;
  const alive = c.enemies.filter((e) => e.hp > 0);
  let targets = [];
  if (def.target === 'enemy') {
    const t = c.enemies.find((e) => e.key === targetKey && e.hp > 0) || alive[0];
    if (t) targets = [t];
  } else if (def.target === 'all') targets = alive.slice();
  else if (def.target === 'random') targets = alive.slice();
  const hits = def.hits || 1;
  if (def.dmg) {
    for (let h = 0; h < hits; h++) {
      let t = null;
      if (def.target === 'random') {
        const living = c.enemies.filter((e) => e.hp > 0);
        if (!living.length) break;
        t = c.run.rng.pick(living);
      } else if (def.target === 'all') {
        for (const e of c.enemies.filter((x) => x.hp > 0)) hitOnce(c, def, e);
        continue;
      } else t = targets[0];
      if (t) hitOnce(c, def, t);
    }
    if (def.type === 'attack') {
      const burnPower = c.powers.find((p) => p.id === 'burn_attack');
      const extra = (!c.firstAttackDone && hasRelic(c.run, 'burning_glove')) ? 2 : 0;
      if (burnPower || extra) {
        for (const e of c.enemies.filter((x) => x.hp > 0)) e.burn += (burnPower ? burnPower.amt : 0) + extra;
      }
      c.firstAttackDone = true;
    }
  }
  for (const t of targets) {
    if (def.burn) t.burn += def.burn;
    if (def.weak) t.weak += def.weak;
    if (def.vuln) t.vuln += def.vuln;
  }
  if (def.block) c.block += def.block;
  if (def.str) c.str += def.str;
  if (def.heal) c.run.hp = Math.min(c.run.maxHp, c.run.hp + def.heal);
  if (def.energy) c.energy += def.energy;
  if (def.draw) drawCards(c, def.draw);
  if (def.power) {
    const amt = def.power === 'str_turn' ? (inst.upgraded ? 2 : 1)
      : def.power === 'block_turn' ? (inst.upgraded ? 5 : 3)
      : def.power === 'burn_attack' ? (inst.upgraded ? 2 : 1) : 1;
    c.powers.push({ id: def.power, amt, name: def.displayName });
  }
  c.log.push(`Played ${def.displayName}.`);
  if (def.exhaust || def.type === 'power') c.exhaustPile.push(inst);
  else c.discard.push(inst);
  checkEnd(c);
  return { ok: true };
}
function hitOnce(c, def, e) {
  let base = def.dmg;
  if (def.id === 'executioners_ember' && e.vuln > 0) base += 10;
  const dealt = damageEnemy(c, e, attackDamage(c, base, e));
  addFloater(c, e.key, `-${dealt}`, 'dmg');
}
export function endTurn(c) {
  if (c.over) return;
  // Discard hand except Retain cards; player statuses fade at turn end.
  const kept = [];
  for (const inst of c.hand) {
    if (cardDef(inst).retain) kept.push(inst); else c.discard.push(inst);
  }
  c.hand = kept;
  c.selectedUid = null;
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  // Enemy phase: execute displayed intents.
  for (const e of c.enemies) {
    if (e.hp <= 0 || c.over) continue;
    e.block = 0;
    const m = e.intent;
    if (!m) continue;
    if (m.kind === 'attack') {
      const hits = m.hits || 1;
      for (let h = 0; h < hits; h++) {
        let d = m.dmg + e.str;
        if (e.weak > 0) d = Math.round(d * 0.75);
        if (c.vuln > 0) d = Math.round(d * 1.5);
        const dealt = damagePlayer(c, Math.max(0, d));
        addFloater(c, 'player', `-${dealt}`, 'dmg');
        if (c.over) break;
      }
      if (m.burn) c.burn += m.burn;
    } else if (m.kind === 'block') {
      e.block += m.block;
      addFloater(c, e.key, `+${m.block} Block`, 'block');
    } else if (m.kind === 'buff') {
      e.str += m.str;
      addFloater(c, e.key, `+${m.str} STR`, 'buff');
    } else if (m.kind === 'debuff') {
      if (m.burn) c.burn += m.burn;
      if (m.weak) c.weak += m.weak;
      if (m.vuln) c.vuln += m.vuln;
      addFloater(c, 'player', 'Debuffed!', 'debuff');
    }
    c.log.push(`${e.def.name} acts.`);
    if (e.hp > 0) rollIntent(c, e);
  }
  if (!c.over) beginPlayerTurn(c);
}
export function usePotion(c, potionId) {
  const run = c.run;
  const idx = run.potions.indexOf(potionId);
  if (idx < 0 || c.over) return false;
  run.potions.splice(idx, 1);
  if (potionId === 'heal') { run.hp = Math.min(run.maxHp, run.hp + 20); addFloater(c, 'player', '+20 HP', 'heal'); }
  if (potionId === 'block') { c.block += 12; addFloater(c, 'player', '+12 Block', 'block'); }
  if (potionId === 'fire') {
    const living = c.enemies.filter((e) => e.hp > 0);
    if (living.length) {
      const t = run.rng.pick(living);
      const dealt = damageEnemy(c, t, 15);
      addFloater(c, t.key, `-${dealt}`, 'dmg');
    }
  }
  return true;
}
export function combatGold(run, nodeType) {
  let gold = nodeType === 'elite' ? run.rng.int(35, 55) : nodeType === 'boss' ? 120 : run.rng.int(12, 26);
  if (hasRelic(run, 'golden_ash')) gold = Math.round(gold * 1.25);
  return gold;
}
