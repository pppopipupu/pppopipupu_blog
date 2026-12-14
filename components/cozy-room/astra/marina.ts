import { World, PI, tau, sin, cos, random } from "./world";

// South marina: arcades, record stores, twin hotels and a cable-stayed pedestrian crossing.
export function marina(w: World) {
  const box = w.box.bind(w),
    drum = w.drum.bind(w),
    beam = w.beam.bind(w);
  const ink = "#201038",
    teal = "#218fa9",
    rose = "#9f3171",
    pink = "!#ff51b6",
    cyan = "!#7bfaff",
    white = "!#fff1bd",
    blue = "!#7659fe";
  const rng = random(91);
  for (const s of [-1, 1]) {
    const c = s === 1 ? cyan : pink;
    box(ink, s * 54, 0.46, 58, 54, 1.22, 85);
    for (let j = 0; j < 4; j++)
      box(j % 2 ? c : blue, s * (27 + j * 0.28), 1.11 + j * 0.04, 58, 0.09, 0.07, 85);
    for (let j = 0; j < 11; j++) {
      const z = 20 + j * 7.48;
      const h = 5 + rng() * 4;
      box(j % 2 ? rose : teal, s * 36, h / 2 + 1, z, 9, h, 7.3);
      for (let k = 0; k < 3; k++) {
        box(ink, s * 31.42, 2.9, z + (k - 1) * 2.18, 0.17, 3.16, 1.98);
        for (const a of [-1, 1]) box(c, s * 31.23, 2.9, z + (k - 1) * 2.18 + a * 0.91, 0.09, 3.16, 0.06);
      }
      box(ink, s * 30, 4.76, z, 3.8, 0.44, 7.22);
      box(c, s * 28.08, 4.78, z, 0.13, 0.21, 7.24);
      for (const a of [-1, 1]) drum(teal, s * 28.58, 2.76, z + a * 3.33, 0.19, 3.36);
      for (let k = 0; k < 10; k++)
        box(k % 2 ? c : white, s * 31.38, 5.68, z + (k - 4.5) * 0.67, 0.11, 0.73, 0.51);
      for (let k = 0; k < 4; k++) {
        const x = s * (45.8 + k * 9.65),
          height = 8 + rng() * 29;
        box(ink, x, height / 2, z, 8.19, height, 6.91);
        for (let floor = 3; floor < height; floor += 1.64) {
          box(rng() > 0.46 ? blue : c, x, floor, z, 8.26, 0.18, 6.99);
          if (rng() > 0.5) box(rose, x, floor + 0.41, z, 8.25, 0.44, 6.98);
        }
        box(c, x, height, z, 8.34, 0.26, 7.08);
      }
    }
    for (const z of [36, 87]) {
      const x = s * 24;
      drum(ink, x, 0.55, z, 6.33, 1.4, 6.33, 32);
      for (let j = 0; j < 10; j++) {
        const r = 4.3 + 0.65 * cos(j * 0.44);
        drum(j % 2 ? teal : rose, x, 1.94 + j * 1.62, z, r, 1.56, r, 32);
        drum(c, x, 2.66 + j * 1.62, z, r + 0.18, 0.13, r + 0.18, 32);
        for (let k = 0; k < 18; k++) {
          const a = (tau * k) / 18;
          box(k % 3 ? ink : white, x + r * sin(a), 1.99 + j * 1.62, z + r * cos(a), 1.04, 0.73, 0.11, 0, a);
        }
      }
      w.ring(c, x, 19, z, 5.81, 0.16, PI / 2);
      w.ring(pink, x, 19.48, z, 4.88, 0.1, PI / 2);
    }
    for (const z of [94, 98]) {
      beam(teal, [s * 17, 0, z], [s * 14, 23, z], 0.81);
      beam(c, [s * 16.48, 0, z], [s * 13.48, 23, z], 0.11);
      for (let i = -6; i <= 6; i++)
        beam(i % 2 ? c : white, [s * 14, 22.3 - Math.abs(i) * 0.54, z], [s * (14 + i * 2.26), 6, z], 0.073);
    }
    for (let j = 0; j < 6; j++) {
      const x = s * (8 + rng() * 5),
        z = 43 + j * 7.2;
      box(ink, x, 0.51, z, 2.21, 0.86, 4.43);
      box(c, x, 0.92, z, 2.27, 0.09, 4.46);
      box(teal, x, 1.35, z, 1.87, 0.8, 2.67);
      box(white, x, 1.61, z, 1.91, 0.29, 2.74);
      drum(blue, x, 3.49, z, 0.068, 3.56);
      beam(pink, [x, 5.28, z], [x, 1.08, z + 2.11], 0.056);
    }
  }
  box(ink, 0, 5.68, 96, 56, 0.61, 4.5);
  for (const z of [93.68, 98.32]) box(pink, 0, 5.9, z, 56, 0.18, 0.14);
}
