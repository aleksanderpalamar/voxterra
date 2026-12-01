import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MIN_JUMP_CLEARANCE, discreteJumpApex, jumpHeight, movementSettingsFor } from '../src/player/characterMovement.js';
import { MAX_PHYSICS_STEP, MOVEMENT_SETTINGS } from '../src/player/movement.js';
import { Species } from '../src/character/species.js';
import { RANGER } from './characterFixtures.js';

function withStrength(strength) {
  return { ...RANGER, abilityScores: { ...RANGER.abilityScores, strength } };
}

const human = { ...RANGER, species: Species.HUMAN, lineage: null, skillChoice: 'stealth', featChoice: 'alert' };

test('30 pés e FOR +0 mantêm o movimento original', () => {
  const settings = movementSettingsFor({ ...human, abilityScores: { ...human.abilityScores, strength: 10 } });
  assert.equal(settings.walkSpeed, MOVEMENT_SETTINGS.walkSpeed);
  assert.ok(Math.abs(settings.jumpSpeed - MOVEMENT_SETTINGS.jumpSpeed) < 1e-9);
});

test('o deslocamento da espécie escala a velocidade de caminhada', () => {
  const settings = movementSettingsFor(RANGER);
  assert.ok(Math.abs(settings.walkSpeed - MOVEMENT_SETTINGS.walkSpeed * (35 / 30)) < 1e-9);
});

test('cada ponto de modificador de FOR muda a altura do pulo em 5%', () => {
  const base = jumpHeight(MOVEMENT_SETTINGS);
  assert.ok(Math.abs(jumpHeight(movementSettingsFor(withStrength(14))) - base * 1.1) < 1e-9);
  assert.ok(Math.abs(jumpHeight(movementSettingsFor(withStrength(8))) - base * 0.95) < 1e-9);
});

test('discreteJumpApex reproduz a integração por quadros do jogador', () => {
  assert.ok(Math.abs(discreteJumpApex(8.4, 27, 0.05) - 1.1025) < 1e-9);
  assert.ok(discreteJumpApex(8.4, 27, 0.05) < jumpHeight(MOVEMENT_SETTINGS));
});

test('o pulo nunca fica baixo demais para subir um bloco, mesmo no passo de física mais longo', () => {
  assert.equal(MAX_PHYSICS_STEP, 0.05);
  assert.ok(MIN_JUMP_CLEARANCE > 1);
  for (let strength = 3; strength <= 20; strength++) {
    const { jumpSpeed, gravity } = movementSettingsFor(withStrength(strength));
    assert.ok(discreteJumpApex(jumpSpeed, gravity, MAX_PHYSICS_STEP) >= MIN_JUMP_CLEARANCE - 1e-9, `FOR ${strength}`);
  }
});

test('movementSettingsFor preserva os demais parâmetros', () => {
  const settings = movementSettingsFor(RANGER);
  assert.equal(settings.gravity, MOVEMENT_SETTINGS.gravity);
  assert.equal(settings.swimSpeed, MOVEMENT_SETTINGS.swimSpeed);
  assert.ok(Object.isFrozen(settings));
});
