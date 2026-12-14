import { World, lights, PI, sin, cos, tau, random } from "./world";

export function villa(w: World, glow: ReturnType<typeof lights>) {
  const box = w.box.bind(w),
    beam = w.beam.bind(w),
    ball = w.ball.bind(w),
    drum = w.drum.bind(w);
  const trim = "#502836",
    cedar = "#a75537",
    oak = "#df9855",
    pine = "#277168",
    teal = "#244953",
    brass = "#edb456",
    linen = "#ffdfb8",
    snow = "#cbdfff",
    wine = "#be3847",
    lit = "!#ffdf92",
    glass = "!#3372a4";
  const rng = random(445);
  function cabinet(x: number, y: number, z: number, width: number) {
    box(cedar, x, y + 0.61, z, width, 1.16, 1);
    box(linen, x, y + 1.23, z, width + 0.06, 0.12, 1.14);
    for (const s of [-1, 1]) {
      box(pine, x + s * width * 0.25, y + 0.63, z + 0.52, width * 0.47, 1, 0.08);
      ball(brass, x + s * 0.13, y + 0.72, z + 0.62, 0.066);
    }
  }
  function vessel(x: number, y: number, z: number, c: string) {
    drum(c, x, y + 0.19, z, 0.17, 0.38, 0.21);
    drum(brass, x, y + 0.41, z, 0.22, 0.07);
    ball(trim, x, y + 0.5, z, 0.057);
  }
  function pendant(x: number, y: number, z: number) {
    box(brass, x, y + 0.48, z, 0.04, 1, 0.04);
    drum(cedar, x, y, z, 0.62, 0.47, 0.16);
    drum(lit, x, y - 0.25, z, 0.58, 0.06);
    ball(lit, x, y - 0.31, z, 0.2);
    glow("#ff9a25", x, y - 0.4, z, 3.8, 0.74);
  }
  function chair(x: number, y: number, z: number, angle: number) {
    w.at(x, y, z, angle, () => {
      for (const a of [-1, 1]) for (const b of [-1, 1]) box(trim, a * 0.37, 0.44, b * 0.37, 0.09, 0.86, 0.09);
      box(cedar, 0, 0.81, 0, 1, 0.12, 1);
      ball(wine, 0, 0.93, 0, 0.53, 0.11, 0.52);
      for (let i = -2; i <= 2; i++) box(oak, i * 0.2, 1.33, -0.45, 0.084, 0.95, 0.09);
      box(cedar, 0, 1.86, -0.45, 1, 0.17, 0.14);
    });
  }
  // Alpine guest wings with log infill, balconies, dormer gables and shuttered windows.
  for (const s of [-1, 1]) {
    const x = s * 11.1;
    for (let i = 0; i < 33; i++) {
      const dx = i * 0.25 - 4,
        h = 11.91 - Math.abs(dx) * 0.76;
      box(i % 3 ? cedar : "#bc7149", x + dx, h / 2, -3.98, 0.244, h, 0.24);
    }
    box(cedar, s * 15.16, 4.38, 0, 0.28, 8.85, 8.1);
    for (const a of [-1, 1]) {
      beam(trim, [x, 12.17, 0], [x + a * 4.57, 8.62, 0], 0.37, 9.48);
      beam(snow, [x, 12.49, 0], [x + a * 4.6, 8.93, 0], 0.28, 9.59);
      beam(oak, [x, 12.1, 4.8], [x + a * 4.59, 8.55, 4.8], 0.13);
      box(trim, x + 3.96 * a, 4.44, 4, 0.3, 8.96, 0.32);
      for (let i = 0; i < 9; i++)
        drum(
          "!#b8d6ed",
          x + a * (0.35 + i * 0.48),
          11.62 - 0.37 * i,
          4.71,
          0.014,
          0.28 + rng() * 0.47,
          0.076,
          6,
        );
    }
    for (const y of [0, 4.2, 8.4]) {
      box(trim, x, y - 0.125, 0, 8.3, 0.26, 8.35);
      for (let j = 0; j < 20; j++)
        box(j % 3 ? oak : "#b76b43", x, y + 0.034, -3.8 + j * 0.4, 8.15, 0.068, 0.39);
      box(oak, x, y - 0.13, 4.22, 8.36, 0.136, 0.16);
      if (y === 8.4) break;
      const wx = x + s * 1.36;
      box(teal, wx, y + 2.44, -3.78, 3.63, 2.57, 0.16);
      for (let j = -1; j <= 1; j++) {
        box(glass, wx + j * 1.1, y + 2.43, -3.66, 1.01, 2.19, 0.1);
        for (let k = 0; k < 7; k++)
          ball(lit, wx + j * 1.1 + rng() * 0.9 - 0.45, y + 1.5 + rng() * 1.84, -3.59, 0.026);
      }
      box(oak, wx, y + 2.43, -3.54, 3.56, 0.087, 0.17);
      for (const a of [-1, 1]) {
        box(oak, wx, y + 2.44 + a * 1.21, -3.58, 3.92, 0.14, 0.45);
        for (let j = 0; j < 4; j++)
          drum(s === 1 ? wine : pine, wx + a * (1.55 + 0.13 * j), y + 2.45, -3.36, 0.185, 2.38, 0.139);
        box(brass, wx + a * 1.78, y + 2.16, -3.16, 0.65, 0.118, 0.15);
      }
      pendant(x, y + 3.25, 0.26);
    }
    // Window seat and trunks in the attic
    drum(glass, x, 10.15, -3.72, 0.91, 0.16, 0.91, 28, PI / 2);
    w.ring(brass, x, 10.15, -3.61, 0.94, 0.09);
    for (let i = 0; i < 4; i++) box(oak, x, 10.15, -3.57, 1.77, 0.055, 0.09, 0, 0, (i * PI) / 4);
    box(cedar, x, 8.78, -2.55, 3, 0.64, 1.42);
    ball(s === 1 ? pine : wine, x, 9.14, -2.55, 1.56, 0.23, 0.71);
    for (const a of [-1, 1]) {
      box(trim, x + a * 1.55, 8.87, 1.88, 1.36, 0.82, 0.91);
      box(cedar, x + a * 1.55, 9.32, 1.88, 1.4, 0.19, 0.97);
      box(brass, x + a * 1.55, 9.17, 2.36, 0.21, 0.24, 0.09);
    }
    for (const y of [4.2, 8.4]) {
      box(cedar, x, y, 4.71, 8.57, 0.19, 1.34);
      box(trim, x, y + 1.03, 5.31, 8.61, 0.13, 0.15);
      box(snow, x, y + 1.13, 5.31, 8.63, 0.09, 0.18);
      for (let j = -10; j <= 10; j++)
        box(oak, x + j * 0.405, y + 0.56, 5.31, j % 5 ? 0.078 : 0.16, 0.94, 0.12);
      for (const a of [-1, 1]) {
        box(trim, x + a * 3.87, y + 0.53, 4.67, 0.1, 0.95, 0.12);
        box(trim, x + a * 3.87, y + 1.02, 4.67, 0.1, 0.12, 1.38);
      }
    }
  }
  // Gallery and enclosed stair rising to the top floor
  box(trim, 0, 8.31, -1.69, 14, 0.27, 4.59);
  box(oak, 0, 8.47, -1.69, 14, 0.07, 4.6);
  box(oak, 1.62, 9.38, 0.54, 10.48, 0.12, 0.13);
  for (let i = -9; i <= 18; i++) box(brass, i * 0.37, 8.96, 0.54, 0.061, 0.94, 0.061);
  for (let i = 0; i < 14; i++) {
    const y = 4.5 + i * 0.297,
      z = -0.19 + i * 0.264;
    box(oak, -5.88, y, z, 1.56, 0.14, 0.29);
    box(trim, -5.16, y + 0.48, z, 0.09, 0.97, 0.1);
  }
  beam(brass, [-5.16, 5.45, -0.21], [-5.16, 9.32, 3.28], 0.11);
  box(oak, -4.34, 8.41, 2.26, 1.33, 0.19, 3.38);
  box(oak, -5.87, 8.41, 3.82, 1.74, 0.19, 0.81);
  for (let i = -2; i <= 2; i++) {
    box(i % 2 ? pine : wine, i * 0.94, 6.44, -3.7, 0.79, 2.95, 0.09);
    box(brass, i * 0.94, 6.41, -3.61, 0.45, 0.45, 0.09, 0, 0, PI / 4);
  }
  // Kitchen, range, tiled splashback, open pantry and a butcher's block
  for (let i = 0; i < 4; i++) cabinet(-13.75 + i * 1.75, 0, -2.68, 1.73);
  for (let j = 0; j < 4; j++)
    for (let i = 0; i < 9; i++)
      box((i + j) % 2 ? teal : linen, -10.72 + i * 0.36, 1.52 + j * 0.36, -3.79, 0.34, 0.34, 0.07);
  box(teal, -9.45, 3.23, -3.16, 2.7, 0.25, 1.24);
  box(trim, -9.45, 3.76, -3.38, 1.02, 0.84, 0.93);
  for (const x of [-10, -8.91]) {
    drum(trim, x, 1.34, -2.66, 0.46, 0.06);
    drum(teal, x, 1.6, -2.66, 0.34, 0.46, 0.42);
    drum(brass, x, 1.85, -2.66, 0.45, 0.06);
    ball(trim, x, 1.95, -2.66, 0.09);
  }
  for (let i = 0; i < 8; i++) vessel(-14 + i * 0.46, 1.3, -2.77, [wine, pine, linen][i % 3]);
  for (let i = 0; i < 4; i++) {
    box(oak, -14.53, 0.85 + i * 0.82, 1.09, 0.81, 0.09, 4.7);
    for (let j = 0; j < 8; j++)
      vessel(-14.37, 0.9 + i * 0.82, -0.73 + j * 0.51, [wine, teal, brass, linen][(j + i) % 4]);
  }
  for (let i = 0; i < 2; i++) cabinet(-12 + i * 1.74, 0, 1.37, 1.72);
  drum(pine, -11.96, 1.49, 1.38, 0.37, 0.38, 0.59);
  for (let i = 0; i < 8; i++)
    ball(i % 2 ? wine : brass, -11.96 + 0.34 * sin(i), 1.71 + rng() * 0.19, 1.38 + 0.34 * cos(i), 0.18);
  for (let i = 0; i < 3; i++) ball(oak, -10.73 + i * 0.34, 1.46, 1.33, 0.16, 0.18, 0.38);
  // Dining hall with six upholstered chairs and laid places
  box(wine, 11.21, 0.09, 0.76, 6.34, 0.04, 5.74);
  box(cedar, 11.21, 1.32, 0.79, 4.82, 0.18, 1.97);
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) box(trim, 11.21 + a * 2.04, 0.69, 0.79 + b * 0.78, 0.18, 1.3, 0.18);
    for (let i = -1; i <= 1; i++) {
      const x = 11.21 + i * 1.52,
        z = 0.79 + a * 0.53;
      chair(x, 0.07, 0.79 + a * 1.72, a === 1 ? PI : 0);
      drum(linen, x, 1.46, z, 0.35, 0.074);
      drum(brass, x, 1.51, z, 0.21, 0.04);
      drum(teal, x + 0.48, 1.61, z, 0.12, 0.38);
    }
    cabinet(11 + a * 2.14, 0, -2.73, 2.56);
    vessel(11 + a * 2.14, 1.31, -2.72, wine);
  }
  // Pendulum clock on the dining room wall, framed landscapes and hanging plants
  box(trim, 10.41, 2.24, -3.47, 1.39, 2.46, 0.43);
  drum(linen, 10.41, 3.35, -3.16, 0.74, 0.18, 0.74, 32, PI / 2);
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6;
    box(trim, 10.41 + 0.59 * sin(a), 3.35 + 0.59 * cos(a), -3.06, 0.048, 0.108, 0.046, 0, 0, -a);
  }
  for (const a of [1.05, -0.81])
    beam(trim, [10.41, 3.35, -3], [10.41 + 0.5 * sin(a), 3.35 + 0.5 * cos(a), -3], 0.055);
  beam(brass, [10.41, 2.63, -3.16], [10.41, 1.52, -3.16], 0.056);
  drum(brass, 10.41, 1.52, -3.16, 0.25, 0.071, 0.25, 24, PI / 2);
  for (const s of [-1, 1]) {
    for (const y of [0, 4.2]) {
      const x = 14.93 * s;
      box(trim, x, y + 2.74, 0.91, 0.13, 1.83, 2.64);
      box(glass, x - s * 0.09, y + 2.74, 0.91, 0.089, 1.56, 2.38);
      ball(lit, x - s * 0.14, y + 3.12, 0.31, 0.041, 0.24, 0.24);
      for (let i = 0; i < 4; i++)
        drum(pine, x - s * 0.16, y + 2.39, 0.24 + i * 0.46, 0.22, 0.61 + i * 0.16, 0, 5);
      for (const a of [-1, 1]) {
        const px = s * 11.1 + a * 3.49;
        box(brass, px, y + 3.67, 3.64, 0.026, 0.95, 0.026);
        drum(wine, px, y + 3.16, 3.64, 0.23, 0.5, 0.41);
        for (let j = 0; j < 11; j++) {
          const angle = (j * tau) / 11;
          beam(
            pine,
            [px, y + 3.41, 3.64],
            [px + 0.56 * sin(angle), y + 2.64 + rng() * 0.89, 3.64 + 0.49 * cos(angle)],
            0.119,
            0.151,
          );
        }
      }
    }
    for (let j = 0; j < 15; j++) {
      const px = 11.1 * s - 3.78 + j * 0.54;
      const y = 8.32 - 0.49 * cos((j - 7) * 0.49);
      beam(trim, [px, y, 5.42], [px + 0.54, 8.32 - 0.49 * cos((j - 6) * 0.49), 5.42], 0.027);
      ball(lit, px, y - 0.062, 5.42, 0.081);
      if (j % 2 === 0) glow("#ffac34", px, y - 0.06, 5.46, 0.89);
    }
  }
  // Master bedroom with quilt and bedside lamps
  box(trim, -12.02, 4.77, -0.1, 4.12, 0.86, 5.06);
  box(cedar, -12.02, 5.32, -2.62, 4.31, 2.07, 0.19);
  box(linen, -12.02, 5.34, -0.1, 4.08, 0.41, 5.03);
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 7; i++)
      box(
        [pine, wine, linen, teal][(i + 3 * j) % 4],
        -13.82 + i * 0.6,
        5.64,
        -0.92 + j * 0.61,
        0.594,
        0.21,
        0.602,
      );
  for (const a of [-1, 1]) {
    ball(linen, -12 + a * 0.99, 5.72, -1.84, 0.91, 0.29, 0.62);
    cabinet(-12 + a * 2.62, 4.2, -2.06, 1.05);
    drum(lit, -12 + a * 2.62, 5.83, -2.06, 0.32, 0.59, 0.21);
  }
  // Cedar bath, water, towels and potted bamboo
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 6; i++)
      box((i + j) % 2 ? pine : teal, 8.74 + i * 1.04, 4.28, -2.75 + j * 1.08, 1.03, 0.052, 1.07);
  drum(cedar, 12, 4.96, 0.13, 2.06, 1.36, 2.28, 32);
  drum("!#62c5ba", 12, 5.66, 0.13, 2.07, 0.045, 2.07, 32);
  for (let i = 0; i < 32; i++) {
    const a = (i * tau) / 32;
    box(oak, 12 + 2.22 * sin(a), 5.08, 0.13 + 2.22 * cos(a), 0.42, 1.54, 0.13, 0, a);
  }
  for (const y of [4.67, 5.5]) w.ring(trim, 12, y, 0.13, 2.33, 0.061, PI / 2);
  cabinet(8.59, 4.2, 1.42, 1.58);
  for (let i = 0; i < 4; i++) box(i % 2 ? linen : pine, 8.59, 5.59 + i * 0.18, 1.42, 1.16, 0.164, 0.73);
  for (let i = 0; i < 8; i++) {
    const x = 13.29 + rng() * 1.46;
    drum(pine, x, 5.93, -2.96 + rng() * 0.65, 0.082, 2.17 + rng());
  }
}
