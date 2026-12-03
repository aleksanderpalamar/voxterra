import { Facing } from '../world/beds.js';
import { WallProp, wallPropOf } from '../world/wallProps.js';
import { turnPoint } from '../world/wallPropShapes.js';
import { buildingProps } from '../settlement/buildingProps.js';

const UNIT = 1 / 16;
const FACE_CENTER = Object.freeze([8 * UNIT, 7.5 * UNIT, 2 * UNIT + 0.004]);
const REFRESH_SECONDS = 1;
const VISIBLE_DISTANCE = 48;

const ROTATION = Object.freeze({
  [Facing.SOUTH]: 0, [Facing.NORTH]: Math.PI, [Facing.EAST]: Math.PI / 2, [Facing.WEST]: -Math.PI / 2,
});

export function signPlacement({ x, y, z, block }) {
  const { facing } = wallPropOf(block);
  const [dx, dz] = turnPoint(facing, [FACE_CENTER[0], FACE_CENTER[2]]);
  return Object.freeze({ x: x + dx, y: y + FACE_CENTER[1], z: z + dz, rotationY: ROTATION[facing] });
}

function signsOf(building) {
  if (typeof building.style.signboard !== 'string') return [];
  return buildingProps(building)
    .filter(({ prop }) => prop === WallProp.SIGN)
    .map((sign) => ({ ...sign, text: building.style.signboard }));
}

export class SignBoards {
  constructor({ world, plansAround, view }) {
    Object.assign(this, { world, plansAround, view });
    this.sinceRefresh = REFRESH_SECONDS;
  }

  update(dt, position) {
    this.sinceRefresh += dt;
    if (this.sinceRefresh < REFRESH_SECONDS) return;
    this.sinceRefresh = 0;
    this.view.sync(this.visibleSigns(position));
  }

  visibleSigns(position) {
    return this.plansAround(Math.floor(position.x), Math.floor(position.z))
      .flatMap((plan) => plan.buildings.flatMap(signsOf))
      .filter((sign) => Math.hypot(sign.x - position.x, sign.z - position.z) <= VISIBLE_DISTANCE)
      .filter((sign) => this.world.getBlock(sign.x, sign.y, sign.z) === sign.block)
      .map((sign) => ({ key: `${sign.x},${sign.y},${sign.z}`, text: sign.text, placement: signPlacement(sign) }));
  }
}
