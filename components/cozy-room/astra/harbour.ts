import * as T from "three";
import { World, random, PI, tau, sin, cos, type V } from "./world";

// South breakwater, the light keeper's island and the covered fish auction.
export function harbour(w: World) {
  const color = "#fff9eb",
    rng = random(404);
  const box = w.box.bind(w, color),
    drum = w.drum.bind(w, color),
    beam = w.beam.bind(w, color),
    line = w.line.bind(w);
  const circ = (x: number, y: number, z: number, r: number, i: number): V => [
    x + r * sin((i * tau) / 24),
    y,
    z + r * cos((i * tau) / 24),
  ];
  function railing(x: number, y: number, z: number, r: number) {
    for (let i = 0; i < 24; i++) {
      line(circ(x, y, z, r, i), circ(x, y + 1, z, r, i));
      for (const dy of [0.5, 1]) line(circ(x, y + dy, z, r, i), circ(x, y + dy, z, r, i + 1));
    }
  }
  drum(-23, 0.63, 39, 8.74, 1.57, 8.25, 16);
  for (let i = 0; i < 37; i++) {
    const a = (i * tau) / 37;
    if (sin(a) > 0.89) continue;
    const h = 0.5 + rng() * 1.16;
    drum(-23 + 8.28 * sin(a), h / 2, 39 + 8.28 * cos(a), 0.69 + rng() * 0.8, h, 0, 5);
  }
  for (let i = 0; i < 16; i++) box(-11.96 - i * 0.42, 1.19 + i * 0.012, 37, 0.405, 0.21, 2.05);
  for (const s of [-1, 1]) beam([-11.94, 2.12, 37 + s], [-17.92, 2.41, 37 + s], 0.085);
  w.at(-23, 1.43, 39, 0, () => {
    drum(0, 0.23, 0, 3.21, 0.46, 3.21, 16);
    drum(0, 5.48, 0, 2.67, 10.18, 1.67, 16);
    for (let j = 0; j < 5; j++) {
      const r = 2.71 - j * 0.193;
      drum(0, j * 1.96 + 0.63, 0, r, 0.14, r, 16);
      for (let i = 0; i < 5; i++)
        w.at(0, j * 1.96 + 1.52, 0, (i * tau) / 5 + j * 0.27, () => {
          box(0, 0, r - 0.17, 0.42, 0.94, 0.16);
          line([0, -0.46, r - 0.08], [0, 0.46, r - 0.08]);
        });
    }
    drum(0, 10.5, 0, 2.15, 0.81, 2.96, 16);
    railing(0, 10.92, 0, 2.83);
    drum(0, 12.35, 0, 1.51, 2.94, 1.51, 12);
    for (let j = 0; j < 12; j++)
      box(1.56 * sin((j * tau) / 12), 12.32, 1.56 * cos((j * tau) / 12), 0.12, 2.92, 0.12);
    drum(0, 14.81, 0, 2.09, 2.1, 0.19, 12);
    box(0, 16.76, 0, 0.12, 2.04, 0.12);
    box(0.75, 17.38, 0, 1.51, 0.72, 0.042);
    for (let j = 0; j < 5; j++) box(0, 0.12 + j * 0.17, 3.96 - j * 0.33, 2, 0.22, 0.37);
    box(0, 1.58, 2.63, 1.42, 2.34, 0.2);
  });
  // Stepped path, lighthouse fence and a lookout platform.
  for (let i = 0; i < 21; i++) {
    const a = ((i - 15) * tau) / 32;
    const next = a + tau / 32;
    const point = (u: number, h: number): V => [-23 + 7.6 * sin(u), h, 39 + 7.6 * cos(u)];
    box(...point(a, 1.94), 0.14, 1.05, 0.14);
    for (const h of [1.85, 2.23]) line(point(a, h), point(next, h));
  }
  for (let i = 0; i < 7; i++) box(-23 + i * 0.79, 1.47, 43.11 - i * 0.63, 1.13, 0.08, 0.72, 0, -0.68);
  for (let i = 0; i < 5; i++) drum(-28.1 + 0.95 * i, 1.96, 39.4 + sin(i), 0.43, 1.11, 0.39, 9);
  // Open timber frame, repeated sawtooth roofs and hanging scale pans
  box(28, 0.97, 31, 16.3, 0.36, 8.87);
  box(43.46, 0.97, 32, 7.8, 0.36, 10);
  for (let i = 0; i < 3; i++) {
    const x = 22.8 + 5.22 * i;
    for (const s of [-1, 1]) {
      const edge = x + s * 2.51;
      for (const z of [27.12, 30.88, 34.66]) {
        box(edge, 2.86, z, 0.19, 3.43, 0.19);
        beam([edge, 3.53, z], [edge - s * 1.42, 4.61, z], 0.13);
      }
      beam([edge, 4.63, 30.94], [x, 6.69, 30.94], 0.18, 8.31);
      for (let k = 0; k < 7; k++) line([edge, 4.76, 27 + k * 1.31], [x, 6.82, 27 + k * 1.31]);
    }
    for (let j = 0; j < 2; j++) {
      const z = 28.21 + j * 4.61;
      box(x, 1.62, z, 4.03, 1.01, 1.57);
      for (let a = -2; a <= 2; a++) {
        box(x + a * 0.77, 2.22, z, 0.74, 0.23, 1.42);
        for (let k = -1; k <= 1; k++) drum(x + a * 0.77, 2.4, z + k * 0.44, 0.14, 0.27, 0.12, 6);
      }
      line([x, 3.27, z], [x, 6.46, z]);
      drum(x, 3.26, z, 0.31, 0.15, 0.47, 10);
    }
  }
  for (let j = 0; j < 8; j++) for (const z of [27, 35.31]) drum(20.44 + j * 2.14, 0.63, z, 0.17, 1.37);
  for (const x of [41.34, 45.1]) {
    drum(x, 1.52, 31, 1.19, 0.91);
    box(x, 4.33, 31, 0.61, 5.12, 0.6);
    beam([x, 4.19, 31], [x, 7.83, 36.82], 0.29);
    line([x, 6.91, 31], [x, 7.97, 36.85]);
    line([x, 7.89, 36.85], [x, 3.68, 36.85]);
    box(x, 3.19, 36.85, 1.12, 1, 1.17);
  }
  // Working mill wheel just upstream from the town square.
  w.flush();
  const wheel = new T.Group();
  wheel.position.set(13.86, 3.02, -8);
  for (const s of [-1, 1]) {
    const point = (i: number, r: number): V => [s * 0.64, r * cos((i * tau) / 20), r * sin((i * tau) / 20)];
    for (let i = 0; i < 20; i++) {
      beam(point(i, 2.96), point(i + 1, 2.96), 0.15);
      if (i % 2 === 0) beam(point(i, 0.16), point(i, 2.96), 0.13);
    }
  }
  for (let i = 0; i < 20; i++) {
    const a = (i * tau) / 20;
    box(0, 3.07 * cos(a), 3.07 * sin(a), 1.77, 0.57, 0.16, a);
  }
  box(0.91, 0, 0, 3.64, 0.45, 0.45);
  w.flush(wheel);
  w.scene.add(wheel);
  w.ticks.push((t) => {
    wheel.rotation.x = -t * 0.41;
  });
}
