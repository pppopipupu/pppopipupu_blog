import * as THREE from "three";
import type { TerrariaTextureBundle } from "./terrariaTextures";

export interface TerrariaAnimatedHandles {
  torches: THREE.Mesh[];
  campfires: THREE.Group[];
  pylonCrystal: THREE.Mesh | null;
  slime: THREE.Group | null;
  gears: THREE.Mesh[];
  npcs: Array<{ group: THREE.Group; baseY: number; phase: number }>;
}

export interface TerrariaAssetFactory {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  animated: TerrariaAnimatedHandles;
  createTable: (colorHex?: number) => THREE.Group;
  createChair: (facingDir?: number, colorHex?: number) => THREE.Group;
  createDoor: () => THREE.Group;
  createChest: (gold?: boolean) => THREE.Group;
  createTorch: (blue?: boolean) => THREE.Group;
  createCampfire: () => THREE.Group;
  createFurnace: () => THREE.Group;
  createAnvil: () => THREE.Group;
  createBed: () => THREE.Group;
  createExtractinator: () => THREE.Group;
  createForestPylon: () => THREE.Group;
  createPottedSakura: () => THREE.Group;
  createStandingLamp: () => THREE.Group;
  createStatue: () => THREE.Group;
  createNpc: (opts: {
    name: string;
    skin: number;
    hair: number;
    shirt: number;
    pants: number;
    hat?: "cap" | "wizard" | "turban" | "skull" | "nurse" | "explorer" | "santa" | "none";
    hatColor?: number;
    hasStaff?: boolean;
    staffColor?: number;
    hasWings?: boolean;
  }) => THREE.Group;
  createPinkSlime: () => THREE.Group;
  dispose: () => void;
}

export function createTerrariaAssetFactory(textures: TerrariaTextureBundle): TerrariaAssetFactory {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const animated: TerrariaAnimatedHandles = {
    torches: [],
    campfires: [],
    pylonCrystal: null,
    slime: null,
    gears: [],
    npcs: [],
  };

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const woodDarkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x6f472b, roughness: 0.82 }));
  const woodLightMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x94643f, roughness: 0.78 }));
  const ironMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x5d626e, roughness: 0.45, metalness: 0.7 }));
  const goldMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xf2c138, roughness: 0.3, metalness: 0.85 }));
  const stoneMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x8f9096, roughness: 0.85 }));
  const flameOrangeMat = trackMat(new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff9e2c).multiplyScalar(1.45), toneMapped: false }));
  const flameCyanMat = trackMat(new THREE.MeshBasicMaterial({ color: new THREE.Color(0x3cf5ff).multiplyScalar(1.45), toneMapped: false }));
  const pylonGemMat = trackMat(new THREE.MeshBasicMaterial({ color: new THREE.Color(0x52ffb8).multiplyScalar(1.4), toneMapped: false }));
  const furnaceFrontMat = trackMat(new THREE.MeshStandardMaterial({ map: textures.brickFurnace, roughness: 0.8 }));
  const brickSideMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x7a3024, roughness: 0.88 }));

  const createTable = (colorHex = 0x8a5b39) => {
    const g = new THREE.Group();
    const mat = colorHex === 0x8a5b39 ? woodLightMat : trackMat(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.78 }));
    const topGeo = trackGeo(new THREE.BoxGeometry(3.2, 0.35, 1.8));
    const legGeo = trackGeo(new THREE.BoxGeometry(0.32, 1.45, 0.32));
    const top = new THREE.Mesh(topGeo, mat);
    top.position.y = 1.55;
    g.add(top);
    for (const lx of [-1.25, 1.25]) {
      for (const lz of [-0.6, 0.6]) {
        const leg = new THREE.Mesh(legGeo, mat);
        leg.position.set(lx, 0.72, lz);
        g.add(leg);
      }
    }
    return g;
  };

  const createChair = (facingDir = 1, colorHex = 0x7b5032) => {
    const g = new THREE.Group();
    const mat = colorHex === 0x7b5032 ? woodDarkMat : trackMat(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.8 }));
    const seatGeo = trackGeo(new THREE.BoxGeometry(1.1, 0.22, 1.1));
    const backGeo = trackGeo(new THREE.BoxGeometry(0.22, 1.4, 1.1));
    const legGeo = trackGeo(new THREE.BoxGeometry(0.2, 0.95, 0.2));
    const seat = new THREE.Mesh(seatGeo, mat);
    seat.position.y = 0.95;
    const back = new THREE.Mesh(backGeo, mat);
    back.position.set(-0.45 * facingDir, 1.65, 0);
    g.add(seat, back);
    for (const lx of [-0.38, 0.38]) {
      for (const lz of [-0.38, 0.38]) {
        const leg = new THREE.Mesh(legGeo, mat);
        leg.position.set(lx, 0.47, lz);
        g.add(leg);
      }
    }
    return g;
  };

  const createDoor = () => {
    const g = new THREE.Group();
    const doorGeo = trackGeo(new THREE.BoxGeometry(0.45, 3.6, 2.2));
    const knobGeo = trackGeo(new THREE.SphereGeometry(0.14, 8, 8));
    const panel = new THREE.Mesh(doorGeo, woodDarkMat);
    panel.position.y = 1.8;
    const knob = new THREE.Mesh(knobGeo, goldMat);
    knob.position.set(0.28, 1.7, 0.5);
    g.add(panel, knob);
    return g;
  };

  const createChest = (gold = false) => {
    const g = new THREE.Group();
    const bodyGeo = trackGeo(new THREE.BoxGeometry(2.1, 1.45, 1.45));
    const latchGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.38, 0.16));
    const body = new THREE.Mesh(bodyGeo, gold ? goldMat : woodLightMat);
    body.position.y = 0.72;
    const latch = new THREE.Mesh(latchGeo, gold ? ironMat : goldMat);
    latch.position.set(0, 0.85, 0.75);
    g.add(body, latch);
    return g;
  };

  const createTorch = (blue = false) => {
    const g = new THREE.Group();
    const stickGeo = trackGeo(new THREE.BoxGeometry(0.22, 1.05, 0.22));
    const flameGeo = trackGeo(new THREE.OctahedronGeometry(0.28, 0));
    const stick = new THREE.Mesh(stickGeo, woodDarkMat);
    stick.position.y = 0.52;
    const flame = new THREE.Mesh(flameGeo, blue ? flameCyanMat : flameOrangeMat);
    flame.position.y = 1.22;
    g.add(stick, flame);
    animated.torches.push(flame);
    return g;
  };

  const createCampfire = () => {
    const g = new THREE.Group();
    const logGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.24, 2.2, 6));
    logGeo.rotateZ(Math.PI / 2);
    for (let i = 0; i < 3; i++) {
      const log = new THREE.Mesh(logGeo, woodDarkMat);
      log.position.y = 0.22;
      log.rotation.y = (i / 3) * Math.PI;
      g.add(log);
    }
    const fireGroup = new THREE.Group();
    const cone1 = trackGeo(new THREE.ConeGeometry(0.72, 1.65, 5));
    const cone2 = trackGeo(new THREE.ConeGeometry(0.45, 1.25, 5));
    const f1 = new THREE.Mesh(cone1, flameOrangeMat);
    f1.position.y = 0.95;
    const f2 = new THREE.Mesh(cone2, trackMat(new THREE.MeshBasicMaterial({ color: 0xfff08a, toneMapped: false })));
    f2.position.set(0.18, 0.78, 0.15);
    fireGroup.add(f1, f2);
    g.add(fireGroup);
    animated.campfires.push(fireGroup);
    return g;
  };

  const createFurnace = () => {
    const g = new THREE.Group();
    const boxGeo = trackGeo(new THREE.BoxGeometry(2.8, 2.1, 1.9));
    const mesh = new THREE.Mesh(boxGeo, [
      brickSideMat, brickSideMat, brickSideMat, brickSideMat, furnaceFrontMat, brickSideMat,
    ]);
    mesh.position.y = 1.05;
    g.add(mesh);
    return g;
  };

  const createAnvil = () => {
    const g = new THREE.Group();
    const baseGeo = trackGeo(new THREE.BoxGeometry(1.5, 0.55, 0.95));
    const topGeo = trackGeo(new THREE.BoxGeometry(2.2, 0.5, 1.05));
    const base = new THREE.Mesh(baseGeo, ironMat);
    base.position.y = 0.28;
    const top = new THREE.Mesh(topGeo, ironMat);
    top.position.y = 0.8;
    g.add(base, top);
    return g;
  };

  const createBed = () => {
    const g = new THREE.Group();
    const frameGeo = trackGeo(new THREE.BoxGeometry(3.8, 0.65, 1.9));
    const blanketGeo = trackGeo(new THREE.BoxGeometry(2.8, 0.35, 1.75));
    const pillowGeo = trackGeo(new THREE.BoxGeometry(0.75, 0.32, 1.4));
    const redMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb82828, roughness: 0.85 }));
    const whiteMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xebe6df, roughness: 0.85 }));
    const frame = new THREE.Mesh(frameGeo, woodDarkMat);
    frame.position.y = 0.45;
    const blanket = new THREE.Mesh(blanketGeo, redMat);
    blanket.position.set(-0.35, 0.9, 0);
    const pillow = new THREE.Mesh(pillowGeo, whiteMat);
    pillow.position.set(1.3, 0.92, 0);
    g.add(frame, blanket, pillow);
    return g;
  };

  const createExtractinator = () => {
    const g = new THREE.Group();
    const baseGeo = trackGeo(new THREE.BoxGeometry(2.6, 1.6, 1.6));
    const gearGeo = trackGeo(new THREE.CylinderGeometry(0.95, 0.95, 0.35, 8));
    gearGeo.rotateX(Math.PI / 2);
    const copperMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97d2b, roughness: 0.4, metalness: 0.7 }));
    const base = new THREE.Mesh(baseGeo, ironMat);
    base.position.y = 0.8;
    const gear = new THREE.Mesh(gearGeo, copperMat);
    gear.position.set(-0.4, 2.2, 0);
    g.add(base, gear);
    animated.gears.push(gear);
    return g;
  };

  const createForestPylon = () => {
    const g = new THREE.Group();
    const pedGeo = trackGeo(new THREE.CylinderGeometry(1.1, 1.45, 1.1, 8));
    const leafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b8a42, roughness: 0.75 }));
    const ped = new THREE.Mesh(pedGeo, woodDarkMat);
    ped.position.y = 0.55;
    const vineGeo = trackGeo(new THREE.TorusGeometry(1.15, 0.22, 6, 14));
    vineGeo.rotateX(Math.PI / 2);
    const vine = new THREE.Mesh(vineGeo, leafMat);
    vine.position.y = 1.05;
    const crystalGeo = trackGeo(new THREE.OctahedronGeometry(1.05, 0));
    crystalGeo.scale(0.85, 1.45, 0.85);
    const crystal = new THREE.Mesh(crystalGeo, pylonGemMat);
    crystal.position.y = 3.2;
    g.add(ped, vine, crystal);
    animated.pylonCrystal = crystal;
    return g;
  };

  const createPottedSakura = () => {
    const g = new THREE.Group();
    const potGeo = trackGeo(new THREE.CylinderGeometry(0.9, 0.65, 1.2, 8));
    const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.2, 0.3, 3.0, 6));
    const blossomGeo = trackGeo(new THREE.DodecahedronGeometry(1.15, 0));
    const potMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x9c4c38, roughness: 0.8 }));
    const sakuraMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6689e, emissive: 0x4a122e, emissiveIntensity: 0.35, roughness: 0.7 }));
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.position.y = 0.6;
    const trunk = new THREE.Mesh(trunkGeo, woodDarkMat);
    trunk.position.y = 2.4;
    const b1 = new THREE.Mesh(blossomGeo, sakuraMat);
    b1.position.set(0, 4.1, 0);
    const b2 = new THREE.Mesh(blossomGeo, sakuraMat);
    b2.position.set(-0.9, 3.5, 0.3);
    b2.scale.setScalar(0.75);
    const b3 = new THREE.Mesh(blossomGeo, sakuraMat);
    b3.position.set(0.95, 3.6, -0.2);
    b3.scale.setScalar(0.8);
    g.add(pot, trunk, b1, b2, b3);
    return g;
  };

  const createStandingLamp = () => {
    const g = new THREE.Group();
    const poleGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 3.1, 6));
    const bulbGeo = trackGeo(new THREE.SphereGeometry(0.45, 10, 8));
    const pole = new THREE.Mesh(poleGeo, ironMat);
    pole.position.y = 1.55;
    const bulb = new THREE.Mesh(bulbGeo, flameCyanMat);
    bulb.position.y = 3.25;
    g.add(pole, bulb);
    return g;
  };

  const createStatue = () => {
    const g = new THREE.Group();
    const baseGeo = trackGeo(new THREE.BoxGeometry(1.6, 0.5, 1.4));
    const bodyGeo = trackGeo(new THREE.BoxGeometry(0.95, 1.8, 0.75));
    const headGeo = trackGeo(new THREE.SphereGeometry(0.48, 10, 8));
    const base = new THREE.Mesh(baseGeo, stoneMat);
    base.position.y = 0.25;
    const body = new THREE.Mesh(bodyGeo, stoneMat);
    body.position.y = 1.4;
    const head = new THREE.Mesh(headGeo, stoneMat);
    head.position.y = 2.65;
    g.add(base, body, head);
    return g;
  };

  const createNpc: TerrariaAssetFactory["createNpc"] = (opts) => {
    const g = new THREE.Group();
    g.name = `terraria-npc-${opts.name}`;

    const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.skin, roughness: 0.75 }));
    const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.hair, roughness: 0.8 }));
    const shirtMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.shirt, roughness: 0.8 }));
    const pantsMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.pants, roughness: 0.85 }));

    const legGeo = trackGeo(new THREE.BoxGeometry(0.36, 1.05, 0.38));
    const torsoGeo = trackGeo(new THREE.BoxGeometry(0.92, 1.15, 0.58));
    const armGeo = trackGeo(new THREE.BoxGeometry(0.28, 0.95, 0.32));
    const headGeo = trackGeo(new THREE.BoxGeometry(0.84, 0.84, 0.84));
    const hairGeo = trackGeo(new THREE.BoxGeometry(0.92, 0.42, 0.92));

    const lLeg = new THREE.Mesh(legGeo, pantsMat);
    lLeg.position.set(-0.22, 0.52, 0);
    const rLeg = new THREE.Mesh(legGeo, pantsMat);
    rLeg.position.set(0.22, 0.52, 0);
    const torso = new THREE.Mesh(torsoGeo, shirtMat);
    torso.position.set(0, 1.62, 0);
    const lArm = new THREE.Mesh(armGeo, shirtMat);
    lArm.position.set(-0.6, 1.6, 0);
    const rArm = new THREE.Mesh(armGeo, shirtMat);
    rArm.position.set(0.6, 1.6, 0);
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.set(0, 2.62, 0);
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.set(0, 2.95, -0.04);

    // Eyes
    const eyeGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.14, 0.08));
    const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x111118 }));
    const lEye = new THREE.Mesh(eyeGeo, eyeMat);
    lEye.position.set(-0.18, 2.66, 0.42);
    const rEye = new THREE.Mesh(eyeGeo, eyeMat);
    rEye.position.set(0.18, 2.66, 0.42);

    g.add(lLeg, rLeg, torso, lArm, rArm, head, hair, lEye, rEye);

    if (opts.hat && opts.hat !== "none") {
      const hMat = trackMat(new THREE.MeshStandardMaterial({ color: opts.hatColor ?? 0x3b6cb5, roughness: 0.7 }));
      if (opts.hat === "wizard") {
        const brimGeo = trackGeo(new THREE.CylinderGeometry(0.85, 0.85, 0.12, 10));
        const coneGeo = trackGeo(new THREE.ConeGeometry(0.55, 1.25, 10));
        const brim = new THREE.Mesh(brimGeo, hMat);
        brim.position.y = 3.06;
        const cone = new THREE.Mesh(coneGeo, hMat);
        cone.position.y = 3.68;
        g.add(brim, cone);
      } else if (opts.hat === "turban" || opts.hat === "cap" || opts.hat === "explorer" || opts.hat === "santa") {
        const hatGeo = trackGeo(new THREE.BoxGeometry(1.02, 0.44, 1.02));
        const hat = new THREE.Mesh(hatGeo, hMat);
        hat.position.y = 3.16;
        g.add(hat);
      } else if (opts.hat === "nurse") {
        const capGeo = trackGeo(new THREE.BoxGeometry(0.75, 0.34, 0.4));
        const crossGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.44));
        const cap = new THREE.Mesh(capGeo, hMat);
        cap.position.set(0, 3.18, 0.12);
        const cross = new THREE.Mesh(crossGeo, trackMat(new THREE.MeshBasicMaterial({ color: 0xe62233 })));
        cross.position.set(0, 3.18, 0.14);
        g.add(cap, cross);
      } else if (opts.hat === "skull") {
        const maskGeo = trackGeo(new THREE.BoxGeometry(0.95, 0.9, 0.95));
        const hornGeo = trackGeo(new THREE.ConeGeometry(0.16, 0.65, 5));
        const mask = new THREE.Mesh(maskGeo, hMat);
        mask.position.y = 2.7;
        const h1 = new THREE.Mesh(hornGeo, hMat);
        h1.position.set(-0.48, 3.25, 0);
        h1.rotation.z = 0.45;
        const h2 = new THREE.Mesh(hornGeo, hMat);
        h2.position.set(0.48, 3.25, 0);
        h2.rotation.z = -0.45;
        g.add(mask, h1, h2);
      }
    }

    if (opts.hasStaff) {
      const rodGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 6));
      const orbGeo = trackGeo(new THREE.SphereGeometry(0.32, 10, 8));
      const rod = new THREE.Mesh(rodGeo, woodDarkMat);
      rod.position.set(0.85, 1.7, 0.25);
      const orb = new THREE.Mesh(
        orbGeo,
        trackMat(new THREE.MeshBasicMaterial({ color: new THREE.Color(opts.staffColor ?? 0x42f5ff).multiplyScalar(1.4), toneMapped: false }))
      );
      orb.position.set(0.85, 3.35, 0.25);
      g.add(rod, orb);
    }

    if (opts.hasWings) {
      const wingGeo = trackGeo(new THREE.BoxGeometry(1.6, 1.2, 0.16));
      const wingMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xb8523b, roughness: 0.6 }));
      const wL = new THREE.Mesh(wingGeo, wingMat);
      wL.position.set(-1.05, 1.85, -0.45);
      wL.rotation.y = 0.4;
      const wR = new THREE.Mesh(wingGeo, wingMat);
      wR.position.set(1.05, 1.85, -0.45);
      wR.rotation.y = -0.4;
      g.add(wL, wR);
    }

    animated.npcs.push({ group: g, baseY: 0, phase: animated.npcs.length * 1.15 });
    return g;
  };

  const createPinkSlime = () => {
    const g = new THREE.Group();
    const blobGeo = trackGeo(new THREE.SphereGeometry(0.95, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62));
    blobGeo.scale(1.15, 0.92, 1.0);
    const slimeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xff7eb9,
        emissive: 0x5c1838,
        emissiveIntensity: 0.32,
        transparent: true,
        opacity: 0.88,
        roughness: 0.22,
      })
    );
    const blob = new THREE.Mesh(blobGeo, slimeMat);
    blob.position.y = 0.25;
    const eyeGeo = trackGeo(new THREE.BoxGeometry(0.14, 0.14, 0.1));
    const eyeMat = trackMat(new THREE.MeshBasicMaterial({ color: 0x2b0a1a }));
    const e1 = new THREE.Mesh(eyeGeo, eyeMat);
    e1.position.set(-0.28, 0.55, 0.86);
    const e2 = new THREE.Mesh(eyeGeo, eyeMat);
    e2.position.set(0.28, 0.55, 0.86);
    g.add(blob, e1, e2);
    animated.slime = g;
    return g;
  };

  return {
    geometries,
    materials,
    animated,
    createTable,
    createChair,
    createDoor,
    createChest,
    createTorch,
    createCampfire,
    createFurnace,
    createAnvil,
    createBed,
    createExtractinator,
    createForestPylon,
    createPottedSakura,
    createStandingLamp,
    createStatue,
    createNpc,
    createPinkSlime,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
