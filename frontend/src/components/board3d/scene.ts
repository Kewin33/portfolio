import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Chess, type Square } from 'chess.js';
import { FILES, type PieceType } from '@/lib/board';
import type { Position } from '@/lib/game/rules';
import { pieceFactory, type Side } from './pieces';
import { boardMesh, skyBackground, stars } from './space';

type Handlers = {
  pick: (square: string) => void;
  /** Dropped a piece somewhere. Returns whether that was a move. */
  drop: (from: string, to: string) => boolean;
  /** After every picture, so that the signs can follow their pieces. */
  frame: () => void;
};
type Glide = { piece: THREE.Object3D; from: THREE.Vector3; to: THREE.Vector3; start: number; done: () => void };

const GLIDE = 0.42;
const HEIGHT: Record<PieceType, number> = { p: 1.1, r: 1.3, n: 1.45, b: 1.65, q: 1.8, k: 1.95 };

const placeOf = (square: string) => new THREE.Vector3(FILES.indexOf(square[0]) - 3.5, 0, 4.5 - Number(square[1]));

/** The board in space. React tells it which position to show; it reports clicks and drops. */
export class BoardScene {
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  private factory: ReturnType<typeof pieceFactory>;
  private controls: OrbitControls;
  private pieces = new Map<string, THREE.Group>();
  private marks = new THREE.Group();
  private sky: THREE.Object3D;
  private glides: Glide[] = [];
  private frameId = 0;
  private time = 0;
  private last = 0;
  private slow = 0;
  private front = new THREE.Vector3();
  private grabbed: { square: string; x: number; y: number; moving: boolean } | null = null;
  private run = 0;

  constructor(private canvas: HTMLCanvasElement, private on: Handlers, dark: boolean) {
    this.factory = pieceFactory(dark);
    this.sky = dark ? stars() : new THREE.Group();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.scene.background = skyBackground(dark);
    const key = new THREE.DirectionalLight('#e0f2fe', 1.5);
    key.position.set(-4, 9, 5);
    const back = new THREE.DirectionalLight('#c084fc', 1);
    back.position.set(5, 5, -7);
    this.scene.add(new THREE.AmbientLight(dark ? '#93c5fd' : '#ffffff', dark ? 0.5 : 1.7), key, back, boardMesh(dark), this.marks, this.sky);
    if (dark && matchMedia('(pointer: fine)').matches && innerWidth >= 900) this.addGlow();
    canvas.addEventListener('pointerdown', this.down);
    canvas.addEventListener('pointermove', this.moved);
    canvas.addEventListener('pointerup', this.up);
    canvas.addEventListener('pointercancel', this.up);
    // Created after the listeners above, so that they can hold it back while a piece is dragged.
    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableDamping = true;
    this.controls.minPolarAngle = 0.05;
    this.controls.maxPolarAngle = 1.52;
    this.controls.target.set(0, 0.25, 0);
    this.frameId = requestAnimationFrame(this.loop);
  }

  private addGlow() {
    const target = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(this.renderer, target);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.5, 0.6, 0.38));
    this.composer.addPass(new OutputPass());
  }

  resize(width: number, height: number) {
    this.renderer.setSize(width, height, false);
    this.composer?.setPixelRatio(this.renderer.getPixelRatio());
    this.composer?.setSize(width, height);
    this.camera.aspect = width / height;
    // Far enough away for the whole board, on wide and on tall screens.
    const half = Math.tan((this.camera.fov * Math.PI) / 360);
    const distance = Math.max(10.4 / 2 / half / this.camera.aspect, 15.8);
    // Phones look down more steeply: the board fills the tall screen and the signs have room.
    const steep = this.camera.aspect < 0.9;
    const first = this.front.lengthSq() === 0;
    this.front.set(0, steep ? 0.86 : 0.6, steep ? 0.51 : 0.8).setLength(distance);
    this.controls.minDistance = distance * 0.45;
    this.controls.maxDistance = distance * 1.5;
    if (first) this.lookFromFront();
    else this.camera.position.sub(this.controls.target).setLength(distance).add(this.controls.target);
    this.camera.updateProjectionMatrix();
  }

  /** Back to the view of White. */
  lookFromFront() {
    // Not measured yet: the first resize brings the camera here.
    if (this.front.lengthSq() === 0) return;
    this.camera.position.copy(this.front).add(this.controls.target);
    this.controls.update();
  }

  /** Shows a position. With "animate" the last two moves are played, White first. */
  async show(position: Position, animate: boolean) {
    const run = ++this.run;
    this.glides.forEach((g) => g.done());
    this.glides = [];
    this.setMarks([]);
    if (animate) {
      if (position.white) await this.glide(position.white);
      if (run === this.run && position.black) {
        await new Promise((r) => setTimeout(r, 220));
        if (run === this.run) await this.glide(position.black);
      }
    }
    if (run === this.run) this.sync(position);
    return run === this.run;
  }

  private glide({ from, to }: { from: string; to: string }) {
    const piece = this.pieces.get(from);
    if (!piece) return Promise.resolve();
    const taken = this.pieces.get(to);
    if (taken) this.scene.remove(taken);
    this.pieces.delete(from);
    this.pieces.set(to, piece);
    return new Promise<void>((done) => this.glides.push({ piece, from: piece.position.clone().setY(0), to: placeOf(to), start: this.time, done }));
  }

  /** Makes the board match the position exactly: castling, promotion, undone moves. */
  private sync(position: Position) {
    const board = new Chess(position.fen);
    for (const file of FILES) {
      for (let rank = 1; rank <= 8; rank++) {
        const square = `${file}${rank}`;
        const wanted = board.get(square as Square);
        let piece = this.pieces.get(square);
        if (piece && (!wanted || piece.userData.type !== wanted.type || piece.userData.side !== wanted.color)) {
          this.scene.remove(piece);
          this.pieces.delete(square);
          piece = undefined;
        }
        if (!wanted) continue;
        if (!piece) {
          piece = this.factory.make(wanted.type, wanted.color as Side);
          this.pieces.set(square, piece);
          this.scene.add(piece);
        }
        piece.position.copy(placeOf(square));
        const bright = square in position.signs;
        (piece.userData.glass as THREE.MeshStandardMaterial).emissiveIntensity = bright ? 0.75 : 0.22;
        (piece.userData.glass as THREE.MeshStandardMaterial).opacity = bright ? 0.78 : 0.4;
        piece.userData.bright = bright;
      }
    }
  }

  setMarks(squares: string[]) {
    this.marks.clear();
    for (const square of squares) {
      const mark = new THREE.Mesh(new THREE.RingGeometry(0.12, 0.2, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fde047' }));
      mark.position.copy(placeOf(square)).setY(0.02);
      this.marks.add(mark);
    }
  }

  /** Where the top of a piece is on the screen, in pixels of the canvas. */
  above(square: string): { x: number; y: number } | null {
    const piece = this.pieces.get(square);
    if (!piece) return null;
    const point = piece.position.clone();
    point.y += HEIGHT[piece.userData.type as PieceType] + 0.12;
    point.project(this.camera);
    return { x: ((point.x + 1) / 2) * this.canvas.clientWidth, y: ((1 - point.y) / 2) * this.canvas.clientHeight };
  }

  private ray(e: PointerEvent) {
    const box = this.canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    const ray = new THREE.Raycaster();
    ray.setFromCamera(pointer, this.camera);
    return ray;
  }

  private onBoard(e: PointerEvent, height = 0): THREE.Vector3 | null {
    return this.ray(e).ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -height), new THREE.Vector3());
  }

  private squareAt(e: PointerEvent, pieces = true): string | null {
    if (pieces) {
      const hit = this.ray(e).intersectObjects([...this.pieces.values()].map((p) => p.children[0]))[0];
      const found = hit && [...this.pieces].find(([, p]) => p.children[0] === hit.object);
      if (found) return found[0];
    }
    const point = this.onBoard(e);
    if (!point) return null;
    const [file, rank] = [Math.floor(point.x + 4), Math.floor(4 - point.z) + 1];
    return file >= 0 && file < 8 && rank >= 1 && rank <= 8 ? `${FILES[file]}${rank}` : null;
  }

  private down = (e: PointerEvent) => {
    const square = this.squareAt(e);
    // Own pieces are dragged, everything else turns the board.
    this.controls.enabled = !square || this.pieces.get(square)?.userData.side !== 'w';
    if (!square || !e.isPrimary) return;
    this.grabbed = { square, x: e.clientX, y: e.clientY, moving: false };
    if (!this.controls.enabled) this.canvas.setPointerCapture(e.pointerId);
  };

  private moved = (e: PointerEvent) => {
    const grabbed = this.grabbed;
    if (!grabbed) {
      const square = this.squareAt(e);
      this.canvas.style.cursor = square && this.pieces.get(square)?.userData.side === 'w' ? 'grab' : 'move';
      return;
    }
    const piece = this.pieces.get(grabbed.square);
    if (!piece || piece.userData.side !== 'w' || this.glides.length) return;
    if (!grabbed.moving && Math.hypot(e.clientX - grabbed.x, e.clientY - grabbed.y) < 8) return;
    grabbed.moving = true;
    const point = this.onBoard(e, 0.4);
    if (point) piece.position.set(point.x, 0.4, point.z);
  };

  private up = (e: PointerEvent) => {
    const grabbed = this.grabbed;
    this.grabbed = null;
    this.controls.enabled = true;
    if (!grabbed) return;
    // Turning the board is not a click.
    if (!grabbed.moving) return void (Math.hypot(e.clientX - grabbed.x, e.clientY - grabbed.y) < 8 && this.on.pick(grabbed.square));
    const to = e.type === 'pointerup' ? this.squareAt(e, false) : null;
    if (!to || to === grabbed.square || !this.on.drop(grabbed.square, to)) this.pieces.get(grabbed.square)?.position.copy(placeOf(grabbed.square));
  };

  private loop = (now: number) => {
    this.frameId = requestAnimationFrame(this.loop);
    const passed = (now - this.last) / 1000;
    this.last = now;
    if (document.hidden || passed > 0.5) return;
    this.time += passed;
    this.watchSpeed(passed);

    this.glides = this.glides.filter((g) => {
      const t = Math.min(1, (this.time - g.start) / GLIDE);
      const eased = t * t * (3 - 2 * t);
      g.piece.position.lerpVectors(g.from, g.to, eased);
      g.piece.position.y = Math.sin(eased * Math.PI) * 0.55;
      if (t < 1) return true;
      g.done();
      return false;
    });
    // Pieces with a sign breathe. A wave passes through them, so only a few move at once.
    this.pieces.forEach((piece, square) => {
      if (!piece.userData.bright || this.glides.length || this.grabbed?.moving) return;
      const wave = Math.max(0, Math.sin(this.time * 1.5 - (FILES.indexOf(square[0]) + Number(square[1])) * 0.75) - 0.35);
      piece.position.y = wave * 0.16;
    });
    this.marks.children.forEach((m) => m.scale.setScalar(1 + Math.sin(this.time * 4) * 0.12));
    this.sky.rotation.y = Math.sin(this.time * 0.02) * 0.1;

    this.controls.update();
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    this.on.frame();
  };

  /** Drops the glow and then the sharpness when a device cannot keep up. */
  private watchSpeed(passed: number) {
    this.slow = passed > 0.03 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow < 45) return;
    this.slow = 0;
    if (this.composer) {
      this.composer.dispose();
      this.composer = null;
    } else if (this.renderer.getPixelRatio() > 1) this.renderer.setPixelRatio(1);
  }

  dispose() {
    cancelAnimationFrame(this.frameId);
    this.controls.dispose();
    this.run++;
    this.glides.forEach((g) => g.done());
    this.factory.dispose();
    this.scene.traverse((o) => {
      const { geometry, material } = o as THREE.Mesh;
      geometry?.dispose();
      [material].flat().forEach((m) => m?.dispose());
    });
    (this.scene.background as THREE.Texture).dispose();
    this.composer?.dispose();
    this.renderer.dispose();
  }
}
