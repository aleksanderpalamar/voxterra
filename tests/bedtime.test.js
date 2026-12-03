import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChunkGenerator } from '../src/world/chunkGenerator.js';
import { Facing, FACING_STEP } from '../src/world/beds.js';
import { bedAssignments, isBedOccupied, lyingPose } from '../src/npc/bedtime.js';
import { residentBedsOf } from '../src/settlement/residentBeds.js';
import { homeOf } from '../src/npc/places.js';
import { isFurnished } from '../src/settlement/furniture.js';

const generator = new ChunkGenerator(47, 96);
const village = generator.settlements.atlas.region(-1, -1).settlements.find((settlement) => settlement.name === 'Boldddeep');
const plan = generator.settlements.plan(village);
const residents = generator.settlements.atlas.residents(village);

test('cada cama de casa vai para um só morador da própria casa, sempre a mesma', () => {
  const assigned = bedAssignments(plan, residents);
  assert.deepEqual([...bedAssignments(plan, residents).keys()], [...assigned.keys()]);
  const used = [...assigned.values()].map(({ bed }) => `${bed.foot.x},${bed.foot.y},${bed.foot.z}`);
  assert.equal(new Set(used).size, used.length, 'dois moradores na mesma cama');
  assigned.forEach(({ building }, npcId) => {
    const npc = residents.find((entry) => entry.id === npcId);
    assert.equal(building, homeOf(plan, npc));
  });
  const beds = plan.buildings.flatMap(residentBedsOf).length;
  assert.equal(assigned.size, beds, 'toda cama tem dono, pois há mais moradores que camas');
});

test('numa casa com duas camas e dois moradores, cada um tem a sua', () => {
  const house = plan.buildings.find((building) => building.kind === 'house' && residentBedsOf(building).length === 2
    && residents.filter((npc) => homeOf(plan, npc) === building).length === 2);
  const assigned = bedAssignments(plan, residents);
  const mates = residents.filter((npc) => homeOf(plan, npc) === house);
  const beds = mates.map((npc) => assigned.get(npc.id).bed);
  assert.notDeepEqual(beds[0].foot, beds[1].foot);
});

test('o ponto ao lado da cama é chão livre dentro da casa, encostado à cama', () => {
  bedAssignments(plan, residents).forEach(({ bed, bedside, building }) => {
    const lx = Math.floor(bedside.x) - building.minX;
    const lz = Math.floor(bedside.z) - building.minZ;
    assert.ok(lx > 0 && lz > 0 && lx < building.width - 1 && lz < building.depth - 1, 'dentro das paredes');
    assert.equal(isFurnished(building, lx, lz), false, 'não é móvel');
    const touches = [bed.head, bed.foot].some((cell) => Math.abs(cell.x - Math.floor(bedside.x)) + Math.abs(cell.z - Math.floor(bedside.z)) === 1);
    assert.ok(touches, 'colado à cama');
    assert.equal(bedside.y, bed.foot.y);
  });
});

const HEADBOARD_EDGE = 1.5;
const FOOTBOARD_EDGE = -0.5;

Object.values(Facing).forEach((facing) => {
  [['médio', 1.8], ['pequeno', 0.9], ['alto', 2.3]].forEach(([size, height]) => {
    test(`morador ${size} deitado numa cama virada para ${facing}: cabeça na cabeceira, corpo sobre as duas metades`, () => {
      const step = FACING_STEP[facing];
      const foot = { x: 10, y: 40, z: 20 };
      const bed = { foot, head: { x: 10 + step.x, y: 40, z: 20 + step.z }, facing };
      const pose = lyingPose(bed, height);
      assert.ok(Math.abs(Math.sin(pose.yaw) - step.x) < 1e-9 && Math.abs(Math.cos(pose.yaw) - step.z) < 1e-9, 'corpo aponta do pé para a cabeceira');
      const along = (pose.position.x - (foot.x + 0.5)) * step.x + (pose.position.z - (foot.z + 0.5)) * step.z;
      const across = (pose.position.x - (foot.x + 0.5)) * step.z - (pose.position.z - (foot.z + 0.5)) * step.x;
      const top = along + height;
      assert.ok(top <= HEADBOARD_EDGE && top > HEADBOARD_EDGE - 0.2 || height > 2, `cabeça encostada na cabeceira: ${top}`);
      assert.ok(along >= FOOTBOARD_EDGE, `os pés não saem da cama: ${along}`);
      assert.ok(top > 0.5, 'a cabeça fica na metade da cabeceira');
      assert.ok(Math.abs(across) < 1e-9, 'centrado na largura da cama');
      assert.ok(pose.position.y > 40.5 && pose.position.y < 41, 'sobre o colchão');
    });
  });
});

test('a cama conta como ocupada se o jogador estiver em cima dela', () => {
  const bed = { foot: { x: 0, y: 5, z: 0 }, head: { x: 0, y: 5, z: 1 }, facing: Facing.SOUTH };
  assert.equal(isBedOccupied(bed, [{ position: { x: 0.5, y: 5.6, z: 1.4 } }]), true);
  assert.equal(isBedOccupied(bed, [{ position: { x: 1.6, y: 5, z: 1.4 } }]), false);
  assert.equal(isBedOccupied(bed, []), false);
});
