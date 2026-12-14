import { riverTown } from "./riverTown";
import * as T from "three";
import { World, random, PI, tau, sin, cos, type V } from "./world";

export function village(w: World) {
  w.eye = [9, 69, 80];
  w.focus = [0, 2, 6];
  const paper = "#fff9eb",
    rng = random(482);
  w.scene.background = new T.Color(paper);
  w.scene.fog = new T.Fog(paper, 88, 209);
  const box = (x: number, y: number, z: number, a: number, b: number, c: number, rz = 0) =>
    w.box(paper, x, y, z, a, b, c, 0, 0, rz);
  const spire = (x: number, y: number, z: number, r: number, h: number, n = 8) =>
    w.drum(paper, x, y + h / 2, z, r, h, 0, n);
  const line = w.line.bind(w);
  function outline(name: string, s: T.Shape) {
    return w.shape(
      name,
      () => new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 16 }),
    );
  }
  const gable = outline("gable", new T.Shape().moveTo(-0.5, 0).lineTo(0, 1).lineTo(0.5, 0).closePath());
  function windowPane(x: number, y: number, z: number, b: number, h: number) {
    box(x, y, z, b, h, 0.09);
    box(x, y - h / 2, z, b + 0.18, 0.08, 0.27);
    for (let j = -1; j <= 1; j++)
      line([x + j * b * 0.23, y - h * 0.5, z + 0.05], [x + j * b * 0.23, y + h * 0.5, z + 0.05]);
    line([x - b * 0.5, y + 0.1, z + 0.05], [x + b * 0.5, y + 0.1, z + 0.05]);
  }
  function house(x: number, y: number, z: number, b: number, d: number, floors: number, rot: number) {
    const h = floors * 1.6,
      r = Math.min(4.25, b * (0.32 + rng() * 0.32));
    w.at(x, y, z, rot, () => {
      box(0, h / 2, 0, b, h, d);
      w.part(gable, paper, 0, h, -d / 2, b, r, d);
      const len = Math.hypot(b / 2, r);
      for (const s of [-1, 1]) {
        box(s * b * 0.25, h + r * 0.5, 0, len + 0.47, 0.13, d + 0.5, -s * Math.atan2(r, b / 2));
        box(s * (b / 2 - 0.09), h * 0.5, d / 2, 0.15, h, 0.16);
        for (let j = 0; j < 11; j++) {
          const t = j / 10;
          line(
            [s * b * 0.5 * t, h + r * (1 - t) + 0.16, -d / 2 - 0.2],
            [s * b * 0.5 * t, h + r * (1 - t) + 0.16, d / 2 + 0.2],
          );
        }
      }
      box(0.26 * b, h + r * 0.56, -d * 0.22, 0.48, 2.1, 0.55);
      box(0.26 * b, h + r * 0.56 + 1.07, -d * 0.22, 0.65, 0.17, 0.72);
      windowPane(0, h + r * 0.34, d * 0.5, 0.59, r * 0.36);
      for (let j = 0; j < floors; j++) {
        const cy = j * 1.6 + 0.8;
        box(0, cy + 0.76, 0, b + 0.25, 0.15, d + 0.24);
        for (let i = -1; i <= 1; i++) {
          if (i === 0 && j === 0) box(0, 0.7, d / 2, 0.82, 1.4, 0.17);
          else windowPane(i * b * 0.31, cy, d * 0.5, 0.57, 0.85);
        }
        for (const s of [-1, 1]) {
          w.at((s * b) / 2, cy, 0, (s * PI) / 2, () => {
            for (const a of [-1, 1]) {
              windowPane(a * d * 0.29, 0, 0, 0.73, 0.91);
              line([0, 0.66, 0.02], [a * d * 0.48, -0.68, 0.02]);
            }
          });
          line([s * b * 0.16, cy - 0.72, d * 0.5 + 0.012], [s * b * 0.16, cy + 0.72, d * 0.5 + 0.012]);
        }
        // Short engraved strokes just under each overhanging cornice.
        for (let k = 0; k < 19; k++) {
          const a = b * (k / 19 - 0.49);
          line([a, cy + 0.52, d / 2 + 0.02], [a + 0.13, cy + 0.69, d / 2 + 0.02]);
        }
      }
      if (floors > 1 && rng() > 0.44) {
        box(0, 1.62, d * 0.5 + 0.44, b * 0.87, 0.14, 1);
        box(0, 2.27, d * 0.5 + 0.87, b * 0.87, 0.1, 0.11);
        for (let i = -5; i <= 5; i++)
          line([i * b * 0.083, 1.7, d * 0.5 + 0.87], [i * b * 0.083, 2.25, d * 0.5 + 0.87]);
      }
    });
  }
  function tree(x: number, y: number, z: number, h: number) {
    box(x, y + h * 0.2, z, 0.21, h * 0.4, 0.21);
    for (let i = 0; i < 3; i++) spire(x, y + h * (0.19 + i * 0.21), z, h * (0.23 - 0.04 * i), h * 0.44, 6);
  }
  // Mountain silhouettes, sheer terraced headlands and retaining walls
  for (let i = 0; i < 62; i++) {
    const a = (i / 62 - 0.5) * 4.56,
      r = 69 + rng() * 19;
    const x = r * sin(a),
      z = -r * cos(a),
      b = 10 + rng() * 13,
      h = 16 + rng() * 37;
    w.drum(paper, x, 1, z, b, h, 0, 7);
  }
  function tower(x: number, z: number, r: number, h: number) {
    box(x, h * 0.5, z, r * 2, h, r * 2);
    for (const y of [h * 0.48, h * 0.72, h - 0.3, h]) box(x, y, z, 2 * r + 0.45, 0.21, 2 * r + 0.45);
    for (let i = 0; i < 4; i++) {
      w.at(x, 0, z, (i * PI) / 2, () => {
        for (const s of [-1, 1]) {
          box(s * (r - 0.1), h * 0.74, r, 0.21, h * 0.53, 0.22);
          spire(s * (r - 0.1), h, r, 0.38, 2.1);
          windowPane(s * r * 0.45, h * 0.61, r, 0.51, h * 0.13);
        }
        const cy = h - r * 1.36;
        w.drum(paper, 0, cy, r + 0.08, r * 0.8, 0.18, undefined, 32, PI / 2);
        for (let j = 0; j < 60; j++) {
          const a = (j * tau) / 60,
            b = r * (j % 5 ? 0.72 : 0.59);
          line(
            [b * sin(a), cy + b * cos(a), r + 0.19],
            [r * 0.78 * sin(a), cy + r * 0.78 * cos(a), r + 0.19],
          );
        }
        for (const a of [-1.04, 0.63])
          w.beam(paper, [0, cy, r + 0.2], [sin(a) * r * 0.51, cy + cos(a) * r * 0.51, r + 0.2], 0.074);
      });
    }
    spire(x, h, z, r * 1.45, r * 3.45);
    w.drum(paper, x, h + 3 * r, z, r * 0.37, r * 0.6, undefined, 8);
    spire(x, h + 3.28 * r, z, r * 0.54, r * 1.7);
    box(x, h + r * 5, z, 0.07, 2, 0.07);
    box(x + 0.6, h + 5 * r + 0.66, z, 1.22, 0.52, 0.05);
  }
  riverTown(w, house, tree, tower);
  // Stone viaduct with true cut-out arches and radial voussoirs
  function bridge(z: number, span: number, h: number, count: number) {
    const b = span / count,
      r = b * 0.42,
      cy = h - r - 0.84;
    const path = new T.Shape()
      .moveTo(-b / 2, 0)
      .lineTo(-b / 2, h)
      .lineTo(b / 2, h)
      .lineTo(b / 2, 0)
      .lineTo(r, 0)
      .lineTo(r, cy)
      .absarc(0, cy, r, 0, PI, false)
      .lineTo(-r, 0)
      .closePath();
    const arch = outline("arch" + span, path);
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * b - span / 2;
      w.part(arch, paper, x, 0, z - 1.25, 1, 1, 2.5);
      for (const s of [-1, 1]) {
        const point = (j: number, rad: number): V => [
          x + rad * cos((j * PI) / 17),
          cy + rad * sin((j * PI) / 17),
          z + s * 1.27,
        ];
        for (let j = 0; j <= 17; j++) {
          line(point(j, r), point(j, r + 0.42));
          if (j < 17) line(point(j, r + 0.42), point(j + 1, r + 0.42));
        }
      }
    }
    box(0, h + 0.11, z, span, 0.22, 2.84);
    for (const s of [-1, 1]) {
      box(0, h + 0.92, z + s * 1.27, span, 0.12, 0.12);
      for (let i = 0; i <= span; i++) box(i - span / 2, h + 0.57, z + s * 1.27, 0.11, 0.72, 0.11);
    }
  }
  bridge(-33, 94, 8, 13);
  for (const x of [-44, 44]) tower(x, -33, 1.62, 12);
  box(0, -0.14, 0, 160, 0.24, 160);
  const ripples = new T.Group();
  w.flush();
  for (let i = 0; i < 1350; i++) {
    const x = rng() * 88 - 44,
      z = rng() * 91 - 34;
    line([x, 0, z], [x + rng() * 2.3, 0, z]);
  }
  w.flush(ripples);
  w.scene.add(ripples);
  w.ticks.push((t) => {
    ripples.position.x = sin(t * 0.6);
  });
  for (const [x, y, z] of [
    [-35, 1, -10],
    [-42, 1, 16],
    [43, 1, -22],
  ]) {
    w.drum(paper, x, y + 4, z, 2.28, 8, 1.38, 12);
    spire(x, y + 8, z, 1.85, 2.4);
    windowPane(x, y + 3, z + 1.91, 0.78, 1.55);
    w.flush();
    const rotor = new T.Group();
    rotor.position.set(x, y + 7.4, z + 2.5);
    for (let i = 0; i < 4; i++)
      w.at(
        0,
        0,
        0,
        0,
        () => {
          box(0, 2.88, 0, 0.14, 5.76, 0.18);
          box(0.54, 3.56, 0, 1, 4.18, 0.08);
          for (let j = 0; j < 12; j++) line([0, 1.54 + j * 0.36, 0.057], [1, 1.54 + j * 0.36, 0.057]);
        },
        (i * PI) / 2,
      );
    w.flush(rotor);
    w.scene.add(rotor);
    w.ticks.push((t) => {
      rotor.rotation.z = t * 0.26 + x;
    });
  }
  const train = new T.Group();
  for (let j = 0; j < 5; j++) {
    const x = -j * 4.6;
    box(x, 1.32, 0, 4.32, 1.48, 1.77);
    box(x, 2.14, 0, 4.53, 0.19, 2);
    for (let i = -2; i <= 2; i++) windowPane(x + i * 0.77, 1.43, 0.89, 0.51, 0.75);
    for (const a of [-1, 1]) w.drum(paper, x + a * 1.37, 0.55, 0, 0.39, 1.77, undefined, 12, PI / 2);
  }
  box(1.54, 2.46, 0, 0.5, 0.8, 0.5);
  w.flush(train);
  train.position.set(0, 8.22, -33);
  w.scene.add(train);
  // Keep the portion beyond each station hidden inside the terminal.
  const stationPlanes = [new T.Plane(new T.Vector3(1, 0, 0), 44), new T.Plane(new T.Vector3(-1, 0, 0), 44)];
  train.traverse((o) => {
    if (o instanceof T.Line || o instanceof T.Mesh) {
      o.material = o.material.clone();
      o.material.clippingPlanes = stationPlanes;
    }
  });
  w.ticks.push((t) => {
    train.position.x = ((t * 2.4 + 53) % 112) - 47;
  });
  for (const [x, z, s] of [
    [-11, 45, 1],
    [6, 37, 0.7],
    [29, 42, 1.1],
    [-36, 38, 0.72],
  ]) {
    w.at(x, 0, z, 0.34, () => {
      for (let j = 0; j < 4; j++) box(0, 0.17 + j * 0.23, 0, 4.65 + j * 0.57, 0.22, 1.18 + j * 0.29);
      for (let j = -7; j <= 7; j++) box(j * 0.4, 0.61, 1, 0.22, 0.22, 0.13);
      box(0, 4, 0, 0.12, 8, 0.12);
      for (const side of [-1, 1]) {
        const a: V = [side * 0.14, 7 * s, 0],
          b: V = [side * 3.3 * s, 1.25, 0],
          c: V = [side * 0.14, 1.05, 0];
        line(a, b);
        line(b, c);
        line(c, a);
        for (let j = 1; j < 8; j++)
          line(
            [side * 0.14, 1.05 + (j * (7 * s - 1.05)) / 8, 0],
            [b[0] + ((a[0] - b[0]) * j) / 8, 1.25 + (j * (7 * s - 1.25)) / 8, 0],
          );
      }
    });
  }
  // Swifts circling the belfry
  w.flush();
  const flock = new T.Group();
  for (let i = 0; i < 17; i++) {
    const x = 10 + rng() * 12,
      y = 19 + rng() * 6,
      z = rng() * 8;
    for (const s of [-1, 1]) {
      line([x, y, z], [x + s * 0.38, y + 0.31, z + 0.16]);
      line([x + s * 0.38, y + 0.31, z + 0.16], [x + s * 0.75, y + 0.23, z + 0.42]);
    }
  }
  w.flush(flock);
  w.scene.add(flock);
  w.ticks.push((t) => {
    flock.rotation.y = -t * 0.14;
    flock.position.y = sin(t * 0.85);
  });

  // Ribbed postal airship above the west ridge
  const ship = new T.Group();
  const envelope = w.shape("airship", () => new T.SphereGeometry(1, 24, 14));
  w.part(envelope, paper, 0, 0, 0, 6, 2.35, 2.35);
  const surface = (lat: number, lon: number): V => [
    6.035 * cos(lat),
    2.38 * sin(lat) * cos(lon),
    2.38 * sin(lat) * sin(lon),
  ];
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 14; j++) {
      const u = (j * PI) / 14,
        v = (i * tau) / 24;
      line(surface(u, v), surface(u + PI / 14, v));
      if (j % 2 === 0) line(surface(u, v), surface(u, v + tau / 24));
    }
  }
  box(0, -3.51, 0, 4.26, 1.12, 1.34);
  box(0, -4.11, 0, 3.71, 0.18, 1.19);
  for (let j = -2; j <= 2; j++) windowPane(j * 0.76, -3.44, 0.68, 0.51, 0.57);
  for (const s of [-1, 1]) {
    for (const a of [-1, 1]) line([s * 3.33, -1.28, a * 1.4], [s * 1.88, -3, a * 0.6]);
    box(-5.23, s * 1.49, 0, 1.63, 1.54, 0.12, s * 0.33);
  }
  w.flush(ship);
  w.scene.add(ship);
  w.ticks.push((t) => {
    ship.position.set(-41 + sin(t * 0.07) * 3, 13 + 0.66 * sin(t * 0.47), -21 + cos(t * 0.07) * 3);
    ship.rotation.y = 0.52 + 0.15 * sin(t * 0.1);
  });
}
