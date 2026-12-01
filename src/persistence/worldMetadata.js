import { parseCharacter } from '../character/characterRecord.js';
import { parseSurvival } from './survivalRecord.js';

export const METADATA_VERSION = 3;

const LEGACY_VERSION_WITHOUT_CHARACTER = 1;
const LEGACY_VERSION_WITHOUT_SURVIVAL = 2;
const SUPPORTED_VERSIONS = Object.freeze([LEGACY_VERSION_WITHOUT_CHARACTER, LEGACY_VERSION_WITHOUT_SURVIVAL, METADATA_VERSION]);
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

function parseStoredSurvival(raw) {
  if (raw.version !== METADATA_VERSION) return null;
  return parseSurvival(raw.survival);
}

export function createWorldMetadata(seed, player, character, survival, savedAt = Date.now()) {
  return { version: METADATA_VERSION, seed, player, character, survival, savedAt };
}

export function parseWorldMetadata(raw) {
  if (!isRecord(raw)) return null;
  if (!SUPPORTED_VERSIONS.includes(raw.version)) return null;
  if (!Number.isInteger(raw.seed)) return null;
  const player = parsePlayer(raw.player);
  if (player === null) return null;
  return createWorldMetadata(raw.seed, player, parseStoredCharacter(raw), parseStoredSurvival(raw), raw.savedAt);
}
