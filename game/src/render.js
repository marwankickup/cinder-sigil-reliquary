// All screen rendering: title, tower map, combat arena, rewards and rooms.
// Revision notes: enemy intents now carry a plain-language caption under the
// icon so a first-time viewer can read the fight at a glance; floating damage
// sits on a dark pill over the sprite (never hidden behind the intent bubble);
// targetable enemies get an explicit TARGET tag while a card is selected; the
// map labels every floor and marks the player's current room; the reward
// screen is vertically centred with deck context.
import { NODE_ICON, NODE_LABEL, RARITY_COLOR, TYPE_LABEL } from './config.js';
import { cardDef, RELIC_BY_ID, POTION_BY_ID } from './cards.js';
import { enemySvg, playerSvg, cardIconSvg } from './enemies.js';
import { intentInfo, canPlay } from './combat.js';
import { isMuted } from './audio.js';

export const SCREENS = { TITLE: 'title', MAP: 'map', COMBAT: 'combat', REWARD: 'reward', SHOP: 'shop', REST: 'rest', EVENT: 'event', TREASURE: 'treasure', END: 'end' };

function esc(s) { return String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch])); }
function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${max}</span></div>`;
}
function statusChips(o) {
  const chips = [];
  if (o.block > 0) chips.push(`<span class="chip block">⬢ ${o.block} Block</span>`);
  if (o.str) chips.push(`<span class="chip str">▲ ${o.str} Strength</span>`);
  if (o.weak > 0) chips.push(`<span class="chip weak">▼ ${o.weak} Weak</span>`);
  if (o.vuln > 0) chips.push(`<span class="chip vuln">✸ ${o.vuln} Vulnerable</span>`);
  if (o.burn > 0) chips.push(`<span class="chip burn">✹ ${o.burn} Burn</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '<div class="chips empty"></div>';
}
export function cardHtml(inst, opts = {}) {
  const def = cardDef(inst);
  const cls = ['card', 'rarity-' + def.rarity];
  if (opts.selected) cls.push('selected');
  if (opts.disabled) cls.push('disabled');
  if (opts.big) cls.push('big');
  const attrs = opts.act ? `data-act="${opts.act}" data-arg="${opts.arg ?? inst.uid}"` : '';
  return `<div class="${cls.join(' ')}" ${attrs} style="--rc:${RARITY_COLOR[def.rarity]}" title="${esc(def.displayName)}">
    <div class="cost">${def.cost}</div>
    <div class="card-name">${esc(def.displayName)}</div>
    <div class="card-art">${cardIconSvg(def.icon, opts.big ? 66 : 50)}</div>
    <div class="card-type">${TYPE_LABEL[def.type]} · ${def.rarity}</div>
    <div class="card-text">${esc(def.text)}</div>
    ${opts.price ? `<div class="card-price">◉ ${opts.price} Gold</div>` : ''}
    ${opts.key ? `<div class="card-key">${opts.key}</div>` : ''}
  </div>`;
}
function hud(G) {
  const run = G.run;
  if (!run) return '';
  const relics = run.relics.map((id) => {
    const r = RELIC_BY_ID[id];
    return `<span class="relic" title="${esc(r.name)}: ${esc(r.text)}">${r.icon}</span>`;
  }).join('') || '<span class="relic-none">No relics yet</span>';
  const potions = [0, 1].map((i) => {
    const p = run.potions[i] ? POTION_BY_ID[run.potions[i]] : null;
    if (!p) return '<span class="potion empty" title="Empty potion slot">·</span>';
    const usable = G.screen === 'combat' && G.combat && !G.combat.over;
    return `<button class="potion" ${usable ? `data-act="potion" data-arg="${p.id}"` : 'disabled'} style="--pc:${p.color}" title="${esc(p.name)}: ${esc(p.text)}">${p.icon}</button>`;
  }).join('');
  return `<div class="hud">
    <div class="hud-left">
      <span class="hud-item hp">♥ ${run.hp}/${run.maxHp}</span>
      <span class="hud-item gold">◉ ${run.gold}</span>
      <span class="hud-item">Floor ${run.floor || '—'}/15</span>
      <button class="hud-item btn" data-act="deck">Deck (${run.deck.length})</button>
    </div>
    <div class="hud-relics" title="Relics">${relics}</div>
    <div class="hud-right">${potions}
      <button class="hud-item btn" data-act="mute" title="Mute (M)">${isMuted() ? '🔇' : '🔊'}</button>
    </div>
  </div>`;
}
function deckOverlay(G) {
  if (!G.deckOpen || !G.run) return '';
  const cards = G.run.deck.slice().sort((a, b) => cardDef(a).displayName.localeCompare(cardDef(b).displayName));
  return `<div class="overlay"><div class="overlay-box">
    <div class="overlay-head"><h2>Your Deck (${cards.length})</h2><button class="btn" data-act="deck">Close</button></div>
    <div class="deck-grid">${cards.map((c) => cardHtml(c)).join('')}</div>
  </div></div>`;
}
function banner(G) {
  return G.banner ? `<div class="banner">${esc(G.banner)}</div>` : '';
}
function titleScreen(G) {
  return `<div class="screen title-screen">
    <div class="title-flame">${cardIconSvg('burst', 90)}</div>
    <h1>Cinder Sigil</h1><h2>The Ashen Reliquary</h2>
    <p class="tagline">You are the Sigilbearer. Climb the burning tower, forge a deck of ember sigils, and shatter the Reliquary Heart on floor 15.</p>
    <button class="btn primary big-btn" data-act="newrun">▶ New Run</button>
    <div class="howto">
      <p><b>How to play:</b> Pick a glowing room on the tower map. In combat, click a card, then click an enemy to strike — or press <b>1–9</b>. End your turn with <b>E</b>. Watch enemy <b>intent</b> above their heads: ⚔ attacks, ⬢ blocks, ▲ buffs, ▼ debuffs.</p>
      <p>Win fights to draft new cards, buy relics at shops, rest to heal or upgrade, and survive to the boss. Burn ticks each turn, Weak softens attacks, Vulnerable makes foes take +50% damage.</p>
      <p class="seed-line">Run seed: <b>${G.seed}</b> &nbsp;·&nbsp; add <code>?seed=123</code> to the address for a custom run</p>
    </div>
  </div>`;
}
function mapScreen(G) {
  const run = G.run;
  const W = 860, H = 560, top = 34, rowH = (H - top - 16) / 14;
  const pos = (n) => ({ x: 86 + n.x * (W - 150), y: H - 26 - (n.floor - 1) * rowH });
  let lines = '';
  for (const floor of run.map) for (const n of floor) {
    for (const id of n.next) {
      const t = run.map.flat().find((m) => m.id === id);
      const a = pos(n), b = pos(t);
      const done = n.visited && t.visited;
      const live = n.visited && t.available;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="map-line ${done ? 'done' : ''} ${live ? 'live' : ''}"/>`;
    }
  }
  let labels = '';
  for (let f = 1; f <= 15; f++) {
    const y = H - 26 - (f - 1) * rowH;
    labels += `<text x="34" y="${y + 4}" text-anchor="middle" class="floor-label">F${f}</text>`;
    labels += `<line x1="56" y1="${y}" x2="${W - 26}" y2="${y}" class="floor-guide"/>`;
  }
  let nodes = '';
  for (const floor of run.map) for (const n of floor) {
    const p = pos(n);
    const isCurrent = run.currentNode && run.currentNode.id === n.id;
    const cls = ['map-node', 'type-' + n.type, n.visited ? 'visited' : '', n.available ? 'available' : '', isCurrent ? 'current' : ''].join(' ');
    nodes += `<g class="${cls}" ${n.available ? `data-act="node" data-arg="${n.id}"` : ''}>
      <circle cx="${p.x}" cy="${p.y}" r="${n.type === 'boss' ? 21 : 16}"/>
      <text x="${p.x}" y="${p.y + 5}" text-anchor="middle">${NODE_ICON[n.type]}</text>
      ${isCurrent ? `<rect x="${p.x - 168}" y="${p.y - 9}" width="116" height="17" rx="5" class="here-bg"/><text x="${p.x - 110}" y="${p.y + 3}" text-anchor="middle" class="here-label">YOU ARE HERE</text>` : ''}
      <title>Floor ${n.floor}: ${NODE_LABEL[n.type]}</title></g>`;
  }
  const legend = Object.keys(NODE_LABEL).map((t) => `<span class="legend-item type-${t}">${NODE_ICON[t]} ${NODE_LABEL[t]}</span>`).join('');
  return `<div class="screen map-screen">
    <h2 class="screen-title">The Ashen Tower — choose your next room</h2>
    <div class="map-wrap"><svg viewBox="0 0 ${W} ${H}" class="map-svg">${labels}${lines}${nodes}</svg></div>
    <div class="legend">${legend}</div>
    <p class="hint">Glowing rooms are reachable. The run ends at the Boss on floor 15 — or when your HP runs out.</p>
  </div>`;
}
function floatersHtml(c, target, shotMode) {
  const now = Date.now();
  const list = c.floaters.filter((f) => f.target === target && (shotMode || now - f.born < 1600));
  return list.map((f, i) => `<div class="floater ${f.cls} ${shotMode ? 'static' : ''}" style="--fi:${i};margin-left:${(i % 3 - 1) * 34}px">${esc(f.text)}</div>`).join('');
}
function arenaEmbers() {
  // Deterministic decorative embers drifting up the arena backdrop.
  const spots = [[6, 78], [14, 40], [23, 66], [31, 24], [42, 82], [52, 36], [61, 70], [70, 20], [78, 58], [86, 30], [93, 74], [47, 52]];
  return `<div class="arena-embers" aria-hidden="true">${spots.map(([x, y], i) =>
    `<span class="ember" style="left:${x}%;top:${y}%;animation-delay:${(i % 5) * 0.7}s"></span>`).join('')}</div>`;
}
function combatScreen(G) {
  const c = G.combat, run = G.run;
  const selected = c.hand.find((h) => h.uid === c.selectedUid);
  const enemies = c.enemies.map((e) => {
    const info = intentInfo(e);
    const dead = e.hp <= 0;
    const flash = Date.now() - e.flash < 220;
    return `<div class="enemy ${dead ? 'dead' : ''} ${selected && !dead ? 'targetable' : ''}" data-act="enemy" data-arg="${e.key}">
      <div class="intent-wrap">
        <div class="intent ${info.cls}"><span class="intent-icon">${info.icon}</span> ${esc(info.label)}</div>
        <div class="intent-caption">${esc(info.detail)}</div>
      </div>
      ${selected && !dead ? '<div class="target-tag">▼ TARGET</div>' : ''}
      <div class="sprite ${flash ? 'hit' : ''}">${enemySvg(e.def, e.def.boss ? 210 : e.def.elite ? 170 : 140)}</div>
      <div class="enemy-name">${esc(e.def.name)}${e.phase2 ? ' <span class="phase">ENRAGED</span>' : ''}</div>
      ${hpBar(e.hp, e.maxHp)}
      ${statusChips(e)}
      <div class="floaters">${floatersHtml(c, e.key, G.shotMode)}</div>
    </div>`;
  }).join('');
  const energyOrbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<span class="orb ${i < c.energy ? 'full' : ''}"></span>`).join('');
  const hand = c.hand.map((inst, i) => cardHtml(inst, {
    act: 'card', arg: inst.uid, key: i + 1,
    selected: c.selectedUid === inst.uid, disabled: !canPlay(c, inst),
  })).join('');
  const powers = c.powers.length ? `<div class="powers">${c.powers.map((p) => `<span class="chip power">✦ ${esc(p.name)}</span>`).join('')}</div>` : '';
  const nextIntent = c.enemies.filter((e) => e.hp > 0)
    .map((e) => `${e.def.name}: ${intentInfo(e).detail}`).join(' · ');
  return `<div class="screen combat-screen">
    <div class="arena">
      ${arenaEmbers()}
      <div class="player-side">
        <div class="sprite player-sprite">${playerSvg(150)}</div>
        <div class="enemy-name">Sigilbearer</div>
        ${hpBar(run.hp, run.maxHp, 'player')}
        ${statusChips(c)}
        ${powers}
        <div class="floaters">${floatersHtml(c, 'player', G.shotMode)}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="intent-strip">Enemy intent — ${esc(nextIntent)}</div>
    <div class="combat-bottom">
      <div class="pile"><div class="pile-count">${c.drawPile.length}</div><div class="pile-label">Draw</div></div>
      <div class="energy-box">
        <div class="orbs">${energyOrbs}</div>
        <div class="energy-num">${c.energy}/${c.maxEnergy} Energy</div>
        <div class="turn-num">Turn ${c.turn}</div>
      </div>
      <div class="hand">${hand || '<div class="hand-empty">No cards in hand</div>'}</div>
      <div class="combat-actions">
        <button class="btn primary end-turn" data-act="endturn">End Turn ⏎</button>
        <div class="pile-row">
          <span class="pile-mini">Discard <b>${c.discard.length}</b></span>
          <span class="pile-mini">Exhaust <b>${c.exhaustPile.length}</b></span>
        </div>
        <div class="combat-hint">${selected ? 'Now click an enemy to play <b>' + esc(cardDef(selected).displayName) + '</b> (Esc to cancel)' : 'Click a card, then an enemy. Keys 1–9 · E end turn'}</div>
      </div>
    </div>
    <div class="combat-log">${c.log.slice(-3).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
  </div>`;
}
function rewardScreen(G) {
  const r = G.reward, run = G.run;
  const cards = r.cardIds.map((id, i) => {
    const inst = { uid: 'r' + i, id, upgraded: false };
    return cardHtml(inst, { act: 'rewardcard', arg: id, big: true });
  }).join('');
  return `<div class="screen reward-screen centered">
    <h2 class="screen-title">Victory! Choose a card</h2>
    <div class="reward-gains">
      <span class="gain gold">◉ +${r.gold} Gold</span>
      ${r.relic ? `<span class="gain relic-gain">${RELIC_BY_ID[r.relic].icon} Relic: ${esc(RELIC_BY_ID[r.relic].name)} — ${esc(RELIC_BY_ID[r.relic].text)}</span>` : ''}
      ${r.potion ? `<span class="gain">${POTION_BY_ID[r.potion].icon} Potion: ${esc(POTION_BY_ID[r.potion].name)}</span>` : ''}
      ${r.healed ? `<span class="gain">♥ Healed ${r.healed} HP</span>` : ''}
    </div>
    <div class="reward-cards">${cards}</div>
    <p class="hint">Your deck holds ${run.deck.length} cards on floor ${run.floor}. The chosen sigil joins it at once.</p>
    <button class="btn" data-act="skipreward">Skip — take no card</button>
  </div>`;
}
function shopScreen(G) {
  const s = G.shop, run = G.run;
  const cards = s.cards.map((item, i) => item.sold
    ? '<div class="card sold">SOLD</div>'
    : cardHtml({ uid: 's' + i, id: item.id, upgraded: false }, { act: 'buycard', arg: i, price: item.price, disabled: run.gold < item.price })).join('');
  return `<div class="screen shop-screen">
    <h2 class="screen-title">Ember Merchant — Floor ${run.floor}</h2>
    <p class="hint">Your gold: <b>◉ ${run.gold}</b>. Cards join your deck immediately.</p>
    <div class="shop-cards">${cards}</div>
    <div class="shop-row">
      ${s.relic ? `<button class="btn shop-btn" data-act="buyrelic" ${run.gold < s.relic.price ? 'disabled' : ''}>${RELIC_BY_ID[s.relic.id].icon} ${esc(RELIC_BY_ID[s.relic.id].name)} — ◉ ${s.relic.price}<small>${esc(RELIC_BY_ID[s.relic.id].text)}</small></button>` : '<span class="shop-sold">Relic sold</span>'}
      ${s.potion ? `<button class="btn shop-btn" data-act="buypotion" ${run.gold < s.potion.price || run.potions.length >= 2 ? 'disabled' : ''}>${POTION_BY_ID[s.potion.id].icon} ${esc(POTION_BY_ID[s.potion.id].name)} — ◉ ${s.potion.price}<small>${esc(POTION_BY_ID[s.potion.id].text)}</small></button>` : '<span class="shop-sold">Potion sold</span>'}
      <button class="btn shop-btn" data-act="removecard" ${run.gold < s.removePrice ? 'disabled' : ''}>✂ Remove a card — ◉ ${s.removePrice}<small>Thin your deck (price rises each time)</small></button>
    </div>
    ${G.shopPick ? `<div class="pick-box"><h3>Choose a card to remove:</h3><div class="deck-grid small">${run.deck.map((c) => cardHtml(c, { act: 'removepick', arg: c.uid })).join('')}</div><button class="btn" data-act="cancelpick">Cancel</button></div>` : ''}
    <button class="btn primary" data-act="leave">Leave shop →</button>
  </div>`;
}
function restScreen(G) {
  const run = G.run;
  const healAmt = Math.round(run.maxHp * (run.relics.includes('wardens_key') ? 0.5 : 0.3));
  return `<div class="screen rest-screen centered">
    <h2 class="screen-title">Rest Site — Floor ${run.floor}</h2>
    <p class="hint">The fire is warm. HP ${run.hp}/${run.maxHp}. Choose one:</p>
    <div class="choice-row">
      <button class="btn choice" data-act="restheal">✦ Rest<small>Heal ${healAmt} HP (${run.relics.includes('wardens_key') ? '50%' : '30%'} of max)</small></button>
      <button class="btn choice" data-act="restupgrade">⚒ Upgrade<small>Improve one card permanently (+)</small></button>
    </div>
    ${G.restPick ? `<div class="pick-box"><h3>Choose a card to upgrade:</h3><div class="deck-grid small">${run.deck.filter((c) => !c.upgraded).map((c) => cardHtml(c, { act: 'upgradepick', arg: c.uid })).join('') || '<p>All cards already upgraded.</p>'}</div><button class="btn" data-act="cancelpick">Cancel</button></div>` : ''}
  </div>`;
}
function eventScreen(G) {
  const ev = G.event;
  return `<div class="screen event-screen centered">
    <h2 class="screen-title">${esc(ev.title)}</h2>
    <p class="event-text">${esc(ev.text)}</p>
    ${G.eventResult ? `<p class="event-result">${esc(G.eventResult)}</p><button class="btn primary" data-act="leave">Continue →</button>`
      : `<div class="choice-col">${ev.choices.map((ch, i) => `<button class="btn choice" data-act="eventchoice" data-arg="${i}">${esc(ch.label)}</button>`).join('')}</div>`}
  </div>`;
}
function treasureScreen(G) {
  const r = G.treasureRelic ? RELIC_BY_ID[G.treasureRelic] : null;
  return `<div class="screen treasure-screen centered">
    <h2 class="screen-title">Treasure Vault</h2>
    <div class="treasure-chest">◆</div>
    ${r ? `<p class="event-result">You found the <b>${esc(r.name)}</b> ${r.icon} — ${esc(r.text)}</p>` : '<p class="event-result">The vault held 60 Gold instead.</p>'}
    <button class="btn primary" data-act="leave">Continue →</button>
  </div>`;
}
function endScreen(G) {
  const run = G.run;
  const deckNames = run.deck.map((c) => cardDef(c).displayName);
  const counts = {};
  for (const n of deckNames) counts[n] = (counts[n] || 0) + 1;
  const deckLine = Object.entries(counts).map(([n, k]) => (k > 1 ? `${n} ×${k}` : n)).join(' · ');
  return `<div class="screen end-screen">
    <h1 class="${run.won ? 'win' : 'lose'}">${run.won ? 'The Tower Falls Silent' : 'The Flame Goes Out'}</h1>
    <p class="tagline">${run.won ? 'The Reliquary Heart shatters. Dawn breaks over the Ashen Tower.' : 'Your sigils scatter as ash on floor ' + run.floor + '. The tower waits for another bearer.'}</p>
    <div class="score-grid">
      <div><b>${run.score}</b><span>Score</span></div>
      <div><b>${run.floor}/15</b><span>Floor reached</span></div>
      <div><b>${run.kills}</b><span>Enemies slain</span></div>
      <div><b>${run.cardsCollected}</b><span>Cards collected</span></div>
      <div><b>${run.elitesKilled}</b><span>Elites slain</span></div>
      <div><b>${run.relics.length}</b><span>Relics</span></div>
    </div>
    <p class="final-deck">Final deck (${run.deck.length}): ${esc(deckLine)}</p>
    <button class="btn primary big-btn" data-act="newrun">▶ New Run</button>
  </div>`;
}
export function render(G) {
  const app = document.getElementById('app');
  let body = '';
  switch (G.screen) {
    case 'title': body = titleScreen(G); break;
    case 'map': body = mapScreen(G); break;
    case 'combat': body = combatScreen(G); break;
    case 'reward': body = rewardScreen(G); break;
    case 'shop': body = shopScreen(G); break;
    case 'rest': body = restScreen(G); break;
    case 'event': body = eventScreen(G); break;
    case 'treasure': body = treasureScreen(G); break;
    case 'end': body = endScreen(G); break;
    default: body = titleScreen(G);
  }
  app.innerHTML = hud(G) + banner(G) + body + deckOverlay(G);
}
