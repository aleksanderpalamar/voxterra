import { Architecture } from '../society/cultures.js';
import { BlockType } from '../world/blockTypes.js';

export const RoofShape = Object.freeze({
  PYRAMID: 'pyramid',
  FLAT: 'flat',
  TENT: 'tent',
  NONE: 'none',
});

export const BuildingKind = Object.freeze({
  HALL: 'hall',
  SHRINE: 'shrine',
  HOUSE: 'house',
  WORKSHOP: 'workshop',
  BARN: 'barn',
  PEN: 'pen',
  SHOP: 'shop',
  SHED: 'shed',
  GUARD_POST: 'guard-post',
  FIELD: 'field',
});

const DEFAULT_SIZES = Object.freeze({
  [BuildingKind.HALL]: Object.freeze([9, 7]),
  [BuildingKind.SHRINE]: Object.freeze([5, 5]),
  [BuildingKind.HOUSE]: Object.freeze([5, 5]),
  [BuildingKind.WORKSHOP]: Object.freeze([7, 5]),
  [BuildingKind.BARN]: Object.freeze([7, 7]),
  [BuildingKind.PEN]: Object.freeze([9, 7]),
  [BuildingKind.SHOP]: Object.freeze([5, 5]),
  [BuildingKind.SHED]: Object.freeze([5, 5]),
  [BuildingKind.GUARD_POST]: Object.freeze([3, 3]),
  [BuildingKind.FIELD]: Object.freeze([7, 7]),
});

const TOWER_EXTRA_HEIGHT = 3;

function style(values) {
  return Object.freeze({
    wallHeight: 3,
    raise: 0,
    slopeTolerance: 4,
    keepTerrainAbove: false,
    foundation: BlockType.DIRT,
    path: BlockType.DIRT,
    lampPost: values.corner === BlockType.HIDE ? BlockType.OAK_WOOD : values.corner,
    ...values,
    sizes: Object.freeze({ ...DEFAULT_SIZES, ...values.sizes }),
  });
}

export const ARCHITECTURE_STYLES = Object.freeze({
  [Architecture.TREETOP_LODGES]: style({
    wall: BlockType.PLANKS, corner: BlockType.OAK_WOOD, floor: BlockType.PLANKS, roof: BlockType.PERSISTENT_LEAVES, roofShape: RoofShape.PYRAMID,
  }),
  [Architecture.CARVED_HALLS]: style({
    wall: BlockType.COBBLESTONE, corner: BlockType.COBBLESTONE, floor: BlockType.COBBLESTONE, roof: BlockType.STONE, roofShape: RoofShape.FLAT,
    slopeTolerance: 14, keepTerrainAbove: true, foundation: BlockType.STONE, path: BlockType.COBBLESTONE,
  }),
  [Architecture.TIMBER_HOUSES]: style({
    wall: BlockType.PLANKS, corner: BlockType.OAK_WOOD, floor: BlockType.PLANKS, roof: BlockType.THATCH, roofShape: RoofShape.PYRAMID,
  }),
  [Architecture.HIDE_TENTS]: style({
    wall: BlockType.HIDE, corner: BlockType.HIDE, floor: BlockType.DIRT, roof: BlockType.HIDE, roofShape: RoofShape.TENT, wallHeight: 1,
    sizes: Object.freeze({ [BuildingKind.HALL]: Object.freeze([7, 7]), [BuildingKind.SHRINE]: Object.freeze([5, 5]), [BuildingKind.HOUSE]: Object.freeze([5, 5]) }),
  }),
  [Architecture.ADOBE_COURTS]: style({
    wall: BlockType.MUD_BRICK, corner: BlockType.MUD_BRICK, floor: BlockType.MUD_BRICK, roof: BlockType.MUD_BRICK, roofShape: RoofShape.FLAT,
    foundation: BlockType.SAND, path: BlockType.SAND,
  }),
  [Architecture.LONGHOUSES]: style({
    wall: BlockType.SPRUCE_WOOD, corner: BlockType.SPRUCE_WOOD, floor: BlockType.PLANKS, roof: BlockType.THATCH, roofShape: RoofShape.PYRAMID,
    sizes: Object.freeze({ [BuildingKind.HALL]: Object.freeze([7, 9]), [BuildingKind.SHRINE]: Object.freeze([5, 5]), [BuildingKind.HOUSE]: Object.freeze([5, 8]) }),
  }),
  [Architecture.STONE_TOWNS]: style({
    wall: BlockType.COBBLESTONE, corner: BlockType.OAK_WOOD, floor: BlockType.PLANKS, roof: BlockType.PLANKS, roofShape: RoofShape.PYRAMID,
    foundation: BlockType.COBBLESTONE, path: BlockType.COBBLESTONE,
  }),
  [Architecture.STILT_HOUSES]: style({
    wall: BlockType.PLANKS, corner: BlockType.OAK_WOOD, floor: BlockType.PLANKS, roof: BlockType.THATCH, roofShape: RoofShape.PYRAMID, raise: 2,
    foundation: BlockType.SAND, path: BlockType.SAND,
  }),
});

function fencedPlot(style, floor) {
  return {
    wall: style.corner, floor, foundation: BlockType.DIRT, roofShape: RoofShape.NONE,
    wallHeight: 1, raise: 0, keepTerrainAbove: false,
  };
}

const LIT_ENTRANCE = () => ({ lantern: true });

const KIND_FORMS = Object.freeze({
  [BuildingKind.HALL]: LIT_ENTRANCE,
  [BuildingKind.SHRINE]: LIT_ENTRANCE,
  [BuildingKind.SHOP]: LIT_ENTRANCE,
  [BuildingKind.WORKSHOP]: LIT_ENTRANCE,
  [BuildingKind.BARN]: LIT_ENTRANCE,
  [BuildingKind.PEN]: (style) => fencedPlot(style, BlockType.GRASS),
  [BuildingKind.FIELD]: (style) => fencedPlot(style, BlockType.FARMLAND),
  [BuildingKind.GUARD_POST]: (style) => ({
    wallHeight: style.wallHeight + TOWER_EXTRA_HEIGHT,
    roofShape: style.roofShape === RoofShape.TENT ? RoofShape.TENT : RoofShape.FLAT,
    lookout: true,
    signboard: 'Posto da Guarda',
    armory: true,
    lantern: true,
  }),
});

export function styleFor(style, kind) {
  const form = KIND_FORMS[kind];
  return form === undefined ? style : Object.freeze({ ...style, ...form(style) });
}
