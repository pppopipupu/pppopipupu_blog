import * as T from "three";

export type V = [number, number, number];

export const tau = Math.PI * 2;
export const { sin, cos, PI } = Math;

export function random(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}

// Batch static parts by geometry and finish. Moving assemblies get their own local batches.
export class World {
  scene = new T.Scene();
  eye: V = [0, 0, 1];
  focus: V = [0, 0, 0];
  ticks: ((t: number, dt: number) => void)[] = [];
  cleanups: (() => void)[] = [];

  private shapes = new Map<string, T.BufferGeometry>();
  private edges = new Map<T.BufferGeometry, T.EdgesGeometry>();
  private batches = new Map<
    string,
    { geo: T.BufferGeometry; mat: T.Material; items: [T.Matrix4, T.Color][] }
  >();
  private strokes: number[] = [];
  private matrix = new T.Matrix4();
  private obj = new T.Object3D();
  private lit = new T.MeshStandardMaterial({ roughness: 0.87, flatShading: true });
  private bright = new T.MeshBasicMaterial();
  // The village writes depth only. All visible architecture is drawn as ink segments.
  private mask = new T.MeshBasicMaterial({
    colorWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 2,
  });
  private ink = new T.LineBasicMaterial({ color: 0x21192a });
  constructor(public drawing = false) {}

  shape(key: string, create: () => T.BufferGeometry) {
    if (!this.shapes.has(key)) this.shapes.set(key, create());
    return this.shapes.get(key)!;
  }
  at(x: number, y: number, z: number, ry: number, build: () => void, rz = 0, rx = 0) {
    const old = this.matrix;
    this.matrix = old
      .clone()
      .multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, "YXZ")).setPosition(x, y, z));
    build();
    this.matrix = old;
  }
  part(
    geo: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const o = this.obj;
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    o.rotation.set(rx, ry, rz, "YXZ");
    o.updateMatrix();
    this.add(geo, c, o.matrix);
  }
  private add(geo: T.BufferGeometry, c: string, m: T.Matrix4) {
    const mat = this.drawing ? this.mask : c.startsWith("!") ? this.bright : this.lit;
    const key = geo.id + "-" + mat.uuid;
    if (!this.batches.has(key)) this.batches.set(key, { geo, mat, items: [] });
    const transform = this.matrix.clone().multiply(m);
    this.batches.get(key)!.items.push([transform, new T.Color(c.replace("!", ""))]);
    if (this.drawing) {
      if (!this.edges.has(geo)) this.edges.set(geo, new T.EdgesGeometry(geo, 14));
      const pos = this.edges.get(geo)!.attributes.position;
      const v = new T.Vector3();
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(transform);
        this.strokes.push(v.x, v.y, v.z);
      }
    }
  }
  box(c: string, x: number, y: number, z: number, w: number, h: number, d: number, rx = 0, ry = 0, rz = 0) {
    this.part(
      this.shape("box", () => new T.BoxGeometry()),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      rx,
      ry,
      rz,
    );
  }
  ball(c: string, x: number, y: number, z: number, w: number, h = w, d = w) {
    this.part(
      this.shape("orb", () => new T.IcosahedronGeometry(1, 1)),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
    );
  }
  drum(c: string, x: number, y: number, z: number, r: number, h: number, top = r, n = 12, rx = 0) {
    const k = top / r;
    this.part(
      this.shape("drum" + n + ":" + k, () => new T.CylinderGeometry(k, 1, 1, n)),
      c,
      x,
      y,
      z,
      r,
      h,
      r,
      rx,
    );
  }
  ring(c: string, x: number, y: number, z: number, r: number, t: number, rx = 0, ry = 0) {
    this.part(
      this.shape("ring" + t / r, () => new T.TorusGeometry(1, t / r, 6, 64)),
      c,
      x,
      y,
      z,
      r,
      r,
      r,
      rx,
      ry,
    );
  }
  beam(c: string, a: V, b: V, w: number, d = w) {
    const dir = new T.Vector3(...b).sub(new T.Vector3(...a));
    const o = this.obj;
    o.position.set(...a).addScaledVector(dir, 0.5);
    o.scale.set(w, dir.length(), d);
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize());
    o.updateMatrix();
    this.add(
      this.shape("box", () => new T.BoxGeometry()),
      c,
      o.matrix,
    );
  }
  line(a: V, b: V) {
    const v = new T.Vector3();
    for (const p of [a, b]) {
      v.set(...p).applyMatrix4(this.matrix);
      this.strokes.push(v.x, v.y, v.z);
    }
  }
  flush(parent: T.Object3D = this.scene) {
    for (const { geo, mat, items } of this.batches.values()) {
      const mesh = new T.InstancedMesh(geo, mat, items.length);
      items.forEach(([matrix, color], i) => {
        mesh.setMatrixAt(i, matrix);
        if (!this.drawing) mesh.setColorAt(i, color);
      });
      mesh.castShadow = mesh.receiveShadow = mat === this.lit;
      parent.add(mesh);
    }
    this.batches.clear();
    if (this.strokes.length) {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(this.strokes, 3));
      const lines = new T.LineSegments(g, this.ink);
      lines.renderOrder = 2;
      parent.add(lines);
      this.strokes = [];
    }
  }
  dispose() {
    this.cleanups.forEach((fn) => fn());
    const materials = new Set<T.Material>([this.lit, this.bright, this.mask, this.ink]);
    const geometries = new Set<T.BufferGeometry>([...this.shapes.values(), ...this.edges.values()]);
    this.scene.traverse((o) => {
      if (o instanceof T.InstancedMesh) o.dispose();
      if (o instanceof T.Light) o.dispose();
      if (o instanceof T.Mesh || o instanceof T.Line || o instanceof T.Points || o instanceof T.Sprite) {
        if (!(o instanceof T.Sprite)) geometries.add(o.geometry);
        for (const m of [o.material].flat()) materials.add(m);
      }
    });
    materials.forEach((m) => m.dispose());
    geometries.forEach((g) => g.dispose());
  }
}

// A single radial texture per world for soft pools of light.
export function lights(w: World) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  ["#ffffffef", "#ffffff55", "#ffffff19", "#ffffff00"].forEach((color, i) =>
    g.addColorStop([0, 0.13, 0.45, 1][i], color),
  );
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const map = new T.CanvasTexture(canvas);
  w.cleanups.push(() => map.dispose());
  return (c: string, x: number, y: number, z: number, size: number, opacity = 0.65) => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map,
        color: c,
        transparent: true,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    w.scene.add(s);
    return s;
  };
}
