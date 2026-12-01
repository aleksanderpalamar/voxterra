const RUSH_NAME = 'Adrenaline Rush';
const RUSH_KEY_HINT = 'R';

export function formatRushStatus({ usesLeft, maxUses, activeRemaining, rechargeRemaining }) {
  if (activeRemaining > 0) return `${RUSH_NAME} ativa · ${Math.ceil(activeRemaining)} s`;
  const uses = `${RUSH_KEY_HINT} · ${RUSH_NAME} ${usesLeft}/${maxUses}`;
  if (usesLeft === maxUses) return uses;
  return `${uses} · recarga ${Math.ceil(rechargeRemaining)} s`;
}
