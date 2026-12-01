import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CharacterHud } from '../src/hud/characterHud.js';
import { RANGER } from './characterFixtures.js';

class FakeBadge {
  render(badge) {
    this.badge = badge;
  }

  renderAbility(text) {
    this.ability = text;
  }
}

class FakeSheet {
  constructor() {
    this.visible = false;
    this.renders = 0;
  }

  setVisible(visible) {
    this.visible = visible;
  }

  render(sheet) {
    this.sheet = sheet;
    this.renders += 1;
  }
}

function setup() {
  const badge = new FakeBadge();
  const sheet = new FakeSheet();
  return { badge, sheet, hud: new CharacterHud({ badge, sheet }) };
}

test('setCharacter preenche o selo e a ficha, que começa fechada', () => {
  const { badge, sheet, hud } = setup();
  hud.setCharacter(RANGER);
  assert.equal(badge.badge.name, 'Lirael');
  assert.equal(sheet.sheet.title, 'Lirael');
  assert.equal(sheet.visible, false);
});

test('setCharacter não redesenha o mesmo personagem', () => {
  const { sheet, hud } = setup();
  hud.setCharacter(RANGER);
  hud.setCharacter(RANGER);
  assert.equal(sheet.renders, 1);
});

test('toggleSheet abre e fecha a ficha; closeSheet sempre fecha', () => {
  const { sheet, hud } = setup();
  hud.setCharacter(RANGER);
  hud.toggleSheet();
  assert.equal(sheet.visible, true);
  hud.toggleSheet();
  assert.equal(sheet.visible, false);
  hud.toggleSheet();
  hud.closeSheet();
  assert.equal(sheet.visible, false);
});

test('toggleSheet não abre a ficha sem personagem', () => {
  const { sheet, hud } = setup();
  hud.toggleSheet();
  assert.equal(sheet.visible, false);
});

test('setAbilityStatus repassa o texto da habilidade ao selo', () => {
  const { badge, hud } = setup();
  hud.setAbilityStatus('R · Adrenaline Rush 2/2');
  assert.equal(badge.ability, 'R · Adrenaline Rush 2/2');
  hud.setAbilityStatus(null);
  assert.equal(badge.ability, null);
});

test('setVitals repassa a vida já formatada à view de vida', () => {
  const vitals = { render(view) { this.view = view; } };
  const hud = new CharacterHud({ badge: new FakeBadge(), sheet: new FakeSheet(), vitals });
  hud.setVitals({ label: 'PV 9/12' });
  assert.deepEqual(vitals.view, { label: 'PV 9/12' });
});
