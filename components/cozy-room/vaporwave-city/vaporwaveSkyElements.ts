import * as THREE from "three";
import { VAPOR_PALETTE, createSeededRandom } from "./vaporwavePalette";
import type { VaporwaveTextureBundle } from "./vaporwaveTextures";
import type { RetroSkyWindowsBundle } from "./vaporwaveRetroWindows";
import {
  createRetroSunMaterial,
  createSaturnPlanetMaterial,
  createSaturnRingMaterial,
  createSearchlightBeamMaterial,
  createVaporwaveSkyMaterial,
} from "./vaporwaveShaders";

export interface VaporwaveSkyElementsSystem {
  group: THREE.Group;
  saturnGroup: THREE.Group;
  update: (time: number) => void;
  dispose: () => void;
}

interface FloatingWindowNode {
  holder: THREE.Group;
  baseY: number;
  baseRotY: number;
  phase: number;
  speed: number;
}

interface SearchlightNode {
  pivot: THREE.Group;
  baseRotZ: number;
  baseRotX: number;
  speed: number;
  phase: number;
  amp: number;
}

interface CloudNode {
  mesh: THREE.Group;
  baseX: number;
  speed: number;
  span: number;
}

/**
 * Constructs the entire Vaporwave celestial & floating retro-OS skyscape:
 * - Twilight aurora & starfield sky dome
 * - Hero-visible Vaporwave Saturn with multi-band Cassini rings, dust halo & two orbiting moons
 * - Striped synthwave sunset sun with soft atmospheric corona
 * - 3D beveled floating Win98 windows, Early KDE 2.2 Desktop, and Bash Terminal monoliths
 * - Sweeping volumetric sky searchlight beams and drifting pastel clouds
 */
export function createVaporwaveSkyElements(
  textures: VaporwaveTextureBundle,
  retroWindows: RetroSkyWindowsBundle
): VaporwaveSkyElementsSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const floatingWindows: FloatingWindowNode[] = [];
  const searchlights: SearchlightNode[] = [];
  const clouds: CloudNode[] = [];

  /* ---- 1. Expanded Sky Dome ---- */
  const skyGeo = new THREE.SphereGeometry(2400, 48, 32);
  const skyMat = createVaporwaveSkyMaterial();
  geometries.push(skyGeo);
  materials.push(skyMat);
  group.add(new THREE.Mesh(skyGeo, skyMat));

  /* ---- 2. Retro Striped Sunset Sun & Soft Corona ---- */
  const sunGeo = new THREE.CircleGeometry(148, 72);
  const sunMat = createRetroSunMaterial();
  geometries.push(sunGeo);
  materials.push(sunMat);
  const sunMesh = new THREE.Mesh(sunGeo, sunMat);
  sunMesh.position.set(0, 96, -1080);
  group.add(sunMesh);

  const coronaGeo = new THREE.RingGeometry(146, 206, 64);
  const coronaMat = new THREE.MeshBasicMaterial({
    color: 0xff4fa3,
    transparent: true,
    opacity: 0.18,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  geometries.push(coronaGeo);
  materials.push(coronaMat);
  const corona = new THREE.Mesh(coronaGeo, coronaMat);
  corona.position.set(0, 96, -1086);
  group.add(corona);

  /* ---- 3. Hero-Visible Monumental Vaporwave Saturn ---- */
  // Positioned clearly above the left skyline so Saturn & its rings are 100% unobstructed in the hero view
  const saturnGroup = new THREE.Group();
  saturnGroup.position.set(-122, 154, -355);
  saturnGroup.rotation.set(0.38, 0.14, -0.30);
  saturnGroup.name = "vaporwave-saturn";

  const planetRadius = 46;
  const planetGeo = new THREE.SphereGeometry(planetRadius, 52, 38);
  const planetMat = createSaturnPlanetMaterial();
  geometries.push(planetGeo);
  materials.push(planetMat);
  const planetMesh = new THREE.Mesh(planetGeo, planetMat);
  saturnGroup.add(planetMesh);

  const ringInner = 58;
  const ringOuter = 112;
  const ringGeo = new THREE.RingGeometry(ringInner, ringOuter, 108);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = createSaturnRingMaterial(ringInner, ringOuter);
  geometries.push(ringGeo);
  materials.push(ringMat);
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  saturnGroup.add(ringMesh);

  // Subtle crystalline orbital dust particles scattered along Saturn's ring plane
  const rand = createSeededRandom(7798);
  const dustCount = 260;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const a = rand() * Math.PI * 2;
    const r = ringInner + 2 + rand() * (ringOuter - ringInner + 14);
    dustPos[i * 3] = Math.cos(a) * r;
    dustPos[i * 3 + 1] = (rand() - 0.5) * 4.5;
    dustPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0x8ef9ff,
    size: 1.8,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  geometries.push(dustGeo);
  materials.push(dustMat);
  const saturnDust = new THREE.Points(dustGeo, dustMat);
  saturnGroup.add(saturnDust);

  // Two orbiting neon moons
  const moon1Geo = new THREE.SphereGeometry(5.2, 20, 16);
  const moon1Mat = new THREE.MeshStandardMaterial({
    color: VAPOR_PALETTE.neonMint,
    emissive: 0x168088,
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });
  const moon2Geo = new THREE.SphereGeometry(3.4, 16, 14);
  const moon2Mat = new THREE.MeshStandardMaterial({
    color: VAPOR_PALETTE.neonGold,
    emissive: 0x8a5208,
    emissiveIntensity: 0.45,
    roughness: 0.4,
  });
  geometries.push(moon1Geo, moon2Geo);
  materials.push(moon1Mat, moon2Mat);

  const moon1 = new THREE.Mesh(moon1Geo, moon1Mat);
  const moon2 = new THREE.Mesh(moon2Geo, moon2Mat);
  saturnGroup.add(moon1, moon2);
  group.add(saturnGroup);

  /* ---- 4. 3D Beveled Floating Retro OS Windows (Win98, Early KDE, Bash Terminal) ---- */
  const addFloatingOsMonolith = (
    tex: THREE.CanvasTexture,
    w: number,
    h: number,
    pos: [number, number, number],
    rotY: number,
    rotX: number,
    trimColor: number,
    name: string,
    phase: number
  ) => {
    const holder = new THREE.Group();
    holder.position.set(pos[0], pos[1], pos[2]);
    holder.rotation.set(rotX, rotY, 0);
    holder.name = name;

    // 3D extruded metallic bezel backing
    const bezelGeo = new THREE.BoxGeometry(w + 2.4, h + 2.4, 2.2);
    const bezelEdgeGeo = new THREE.EdgesGeometry(bezelGeo);
    geometries.push(bezelGeo, bezelEdgeGeo);

    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x190b33,
      emissive: trimColor,
      emissiveIntensity: 0.22,
      roughness: 0.35,
      metalness: 0.55,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: trimColor });
    materials.push(bezelMat, edgeMat);

    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.position.z = -1.25;
    bezel.add(new THREE.LineSegments(bezelEdgeGeo, edgeMat));
    holder.add(bezel);

    // Crisp unblown screen plane (slightly softened scalar color so bloom never washes out text)
    const screenGeo = new THREE.PlaneGeometry(w, h);
    geometries.push(screenGeo);
    const screenMat = new THREE.MeshBasicMaterial({
      map: tex,
      color: 0xe6e2ee,
      side: THREE.DoubleSide,
    });
    materials.push(screenMat);
    holder.add(new THREE.Mesh(screenGeo, screenMat));

    group.add(holder);
    floatingWindows.push({
      holder,
      baseY: pos[1],
      baseRotY: rotY,
      phase,
      speed: 0.58 + (phase % 0.35),
    });
  };

  // Early KDE 2.2 Desktop — upper right hero sky
  addFloatingOsMonolith(
    textures.kdeDesktop,
    108,
    67.5,
    [142, 118, -310],
    -0.36,
    0.04,
    VAPOR_PALETTE.neonCyan,
    "sky-kde-desktop",
    0.5
  );

  // GNU Bash Terminal — mid-left sky below Saturn
  addFloatingOsMonolith(
    textures.bashTerminal,
    92,
    57.5,
    [-148, 86, -215],
    0.44,
    0.03,
    VAPOR_PALETTE.neonMint,
    "sky-bash-terminal",
    1.8
  );

  // Win98 Window 1: Vaporwave_City_98.exe dialog — mid-right sky
  addFloatingOsMonolith(
    textures.win98Windows[0],
    74,
    43,
    [108, 76, -188],
    -0.34,
    0.02,
    VAPOR_PALETTE.neonPink,
    "sky-win98-alert",
    2.7
  );

  // Win98 Window 2: VaporPlayer 98 MIDI — high center-left sky clear of Saturn rings
  addFloatingOsMonolith(
    textures.win98Windows[1],
    68,
    40,
    [-18, 178, -350],
    0.08,
    0.08,
    VAPOR_PALETTE.neonGold,
    "sky-win98-player",
    4.0
  );

  // Win98 Window 3: Internet Explorer 4.0 — high center-right sky
  addFloatingOsMonolith(
    textures.win98Windows[2],
    74,
    43,
    [72, 186, -370],
    -0.14,
    0.12,
    VAPOR_PALETTE.neonViolet,
    "sky-win98-ie",
    5.2
  );

  // Wikipedia 2004 Monobook — floating majestically over the coastal sky
  addFloatingOsMonolith(
    retroWindows.wikipedia,
    104,
    65,
    [228, 148, -375],
    -0.46,
    0.05,
    VAPOR_PALETTE.neonCyan,
    "sky-wikipedia-2004",
    1.1
  );

  // mIRC 6.16 Chat Window — floating on the far left sky
  addFloatingOsMonolith(
    retroWindows.mirc,
    102,
    64,
    [-232, 128, -310],
    0.52,
    0.04,
    VAPOR_PALETTE.neonPink,
    "sky-mirc-chat",
    2.4
  );

  // Winamp 2.95 Classic Player — floating high center-zenith
  addFloatingOsMonolith(
    retroWindows.winamp,
    82,
    35,
    [8, 224, -395],
    0.0,
    0.16,
    VAPOR_PALETTE.neonGold,
    "sky-winamp-295",
    3.6
  );

  /* ---- 5. Sweeping Volumetric Neon Sky Searchlights ---- */
  const beamGeo = new THREE.ConeGeometry(16, 290, 18, 1, true);
  beamGeo.translate(0, 145, 0);
  geometries.push(beamGeo);

  const beamSpecs: Array<[number, number, number, number, number]> = [
    [-75, -90, VAPOR_PALETTE.neonPink, 0.25, 0.4],
    [75, -90, VAPOR_PALETTE.neonCyan, -0.25, 1.9],
    [-135, -200, VAPOR_PALETTE.neonViolet, 0.18, 3.1],
    [135, -200, VAPOR_PALETTE.neonPink, -0.18, 4.5],
  ];
  for (let i = 0; i < beamSpecs.length; i++) {
    const [bx, bz, col, baseRz, phase] = beamSpecs[i];
    const bMat = createSearchlightBeamMaterial(col);
    materials.push(bMat);
    const pivot = new THREE.Group();
    pivot.position.set(bx, 18, bz);
    pivot.add(new THREE.Mesh(beamGeo, bMat));
    group.add(pivot);
    searchlights.push({
      pivot,
      baseRotZ: baseRz,
      baseRotX: -0.12,
      speed: 0.34 + i * 0.06,
      phase,
      amp: 0.28,
    });
  }

  /* ---- 6. Drifting Stylized Low-Poly Pastel Vaporwave Sky Clouds ---- */
  const cloudPuffGeo = new THREE.DodecahedronGeometry(14, 0);
  geometries.push(cloudPuffGeo);
  const cloudMatPink = new THREE.MeshStandardMaterial({
    color: 0xd878b8,
    emissive: 0x4a1242,
    emissiveIntensity: 0.35,
    roughness: 0.85,
    flatShading: true,
    transparent: true,
    opacity: 0.72,
  });
  const cloudMatCyan = new THREE.MeshStandardMaterial({
    color: 0x70c6e8,
    emissive: 0x163858,
    emissiveIntensity: 0.32,
    roughness: 0.85,
    flatShading: true,
    transparent: true,
    opacity: 0.68,
  });
  materials.push(cloudMatPink, cloudMatCyan);

  const cloudSpots: Array<[number, number, number, number]> = [
    [-260, 148, -420, 1.3],
    [250, 158, -450, 1.4],
    [-180, 195, -260, 1.15],
    [195, 190, -250, 1.2],
    [0, 210, -490, 1.5],
    [-320, 128, -280, 1.25],
    [320, 134, -290, 1.25],
  ];
  for (let i = 0; i < cloudSpots.length; i++) {
    const [cx, cy, cz, sc] = cloudSpots[i];
    const cGroup = new THREE.Group();
    const mat = i % 2 === 0 ? cloudMatPink : cloudMatCyan;
    const offsets: Array<[number, number, number, number]> = [
      [0, 0, 0, 1.2],
      [-14, -2, 3, 0.9],
      [15, -1, -2, 0.95],
      [6, 5, 4, 0.78],
      [-8, 4, -3, 0.72],
    ];
    for (const [ox, oy, oz, r] of offsets) {
      const puff = new THREE.Mesh(cloudPuffGeo, mat);
      puff.position.set(ox, oy, oz);
      puff.scale.set(r * 1.35, r * 0.62, r * 0.9);
      cGroup.add(puff);
    }
    cGroup.position.set(cx, cy, cz);
    cGroup.scale.setScalar(sc);
    group.add(cGroup);
    clouds.push({
      mesh: cGroup,
      baseX: cx,
      speed: 2.2 + (i % 3) * 0.9,
      span: 900,
    });
  }

  return {
    group,
    saturnGroup,
    update: (time: number) => {
      skyMat.uniforms.uTime.value = time;
      sunMat.uniforms.uTime.value = time;
      planetMat.uniforms.uTime.value = time;
      ringMat.uniforms.uTime.value = time;

      planetMesh.rotation.y = time * 0.09;
      saturnDust.rotation.y = time * 0.055;
      moon1.position.set(Math.cos(time * 0.42) * 108, Math.sin(time * 0.8) * 7, Math.sin(time * 0.42) * 108);
      moon2.position.set(Math.cos(-time * 0.65 + 2.0) * 124, Math.cos(time * 0.9) * 10, Math.sin(-time * 0.65 + 2.0) * 124);

      for (const fw of floatingWindows) {
        fw.holder.position.y = fw.baseY + Math.sin(time * fw.speed + fw.phase) * 2.6;
        fw.holder.rotation.y = fw.baseRotY + Math.sin(time * 0.35 + fw.phase) * 0.03;
      }

      for (const sl of searchlights) {
        sl.pivot.rotation.z = sl.baseRotZ + Math.sin(time * sl.speed + sl.phase) * sl.amp;
        sl.pivot.rotation.x = sl.baseRotX + Math.cos(time * sl.speed * 0.7 + sl.phase) * 0.14;
      }

      for (const cl of clouds) {
        const half = cl.span * 0.5;
        cl.mesh.position.x = (((cl.baseX + time * cl.speed + half) % cl.span) + cl.span) % cl.span - half;
      }
    },
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
