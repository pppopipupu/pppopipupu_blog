import * as T from "three";
import { World, PI, tau, sin, cos, lights, type V } from "./world";

const steel = "#263d55",
  teal = "#158c91",
  copper = "#e67c36",
  ivory = "#fff4d9",
  gold = "#ffb942",
  amber = "!#ffe57e",
  ice = "!#75faff",
  red = "#df402d";

export function rooftop(w: World, glow: ReturnType<typeof lights>) {
  const box = w.box.bind(w),
    beam = w.beam.bind(w),
    drum = w.drum.bind(w);
  // A snow-edged service deck spanning the right gable and the ski workshop.
  for (const z of [-2.64, 2.64]) {
    for (const x of [8.3, 13.9, 18.64]) {
      const y = x > 16 ? 8.16 - (21.6 - x) * 0.72 : 12.49 - Math.abs(11.1 - x) * 0.77;
      box(steel, x, (y + 13) / 2, z, 0.31, 13.08 - y, 0.34);
      box(copper, x, y + 0.4, z, 0.49, 0.32, 0.52);
      for (const s of [-1, 1]) beam(steel, [x, y + 0.57, z], [x + s * 1.21, 12.97, z], 0.2);
    }
    box(steel, 13.52, 12.9, z, 12.85, 0.34, 0.32);
  }
  box(steel, 13.52, 13.14, 0, 13, 0.44, 6.86);
  box("#98adbf", 13.52, 13.4, 0, 13.05, 0.1, 6.9);
  for (const s of [-1, 1]) {
    box(copper, 13.52, 13.11, s * 3.45, 12.97, 0.13, 0.08);
    for (let i = 0; i <= 16; i++) {
      const x = 7.12 + i * 0.8;
      box(steel, x, 13.78, s * 3.37, 0.064, 0.81, 0.06);
      if (i % 4 === 0) w.ball(amber, x, 14.24, s * 3.37, 0.106);
    }
    for (const y of [13.77, 14.16]) {
      box(gold, 13.52, y, 3.37 * s, 12.86, 0.055, 0.055);
      box(gold, 13.52 + s * 6.4, y, 0, 0.055, 0.055, 6.74);
    }
  }
  // Painted containment dome with an enamel sign and a brass atom crest.
  const cx = 9.77;
  drum(steel, cx, 13.91, 0, 2.32, 0.91, 2.32, 32);
  drum(ivory, cx, 16.23, 0, 2.1, 4.13, 2.1, 32);
  w.part(
    w.shape("containment", () => new T.SphereGeometry(1, 32, 10, 0, tau, 0, PI / 2)),
    ivory,
    cx,
    18.18,
    0,
    2.1,
    1.83,
    2.1,
  );
  for (const y of [14.37, 17.74, 18.16]) {
    drum(red, cx, y, 0, 2.16, 0.28, 2.16, 32);
    w.ring(gold, cx, y + 0.14, 0, 2.17, 0.046, PI / 2);
  }
  for (let i = 0; i < 20; i++) {
    const a = (tau * i) / 20;
    w.at(cx, 0, 0, a, () => {
      box(teal, 0, 14.96, 2.1, 0.45, 0.6, 0.12);
      box(ice, 0, 15.03, 2.18, 0.29, 0.26, 0.06);
      if (i % 5 === 0) box(steel, 0, 13.88, 2.36, 0.45, 0.88, 0.4);
    });
  }
  drum(steel, cx, 20.01, 0, 0.54, 0.27);
  drum(copper, cx, 20.47, 0, 0.098, 0.8);
  w.ball("!#ff5635", cx, 20.94, 0, 0.18);
  const beacon = glow("#ff431b", cx, 20.94, 0, 2.4);
  w.ticks.push((t) => {
    beacon.material.opacity = 0.5 + 0.4 * sin(t * 3);
  });
  const plate = document.createElement("canvas");
  plate.width = 512;
  plate.height = 256;
  const ctx = plate.getContext("2d")!;
  ctx.fillStyle = "#153750";
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = "#ffb754";
  ctx.lineWidth = 9;
  ctx.strokeRect(7, 7, 498, 242);
  ctx.fillStyle = "#ffeeb4";
  ctx.textAlign = "center";
  ctx.font = "900 118px Arial";
  ctx.fillText("PWR", 256, 130);
  ctx.font = "bold 47px monospace";
  ctx.fillText("ALPINE  01", 256, 206);
  const map = new T.CanvasTexture(plate);
  map.colorSpace = T.SRGBColorSpace;
  w.cleanups.push(() => map.dispose());
  const sign = new T.Mesh(new T.PlaneGeometry(3.02, 1.51), new T.MeshBasicMaterial({ map }));
  sign.position.set(cx, 16.47, 2.147);
  w.scene.add(sign);
  box(steel, cx, 16.47, 1.98, 3.08, 1.57, 0.32);
  drum(steel, cx, 18.32, 2.12, 0.915, 0.27, 0.915, 32, PI / 2);
  w.ring(gold, cx, 18.32, 2.265, 0.894, 0.054);
  const orbit = w.shape("atom", () => new T.TorusGeometry(1, 0.062, 6, 48));
  for (let i = 0; i < 3; i++) w.part(orbit, ice, cx, 18.32, 2.29, 0.75, 0.29, 0.62, 0, 0, (i * PI) / 3);
  w.ball(amber, cx, 18.32, 2.33, 0.14);

  // Twin ribbed stacks, pipes, inspection platforms and drifting condensation.
  for (const s of [-1, 1]) {
    const x = 14.57 + s * 0.94,
      z = -1.85,
      h = s === 1 ? 3.56 : 4.75;
    drum(steel, x, 14.04, z, 0.86, 1.17);
    drum(teal, x, 13.45 + h / 2, z, 0.69, h);
    for (let i = 0; i < 6; i++)
      drum(i === 5 ? copper : ivory, x, 14.38 + (i * (h - 0.96)) / 5, z, 0.74, 0.16);
    for (let i = 0; i < 7; i++) {
      const puff = glow("#e1edff", 0, 0, 0, 1);
      w.ticks.push((t) => {
        const u = (t * 0.26 + i / 7 + s * 0.12 + 1) % 1;
        puff.position.set(x + u * u * 2.5, 13.46 + h + 3.5 * u, z + 0.32 * sin(i + t));
        puff.scale.setScalar(1.12 + u * 2.96);
        puff.material.opacity = 0.42 * (1 - u);
      });
    }
    const path: V[] = [
      [cx + 1.77, 16.81 + s * 0.36, s * 0.89],
      [12.33, 16.81 + s * 0.36, s * 0.89],
      [12.76, 16.38 + s * 0.36, s * 0.89],
      [12.76, 15.64, s * 0.89],
      [13.63, 15.64, s === 1 ? 0.89 : -1.37],
    ];
    for (let i = 1; i < path.length; i++) {
      beam(copper, path[i - 1], path[i], 0.29);
      w.ball(gold, ...path[i], 0.21);
    }
    box(steel, 18.28, 14.65, -1.96 + s * 0.54, 2.5, 2.38, 0.96);
    for (let i = 0; i < 7; i++) box(ivory, 17.19 + i * 0.36, 14.65, -1.96 + s * 0.54, 0.14, 2.46, 1.01);
    box(copper, 18.28, 15.97, -1.96 + s * 0.54, 2.43, 0.21, 0.66);
  }

  // Ladder down to the snowy roof and marker lamps on the catwalk.
  for (const z of [-0.6, 0.6]) {
    box(steel, 20.25, 10.79, z, 0.108, 7.65, 0.108);
    beam(steel, [19.9, 13.18, z], [20.25, 13.18, z], 0.098);
  }
  for (let j = 0; j < 16; j++) box(gold, 20.25, 7.07 + j * 0.47, 0, 0.108, 0.108, 1.26);
  for (let j = 0; j < 8; j++) {
    box(amber, 7.95 + j * 1.6, 12.92, 3.48, 0.74, 0.062, 0.088);
  }
  // Horizontal cutaway steam turbine and the finned alternator at its right end.
  const axisY = 15.22,
    axisZ = 1.24;
  function axial(c: string, x: number, r: number, length: number) {
    w.at(x, axisY, axisZ, 0, () => drum(c, 0, 0, 0, r, length, r, 24), -PI / 2);
  }
  for (const x of [13.3, 16.9, 18.53]) {
    box(steel, x, 14.06, axisZ, 0.93, 1.23, 2.43);
    box(gold, x, 13.55, axisZ, 1.23, 0.2, 2.64);
  }
  axial(steel, 15.79, 0.21, 6.83);
  axial(teal, 18.38, 1.12, 2.22);
  for (let i = 0; i < 18; i++) {
    const a = (tau * i) / 18;
    box("#5fcebd", 18.38, axisY + 1.12 * cos(a), axisZ + 1.12 * sin(a), 1.71, 0.15, 0.12, a);
  }
  for (const x of [13.26, 17.05, 19.46]) {
    axial(copper, x, 1.26, 0.34);
    axial(gold, x, 1.29, 0.11);
    w.ring(ice, x + 0.18, axisY, axisZ, 1.11, 0.055, 0, PI / 2);
  }
  axial(steel, 19.69, 0.89, 0.22);
  axial(ice, 19.82, 0.57, 0.08);
  for (let i = 0; i <= 12; i++) {
    const a = (PI * i) / 12;
    box(i % 3 ? teal : steel, 15.15, axisY + 1.17 * cos(a), axisZ - 1.17 * sin(a), 3.62, 0.14, 0.34, -a);
  }
  box(amber, 15.15, axisY + 1.16, axisZ + 0.2, 3.53, 0.07, 0.11);
  glow("#ffad23", 15.15, axisY, axisZ + 0.7, 4.4, 0.42);
  w.flush();
  const rotor = new T.Group();
  rotor.name = "Steam turbine";
  rotor.position.set(15.15, axisY, axisZ);
  for (let j = 0; j < 6; j++) {
    const x = (j - 2.5) * 0.57,
      r = 0.69 + j * 0.073;
    w.at(x, 0, 0, 0, () => drum(copper, 0, 0, 0, 0.35, 0.3, 0.35, 16), PI / 2);
    for (let k = 0; k < 12; k++) {
      const a = (tau * k) / 12 + j * 0.14;
      w.at(
        x,
        0,
        0,
        0,
        () => box(k % 3 ? ivory : gold, 0, 0.5 * (r + 0.28), 0, 0.39, r - 0.28, 0.084, 0.17, 0.55),
        0,
        a,
      );
    }
  }
  w.flush(rotor);
  rotor.traverse((child) => {
    child.castShadow = false;
  });
  w.scene.add(rotor);
  w.ticks.push((t) => {
    rotor.rotation.x = -t * 1.68;
  });

  // Glowing pulses run from the generator to the lodge's eave lights.
  const feed: V[] = [
    [18.42, 15.22, 2.45],
    [18.42, 15.22, 3.64],
    [18.42, 12.62, 3.64],
    [15.56, 12.62, 3.64],
    [15.56, 9.04, 4.94],
    [15.56, 8.44, 4.94],
    [7.18, 8.44, 4.94],
  ];
  for (let j = 1; j < feed.length; j++) {
    beam(steel, feed[j - 1], feed[j], 0.17);
    beam(amber, feed[j - 1], feed[j], 0.088, 0.24);
    w.ball(copper, ...feed[j], 0.16);
  }
  const line = new T.CurvePath<T.Vector3>();
  for (let j = 1; j < feed.length; j++)
    line.add(new T.LineCurve3(new T.Vector3(...feed[j - 1]), new T.Vector3(...feed[j])));
  const feedLength = line.getLength();
  const cycle = 0.22;
  const pulse = (t: number, phase: number) => Math.pow((1 + cos(tau * 3 * (t * cycle + phase))) / 2, 6);
  for (let i = 0; i < 3; i++) {
    const spark = glow("#ffcc41", 0, 0, 0, 1.64, 0.96);
    w.ticks.push((t) => {
      line.getPoint((t * cycle + i / 3) % 1, spark.position);
      spark.position.z += 0.18;
    });
  }
  for (let i = 0; i < 13; i++) {
    const x = 15.32 - i * 0.65;
    w.ball(amber, x, 8.29, 4.94, 0.106);
    const light = glow("#ffac3a", x, 8.28, 5.06, 1.18);
    const phase = (x - 7.18) / feedLength;
    w.ticks.push((t) => {
      light.material.opacity = 0.38 + 0.61 * pulse(t, phase);
    });
  }

  // The same wave passes through the eaves and into the occupied rooms.
  return (lamp: T.PointLight, delay: number) => {
    const steady = lamp.intensity;
    w.ticks.push((t) => {
      lamp.intensity = steady * (1 + 0.09 * pulse(t - delay, 0));
    });
  };
}
