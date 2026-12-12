// Card pool, relics and potions. Every card is an original "ember sigil".
// Effect fields are interpreted by combat.js: dmg, hits, block, draw, energy,
// burn/weak/vuln (applied to target), str (self), heal, exhaust, retain, power.
export const CARDS = [
  // ---- starter ----
  { id: 'ember_strike', name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', icon: 'flame', target: 'enemy', dmg: 6, up: { dmg: 9 }, text: 'Deal 6 damage.' },
  { id: 'ash_guard', name: 'Ash Guard', cost: 1, type: 'skill', rarity: 'starter', icon: 'shield', target: 'self', block: 5, up: { block: 8 }, text: 'Gain 5 Block.' },
  { id: 'sigil_flare', name: 'Sigil Flare', cost: 2, type: 'attack', rarity: 'starter', icon: 'burst', target: 'enemy', dmg: 11, burn: 2, up: { dmg: 14, burn: 3 }, text: 'Deal 11 damage. Apply 2 Burn.' },
  // ---- common attacks ----
  { id: 'cinder_jab', name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common', icon: 'flame', target: 'enemy', dmg: 3, up: { dmg: 5 }, text: 'Deal 3 damage.' },
  { id: 'twin_sparks', name: 'Twin Sparks', cost: 1, type: 'attack', rarity: 'common', icon: 'twin', target: 'enemy', dmg: 3, hits: 2, up: { dmg: 4 }, text: 'Deal 3 damage twice.' },
  { id: 'soot_lash', name: 'Soot Lash', cost: 1, type: 'attack', rarity: 'common', icon: 'lash', target: 'enemy', dmg: 5, weak: 1, up: { dmg: 7, weak: 2 }, text: 'Deal 5 damage. Apply 1 Weak.' },
  { id: 'ember_arc', name: 'Ember Arc', cost: 1, type: 'attack', rarity: 'common', icon: 'arc', target: 'all', dmg: 4, up: { dmg: 6 }, text: 'Deal 4 damage to ALL enemies.' },
  { id: 'kindle_cut', name: 'Kindle Cut', cost: 1, type: 'attack', rarity: 'common', icon: 'flame', target: 'enemy', dmg: 4, burn: 3, up: { dmg: 6, burn: 4 }, text: 'Deal 4 damage. Apply 3 Burn.' },
  { id: 'slag_smash', name: 'Slag Smash', cost: 2, type: 'attack', rarity: 'common', icon: 'hammer', target: 'enemy', dmg: 13, up: { dmg: 17 }, text: 'Deal 13 damage.' },
  { id: 'ashen_throw', name: 'Ashen Throw', cost: 1, type: 'attack', rarity: 'common', icon: 'arc', target: 'random', dmg: 7, up: { dmg: 10 }, text: 'Deal 7 damage to a random enemy.' },
  // ---- common skills ----
  { id: 'ward_of_coals', name: 'Ward of Coals', cost: 1, type: 'skill', rarity: 'common', icon: 'shield', target: 'self', block: 7, up: { block: 10 }, text: 'Gain 7 Block.' },
  { id: 'smoke_veil', name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common', icon: 'veil', target: 'all', weak: 2, up: { weak: 3 }, text: 'Apply 2 Weak to ALL enemies.' },
  { id: 'crack_the_shell', name: 'Crack the Shell', cost: 1, type: 'skill', rarity: 'common', icon: 'crack', target: 'enemy', vuln: 2, up: { vuln: 3 }, text: 'Apply 2 Vulnerable.' },
  { id: 'rekindle', name: 'Rekindle', cost: 1, type: 'skill', rarity: 'common', icon: 'draw', target: 'self', draw: 2, up: { draw: 3 }, text: 'Draw 2 cards.' },
  { id: 'ember_breath', name: 'Ember Breath', cost: 0, type: 'skill', rarity: 'common', icon: 'burst', target: 'self', energy: 1, exhaust: true, up: { energy: 2 }, text: 'Gain 1 Energy. Exhaust.' },
  { id: 'soot_shield', name: 'Soot Shield', cost: 2, type: 'skill', rarity: 'common', icon: 'shield', target: 'self', block: 11, draw: 1, up: { block: 14, draw: 1 }, text: 'Gain 11 Block. Draw 1 card.' },
  { id: 'patient_flame', name: 'Patient Flame', cost: 1, type: 'skill', rarity: 'common', icon: 'veil', target: 'self', block: 4, retain: true, up: { block: 6 }, text: 'Gain 4 Block. Retain.' },
  // ---- uncommon ----
  { id: 'pyre_blade', name: 'Pyre Blade', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'blade', target: 'enemy', dmg: 9, burn: 4, up: { dmg: 12, burn: 5 }, text: 'Deal 9 damage. Apply 4 Burn.' },
  { id: 'triple_ember', name: 'Triple Ember', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'twin', target: 'enemy', dmg: 4, hits: 3, up: { dmg: 5 }, text: 'Deal 4 damage 3 times.' },
  { id: 'furnace_sweep', name: 'Furnace Sweep', cost: 2, type: 'attack', rarity: 'uncommon', icon: 'arc', target: 'all', dmg: 8, up: { dmg: 11 }, text: 'Deal 8 damage to ALL enemies.' },
  { id: 'molten_pierce', name: 'Molten Pierce', cost: 1, type: 'attack', rarity: 'uncommon', icon: 'blade', target: 'enemy', dmg: 6, vuln: 1, up: { dmg: 8, vuln: 2 }, text: 'Deal 6 damage. Apply 1 Vulnerable.' },
  { id: 'bellows', name: 'Bellows', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'draw', target: 'self', draw: 2, energy: 1, up: { draw: 2, energy: 2 }, text: 'Draw 2 cards. Gain 1 Energy.' },
  { id: 'iron_cinders', name: 'Iron Cinders', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'shield', target: 'self', block: 6, str: 1, up: { block: 8, str: 1 }, text: 'Gain 6 Block and 1 Strength.' },
  { id: 'ashen_rite', name: 'Ashen Rite', cost: 0, type: 'skill', rarity: 'uncommon', icon: 'burst', target: 'self', draw: 1, exhaust: true, up: { draw: 2 }, text: 'Draw 1 card. Exhaust.' },
  { id: 'ember_mend', name: 'Ember Mend', cost: 1, type: 'skill', rarity: 'uncommon', icon: 'mend', target: 'self', heal: 6, exhaust: true, up: { heal: 9 }, text: 'Heal 6 HP. Exhaust.' },
  { id: 'coal_heart', name: 'Coal Heart', cost: 1, type: 'power', rarity: 'uncommon', icon: 'heart', target: 'self', power: 'str_turn', up: { powerAmt: 2 }, text: 'Power: gain 1 Strength each turn.' },
  { id: 'ashen_aegis', name: 'Ashen Aegis', cost: 1, type: 'power', rarity: 'uncommon', icon: 'shield', target: 'self', power: 'block_turn', up: { powerAmt: 5 }, text: 'Power: gain 3 Block each turn.' },
  { id: 'ember_brand', name: 'Ember Brand', cost: 1, type: 'power', rarity: 'uncommon', icon: 'flame', target: 'self', power: 'burn_attack', up: { powerAmt: 2 }, text: 'Power: your Attacks apply 1 Burn.' },
  // ---- rare ----
  { id: 'reliquary_nova', name: 'Reliquary Nova', cost: 3, type: 'attack', rarity: 'rare', icon: 'burst', target: 'all', dmg: 16, burn: 3, up: { dmg: 20, burn: 4 }, text: 'Deal 16 damage and 3 Burn to ALL enemies.' },
  { id: 'executioners_ember', name: "Executioner's Ember", cost: 2, type: 'attack', rarity: 'rare', icon: 'blade', target: 'enemy', dmg: 14, up: { dmg: 18 }, text: 'Deal 14 damage. +10 vs Vulnerable foes.' },
  { id: 'phoenix_sigil', name: 'Phoenix Sigil', cost: 2, type: 'skill', rarity: 'rare', icon: 'mend', target: 'self', heal: 12, block: 8, exhaust: true, up: { heal: 16, block: 10 }, text: 'Heal 12 HP. Gain 8 Block. Exhaust.' },
  { id: 'eternal_flame', name: 'Eternal Flame', cost: 2, type: 'power', rarity: 'rare', icon: 'heart', target: 'self', power: 'energy_turn', up: { powerAmt: 1, cost: 1 }, text: 'Power: gain 1 Energy each turn.' },
  { id: 'storm_of_sparks', name: 'Storm of Sparks', cost: 2, type: 'attack', rarity: 'rare', icon: 'twin', target: 'random', dmg: 3, hits: 5, up: { dmg: 4 }, text: 'Deal 3 damage to random enemies 5 times.' },
  { id: 'grand_bellows', name: 'Grand Bellows', cost: 1, type: 'skill', rarity: 'rare', icon: 'draw', target: 'self', draw: 3, energy: 1, up: { draw: 4, energy: 1 }, text: 'Draw 3 cards. Gain 1 Energy.' },
  { id: 'obsidian_wall', name: 'Obsidian Wall', cost: 2, type: 'skill', rarity: 'rare', icon: 'shield', target: 'self', block: 16, retain: true, up: { block: 20 }, text: 'Gain 16 Block. Retain.' },
  { id: 'sigil_of_ruin', name: 'Sigil of Ruin', cost: 1, type: 'skill', rarity: 'rare', icon: 'crack', target: 'all', vuln: 2, weak: 1, up: { vuln: 3, weak: 2 }, text: 'Apply 2 Vulnerable and 1 Weak to ALL enemies.' },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(makeInstance('ember_strike'));
  for (let i = 0; i < 4; i++) deck.push(makeInstance('ash_guard'));
  deck.push(makeInstance('sigil_flare'));
  return deck;
}
let uid = 1;
export function makeInstance(id, upgraded = false) {
  return { uid: uid++, id, upgraded };
}
export function cardDef(inst) {
  const base = CARD_BY_ID[inst.id];
  if (!inst.upgraded) return { ...base, displayName: base.name };
  const d = { ...base, ...base.up, displayName: base.name + '+' };
  if (inst.id === 'eternal_flame') d.cost = 1;
  d.text = upgradedText(base);
  return d;
}
function upgradedText(base) {
  const d = { ...base, ...base.up };
  const parts = [];
  if (d.dmg) parts.push(`Deal ${d.dmg} damage${d.hits > 1 ? ` ${d.hits} times` : ''}${d.target === 'all' ? ' to ALL enemies' : d.target === 'random' ? ' to random enemies' : ''}.`);
  if (d.block) parts.push(`Gain ${d.block} Block.`);
  if (d.burn) parts.push(`Apply ${d.burn} Burn.`);
  if (d.weak) parts.push(`Apply ${d.weak} Weak.`);
  if (d.vuln) parts.push(`Apply ${d.vuln} Vulnerable.`);
  if (d.str) parts.push(`Gain ${d.str} Strength.`);
  if (d.draw) parts.push(`Draw ${d.draw} card${d.draw > 1 ? 's' : ''}.`);
  if (d.energy) parts.push(`Gain ${d.energy} Energy.`);
  if (d.heal) parts.push(`Heal ${d.heal} HP.`);
  if (d.power) parts.push(base.text);
  if (d.exhaust) parts.push('Exhaust.');
  if (d.retain) parts.push('Retain.');
  return parts.join(' ') || base.text;
}
export function rewardPool(rng, floor) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const picks = [];
  const used = new Set();
  while (picks.length < 3) {
    const rarity = rng.weighted([
      { v: 'common', w: 55 }, { v: 'uncommon', w: 32 }, { v: 'rare', w: 13 + Math.min(10, floor) },
    ]);
    const cands = pool.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!cands.length) continue;
    const c = rng.pick(cands);
    used.add(c.id); picks.push(c.id);
  }
  return picks;
}
export const RELICS = [
  { id: 'ember_charm', name: 'Ember Charm', icon: '◆', text: '+1 Energy on the first turn of each combat.' },
  { id: 'soot_boots', name: 'Soot Boots', icon: '▲', text: 'Draw 1 extra card on the first turn.' },
  { id: 'iron_sigil', name: 'Iron Sigil', icon: '■', text: 'Start each combat with 8 Block.' },
  { id: 'phoenix_feather', name: 'Phoenix Feather', icon: '✦', text: 'Heal 6 HP after each Elite victory.' },
  { id: 'golden_ash', name: 'Golden Ash', icon: '●', text: 'Gain 25% more Gold from combats.' },
  { id: 'coal_pendant', name: 'Coal Pendant', icon: '♥', text: '+10 Max HP.' },
  { id: 'merchant_seal', name: 'Merchant Seal', icon: '◉', text: 'Shop prices are 20% lower.' },
  { id: 'burning_glove', name: 'Burning Glove', icon: '✿', text: 'Your first Attack each combat applies 2 Burn.' },
  { id: 'ashen_hourglass', name: 'Ashen Hourglass', icon: '◐', text: 'Every 3rd turn, gain 1 Energy.' },
  { id: 'wardens_key', name: "Warden's Key", icon: '⚿', text: 'Resting heals 50% instead of 30%.' },
  { id: 'cinder_crown', name: 'Cinder Crown', icon: '♛', text: 'Start each combat with 1 Strength.' },
  { id: 'smoke_bottle', name: 'Smoke Bottle', icon: '◍', text: 'Gain a random Potion after each Elite.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
export const POTIONS = [
  { id: 'heal', name: 'Ember Tonic', icon: '♥', color: '#e65c4d', text: 'Heal 20 HP.' },
  { id: 'fire', name: 'Fire Flask', icon: '✸', color: '#f28c3c', text: 'Deal 15 damage to a random enemy.' },
  { id: 'block', name: 'Stone Draught', icon: '⬢', color: '#5ec8e6', text: 'Gain 12 Block.' },
];
export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));
export function cardPrice(def) {
  return def.rarity === 'rare' ? 150 : def.rarity === 'uncommon' ? 95 : 55;
}
