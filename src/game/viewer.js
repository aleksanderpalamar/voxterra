export function createViewer({ player, characterView, cameraRig }) {
  return {
    get position() {
      return player.position;
    },
    eyePosition: () => player.eyePosition(),
    lookDirection: () => player.lookDirection(),
    bounds: () => player.bounds(),
    muzzle: () => characterView.muzzle(cameraRig.mode),
  };
}
