import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REFERENCE_BODY, physiqueOf } from '../src/character/physique.js';
import { SPECIES, Size, Species } from '../src/character/species.js';
import { IDLE_INTENT } from '../src/input/keyBindings.js';
import { anyCellInBox, bodyBox } from '../src/physics/aabb.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';
import { movementSettingsFor } from '../src/player/characterMovement.js';
import { Player } from '../src/player/player.js';
import { createRandom } from '../src/core/random.js';
import { FEET_PER_BLOCK } from '../src/world/scale.js';
import { RANGER } from './characterFixtures.js';

const SRD_HEIGHT_FEET = Object.freeze({
  [`${Species.HUMAN}:${Size.MEDIUM}`]: [4, 7],
  [`${Species.HUMAN}:${Size.SMALL}`]: [2, 4],
  [`${Species.ELF}:${Size.MEDIUM}`]: [5, 6],
  [`${Species.DWARF}:${Size.MEDIUM}`]: [4, 5],
  [`${Species.ORC}:${Size.MEDIUM}`]: [6, 7],
  [`${Species.HALFLING}:${Size.SMALL}`]: [2, 3],
  [`${Species.GNOME}:${Size.SMALL}`]: [3, 4],
  [`${Species.DRAGONBORN}:${Size.MEDIUM}`]: [5, 7],
  [`${Species.TIEFLING}:${Size.MEDIUM}`]: [4, 7],
  [`${Species.TIEFLING}:${Size.SMALL}`]: [3, 4],
});

function everyBody() {
  return Object.values(SPECIES).flatMap((species) => species.sizes.map((size) => ({ species: species.id, size, body: physiqueOf(species.id, size) })));
}

test('cada espécie e tamanho tem altura dentro da faixa do SRD 5.2.1', () => {
  const bodies = everyBody();
  assert.equal(bodies.length, Object.keys(SRD_HEIGHT_FEET).length);
  for (const { species, size, body } of bodies) {
    const [min, max] = SRD_HEIGHT_FEET[`${species}:${size}`];
    const feet = body.height * FEET_PER_BLOCK;
    assert.ok(feet >= min && feet <= max, `${species} ${size}: ${feet.toFixed(2)} pés`);
  }
});

test('Pequenos cabem num vão de 1 bloco; Médios não; todos cabem num corredor de 1 bloco de largura', () => {
  for (const { species, size, body } of everyBody()) {
    assert.equal(body.height < 1, size === Size.SMALL, `${species} ${size}: ${body.height}`);
    assert.ok(body.width < 1, `${species} ${size}: largura ${body.width}`);
  }
});

test('modelo, colisão e olhos derivam da mesma fonte', () => {
  for (const { species, size, body } of everyBody()) {
    assert.ok(Math.abs(body.height - REFERENCE_BODY.height * body.scale.height) < 1e-9, species);
    assert.ok(Math.abs(body.width - REFERENCE_BODY.width * body.scale.width) < 1e-9, species);
    assert.ok(Math.abs(body.eyeHeight - body.height * REFERENCE_BODY.eyeRatio) < 1e-9, species);
    assert.ok(body.eyeHeight < body.height, `${species} ${size}: os olhos ficam dentro do corpo`);
  }
  assert.deepEqual({ ...physiqueOf(Species.HUMAN, Size.MEDIUM), scale: undefined }, { height: 1.8, width: 0.6, eyeHeight: 1.62, scale: undefined });
});

function tunnelWorld({ clearance, width = 1 }) {
  const open = (x, y, z) => y >= 0 && (x < 2 || x > 8 || (y < clearance && z >= 0 && z < width));
  return (x, y, z) => !open(x, y, z);
}

function walk(collider, body, { from = { x: 0.5, y: 0, z: 0.5 }, velocity = { x: 3, y: 0, z: 0 }, seconds = 4 } = {}) {
  const position = { ...from };
  for (let t = 0; t < seconds; t += 1 / 60) collider.move(position, { ...velocity }, 1 / 60, body);
  return position;
}

test('o Halfling atravessa um túnel de 1 bloco de altura que barra o Human Médio', () => {
  const collider = new VoxelCollider(tunnelWorld({ clearance: 1 }));
  const halfling = walk(collider, physiqueOf(Species.HALFLING, Size.SMALL));
  const human = walk(collider, physiqueOf(Species.HUMAN, Size.MEDIUM));
  const smallHuman = walk(collider, physiqueOf(Species.HUMAN, Size.SMALL));
  assert.ok(halfling.x > 8, `halfling parou em ${halfling.x}`);
  assert.ok(smallHuman.x > 8, 'o mesmo Human em tamanho Pequeno também passa');
  assert.ok(human.x < 2, `human passou até ${human.x}`);
});

test('num túnel de 2 blocos todos passam, e a largura de 1 bloco não barra ninguém', () => {
  const collider = new VoxelCollider(tunnelWorld({ clearance: 2 }));
  for (const { species, size, body } of everyBody()) {
    assert.ok(walk(collider, body).x > 8, `${species} ${size}`);
  }
});

test('o teto segura a cabeça de cada corpo sem interpenetração', () => {
  const isSolid = (x, y) => y < 0 || y >= 1;
  const collider = new VoxelCollider(isSolid);
  const halfling = physiqueOf(Species.HALFLING, Size.SMALL);
  const position = walk(collider, halfling, { velocity: { x: 0, y: 6, z: 0 }, seconds: 0.5 });
  assert.ok(position.y + halfling.height <= 1, 'a cabeça fica abaixo do teto');
  assert.equal(collider.collides(position, halfling), false);
});

test('andar e pular em terreno irregular nunca deixa o corpo dentro de um bloco', () => {
  const random = createRandom(42);
  const heights = Array.from({ length: 12 }, () => Math.floor(random() * 3));
  const isSolid = (x, y) => x < 0 || x >= heights.length || y < heights[x];
  const collider = new VoxelCollider(isSolid);
  for (const { species, size, body } of everyBody()) {
    const position = { x: 0.5, y: 4, z: 0.5 };
    const velocity = { x: 0, y: 0, z: 0 };
    for (let step = 0; step < 400; step += 1) {
      velocity.x = Math.sin(step / 20) * 4;
      velocity.y = step % 40 === 0 ? 7 : velocity.y - 20 / 60;
      collider.move(position, velocity, 1 / 60, body);
      assert.equal(anyCellInBox(bodyBox(position, body), isSolid), false, `${species} ${size} no passo ${step}`);
    }
  }
});

function playerOn(isSolid, body, character) {
  const player = new Player({ spawn: { x: 0.5, y: 0, z: 0.5 }, collider: new VoxelCollider(isSolid), mediumAt: () => 'air' });
  player.setBody(body);
  player.setSettings(movementSettingsFor(character));
  player.setOrientation(-Math.PI / 2, 0);
  return player;
}

test('todos sobem um degrau de 1 bloco pulando e aterrissam apoiados', () => {
  const step = (x, y) => y < 0 || (x >= 2 && y < 1);
  for (const { species, size, body } of everyBody()) {
    const player = playerOn(step, body, { ...RANGER, species, lineage: Object.keys(SPECIES[species].lineages)[0] ?? null, size });
    for (let t = 0; t < 2; t += 1 / 60) player.update(1 / 60, { forward: 1, strafe: 0, jump: player.position.x > 1 });
    for (let t = 0; t < 1; t += 1 / 60) player.update(1 / 60, IDLE_INTENT);
    assert.ok(player.position.x > 2 && Math.abs(player.position.y - 1) < 0.01, `${species} ${size}: ${JSON.stringify(player.position)}`);
    assert.equal(player.grounded, true);
  }
});

test('a câmera fica nos olhos do corpo e crescer dentro de um teto empurra o corpo para fora', () => {
  const isSolid = (x, y) => y < 0 || y === 2;
  const halfling = physiqueOf(Species.HALFLING, Size.SMALL);
  const player = playerOn(isSolid, halfling, { ...RANGER, species: Species.HALFLING, lineage: null, size: Size.SMALL });
  assert.ok(Math.abs(player.eyePosition().y - halfling.eyeHeight) < 1e-9);
  player.position.y = 1;
  player.setBody(physiqueOf(Species.HUMAN, Size.MEDIUM));
  assert.equal(player.collider.collides(player.position, player.dimensions), false);
  assert.ok(player.position.y >= 3);
  assert.ok(Math.abs(player.bounds().maxY - player.bounds().minY - 1.8) < 1e-9);
});
