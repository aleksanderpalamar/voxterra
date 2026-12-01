import * as THREE from 'three';

const ITEM_SIZE = 0.4;
const ALPHA_CUTOFF = 0.5;

export function createHeldItemFactory(createIcon) {
  const materials = new Map();
  const geometry = new THREE.PlaneGeometry(ITEM_SIZE, ITEM_SIZE);
  const materialFor = (item) => {
    if (!materials.has(item)) {
      const map = new THREE.CanvasTexture(createIcon(item));
      map.magFilter = THREE.NearestFilter;
      map.colorSpace = THREE.SRGBColorSpace;
      materials.set(item, new THREE.MeshLambertMaterial({ map, alphaTest: ALPHA_CUTOFF, side: THREE.DoubleSide }));
    }
    return materials.get(item);
  };
  return (item) => {
    if (item === null) return null;
    const mesh = new THREE.Mesh(geometry, materialFor(item));
    mesh.castShadow = true;
    return mesh;
  };
}
