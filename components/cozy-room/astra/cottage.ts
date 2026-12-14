import { skyGarden } from "./skyGarden";
import { rooftop } from "./rooftop";
import { alpine } from "./alpine";
import { villa } from "./villa";
import * as T from "three";
import { World, lights, random, PI, tau, sin, cos } from "./world";

export function cottage(w: World) {
  w.eye = [3, 18.7, 55.3];
  w.focus = [0, 10.8, 0];
  const rng = random(147),
    glow = lights(w);
  const wood = "#834431",
    dark = "#432436",
    oak = "#cf7840",
    brass = "#ffbb56",
    pine = "#145052",
    cream = "#ffe7ba",
    red = "#bf3740",
    snow = "#c9deff",
    amber = "!#ffe695";
  const box = w.box.bind(w),
    ball = w.ball.bind(w),
    drum = w.drum.bind(w),
    beam = w.beam.bind(w);
  w.scene.background = new T.Color("#141735");
  w.scene.fog = new T.Fog("#25224c", 52, 110);
  w.scene.add(new T.HemisphereLight(0xffe0d8, 0x9886c3, 1.25));
  const moon = new T.DirectionalLight(0xb0d9ff, 2.1);
  moon.position.set(-17, 32, 15);
  moon.castShadow = true;
  Object.assign(moon.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32, far: 78 });
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.normalBias = 0.028;
  w.scene.add(moon);
  function lamp(x: number, y: number, z: number, power: number) {
    const light = new T.PointLight(0xff9d44, power, 10, 1.7);
    light.position.set(x, y, z);
    w.scene.add(light);
    glow("#ff942b", x, y, z, 2.6);
    return light;
  }
  function fir(x: number, y: number, z: number, h: number) {
    drum(wood, x, y + h * 0.23, z, h * 0.055, h * 0.46);
    for (let i = 0; i < 5; i++) {
      const r = h * (0.24 - i * 0.035),
        cy = y + h * (0.31 + i * 0.14);
      drum(pine, x, cy, z, r, h * 0.36, 0, 9);
      drum(snow, x, cy + h * 0.047, z, r * 0.87, h * 0.32, 0, 9);
    }
  }
  for (let i = 0; i < 85; i++) {
    const a = (rng() - 0.5) * 4.55,
      r = 33 + rng() * 21;
    fir(sin(a) * r, -3, -cos(a) * r, 4 + rng() * 10);
  }
  drum("#4c3d62", 0, -2, 0, 18, 2.9, 19.9, 18);
  drum(snow, 0, -0.53, 0, 20, 0.48, 19.7, 18);
  for (let i = 0; i < 42; i++) {
    const a = (i * tau) / 42;
    ball(snow, 19.45 * sin(a), -0.55, 19.45 * cos(a), 1, 0.45, 1);
    if (cos(a) < -0.52 && Math.abs(sin(a)) > 0.76) fir(18.15 * sin(a), -0.4, 18.15 * cos(a), 4 + rng() * 8);
  }
  alpine(w, glow);
  skyGarden(w, glow);
  const powerRoom = rooftop(w, glow);
  villa(w, glow);
  // A lantern walk, woodshed and snow-covered picket fence.
  for (let i = 0; i < 22; i++) {
    const x = sin(i * 0.45) * 0.94;
    box(i % 2 ? wood : oak, x, -0.267, 4.61 + i * 0.69, 2.36, 0.14, 0.61, 0, 0.045 * cos(i));
    for (const s of [-1, 1]) ball(snow, x + s * 1.22, -0.21, 4.61 + i * 0.69, 0.33, 0.14, 0.39);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 14; i++) {
      const x = s * (2.5 + i * 0.39),
        z = 7.95 - i * 0.077;
      box(wood, x, 0.26, z, 0.25, 1.06, 0.12);
      ball(snow, x, 0.79, z, 0.19, 0.11, 0.14);
    }
    for (const y of [0.01, 0.57]) beam(dark, [s * 2.4, y, 8], [s * 7.7, y, 6.92], 0.13);
    for (const [x, z] of [
      [2.36, 8.04],
      [7.66, 6.94],
    ]) {
      box(dark, s * x, 0.58, z, 0.27, 1.74, 0.27);
      drum(brass, s * x, 1.45, z, 0.31, 0.17, 0.22, 6);
      drum(amber, s * x, 1.8, z, 0.21, 0.56, 0.28, 6);
      drum(dark, s * x, 2.2, z, 0.41, 0.25, 0.09, 6);
      drum(snow, s * x, 2.28, z, 0.39, 0.27, 0, 6);
      glow("#ffad30", s * x, 1.82, z + 0.25, 2.1);
    }
    for (let i = 0; i < 6; i++)
      fir(s * (4.1 + i * 0.83), -0.34, 8.45 - i * 0.24, 1.02 + 0.86 * sin(i * 2.14) + i * 0.24);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 5 - i; j++) {
        const x = s * (4.45 + j * 0.4 + i * 0.2),
          y = -0.06 + 0.36 * i;
        drum(dark, x, y, 5.14, 0.21, 1.16, 0.22, 10, PI / 2);
        drum(oak, x, y, 5.73, 0.16, 0.02, 0.16, 10, PI / 2);
        drum(wood, x, y, 5.75, 0.064, 0.02, 0.064, 9, PI / 2);
      }
  }
  for (const s of [-1, 1]) {
    const delay = s > 0 ? 0.08 : 0.51;
    powerRoom(lamp(s * 11.1, 2.79, 0.26, 12), delay + 0.2);
    powerRoom(lamp(s * 11.1, 6.99, 0.26, 10), delay + 0.1);
    powerRoom(lamp(s * 11.1, 10.51, 0.96, 9), delay);
    for (let i = 0; i < 6; i++) {
      fir(s * (9 + i * 1.27), -0.3, 8.1 + rng() * 1.2, 1.65 + rng() * 2);
      fir(s * (9 + i * 1.37), -0.3, -8.3, 12 + rng() * 6);
    }
    for (let j = 0; j < 4; j++) {
      const x = s * (3.25 + j * 0.74),
        z = 10.2 + j * 1.88;
      drum(wood, x, 0.17, z, 0.16, 1.13);
      drum(amber, x, 0.93, z, 0.23, 0.49);
      drum(snow, x, 1.34, z, 0.41, 0.42, 0);
      glow("#ff9c38", x, 0.97, z + 0.22, 2.3);
    }
  }
  // Brick chimney with staggered courses
  for (let j = 0; j < 13; j++) {
    for (let k = 0; k < 2; k++)
      box((j + k) % 2 ? "#97443a" : "#b25e49", -3.55 + k * 0.52, 11.8 + j * 0.26, -1.95, 0.51, 0.25, 1.02);
  }
  box(dark, -3.3, 15.18, -1.95, 1.35, 0.24, 1.35);
  box(snow, -3.3, 15.35, -1.95, 1.31, 0.14, 1.31);
  for (let i = 0; i < 8; i++) {
    const puff = glow("#d6cbee", 0, 0, 0, 1, 0.25);
    w.ticks.push((t) => {
      const u = (t * 0.24 + i / 8) % 1;
      puff.position.set(-3.3 - 2 * u * u, 15.5 + u * 4, -1.95 + sin(t + i) * 0.17);
      puff.scale.setScalar(1 + u * 2.7);
      puff.material.opacity = 0.35 * (1 - u);
    });
  }
  box(dark, 0, -0.22, 0, 14.5, 0.42, 8.4);
  for (let i = 0; i < 21; i++) box(i % 3 ? oak : "#b0653d", 0, 0, -4 + i * 0.4, 14.3, 0.1, 0.388);
  for (let i = 0; i < 29; i++) {
    const x = i * 0.49 - 6.86,
      h = 14.85 - Math.abs(x) * 0.81;
    box(i % 3 ? wood : "#98523b", x, h / 2, -4, 0.478, h, 0.22);
  }
  for (const s of [-1, 1]) {
    for (const floor of [0, 4.2]) {
      box(wood, 7 * s, floor + 2.1, 1.6, 0.22, 4.2, 4.8);
      box(wood, 7 * s, floor + 2.1, -3.5, 0.22, 4.2, 1);
      box(wood, 7 * s, floor + 3.55, -1.9, 0.22, 1.3, 2.2);
    }
    for (let i = 0; i < 5; i++) if (i !== 1) box(dark, 6.88 * s, 4.45, i * 1.95 - 3.9, 0.32, 8.9, 0.3);
    const angle = -s * 0.68;
    for (let i = 0; i < 19; i++) {
      const x = (i + 0.5) * 0.41;
      box(i % 2 ? wood : "#663141", s * x, 15 - 0.81 * x, 0, 0.535, 0.32, 8.9, 0, 0, angle);
      box(snow, s * x, 15.27 - 0.81 * x, 0, 0.55, 0.22, 9, 0, 0, angle);
      ball(snow, s * x, 15.27 - 0.81 * x, 4.44, 0.32, 0.16, 0.22);
    }
    for (const z of [-3.7, 0.2, 4.32]) beam(dark, [0, 14.8, z], [s * 7.72, 8.55, z], 0.36, 0.38);
    beam(oak, [0, 14.78, 4.53], [s * 7.72, 8.53, 4.53], 0.13);
    beam(dark, [s * 6.87, 7, 3.9], [s * 5.12, 10.25, 3.9], 0.24);
    box(dark, s * 6.86, 4.55, 0, 0.4, 0.42, 8.6);
  }
  // Celestial stained glass and brass orrery
  drum("!#245989", 0, 11.08, -3.82, 2.38, 0.12, 2.38, 64, PI / 2);
  for (const r of [2.4, 2.24, 1.82, 0.81])
    w.ring(r === 2.4 ? dark : brass, 0, 11.08, -3.66, r, r === 2.4 ? 0.13 : 0.045);
  for (let i = 0; i < 24; i++) {
    const a = (tau * i) / 24;
    beam(
      dark,
      [0.82 * sin(a), 11.08 + 0.82 * cos(a), -3.69],
      [2.29 * sin(a), 11.08 + 2.29 * cos(a), -3.69],
      0.05,
    );
    ball(i % 2 ? amber : "!#8bfaff", 2.03 * sin(a), 11.08 + 2.03 * cos(a), -3.57, 0.069);
    if (i % 3 === 0) w.ring(brass, 1.31 * sin(a), 11.08 + 1.31 * cos(a), -3.65, 0.5, 0.032);
  }
  ball("!#fff6c7", 0, 11.08, -3.55, 0.59);
  glow("#83f3ff", 0, 11.08, -3.15, 5);
  const books = [red, pine, "#46718b", oak, "#e3bf75", "#723453", "#31887a"];
  function shelves(x: number, y: number, z: number, n: number, width: number) {
    box(dark, x, y + n * 0.39, z - 0.25, width, n * 0.78, 0.15);
    for (const s of [-1, 1]) box(wood, x + (s * width) / 2, y + n * 0.39, z, 0.12, n * 0.78, 0.62);
    for (let j = 0; j <= n; j++) {
      box(oak, x, y + j * 0.78, z, width + 0.2, 0.1, 0.68);
      if (j === n) break;
      for (let a = -width / 2 + 0.11; a < width / 2 - 0.16;) {
        const b = 0.09 + rng() * 0.16,
          h = 0.37 + rng() * 0.29;
        const px = x + a + b / 2;
        box(
          books[Math.floor(rng() * books.length)],
          px,
          y + j * 0.78 + 0.05 + h / 2,
          z + 0.06,
          b - 0.013,
          h,
          0.43,
        );
        for (const dy of [0.14, h - 0.04])
          box(brass, px, y + j * 0.78 + dy, z + 0.28, b - 0.02, 0.024, 0.015);
        a += b;
      }
    }
  }
  for (const x of [-5.31, -2.68, 2.68, 5.31]) shelves(x, 0.1, -3.38, 5, 2.46);
  for (const s of [-1, 1]) {
    box(dark, s * 4.16, 4.12, -1.78, 5.57, 0.25, 4.38);
    box(oak, s * 4.16, 4.25, -1.78, 5.6, 0.08, 4.38);
    shelves(s * 4.06, 4.34, -3.4, 2, 2.8);
    for (let i = 0; i < 10; i++) box(oak, s * (1.45 + i * 0.405), 4.76, 0.33, 0.075, 0.96, 0.075);
    box(brass, s * 3.27, 5.24, 0.33, 3.8, 0.09, 0.12);
    box(dark, s * 1.46, 2.1, 0.29, 0.24, 4.2, 0.24);
    beam(wood, [s * 1.46, 2.98, 0.29], [s * 2.5, 4, 0.29], 0.17);
  }
  box(oak, 0, 4.16, -3.05, 2.92, 0.22, 1.76);
  // Stair to the right-hand loft
  for (let i = 0; i < 14; i++) {
    box(oak, 5.95, 0.25 + i * 0.293, 3.68 - i * 0.265, 1.44, 0.14, 0.29);
    box(dark, 5.26, 0.71 + i * 0.293, 3.68 - i * 0.265, 0.075, 0.96, 0.075);
  }
  for (const x of [5.3, 6.6]) beam(wood, [x, 0.1, 3.84], [x, 4.04, 0.19], 0.2);
  beam(brass, [5.26, 1.2, 3.68], [5.26, 5.01, 0.24], 0.1);
  // Telescope, tripod and hanging planets
  for (let i = 0; i < 3; i++)
    beam(
      oak,
      [2.36, 5.55, -1.2],
      [2.36 + 0.65 * sin((i * tau) / 3), 4.3, -1.2 + 0.65 * cos((i * tau) / 3)],
      0.09,
    );
  w.at(
    2.36,
    5.65,
    -1.2,
    0.95,
    () => {
      drum(brass, 0, 0, 0, 0.21, 1.7, 0.29, 16);
      for (const y of [-0.8, -0.36, 0.73]) drum(dark, 0, y, 0, 0.31, 0.1, 0.31, 16);
      drum("!#65eafa", 0, 0.86, 0, 0.22, 0.04);
    },
    1.05,
  );
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 1.18,
      y = 12.65 - Math.abs(x) * 0.72 - rng() * 0.95,
      r = 0.15 + rng() * 0.23;
    box(brass, x, (y + 14.75 - 0.81 * Math.abs(x)) / 2, 1.8, 0.015, 14.75 - 0.81 * Math.abs(x) - y, 0.015);
    ball(i % 2 ? amber : "#58b5ae", x, y, 1.8, r);
    if (i % 3 === 1) w.ring(brass, x, y, 1.8, r * 1.75, 0.034, 1.2, 0.45);
  }
  for (let i = 0; i < 60; i++) {
    const x = i * 0.23 - 6.8,
      y = 5.51 + 0.55 * cos(x * 1.84);
    beam(dark, [x, y, 3.74], [x + 0.23, 5.51 + 0.55 * cos((x + 0.23) * 1.84), 3.74], 0.024);
    if (i % 2 === 0) {
      ball(amber, x, y - 0.08, 3.74, 0.084);
      glow("#ffad37", x, y - 0.08, 3.74, 0.71);
    }
  }
  // Masonry hearth
  box(dark, 0, 1.48, -3.33, 2.55, 2.96, 1);
  for (let i = 0; i < 9; i++) {
    for (const s of [-1, 1])
      box(i % 2 ? "#95473c" : "#c56546", s * 1.07, 0.22 + i * 0.3, -2.77, 0.54, 0.28, 0.43);
    if (i > 4) box(wood, 0, 0.22 + i * 0.3, -2.77, 1.57, 0.28, 0.43);
  }
  box(oak, 0, 2.9, -3, 2.94, 0.21, 1.34);
  box(dark, 0, 0.18, -2.51, 2.9, 0.24, 1.3);
  for (let i = 0; i < 9; i++) {
    const flame = new T.Mesh(
      new T.OctahedronGeometry(),
      new T.MeshBasicMaterial({ color: i % 2 ? 0xff6b13 : 0xffeb68 }),
    );
    flame.position.set((i - 4) * 0.157, 0.61, -2.57 + rng() * 0.28);
    flame.scale.set(0.23, 0.5, 0.18);
    w.scene.add(flame);
    w.ticks.push((t) => {
      flame.scale.y = 0.4 + 0.22 * sin(9 * t + i) + 0.2 * cos(5 * t + 3 * i);
    });
  }
  const fire = lamp(0, 1, -1.96, 13);
  w.ticks.push((t) => {
    fire.intensity = 13 + 1.4 * sin(t * 13) + sin(t * 7);
  });
  // Deep buttoned sofa, braided rug, sleeping ginger cat
  for (let i = 0; i < 10; i++)
    drum([red, cream, pine, oak][i % 4], 0, 0.067 + i * 0.006, 1.72, 2.2 - i * 0.16, 0.012, undefined, 48);
  w.at(-3.52, 0, 0.45, 1.06, () => {
    box(pine, 0, 0.45, 0, 3.8, 0.57, 1.68);
    box("#226469", 0, 1, -0.66, 3.8, 1.35, 0.44, -0.13);
    for (let i = -1; i <= 1; i++) {
      ball("#399087", i * 1.1, 0.79, 0.17, 0.72, 0.24, 0.77);
      ball(i === 0 ? red : cream, i * 1.14, 1.26, -0.22, 0.51, 0.47, 0.24);
      ball(oak, i * 1.14, 1.26, 0.02, 0.07);
    }
    for (const x of [-1.84, 1.84]) ball(pine, x, 0.88, 0, 0.25, 0.5, 0.95);
  });
  ball(oak, -0.33, 0.37, 2.32, 0.81, 0.32, 0.55);
  ball("#ffb654", 0.19, 0.53, 2.61, 0.4, 0.34, 0.35);
  for (const x of [-0.04, 0.42]) {
    drum(oak, x, 0.84, 2.6, 0.16, 0.34, 0, 4);
    box(dark, x * 0.58 + 0.07, 0.56, 2.94, 0.1, 0.022, 0.025);
  }
  ball(cream, 0.2, 0.44, 2.95, 0.15, 0.086, 0.064);
  ball("#ec8635", -0.55, 0.34, 2.81, 0.56, 0.13, 0.17);
  function table(x: number, z: number, width: number) {
    box(oak, x, 1.03, z, width, 0.15, 1.2);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) box(wood, x + a * (width / 2 - 0.16), 0.52, z + b * 0.46, 0.14, 1, 0.14);
    for (let i = 0; i < 4; i++) box(books[i], x - 0.44, 1.17 + i * 0.105, z, 0.67, 0.095, 0.48, 0, i * 0.18);
    drum(cream, x + 0.18, 1.27, z + 0.23, 0.15, 0.32);
    drum(dark, x + 0.18, 1.433, z + 0.23, 0.12, 0.01);
    w.ring(cream, x + 0.34, 1.29, z + 0.23, 0.084, 0.034);
    drum(brass, x + 0.76, 1.5, z - 0.24, 0.055, 0.81);
    drum(amber, x + 0.76, 1.93, z - 0.24, 0.39, 0.48, 0.23);
    lamp(x + 0.76, 1.81, z - 0.24, 6);
  }
  table(3.33, -1.6, 2.68);
  drum(pine, 3.52, 0.69, -0.49, 0.48, 0.21);
  for (let i = 0; i < 4; i++) {
    const a = (i * PI) / 2;
    beam(
      wood,
      [3.52 + 0.31 * sin(a), 0.6, -0.49 + 0.31 * cos(a)],
      [3.52 + 0.41 * sin(a), 0.05, -0.49 + 0.41 * cos(a)],
      0.097,
    );
  }
  table(-4.96, 2.27, 2.13);
  powerRoom(lamp(-3.4, 5.65, -1.4, 10), 0.4);
  powerRoom(lamp(2.91, 5.69, -1.9, 9), 0.3);
  lamp(1.9, 3, 2.55, 11);
  for (const [x, z] of [
    [-5.85, -1.9],
    [-6, 3.45],
    [4.33, 2.66],
    [-2, 3.47],
  ]) {
    drum(red, x, 0.43, z, 0.33, 0.75, 0.49);
    for (let i = 0; i < 17; i++) {
      const a = (tau * i) / 17;
      beam(pine, [x, 0.71, z], [x + 0.55 * sin(a), 1 + rng() * 0.89, z + 0.55 * cos(a)], 0.16, 0.085);
    }
  }
  const flakes = new Float32Array(4500);
  for (let i = 0; i < flakes.length; i += 3) {
    flakes[i] = rng() * 74 - 37;
    flakes[i + 1] = rng() * 30 - 4;
    flakes[i + 2] = (rng() > 0.5 ? 1 : -1) * (5 + rng() * 14);
  }
  const attr = new T.BufferAttribute(flakes, 3);
  w.scene.add(
    new T.Points(
      new T.BufferGeometry().setAttribute("position", attr),
      new T.PointsMaterial({ size: 0.053, color: 0xfffaff }),
    ),
  );
  w.ticks.push((t, dt) => {
    for (let i = 1; i < flakes.length; i += 3) {
      flakes[i] -= dt * (0.62 + (i % 7) * 0.13);
      if (flakes[i] < -4) flakes[i] += 30;
    }
    attr.needsUpdate = true;
  });
}
