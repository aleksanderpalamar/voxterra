import { test } from 'node:test';
import assert from 'node:assert/strict';
import { WallProp, wallPropBlock, wallPropOf, WALL_PROP_BLOCKS } from '../src/world/wallProps.js';
import { Facing, FACING_STEP } from '../src/world/beds.js';
import { shapeBounds, shapeOf } from '../src/world/blockShapes.js';
import { BlockType, isOpaqueBlock, isSolidBlock } from '../src/world/blockTypes.js';
import { LightClass, lightClassOf } from '../src/lighting/lightClass.js';
import { rayHitsShape } from '../src/world/shapeRay.js';

const FACINGS = Object.values(Facing);
const PROPS = Object.values(WallProp);

function wallAxis(facing) {
  const step = FACING_STEP[facing];
  return step.x !== 0 ? { axis: 0, wallAt: step.x > 0 ? 0 : 1 } : { axis: 2, wallAt: step.z > 0 ? 0 : 1 };
}

function reach(shape, facing) {
  const { axis, wallAt } = wallAxis(facing);
  return Math.max(...shape.map((part) => (wallAt === 0 ? part.max[axis] : 1 - part.min[axis])));
}

function touchesWall(shape, facing) {
  const { axis, wallAt } = wallAxis(facing);
  return shape.some((part) => (wallAt === 0 ? part.min[axis] === 0 : part.max[axis] === 1));
}

function volume(shape) {
  return shape.reduce((sum, { min, max }) => sum + (max[0] - min[0]) * (max[1] - min[1]) * (max[2] - min[2]), 0);
}

test('cada peça tem um bloco por face e o bloco devolve a peça e a face', () => {
  assert.equal(WALL_PROP_BLOCKS.length, PROPS.length * FACINGS.length);
  assert.equal(new Set(WALL_PROP_BLOCKS).size, WALL_PROP_BLOCKS.length);
  PROPS.forEach((prop) => FACINGS.forEach((facing) => assert.deepEqual(wallPropOf(wallPropBlock(prop, facing)), { prop, facing })));
  assert.equal(wallPropOf(BlockType.STONE), null);
});

test('as peças ficam presas à parede atrás delas e são rasas, em todas as faces', () => {
  const limits = { [WallProp.SIGN]: 2 / 16, [WallProp.WEAPON_RACK]: 3 / 16, [WallProp.LANTERN]: 10 / 16 };
  PROPS.forEach((prop) => FACINGS.forEach((facing) => {
    const shape = shapeOf(wallPropBlock(prop, facing));
    assert.ok(touchesWall(shape, facing), `${prop} ${facing} encosta na parede`);
    assert.ok(reach(shape, facing) <= limits[prop] + 1e-9, `${prop} ${facing} sai ${reach(shape, facing)}`);
  }));
});

test('a lanterna fica pendurada com um vão entre o corpo e a parede', () => {
  FACINGS.forEach((facing) => {
    const shape = shapeOf(wallPropBlock(WallProp.LANTERN, facing));
    const body = shape.find((part) => part.look === null);
    const { axis, wallAt } = wallAxis(facing);
    const gap = wallAt === 0 ? body.min[axis] : 1 - body.max[axis];
    assert.ok(gap >= 3 / 16, `${facing}: vão ${gap}`);
  });
});

test('o suporte de armas é vazado: postes, travessas e armas, longe de um cubo maciço', () => {
  const shape = shapeOf(wallPropBlock(WallProp.WEAPON_RACK, Facing.SOUTH));
  assert.ok(shape.length >= 7);
  assert.ok(volume(shape) < 0.12, `volume ${volume(shape)}`);
});

test('as peças são móveis: sólidas, mas não opacas; só a lanterna emite luz', () => {
  WALL_PROP_BLOCKS.forEach((block) => {
    assert.equal(isSolidBlock(block), true);
    assert.equal(isOpaqueBlock(block), false);
  });
  FACINGS.forEach((facing) => {
    assert.equal(lightClassOf(wallPropBlock(WallProp.LANTERN, facing)), LightClass.EMISSIVE);
    assert.equal(lightClassOf(wallPropBlock(WallProp.SIGN, facing)), LightClass.FOLIAGE);
    assert.equal(lightClassOf(wallPropBlock(WallProp.WEAPON_RACK, facing)), LightClass.FOLIAGE);
  });
});

test('a mira só pega a peça onde há madeira ou metal, não no vão vazio', () => {
  const rack = shapeOf(wallPropBlock(WallProp.WEAPON_RACK, Facing.SOUTH));
  const through = { x: 0, y: 0, z: -1 };
  assert.equal(rayHitsShape(rack, [0, 0, 0], { x: 2 / 16, y: 8 / 16, z: 3 }, through), true, 'poste');
  assert.equal(rayHitsShape(rack, [0, 0, 0], { x: 6.5 / 16, y: 8 / 16, z: 3 }, through), false, 'vão entre poste e arma');
  const sign = shapeOf(wallPropBlock(WallProp.SIGN, Facing.EAST));
  assert.equal(rayHitsShape(sign, [4, 0, 0], { x: 7, y: 7 / 16, z: 0.5 }, { x: -1, y: 0, z: 0 }), true, 'placa de frente');
  assert.equal(rayHitsShape(sign, [4, 0, 0], { x: 7, y: 15 / 16, z: 0.5 }, { x: -1, y: 0, z: 0 }), false, 'acima da placa');
  assert.equal(rayHitsShape(sign, [4, 0, 0], { x: 7, y: 7 / 16, z: 0.5 }, { x: 1, y: 0, z: 0 }), false, 'de costas');
});

test('o contorno de seleção abraça a peça, não o cubo inteiro', () => {
  const rack = shapeBounds(shapeOf(wallPropBlock(WallProp.WEAPON_RACK, Facing.WEST)));
  assert.deepEqual(rack.min.map((value) => value * 16), [13, 1, 1]);
  assert.deepEqual(rack.max.map((value) => value * 16), [16, 15, 15]);
  assert.deepEqual(shapeBounds(null), { min: [0, 0, 0], max: [1, 1, 1] });
});
