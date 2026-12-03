import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Architecture } from '../src/society/cultures.js';
import { isSolidBlock } from '../src/world/blockTypes.js';
import { ARCHITECTURE_STYLES, BuildingKind, styleFor } from '../src/settlement/architectureStyles.js';
import { Side, buildingBlockAt, buildingTop } from '../src/settlement/buildingShape.js';
import { buildingProps } from '../src/settlement/buildingProps.js';
import { WallProp, wallPropOf } from '../src/world/wallProps.js';
import { shapeOf } from '../src/world/blockShapes.js';
import { doorstep } from '../src/settlement/settlementPaths.js';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { chunkCoordinate } from '../src/world/chunkLayout.js';

function building(architecture, door = Side.SOUTH, kind = BuildingKind.HOUSE) {
  const style = styleFor(ARCHITECTURE_STYLES[architecture], kind);
  const [width, depth] = style.sizes[kind];
  return { kind, style, width, depth, door, minX: 10, minZ: 20, padY: 30 };
}

const SIDES = Object.values(Side);
const propOf = (b, prop) => buildingProps(b).find((entry) => entry.prop === prop);
const inside = (b, x, z) => x >= b.minX && z >= b.minZ && x < b.minX + b.width && z < b.minZ + b.depth;
const onRing = (b, x, z) => inside(b, x, z) && (x === b.minX || z === b.minZ || x === b.minX + b.width - 1 || z === b.minZ + b.depth - 1);

SIDES.forEach((door) => {
  test(`posto da guarda com porta a ${door}: placa e lanterna do lado de fora, rack do lado de dentro, todos virados para a porta`, () => {
    const post = building(Architecture.STONE_TOWNS, door, BuildingKind.GUARD_POST);
    const sign = propOf(post, WallProp.SIGN);
    const lantern = propOf(post, WallProp.LANTERN);
    const rack = propOf(post, WallProp.WEAPON_RACK);
    assert.deepEqual([sign.x, sign.z], doorstep(post), 'placa sobre a porta, no lado de fora');
    assert.equal(sign.y, post.padY + 3);
    assert.equal(inside(post, lantern.x, lantern.z), false, 'lanterna do lado de fora');
    assert.ok(inside(post, rack.x, rack.z) && !onRing(post, rack.x, rack.z), 'rack no interior, não na parede');
    [sign, lantern, rack].forEach((prop) => assert.equal(wallPropOf(prop.block).facing, door));
  });
});

test('nenhuma parede é trocada por placa, lanterna ou rack', () => {
  [Architecture.STONE_TOWNS, Architecture.TIMBER_HOUSES, Architecture.HIDE_TENTS].forEach((architecture) => {
    SIDES.forEach((door) => [BuildingKind.GUARD_POST, BuildingKind.HALL].forEach((kind) => {
      const b = building(architecture, door, kind);
      for (let lx = 0; lx < b.width; lx += 1) for (let lz = 0; lz < b.depth; lz += 1) {
        for (let ly = 0; ly <= buildingTop(b) + 1; ly += 1) assert.equal(wallPropOf(buildingBlockAt(b, lx, ly, lz)), null);
      }
      buildingProps(b).forEach(({ x, y, z, block }) => {
        const facing = wallPropOf(block).facing;
        const back = { north: [0, 1], south: [0, -1], east: [-1, 0], west: [1, 0] }[facing];
        const wall = buildingBlockAt(b, x + back[0] - b.minX, y - b.padY, z + back[1] - b.minZ);
        assert.ok(wall !== null && isSolidBlock(wall), `${architecture} ${kind} ${door}: peça sem parede atrás`);
      });
    }));
  });
});

test('no posto 3×3 o guarda cabe de pé no centro sem tocar o rack, e placa e lanterna ficam acima da cabeça', () => {
  SIDES.forEach((door) => {
    const post = building(Architecture.STONE_TOWNS, door, BuildingKind.GUARD_POST);
    const rack = propOf(post, WallProp.WEAPON_RACK);
    const floor = post.padY + post.style.raise + 1;
    const body = { min: [rack.x + 0.2, floor, rack.z + 0.2], max: [rack.x + 0.8, floor + 1.8, rack.z + 0.8] };
    shapeOf(rack.block).forEach((part) => {
      const min = [rack.x + part.min[0], rack.y + part.min[1], rack.z + part.min[2]];
      const max = [rack.x + part.max[0], rack.y + part.max[1], rack.z + part.max[2]];
      const overlaps = [0, 1, 2].every((axis) => min[axis] < body.max[axis] && max[axis] > body.min[axis]);
      assert.equal(overlaps, false, `${door}: o rack encosta no guarda`);
    });
    [propOf(post, WallProp.SIGN), propOf(post, WallProp.LANTERN)].forEach((prop) => {
      const lowest = Math.min(...shapeOf(prop.block).map((part) => prop.y + part.min[1]));
      assert.ok(lowest >= floor + 1.9, `${door}: ${prop.prop} na altura da cabeça`);
    });
  });
});

test('prédios públicos têm lanterna junto à porta; casas não', () => {
  assert.ok(propOf(building(Architecture.TIMBER_HOUSES, Side.SOUTH, BuildingKind.HALL), WallProp.LANTERN));
  assert.equal(buildingProps(building(Architecture.TIMBER_HOUSES)).length, 0);
});

test('no mundo, o posto de Boldddeep (seed 47) tem placa, lanterna e rack com a parede inteira atrás', () => {
  const generator = new ChunkGenerator(47, 96);
  const village = generator.settlements.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
  const post = generator.settlements.plan(village).buildings.find((entry) => entry.kind === BuildingKind.GUARD_POST);
  const blockAt = (x, y, z) => generator.generate(chunkCoordinate(x), chunkCoordinate(z)).getBlock(x, y, z);
  const props = buildingProps(post);
  assert.deepEqual(props.map(({ prop }) => prop).sort(), [WallProp.LANTERN, WallProp.SIGN, WallProp.WEAPON_RACK].sort());
  props.forEach(({ x, y, z, block }) => {
    assert.equal(blockAt(x, y, z), block);
    const back = { north: [0, 1], south: [0, -1], east: [-1, 0], west: [1, 0] }[wallPropOf(block).facing];
    assert.equal(blockAt(x + back[0], y, z + back[1]), buildingBlockAt(post, x + back[0] - post.minX, y - post.padY, z + back[1] - post.minZ));
  });
});
