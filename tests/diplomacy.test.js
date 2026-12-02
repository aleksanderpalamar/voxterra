import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DIPLOMATIC_STATES, DiplomaticState, TRANSITION_MARGIN, nextState, stateForScore,
} from '../src/social/diplomacy.js';
import { DiplomaticEvent, FactionRelations } from '../src/social/factionRelations.js';

const S = DiplomaticState;

test('os sete estados diplomáticos vão da aliança à guerra', () => {
  assert.deepEqual(DIPLOMATIC_STATES, [S.ALLIANCE, S.FRIENDSHIP, S.NEUTRALITY, S.DISTRUST, S.RIVALRY, S.HOSTILITY, S.WAR]);
});

test('cada faixa de relação corresponde a um estado', () => {
  assert.deepEqual([100, 60, 59, 25, 24, 0, -24, -25, -49, -50, -74, -75, -99, -100].map(stateForScore), [
    S.ALLIANCE, S.ALLIANCE, S.FRIENDSHIP, S.FRIENDSHIP, S.NEUTRALITY, S.NEUTRALITY, S.NEUTRALITY,
    S.DISTRUST, S.DISTRUST, S.RIVALRY, S.RIVALRY, S.HOSTILITY, S.HOSTILITY, S.WAR,
  ]);
});

test('o estado muda um degrau por vez, mesmo com um salto grande', () => {
  assert.equal(nextState(S.ALLIANCE, -100), S.FRIENDSHIP);
  assert.equal(nextState(S.WAR, 100), S.HOSTILITY);
  assert.equal(nextState(S.NEUTRALITY, 0), S.NEUTRALITY);
});

test('melhorar exige passar do limite com folga, e piorar acontece no limite', () => {
  assert.equal(nextState(S.NEUTRALITY, 25), S.NEUTRALITY);
  assert.equal(nextState(S.NEUTRALITY, 25 + TRANSITION_MARGIN), S.FRIENDSHIP);
  assert.equal(nextState(S.FRIENDSHIP, 24), S.NEUTRALITY);
  assert.equal(nextState(S.FRIENDSHIP, 25), S.FRIENDSHIP);
  assert.equal(nextState(S.HOSTILITY, -100), S.WAR);
  assert.equal(nextState(S.WAR, -95), S.WAR);
  assert.equal(nextState(S.WAR, -94), S.HOSTILITY);
});

test('facções sem histórico começam neutras e a relação é simétrica', () => {
  const relations = new FactionRelations();
  assert.deepEqual({ ...relations.between('elves', 'dwarves') }, { score: 0, state: S.NEUTRALITY });
  relations.establish('elves', 'dwarves', 40);
  assert.equal(relations.between('dwarves', 'elves').state, S.FRIENDSHIP);
  assert.throws(() => relations.between('elves', 'elves'), RangeError);
});

test('comércio aproxima e disputas afastam, um degrau por acontecimento', () => {
  const relations = new FactionRelations();
  relations.establish('a', 'b', 22);
  assert.deepEqual({ ...relations.apply('a', 'b', DiplomaticEvent.TRADE) }, { from: S.NEUTRALITY, to: S.NEUTRALITY, score: 26 });
  assert.equal(relations.apply('a', 'b', DiplomaticEvent.TRADE).to, S.FRIENDSHIP);
  relations.shift('a', 'b', -200);
  assert.equal(relations.between('a', 'b').state, S.NEUTRALITY, 'um degrau só');
  assert.equal(relations.between('a', 'b').score, -100);
  ['territorial-dispute', 'resource-scarcity', 'player-provocation', 'territorial-dispute']
    .forEach((event) => relations.apply('a', 'b', event));
  assert.equal(relations.between('a', 'b').state, S.WAR);
});

test('a guerra só é alcançada passando por todos os degraus', () => {
  const relations = new FactionRelations();
  const visited = [];
  for (let step = 0; step < 20; step += 1) visited.push(relations.apply('a', 'b', DiplomaticEvent.TERRITORIAL_DISPUTE).to);
  assert.deepEqual([...new Set(visited)], [S.NEUTRALITY, S.DISTRUST, S.RIVALRY, S.HOSTILITY, S.WAR]);
});

test('a mediação do jogador tira duas facções da guerra aos poucos', () => {
  const relations = new FactionRelations();
  relations.establish('a', 'b', -100);
  assert.equal(relations.between('a', 'b').state, S.WAR);
  assert.equal(relations.apply('a', 'b', DiplomaticEvent.PLAYER_MEDIATION).to, S.HOSTILITY);
});

test('as relações sobrevivem a salvar e carregar e ignoram entradas inválidas', () => {
  const relations = new FactionRelations();
  relations.establish('a', 'b', -60);
  relations.apply('a', 'c', DiplomaticEvent.TRADE);
  const restored = FactionRelations.fromJSON(JSON.parse(JSON.stringify(relations)));
  assert.deepEqual(restored.toJSON(), relations.toJSON());
  const junk = [['k', { score: 1, state: 'peace' }], ['k', { score: 'x', state: 'war' }], 3];
  assert.equal(FactionRelations.fromJSON(junk).toJSON().length, 0);
});
