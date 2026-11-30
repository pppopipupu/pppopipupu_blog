import * as THREE from "three";
import { VAPOR_PALETTE, createSeededRandom } from "./vaporwavePalette";
import type { VaporwaveTextureBundle } from "./vaporwaveTextures";

export interface VaporwaveArchitectureSystem {
  group: THREE.Group;
  monorailTrackRadiusX: number;
  monorailTrackRadiusZ: number;
  monorailHeight: number;
  beacons: THREE.Mesh[];
  update: (time: number) => void;
  dispose: () => void;
}

/**
 * Builds rich, multi-layered 3D Vaporwave metropolis architecture:
 * - Stepped Art-Deco skyscrapers with podiums, corner buttresses, glowing cornice bands,
 *   rooftop mechanical penthouses, illuminated helipads, and blinking spire beacons
 * - Skybridges connecting towers across the grand coastal boulevard
 * - Street-level neon awnings, vertical Japanese Kanji lightboxes, and 32x32 anime pixel billboards
 * - Elevated neon monorail viaduct loop with arched support piers
 */
export function createVaporwaveArchitecture(
  textures: VaporwaveTextureBundle,
  animePixelTextures: THREE.CanvasTexture[]
): VaporwaveArchitectureSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const beacons: THREE.Mesh[] = [];

  const rand = createSeededRandom(20261130);

  // Building facade materials with rich vaporwave glow without overexposing bloom
  const buildingMaterials = textures.buildingFacades.map(
    (tex) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        emissive: 0x2a0c52,
        emissiveMap: tex,
        emissiveIntensity: 0.64,
        roughness: 0.34,
        metalness: 0.44,
      })
  );
  materials.push(...buildingMaterials);

  const podiumMat = new THREE.MeshStandardMaterial({
    color: 0x1b0a36,
    emissive: 0x180730,
    emissiveIntensity: 0.3,
    roughness: 0.45,
    metalness: 0.35,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x261248,
    roughness: 0.32,
    metalness: 0.72,
  });
  const neonPinkMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff2a85).multiplyScalar(1.55),
    toneMapped: false,
  });
  const neonCyanMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x00f5ff).multiplyScalar(1.5),
    toneMapped: false,
  });
  const neonGoldMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffbe0b).multiplyScalar(1.42),
    toneMapped: false,
  });
  const neonVioletMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xb45eff).multiplyScalar(1.45),
    toneMapped: false,
  });
  const beaconMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff3b94).multiplyScalar(1.85),
    toneMapped: false,
  });

  const edgePinkMat = new THREE.LineBasicMaterial({ color: VAPOR_PALETTE.neonPink });
  const edgeCyanMat = new THREE.LineBasicMaterial({ color: VAPOR_PALETTE.neonCyan });
  const edgeGoldMat = new THREE.LineBasicMaterial({ color: VAPOR_PALETTE.neonGold });
  const edgeMats = [edgePinkMat, edgeCyanMat, edgeGoldMat];
  const neonMats = [neonPinkMat, neonCyanMat, neonGoldMat, neonVioletMat];

  materials.push(
    podiumMat,
    darkMetalMat,
    neonPinkMat,
    neonCyanMat,
    neonGoldMat,
    neonVioletMat,
    beaconMat,
    edgePinkMat,
    edgeCyanMat,
    edgeGoldMat
  );

  const kanjiMats = textures.kanjiSigns.map(
    (tex) => new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
  const animeMats = animePixelTextures.map(
    (tex) => new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide })
  );
  materials.push(...kanjiMats, ...animeMats);

  // Shared detail geometries
  const spireGeo = new THREE.CylinderGeometry(0.18, 0.55, 18, 6);
  const beaconGeo = new THREE.SphereGeometry(0.75, 10, 8);
  const acUnitGeo = new THREE.BoxGeometry(2.6, 1.6, 2.2);
  const waterTankGeo = new THREE.CylinderGeometry(1.45, 1.45, 3.2, 10);
  const heliRingGeo = new THREE.RingGeometry(3.6, 4.4, 24);
  heliRingGeo.rotateX(-Math.PI / 2);
  geometries.push(spireGeo, beaconGeo, acUnitGeo, waterTankGeo, heliRingGeo);

  let kanjiCursor = 0;
  let animeCursor = 0;

  // Expanded 13x14 multi-district metropolis leaving central coastal boulevard (-58..+58) and cross-avenue (-30..+30) clear
  const blockRows = [-345, -298, -252, -206, -160, -114, -68, -32, 48, 96, 144, 192, 240, 290];
  const blockCols = [-385, -335, -285, -238, -190, -145, -100, -60, 60, 100, 145, 190, 238, 285, 335, 385];

  interface PlacedTower {
    x: number;
    z: number;
    w: number;
    h: number;
    d: number;
  }
  const innerTowersLeft: PlacedTower[] = [];
  const innerTowersRight: PlacedTower[] = [];

  for (const bz of blockRows) {
    for (const bx of blockCols) {
      // Reserve scenic side-plazas for 3D vaporwave objects & Pentium 4 / RIVA TNT2 monuments
      if (Math.abs(bx) === 60 && (bz === 48 || bz === -32 || bz === -114)) continue;
      if (rand() < 0.14) continue;

      const w = 18 + rand() * 14;
      const d = 18 + rand() * 14;
      const distFromCenter = Math.hypot(bx, bz);
      const outerBoost = Math.abs(bx) > 175 ? 46 : Math.abs(bx) > 135 ? 28 : 0;
      const baseH = 34 + rand() * 72 + outerBoost;
      const maxCorridorH = Math.abs(bx) <= 105 ? 82 : 182;
      const h = THREE.MathUtils.clamp(baseH - Math.max(0, -bz - 220) * 0.24, 24, maxCorridorH);

      const px = bx + (rand() - 0.5) * 6;
      const pz = bz + (rand() - 0.5) * 6;
      const bMat = buildingMaterials[Math.floor(rand() * buildingMaterials.length)];
      const eMat = edgeMats[Math.floor(rand() * edgeMats.length)];
      const accentNeon = neonMats[Math.floor(rand() * neonMats.length)];

      const towerGroup = new THREE.Group();
      towerGroup.position.set(px, 0, pz);

      // 1. Street-level podium base with glowing cornice trim
      const podiumH = 7 + rand() * 5;
      const podGeo = new THREE.BoxGeometry(w + 2.6, podiumH, d + 2.6);
      const podTrimGeo = new THREE.BoxGeometry(w + 3.0, 0.55, d + 3.0);
      geometries.push(podGeo, podTrimGeo);
      const pod = new THREE.Mesh(podGeo, podiumMat);
      pod.position.y = podiumH * 0.5;
      const podTrim = new THREE.Mesh(podTrimGeo, accentNeon);
      podTrim.position.y = podiumH + 0.1;
      towerGroup.add(pod, podTrim);

      // 2. Main skyscraper shaft with neon edge wireframe
      const shaftH = h - podiumH;
      const shaftGeo = new THREE.BoxGeometry(w, shaftH, d);
      const shaftEdgeGeo = new THREE.EdgesGeometry(shaftGeo);
      geometries.push(shaftGeo, shaftEdgeGeo);
      const shaft = new THREE.Mesh(shaftGeo, bMat);
      shaft.position.y = podiumH + shaftH * 0.5;
      shaft.add(new THREE.LineSegments(shaftEdgeGeo, eMat));
      towerGroup.add(shaft);

      // 3. Architectural corner buttresses & mid-tower glowing cornice belt
      if (w > 22 && h > 52) {
        const buttressGeo = new THREE.BoxGeometry(2.2, shaftH * 0.85, 2.2);
        geometries.push(buttressGeo);
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            const buttress = new THREE.Mesh(buttressGeo, darkMetalMat);
            buttress.position.set(sx * (w * 0.5 + 0.4), podiumH + shaftH * 0.425, sz * (d * 0.5 + 0.4));
            towerGroup.add(buttress);
          }
        }
        const beltGeo = new THREE.BoxGeometry(w + 1.4, 0.85, d + 1.4);
        geometries.push(beltGeo);
        const belt = new THREE.Mesh(beltGeo, accentNeon);
        belt.position.y = podiumH + shaftH * 0.56;
        towerGroup.add(belt);
      }

      // 4. Stepped Art-Deco Crown, Penthouse, Helipad, AC units, or Spire Beacon
      let roofY = h;
      const roofStyle = rand();
      if (roofStyle > 0.35) {
        const crownH = 8 + rand() * 16;
        const cGeo = new THREE.BoxGeometry(w * 0.64, crownH, d * 0.64);
        const cEdge = new THREE.EdgesGeometry(cGeo);
        const cTrimGeo = new THREE.BoxGeometry(w * 0.68, 0.5, d * 0.68);
        geometries.push(cGeo, cEdge, cTrimGeo);
        const crown = new THREE.Mesh(cGeo, bMat);
        crown.position.y = h + crownH * 0.5;
        crown.add(new THREE.LineSegments(cEdge, eMat));
        const cTrim = new THREE.Mesh(cTrimGeo, accentNeon);
        cTrim.position.y = h + crownH;
        towerGroup.add(crown, cTrim);
        roofY = h + crownH;

        if (rand() > 0.42) {
          const spire = new THREE.Mesh(spireGeo, accentNeon);
          spire.position.y = roofY + 9;
          const beacon = new THREE.Mesh(beaconGeo, beaconMat);
          beacon.position.y = roofY + 18.2;
          towerGroup.add(spire, beacon);
          beacons.push(beacon);
        }
      } else {
        // Flat rooftop details: helipad ring + rooftop water tank + AC condensers
        const heli = new THREE.Mesh(heliRingGeo, neonCyanMat);
        heli.position.y = roofY + 0.25;
        const tank = new THREE.Mesh(waterTankGeo, darkMetalMat);
        tank.position.set(w * 0.26, roofY + 1.6, -d * 0.24);
        const ac1 = new THREE.Mesh(acUnitGeo, darkMetalMat);
        ac1.position.set(-w * 0.25, roofY + 0.8, d * 0.22);
        towerGroup.add(heli, tank, ac1);
      }

      // 5. Avenue-facing glowing vertical Japanese Kanji lightboxes
      if (Math.abs(bx) <= 105 && rand() > 0.28) {
        const signGeo = new THREE.PlaneGeometry(5.2, 18.8);
        const boxFrameGeo = new THREE.BoxGeometry(0.6, 19.6, 5.8);
        geometries.push(signGeo, boxFrameGeo);

        const faceDir = bx < 0 ? 1 : -1;
        const signHolder = new THREE.Group();
        signHolder.position.set(faceDir * (w * 0.5 + 1.8), Math.min(h * 0.66, 50), 0);
        const sMesh = new THREE.Mesh(signGeo, kanjiMats[kanjiCursor % kanjiMats.length]);
        kanjiCursor++;
        sMesh.rotation.y = faceDir > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
        signHolder.add(sMesh);
        towerGroup.add(signHolder);
      }

      // 6. High-detail 32x32 Japanese Anime Pixel Billboards mounted on towers
      if (distFromCenter < 250 && rand() > 0.48) {
        const bbW = 14.4;
        const bbH = 18.0;
        const bbGeo = new THREE.PlaneGeometry(bbW, bbH);
        const bbBackGeo = new THREE.BoxGeometry(bbW + 1.0, bbH + 1.0, 0.8);
        geometries.push(bbGeo, bbBackGeo);

        const bbGroup = new THREE.Group();
        bbGroup.position.set(0, Math.min(h * 0.56, 38), d * 0.5 + 1.1);
        const bbBack = new THREE.Mesh(bbBackGeo, darkMetalMat);
        bbBack.position.z = -0.5;
        const bbFace = new THREE.Mesh(bbGeo, animeMats[animeCursor % animeMats.length]);
        animeCursor++;
        bbGroup.add(bbBack, bbFace);
        towerGroup.add(bbGroup);
      }

      group.add(towerGroup);

      if (bx === -60) innerTowersLeft.push({ x: px, z: pz, w, h, d });
      if (bx === 60) innerTowersRight.push({ x: px, z: pz, w, h, d });
    }
  }

  /* ---- 7. Glass & Neon Skybridges Spanning the Boulevard ---- */
  const bridgeGlassMat = new THREE.MeshStandardMaterial({
    color: 0x3b1566,
    emissive: 0x163858,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.72,
    roughness: 0.2,
    metalness: 0.65,
  });
  materials.push(bridgeGlassMat);

  for (const leftT of innerTowersLeft) {
    const rightT = innerTowersRight.find((rt) => Math.abs(rt.z - leftT.z) < 16);
    if (!rightT || Math.abs(leftT.z) < 55) continue;
    const spanX = rightT.x - leftT.x;
    const bridgeY = Math.min(leftT.h, rightT.h) * 0.58;
    const bridgeZ = (leftT.z + rightT.z) * 0.5;

    const tubeGeo = new THREE.BoxGeometry(spanX, 4.4, 5.2);
    const railGeo = new THREE.BoxGeometry(spanX, 0.45, 5.6);
    geometries.push(tubeGeo, railGeo);

    const bridge = new THREE.Group();
    bridge.position.set((leftT.x + rightT.x) * 0.5, bridgeY, bridgeZ);
    bridge.add(new THREE.Mesh(tubeGeo, bridgeGlassMat));

    const topRail = new THREE.Mesh(railGeo, neonCyanMat);
    topRail.position.y = 2.4;
    const botRail = new THREE.Mesh(railGeo, neonPinkMat);
    botRail.position.y = -2.4;
    bridge.add(topRail, botRail);
    group.add(bridge);
  }

  /* ---- 8. Expanded Elevated Neon Monorail Viaduct Loop ---- */
  const monorailTrackRadiusX = 165;
  const monorailTrackRadiusZ = 212;
  const monorailHeight = 22;
  const trackSegments = 72;

  const trackPts: THREE.Vector3[] = [];
  for (let i = 0; i <= trackSegments; i++) {
    const a = (i / trackSegments) * Math.PI * 2;
    trackPts.push(
      new THREE.Vector3(
        Math.cos(a) * monorailTrackRadiusX,
        monorailHeight,
        Math.sin(a) * monorailTrackRadiusZ - 30
      )
    );
  }
  const trackCurve = new THREE.CatmullRomCurve3(trackPts, true);
  const deckGeo = new THREE.TubeGeometry(trackCurve, 128, 1.35, 6, true);
  geometries.push(deckGeo);
  const deckMesh = new THREE.Mesh(deckGeo, darkMetalMat);
  group.add(deckMesh);

  // Glowing side neon rail along the viaduct
  const railPts = trackCurve.getPoints(160);
  const railLineGeo = new THREE.BufferGeometry().setFromPoints(
    railPts.map((p) => new THREE.Vector3(p.x, p.y + 1.15, p.z))
  );
  geometries.push(railLineGeo);
  group.add(new THREE.Line(railLineGeo, edgeCyanMat));

  // Support piers under the elevated monorail
  const pierGeo = new THREE.CylinderGeometry(1.1, 1.5, monorailHeight - 1.0, 8);
  const pierCapGeo = new THREE.BoxGeometry(4.2, 1.2, 4.2);
  geometries.push(pierGeo, pierCapGeo);

  const pierCount = 24;
  for (let i = 0; i < pierCount; i++) {
    const u = i / pierCount;
    const pt = trackCurve.getPointAt(u);
    // Skip piers that would sit right inside the central avenue lanes
    if (Math.abs(pt.x) < 22) continue;
    const pier = new THREE.Mesh(pierGeo, podiumMat);
    pier.position.set(pt.x, (monorailHeight - 1.0) * 0.5, pt.z);
    const cap = new THREE.Mesh(pierCapGeo, neonPinkMat);
    cap.position.set(pt.x, monorailHeight - 1.3, pt.z);
    group.add(pier, cap);
  }

  return {
    group,
    monorailTrackRadiusX,
    monorailTrackRadiusZ,
    monorailHeight,
    beacons,
    update: (time: number) => {
      const blink = Math.sin(time * 3.6) > 0.15 ? 1.0 : 0.25;
      beaconMat.color.setRGB(1.0 * blink, 0.22 * blink, 0.58 * blink);
    },
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
