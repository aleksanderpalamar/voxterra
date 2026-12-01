const RUSH_NAME = 'Adrenaline Rush';
const RUSH_KEY_HINT = 'R';

export function formatRushStatus({ usesLeft, maxUses, activeRemaining }) {
  if (activeRemaining > 0) return `${RUSH_NAME} ativa · ${Math.ceil(activeRemaining)} s`;
  const uses = `${RUSH_KEY_HINT} · ${RUSH_NAME} ${usesLeft}/${maxUses}`;
  return usesLeft === 0 ? `${uses} · recarrega ao descansar` : uses;
}
