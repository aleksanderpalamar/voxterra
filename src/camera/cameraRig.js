import { CameraMode, nextCameraMode, placeCamera } from './cameraPlacement.js';

export class CameraRig {
  constructor(isSolid) {
    this.isSolid = isSolid;
    this.mode = CameraMode.FIRST_PERSON;
  }

  cycle() {
    this.mode = nextCameraMode(this.mode);
  }

  viewpoint(viewer) {
    const { yaw, pitch } = viewer;
    return placeCamera({ eye: viewer.eyePosition(), yaw, pitch, mode: this.mode, isSolid: this.isSolid });
  }
}
