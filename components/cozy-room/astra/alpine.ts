import * as T from "three";
import { World, PI, tau, sin, cos, lights, random } from "./world";

export function alpine(w: World, glow: ReturnType<typeof lights>) {
  const box = w.box.bind(w),
    ball = w.ball.bind(w),
    beam = w.beam.bind(w),
    drum = w.drum.bind(w);
  const timber = "#633143",
    oak = "#c87947",
    red = "#d2233c",
    pine = "#1d7a6e",
    snow = "#deeaff",
    brass = "#e2a346",
    lit = "!#ffe69e",
    iron = "#28304b",
    pane = "!#265980";
  const rng = random(568);
  // Snow-capped ridges behind the valley and the cable pylons
  for (let i = -8; i <= 8; i++) {
    const x = i * 6.79,
      z = -36 - 8 * cos(i * 2.73);
    const height = 19 + rng() * 13,
      r = 11 + rng() * 5;
    drum("#514775", x, height / 2 - 6, z, r, height, 0, 7);
    drum(snow, x, height * 0.825 - 5.82, z, r * 0.36, height * 0.35, 0, 7);
  }
  for (const s of [-1, 1]) {
    drum("#4e3a5b", 32 * s, -5.1, -11, 9, 12, 5, 8);
    drum(snow, 32 * s, 1.02, -11, 5.12, 0.42, 5, 8);
    for (let i = 0; i < 4; i++) {
      const x = s * (27.3 + i * 2.08);
      box(timber, x, 0.08, -9, 0.26, 1.98, 0.26);
      ball(lit, x, 1.21, -9, 0.19);
    }
  }
  // Stone abutments and snowy terraces framing the original lodge.
  for (const s of [-1, 1]) {
    const x = s * 21.6;
    drum("#554361", x, -3.41, -1, 7.83, 5.6, 9, 12);
    drum(snow, x, -0.5, -1, 9, 0.52, 8.8, 12);
    for (let j = 0; j < 17; j++) box(oak, s * (15.24 + j * 0.57), -0.13, 5, 0.55, 0.22, 1.94);
    for (let j = 0; j < 5; j++) {
      box(timber, s * (15.58 + j * 2.16), 0.42, 6, 0.14, 1.19, 0.14);
      box(lit, s * (15.58 + j * 2.16), 1.14, 6, 0.25, 0.27, 0.25);
    }
    box(oak, x - s * 1.7, 0.9, 6, 8.9, 0.11, 0.11);
    // Cutaway timber annexes with rear clerestories.
    box(timber, x, -0.11, 0, 9.91, 0.37, 7.85);
    for (let i = -10; i <= 10; i++) box(i % 2 ? oak : "#a15b37", x + i * 0.46, 0.09, 0, 0.45, 0.12, 7.67);
    for (let j = 0; j < 3; j++) {
      box(timber, x, 2.76, -3.78 + j * 3.78, 9.91, 0.17, 0.16);
      for (const a of [-1, 1]) {
        const edge = x + a * 4.75;
        box(timber, edge, 2.24, -3.78 + j * 3.78, 0.23, 4.56, 0.26);
        beam(timber, [edge, 4.48, -3.78 + j * 3.78], [x, 7.93, -3.78 + j * 3.78], 0.31);
      }
    }
    for (let i = -5; i <= 5; i++) {
      const px = x + i * 0.85,
        h = 7.61 - Math.abs(i) * 0.618;
      box(s > 0 ? timber : pane, px, h / 2, -3.82, 0.82, h, 0.14);
      box(brass, px - 0.41, h / 2, -3.68, 0.07, h, 0.1);
    }
    for (const a of [-1, 1]) {
      beam(timber, [x, 7.93, 4.16], [x + a * 5.24, 4.12, 4.16], 0.31);
      if (s > 0) {
        beam(timber, [x, 7.93, 0], [x + a * 5.24, 4.12, 0], 0.32, 8.37);
        beam(snow, [x, 8.19, 0], [x + a * 5.24, 4.38, 0], 0.23, 8.4);
      } else {
        for (let j = -4; j <= 4; j++) beam(pine, [x, 7.93, j], [x + a * 5.24, 4.12, j], 0.1);
        for (let j = 0; j < 6; j++) box(brass, x + a * j, 7.93 - j * 0.724, 0, 0.13, 0.13, 8.46);
      }
    }
    for (let j = -5; j <= 5; j++) {
      const y = 4.36 - 0.89 * cos(j * 0.52);
      ball(lit, x + j * 0.86, y, 4.29, 0.097);
      if (j > -5)
        beam(
          iron,
          [x + (j - 1) * 0.86, 4.36 - 0.89 * cos((j - 1) * 0.52), 4.29],
          [x + j * 0.86, y, 4.29],
          0.034,
        );
    }
    const lamp = new T.PointLight(0xffaa55, 14, 8, 1.7);
    lamp.position.set(x, 3.36, 0.68);
    w.scene.add(lamp);
    glow("#ffb84f", x, 3.66, 0.68, 3);
    drum(lit, x, 3.78, 0.68, 0.58, 0.44, 0.29);
    box(brass, x, 5.76, 0.68, 0.04, 3.65, 0.04);
  }
  // Winter garden: glazing, propagation tables, citrus and trailing vines.
  const glass = new T.MeshStandardMaterial({
    transparent: true,
    opacity: 0.23,
    depthWrite: false,
    color: 0x67eaff,
    roughness: 0.28,
    side: T.DoubleSide,
  });
  const sheets = new T.PlaneGeometry(6.38, 8.1);
  for (const s of [-1, 1]) {
    const sheet = new T.Mesh(sheets, glass);
    sheet.rotation.order = "ZXY";
    sheet.rotation.x = -PI / 2;
    sheet.rotation.z = -s * 0.63;
    sheet.position.set(-21.6 + 2.59 * s, 6.13, 0);
    w.scene.add(sheet);
    for (const z of [-2.22, 1.72]) {
      box(pine, -21.6 + s * 2.47, 0.79, z, 3.31, 0.19, 1.62);
      for (const a of [-1, 1]) box(timber, -21.6 + s * 2.47 + a * 1.22, 0.46, z, 0.22, 0.72, 1.51);
      for (let i = 0; i < 4; i++) {
        const x = -21.6 + s * (1.27 + 0.8 * i);
        drum(i % 2 ? red : oak, x, 1.13, z, 0.26, 0.54, 0.36);
        for (let j = 0; j < 8; j++) {
          const a = (j * tau) / 8;
          const top = 1.57 + rng() * 0.76;
          beam(pine, [x, 1.36, z], [x + 0.32 * cos(a), top, z + 0.37 * sin(a)], 0.08);
          ball(
            j % 3 ? "#76ab43" : i % 2 ? "!#ffb538" : "#f54486",
            x + 0.32 * cos(a),
            top,
            z + 0.37 * sin(a),
            0.138,
          );
        }
      }
    }
    for (let i = 0; i < 4; i++) {
      const x = -21.6 + 3.66 * s;
      box(brass, x, 4.3, i * 1.51 - 2.31, 0.027, 1.93, 0.027);
      drum(oak, x, 3.37, i * 1.51 - 2.31, 0.36, 0.41, 0.5);
      for (let j = 0; j < 9; j++)
        ball(pine, x + 0.47 * sin(j), 3.46 - rng() * 0.85, i * 1.51 - 2.31 + 0.47 * cos(j), 0.16, 0.35, 0.16);
    }
  }
  // Ski workshop with boot racks, bench vise, slalom skis, and a sled.
  for (let i = 0; i < 9; i++) {
    const x = 18.04 + i * 0.61,
      color = [red, lit, pine, "#3e83af"][i % 4];
    const h = 3.8 + rng() * 1.67;
    box(color, x, h / 2, -3.23, 0.46, h, 0.13);
    ball(color, x, h, -3.23, 0.23, 0.41, 0.12);
    for (let k = 0; k < 3; k++) box(snow, x, h - 0.36 - k * 0.21, -3.14, 0.46, 0.087, 0.04);
    for (const y of [1.43, 2.35]) box(iron, x, y, -3.09, 0.31, 0.33, 0.24);
  }
  for (let j = 0; j < 4; j++) {
    box(oak, 24.69, 0.33 + j * 0.94, -2.74, 2.74, 0.12, 1.41);
    for (let i = 0; i < 5; i++) {
      const x = 23.6 + i * 0.54;
      box(iron, x, 0.71 + j * 0.94, -2.85, 0.39, 0.68, 0.53);
      box(j % 2 ? red : brass, x, 0.57 + j * 0.94, -2.56, 0.41, 0.3, 0.9);
    }
  }
  box(oak, 23.58, 1.29, 1, 4.32, 0.22, 1.68);
  for (const s of [-1, 1]) {
    box(timber, 23.58 + s * 1.84, 0.73, 1, 0.21, 1.16, 1.49);
    box(red, 22.13 + s * 0.27, 1.73, 1.55, 0.29, 0.61, 0.52);
    box(iron, 19.63 + s * 0.68, 0.29, 1.59, 0.16, 0.21, 3.73);
    beam(iron, [19.63 + s * 0.68, 0.29, 3.42], [19.63 + s * 0.68, 0.69, 3.83], 0.17);
    for (const z of [0.62, 2.56]) box(red, 19.63 + s * 0.68, 0.53, z, 0.16, 0.59, 0.16);
  }
  for (let i = -2; i <= 2; i++) box(oak, 19.63 + i * 0.34, 0.87, 1.54, 0.3, 0.13, 3.41);
  for (let i = 0; i < 5; i++) drum(i % 2 ? red : pine, 23.33 + i * 0.49, 1.66, 1, 0.19, 0.53);

  // Two cabins on separate runs of a sagging cable. Hangers follow the local grade.
  const level = (x: number) => 29.95 + 0.0013 * x * x;
  for (const s of [-1, 1]) {
    const z = -11 + s * 1.94;
    for (let x = -32; x < 32; x++) beam("#7983aa", [x, level(x), z], [x + 1, level(x + 1), z], 0.1);
    const x = s * 32;
    for (const side of [-1, 1]) {
      beam(iron, [x + side * 3, -4, -11], [x + side * 0.74, level(x), -11], 0.51);
      for (let j = 0; j < 8; j++)
        beam(
          iron,
          [x + side * (2.72 - j * 0.25), (j * level(x)) / 8, -11],
          [x - side * (2.47 - j * 0.25), ((j + 1) * level(x)) / 8, -11],
          0.17,
        );
    }
    box(iron, x, level(x), -11, 2.48, 0.46, 6);
    box(snow, x, level(x) + 0.31, -11, 2.65, 0.22, 6.16);
    ball("!#ff5656", x, level(x) + 0.61, -11, 0.23);
    w.flush();
    const car = new T.Group();
    box(iron, 0, -1, 0, 0.19, 2, 0.18);
    box(iron, 0, -2, 0, 3.12, 0.21, 2.43);
    box(s > 0 ? red : pine, 0, -4.22, 0, 3.04, 1.46, 2.39);
    box(lit, 0, -2.93, 0, 2.93, 1.64, 2.28);
    for (const a of [-1, 0, 1]) box(iron, a * 1.42, -2.91, 0, 0.11, 1.78, 2.36);
    box(brass, 0, -3.89, 0, 3.09, 0.12, 2.44);
    w.flush(car);
    w.scene.add(car);
    car.traverse((mesh) => {
      mesh.castShadow = false;
    });
    w.ticks.push((t) => {
      const px = s * 29.5 * sin(t * 0.147 + 0.013);
      car.position.set(px, level(px), z);
      car.rotation.z = 0.035 * cos(t * 0.49 + s);
    });
  }
}
