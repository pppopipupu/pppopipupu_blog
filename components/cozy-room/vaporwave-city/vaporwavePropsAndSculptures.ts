import * as THREE from "three";
import { VAPOR_PALETTE } from "./vaporwavePalette";
import type { VaporwaveTextureBundle } from "./vaporwaveTextures";
import {
  createPearlescentMarbleMaterial,
  createSynthwaveGridGroundMaterial,
} from "./vaporwaveShaders";

export interface VaporwavePropsSystem {
  group: THREE.Group;
  centerMonument: THREE.Group;
  update: (time: number, pulseBoost: number) => void;
  dispose: () => void;
}

interface SpinRelic {
  obj: THREE.Object3D;
  baseY: number;
  rotSpeedY: number;
  rotSpeedX: number;
  bobAmp: number;
  phase: number;
}

function createFlutedColumn(
  geometries: THREE.BufferGeometry[],
  marbleMat: THREE.Material,
  accentMat: THREE.Material,
  height: number,
  radius: number
): THREE.Group {
  const col = new THREE.Group();
  const baseGeo = new THREE.BoxGeometry(radius * 2.8, 1.0, radius * 2.8);
  const shaftGeo = new THREE.CylinderGeometry(radius * 0.92, radius, height, 14);
  const capGeo = new THREE.BoxGeometry(radius * 2.9, 1.1, radius * 2.9);
  const ringGeo = new THREE.TorusGeometry(radius * 1.06, 0.18, 8, 24);
  ringGeo.rotateX(Math.PI / 2);
  geometries.push(baseGeo, shaftGeo, capGeo, ringGeo);

  const base = new THREE.Mesh(baseGeo, marbleMat);
  base.position.y = 0.5;
  const shaft = new THREE.Mesh(shaftGeo, marbleMat);
  shaft.position.y = 1.0 + height * 0.5;
  const cap = new THREE.Mesh(capGeo, marbleMat);
  cap.position.y = 1.0 + height + 0.55;
  const ring = new THREE.Mesh(ringGeo, accentMat);
  ring.position.y = 1.0 + height;

  col.add(base, shaft, cap, ring);
  return col;
}

function createSculptedMarbleBust(
  geometries: THREE.BufferGeometry[],
  marbleMat: THREE.Material,
  visorMat: THREE.Material
): THREE.Group {
  const bust = new THREE.Group();
  const plinthGeo = new THREE.CylinderGeometry(1.4, 1.72, 1.2, 16);
  const chestGeo = new THREE.CylinderGeometry(1.95, 1.38, 2.35, 16);
  chestGeo.scale(1.18, 1.0, 0.72);
  const neckGeo = new THREE.CylinderGeometry(0.68, 0.82, 1.1, 12);
  const headGeo = new THREE.SphereGeometry(1.38, 20, 18);
  headGeo.scale(0.86, 1.12, 0.94);
  const noseGeo = new THREE.ConeGeometry(0.24, 0.72, 6);
  const visorGeo = new THREE.BoxGeometry(1.8, 0.42, 0.56);
  geometries.push(plinthGeo, chestGeo, neckGeo, headGeo, noseGeo, visorGeo);

  const plinth = new THREE.Mesh(plinthGeo, marbleMat);
  plinth.position.y = 0.6;
  const chest = new THREE.Mesh(chestGeo, marbleMat);
  chest.position.y = 2.28;
  const neck = new THREE.Mesh(neckGeo, marbleMat);
  neck.position.y = 3.68;
  const head = new THREE.Mesh(headGeo, marbleMat);
  head.position.y = 5.08;
  const nose = new THREE.Mesh(noseGeo, marbleMat);
  nose.rotation.x = Math.PI * 0.45;
  nose.position.set(0, 4.98, 1.25);

  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 5.26, 1.04);

  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 1.35 - Math.PI * 0.675;
    const curlGeo = new THREE.SphereGeometry(0.46, 10, 10);
    geometries.push(curlGeo);
    const curl = new THREE.Mesh(curlGeo, marbleMat);
    curl.position.set(Math.sin(a) * 1.15, 6.08 - Math.abs(a) * 0.35, Math.cos(a) * 0.95 - 0.15);
    bust.add(curl);
  }

  bust.add(plinth, chest, neck, head, nose, visor);
  return bust;
}

function createFloppyDisk(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  bodyColor: number,
  accentColor: number
): THREE.Group {
  const disk = new THREE.Group();
  const bodyGeo = new THREE.BoxGeometry(8.2, 8.6, 0.58);
  const shutterGeo = new THREE.BoxGeometry(3.6, 2.9, 0.68);
  const labelGeo = new THREE.BoxGeometry(5.8, 4.0, 0.64);
  geometries.push(bodyGeo, shutterGeo, labelGeo);

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    emissive: bodyColor,
    emissiveIntensity: 0.22,
    roughness: 0.35,
    metalness: 0.28,
  });
  const shutterMat = new THREE.MeshStandardMaterial({
    color: 0xdbe7ff,
    roughness: 0.22,
    metalness: 0.85,
  });
  const labelMat = new THREE.MeshStandardMaterial({
    color: 0xf4ecff,
    emissive: accentColor,
    emissiveIntensity: 0.38,
    roughness: 0.45,
  });
  materials.push(bodyMat, shutterMat, labelMat);

  disk.add(new THREE.Mesh(bodyGeo, bodyMat));
  const shutter = new THREE.Mesh(shutterGeo, shutterMat);
  shutter.position.set(0.35, 2.75, 0);
  const label = new THREE.Mesh(labelGeo, labelMat);
  label.position.set(0, -1.85, 0);
  disk.add(shutter, label);
  return disk;
}

function createRetroPcWorkstation(
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  screenColor: number
): THREE.Group {
  const stack = new THREE.Group();
  const caseMat = new THREE.MeshStandardMaterial({
    color: 0xd8cce8,
    emissive: 0x1d0a33,
    emissiveIntensity: 0.18,
    roughness: 0.58,
  });
  const screenMat = new THREE.MeshBasicMaterial({ color: screenColor });
  materials.push(caseMat, screenMat);

  // Desktop beige PC tower base + keyboard
  const towerGeo = new THREE.BoxGeometry(5.8, 1.7, 4.6);
  const kbGeo = new THREE.BoxGeometry(5.2, 0.38, 1.9);
  geometries.push(towerGeo, kbGeo);
  const tower = new THREE.Mesh(towerGeo, caseMat);
  tower.position.set(0, 0.85, 0);
  const kb = new THREE.Mesh(kbGeo, caseMat);
  kb.position.set(0, 0.2, 3.6);
  kb.rotation.x = 0.08;
  stack.add(tower, kb);

  const configs = [
    { pos: [0, 3.6, -0.1], rotY: 0.08, scale: 1.05 },
    { pos: [0.35, 7.3, -0.25], rotY: -0.26, scale: 0.84 },
  ];
  for (const cfg of configs) {
    const crt = new THREE.Group();
    const frontGeo = new THREE.BoxGeometry(4.4 * cfg.scale, 3.6 * cfg.scale, 2.4 * cfg.scale);
    const backGeo = new THREE.BoxGeometry(2.9 * cfg.scale, 2.4 * cfg.scale, 1.8 * cfg.scale);
    const scrGeo = new THREE.PlaneGeometry(3.4 * cfg.scale, 2.5 * cfg.scale);
    geometries.push(frontGeo, backGeo, scrGeo);

    crt.add(new THREE.Mesh(frontGeo, caseMat));
    const back = new THREE.Mesh(backGeo, caseMat);
    back.position.z = -1.8 * cfg.scale;
    const scr = new THREE.Mesh(scrGeo, screenMat);
    scr.position.z = 1.22 * cfg.scale;
    crt.add(back, scr);
    crt.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
    crt.rotation.y = cfg.rotY;
    stack.add(crt);
  }
  return stack;
}

function createNeonToriiGate(
  geometries: THREE.BufferGeometry[],
  pillarMat: THREE.Material,
  glowMat: THREE.Material,
  width: number,
  height: number
): THREE.Group {
  const gate = new THREE.Group();
  const postGeo = new THREE.CylinderGeometry(0.75, 0.95, height, 10);
  const topBeamGeo = new THREE.BoxGeometry(width * 1.32, 1.65, 1.8);
  const subBeamGeo = new THREE.BoxGeometry(width * 1.08, 1.0, 1.2);
  const strutGeo = new THREE.BoxGeometry(1.05, 2.8, 1.05);
  geometries.push(postGeo, topBeamGeo, subBeamGeo, strutGeo);

  const left = new THREE.Mesh(postGeo, pillarMat);
  left.position.set(-width * 0.5, height * 0.5, 0);
  const right = new THREE.Mesh(postGeo, pillarMat);
  right.position.set(width * 0.5, height * 0.5, 0);
  const topBeam = new THREE.Mesh(topBeamGeo, glowMat);
  topBeam.position.set(0, height + 0.6, 0);
  const subBeam = new THREE.Mesh(subBeamGeo, glowMat);
  subBeam.position.set(0, height - 2.9, 0);
  const strut = new THREE.Mesh(strutGeo, glowMat);
  strut.position.set(0, height - 1.35, 0);

  gate.add(left, right, topBeam, subBeam, strut);
  return gate;
}

/**
 * Builds the Synthwave grid ground, the grand central "pppopipupu" plaza & monument,
 * and all 3D vaporwave objects & street-level anime pixel art standees across the city.
 */
export function createVaporwavePropsAndSculptures(
  textures: VaporwaveTextureBundle,
  animePixelTextures: THREE.CanvasTexture[]
): VaporwavePropsSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const spinRelics: SpinRelic[] = [];
  const cassetteReels: THREE.Mesh[] = [];

  /* ---- 1. Expanded Synthwave Grid Ground (1440 x 1060) ---- */
  const groundGeo = new THREE.PlaneGeometry(1440, 1060);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = createSynthwaveGridGroundMaterial();
  geometries.push(groundGeo);
  materials.push(groundMat);
  const groundMesh = new THREE.Mesh(groundGeo, groundMat);
  groundMesh.position.set(0, 0, 130);
  group.add(groundMesh);

  /* ---- Shared Materials (selective HDR neon tubes, crisp non-blooming text & marble) ---- */
  const marbleMat = createPearlescentMarbleMaterial();
  const neonPinkMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff2a85).multiplyScalar(1.6),
    toneMapped: false,
  });
  const neonCyanMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x00f5ff).multiplyScalar(1.55),
    toneMapped: false,
  });
  const neonGoldMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffbe0b).multiplyScalar(1.45),
    toneMapped: false,
  });
  const neonVioletMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xb45eff).multiplyScalar(1.45),
    toneMapped: false,
  });
  const edgeCyanMat = new THREE.LineBasicMaterial({ color: VAPOR_PALETTE.neonCyan });
  const edgeGoldMat = new THREE.LineBasicMaterial({ color: VAPOR_PALETTE.neonGold });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe6f2ff,
    emissive: 0x3b1566,
    emissiveIntensity: 0.3,
    roughness: 0.14,
    metalness: 0.92,
  });
  const checkerMat = new THREE.MeshStandardMaterial({
    map: textures.checkerMarble,
    roughness: 0.28,
    metalness: 0.18,
  });
  const animeMats = animePixelTextures.map(
    (tex) => new THREE.MeshBasicMaterial({ map: tex, color: 0xebe6f4, side: THREE.DoubleSide })
  );
  materials.push(
    marbleMat,
    neonPinkMat,
    neonCyanMat,
    neonGoldMat,
    neonVioletMat,
    edgeCyanMat,
    edgeGoldMat,
    chromeMat,
    checkerMat,
    ...animeMats
  );

  /* ---- 2. Grand Center Plaza + "pppopipupu" Hero Monument ---- */
  const plazaBaseGeo = new THREE.BoxGeometry(76, 2.0, 62);
  const plazaStepGeo = new THREE.BoxGeometry(64, 1.6, 50);
  const plazaRimGeo = new THREE.BoxGeometry(77.5, 0.42, 63.5);
  geometries.push(plazaBaseGeo, plazaStepGeo, plazaRimGeo);

  const plazaBase = new THREE.Mesh(plazaBaseGeo, checkerMat);
  plazaBase.position.set(0, 1.0, 0);
  const plazaStep = new THREE.Mesh(plazaStepGeo, checkerMat);
  plazaStep.position.set(0, 2.8, 0);
  const plazaRim = new THREE.Mesh(plazaRimGeo, neonCyanMat);
  plazaRim.position.set(0, 2.05, 0);
  group.add(plazaBase, plazaStep, plazaRim);

  // Six classical fluted marble columns framing the central plaza
  const colPositions: Array<[number, number]> = [
    [-29, -22], [29, -22], [-29, 22], [29, 22], [-29, 0], [29, 0],
  ];
  for (const [cx, cz] of colPositions) {
    const col = createFlutedColumn(geometries, marbleMat, neonPinkMat, 17, 1.35);
    col.position.set(cx, 3.6, cz);
    group.add(col);
  }

  // Tiered glowing vaporwave basin fountain in front of the monument
  const basinGeo = new THREE.CylinderGeometry(8.5, 9.8, 1.4, 24);
  const waterDiscGeo = new THREE.CircleGeometry(8.1, 24);
  waterDiscGeo.rotateX(-Math.PI / 2);
  const jetRingGeo = new THREE.TorusGeometry(4.2, 0.22, 8, 32);
  jetRingGeo.rotateX(Math.PI / 2);
  geometries.push(basinGeo, waterDiscGeo, jetRingGeo);

  const fountain = new THREE.Group();
  fountain.position.set(0, 3.6, 16);
  const basin = new THREE.Mesh(basinGeo, marbleMat);
  basin.position.y = 0.7;
  const waterDisc = new THREE.Mesh(waterDiscGeo, neonCyanMat);
  waterDisc.position.y = 1.45;
  const jetRing = new THREE.Mesh(jetRingGeo, neonPinkMat);
  jetRing.position.y = 2.6;
  fountain.add(basin, waterDisc, jetRing);
  group.add(fountain);

  // Centerpiece "pppopipupu" Monument with fictional Japanese Gojuon on top
  const centerMonument = new THREE.Group();
  centerMonument.position.set(0, 24.5, -2);
  centerMonument.name = "vaporwave-center-monument";

  const signW = 54;
  const signH = 20.25;
  const signGeo = new THREE.PlaneGeometry(signW, signH);
  geometries.push(signGeo);
  const signMat = new THREE.MeshBasicMaterial({
    map: textures.centerSign,
    color: 0xeeeaf5,
    transparent: true,
    side: THREE.DoubleSide,
  });
  materials.push(signMat);

  const frontSign = new THREE.Mesh(signGeo, signMat);
  frontSign.position.z = 0.85;
  const backSign = new THREE.Mesh(signGeo, signMat);
  backSign.position.z = -0.85;
  backSign.rotation.y = Math.PI;
  centerMonument.add(frontSign, backSign);

  const frameBoxGeo = new THREE.BoxGeometry(signW + 1.8, signH + 1.8, 1.5);
  const frameEdgeGeo = new THREE.EdgesGeometry(frameBoxGeo);
  geometries.push(frameBoxGeo, frameEdgeGeo);
  centerMonument.add(new THREE.LineSegments(frameEdgeGeo, edgeCyanMat));

  const halo1Geo = new THREE.TorusGeometry(17.5, 0.36, 12, 72);
  const halo2Geo = new THREE.TorusGeometry(21.0, 0.26, 12, 72);
  geometries.push(halo1Geo, halo2Geo);
  const halo1 = new THREE.Mesh(halo1Geo, neonPinkMat);
  halo1.position.z = -2.6;
  const halo2 = new THREE.Mesh(halo2Geo, neonCyanMat);
  halo2.position.z = -3.1;
  centerMonument.add(halo1, halo2);

  const pylonGeo = new THREE.CylinderGeometry(1.0, 1.5, 14.0, 8);
  geometries.push(pylonGeo);
  const leftPylon = new THREE.Mesh(pylonGeo, chromeMat);
  leftPylon.position.set(-18, -15.0, 0);
  const rightPylon = new THREE.Mesh(pylonGeo, chromeMat);
  rightPylon.position.set(18, -15.0, 0);
  centerMonument.add(leftPylon, rightPylon);
  group.add(centerMonument);

  /* ---- 3. Boulevard Neon Torii Gates Leading to the Distant Beach & Glowing Pools ---- */
  for (const [tz, isCyan] of [
    [-64, false], [-128, true], [-192, false], [-256, true], [-320, false],
  ] as const) {
    const gate = createNeonToriiGate(
      geometries,
      marbleMat,
      isCyan ? neonCyanMat : neonPinkMat,
      32,
      21
    );
    gate.position.set(0, 0, tz);
    group.add(gate);
  }

  /* ---- 4. Sculpted Classical Marble Busts, Floppy Disks, CRT PCs, Vending & Cassettes ---- */
  const bustLocations: Array<[number, number, number]> = [
    [-26, -38, 0.35], [26, -38, -0.35], [-26, 44, 0.25], [26, 44, -0.25],
    [-60, -34, 0.65], [60, -34, -0.65], [-26, -152, 0.3], [26, -152, -0.3],
    [-60, -120, 0.55], [60, -120, -0.55],
  ];
  for (const [bx, bz, rotY] of bustLocations) {
    const col = createFlutedColumn(geometries, marbleMat, neonCyanMat, 9.0, 1.55);
    col.position.set(bx, 0, bz);
    const bust = createSculptedMarbleBust(geometries, marbleMat, neonPinkMat);
    bust.position.set(bx, 10.6, bz);
    bust.rotation.y = rotY;
    bust.scale.setScalar(1.55);
    group.add(col, bust);
  }

  const floppySpecs: Array<[number, number, number, number, number]> = [
    [-60, 20, -34, 0x3a0ca3, VAPOR_PALETTE.neonCyan],
    [60, 20, -34, 0xe82d88, VAPOR_PALETTE.neonGold],
    [-46, 22, 62, 0x00b4d8, VAPOR_PALETTE.neonPink],
    [46, 22, 62, 0x7209b7, VAPOR_PALETTE.neonMint],
    [-60, 22, -120, 0xe82d88, VAPOR_PALETTE.neonCyan],
    [60, 22, -120, 0x240046, VAPOR_PALETTE.neonGold],
  ];
  for (let i = 0; i < floppySpecs.length; i++) {
    const [fx, fy, fz, bodyCol, accCol] = floppySpecs[i];
    const floppy = createFloppyDisk(geometries, materials, bodyCol, accCol);
    floppy.position.set(fx, fy, fz);
    floppy.scale.setScalar(1.55);
    group.add(floppy);
    spinRelics.push({
      obj: floppy,
      baseY: fy,
      rotSpeedY: 0.55 * (i % 2 === 0 ? 1 : -1),
      rotSpeedX: 0.14,
      bobAmp: 2.0,
      phase: i * 1.3,
    });
  }

  const crtSpots: Array<[number, number, number, number]> = [
    [-33, 24, 0.5, 0x12d8ec], [33, 24, -0.5, 0xe82d88],
    [-32, -88, 0.4, 0x5eead4], [32, -88, -0.4, 0xebad1c],
    [-32, -206, 0.35, 0x12d8ec], [32, -206, -0.35, 0xe82d88],
  ];
  for (const [cx, cz, ry, scol] of crtSpots) {
    const stack = createRetroPcWorkstation(geometries, materials, scol);
    stack.position.set(cx, 0, cz);
    stack.rotation.y = ry;
    group.add(stack);
  }

  const vendingGeo = new THREE.BoxGeometry(4.8, 8.6, 3.6);
  geometries.push(vendingGeo);
  const vendingBodyMat = new THREE.MeshStandardMaterial({
    color: 0x240046,
    emissive: 0x2c0954,
    emissiveIntensity: 0.32,
    roughness: 0.38,
  });
  const vendingFrontMat = new THREE.MeshBasicMaterial({ map: textures.vendingFront, color: 0xeae5f2 });
  materials.push(vendingBodyMat, vendingFrontMat);
  const vendingMats = [
    vendingBodyMat, vendingBodyMat, vendingBodyMat,
    vendingBodyMat, vendingFrontMat, vendingBodyMat,
  ];
  for (const [vx, vz, ry] of [
    [-36, -12, Math.PI * 0.5], [36, -12, -Math.PI * 0.5],
    [-28, -106, Math.PI * 0.42], [28, -106, -Math.PI * 0.42],
    [-28, -220, Math.PI * 0.42], [28, -220, -Math.PI * 0.42],
  ] as const) {
    const vm = new THREE.Mesh(vendingGeo, vendingMats);
    vm.position.set(vx, 4.3, vz);
    vm.rotation.y = ry;
    group.add(vm);
  }

  // Giant Cassette Tape Sculptures with spinning 3D tape reels
  const cassetteGeo = new THREE.BoxGeometry(14.0, 8.8, 1.8);
  const reelGeo = new THREE.TorusGeometry(1.45, 0.32, 8, 12);
  geometries.push(cassetteGeo, reelGeo);
  const cassetteFaceMat = new THREE.MeshBasicMaterial({ map: textures.cassetteFace, color: 0xebe6f4 });
  materials.push(cassetteFaceMat);
  const cassetteMats = [
    neonCyanMat, neonCyanMat, neonPinkMat, neonPinkMat, cassetteFaceMat, cassetteFaceMat,
  ];
  for (const [idx, [kx, ky, kz, ry]] of ([
    [-60, 14, 46, 0.45], [60, 14, 46, -0.45],
    [-60, 14, -220, 0.35], [60, 14, -220, -0.35],
  ] as const).entries()) {
    const tape = new THREE.Group();
    tape.add(new THREE.Mesh(cassetteGeo, cassetteMats));
    const rLeft = new THREE.Mesh(reelGeo, neonGoldMat);
    rLeft.position.set(-2.6, -0.7, 1.0);
    const rRight = new THREE.Mesh(reelGeo, neonGoldMat);
    rRight.position.set(2.6, -0.7, 1.0);
    tape.add(rLeft, rRight);
    cassetteReels.push(rLeft, rRight);
    tape.position.set(kx, ky, kz);
    tape.rotation.y = ry;
    group.add(tape);
    spinRelics.push({
      obj: tape,
      baseY: ky,
      rotSpeedY: 0.28 * (idx % 2 === 0 ? 1 : -1),
      rotSpeedX: 0.05,
      bobAmp: 1.4,
      phase: idx * 1.9 + 0.5,
    });
  }

  // Floating Chrome Torus Knots, Wireframe Octahedra & Pyramids
  const knotGeo = new THREE.TorusKnotGeometry(4.4, 1.2, 72, 12);
  const octGeo = new THREE.OctahedronGeometry(5.6, 0);
  const octWireGeo = new THREE.EdgesGeometry(octGeo);
  const pyrGeo = new THREE.ConeGeometry(5.8, 9.2, 4);
  const pyrWireGeo = new THREE.EdgesGeometry(pyrGeo);
  geometries.push(knotGeo, octGeo, octWireGeo, pyrGeo, pyrWireGeo);

  for (const [idx, [rx, ry, rz]] of ([
    [-44, 30, -6], [44, 30, -6], [-28, 32, -98], [28, 32, -98], [-30, 34, -206], [30, 34, -206],
  ] as const).entries()) {
    const relic = new THREE.Group();
    if (idx < 2) {
      relic.add(new THREE.Mesh(knotGeo, chromeMat));
    } else if (idx % 2 === 0) {
      relic.add(new THREE.Mesh(octGeo, neonVioletMat));
      relic.add(new THREE.LineSegments(octWireGeo, edgeCyanMat));
    } else {
      relic.add(new THREE.Mesh(pyrGeo, neonPinkMat));
      relic.add(new THREE.LineSegments(pyrWireGeo, edgeGoldMat));
    }
    relic.position.set(rx, ry, rz);
    group.add(relic);
    spinRelics.push({
      obj: relic,
      baseY: ry,
      rotSpeedY: 0.65 * (idx % 2 === 0 ? 1 : -1),
      rotSpeedX: 0.24,
      bobAmp: 2.2,
      phase: idx * 1.45,
    });
  }

  /* ---- 5. Street-Level & Floating 32x32 Japanese Anime Pixel Art Standees ---- */
  const standeeGeo = new THREE.PlaneGeometry(11.6, 14.5);
  const standeeBaseGeo = new THREE.BoxGeometry(12.4, 1.0, 2.6);
  geometries.push(standeeGeo, standeeBaseGeo);

  const animeStandeeSpots: Array<[number, number, number, number, boolean]> = [
    [-34, 8.6, 36, 0.32, false], [34, 8.6, 36, -0.32, false],
    [-27, 8.6, -64, 0.24, false], [27, 8.6, -64, -0.24, false],
    [-27, 8.6, -124, 0.2, false], [27, 8.6, -124, -0.2, false],
    [-27, 8.6, -184, 0.18, false], [27, 8.6, -184, -0.18, false],
    [-27, 8.6, -244, 0.16, false], [27, 8.6, -244, -0.16, false],
    [-46, 28, -82, 0.38, true], [46, 28, -82, -0.38, true],
    [-46, 28, -160, 0.28, true], [46, 28, -160, -0.28, true],
    [-44, 27, -230, 0.24, true], [44, 27, -230, -0.24, true],
  ];

  for (let i = 0; i < animeStandeeSpots.length; i++) {
    const [ax, ay, az, ry, floating] = animeStandeeSpots[i];
    const holder = new THREE.Group();
    holder.position.set(ax, ay, az);
    holder.rotation.y = ry;
    holder.add(new THREE.Mesh(standeeGeo, animeMats[i % animeMats.length]));

    if (!floating) {
      const standBase = new THREE.Mesh(standeeBaseGeo, i % 2 === 0 ? neonCyanMat : neonPinkMat);
      standBase.position.y = -7.7;
      holder.add(standBase);
    } else {
      spinRelics.push({
        obj: holder,
        baseY: ay,
        rotSpeedY: 0.24 * (i % 2 === 0 ? 1 : -1),
        rotSpeedX: 0,
        bobAmp: 1.9,
        phase: i * 0.85,
      });
    }
    group.add(holder);
  }

  return {
    group,
    centerMonument,
    update: (time: number, pulseBoost: number) => {
      groundMat.uniforms.uTime.value = time;
      groundMat.uniforms.uPulse.value = pulseBoost;
      marbleMat.uniforms.uTime.value = time;

      centerMonument.position.y = 24.5 + Math.sin(time * 1.35) * 1.25;
      halo1.rotation.z = time * (0.45 + pulseBoost * 1.4);
      halo1.rotation.x = Math.sin(time * 0.6) * 0.25;
      halo2.rotation.z = -time * (0.32 + pulseBoost * 1.1);
      halo2.rotation.y = Math.cos(time * 0.5) * 0.28;

      const fScale = 0.92 + Math.sin(time * 3.8) * 0.1 + pulseBoost * 0.25;
      jetRing.scale.set(fScale, 1, fScale);
      jetRing.position.y = 2.4 + Math.sin(time * 4.2) * 0.45;

      for (const reel of cassetteReels) {
        reel.rotation.z = time * 2.8;
      }

      for (const item of spinRelics) {
        item.obj.position.y = item.baseY + Math.sin(time * 1.2 + item.phase) * item.bobAmp;
        item.obj.rotation.y += item.rotSpeedY * 0.016;
        if (item.rotSpeedX !== 0) {
          item.obj.rotation.x = Math.sin(time * 0.8 + item.phase) * item.rotSpeedX;
        }
      }
    },
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
