// Cinder Sigil: The Ashen Reliquary — game orchestration and screen flow.
import { makeRng, seedFromString } from './random.js';
import { cardDef, rewardPool, cardPrice, RELICS, POTIONS, makeInstance } from './cards.js';
import { createRun, chooseNode, unlockNext, gainRelic, computeScore, EVENTS, hasRelic } from './run.js';
import { startCombat, playCard, endTurn, usePotion, combatGold, needsTarget, canPlay } from './combat.js';
import { render } from './render.js';
import { bindInput } from './input.js';
import { sfx, toggleMute } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const baseSeed = seedParam ? seedFromString(seedParam) : (Date.now() % 1000000000);
export const G = {
  screen: 'title', run: null, combat: null, reward: null, shop: null,
  event: null, eventResult: '', treasureRelic: null,
  deckOpen: false, shopPick: false, restPick: false,
  banner: '', seed: baseSeed, shotMode: false, runCount: 0,
};
function showBanner(msg) {
  G.banner = msg;
  clearTimeout(G._bannerTimer);
  G._bannerTimer = setTimeout(() => { G.banner = ''; render(G); }, 2600);
}
export function newRun(seed) {
  G.runCount++;
  G.seed = seed ?? (baseSeed + G.runCount * 7919);
  const rng = makeRng(G.seed);
  G.run = createRun(G.seed, rng);
  G.combat = null; G.reward = null; G.shop = null; G.event = null;
  G.deckOpen = false; G.shopPick = false; G.restPick = false; G.banner = '';
  G.screen = 'map';
  render(G);
}
function finishNode() {
  const run = G.run;
  run.score = computeScore(run);
  if (run.hp <= 0) { run.over = true; run.won = false; G.screen = 'end'; sfx('lose'); render(G); return; }
  if (run.currentNode && run.currentNode.type === 'boss' && run.won) { G.screen = 'end'; render(G); return; }
  unlockNext(run);
  G.screen = 'map';
  render(G);
}
function enterNode(node) {
  const run = G.run;
  sfx('click');
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    G.combat = startCombat(run, node.type);
    G.screen = 'combat';
    render(G);
  } else if (node.type === 'shop') {
    G.shop = makeShop(run);
    G.shopPick = false;
    G.screen = 'shop'; render(G);
  } else if (node.type === 'rest') {
    G.restPick = false; G.screen = 'rest'; render(G);
  } else if (node.type === 'treasure') {
    const relic = gainRelic(run, run.rng);
    G.treasureRelic = relic ? relic.id : null;
    if (relic) sfx('relic');
    G.screen = 'treasure'; render(G);
  } else if (node.type === 'event') {
    G.event = run.rng.pick(EVENTS);
    G.eventResult = '';
    G.screen = 'event'; render(G);
  }
}
function makeShop(run) {
  const rng = run.rng;
  const discount = hasRelic(run, 'merchant_seal') ? 0.8 : 1;
  const ids = rewardPool(rng, run.floor);
  const cards = ids.map((id) => ({ id, price: Math.round(cardPrice(cardDef({ id, upgraded: false })) * discount), sold: false }));
  const relicCands = RELICS.filter((r) => !run.relics.includes(r.id));
  const relic = relicCands.length ? { id: rng.pick(relicCands).id, price: Math.round(150 * discount) } : null;
  const potion = { id: rng.pick(POTIONS).id, price: Math.round(45 * discount) };
  return { cards, relic, potion, removePrice: Math.round((75 + run.removeCount * 25) * discount) };
}
function afterCombat() {
  const c = G.combat, run = G.run;
  if (!c.won) {
    run.over = true; run.won = false; run.score = computeScore(run);
    G.screen = 'end'; sfx('lose'); render(G); return;
  }
  sfx('win');
  if (c.nodeType === 'boss') {
    run.won = true; run.over = true; run.gold += combatGold(run, 'boss');
    run.score = computeScore(run);
    G.screen = 'end'; render(G); return;
  }
  const gold = combatGold(run, c.nodeType);
  run.gold += gold;
  let relic = null, potion = null, healed = 0;
  if (c.nodeType === 'elite') {
    const r = gainRelic(run, run.rng);
    relic = r ? r.id : null;
    if (hasRelic(run, 'phoenix_feather')) { healed = Math.min(6, run.maxHp - run.hp); run.hp += healed; }
    if (hasRelic(run, 'smoke_bottle') && run.potions.length < 2) {
      potion = run.rng.pick(POTIONS).id; run.potions.push(potion);
    }
  }
  if (!potion && run.rng.chance(0.3) && run.potions.length < 2) {
    potion = run.rng.pick(POTIONS).id; run.potions.push(potion);
  }
  G.reward = { gold, relic, potion, healed, cardIds: rewardPool(run.rng, run.floor) };
  G.screen = 'reward';
  render(G);
}
function resolveEvent(choice) {
  const run = G.run, rng = run.rng;
  switch (choice.act) {
    case 'altar_str':
      run.hp = Math.max(1, run.hp - 8);
      { const r = gainRelic(run, rng); G.eventResult = r ? `The flame accepts your offering. You gain the ${r.name}!` : 'The flame takes your blood and gives 60 Gold.'; }
      break;
    case 'altar_up':
      if (run.gold >= 40) { run.gold -= 40; const c = rng.pick(run.deck.filter((x) => !x.upgraded)); if (c) { c.upgraded = true; G.eventResult = `${cardDef(c).displayName} is reforged in ember light!`; } else G.eventResult = 'Every card already shines. The altar returns your gold.'; }
      else G.eventResult = 'You lack the gold. The flame dims, unimpressed.';
      break;
    case 'gamble':
      if (run.gold < 50) { G.eventResult = 'You cannot cover the bet.'; break; }
      run.gold -= 50;
      if (rng.chance(0.6)) { run.gold += 110; G.eventResult = 'The sigils align! You win 110 Gold.'; sfx('gold'); }
      else G.eventResult = 'The gambler sweeps your gold away. "The tower always wins."';
      break;
    case 'gamble_potion':
      if (run.gold >= 30 && run.potions.length < 2) { run.gold -= 30; const p = rng.pick(POTIONS); run.potions.push(p.id); G.eventResult = `You pocket a ${p.name}.`; }
      else G.eventResult = run.potions.length >= 2 ? 'Your potion belt is full.' : 'Not enough gold.';
      break;
    case 'shrine_heal': {
      const h = Math.min(15, run.maxHp - run.hp); run.hp += h;
      G.eventResult = `Warmth mends your wounds. Healed ${h} HP.`; break; }
    case 'shrine_card': {
      const id = rewardPool(rng, run.floor)[0];
      run.deck.push(makeInstance(id)); run.cardsCollected++;
      G.eventResult = `A sigil drifts into your deck: ${cardDef({ id, upgraded: false }).displayName}.`; break; }
    case 'forge_up': {
      const c = rng.pick(run.deck.filter((x) => !x.upgraded));
      if (c) { c.upgraded = true; G.eventResult = `The forge upgrades ${cardDef(c).displayName}!`; }
      else G.eventResult = 'Your deck needs no reforging.';
      break; }
    case 'forge_melt': {
      if (run.deck.length > 5) {
        const i = rng.int(0, run.deck.length - 1);
        const gone = run.deck.splice(i, 1)[0];
        run.gold += 30;
        G.eventResult = `${cardDef(gone).displayName} melts into 30 Gold. Your deck is leaner.`;
      } else G.eventResult = 'Your deck is too small to melt.';
      break; }
    default: G.eventResult = 'You move on, embers crunching underfoot.';
  }
  if (run.hp <= 0) { run.hp = 0; }
  render(G);
}
const actions = {
  newrun() { sfx('click'); newRun(); },
  node(id) {
    const node = chooseNode(G.run, id);
    if (node) enterNode(node);
  },
  card(uidStr) {
    const c = G.combat; if (!c || c.over) return;
    const inst = c.hand.find((h) => String(h.uid) === String(uidStr));
    if (!inst) return;
    const def = cardDef(inst);
    if (!canPlay(c, inst)) { showBanner('Not enough Energy for ' + def.displayName); render(G); return; }
    if (needsTarget(def) && c.enemies.filter((e) => e.hp > 0).length > 1) {
      c.selectedUid = c.selectedUid === inst.uid ? null : inst.uid;
      sfx('click'); render(G); return;
    }
    const res = playCard(c, inst);
    if (res.ok) sfx(def.type === 'attack' ? 'hit' : def.type === 'power' ? 'relic' : 'card');
    render(G);
    if (c.over) setTimeout(afterCombat, 650);
  },
  enemy(key) {
    const c = G.combat; if (!c || c.over || !c.selectedUid) return;
    const inst = c.hand.find((h) => h.uid === c.selectedUid);
    if (!inst) return;
    const res = playCard(c, inst, key);
    if (res.ok) sfx('hit');
    render(G);
    if (c.over) setTimeout(afterCombat, 650);
  },
  cancel() { if (G.combat) { G.combat.selectedUid = null; render(G); } },
  endturn() {
    const c = G.combat; if (!c || c.over) return;
    sfx('endturn');
    const hpBefore = G.run.hp;
    endTurn(c);
    if (G.run.hp < hpBefore) sfx('hurt');
    render(G);
    if (c.over) setTimeout(afterCombat, 700);
  },
  potion(id) {
    if (!G.combat) return;
    if (usePotion(G.combat, id)) { sfx('potion'); render(G); if (G.combat.over) setTimeout(afterCombat, 650); }
  },
  deck() { G.deckOpen = !G.deckOpen; sfx('click'); render(G); },
  mute() { toggleMute(); render(G); },
  rewardcard(id) {
    G.run.deck.push(makeInstance(id));
    G.run.cardsCollected++;
    sfx('card');
    showBanner(cardDef({ id, upgraded: false }).displayName + ' added to your deck');
    G.reward = null;
    finishNode();
  },
  skipreward() { sfx('click'); G.reward = null; finishNode(); },
  buycard(iStr) {
    const item = G.shop.cards[Number(iStr)];
    if (!item || item.sold || G.run.gold < item.price) return;
    G.run.gold -= item.price; item.sold = true;
    G.run.deck.push(makeInstance(item.id)); G.run.cardsCollected++;
    sfx('gold'); render(G);
  },
  buyrelic() {
    const s = G.shop; if (!s.relic || G.run.gold < s.relic.price) return;
    G.run.gold -= s.relic.price;
    G.run.relics.push(s.relic.id);
    if (s.relic.id === 'coal_pendant') { G.run.maxHp += 10; G.run.hp += 10; }
    s.relic = null; sfx('relic'); render(G);
  },
  buypotion() {
    const s = G.shop; if (!s.potion || G.run.gold < s.potion.price || G.run.potions.length >= 2) return;
    G.run.gold -= s.potion.price;
    G.run.potions.push(s.potion.id);
    s.potion = null; sfx('potion'); render(G);
  },
  removecard() { G.shopPick = true; render(G); },
  removepick(uidStr) {
    const run = G.run;
    if (run.gold < G.shop.removePrice) return;
    const i = run.deck.findIndex((c) => String(c.uid) === String(uidStr));
    if (i < 0) return;
    run.gold -= G.shop.removePrice;
    run.removeCount++;
    run.deck.splice(i, 1);
    G.shop.removePrice = Math.round((75 + run.removeCount * 25) * (hasRelic(run, 'merchant_seal') ? 0.8 : 1));
    G.shopPick = false; sfx('click'); render(G);
  },
  cancelpick() { G.shopPick = false; G.restPick = false; render(G); },
  restheal() {
    const run = G.run;
    const amt = Math.round(run.maxHp * (hasRelic(run, 'wardens_key') ? 0.5 : 0.3));
    run.hp = Math.min(run.maxHp, run.hp + amt);
    sfx('potion');
    showBanner(`Rested — healed to ${run.hp}/${run.maxHp} HP`);
    finishNode();
  },
  restupgrade() { G.restPick = true; render(G); },
  upgradepick(uidStr) {
    const c = G.run.deck.find((x) => String(x.uid) === String(uidStr));
    if (!c) return;
    c.upgraded = true; G.restPick = false;
    sfx('relic');
    showBanner(cardDef(c).displayName + ' upgraded!');
    finishNode();
  },
  eventchoice(iStr) { resolveEvent(G.event.choices[Number(iStr)]); },
  leave() { sfx('click'); G.shopPick = false; G.restPick = false; finishNode(); },
};
bindInput(G, actions);
const shot = params.get('shot');
if (shot) {
  G.shotMode = true;
  stageShot(shot, G, { newRun, enterNode });
} else {
  render(G);
}
// Periodic cleanup so floating damage numbers fade out of the DOM.
setInterval(() => {
  if (G.shotMode || G.screen !== 'combat' || !G.combat) return;
  const before = G.combat.floaters.length;
  G.combat.floaters = G.combat.floaters.filter((f) => Date.now() - f.born < 1700);
  if (G.combat.floaters.length !== before) render(G);
}, 400);
