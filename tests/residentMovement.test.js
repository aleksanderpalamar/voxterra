import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { createCollisionQuery } from '../src/world/worldQueries.js';
import { BlockType } from '../src/world/blockTypes.js';
import { Species } from '../src/character/species.js';
import { ResidentAgent, Presence, STUCK_SECONDS, RETRY_SECONDS } from '../src/npc/residentAgent.js';
import { Routine } from '../src/npc/schedule.js';
import { pickResident } from '../src/npc/residentPicker.js';
import { createFlatWorld } from './helpers.js';
import { WalkGrid } from '../src/npc/navigation/walkGrid.js';
import { Navigator } from '../src/npc/navigation/navigator.js';

const GROUND = 5;
const PLAN = Object.freeze({ settlementId: 's:0:0:0', buildings: [], well: { minX: 100, minZ: 100, padY: GROUND } });

function setup(blocks = []) {
  const world = createFlatWorld({ groundY: GROUND - 1 });
  blocks.forEach(([x, y, z]) => world.setBlock(x, y, z, BlockType.STONE));
  const collider = new VoxelCollider(createCollisionQuery(world));
  const npc = { id: 'n', species: Species.HUMAN, size: 'medium' };
  const agent = new ResidentAgent(npc, PLAN, { x: 2.5, y: GROUND, z: 2.5 });
  return { world, collider, agent, groundAt: () => GROUND };
}

function run(agent, collider, groundAt, seconds) {
  for (let t = 0; t < seconds; t += 0.05) agent.step(0.05, collider, groundAt);
}

test('o morador caminha até o destino e para', () => {
  const { agent, collider, groundAt } = setup();
  agent.assign(Routine.WORK, { x: 9.5, z: 2.5 }, [{ x: 9.5, z: 2.5 }]);
  run(agent, collider, groundAt, 5);
  assert.ok(Math.abs(agent.position.x - 9.5) < 0.5);
  assert.equal(agent.walking, false);
  assert.ok(agent.yaw !== 0 || agent.position.x > 9);
});

test('o morador pula um degrau de um bloco no caminho', () => {
  const { agent, collider, groundAt } = setup([...Array(16).keys()].map((z) => [6, GROUND, z]));
  agent.assign(Routine.WORK, { x: 9.5, z: 2.5 }, [{ x: 9.5, z: 2.5 }]);
  run(agent, collider, groundAt, 6);
  assert.ok(agent.position.x > 8.5, `parou em ${agent.position.x}`);
});

test('se ficar preso atrás de um muro alto, ele passa para o próximo ponto da rota', () => {
  const wall = [];
  for (let z = 0; z < 16; z += 1) for (let y = GROUND; y < GROUND + 4; y += 1) wall.push([6, y, z]);
  const { agent, collider, groundAt } = setup(wall);
  agent.assign(Routine.WORK, { x: 9.5, z: 2.5 }, [{ x: 9.5, z: 2.5 }]);
  run(agent, collider, groundAt, STUCK_SECONDS + 2);
  assert.ok(agent.position.x > 9, `parou em ${agent.position.x}`);
});

test('quem dorme em casa fica fora de vista; acordado ou a caminho, aparece', () => {
  const { agent } = setup();
  agent.assign(Routine.SLEEP, { x: 2.5, z: 2.5 }, []);
  assert.equal(agent.presence, Presence.ASLEEP);
  agent.assign(Routine.SLEEP, { x: 5.5, z: 2.5 }, [{ x: 5.5, z: 2.5 }]);
  assert.equal(agent.presence, Presence.VISIBLE);
  agent.assign(Routine.WORK, { x: 2.5, z: 2.5 }, []);
  assert.equal(agent.presence, Presence.VISIBLE);
});

test('o jogador mira o morador mais próximo, sem atravessar blocos', () => {
  const { agent } = setup();
  const eye = { x: 2.5, y: GROUND + 1.6, z: 6 };
  const forward = { x: 0, y: 0, z: -1 };
  assert.equal(pickResident([agent], eye, forward), agent);
  assert.equal(pickResident([agent], eye, forward, 1.5), null, 'bloco na frente');
  assert.equal(pickResident([agent], eye, { x: 0, y: 0, z: 1 }), null, 'de costas');
  assert.equal(pickResident([agent], { ...eye, z: 20 }, forward), null, 'longe demais');
});

test('conversando, o morador para no lugar e olha para o jogador; liberado, segue a rota', () => {
  const { agent, collider, groundAt } = setup();
  agent.assign(Routine.WORK, { x: 9.5, z: 2.5 }, [{ x: 9.5, z: 2.5 }]);
  agent.engage({ x: 2.5, y: GROUND, z: 6 });
  run(agent, collider, groundAt, 2);
  assert.ok(Math.abs(agent.position.x - 2.5) < 0.01);
  assert.ok(Math.abs(Math.abs(agent.yaw) - Math.PI) < 0.01);
  agent.release();
  run(agent, collider, groundAt, 5);
  assert.ok(agent.position.x > 9);
});

function blocker(x, z) {
  return { position: { x, y: GROUND, z }, body: { width: 0.6, height: 1.8 } };
}

[['outro morador', blocker(7.5, 2.5)], ['o jogador', blocker(7.5, 2.6)]].forEach(([who, obstacle]) => {
  test(`o morador contorna ${who} parado no caminho, sem atravessá-lo`, () => {
    const { collider, agent, groundAt } = setup();
    const target = { x: 12.5, z: 2.5, y: GROUND, building: null };
    agent.assign(Routine.WORK, target, [target]);
    for (let t = 0; t < 12 && agent.walking; t += 0.05) {
      agent.step(0.05, collider, groundAt, [agent, obstacle]);
      const gap = Math.hypot(agent.position.x - obstacle.position.x, agent.position.z - obstacle.position.z);
      assert.ok(gap > 0.45, `encostou demais: ${gap.toFixed(2)}`);
    }
    assert.equal(agent.walking, false, 'chegou ao destino');
    assert.ok(Math.hypot(agent.position.x - 12.5, agent.position.z - 2.5) < 0.5);
  });
});

test('cercado sem passagem, o morador espera em vez de empurrar', () => {
  const { collider, agent, groundAt } = setup();
  const target = { x: 12.5, z: 2.5, y: GROUND, building: null };
  agent.assign(Routine.WORK, target, [target]);
  const wall = [blocker(3.4, 2.5), blocker(3.1, 3.3), blocker(3.1, 1.7)];
  for (let t = 0; t < 1; t += 0.05) agent.step(0.05, collider, groundAt, [agent, ...wall]);
  assert.ok(Math.abs(agent.position.x - 2.5) < 0.05, 'ficou parado');
  assert.equal(agent.walking, true, 'continua com a rota');
});

const BED = Object.freeze({ foot: { x: 6, y: GROUND, z: 2 }, head: { x: 6, y: GROUND, z: 1 }, facing: 'north' });
const BEDSIDE = Object.freeze({ x: 7.5, y: GROUND, z: 2.5, building: null });

test('casa → cama → sono: o morador vai até o lado da cama, deita e fica imóvel', () => {
  const { agent, collider, groundAt } = setup();
  agent.assign(Routine.SLEEP, BEDSIDE, [BEDSIDE], BED);
  assert.equal(agent.presence, Presence.VISIBLE, 'a caminho da cama');
  run(agent, collider, groundAt, 4);
  assert.equal(agent.bed, BED);
  assert.equal(agent.presence, Presence.ASLEEP, 'para a simulação ele dorme');
  const lying = { ...agent.position };
  run(agent, collider, groundAt, 3);
  assert.deepEqual(agent.position, lying, 'não cai nem anda dormindo');
  assert.ok(lying.y > GROUND + 0.5, 'deitado sobre o colchão');
});

test('ao acordar, ele levanta no ponto livre ao lado da cama e volta à rotina', () => {
  const { agent, collider, groundAt } = setup();
  agent.assign(Routine.SLEEP, BEDSIDE, [], BED);
  run(agent, collider, groundAt, 0.1);
  assert.equal(agent.bed, BED);
  agent.getUp(groundAt);
  assert.equal(agent.bed, null);
  assert.deepEqual({ x: agent.position.x, y: agent.position.y, z: agent.position.z }, { x: 7.5, y: GROUND, z: 2.5 });
  agent.assign(Routine.WORK, { x: 12.5, z: 2.5 }, [{ x: 12.5, z: 2.5 }]);
  assert.equal(agent.presence, Presence.VISIBLE);
  run(agent, collider, groundAt, 4);
  assert.ok(agent.position.x > 12);
});

test('se a rota muda antes de chegar (cama sumiu), ele não deita em lugar nenhum', () => {
  const { agent, collider, groundAt } = setup();
  agent.assign(Routine.SLEEP, BEDSIDE, [BEDSIDE], BED);
  agent.assign(Routine.SLEEP, { x: 3.5, y: GROUND, z: 2.5 }, [{ x: 3.5, z: 2.5 }]);
  run(agent, collider, groundAt, 3);
  assert.equal(agent.bed, null);
});

test('o morador que empaca numa parede recalcula o desvio e chega sem ser teletransportado', () => {
  const wall = [];
  for (let z = 0; z <= 9; z += 1) wall.push([6, GROUND, z], [6, GROUND + 1, z]);
  const { world, collider, groundAt } = setup(wall);
  const grid = new WalkGrid({ getBlock: (x, y, z) => world.getBlock(x, y, z), isLoaded: (x, z) => x >= 0 && z >= 0 && x < 16 && z < 16 });
  const npc = { id: 'n', species: Species.HUMAN, size: 'medium' };
  const agent = new ResidentAgent(npc, PLAN, { x: 2.5, y: GROUND, z: 2.5 }, new Navigator(grid));
  agent.assign(Routine.WORK, { x: 9.5, z: 2.5 }, [{ x: 9.5, z: 2.5 }]);
  let jumped = false;
  let last = { ...agent.position };
  for (let t = 0; t < 20 && agent.walking; t += 0.05) {
    agent.step(0.05, collider, groundAt);
    if (Math.hypot(agent.position.x - last.x, agent.position.z - last.z) > 0.5) jumped = true;
    last = { ...agent.position };
  }
  assert.equal(agent.walking, false);
  assert.equal(jumped, false, 'não houve teletransporte');
  assert.ok(Math.abs(agent.position.x - 9.5) < 0.5);
});

function navigated(blocks = []) {
  const base = setup(blocks);
  const grid = new WalkGrid({ getBlock: (x, y, z) => base.world.getBlock(x, y, z), isLoaded: (x, z) => x >= 0 && z >= 0 && x < 16 && z < 16 });
  const npc = { id: 'n', species: Species.HUMAN, size: 'medium' };
  return { ...base, navigator: new Navigator(grid), npc };
}

function watch(agent, collider, groundAt, seconds, onTick = () => {}) {
  let jumps = 0;
  let last = { ...agent.position };
  for (let t = 0; t < seconds; t += 0.05) {
    onTick(t);
    agent.step(0.05, collider, groundAt);
    if (Math.hypot(agent.position.x - last.x, agent.position.z - last.z) > 0.5) jumps += 1;
    last = { ...agent.position };
  }
  return jumps;
}

const TRENCH_FLOOR = GROUND - 2;

function digTrench(world) {
  for (let x = 2; x <= 7; x += 1) for (let y = TRENCH_FLOOR; y < GROUND; y += 1) world.setBlock(x, y, 7, BlockType.AIR);
}

test('preso numa valeta sem saída, o morador espera e tenta de novo, sem teleporte', () => {
  const { world, collider, navigator, npc } = navigated();
  digTrench(world);
  const agent = new ResidentAgent(npc, PLAN, { x: 3.5, y: TRENCH_FLOOR, z: 7.5 }, navigator);
  const target = { x: 3.5, z: 11.5, y: null };
  agent.assign(Routine.WORK, target, []);
  agent.waitToRetry([target]);
  const jumps = watch(agent, collider, () => TRENCH_FLOOR, RETRY_SECONDS * 3);
  assert.equal(jumps, 0);
  assert.equal(agent.walking, false);
  assert.ok(agent.waiting, 'continua esperando');
  assert.ok(Math.hypot(agent.position.x - 3.5, agent.position.z - 7.5) < 0.5, 'não saiu do lugar');
});

test('quando o jogador abre uma rampa, o morador que esperava sai andando da valeta', () => {
  const { world, collider, navigator, npc } = navigated();
  digTrench(world);
  const agent = new ResidentAgent(npc, PLAN, { x: 3.5, y: TRENCH_FLOOR, z: 7.5 }, navigator);
  const target = { x: 3.5, z: 11.5, y: null };
  agent.assign(Routine.WORK, target, []);
  agent.waitToRetry([target]);
  watch(agent, collider, () => TRENCH_FLOOR, 1);
  world.setBlock(8, GROUND - 1, 7, BlockType.AIR);
  const groundAt = (x, z) => world.findSurfaceY(Math.floor(x), Math.floor(z)) + 1;
  const jumps = watch(agent, collider, groundAt, RETRY_SECONDS + 15);
  assert.equal(jumps, 0, 'saiu andando, sem teleporte');
  assert.equal(agent.walking, false);
  assert.ok(Math.hypot(agent.position.x - 3.5, agent.position.z - 11.5) < 0.6, `parou em ${agent.position.x},${agent.position.z}`);
});

test('um muro posto pelo jogador no meio do trajeto é contornado, sem teleporte', () => {
  const { world, collider, groundAt, navigator, npc } = navigated();
  const agent = new ResidentAgent(npc, PLAN, { x: 2.5, y: GROUND, z: 2.5 }, navigator);
  agent.assign(Routine.WORK, { x: 12.5, z: 2.5 }, [{ x: 12.5, z: 2.5 }]);
  const jumps = watch(agent, collider, groundAt, 25, (t) => {
    if (Math.abs(t - 1) > 0.01) return;
    for (let z = 0; z <= 9; z += 1) for (let y = GROUND; y < GROUND + 3; y += 1) world.setBlock(8, y, z, BlockType.STONE);
  });
  assert.equal(jumps, 0);
  assert.equal(agent.walking, false);
  assert.ok(Math.abs(agent.position.x - 12.5) < 0.5 && Math.abs(agent.position.z - 2.5) < 0.5);
});

test('um muro que fecha toda a passagem faz o morador esperar em vez de ser teletransportado', () => {
  const { world, collider, groundAt, navigator, npc } = navigated();
  const agent = new ResidentAgent(npc, PLAN, { x: 2.5, y: GROUND, z: 2.5 }, navigator);
  agent.assign(Routine.WORK, { x: 12.5, z: 2.5 }, [{ x: 12.5, z: 2.5 }]);
  const jumps = watch(agent, collider, groundAt, 20, (t) => {
    if (Math.abs(t - 1) > 0.01) return;
    for (let z = 0; z < 16; z += 1) for (let y = GROUND; y < GROUND + 3; y += 1) world.setBlock(8, y, z, BlockType.STONE);
  });
  assert.equal(jumps, 0);
  assert.ok(agent.waiting);
  assert.ok(agent.position.x < 8);
});
