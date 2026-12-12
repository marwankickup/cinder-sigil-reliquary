// Input wiring: one delegated click handler plus keyboard shortcuts.
export function bindInput(G, actions) {
  document.getElementById('app').addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    const arg = el.dataset.arg;
    if (actions[act]) actions[act](arg, el);
  });
  document.addEventListener('keydown', (ev) => {
    const k = ev.key;
    if (k === 'm' || k === 'M') { actions.mute && actions.mute(); return; }
    if (G.screen !== 'combat' || !G.combat) return;
    if (k >= '1' && k <= '9') {
      const inst = G.combat.hand[Number(k) - 1];
      if (inst) actions.card(String(inst.uid));
    } else if (k === 'e' || k === 'E' || k === 'Enter') {
      ev.preventDefault();
      actions.endturn && actions.endturn();
    } else if (k === 'Escape') {
      actions.cancel && actions.cancel();
    }
  });
}
