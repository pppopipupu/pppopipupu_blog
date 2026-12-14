import * as T from "three";
import { World, PI, sin, type V } from "./world";

// The night flight follows a closed circuit between the northern terminal and the marina.
export function skyport(w: World) {
  const box = w.box.bind(w),
    drum = w.drum.bind(w),
    beam = w.beam.bind(w);
  const dark = "#241448",
    shell = "#7b60c3",
    blue = "!#668fff",
    cyan = "!#62ffff",
    pink = "!#ff6ba5",
    gold = "!#ffdf98";
  for (const s of [-1, 1]) {
    const x = s * 10;
    box(dark, s * 14, 0.7, -65, 13, 1.57, 30);
    for (let i = 0; i < 12; i++) {
      const z = -52 - i * 2.31;
      box(i % 2 ? cyan : pink, x, 1.58, z, 4, 0.12, 0.19);
      drum(shell, s * 16, 4.5, z, 0.35, 6, 0.18, 8);
      beam(shell, [s * 16, 7.5, z], [s * 8, 5.8, z], 0.33);
      beam(cyan, [s * 16, 7.74, z], [s * 8, 6.04, z], 0.1);
      box(i % 3 ? blue : pink, s * 13, 3.42, z, 0.26, 3.58, 1.91);
    }
    for (const z of [-55, -74]) {
      drum(shell, x, 7, z, 1.63, 13, 0.89, 16);
      drum(dark, x, 14, z, 1.3, 2, 3, 20);
      for (let i = 0; i < 4; i++) drum(i % 2 ? dark : cyan, x, 15.21 + i * 0.41, z, 3.12, 0.39, 3.12, 20);
      drum(shell, x, 18, z, 0.13, 3);
      w.ball(pink, x, 19.58, z, 0.26);
    }
    for (let i = 0; i < 6; i++) {
      const z = -50 - i * 5;
      beam(blue, [s * 7.4, 1.6, z], [s * 7.4, 1.6, z - 4], 0.15);
    }
    // Floating approach lights on either side of the ferry lane.
    for (let i = 0; i < 11; i++) {
      const z = -44 + i * 3;
      drum(dark, 4 * s, 0.32, z, 0.33, 0.66);
      w.ball(i % 3 ? cyan : gold, 4 * s, 0.76, z, 0.16);
    }
  }
  for (const z of [-58, -68, -77]) {
    box(dark, 0, 6.24, z, 18, 0.98, 1.46);
    for (const y of [5.67, 6.82]) box(y > 6 ? cyan : pink, 0, y, z, 18, 0.12, 1.61);
    for (let i = -14; i <= 14; i++) box(gold, i * 0.57, 6.25, z + 0.75, 0.32, 0.41, 0.11);
  }
  // A bank of articulated chrome fins with shared seams along each wing.
  w.flush();
  const ray = new T.Group();
  const spans = 22,
    rows = 7;
  const positions = new T.BufferAttribute(new Float32Array((spans + 1) * (rows + 1) * 3), 3);
  positions.setUsage(T.DynamicDrawUsage);
  const indices: number[] = [],
    colors: number[] = [];
  const tint = new T.Color();
  for (let i = 0; i <= spans; i++)
    for (let j = 0; j <= rows; j++) {
      const a = i * (rows + 1) + j,
        b = a + rows + 1;
      if (i < spans && j < rows) indices.push(a, b, a + 1, b, b + 1, a + 1);
      tint.set(
        j === 0 || i === spans || i === 0 ? 0x9cffff : j === rows ? 0xff83e2 : j < 3 ? 0x65bcff : 0x9151d6,
      );
      colors.push(tint.r, tint.g, tint.b);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", positions);
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.boundingSphere = new T.Sphere(new T.Vector3(), 10);
  ray.add(new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })));
  w.ball("#48c8ec", 0, 0.12, 0, 1.49, 0.66, 2.84);
  w.ball(dark, 0, 0.44, 1.2, 1.03, 0.54, 1.12);
  w.ball(dark, 0, -0.37, 0.46, 0.91, 0.39, 1.79);
  for (let j = 0; j < 6; j++)
    box(j % 2 ? cyan : pink, 0, -0.753, 1.14 - 0.28 * j, 1.02 - 0.1 * j, 0.06, 0.069);
  for (const s of [-1, 1]) {
    w.ball(pink, s * 0.94, 0.27, 1.86, 0.23, 0.11, 0.35);
    beam(cyan, [s * 0.64, 0.11, 1.97], [s * 1.09, 0.28, 3.45], 0.14);
  }
  for (let j = 0; j < 8; j++)
    w.ball(j % 2 ? pink : blue, 0, 0.1, -2.65 - j * 0.65, 0.17 - j * 0.013, 0.13, 0.41);
  w.flush(ray);
  w.scene.add(ray);
  const route: V[] = [
    [0, 2.93, -63],
    [0, 3, -53],
    [-3, 12, -31],
    [-3, 20, -3],
    [5, 19, 16],
    [12, 28, 45],
    [0, 29, 83],
    [-9, 31, 43],
    [-10, 36, -18],
    [0, 25, -88],
    [0, 4, -83],
  ];
  const curve = new T.CatmullRomCurve3(
    route.map((p) => new T.Vector3(...p)),
    true,
  );
  const tangent = new T.Vector3();
  w.ticks.push((t) => {
    const phase = (0.174 + t / 54) % 1;
    curve.getPointAt(phase, ray.position);
    curve.getTangentAt(phase, tangent);
    ray.rotation.set(Math.asin(-tangent.y), Math.atan2(tangent.x, tangent.z), 0.23 * sin(t * 0.71), "YXZ");
    for (let i = 0; i <= spans; i++) {
      const u = (i / spans) * 2 - 1,
        r = Math.abs(u);
      const lift = r * r * (1.03 + 1.22 * sin(t * 2.44 - r * 2.8));
      for (let j = 0; j <= rows; j++) {
        const v = j / rows;
        positions.setXYZ(
          i * (rows + 1) + j,
          6.2 * u,
          lift + 0.46 * sin(v * PI) * (1 - r),
          2.12 - 4.46 * r - (1 - r) * v * 4.47,
        );
      }
    }
    positions.needsUpdate = true;
  });
}
