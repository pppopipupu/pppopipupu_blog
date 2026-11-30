import * as THREE from "three";
import { VAPOR_PALETTE, createSeededRandom } from "./vaporwavePalette";

export interface VaporwaveMotionSystem {
  group: THREE.Group;
  update: (time: number, delta: number) => void;
  dispose: () => void;
}

interface HoverCarNode {
  group: THREE.Group;
  axis: "x" | "z";
  lane: number;
  altitude: number;
  speed: number;
  offset: number;
  span: number;
  bobPhase: number;
}

interface DolphinNode {
  group: THREE.Group;
  splashRing: THREE.Mesh;
  origin: THREE.Vector3;
  phase: number;
  radius: number;
}

interface LanternNode {
  mesh: THREE.Group;
  baseX: number;
  baseZ: number;
  speedY: number;
  phase: number;
  minY: number;
  maxY: number;
}

function createHoverCoupe(
  geometries: THREE.BufferGeometry[],
  bodyMat: THREE.Material,
  glassMat: THREE.Material,
  tailMat: THREE.Material,
  headMat: THREE.Material
): THREE.Group {
  const car = new THREE.Group();
  const chassisGeo = new THREE.BoxGeometry(2.6, 0.75, 5.8);
  const cabinGeo = new THREE.BoxGeometry(2.1, 0.62, 2.8);
  const tailGeo = new THREE.BoxGeometry(2.3, 0.24, 0.2);
  const headGeo = new THREE.BoxGeometry(2.2, 0.22, 0.2);
  const thrusterGeo = new THREE.CylinderGeometry(0.42, 0.55, 0.25, 8);
  geometries.push(chassisGeo, cabinGeo, tailGeo, headGeo, thrusterGeo);

  const chassis = new THREE.Mesh(chassisGeo, bodyMat);
  const cabin = new THREE.Mesh(cabinGeo, glassMat);
  cabin.position.set(0, 0.62, -0.35);
  const tail = new THREE.Mesh(tailGeo, tailMat);
  tail.position.set(0, 0.12, -2.92);
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.set(0, 0.08, 2.92);

  for (const tx of [-0.95, 0.95]) {
    for (const tz of [-1.8, 1.8]) {
      const th = new THREE.Mesh(thrusterGeo, headMat);
      th.position.set(tx, -0.45, tz);
      car.add(th);
    }
  }
  car.add(chassis, cabin, tail, head);
  return car;
}

function createNeonDolphin(
  geometries: THREE.BufferGeometry[],
  mat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const bodyGeo = new THREE.CapsuleGeometry(0.85, 3.8, 6, 12);
  bodyGeo.rotateX(Math.PI / 2);
  const snoutGeo = new THREE.ConeGeometry(0.42, 1.55, 8);
  snoutGeo.rotateX(Math.PI / 2);
  const dorsalGeo = new THREE.ConeGeometry(0.52, 1.5, 4);
  const tailGeo = new THREE.BoxGeometry(2.5, 0.25, 1.15);
  geometries.push(bodyGeo, snoutGeo, dorsalGeo, tailGeo);

  const body = new THREE.Mesh(bodyGeo, mat);
  const snout = new THREE.Mesh(snoutGeo, mat);
  snout.position.set(0, -0.12, 2.75);
  const dorsal = new THREE.Mesh(dorsalGeo, mat);
  dorsal.position.set(0, 1.1, -0.25);
  dorsal.rotation.x = -0.35;
  const tail = new THREE.Mesh(tailGeo, mat);
  tail.position.set(0, 0, -2.75);
  g.add(body, snout, dorsal, tail);
  return g;
}

/**
 * Brings the Vaporwave 3D City to life with rich continuous motion:
 * - Multi-car Elevated Neon Monorail Train gliding along the city viaduct loop
 * - Multi-altitude Hovering Synthwave Sports Coupes cruising street & sky lanes
 * - Leaping 3D Neon Dolphins with animated turquoise splash ripples at the waterfront
 * - Drifting Holographic Sky Lanterns & Rising Ambient Neon Sparkle Particles
 */
export function createVaporwaveMotionAndLife(
  monorailRadiusX: number,
  monorailRadiusZ: number,
  monorailHeight: number
): VaporwaveMotionSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const hoverCars: HoverCarNode[] = [];
  const dolphins: DolphinNode[] = [];
  const lanterns: LanternNode[] = [];

  const bodyDarkMat = new THREE.MeshStandardMaterial({
    color: 0x26104a,
    roughness: 0.26,
    metalness: 0.78,
  });
  const glassCyanMat = new THREE.MeshStandardMaterial({
    color: 0x16d6e8,
    emissive: 0x0c6678,
    emissiveIntensity: 0.5,
    roughness: 0.15,
    metalness: 0.6,
  });
  const neonPinkMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff2a85).multiplyScalar(1.65),
    toneMapped: false,
  });
  const neonCyanMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x00f5ff).multiplyScalar(1.6),
    toneMapped: false,
  });
  const neonGoldMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffbe0b).multiplyScalar(1.5),
    toneMapped: false,
  });
  const trainShellMat = new THREE.MeshStandardMaterial({
    color: 0xede6f8,
    emissive: 0x2a104c,
    emissiveIntensity: 0.26,
    roughness: 0.25,
    metalness: 0.65,
  });
  materials.push(bodyDarkMat, glassCyanMat, neonPinkMat, neonCyanMat, neonGoldMat, trainShellMat);

  /* ---- 1. Elevated 5-Car Neon Monorail Train ---- */
  const trainCarGeo = new THREE.BoxGeometry(3.8, 3.2, 11.2);
  const trainWindowGeo = new THREE.BoxGeometry(3.96, 1.05, 9.2);
  const trainStripeGeo = new THREE.BoxGeometry(3.98, 0.35, 11.3);
  geometries.push(trainCarGeo, trainWindowGeo, trainStripeGeo);

  const trainCars: THREE.Group[] = [];
  const carCount = 5;
  for (let i = 0; i < carCount; i++) {
    const car = new THREE.Group();
    car.add(new THREE.Mesh(trainCarGeo, trainShellMat));
    const win = new THREE.Mesh(trainWindowGeo, neonCyanMat);
    win.position.y = 0.45;
    const stripe = new THREE.Mesh(trainStripeGeo, neonPinkMat);
    stripe.position.y = -0.65;
    car.add(win, stripe);
    group.add(car);
    trainCars.push(car);
  }

  const tmpPos = new THREE.Vector3();
  const tmpNext = new THREE.Vector3();
  const evalMonorailPos = (u: number, out: THREE.Vector3) => {
    const a = u * Math.PI * 2;
    out.set(
      Math.cos(a) * monorailRadiusX,
      monorailHeight + 2.75,
      Math.sin(a) * monorailRadiusZ - 30
    );
  };

  /* ---- 2. Multi-Altitude Hovering Synthwave Sports Coupes ---- */
  const rand = createSeededRandom(42098);
  const carCountTotal = 22;
  for (let i = 0; i < carCountTotal; i++) {
    const isZ = i < 14;
    const isHigh = i % 3 === 0;
    const zLanes = [-13.5, -7.5, 7.5, 13.5];
    const xLanes = [-12, 12, -108, 108, -190];
    const lane = isZ ? zLanes[i % zLanes.length] : xLanes[i % xLanes.length];
    const altitude = isHigh ? 36 + (i % 4) * 14 : 1.5;
    const dir = i % 2 === 0 ? -1 : 1;

    const coupe = createHoverCoupe(
      geometries,
      bodyDarkMat,
      glassCyanMat,
      i % 2 === 0 ? neonPinkMat : neonGoldMat,
      neonCyanMat
    );
    if (isZ) {
      coupe.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      coupe.rotation.y = dir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
    }
    group.add(coupe);
    hoverCars.push({
      group: coupe,
      axis: isZ ? "z" : "x",
      lane,
      altitude,
      speed: (32 + (i % 5) * 12) * dir,
      offset: rand() * 560,
      span: isZ ? 560 : 620,
      bobPhase: rand() * Math.PI * 2,
    });
  }

  /* ---- 3. Leaping 3D Neon Dolphins with Animated Splash Rings ---- */
  const splashGeo = new THREE.RingGeometry(1.2, 2.2, 24);
  splashGeo.rotateX(-Math.PI / 2);
  geometries.push(splashGeo);

  const dolphinSpecs: Array<[number, number, number, number]> = [
    [-22, 9.5, -286, 0.0],
    [22, 9.5, -286, Math.PI],
    [0, 11.0, -304, Math.PI * 0.5],
    [-76, 10.0, -296, 1.2],
    [76, 10.0, -296, 4.1],
    [0, 9.5, -268, 2.4],
  ];
  for (let i = 0; i < dolphinSpecs.length; i++) {
    const [dx, dy, dz, phase] = dolphinSpecs[i];
    const dGroup = createNeonDolphin(geometries, i % 2 === 0 ? neonCyanMat : neonPinkMat);
    dGroup.position.set(dx, dy, dz);
    const splashMat = new THREE.MeshBasicMaterial({
      color: VAPOR_PALETTE.neonCyan,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    materials.push(splashMat);
    const splashRing = new THREE.Mesh(splashGeo, splashMat);
    splashRing.position.set(dx, 0.35, dz);
    group.add(dGroup, splashRing);
    dolphins.push({
      group: dGroup,
      splashRing,
      origin: new THREE.Vector3(dx, dy, dz),
      phase,
      radius: 8.5,
    });
  }

  /* ---- 4. Rising Holographic Vaporwave Lanterns ---- */
  const lanternBodyGeo = new THREE.CylinderGeometry(1.1, 0.9, 2.4, 6);
  const lanternCapGeo = new THREE.CylinderGeometry(1.25, 1.25, 0.25, 6);
  geometries.push(lanternBodyGeo, lanternCapGeo);

  for (let i = 0; i < 24; i++) {
    const lGroup = new THREE.Group();
    lGroup.add(new THREE.Mesh(lanternBodyGeo, i % 3 === 0 ? neonPinkMat : i % 3 === 1 ? neonCyanMat : neonGoldMat));
    const capTop = new THREE.Mesh(lanternCapGeo, bodyDarkMat);
    capTop.position.y = 1.25;
    const capBot = new THREE.Mesh(lanternCapGeo, bodyDarkMat);
    capBot.position.y = -1.25;
    lGroup.add(capTop, capBot);

    const bx = (rand() - 0.5) * 320;
    const bz = -240 + rand() * 340;
    lGroup.position.set(bx, 18 + rand() * 85, bz);
    group.add(lGroup);
    lanterns.push({
      mesh: lGroup,
      baseX: bx,
      baseZ: bz,
      speedY: 2.2 + rand() * 2.4,
      phase: rand() * Math.PI * 2,
      minY: 14,
      maxY: 135,
    });
  }

  /* ---- 5. Ambient Rising Neon Sparkle Particles ---- */
  const particleCount = 340;
  const pPositions = new Float32Array(particleCount * 3);
  const pColors = new Float32Array(particleCount * 3);
  const pSpeeds = new Float32Array(particleCount);
  const colPink = new THREE.Color(VAPOR_PALETTE.neonPink);
  const colCyan = new THREE.Color(VAPOR_PALETTE.neonCyan);
  const colGold = new THREE.Color(VAPOR_PALETTE.neonGold);

  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (rand() - 0.5) * 440;
    pPositions[i * 3 + 1] = 2 + rand() * 145;
    pPositions[i * 3 + 2] = -290 + rand() * 440;
    pSpeeds[i] = 2.6 + rand() * 5.2;
    const c = i % 3 === 0 ? colPink : i % 3 === 1 ? colCyan : colGold;
    pColors[i * 3] = c.r;
    pColors[i * 3 + 1] = c.g;
    pColors[i * 3 + 2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));
  const pMat = new THREE.PointsMaterial({
    size: 1.65,
    vertexColors: true,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });
  geometries.push(pGeo);
  materials.push(pMat);
  const particles = new THREE.Points(pGeo, pMat);
  group.add(particles);

  return {
    group,
    update: (time: number, delta: number) => {
      // 1. Advance 5-car monorail smoothly along elliptical loop
      const baseU = (time * 0.036) % 1;
      for (let i = 0; i < trainCars.length; i++) {
        const u = (baseU - i * 0.0155 + 1) % 1;
        const uNext = (u + 0.004) % 1;
        evalMonorailPos(u, tmpPos);
        evalMonorailPos(uNext, tmpNext);
        trainCars[i].position.copy(tmpPos);
        trainCars[i].lookAt(tmpNext);
      }

      // 2. Advance multi-altitude hovering sports coupes
      for (const car of hoverCars) {
        const half = car.span * 0.5;
        const pos = (((time * car.speed + car.offset) % car.span) + car.span) % car.span - half;
        const bob = Math.sin(time * 2.8 + car.bobPhase) * 0.35;
        if (car.axis === "z") {
          car.group.position.set(car.lane, car.altitude + bob, pos - 24);
        } else {
          car.group.position.set(pos, car.altitude + bob, car.lane);
        }
      }

      // 3. Animate leaping dolphins & splash rings
      for (const d of dolphins) {
        const a = time * 1.35 + d.phase;
        d.group.position.set(
          d.origin.x + Math.cos(a) * d.radius * 0.45,
          d.origin.y + Math.sin(a) * 6.5,
          d.origin.z + Math.cos(a) * d.radius
        );
        d.group.rotation.x = -Math.cos(a) * 0.72;
        d.group.rotation.y = Math.sin(a) * 0.22;

        const rPhase = (time * 0.8 + d.phase) % 1;
        const sc = 0.6 + rPhase * 3.4;
        d.splashRing.scale.set(sc, sc, 1);
        const rMat = d.splashRing.material as THREE.MeshBasicMaterial;
        rMat.opacity = (1 - rPhase) * 0.52;
      }

      // 4. Drift holographic lanterns upward with gentle sway
      for (const l of lanterns) {
        let ny = l.mesh.position.y + l.speedY * delta;
        if (ny > l.maxY) ny = l.minY;
        l.mesh.position.set(
          l.baseX + Math.sin(time * 0.6 + l.phase) * 3.5,
          ny,
          l.baseZ + Math.cos(time * 0.55 + l.phase) * 3.5
        );
        l.mesh.rotation.y = time * 0.5 + l.phase;
      }

      // 5. Rise ambient sparkle particles
      const attr = pGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        let py = arr[i * 3 + 1] + pSpeeds[i] * delta;
        if (py > 148) py = 2;
        arr[i * 3 + 1] = py;
      }
      attr.needsUpdate = true;
    },
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
