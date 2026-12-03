import * as THREE from 'three';

const CANVAS_WIDTH = 256;
const CANVAS_HEIGHT = 164;
const BOARD_WIDTH = 14 / 16;
const BOARD_HEIGHT = 9 / 16;
const INK = '#2b1a0e';
const FONT = 'bold 50px Georgia, serif';
const LINE_HEIGHT = 56;

function lines(text) {
  const words = text.split(' ');
  const middle = Math.ceil(words.length / 2);
  return words.length > 2 ? [words.slice(0, middle).join(' '), words.slice(middle).join(' ')] : [text];
}

function paintText(document, text) {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const context = canvas.getContext('2d');
  context.fillStyle = INK;
  context.font = FONT;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  const rows = lines(text);
  const top = CANVAS_HEIGHT / 2 - ((rows.length - 1) * LINE_HEIGHT) / 2;
  rows.forEach((row, index) => context.fillText(row, CANVAS_WIDTH / 2, top + index * LINE_HEIGHT, CANVAS_WIDTH - 16));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export class SignBoardsView {
  constructor(scene, document) {
    this.scene = scene;
    this.document = document;
    this.boards = new Map();
    this.materials = new Map();
    this.geometry = new THREE.PlaneGeometry(BOARD_WIDTH, BOARD_HEIGHT);
  }

  sync(signs) {
    const keys = new Set(signs.map(({ key }) => key));
    [...this.boards.keys()].filter((key) => !keys.has(key)).forEach((key) => {
      this.scene.remove(this.boards.get(key));
      this.boards.delete(key);
    });
    signs.filter(({ key }) => !this.boards.has(key)).forEach((sign) => this.add(sign));
  }

  add({ key, text, placement }) {
    const board = new THREE.Mesh(this.geometry, this.materialFor(text));
    board.position.set(placement.x, placement.y, placement.z);
    board.rotation.y = placement.rotationY;
    this.scene.add(board);
    this.boards.set(key, board);
  }

  materialFor(text) {
    if (!this.materials.has(text)) {
      this.materials.set(text, new THREE.MeshLambertMaterial({ map: paintText(this.document, text), transparent: true, alphaTest: 0.2 }));
    }
    return this.materials.get(text);
  }
}
