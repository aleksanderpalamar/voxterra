import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BlockType } from '../src/world/blockTypes.js';
import { hasLegacyProps, upgradeLegacyProps } from '../src/world/legacyProps.js';
import { WallProp, wallPropBlock } from '../src/world/wallProps.js';

const SIGN = wallPropBlock(WallProp.SIGN, 'south');
const LANTERN = wallPropBlock(WallProp.LANTERN, 'south');

test('só chunks com a placa, lanterna ou rack antigos (dentro da parede) precisam de atualização', () => {
  assert.equal(hasLegacyProps(Uint8Array.from([BlockType.STONE, BlockType.AIR])), false);
  assert.equal(hasLegacyProps(Uint8Array.from([BlockType.STONE, BlockType.LEGACY_SIGN])), true);
  assert.equal(hasLegacyProps(Uint8Array.from([BlockType.LEGACY_LANTERN])), true);
  assert.equal(hasLegacyProps(Uint8Array.from([BlockType.LEGACY_WEAPON_RACK])), true);
});

test('a peça antiga volta a ser parede e a peça nova é pendurada só onde o save tem ar', () => {
  const saved = Uint8Array.from([BlockType.LEGACY_SIGN, BlockType.AIR, BlockType.LEGACY_LANTERN, BlockType.DIRT, BlockType.PLANKS]);
  const fresh = Uint8Array.from([BlockType.COBBLESTONE, SIGN, BlockType.COBBLESTONE, LANTERN, BlockType.COBBLESTONE]);
  assert.deepEqual([...upgradeLegacyProps(saved, fresh)], [BlockType.COBBLESTONE, SIGN, BlockType.COBBLESTONE, BlockType.DIRT, BlockType.PLANKS]);
  assert.equal(saved[0], BlockType.LEGACY_SIGN, 'o array salvo não é alterado');
});
