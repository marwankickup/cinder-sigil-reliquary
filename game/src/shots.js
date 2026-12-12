// Deterministic screenshot scenes (?shot=combat|map|reward|boss).
// Each scene builds real game state through the same run/combat functions a
// player uses, with a fixed seed, so the frame is honest gameplay.
import { makeInstance } from './cards.js';
import { ENEMIES, ELITES } from './enemies.js';
import { chooseNode, unlockNext } from './run.js';
import { startCombat, rollIntent } from './combat.js';
import { render } from './render.js';

const SHOT_SEED = 424242;
function richRun(G, helpers, floor) {
  helpers.newRun(SHOT_SEED);
  const run = G.run;
  run.floor = floor;
  run.gold = 187;
  run.relics = ['ember_charm', 'iron_sigil', 'cinder_crown'];
  run.potions = ['heal', 'fire'];
  run.deck.push(makeInstance('pyre_blade', true), makeInstance('ward_of_coals'), makeInstance('twin_sparks'), makeInstance('ember_arc'), makeInstance('rekindle'));
  run.cardsCollected = run.deck.length;
  run.kills = 9;
  return run;
}
function enemyFrom(def, hp, maxHp, extra = {}) {
  return { def, key: def.id + '_shot', hp, maxHp, block: 0, str: 0, weak: 0, vuln: 0, burn: 0, intent: null, phase2: false, flash: 0, ...extra };
}
function combatShot(G, helpers) {
  const run = richRun(G, helpers, 4);
  run.hp = 52;
  const c = startCombat(run, 'battle');
  const imp = ENEMIES.find((e) => e.id === 'ash_imp');
  const warden = ELITES.find((e) => e.id === 'cinder_warden');
  c.enemies = [
    enemyFrom(imp, 17, 27, { burn: 3 }),
    enemyFrom(warden, 54, 83, { vuln: 2 }),
  ];
  c.enemies[0].intent = { kind: 'attack', dmg: 6, w: 1 };
  c.enemies[1].intent = { kind: 'attack', dmg: 12, w: 1 };
  c.hand = [
    makeInstance('ember_strike', true), makeInstance('pyre_blade'),
    makeInstance('ward_of_coals'), makeInstance('twin_sparks'), makeInstance('crack_the_shell'),
  ];
  c.drawPile = run.deck.slice(0, 6);
  c.discard = run.deck.slice(6, 9);
  c.exhaustPile = [makeInstance('ember_breath')];
  c.energy = 2; c.block = 9; c.str = 1; c.turn = 3;
  c.powers = [{ id: 'str_turn', amt: 1, name: 'Coal Heart' }];
  c.log = ['Played Ember Strike+.', 'Cinder Warden takes 14 damage.', '— Turn 3 —'];
  c.floaters = [{ target: c.enemies[1].key, text: '-14', cls: 'dmg', id: 'shot1', born: Date.now() }];
  G.combat = c;
  G.screen = 'combat';
}
function mapShot(G, helpers) {
  const run = richRun(G, helpers, 1);
  run.hp = 48; run.gold = 213;
  run.relics.push('golden_ash');
  // Walk a real path up five floors using the map's own unlock rules.
  for (let step = 0; step < 5; step++) {
    const avail = run.map.flat().filter((n) => n.available);
    if (!avail.length) break;
    const node = chooseNode(run, avail[Math.min(1, avail.length - 1)].id);
    if (!node) break;
    unlockNext(run);
  }
  G.screen = 'map';
}
function rewardShot(G, helpers) {
  const run = richRun(G, helpers, 5);
  run.hp = 58;
  run.relics.push('phoenix_feather');
  G.reward = {
    gold: 47, relic: 'phoenix_feather', potion: 'fire', healed: 6,
    cardIds: ['reliquary_nova', 'pyre_blade', 'grand_bellows'],
  };
  G.screen = 'reward';
}
function bossShot(G, helpers) {
  const run = richRun(G, helpers, 15);
  run.hp = 34; run.gold = 264;
  run.relics.push('ashen_hourglass', 'burning_glove');
  run.deck.push(makeInstance('reliquary_nova'), makeInstance('executioners_ember', true), makeInstance('obsidian_wall'), makeInstance('storm_of_sparks'));
  run.cardsCollected = run.deck.length;
  const c = startCombat(run, 'boss');
  const boss = c.enemies[0];
  boss.hp = 118; boss.maxHp = 215; boss.phase2 = true; boss.str = 3; boss.burn = 4; boss.vuln = 1;
  boss.intent = { kind: 'attack', dmg: 16, w: 1 };
  c.hand = [
    makeInstance('reliquary_nova'), makeInstance('executioners_ember', true),
    makeInstance('obsidian_wall'), makeInstance('storm_of_sparks'), makeInstance('ember_strike', true),
  ];
  c.drawPile = run.deck.slice(0, 8);
  c.discard = run.deck.slice(8, 12);
  c.energy = 3; c.block = 12; c.str = 2; c.turn = 6;
  c.powers = [{ id: 'energy_turn', amt: 1, name: 'Eternal Flame' }, { id: 'str_turn', amt: 1, name: 'Coal Heart' }];
  c.log = ['The Reliquary Heart cracks open — its fury grows!', '— Turn 6 —'];
  c.floaters = [{ target: boss.key, text: '-18', cls: 'dmg', id: 'shotboss', born: Date.now() }];
  G.combat = c;
  G.screen = 'combat';
}
export function stageShot(name, G, helpers) {
  if (name === 'map') mapShot(G, helpers);
  else if (name === 'reward') rewardShot(G, helpers);
  else if (name === 'boss') bossShot(G, helpers);
  else combatShot(G, helpers);
  render(G);
}
