import * as T from "three";
import { World, lights, random, PI, tau, sin, cos, type V } from "./world";

const mint = "!#8ffff1",
  sea = "#168687",
  navy = "#18384e",
  pearl = "#ebfaff",
  gold = "#f5ae46";

export function skyGarden(w: World, glow: ReturnType<typeof lights>) {
  w.flush();
  const garden = new T.Group();
  garden.name = "Floating hydroponic gardens";
  w.scene.add(garden);
  const rng = random(2184);
  const drum = w.drum.bind(w),
    beam = w.beam.bind(w),
    box = w.box.bind(w);
  const hoop = (color: string, r: number, y: number, thickness: number) =>
    w.ring(color, 0, y, 0, r, thickness, PI / 2);

  // The hover deck, recessed nozzles and illuminated ceramic fairings.
  drum(navy, 0, -0.78, 0, 4.5, 1.28, 7.4, 48);
  drum(sea, 0, -0.15, 0, 7.46, 0.28, 7.46, 48);
  hoop(mint, 7.44, -0.22, 0.068);
  hoop(gold, 7.04, -0.36, 0.12);
  hoop(mint, 4.44, -1.42, 0.1);
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32;
    w.at(0, 0, 0, a, () => {
      box(i % 4 ? pearl : gold, 0, -0.69, 6.28, 1.17, 0.28, 1.63, -0.416);
      box(navy, 0, 0.03, 7.24, 1.37, 0.19, 0.45);
      box(i % 4 ? pearl : mint, 0, 0.15, 7.24, 1.34, 0.08, 0.46);
      if (i % 8 !== 4) return;
      drum(sea, 0, -1.24, 5.16, 0.9, 0.93, 1.24);
      drum(gold, 0, -1.73, 5.16, 0.98, 0.21);
      drum(navy, 0, -1.94, 5.16, 1.01, 0.22);
      drum(mint, 0, -2.12, 5.16, 0.79, 0.16);
      w.ring(mint, 0, -2.53, 5.16, 0.61, 0.044, PI / 2);
    });
    if (i % 8 === 4) garden.add(glow("#13efff", 5.16 * sin(a), -2.27, 5.16 * cos(a), 3.65, 0.78));
  }

  // Stepped channels with blue water, exposed roots and grow lights.
  const leaf = w.shape("leaf", () => new T.OctahedronGeometry());
  for (let level = 0; level < 3; level++) {
    const r = 6.04 - level * 1.92,
      y = 0.58 + level * 1.46,
      count = 40 - level * 12;
    hoop(navy, r, y - 0.39, 0.2);
    hoop("!#15b8cf", r, y - 0.22, 0.25);
    hoop(mint, r + 0.28, y - 0.13, 0.047);
    hoop("!#ff98ce", r, y + 1.52, 0.053);
    hoop(gold, r, y + 1.61, 0.055);
    const width = 2 * r * Math.tan(PI / count);
    for (let i = 0; i < count; i++) {
      w.at(0, 0, 0, (tau * i) / count, () => {
        box(pearl, 0, y, r, width, 0.14, 0.87);
        box(sea, 0, y - 0.44, r, width, 0.12, 0.84);
        drum(navy, 0, y + 0.1, r, 0.26, 0.15, 0.34, 8);
        for (let j = -1; j <= 1; j++) {
          const x = j * 0.085;
          beam("!#b0fff0", [x, y - 0.08, r + 0.31], [x * 1.8, y - 0.26 - rng() * 0.12, r + 0.32], 0.021);
        }
        if (i % 4 === 2) {
          box(gold, 0, (y + 1.63) / 2, r - 0.42, 0.082, y + 1.63, 0.082);
          box(gold, 0, y + 1.61, r - 0.21, 0.08, 0.086, 0.55);
        }
        const size = 0.82 + 0.33 * rng();
        for (let j = 0; j < 9; j++) {
          const a = j * 2.4 + i,
            reach = j < 6 ? 0.28 : 0.12;
          const color = level === 1 ? ["#3cc580", "#96ed50", "#31b299"] : ["#8ee728", "#40d680", "#cdf553"];
          w.part(
            leaf,
            color[j % 3],
            reach * sin(a),
            y + size * (j < 6 ? 0.4 : 0.59),
            r + reach * cos(a),
            level ? 0.21 : 0.31,
            (level ? 0.46 : 0.53) * size,
            0.13,
            j < 6 ? 0.94 : 0.29,
            a,
          );
        }
        if (level || i % 3 === 0) {
          const h = y + 0.95 + rng() * 0.31;
          beam(sea, [0, y + 0.31, r], [0, h, r], 0.055);
          w.ball(level === 1 ? "#ff3724" : "!#ffb626", 0, h, r, 0.19);
          if (level === 1) w.ball("!#ff6031", 0.18, h - 0.15, r + 0.13, 0.14);
          w.ball("#8ce15e", 0, h + 0.18, r, 0.13, 0.055, 0.11);
        }
      });
    }
  }
  // Water spills into four collection basins between the planting rings.
  const drops = new T.InstancedMesh(leaf, new T.MeshBasicMaterial({ color: 0x9cfff9 }), 36);
  drops.frustumCulled = false;
  garden.add(drops);
  const beads: V[] = [];
  const water = new T.MeshBasicMaterial({
    color: 0x35eeff,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
  });
  for (const side of [-1, 1]) {
    for (const level of [1, 2]) {
      const x = side * (6.04 - level * 1.92 + 0.73),
        h = level * 1.46 + 0.36;
      drum(navy, x, 0.14, 0, 0.48, 0.28, 0.57);
      drum(mint, x, 0.29, 0, 0.49, 0.04);
      box(sea, x - side * 0.21, h, 0, 0.86, 0.24, 0.51);
      const stream = new T.Mesh(
        w.shape("stream", () => new T.CylinderGeometry(0.15, 0.24, 1, 10)),
        water,
      );
      stream.position.set(x, (h + 0.29) / 2, 0);
      stream.scale.y = h - 0.29;
      garden.add(stream);
      for (let j = 0; j < 9; j++) {
        beads.push([x + 0.19 * sin(j * 4), h, 0.19 * cos(j * 4)]);
      }
    }
  }
  const dropMatrix = new T.Matrix4().makeScale(0.062, 0.184, 0.062);
  w.ticks.push((t) => {
    for (let i = 0; i < beads.length; i++) {
      const b = beads[i],
        u = (t * 1.26 + i / 9) % 1;
      drops.setMatrixAt(i, dropMatrix.setPosition(b[0], b[1] - 0.14 - (b[1] - 0.53) * u * u, b[2]));
    }
    drops.instanceMatrix.needsUpdate = true;
  });
  // Glass bell on meridian ribs, with a recirculating column through its centre.
  const shell = new T.Mesh(
    new T.SphereGeometry(1, 48, 20, 0, tau, 0, PI / 2),
    new T.MeshBasicMaterial({ color: 0x6efaff, transparent: true, opacity: 0.11, depthWrite: false }),
  );
  shell.position.y = 0.2;
  shell.scale.set(7.32, 6.25, 7.32);
  garden.add(shell);
  for (let i = 0; i < 12; i++) {
    const a = (tau * (i + 0.5)) / 12;
    const point = (t: number): V => [7.32 * cos(t) * sin(a), 0.2 + 6.25 * sin(t), 7.32 * cos(t) * cos(a)];
    for (let j = 0; j < 15; j++)
      beam(i % 3 ? "#87beca" : pearl, point((j * PI) / 32), point(((j + 1) * PI) / 32), i % 3 ? 0.062 : 0.14);
    w.ball(mint, ...point(PI / 4), 0.114);
  }
  hoop(mint, 7.32 / Math.sqrt(2), 0.2 + 6.25 / Math.sqrt(2), 0.041);
  drum("!#1194b1", 0, 3.18, 0, 0.74, 6.36, 0.74, 24);
  for (const y of [0.25, 2.28, 4.3, 5.97]) {
    drum(sea, 0, y, 0, 0.97, 0.23);
    hoop(mint, 0.97, y, 0.057);
  }
  drum(pearl, 0, 6.34, 0, 1.6, 0.36, 1.22, 24);
  hoop(gold, 1.55, 6.31, 0.11);
  drum(sea, 0, 6.69, 0, 0.95, 0.33);
  w.ball(mint, 0, 6.91, 0, 0.43);
  garden.add(glow("#6cfff5", 0, 7, 0, 3.1));
  const growLight = new T.PointLight(0xb2ffab, 48, 10, 1.4);
  growLight.position.set(0, 5.25, 2.8);
  garden.add(growLight);

  w.flush(garden);
  garden.traverse((child) => {
    child.castShadow = false;
  });
  const bubbles = new T.Group();
  garden.add(bubbles);
  for (let i = 0; i < 39; i++) {
    w.ball(mint, 0.79 * sin(i * 0.49), 0.27 + i * 0.145, 0.79 * cos(i * 0.49), 0.04 + 0.075 * rng());
  }
  w.flush(bubbles);
  harvestShuttle(w, glow);
  w.ticks.push((t) => {
    garden.position.set(-15.65, 17.15 + 0.26 * sin(t * 0.76), 0.6);
    bubbles.rotation.y = -t * 1.97;
  });
}

// The produce shuttle travels between the suspended garden and the winter garden below.
function harvestShuttle(w: World, glow: ReturnType<typeof lights>) {
  const shuttle = new T.Group();
  shuttle.name = "Harvest shuttle";
  w.scene.add(shuttle);
  w.ball(gold, 0, 0, 0, 1.05, 0.64, 0.66);
  w.ball(navy, 0, 0, 0.39, 0.81, 0.45, 0.37);
  w.drum(pearl, 0, 0.57, 0, 0.51, 0.16, 0.37);
  w.ball("!#ff6130", 0, 0.76, 0, 0.16);
  for (const s of [-1, 1]) {
    w.ball(mint, s * 0.28, 0.07, 0.74, 0.061, 0.14, 0.045);
    w.box(sea, s * 1.24, 0, 0, 0.87, 0.16, 0.27);
    w.drum(pearl, s * 1.59, 0, 0, 0.43, 0.57, 0.56);
    w.drum(navy, s * 1.59, -0.33, 0, 0.42, 0.18);
    w.drum(mint, s * 1.59, -0.47, 0, 0.31, 0.12);
    shuttle.add(glow("#26fff6", s * 1.59, -0.57, 0, 1.27));
    for (const z of [-0.38, 0.38]) {
      w.beam(navy, [s * 0.48, -0.33, z], [s * 0.73, -1.13, z], 0.069);
      w.box("#985239", 0, -1.36, z, 1.54, 0.57, 0.098);
      w.box(gold, 0, -1.16, z, 1.64, 0.1, 0.14);
    }
    w.box("#e78c40", s * 0.72, -1.36, 0, 0.13, 0.57, 0.84);
  }
  w.box(navy, 0, -1.67, 0, 1.55, 0.12, 0.91);
  for (let j = 0; j < 6; j++) {
    w.ball(j % 2 ? "#5aeb7a" : "#b9ec56", j * 0.213 - 0.54, -1.09, 0, 0.19, 0.26, 0.24);
  }
  w.flush(shuttle);
  shuttle.traverse((o) => {
    o.castShadow = false;
  });
  w.ticks.push((t) => {
    const u = 0.5 - 0.5 * cos(t * 0.56 + 0.64);
    shuttle.position.set(-16.7 - u * 5.15, 13.87 - 3.62 * u + 0.11 * sin(t * 2.8), 5.56 - 2.5 * u);
    shuttle.rotation.z = 0.084 * sin(t * 0.56 + 0.64);
    shuttle.rotation.y = 0.33 + 0.44 * cos(t * 0.56);
  });
}
