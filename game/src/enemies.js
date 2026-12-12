// Enemy roster: 8 regular foes, 3 elites, 1 boss. All names and shapes are
// original. Sprites are procedural layered SVG silhouettes drawn per kind.
export const ENEMIES = [
  { id: 'ash_imp', name: 'Ash Imp', kind: 'imp', hp: [24, 30], color: '#e65c4d', accent: '#ffb03c', moves: [
    { kind: 'attack', dmg: 6, w: 5 }, { kind: 'attack', dmg: 4, hits: 2, w: 3 }, { kind: 'debuff', burn: 2, w: 2 } ] },
  { id: 'cinder_wisp', name: 'Cinder Wisp', kind: 'wisp', hp: [18, 24], color: '#f28c3c', accent: '#ffe08a', moves: [
    { kind: 'attack', dmg: 5, w: 4 }, { kind: 'buff', str: 2, w: 2 }, { kind: 'attack', dmg: 8, w: 2 } ] },
  { id: 'soot_hound', name: 'Soot Hound', kind: 'hound', hp: [30, 38], color: '#8a6a4d', accent: '#e65c4d', moves: [
    { kind: 'attack', dmg: 7, w: 5 }, { kind: 'attack', dmg: 5, hits: 2, w: 3 }, { kind: 'block', block: 8, w: 2 } ] },
  { id: 'kiln_golem', name: 'Kiln Golem', kind: 'golem', hp: [42, 52], color: '#b08a5e', accent: '#f28c3c', moves: [
    { kind: 'attack', dmg: 10, w: 4 }, { kind: 'block', block: 12, w: 3 }, { kind: 'attack', dmg: 14, w: 2 } ] },
  { id: 'smoke_wraith', name: 'Smoke Wraith', kind: 'wraith', hp: [26, 34], color: '#9a8fb0', accent: '#5ec8e6', moves: [
    { kind: 'debuff', weak: 2, w: 3 }, { kind: 'attack', dmg: 8, w: 4 }, { kind: 'debuff', vuln: 2, w: 2 } ] },
  { id: 'ember_acolyte', name: 'Ember Acolyte', kind: 'acolyte', hp: [28, 36], color: '#c94f6d', accent: '#ffb03c', moves: [
    { kind: 'attack', dmg: 7, w: 4 }, { kind: 'buff', str: 2, w: 2 }, { kind: 'attack', dmg: 6, burn: 2, w: 3 } ] },
  { id: 'slag_beetle', name: 'Slag Beetle', kind: 'beetle', hp: [36, 46], color: '#6d8a5e', accent: '#d8c26a', moves: [
    { kind: 'block', block: 10, w: 3 }, { kind: 'attack', dmg: 9, w: 4 }, { kind: 'attack', dmg: 12, w: 2 } ] },
  { id: 'pyre_jester', name: 'Pyre Jester', kind: 'jester', hp: [32, 40], color: '#7a5ec8', accent: '#f2b63c', moves: [
    { kind: 'attack', dmg: 3, hits: 3, w: 3 }, { kind: 'debuff', weak: 1, vuln: 1, w: 2 }, { kind: 'attack', dmg: 11, w: 3 } ] },
];
export const ELITES = [
  { id: 'cinder_warden', name: 'Cinder Warden', kind: 'warden', hp: [78, 88], color: '#a63d2e', accent: '#f2b63c', elite: true, moves: [
    { kind: 'attack', dmg: 12, w: 4 }, { kind: 'block', block: 14, w: 2 }, { kind: 'attack', dmg: 8, hits: 2, w: 3 }, { kind: 'buff', str: 2, w: 2 } ] },
  { id: 'ashen_colossus', name: 'Ashen Colossus', kind: 'colossus', hp: [95, 110], color: '#7d6a55', accent: '#e65c4d', elite: true, moves: [
    { kind: 'attack', dmg: 16, w: 3 }, { kind: 'attack', dmg: 10, w: 3 }, { kind: 'block', block: 16, w: 2 }, { kind: 'debuff', vuln: 2, w: 2 } ] },
  { id: 'flame_oracle', name: 'Flame Oracle', kind: 'oracle', hp: [70, 80], color: '#c94f6d', accent: '#5ec8e6', elite: true, moves: [
    { kind: 'debuff', burn: 3, w: 3 }, { kind: 'attack', dmg: 11, w: 3 }, { kind: 'buff', str: 3, w: 2 }, { kind: 'attack', dmg: 7, hits: 2, w: 3 } ] },
];
export const BOSS = { id: 'reliquary_heart', name: 'The Reliquary Heart', kind: 'heart', hp: [205, 225], color: '#8e2434', accent: '#ffb03c', boss: true,
  moves: [
    { kind: 'attack', dmg: 13, w: 4 }, { kind: 'attack', dmg: 7, hits: 2, w: 3 }, { kind: 'block', block: 18, w: 2 }, { kind: 'debuff', burn: 3, w: 2 } ],
  phase2: [
    { kind: 'attack', dmg: 16, w: 4 }, { kind: 'attack', dmg: 6, hits: 3, w: 3 }, { kind: 'buff', str: 3, w: 2 }, { kind: 'debuff', weak: 2, vuln: 1, w: 2 } ] };
export function encounterFor(rng, floor, nodeType) {
  if (nodeType === 'boss') return [BOSS];
  if (nodeType === 'elite') return [rng.pick(ELITES)];
  const count = floor <= 2 ? 1 : rng.weighted([{ v: 1, w: 4 }, { v: 2, w: 4 }, { v: 3, w: 2 }]);
  const list = [];
  for (let i = 0; i < count; i++) list.push(rng.pick(ENEMIES));
  return list;
}
export function scaleHp(base, floor) {
  return Math.round(base * (1 + Math.max(0, floor - 3) * 0.06));
}
// Procedural SVG sprite: layered silhouette per kind, no external art.
export function enemySvg(def, size = 150) {
  const c = def.color, a = def.accent;
  const eye = `<circle cx="42" cy="44" r="5" fill="#fff3d6"/><circle cx="58" cy="44" r="5" fill="#fff3d6"/><circle cx="42" cy="44" r="2.4" fill="#241a12"/><circle cx="58" cy="44" r="2.4" fill="#241a12"/>`;
  const shapes = {
    imp: `<path d="M50 12 L62 30 L78 22 L70 42 Q84 62 66 84 L34 84 Q16 62 30 42 L22 22 L38 30 Z" fill="${c}"/><path d="M34 84 L28 98 L40 92 L50 100 L60 92 L72 98 L66 84Z" fill="${a}"/>${eye}<path d="M40 58 Q50 64 60 58" stroke="#241a12" stroke-width="3" fill="none"/>`,
    wisp: `<path d="M50 6 Q72 30 66 52 Q80 44 72 66 Q62 92 50 96 Q38 92 28 66 Q20 44 34 52 Q28 30 50 6Z" fill="${c}"/><circle cx="50" cy="52" r="16" fill="${a}"/>${eye}`,
    hound: `<path d="M14 62 Q10 40 30 36 L44 20 L54 34 Q78 30 86 48 L92 62 L76 66 Q80 84 64 88 L36 88 Q18 84 14 62Z" fill="${c}"/><path d="M44 20 L38 8 L52 14Z" fill="${a}"/><circle cx="70" cy="50" r="4.5" fill="#fff3d6"/><path d="M80 62 L92 62 L84 70Z" fill="#fff3d6"/>`,
    golem: `<rect x="24" y="22" width="52" height="52" rx="10" fill="${c}"/><rect x="8" y="34" width="18" height="34" rx="8" fill="${c}"/><rect x="74" y="34" width="18" height="34" rx="8" fill="${c}"/><rect x="34" y="74" width="12" height="20" fill="${c}"/><rect x="54" y="74" width="12" height="20" fill="${c}"/><circle cx="50" cy="48" r="11" fill="${a}"/>${eye}`,
    wraith: `<path d="M50 8 Q76 22 72 52 Q78 74 64 96 L54 82 L44 96 L36 80 Q22 70 28 50 Q24 22 50 8Z" fill="${c}" opacity="0.92"/><circle cx="41" cy="42" r="6" fill="${a}"/><circle cx="59" cy="42" r="6" fill="${a}"/><ellipse cx="50" cy="60" rx="6" ry="9" fill="#241a12"/>`,
    acolyte: `<path d="M50 10 L66 34 L70 88 L30 88 L34 34Z" fill="${c}"/><path d="M50 10 L60 28 L40 28Z" fill="${a}"/><circle cx="50" cy="42" r="11" fill="#f2d8b0"/>${eye}<rect x="44" y="60" width="12" height="20" rx="3" fill="${a}"/>`,
    beetle: `<ellipse cx="50" cy="58" rx="34" ry="26" fill="${c}"/><path d="M50 32 L50 84" stroke="#241a12" stroke-width="3"/><circle cx="38" cy="50" r="5" fill="${a}"/><circle cx="62" cy="50" r="5" fill="${a}"/><path d="M20 44 L6 34 M20 62 L4 62 M22 76 L10 88 M80 44 L94 34 M80 62 L96 62 M78 76 L90 88" stroke="${c}" stroke-width="5" stroke-linecap="round"/>${eye}`,
    jester: `<circle cx="50" cy="48" r="24" fill="${c}"/><path d="M30 32 Q14 12 26 6 Q36 16 40 26Z" fill="${a}"/><path d="M70 32 Q86 12 74 6 Q64 16 60 26Z" fill="${a}"/><circle cx="26" cy="8" r="5" fill="${a}"/><circle cx="74" cy="8" r="5" fill="${a}"/>${eye}<path d="M38 58 Q50 70 62 58" stroke="#241a12" stroke-width="3" fill="none"/><path d="M36 72 L64 72 L58 94 L42 94Z" fill="${c}"/>`,
    warden: `<path d="M50 6 L70 22 L78 88 L22 88 L30 22Z" fill="${c}"/><path d="M50 6 L58 20 L42 20Z" fill="${a}"/><rect x="34" y="36" width="32" height="10" rx="4" fill="#241a12"/><circle cx="43" cy="41" r="3.4" fill="${a}"/><circle cx="57" cy="41" r="3.4" fill="${a}"/><path d="M38 60 L62 60 L58 80 L42 80Z" fill="${a}"/><path d="M14 30 L26 34 L22 70 L10 64Z" fill="${c}"/><path d="M86 30 L74 34 L78 70 L90 64Z" fill="${c}"/>`,
    colossus: `<rect x="20" y="16" width="60" height="58" rx="12" fill="${c}"/><rect x="2" y="28" width="20" height="44" rx="9" fill="${c}"/><rect x="78" y="28" width="20" height="44" rx="9" fill="${c}"/><path d="M30 74 L34 96 L46 96 L48 76Z" fill="${c}"/><path d="M70 74 L66 96 L54 96 L52 76Z" fill="${c}"/><path d="M38 30 L50 44 L62 30 L58 52 L42 52Z" fill="${a}"/>${eye}`,
    oracle: `<path d="M50 8 Q70 26 66 48 Q74 70 60 92 L40 92 Q26 70 34 48 Q30 26 50 8Z" fill="${c}"/><circle cx="50" cy="34" r="13" fill="#f2d8b0"/><circle cx="50" cy="34" r="6" fill="${a}"/><circle cx="50" cy="34" r="2.6" fill="#241a12"/><path d="M36 64 Q50 56 64 64 Q56 78 50 74 Q44 78 36 64Z" fill="${a}"/>`,
    heart: `<path d="M50 92 Q10 62 16 32 Q20 10 40 12 Q50 14 50 26 Q50 14 60 12 Q80 10 84 32 Q90 62 50 92Z" fill="${c}"/><path d="M50 26 Q38 40 42 56 Q46 68 50 76 Q54 68 58 56 Q62 40 50 26Z" fill="${a}"/><circle cx="38" cy="36" r="4.5" fill="#fff3d6"/><circle cx="62" cy="36" r="4.5" fill="#fff3d6"/><path d="M20 20 Q8 6 18 2 M80 20 Q92 6 82 2" stroke="${a}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  };
  const body = shapes[def.kind] || shapes.imp;
  return `<svg viewBox="0 0 100 104" width="${size}" height="${Math.round(size * 1.04)}" aria-hidden="true">${body}</svg>`;
}
export function playerSvg(size = 150) {
  return `<svg viewBox="0 0 100 104" width="${size}" height="${Math.round(size * 1.04)}" aria-hidden="true">
    <path d="M50 6 L64 26 L70 90 L30 90 L36 26Z" fill="#5a3d24"/>
    <path d="M50 6 L60 22 L40 22Z" fill="#f2b63c"/>
    <circle cx="50" cy="34" r="11" fill="#f2d8b0"/>
    <circle cx="46" cy="34" r="2.2" fill="#241a12"/><circle cx="54" cy="34" r="2.2" fill="#241a12"/>
    <path d="M40 52 L60 52 L56 74 L44 74Z" fill="#e65c4d"/>
    <circle cx="50" cy="62" r="6" fill="#ffe08a"/>
    <path d="M30 44 L16 62 L24 66 L34 54Z" fill="#5a3d24"/>
    <path d="M70 44 L86 30 L90 38 L74 56Z" fill="#5a3d24"/>
    <circle cx="88" cy="30" r="6" fill="#f28c3c"/>
  </svg>`;
}
export function cardIconSvg(icon, size = 54) {
  const paths = {
    flame: `<path d="M25 4 Q38 18 34 30 Q44 26 40 38 Q36 48 25 48 Q14 48 10 38 Q6 26 16 30 Q12 18 25 4Z" fill="#f28c3c"/><circle cx="25" cy="34" r="7" fill="#ffe08a"/>`,
    shield: `<path d="M25 4 L42 10 L42 26 Q42 40 25 48 Q8 40 8 26 L8 10Z" fill="#5ec8e6"/><path d="M25 10 L36 14 L36 26 Q36 36 25 42 Q14 36 14 26 L14 14Z" fill="#2b6f8e"/>`,
    burst: `<path d="M25 2 L29 16 L44 10 L35 22 L48 25 L35 28 L44 40 L29 34 L25 48 L21 34 L6 40 L15 28 L2 25 L15 22 L6 10 L21 16Z" fill="#f2b63c"/>`,
    twin: `<circle cx="17" cy="25" r="10" fill="#f28c3c"/><circle cx="33" cy="25" r="10" fill="#e65c4d"/><circle cx="17" cy="25" r="4" fill="#ffe08a"/><circle cx="33" cy="25" r="4" fill="#ffe08a"/>`,
    lash: `<path d="M8 44 Q20 10 42 8 Q26 24 30 40" stroke="#c94f6d" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="42" cy="8" r="5" fill="#f2b63c"/>`,
    arc: `<path d="M6 36 Q25 4 44 36" stroke="#f28c3c" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M44 36 L36 32 M44 36 L42 27" stroke="#ffe08a" stroke-width="5" stroke-linecap="round"/>`,
    hammer: `<rect x="10" y="8" width="26" height="14" rx="3" fill="#b08a5e"/><rect x="20" y="20" width="7" height="24" rx="3" fill="#7d5a34"/>`,
    veil: `<path d="M8 42 Q12 14 25 8 Q38 14 42 42 Q33 34 25 40 Q17 34 8 42Z" fill="#9a8fb0"/><circle cx="19" cy="24" r="3" fill="#fff3d6"/><circle cx="31" cy="24" r="3" fill="#fff3d6"/>`,
    crack: `<path d="M25 4 L20 18 L30 24 L18 32 L26 46" stroke="#f2b63c" stroke-width="5" fill="none" stroke-linejoin="round"/>`,
    draw: `<rect x="10" y="10" width="22" height="30" rx="3" fill="#5ec8e6" transform="rotate(-10 21 25)"/><rect x="20" y="8" width="22" height="30" rx="3" fill="#f2b63c" transform="rotate(8 31 23)"/>`,
    blade: `<path d="M36 4 L42 6 L24 36 L16 34Z" fill="#d8e6ee"/><path d="M16 34 L10 44 L16 46 L22 38Z" fill="#7d5a34"/>`,
    mend: `<circle cx="25" cy="25" r="16" fill="#7ec86a"/><path d="M25 14 L25 36 M14 25 L36 25" stroke="#fff3d6" stroke-width="6" stroke-linecap="round"/>`,
    heart: `<path d="M25 44 Q6 30 10 16 Q13 6 22 8 Q25 10 25 15 Q25 10 28 8 Q37 6 40 16 Q44 30 25 44Z" fill="#e65c4d"/>`,
  };
  return `<svg viewBox="0 0 50 50" width="${size}" height="${size}" aria-hidden="true">${paths[icon] || paths.flame}</svg>`;
}
