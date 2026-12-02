import { Feature, appearanceOf } from '../appearance/appearance.js';
import { paletteFor } from '../appearance/palettes.js';
import { withHairColor, withSkinTone } from '../character/characterDraft.js';
import { element } from './elements.js';

const FEATURE_PARTS = Object.freeze({
  [Feature.POINTED_EARS]: ['preview-ear preview-ear-left', 'preview-ear preview-ear-right'],
  [Feature.TUSKS]: ['preview-tusk preview-tusk-left', 'preview-tusk preview-tusk-right'],
  [Feature.BEARD]: ['preview-beard'],
  [Feature.BIG_NOSE]: ['preview-nose'],
  [Feature.SNOUT]: ['preview-snout'],
  [Feature.HORNS]: ['preview-horn preview-horn-left', 'preview-horn preview-horn-right'],
  [Feature.CURVED_HORNS]: ['preview-horn preview-curved-left', 'preview-horn preview-curved-right'],
  [Feature.TAIL]: ['preview-tail'],
});

const FEATURE_COLORS = Object.freeze({
  [Feature.BEARD]: (look) => look.hair,
  [Feature.HORNS]: () => 0xf2ead8,
  [Feature.CURVED_HORNS]: () => 0x3a2a2a,
});

function hex(color) {
  return `#${color.toString(16).padStart(6, '0')}`;
}

function part(document, className, color) {
  const attributes = color === undefined ? {} : { style: `background: ${hex(color)}` };
  return element(document, 'span', { className: `preview-part ${className}`, attributes });
}

function featureParts(document, look) {
  return look.features.flatMap((feature) => FEATURE_PARTS[feature].map((className) =>
    part(document, className, FEATURE_COLORS[feature]?.(look) ?? look.skin)));
}

function preview(document, draft) {
  const look = appearanceOf(draft);
  const { build } = look;
  return element(document, 'div', { className: 'appearance-preview', attributes: { 'aria-hidden': 'true' } }, [
    element(document, 'div', {
      className: 'preview-figure',
      attributes: { style: `transform: scale(${build.width}, ${build.height})` },
    }, [
      part(document, 'preview-legs', look.outfit.secondary),
      part(document, 'preview-torso', look.outfit.primary),
      part(document, 'preview-belt', look.outfit.trim),
      part(document, 'preview-arm preview-arm-left', look.outfit.primary),
      part(document, 'preview-arm preview-arm-right', look.outfit.primary),
      part(document, 'preview-head', look.skin),
      part(document, 'preview-hair', look.hair),
      part(document, 'preview-eyes'),
      ...featureParts(document, look),
    ]),
  ]);
}

function swatchGroup(document, { legend, focusPrefix, options, selected, onSelect }) {
  const buttons = options.map((option) => element(document, 'button', {
    className: 'swatch-card',
    attributes: { type: 'button', 'aria-pressed': String(option.id === selected), 'data-focus-key': `${focusPrefix}:${option.id}` },
    on: { click: () => onSelect(option.id) },
  }, [
    element(document, 'span', { className: 'swatch-color', attributes: { style: `background: ${hex(option.color)}` } }),
    element(document, 'span', { className: 'swatch-name', text: option.name }),
  ]));
  return element(document, 'fieldset', { className: 'choice-group' }, [
    element(document, 'legend', { text: legend }),
    element(document, 'div', { className: 'swatch-grid' }, buttons),
  ]);
}

export function renderAppearanceStep(document, draft, handlers) {
  const palette = paletteFor(draft.species, draft.lineage);
  return [element(document, 'div', { className: 'appearance-step' }, [
    preview(document, draft),
    element(document, 'div', { className: 'appearance-choices' }, [
      swatchGroup(document, {
        legend: 'Tom de pele',
        focusPrefix: 'skin',
        options: palette.skin,
        selected: draft.appearance.skinTone,
        onSelect: (id) => handlers.change((current) => withSkinTone(current, id)),
      }),
      swatchGroup(document, {
        legend: palette.hairLabel,
        focusPrefix: 'hair',
        options: palette.hair,
        selected: draft.appearance.hairColor,
        onSelect: (id) => handlers.change((current) => withHairColor(current, id)),
      }),
      element(document, 'p', { className: 'choice-detail', text: 'A roupa e o equipamento vêm da sua classe.' }),
    ]),
  ])];
}
