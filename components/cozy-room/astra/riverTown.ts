import { harbour } from "./harbour";
import * as T from "three";
import { World, random, PI, tau, sin, cos, type V } from "./world";

type House = (x: number, y: number, z: number, b: number, d: number, floors: number, angle: number) => void;
type Tree = (x: number, y: number, z: number, h: number) => void;
type Tower = (x: number, z: number, r: number, h: number) => void;

export function riverTown(w: World, house: House, tree: Tree, tower: Tower) {
  const rng = random(72),
    paper = "#fff9eb";
  const box = w.box.bind(w, paper),
    beam = w.beam.bind(w, paper),
    drum = w.drum.bind(w, paper),
    line = w.line.bind(w);
  const river = (z: number) => 16 + 3.4 * sin(z * 0.18) + z * 0.13;
  // Extrude both banks from the same sampled channel to keep the coastline continuous.
  for (const s of [-1, 1]) {
    const land = new T.Shape().moveTo(54 * s, 44);
    for (let z = -44; z <= 26; z++) land.lineTo(river(z) + s * (3.25 + Math.max(0, z - 19) * 0.29), -z);
    land.lineTo(54 * s, -26).closePath();
    const g = w.shape("bank" + s, () => new T.ExtrudeGeometry(land, { depth: 1.12, bevelEnabled: false }));
    w.part(g, paper, 0, -0.12, 0, 1, 1, 1, -PI / 2);
    for (let z = -30; z < 25; z++) {
      const x = river(z) + s * (3.2 + Math.max(0, z - 19) * 0.29);
      drum(x, 0.38, z, 0.35 + rng() * 0.36, 0.53 + rng() * 0.55, 0.0, 5);
      if (z % 5 === 0 && ![-15, -10, -5, 0, 15].includes(z)) tree(x + s * 1.35, 1, z, 2 + rng() * 2);
    }
  }
  // Raised plank crossings and two piers with bollards and mooring lines
  for (const z of [-16, 1, 16]) {
    const x = river(z);
    for (let i = -9; i <= 9; i++) box(x + i * 0.52, 1.13, z, 0.507, 0.22, 3.14);
    for (const s of [-1, 1]) {
      box(x, 2.05, z + s * 1.46, 9.81, 0.116, 0.118);
      for (let i = -4; i <= 4; i++) box(x + i * 1.16, 1.08, z + s * 1.46, 0.16, 2.16, 0.16);
    }
  }
  for (const x of [-6, 38]) {
    for (let i = 0; i < 25; i++) box(x, 1, 26 + i * 0.44, 3.4, 0.28, 0.428);
    box(x, 1, 37, 12, 0.28, 1.53);
    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1]) {
        drum(x + s * 1.72, 0.91, 26 + i * 2, 0.19, 1.98);
        if (i < 5) line([x + s * 1.72, 1.73, 26 + i * 2], [x + s * 1.72, 1.73, 28 + i * 2]);
      }
  }
  // Roads cut through four distinct neighbourhoods
  function road(x: number, z: number, length: number, angle = 0) {
    w.at(x, 1.024, z, angle, () => {
      for (const side of [-1, 1]) {
        line([-length / 2, 0, side * 1.58], [length / 2, 0, side * 1.58]);
        for (let i = 0; i < length; i++) {
          const a = i - length / 2;
          line([a, 0, side * 1.34], [a + 0.72, 0, side * 1.34]);
          line([a, 0, side * 1.34], [a, 0, side * 1.58]);
        }
      }
      for (let i = 0; i < length * 2; i++) {
        const a = (rng() - 0.5) * length,
          b = (rng() - 0.5) * 2.36;
        line([a, 0, b], [a + rng() * 0.29, 0, b + 0.08]);
      }
    });
  }
  road(-28, 1, 30);
  road(6, 1, 11);
  road(34, 1, 26);
  road(-6, 16.5, 19, PI / 2);
  road(-6, -11.5, 9, PI / 2);
  road(-19, -7.5, 14, PI / 2);
  road(-19, 9, 13, PI / 2);
  road(-13, -16, 42);
  road(-10, 16, 50);
  road(38, 5, 42, PI / 2);
  road(31, -16, 27);
  road(31, 16, 14);
  // Public square, tiered fountain, park benches, market stalls
  drum(-6, 1.04, 1, 7.3, 0.1, 7.3, 12);
  for (const r of [6.4, 4.1, 3.74]) {
    for (let i = 0; i < 48; i++) {
      const p = (j: number): V => [-6 + r * sin((j * tau) / 48), 1.112, 1 + r * cos((j * tau) / 48)];
      line(p(i), p(i + 1));
    }
  }
  for (const [r, y, h] of [
    [2.67, 1.25, 0.33],
    [2.39, 1.57, 0.32],
    [0.47, 2.46, 1.74],
    [1.2, 3.37, 0.24],
    [0.23, 3.88, 0.9],
    [0.66, 4.39, 0.22],
  ])
    drum(-6, y, 1, r, h, r, 16);
  for (let i = 0; i < 10; i++) {
    const arc = (j: number): V => [
      -6 + (0.52 + j * 0.165) * sin((i * tau) / 10),
      4.51 + j * 0.12 - j * j * 0.039,
      1 + (0.52 + j * 0.165) * cos((i * tau) / 10),
    ];
    for (let j = 0; j < 10; j++) line(arc(j), arc(j + 1));
  }
  for (let i = 0; i < 4; i++)
    w.at(-6, 1.1, 1, (PI * i) / 2 + PI / 4, () => {
      for (let j = 0; j < 3; j++) box(0, 0.54, 5.31 + j * 0.22, 2.63, 0.09, 0.2);
      for (const s of [-1, 1]) box(s, 0.57, 5.67, 0.11, 1.14, 0.16);
      box(0, 1, 5.78, 2.68, 0.34, 0.11);
      drum(2, 1.33, 5.3, 0.084, 2.67);
      box(2, 2.94, 5.3, 0.41, 0.6, 0.41);
      drum(2, 3.38, 5.3, 0.44, 0.33, 0, 4);
    });
  function stall(x: number, z: number, angle: number) {
    w.at(x, 1, z, angle, () => {
      box(0, 0.59, 0, 3.4, 1.17, 1.39);
      for (const s of [-1, 1]) box(1.57 * s, 1.43, 0, 0.13, 2.86, 0.14);
      for (let i = -4; i <= 4; i++) {
        box(0.4 * i, 2.79, 0, 0.39, 0.15, 2.1, 0.15);
        box(0.4 * i, 2.49, 1, 0.39, 0.36, 0.1);
        for (let j = 0; j < 3; j++) drum(0.35 * i, 1.32, 0.36 * j - 0.37, 0.15, 0.3, 0.12, 6);
      }
    });
  }
  for (let j = 0; j < 3; j++) {
    stall(3.12 + j * 3.83, 5.3, PI);
    if (j !== 1) stall(-15.37, 4.94 - j * 4, PI / 2);
  }
  // Civic hall and covered arcade. Shops have pitched awnings and projecting trade signs.
  house(-6, 1, -23.4, 11.8, 7.7, 3, 0);
  tower(-6, -19.45, 1.6, 11.4);
  for (const s of [-1, 1]) {
    house(-6 + s * 8.95, 1, -23.32, 5.83, 6, 2, 0);
    for (let j = 0; j < 5; j++) box(-6 + s * (2.14 + j * 1.89), 2.44, -18.92, 0.18, 2.88, 0.22);
    box(-6 + s * 6.33, 3.96, -19.59, 9.25, 0.26, 2.03);
  }
  function shop(x: number, z: number, width: number, floors: number, angle = 0) {
    house(x, 1, z, width, 5, floors, angle);
    w.at(x, 1, z, angle, () => {
      for (let j = 0; j < 11; j++)
        box(((j - 5) * width) / 11, 2.42, 3.1, width / 11 - 0.017, 0.1, 1.47, 0.29);
      for (const a of [-1, 1]) box(a * width * 0.45, 1.11, 3.72, 0.11, 2.22, 0.11);
      box(-width * 0.41, 3.83, 3.39, 0.11, 0.12, 1.83);
      drum(-width * 0.41, 3.21, 4.11, 0.54, 0.11, 0.54, 8, PI / 2);
    });
  }
  shop(-12.69, -9.34, 5.66, 3);
  shop(-26.2, -22.4, 5.6, 2);
  shop(1.19, -9.23, 6.21, 3);
  shop(-25.47, -6.32, 6.8, 2, 0.16);
  shop(30.2, -8.9, 9.22, 2, -0.11);
  house(18.81, 1, -8, 6.81, 6.27, 3, 0);
  house(-27.12, 1.43, 35.21, 4.11, 3.49, 1, 0.24);
  harbour(w);
  // Riverside forge with paired chimneys, sheds and ore bins
  house(45, 1, -9.6, 7.75, 6, 2, -0.22);
  for (const x of [46, 48]) {
    drum(x, 5.1, -13.39, 0.83, 8.2, 0.47, 8);
    for (let j = 0; j < 5; j++) drum(x, 6.13 + j * 0.74, -13.39, 0.72, 0.18, 0.72, 8);
  }
  for (let j = 0; j < 6; j++) box(42 + j * 1.38, 1.72, -3.8, 1.32, 1.44, 1.38);
  // Homesteads and fenced flower plots
  for (const [x, z, f, a] of [
    [-26, 9, 2, 0.15],
    [-35, 8, 1, -0.2],
    [-12, 11, 2, 0.1],
    [1, 11, 1, -0.17],
    [10, 11, 2, 0.15],
    [31, 9, 3, -0.26],
    [45, 8, 2, 0.2],
    [29, 21, 1, 0.08],
    [44, 21, 2, 0.15],
    [-17, 21, 1, 0.15],
    [3, 21, 1, -0.2],

    [28, -23, 2, 0],
  ]) {
    house(x, 1, z, 5.8, 4.7, f, a);
    for (const s of [-1, 1]) {
      tree(x + 3.73 * s, 1, z - 1, 3.1 + rng() * 2);
      for (let i = 0; i < 6; i++) box(x + s * (1.21 + i * 0.5), 1.52, z + 3.47, 0.16, 1.04, 0.13);
      box(x + s * 2.47, 1.65, z + 3.47, 2.81, 0.12, 0.14);
    }
  }
  // West farm, orchard and silo
  for (const [x, z] of [
    [-43, -6],
    [-43, -15],
    [-29, 21],
  ]) {
    for (let j = -3; j <= 3; j++) {
      box(x, 1.11, z + j * 0.92, 9, 0.21, 0.79);
      for (let k = -5; k <= 5; k++) drum(x + k * 0.79, 1.42, z + j * 0.92, 0.31, 0.53, 0.12, 5);
    }
  }
  drum(-39, 4.37, -24, 2.69, 6.74, 2.69, 14);
  drum(-39, 8.53, -24, 3.06, 2.01, 0, 14);
  for (let i = 0; i < 6; i++) drum(-39, 1.61 + i, -24, 2.79, 0.08, 2.79, 14);
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 2; k++) tree(-36 + j * 2.77, 1, -2.62 - k * 2.61, 2.61 + rng());
  for (const s of [-1, 1]) {
    for (let i = 0; i < 90; i++) tree(s * (49 + rng() * 5), 1, -40 + rng() * 66, 3 + rng() * 7);
    for (let i = 0; i < 70; i++) tree(s * rng() * 49, 1, -37 - rng() * 6, 5 + rng() * 7);
  }
}
