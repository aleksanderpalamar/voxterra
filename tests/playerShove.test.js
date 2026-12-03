import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Player } from '../src/player/player.js';
import { VoxelCollider } from '../src/physics/voxelCollider.js';

function playerBeside(wallX) {
  const collider = new VoxelCollider((x, y) => y < 0 || x === wallX);
  return new Player({ spawn: { x: 0.5, y: 0, z: 0.5 }, collider, mediumAt: () => 'air' });
}

test('um empurrão desloca o jogador na horizontal', () => {
  const player = playerBeside(10);
  player.shove({ x: 0.3, z: -0.2 });
  assert.ok(Math.abs(player.position.x - 0.8) < 1e-9);
  assert.ok(Math.abs(player.position.z - 0.3) < 1e-9);
});

test('um empurrão não atravessa paredes', () => {
  const player = playerBeside(1);
  player.shove({ x: 2, z: 0 });
  assert.ok(player.position.x < 1 - player.dimensions.width / 2 + 1e-6);
});
