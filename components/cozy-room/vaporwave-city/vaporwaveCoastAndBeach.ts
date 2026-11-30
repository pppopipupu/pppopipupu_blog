import * as THREE from "three";
import { VAPOR_PALETTE, createSeededRandom } from "./vaporwavePalette";
import {
  createGlowingCyanPoolMaterial,
  createPearlescentMarbleMaterial,
  createSynthwaveOceanMaterial,
} from "./vaporwaveShaders";

export interface VaporwaveCoastSystem {
  group: THREE.Group;
  update: (time: number) => void;
  dispose: () => void;
}

interface SwayPalmNode {
  crown: THREE.Group;
  phase: number;
  amp: number;
}

interface PoolFloatNode {
  mesh: THREE.Mesh;
  baseY: number;
  phase: number;
}

function createDetailedPalmTree(
  geometries: THREE.BufferGeometry[],
  trunkMat: THREE.Material,
  frondMat: THREE.Material,
  coconutMat: THREE.Material,
  scale: number,
  leanX: number,
  leanZ: number
): { tree: THREE.Group; crown: THREE.Group } {
  const tree = new THREE.Group();

  const segCount = 8;
  let curX = 0;
  let curY = 0;
  let curZ = 0;
  const segH = 2.5 * scale;

  for (let i = 0; i < segCount; i++) {
    const t = i / (segCount - 1);
    const rBot = (0.64 - t * 0.28) * scale;
    const rTop = (0.54 - t * 0.26) * scale;
    const geo = new THREE.CylinderGeometry(rTop, rBot, segH, 7);
    geometries.push(geo);
    const seg = new THREE.Mesh(geo, trunkMat);
    const bend = Math.pow(t, 1.5);
    const nx = leanX * bend * 4.5 * scale;
    const nz = leanZ * bend * 4.5 * scale;
    seg.position.set(nx, curY + segH * 0.5, nz);
    seg.rotation.z = -leanX * 0.16 * (0.4 + t);
    seg.rotation.x = leanZ * 0.16 * (0.4 + t);
    tree.add(seg);
    curX = nx;
    curY += segH * 0.92;
    curZ = nz;
  }

  const crown = new THREE.Group();
  crown.position.set(curX, curY, curZ);

  const cocoGeo = new THREE.SphereGeometry(0.45 * scale, 8, 8);
  geometries.push(cocoGeo);
  for (let c = 0; c < 3; c++) {
    const a = (c / 3) * Math.PI * 2;
    const coco = new THREE.Mesh(cocoGeo, coconutMat);
    coco.position.set(Math.cos(a) * 0.55 * scale, -0.35 * scale, Math.sin(a) * 0.55 * scale);
    crown.add(coco);
  }

  const frondCount = 10;
  for (let i = 0; i < frondCount; i++) {
    const angle = (i / frondCount) * Math.PI * 2 + (i % 2) * 0.16;
    const pivot = new THREE.Group();
    pivot.rotation.y = angle;
    pivot.rotation.x = i % 2 === 0 ? 0.18 : 0.42;

    const innerGeo = new THREE.ConeGeometry(1.05 * scale, 4.4 * scale, 4);
    innerGeo.scale(1.0, 1.0, 0.16);
    innerGeo.translate(0, 2.2 * scale, 0);
    innerGeo.rotateX(Math.PI * 0.40);
    geometries.push(innerGeo);
    pivot.add(new THREE.Mesh(innerGeo, frondMat));

    const tipGeo = new THREE.ConeGeometry(0.75 * scale, 3.6 * scale, 4);
    tipGeo.scale(1.0, 1.0, 0.14);
    tipGeo.translate(0, 1.8 * scale, 0);
    tipGeo.rotateX(Math.PI * 0.64);
    tipGeo.translate(0, 1.0 * scale, 3.8 * scale);
    geometries.push(tipGeo);
    pivot.add(new THREE.Mesh(tipGeo, frondMat));

    crown.add(pivot);
  }

  tree.add(crown);
  return { tree, crown };
}

/**
 * Builds the expansive Vaporwave coastline, glowing cyan-water resort swimming pools,
 * sculpted pastel beach dunes, swaying palm trees, ocean pier, and marble seaside gazebo.
 */
export function createVaporwaveCoastAndBeach(): VaporwaveCoastSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const swayPalms: SwayPalmNode[] = [];
  const poolFloats: PoolFloatNode[] = [];

  /* ---- 1. Sculpted Pastel Pink-Gold Beach Dunes (Expanded Coastline) ---- */
  const beachGeo = new THREE.PlaneGeometry(1760, 185, 96, 24);
  beachGeo.rotateX(-Math.PI / 2);
  const bPos = beachGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const z = bPos.getZ(i);
    const shoreFactor = THREE.MathUtils.clamp((z + 92.5) / 185, 0, 1);
    const dune = Math.sin(x * 0.018) * 2.2 + Math.cos(x * 0.048 + z * 0.036) * 0.95;
    bPos.setY(i, Math.max(-0.7, shoreFactor * 3.1 + dune * shoreFactor - 0.6));
  }
  beachGeo.computeVertexNormals();
  geometries.push(beachGeo);

  const beachMat = new THREE.MeshStandardMaterial({
    color: VAPOR_PALETTE.sandPink,
    emissive: 0x3b1030,
    emissiveIntensity: 0.28,
    roughness: 0.88,
    metalness: 0.06,
  });
  materials.push(beachMat);
  const beachMesh = new THREE.Mesh(beachGeo, beachMat);
  beachMesh.position.set(0, -0.35, -478);
  group.add(beachMesh);

  /* ---- 2. Animated Synthwave Ocean ---- */
  const oceanGeo = new THREE.PlaneGeometry(2900, 1280, 72, 72);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = createSynthwaveOceanMaterial();
  geometries.push(oceanGeo);
  materials.push(oceanMat);
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(0, -0.5, -1180);
  group.add(oceanMesh);

  /* ---- Shared Coastal Materials ---- */
  const pierDeckMat = new THREE.MeshStandardMaterial({
    color: 0x361452,
    emissive: 0x200a38,
    emissiveIntensity: 0.26,
    roughness: 0.55,
  });
  const neonCyanMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x00f5ff).multiplyScalar(1.55),
    toneMapped: false,
  });
  const neonPinkMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff2a85).multiplyScalar(1.55),
    toneMapped: false,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xeaf4ff,
    roughness: 0.16,
    metalness: 0.9,
  });
  const marbleMat = createPearlescentMarbleMaterial();
  const poolWaterMat = createGlowingCyanPoolMaterial();
  materials.push(pierDeckMat, neonCyanMat, neonPinkMat, chromeMat, marbleMat, poolWaterMat);

  /* ---- 3. Two Grand Beachside Swimming Pools with Glowing Cyan Water ---- */
  const poolW = 72;
  const poolD = 40;
  const deckGeo = new THREE.BoxGeometry(poolW + 18, 2.2, poolD + 18);
  const copingNGeo = new THREE.BoxGeometry(poolW + 4, 1.0, 2.2);
  const copingEGeo = new THREE.BoxGeometry(2.2, 1.0, poolD + 4);
  const waterGeo = new THREE.PlaneGeometry(poolW, poolD, 28, 18);
  waterGeo.rotateX(-Math.PI / 2);
  const ringFloatGeo = new THREE.TorusGeometry(2.8, 0.95, 12, 28);
  ringFloatGeo.rotateX(Math.PI / 2);
  const ladderRailGeo = new THREE.CylinderGeometry(0.14, 0.14, 4.2, 8);
  const loungerGeo = new THREE.BoxGeometry(3.2, 0.75, 6.8);
  const poolColGeo = new THREE.CylinderGeometry(0.85, 1.0, 12.0, 10);
  geometries.push(
    deckGeo, copingNGeo, copingEGeo, waterGeo, ringFloatGeo, ladderRailGeo, loungerGeo, poolColGeo
  );

  const floatPinkMat = new THREE.MeshStandardMaterial({ color: 0xff5ca8, roughness: 0.35 });
  const floatGoldMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.35 });
  const loungerMat = new THREE.MeshStandardMaterial({ color: 0xf4ecff, roughness: 0.5 });
  materials.push(floatPinkMat, floatGoldMat, loungerMat);

  for (const [idx, px] of ([-82, 82] as const).entries()) {
    const pz = -412;
    const poolGroup = new THREE.Group();
    poolGroup.position.set(px, 0, pz);
    poolGroup.name = idx === 0 ? "beach-glowing-pool-west" : "beach-glowing-pool-east";

    // Marble terrace deck + raised coping rim
    const deck = new THREE.Mesh(deckGeo, marbleMat);
    deck.position.y = 1.1;
    poolGroup.add(deck);

    const copeN = new THREE.Mesh(copingNGeo, neonPinkMat);
    copeN.position.set(0, 2.4, -poolD * 0.5 - 1.0);
    const copeS = new THREE.Mesh(copingNGeo, neonPinkMat);
    copeS.position.set(0, 2.4, poolD * 0.5 + 1.0);
    const copeW = new THREE.Mesh(copingEGeo, neonPinkMat);
    copeW.position.set(-poolW * 0.5 - 1.0, 2.4, 0);
    const copeE = new THREE.Mesh(copingEGeo, neonPinkMat);
    copeE.position.set(poolW * 0.5 + 1.0, 2.4, 0);
    poolGroup.add(copeN, copeS, copeW, copeE);

    // Glowing HDR Cyan Caustic Pool Water
    const water = new THREE.Mesh(waterGeo, poolWaterMat);
    water.position.y = 2.38;
    poolGroup.add(water);

    // Chrome pool ladders
    for (const lx of [-24, 24]) {
      const r1 = new THREE.Mesh(ladderRailGeo, chromeMat);
      r1.position.set(lx - 0.8, 3.6, poolD * 0.5 + 0.6);
      const r2 = new THREE.Mesh(ladderRailGeo, chromeMat);
      r2.position.set(lx + 0.8, 3.6, poolD * 0.5 + 0.6);
      poolGroup.add(r1, r2);
    }

    // Floating pastel inflatable swim rings bobbing on the glowing cyan water
    const f1 = new THREE.Mesh(ringFloatGeo, floatPinkMat);
    f1.position.set(-14, 2.65, -4);
    const f2 = new THREE.Mesh(ringFloatGeo, floatGoldMat);
    f2.position.set(16, 2.65, 6);
    poolGroup.add(f1, f2);
    poolFloats.push(
      { mesh: f1, baseY: 2.65, phase: idx * 1.8 },
      { mesh: f2, baseY: 2.65, phase: idx * 1.8 + 2.3 }
    );

    // Poolside sun loungers & Roman corner columns
    for (let li = -2; li <= 2; li++) {
      const chair = new THREE.Mesh(loungerGeo, loungerMat);
      chair.position.set(li * 12, 2.6, poolD * 0.5 + 6.2);
      poolGroup.add(chair);
    }
    for (const cx of [-poolW * 0.5 - 6.5, poolW * 0.5 + 6.5]) {
      for (const cz of [-poolD * 0.5 - 6.5, poolD * 0.5 + 6.5]) {
        const col = new THREE.Mesh(poolColGeo, marbleMat);
        col.position.set(cx, 8.2, cz);
        poolGroup.add(col);
      }
    }

    group.add(poolGroup);
  }

  /* ---- 4. Coastal Pier & Classical Marble Seaside Gazebo ---- */
  const pierGroup = new THREE.Group();
  const pierDeckGeo = new THREE.BoxGeometry(24, 1.2, 145);
  const pierRailGeo = new THREE.BoxGeometry(0.48, 0.48, 145);
  const pierPostGeo = new THREE.CylinderGeometry(0.42, 0.5, 6.2, 8);
  geometries.push(pierDeckGeo, pierRailGeo, pierPostGeo);

  const deck = new THREE.Mesh(pierDeckGeo, pierDeckMat);
  deck.position.set(0, 2.2, -505);
  const leftRail = new THREE.Mesh(pierRailGeo, neonCyanMat);
  leftRail.position.set(-11.5, 4.0, -505);
  const rightRail = new THREE.Mesh(pierRailGeo, neonCyanMat);
  rightRail.position.set(11.5, 4.0, -505);
  pierGroup.add(deck, leftRail, rightRail);

  for (let pz = -440; pz >= -570; pz -= 16) {
    for (const sx of [-11.5, 11.5]) {
      const post = new THREE.Mesh(pierPostGeo, pierDeckMat);
      post.position.set(sx, 1.0, pz);
      pierGroup.add(post);
    }
  }

  const gazeboBaseGeo = new THREE.CylinderGeometry(18, 19, 1.8, 8);
  const gazeboColGeo = new THREE.CylinderGeometry(0.8, 0.95, 14, 10);
  const gazeboDomeGeo = new THREE.SphereGeometry(16, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const gazeboRingGeo = new THREE.TorusGeometry(16.3, 0.45, 8, 32);
  gazeboRingGeo.rotateX(Math.PI / 2);
  geometries.push(gazeboBaseGeo, gazeboColGeo, gazeboDomeGeo, gazeboRingGeo);

  const gBase = new THREE.Mesh(gazeboBaseGeo, marbleMat);
  gBase.position.set(0, 2.6, -584);
  const gDome = new THREE.Mesh(gazeboDomeGeo, marbleMat);
  gDome.position.set(0, 17.5, -584);
  const gRing = new THREE.Mesh(gazeboRingGeo, neonPinkMat);
  gRing.position.set(0, 17.5, -584);
  pierGroup.add(gBase, gDome, gRing);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(gazeboColGeo, marbleMat);
    col.position.set(Math.cos(a) * 15, 10.5, -584 + Math.sin(a) * 15);
    pierGroup.add(col);
  }
  group.add(pierGroup);

  /* ---- 5. Pastel Beach Umbrellas, Surfboards & Retro Lifeguard Tower ---- */
  const umbrellaPoleGeo = new THREE.CylinderGeometry(0.16, 0.16, 5.4, 6);
  const umbrellaTopGeo = new THREE.ConeGeometry(4.4, 1.9, 8);
  const surfGeo = new THREE.CapsuleGeometry(0.62, 3.6, 4, 8);
  surfGeo.scale(1.0, 1.0, 0.22);
  geometries.push(umbrellaPoleGeo, umbrellaTopGeo, surfGeo);

  const umbrellaMats = [
    new THREE.MeshStandardMaterial({ color: 0xff5e9c, roughness: 0.6 }),
    new THREE.MeshStandardMaterial({ color: 0x00d9ec, roughness: 0.6 }),
    new THREE.MeshStandardMaterial({ color: 0xffbe0b, roughness: 0.6 }),
  ];
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf4ecff, roughness: 0.35 });
  materials.push(...umbrellaMats, poleMat);

  const umbrellaSpots: Array<[number, number]> = [
    [-46, -478], [-82, -486], [-128, -480], [48, -478], [86, -486], [134, -480],
    [-195, -484], [198, -484], [-255, -482], [258, -482],
  ];
  for (let i = 0; i < umbrellaSpots.length; i++) {
    const [ux, uz] = umbrellaSpots[i];
    const uGroup = new THREE.Group();
    const pole = new THREE.Mesh(umbrellaPoleGeo, poleMat);
    pole.position.y = 2.7;
    const top = new THREE.Mesh(umbrellaTopGeo, umbrellaMats[i % umbrellaMats.length]);
    top.position.y = 5.6;
    uGroup.add(pole, top);
    uGroup.position.set(ux, 0.5, uz);
    uGroup.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.08;
    group.add(uGroup);

    const surf = new THREE.Mesh(surfGeo, umbrellaMats[(i + 1) % umbrellaMats.length]);
    surf.position.set(ux + 3.4, 2.2, uz + 1.5);
    surf.rotation.set(0.12, 0.4, -0.18);
    group.add(surf);
  }

  /* ---- 6. 42 Swaying 3D Palm Trees Along the Expanded Coastline & Poolside ---- */
  const palmTrunkMat = new THREE.MeshStandardMaterial({
    color: VAPOR_PALETTE.palmTrunk,
    emissive: 0x350c45,
    emissiveIntensity: 0.36,
    roughness: 0.8,
  });
  const palmFrondMat = new THREE.MeshStandardMaterial({
    color: VAPOR_PALETTE.palmLeaf,
    emissive: 0xc22a78,
    emissiveIntensity: 0.38,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const coconutMat = new THREE.MeshStandardMaterial({ color: 0x4b1d52, roughness: 0.7 });
  materials.push(palmTrunkMat, palmFrondMat, coconutMat);

  const rand = createSeededRandom(199808);
  const palmSpots: Array<[number, number, number]> = [
    // Poolside & boulevard palm avenue
    [-34, -390, 2.35], [34, -390, 2.4], [-134, -396, 2.55], [134, -396, 2.55],
    [-168, -424, 2.65], [168, -424, 2.65], [-34, -445, 2.4], [34, -445, 2.4],
    // Wide sandy beach treeline
    [-68, -456, 2.75], [70, -456, 2.75], [-110, -462, 2.6], [112, -462, 2.6],
    [-156, -458, 2.5], [160, -458, 2.5], [-206, -466, 2.85], [210, -466, 2.85],
    [-258, -460, 2.6], [262, -460, 2.6], [-312, -468, 2.75], [316, -468, 2.75],
    [-370, -464, 2.7], [374, -464, 2.7], [-430, -470, 2.8], [434, -470, 2.8],
    [-490, -468, 2.65], [494, -468, 2.65],
    // Shoreline edge palms
    [-28, -514, 2.3], [30, -514, 2.35], [-84, -508, 2.9], [88, -508, 2.85],
    [-148, -512, 2.7], [152, -512, 2.7], [-226, -508, 2.95], [230, -508, 2.9],
    [-306, -514, 2.65], [310, -514, 2.65], [-392, -510, 2.8], [396, -510, 2.8],
    [-470, -512, 2.7], [474, -512, 2.7], [-540, -508, 2.75], [544, -508, 2.75],
  ];

  for (let i = 0; i < palmSpots.length; i++) {
    const [px, pz, scale] = palmSpots[i];
    const leanX = (rand() - 0.5) * 1.45;
    const leanZ = -0.35 - rand() * 0.55;
    const { tree, crown } = createDetailedPalmTree(
      geometries, palmTrunkMat, palmFrondMat, coconutMat, scale, leanX, leanZ
    );
    tree.position.set(px, 0.25, pz);
    tree.rotation.y = rand() * Math.PI * 2;
    group.add(tree);
    swayPalms.push({ crown, phase: rand() * Math.PI * 2, amp: 0.045 + rand() * 0.03 });
  }

  return {
    group,
    update: (time: number) => {
      oceanMat.uniforms.uTime.value = time;
      marbleMat.uniforms.uTime.value = time;
      poolWaterMat.uniforms.uTime.value = time;
      for (const sp of swayPalms) {
        sp.crown.rotation.z = Math.sin(time * 1.15 + sp.phase) * sp.amp;
        sp.crown.rotation.x = Math.cos(time * 0.92 + sp.phase) * sp.amp * 0.7;
      }
      for (const pf of poolFloats) {
        pf.mesh.position.y = pf.baseY + Math.sin(time * 2.0 + pf.phase) * 0.14;
        pf.mesh.rotation.z = time * 0.28;
      }
    },
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
