// Run state: the 15-floor branching tower map and everything carried between rooms.
import { FLOORS, PLAYER_MAX_HP, START_GOLD } from './config.js';
import { starterDeck, RELICS } from './cards.js';

export function createRun(seed, rng) {
  const run = {
    seed, rng,
    hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP,
    gold: START_GOLD,
    deck: starterDeck(),
    relics: [], potions: ['heal'],
    floor: 0, currentNode: null,
    kills: 0, cardsCollected: 10, elitesKilled: 0,
    removeCount: 0, score: 0, over: false, won: false,
    map: generateMap(rng),
  };
  return run;
}
function generateMap(rng) {
  const floors = [];
  for (let f = 1; f <= FLOORS; f++) {
    const count = f === FLOORS ? 1 : f === 1 ? 3 : rng.int(2, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type;
      if (f === FLOORS) type = 'boss';
      else if (f === 1) type = 'battle';
      else if (f === 8) type = rng.chance(0.6) ? 'treasure' : 'rest';
      else if (f === 14) type = 'rest';
      else type = rng.weighted([
        { v: 'battle', w: 46 }, { v: 'elite', w: f >= 4 ? 13 : 3 },
        { v: 'shop', w: 9 }, { v: 'rest', w: 10 },
        { v: 'treasure', w: 5 }, { v: 'event', w: 15 },
      ]);
      nodes.push({
        id: `f${f}n${i}`, floor: f, index: i, type,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + rng.next() * 0.04,
        visited: false, available: f === 1, next: [],
      });
    }
    floors.push(nodes);
  }
  // Connect each node to 1-2 nodes on the next floor (nearest by x).
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    for (const node of cur) {
      const sorted = nxt.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // Guarantee every next-floor node is reachable.
    for (const n of nxt) {
      if (!cur.some((c) => c.next.includes(n.id))) {
        const nearest = cur.slice().sort((a, b) => Math.abs(a.x - n.x) - Math.abs(b.x - n.x))[0];
        nearest.next.push(n.id);
      }
    }
  }
  return floors;
}
export function nodeById(run, id) {
  for (const floor of run.map) for (const n of floor) if (n.id === id) return n;
  return null;
}
export function chooseNode(run, id) {
  const node = nodeById(run, id);
  if (!node || !node.available) return null;
  for (const floor of run.map) for (const n of floor) n.available = false;
  node.visited = true;
  run.currentNode = node;
  run.floor = node.floor;
  return node;
}
export function unlockNext(run) {
  if (!run.currentNode) return;
  for (const id of run.currentNode.next) {
    const n = nodeById(run, id);
    if (n) n.available = true;
  }
}
export function gainRelic(run, rng) {
  const owned = new Set(run.relics);
  const cands = RELICS.filter((r) => !owned.has(r.id));
  if (!cands.length) { run.gold += 60; return null; }
  const relic = rng.pick(cands);
  run.relics.push(relic.id);
  if (relic.id === 'coal_pendant') { run.maxHp += 10; run.hp += 10; }
  return relic;
}
export function hasRelic(run, id) { return run.relics.includes(id); }
export function computeScore(run) {
  return run.floor * 100 + run.kills * 25 + run.elitesKilled * 75 + run.gold
    + run.cardsCollected * 10 + Math.max(0, run.hp) * 2 + (run.won ? 500 : 0);
}
export const EVENTS = [
  { id: 'altar', title: 'Altar of Embers', text: 'A stone altar smoulders. Its flame whispers: feed me, and grow stronger.',
    choices: [
      { label: 'Offer 8 HP — gain 1 Strength relic blessing', act: 'altar_str' },
      { label: 'Offer 40 Gold — upgrade a random card', act: 'altar_up' },
      { label: 'Walk away', act: 'leave' } ] },
  { id: 'gambler', title: 'The Ash Gambler', text: 'A hooded figure shuffles sigil cards. "Double or nothing, Sigilbearer?"',
    choices: [
      { label: 'Bet 50 Gold (60% to win 110)', act: 'gamble' },
      { label: 'Buy a random potion — 30 Gold', act: 'gamble_potion' },
      { label: 'Decline', act: 'leave' } ] },
  { id: 'shrine', title: 'Shrine of Rest', text: 'Warm light pools here. The tower seems to hold its breath.',
    choices: [
      { label: 'Rest — heal 15 HP', act: 'shrine_heal' },
      { label: 'Meditate — gain a random card', act: 'shrine_card' },
      { label: 'Leave', act: 'leave' } ] },
  { id: 'forge', title: 'The Wandering Forge', text: 'A forge on spider legs clanks toward you, offering its fire.',
    choices: [
      { label: 'Reforge — upgrade a random card', act: 'forge_up' },
      { label: 'Melt a card — remove a random card, gain 30 Gold', act: 'forge_melt' },
      { label: 'Wave it off', act: 'leave' } ] },
];
