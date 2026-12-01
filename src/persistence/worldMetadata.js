import { parseCharacter } from '../character/characterRecord.js';

export const METADATA_VERSION = 2;

const LEGACY_VERSION_WITHOUT_CHARACTER = 1;
const PLAYER_FIELDS = Object.freeze(['x', 'y', 'z', 'yaw', 'pitch']);

function isRecord(value) {
  return typeof value === 'object' && value !== null;
}

function parsePlayer(raw) {
  if (!isRecord(raw)) return null;
  if (!PLAYER_FIELDS.every((field) => Number.isFinite(raw[field]))) return null;
  return Object.fromEntries(PLAYER_FIELDS.map((field) => [field, raw[field]]));
}

function parseStoredCharacter(raw) {
  if (raw.version === LEGACY_VERSION_WITHOUT_CHARACTER) return null;
  return parseCharacter(raw.character);
}

export function createWorldMetadata(seed, player, character, savedAt = Date.now()) {
  return { version: METADATA_VERSION, seed, player, character, savedAt };
}

export function parseWorldMetadata(raw) {
  if (!isRecord(raw)) return null;
  if (raw.version !== METADATA_VERSION && raw.version !== LEGACY_VERSION_WITHOUT_CHARACTER) return null;
  if (!Number.isInteger(raw.seed)) return null;
  const player = parsePlayer(raw.player);
  if (player === null) return null;
  return createWorldMetadata(raw.seed, player, parseStoredCharacter(raw), raw.savedAt);
}
