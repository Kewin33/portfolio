import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { PieceType } from '@/lib/board';

/** Few sides make the pieces look cut from crystal. */
const SIDES = 8;
type Outline = [radius: number, height: number][];

const FOOT: Outline = [[0, 0], [0.4, 0], [0.4, 0.09], [0.33, 0.11], [0.33, 0.2], [0.26, 0.23]];
const OUTLINES: Record<Exclude<PieceType, 'n'>, Outline> = {
  p: [...FOOT, [0.15, 0.34], [0.12, 0.55], [0.22, 0.6], [0.13, 0.65], [0.2, 0.75], [0.2, 0.87], [0.11, 0.98], [0, 1]],
  r: [...FOOT, [0.22, 0.32], [0.18, 0.82], [0.28, 0.9], [0.28, 1.14], [0.19, 1.14], [0.19, 1.04], [0, 1.04]],
  b: [...FOOT, [0.17, 0.36], [0.12, 0.84], [0.23, 0.9], [0.13, 0.95], [0.21, 1.12], [0.13, 1.32], [0.03, 1.44], [0.05, 1.5], [0, 1.54]],
  q: [...FOOT, [0.19, 0.38], [0.13, 1.02], [0.25, 1.08], [0.15, 1.13], [0.29, 1.5], [0.2, 1.46], [0.09, 1.56], [0.09, 1.64], [0, 1.68]],
  k: [...FOOT, [0.2, 0.38], [0.15, 1.08], [0.27, 1.14], [0.17, 1.2], [0.27, 1.5], [0.08, 1.6], [0, 1.6]],
};

const lathe = (outline: Outline) => new THREE.LatheGeometry(outline.map(([r, h]) => new THREE.Vector2(r, h)), SIDES).toNonIndexed();

const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z).toNonIndexed();

function knight() {
  // Head and neck from the side, the nose points to +x.
  const side = new THREE.Shape();
  [[-0.24, 0.2], [0.22, 0.2], [0.16, 0.46], [0.08, 0.66], [0.2, 0.7], [0.4, 0.66], [0.46, 0.76], [0.42, 0.9], [0.18, 1.12], [0.12, 1.32], [0.02, 1.2], [-0.12, 1.14], [-0.26, 0.94], [-0.32, 0.6]].forEach(([x, y], i) => (i ? side.lineTo(x, y) : side.moveTo(x, y)));
  const head = new THREE.ExtrudeGeometry(side, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.04, bevelSegments: 1 });
  head.translate(0, 0, -0.07).rotateY(Math.PI / 2);
  return mergeGeometries([lathe([...FOOT, [0, 0.23]]), head.index ? head.toNonIndexed() : head])!;
}

function build(type: PieceType) {
  if (type === 'n') return knight();
  const body = lathe(OUTLINES[type]);
  if (type === 'k') return mergeGeometries([body, box(0.07, 0.28, 0.07, 0, 1.72, 0), box(0.21, 0.07, 0.07, 0, 1.75, 0)])!;
  if (type === 'r') return mergeGeometries([body, ...[0, 1, 2, 3].map((i) => box(0.13, 0.11, 0.13, Math.cos((i * Math.PI) / 2) * 0.21, 1.18, Math.sin((i * Math.PI) / 2) * 0.21))])!;
  return body;
}

export type Side = 'w' | 'b';
const TINTS = {
  dark: { w: { glass: '#06b6d4', edge: '#67e8f9', glow: '#0891b2' }, b: { glass: '#db2777', edge: '#f472b6', glow: '#be185d' } },
  light: { w: { glass: '#0ea5e9', edge: '#075985', glow: '#0284c7' }, b: { glass: '#ec4899', edge: '#9d174d', glow: '#db2777' } },
};

/** Makes pieces that share their shapes and most of their material. */
export function pieceFactory(dark: boolean) {
  const tint = TINTS[dark ? 'dark' : 'light'];
  const shapes = new Map<PieceType, { body: THREE.BufferGeometry; edges: THREE.EdgesGeometry }>();
  const lines = {
    w: new THREE.LineBasicMaterial({ color: tint.w.edge, transparent: true, opacity: 0.55 }),
    b: new THREE.LineBasicMaterial({ color: tint.b.edge, transparent: true, opacity: 0.45 }),
  };
  const make = (type: PieceType, side: Side) => {
    let shape = shapes.get(type);
    if (!shape) {
      const body = build(type);
      body.computeVertexNormals();
      shapes.set(type, (shape = { body, edges: new THREE.EdgesGeometry(body, 24) }));
    }
    // Its own material, because pieces with a sign shine brighter.
    const glass = new THREE.MeshStandardMaterial({
      color: tint[side].glass, emissive: tint[side].glow, emissiveIntensity: 0.35, metalness: 0.1, roughness: 0.38,
      transparent: true, opacity: 0.5, flatShading: true, side: THREE.DoubleSide, depthWrite: false,
    });
    const piece = new THREE.Group();
    piece.add(new THREE.Mesh(shape.body, glass), new THREE.LineSegments(shape.edges, lines[side]));
    // Knights look a little to the side, so that everyone recognises them.
    piece.rotation.y = (side === 'w' ? Math.PI : 0) + (type === 'n' ? 0.7 : 0);
    piece.scale.set(0.86, 1, 0.86);
    piece.userData = { type, side, glass };
    return piece;
  };
  const dispose = () => {
    shapes.forEach((s) => { s.body.dispose(); s.edges.dispose(); });
    Object.values(lines).forEach((l) => l.dispose());
  };
  return { make, dispose };
}
