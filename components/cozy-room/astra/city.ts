import { skyport } from "./skyport";
import { desktop } from "./desktop";
import { marina } from "./marina";
import * as T from "three";
import { World, lights, random, tau, PI, sin, cos, type V } from "./world";
import { bay } from "./bay";

export function city(w: World) {
  w.eye = [0, 9, 62];
  w.focus = [0, 10, -10];
  const rng = random(912),
    glow = lights(w);
  const box = w.box.bind(w),
    ball = w.ball.bind(w),
    beam = w.beam.bind(w),
    drum = w.drum.bind(w);
  const pink = "!#ff408f",
    cyan = "!#58ffff",
    lemon = "!#fff29b",
    white = "!#fff4fe",
    blue = "!#617fff",
    lilac = "!#d098ff";
  const ink = "#191350",
    purple = "#502586",
    mint = "#178cbe",
    rose = "#ce4388";
  const neon = [pink, cyan, lilac, lemon, blue, white];
  w.scene.fog = new T.FogExp2("#b442ac", 0.0076);
  w.scene.add(new T.HemisphereLight(0xffacfc, 0x5fc7ff, 1.65));
  const key = new T.DirectionalLight(0xff5686, 2.7);
  key.position.set(-35, 30, -20);
  w.scene.add(key);
  bay(w);
  desktop(w);
  marina(w);
  skyport(w);
  function sign(
    x: number,
    y: number,
    z: number,
    b: number,
    h: number,
    title: string,
    subtitle: string,
    color: string,
    rot = 0,
  ) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 288;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#211244";
    ctx.fillRect(0, 0, 768, 288);
    ctx.strokeStyle = ctx.fillStyle = ctx.shadowColor = color.substring(1);
    ctx.lineWidth = 7;
    ctx.shadowBlur = 15;
    ctx.strokeRect(8, 8, 752, 272);
    ctx.fillRect(25, 25, 718, 27);
    ctx.fillStyle = "#211244";
    ctx.shadowBlur = 0;
    ctx.font = "bold 24px monospace";
    ctx.fillText("✦  MEDIA_PLAYER.EXE", 31, 47);
    ctx.fillText("—  □  ×", 625, 47);
    ctx.shadowBlur = 15;
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    ctx.font = "italic 900 124px Arial, sans-serif";
    ctx.fillText(title, 384, 180, 702);
    ctx.font = "bold 44px monospace";
    ctx.fillText(subtitle, 384, 246, 711);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    const mesh = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ map }));
    mesh.position.set(x, y, z);
    mesh.rotation.y = rot;
    w.scene.add(mesh);
    w.cleanups.push(() => map.dispose());
  }
  // Two harbour districts with stepped crowns, rooftop plant and lit office grids
  function tower(x: number, z: number, b: number, d: number, h: number, index: number) {
    const light = neon[index % 5],
      wall = [ink, purple, "#2c3e92", "#732469"][index % 4];
    box(wall, x, h / 2, z, b, h, d);
    for (let j = 0; j < 3; j++) {
      const k = 1 - j * 0.22;
      box(wall, x, h + j * 1.12 + 0.52, z, b * k, 1.12, d * k);
      box(j === 0 ? light : blue, x, h + j * 1.12, z, b * k + 0.18, 0.14, d * k + 0.18);
    }
    if (index % 2) {
      drum(ink, x, h + 4, z, 0.11, 4);
      ball(pink, x, h + 6, z, 0.23);
    }
    for (const s of [-1, 1]) {
      box(light, x + s * b * 0.47, h / 2, z + d / 2, 0.09, h, 0.14);
      box(blue, x + (s * b) / 2, h / 2, z - d * 0.42, 0.11, h, 0.14);
    }
    for (let j = 0; j < 4; j++)
      w.at(x, 0, z, (j * PI) / 2, () => {
        const width = j % 2 ? d : b,
          depth = j % 2 ? b : d;
        for (let y = 1.6; y < h - 0.4; y += 1.17) {
          if (index % 3 === 0) {
            box(y % 4 < 1 ? light : blue, 0, y, depth / 2, width * 0.9, 0.19, 0.09);
          } else {
            for (let a = -width * 0.5 + 0.62; a < width * 0.5 - 0.4; a += 0.91) {
              const v = rng();
              if (v > 0.41) box(v > 0.9 ? lemon : v > 0.72 ? light : blue, a, y, depth / 2, 0.54, 0.42, 0.08);
            }
          }
        }
      });
  }
  for (const s of [-1, 1]) {
    box(ink, s * 50, 0.36, -33, 65, 0.94, 97);
    for (let j = 0; j < 8; j++)
      for (let k = 0; k < 7; k++) {
        const x = s * (23 + k * 9.2),
          z = 9 - j * 11;
        tower(x, z, 5 + rng() * 3, 6 + rng() * 3, 4 + rng() * (8 + j * 3 + k * 2), k + j * 7);
      }
    for (let j = 0; j < 28; j++) {
      const x = s * (8 + rng() * 86),
        z = -85 - rng() * 34,
        h = 3 + rng() * Math.abs(x) * 0.66;
      box(purple, x, h / 2, z, 5 + rng() * 5, h, 8);
      box(pink, x, h, z, 5, 0.22, 8);
    }
    for (const y of [0.45, 0.84, 1.25]) {
      box(y < 0.8 ? pink : cyan, s * 17.49, y, -33, 0.14, 0.09, 97);
      box(y < 0.8 ? pink : cyan, s * 50, y, 15.5, 65, 0.09, 0.15);
    }
  }
  // Broadcast spire with suspended observation decks
  const tx = 17,
    tz = -23;
  drum(ink, tx, 17, tz, 3.1, 34, 0.88, 16);
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8;
    beam(
      j % 2 ? cyan : pink,
      [tx + 3.3 * sin(a), 1, tz + 3.3 * cos(a)],
      [tx + 0.85 * sin(a), 34, tz + 0.85 * cos(a)],
      0.15,
    );
  }
  for (const [y, r] of [
    [12, 5],
    [23, 6.2],
    [25, 4.8],
    [33, 2.6],
  ]) {
    drum(purple, tx, y, tz, r * 0.59, 1.62, r, 32);
    drum(mint, tx, y + 1.06, tz, r, 0.55, r * 0.89, 32);
    for (const k of [0, 0.34, 0.68]) w.ring(k ? cyan : pink, tx, y + 0.8 + k, tz, r + 0.12, 0.108, PI / 2);
  }
  drum(pink, tx, 37, tz, 0.24, 10, 0);
  glow("#ff398a", tx, 42, tz, 5);
  for (let i = 0; i < 3; i++) w.ring(i % 2 ? pink : lemon, tx, 29 + i, tz, 7 + i, 0.092, 1.21, i * 0.5);
  sign(22, 10, 15.8, 9, 3.65, "A S T R A", "★  FM  99.8  //  LIVE  ★", cyan, -0.25);
  sign(-22, 10, 16.3, 9, 3.52, "夢の島", "TOKYO  •  2001.exe", pink, 0.1);
  sign(17, 17, -19.4, 7, 2.9, "電 波", "ONLINE  >>>", pink);
  // Neon rooftop constellations and revolving four-point chrome stars
  const starShape = new T.Shape();
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4,
      r = i % 2 ? 0.25 : 1;
    if (i === 0) starShape.moveTo(0, 1.35);
    else starShape.lineTo(r * sin(a), r * cos(a) * 1.35);
  }
  starShape.closePath();
  const starGeo = new T.ExtrudeGeometry(starShape, {
    depth: 0.09,
    bevelThickness: 0.18,
    bevelSize: 0.08,
    bevelSegments: 3,
  });
  const chrome = new T.MeshMatcapMaterial();
  const metal = document.createElement("canvas");
  metal.width = metal.height = 128;
  const ctx = metal.getContext("2d")!;
  const sheen = ctx.createLinearGradient(0, 0, 23, 128);
  for (const [at, color] of [
    [0, "#8157ff"],
    [0.21, "#9cffff"],
    [0.41, "#ffffff"],
    [0.48, "#ec71ff"],
    [0.5, "#270992"],
    [0.65, "#fa42bc"],
    [0.73, "#fffedd"],
    [1, "#32f6ff"],
  ] as const)
    sheen.addColorStop(at, color);
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 128, 128);
  chrome.matcap = new T.CanvasTexture(metal);
  chrome.matcap.colorSpace = T.SRGBColorSpace;
  w.cleanups.push(() => chrome.matcap?.dispose());
  for (const [x, y, z, scale] of [
    [-21, 18, 16, 1.26],
    [-19, 19.5, 16, 0.49],
    [21, 15, 17, 0.82],
    [23, 16, 17, 0.4],
    [9, 22, -14, 0.76],
  ]) {
    const star = new T.Mesh(starGeo, chrome);
    star.position.set(x, y, z);
    star.scale.setScalar(scale);
    const flare = glow("#ffc8ff", x, y, z + 0.4, scale * 5, 0.48);
    w.scene.add(star);
    w.ticks.push((t) => {
      star.rotation.y = t * 1.2 + x;
      star.position.y = flare.position.y = y + 0.51 * sin(t * 1.4 + x);
    });
  }
  // Palm-lined promenades
  function palm(x: number, z: number, h: number) {
    const lean = rng() * 1.8 - 1;
    beam(ink, [x, 1, z], [x + lean, h, z], 0.31);
    for (let j = 0; j < 10; j++) {
      const a = (j * tau) / 10;
      w.at(x + lean, h, z, a, () => {
        const y = 0.71 + rng();
        beam(mint, [0, 0, 0], [1.48, y, 0], 0.18, 0.46);
        beam(j % 2 ? purple : mint, [1.48, y, 0], [3, -0.32, 0], 0.14, 0.51);
        for (let k = 0; k < 5; k++)
          beam(
            j % 2 ? ink : mint,
            [1.48 + k * 0.27, y - k * 0.3, 0],
            [1.83 + k * 0.27, y - 0.77 - k * 0.3, 0.63],
            0.09,
            0.23,
          );
      });
    }
  }
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) palm(s * (18.4 + i * 4.5), 15.22, 4 + rng() * 3);
  // Elliptical monorail, articulated cars follow the track tangent
  const route = new T.EllipseCurve(0, 0, 12.8, 29, -PI / 2, 1.5 * PI);
  const length = route.getLength();
  function track(a: number, y: number, r = 0): V {
    const p = route.getPointAt(a / tau),
      dir = route.getTangentAt(a / tau);
    return [p.x + dir.y * r, y, -p.y - 20 + dir.x * r];
  }
  for (let i = 0; i < 160; i++) {
    const a = (i * tau) / 160,
      b = ((i + 1) * tau) / 160;
    beam(ink, track(a, 4), track(b, 4), 0.54, 1.31);
    for (const s of [-1, 1])
      beam(s > 0 ? pink : cyan, track(a, 4.27, s * 0.71), track(b, 4.27, s * 0.71), 0.13);
    if (i % 8 === 0) {
      const [x, , z] = track(a, 0);
      drum(ink, x, 2, z, 0.49, 4, 0.32);
      drum(cyan, x, 3.36, z, 0.49, 0.18);
    }
  }
  // Pier and Ferris wheel
  const cx = -14,
    cy = 12,
    cz = 4;
  drum(ink, cx, 0.48, cz, 5, 1);
  w.ring(pink, cx, 1, cz, 5, 0.16, PI / 2);
  for (const s of [-1, 1])
    for (const side of [-1, 1]) {
      beam(mint, [cx + side * 3.2, 1, cz + s * 1.8], [cx, cy, cz + s * 0.97], 0.43);
    }
  w.flush();
  const wheel = new T.Group();
  wheel.position.set(cx, cy, cz);
  for (const s of [-1, 1]) {
    for (const r of [2, 7.85, 8.48]) w.ring(s === 1 ? pink : cyan, 0, 0, s * 0.63, r, 0.095);
    for (let i = 0; i < 32; i++) {
      const a = (tau * i) / 32;
      beam(i % 2 ? blue : cyan, [0, 0, s * 0.63], [8.48 * sin(a), 8.48 * cos(a), s * 0.63], 0.064);
      ball(white, 8.48 * sin(a), 8.48 * cos(a), s * 0.63, 0.126);
      if (i % 2 === 0) {
        const x = 8.46 * sin(a),
          y = 8.46 * cos(a);
        ball(ink, x, y, 0, 0.68, 0.68, 1.03);
        ball(neon[(i / 2) % 6], x, y, 0.8, 0.52, 0.52, 0.37);
      }
    }
  }
  drum(pink, 0, 0, 0, 1.54, 2, undefined, 32, PI / 2);
  w.ring(white, 0, 0, 1.04, 1.21, 0.11);
  w.flush(wheel);
  w.scene.add(wheel);
  w.ticks.push((t) => {
    wheel.rotation.z = t * 0.115;
  });
  glow("#ff4bdc", cx, cy, cz + 1.32, 6);
  for (let i = 0; i < 8; i++) {
    const car = new T.Group();
    box(white, 0, 0, 0, 3.24, 1.21, 1.14);
    box(ink, 0, 0.09, 0, 3.29, 0.73, 1.18);
    box(cyan, 0, -0.33, 0, 3.3, 0.11, 1.23);
    for (let j = -2; j <= 2; j++) box(j % 2 ? lemon : pink, j * 0.61, 0.08, 0, 0.47, 0.47, 1.2);
    w.flush(car);
    w.scene.add(car);
    const p = new T.Vector2();
    w.ticks.push((t) => {
      const u = ((t * 6 - i * 3.58 + 10) / length + 1) % 1;
      route.getPointAt(u, p);
      car.position.set(p.x, 4.97, -p.y - 20);
      car.rotation.y = Math.atan2((p.x / 12.8) * 29, -(p.y / 29) * 12.8);
    });
  }
  // Air taxis with light trails crossing at different altitudes
  for (let i = 0; i < 19; i++) {
    const taxi = new T.Group(),
      s = i % 2 ? 1 : -1;
    ball(rose, 0, 0, 0, 1.28, 0.38, 0.58);
    ball(ink, 0, 0.26, 0, 0.7, 0.32, 0.52);
    for (const z of [-0.39, 0.39]) {
      box(i % 3 ? cyan : pink, -2.66 * s, 0, z, 4, 0.068, 0.09);
      ball(white, 0.9 * s, 0, z, 0.135);
    }
    w.flush(taxi);
    w.scene.add(taxi);
    taxi.position.set(0, 8 + rng() * 24, -58 + rng() * 54);
    const speed = 4 + rng() * 6;
    w.ticks.push((t) => {
      taxi.position.x = s * (((t * speed + i * 37) % 144) - 72);
    });
  }
  for (let i = 0; i < 14; i++) {
    const x = (i % 2 ? 1 : -1) * (9 + rng() * 8),
      z = 31 + rng() * 5;
    drum(ink, x, 0.32, z, 0.48, 0.88, 0.29);
    ball(i % 2 ? cyan : pink, x, 0.87, z, 0.2);
    glow(i % 2 ? "#43fbff" : "#ff3caa", x, 0.92, z, 1.84);
  }
  // A twin-hull night ferry with two glass decks, radar mast and broken wake
  w.flush();
  const ferry = new T.Group();
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      box(ink, 3.52 - i * 0.21, 0.18 + i * 0.14, s * 1.2, 1.55 + i * 0.46, 0.16, 0.66);
    }
    box(ink, -0.62, 0.47, s * 1.2, 7.45, 0.91, 0.66);
    box(cyan, -0.47, 0.81, s * 1.56, 7.95, 0.09, 0.09);
    for (let i = 0; i < 27; i++) {
      const x = -4 - rng() * 10;
      box(i % 2 ? lilac : cyan, x, 0.04, s * (1.46 - x * 0.23 + rng()), rng() * 1.3, 0.033, 0.08);
    }
  }
  box(purple, 0, 1, 0, 8.4, 0.19, 3.3);
  for (let j = 0; j < 2; j++) {
    box(ink, -0.41, 1.61 + j, 0, 6 - j * 2, 1, 2.5);
    for (let i = 0; i < 8 - j * 3; i++)
      box(j ? cyan : lemon, -2.9 + i * 0.71 + j, 1.6 + j, 0, 0.56, 0.52, 2.56);
    box(j ? pink : white, -0.41, 2.09 + j, 0, 6.45 - j * 2, 0.11, 2.77);
  }
  drum(mint, -0.86, 3.73, 0, 0.071, 1.46);
  ball(pink, -0.86, 4.45, 0, 0.137);
  w.flush(ferry);
  w.scene.add(ferry);
  w.ticks.push((t) => {
    const a = t * 0.12 - 0.41;
    ferry.position.set(26 * sin(a), 0.08 * sin(2 * t), 22 + 4 * cos(a));
    ferry.rotation.y = Math.atan2(4 * sin(a), 26 * cos(a));
    ferry.rotation.z = 0.025 * sin(t * 2.4);
  });
}
