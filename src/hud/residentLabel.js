import { SPECIES } from '../character/species.js';
import { PROFESSIONS } from '../society/professions.js';
import { Routine } from '../npc/schedule.js';

const ACTIVITY_TEXT = Object.freeze({
  [Routine.SLEEP]: 'dormindo',
  [Routine.REST]: 'descansando em casa',
  [Routine.WORK]: 'trabalhando',
  [Routine.SOCIAL]: 'conversando na praça',
  [Routine.PATROL]: 'fazendo a ronda',
});

export function describeResident(agent) {
  const { npc } = agent;
  const name = `${npc.name.given} ${npc.name.family}`;
  const detail = `${PROFESSIONS[npc.profession].name} · ${SPECIES[npc.species].name} · ${ACTIVITY_TEXT[agent.activity]}`;
  return { name, detail };
}

export class ResidentLabel {
  constructor(element, document) {
    this.element = element;
    this.nameElement = document.createElement('strong');
    this.detailElement = document.createElement('span');
    this.element.replaceChildren(this.nameElement, this.detailElement);
    this.shown = null;
    this.element.hidden = true;
  }

  update(agent) {
    if (agent === null) {
      this.element.hidden = true;
      this.shown = null;
      return;
    }
    const text = describeResident(agent);
    const key = `${text.name}|${text.detail}`;
    if (key === this.shown) return;
    this.shown = key;
    this.nameElement.textContent = text.name;
    this.detailElement.textContent = text.detail;
    this.element.hidden = false;
  }
}
