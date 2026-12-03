import { parseCharacter } from '../character/characterRecord.js';
import { KitEdition } from '../inventory/startingKit.js';
import { parseInventoryState } from './inventoryRecord.js';
import { parseSurvival } from './survivalRecord.js';

export const METADATA_VERSION = 5;

const LEGACY_VERSION_WITHOUT_CHARACTER = 1;
const LEGACY_VERSION_WITHOUT_SURVIVAL = 2;
const LEGACY_VERSION_WITHOUT_INVENTORY = 3;
const LEGACY_VERSION_WITHOUT_CLASS_WEAPON = 4;
const SUPPORTED_VERSIONS = Object.freeze([
  LEGACY_VERSION_WITHOUT_CHARACTER,
  LEGACY_VERSION_WITHOUT_SURVIVAL,
  LEGACY_VERSION_WITHOUT_INVENTORY,
  LEGACY_VERSION_WITHOUT_CLASS_WEAPON,
  METADATA_VERSION,
]);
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
  if (raw.version < LEGACY_VERSION_WITHOUT_INVENTORY) return null;
  return parseSurvival(raw.survival);
}

function parseStoredInventory(raw) {
  if (raw.version < LEGACY_VERSION_WITHOUT_CLASS_WEAPON) return null;
  const state = parseInventoryState(raw.inventory);
  if (state === null) return null;
  const legacyKit = raw.version === LEGACY_VERSION_WITHOUT_CLASS_WEAPON ? KitEdition.CAMPFIRE_ONLY : KitEdition.CLASS_WEAPON;
  return { ...state, kit: state.kit ?? legacyKit };
}

function parseTime(raw) {
  return Number.isFinite(raw) && raw >= 0 ? raw : null;
}

function parseRecord(raw) {
  return isRecord(raw) ? raw : null;
}

export function createWorldMetadata({ seed, player, character, survival, inventory, time = null, social = null, storage = null, animals = null, beds = null, savedAt = Date.now() }) {
  return { version: METADATA_VERSION, seed, player, character, survival, inventory, time, social, storage, animals, beds, savedAt };
}

export function parseWorldMetadata(raw) {
  if (!isRecord(raw)) return null;
  if (!SUPPORTED_VERSIONS.includes(raw.version)) return null;
  if (!Number.isInteger(raw.seed)) return null;
  const player = parsePlayer(raw.player);
  if (player === null) return null;
  return createWorldMetadata({
    seed: raw.seed,
    player,
    character: parseStoredCharacter(raw),
    survival: parseStoredSurvival(raw),
    inventory: parseStoredInventory(raw),
    time: parseTime(raw.time),
    social: parseRecord(raw.social),
    storage: parseRecord(raw.storage),
    animals: parseRecord(raw.animals),
    beds: parseRecord(raw.beds),
    savedAt: raw.savedAt,
  });
}
