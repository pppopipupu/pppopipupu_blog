import * as THREE from "three";
import { FONT_CN, FONT_EN } from "./vaporwavePalette";
import { createAnimeStandeePostMaterial } from "./vaporwaveShaders";

export interface VaporwaveHardwareAndGalgameSystem {
  group: THREE.Group;
  redrawText: () => void;
  update: (time: number) => void;
  dispose: () => void;
}

function drawPentium4IhsTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Brushed nickel-plated copper Integrated Heat Spreader (Socket 478)
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#cfd8e3");
  bg.addColorStop(0.35, "#eef3f8");
  bg.addColorStop(0.65, "#b8c4d4");
  bg.addColorStop(1, "#dde6f0");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle brushed metal horizontal streaks
  ctx.fillStyle = "rgba(255, 255, 255, 0.14)";
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 2);
  }

  // Beveled edge border
  ctx.strokeStyle = "#7a889c";
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, w - 20, h - 20);

  // Laser-etched Intel Pentium 4 markings
  ctx.fillStyle = "#1c2533";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `bold 56px ${FONT_EN}`;
  ctx.fillText("intel  (m) '01", 52, 92);

  ctx.font = `bold 66px ${FONT_EN}`;
  ctx.fillStyle = "#0b1a33";
  ctx.fillText("PENTIUM 4", 52, 182);

  ctx.font = `500 38px ${FONT_CN}`;
  ctx.fillStyle = "#26344a";
  ctx.fillText("2.40GHZ / 512 / 800", 52, 266);
  ctx.fillText("SL6WF  COSTA RICA", 52, 326);
  ctx.fillText("3319A412  NORTHWOOD", 52, 386);

  // Pin-1 gold orientation triangle
  ctx.fillStyle = "#ffbe0b";
  ctx.beginPath();
  ctx.moveTo(32, h - 32);
  ctx.lineTo(94, h - 32);
  ctx.lineTo(32, h - 94);
  ctx.closePath();
  ctx.fill();

  // Vent hole on corner of IHS
  ctx.fillStyle = "#3a4556";
  ctx.beginPath();
  ctx.arc(w - 58, 58, 12, 0, Math.PI * 2);
  ctx.fill();
}

function drawRivaTnt2PcbTexture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Classic 1999 NVIDIA RIVA TNT2 Ultra deep emerald PCB
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#0b4f3a");
  bg.addColorStop(0.5, "#0f6b4e");
  bg.addColorStop(1, "#083d2c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Copper PCB circuit traces
  ctx.strokeStyle = "rgba(82, 232, 168, 0.32)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 24; i++) {
    const y = 26 + i * 18;
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(180 + (i % 5) * 38, y);
    ctx.lineTo(240 + (i % 5) * 38, y + 24);
    ctx.lineTo(w - 30, y + 24);
    ctx.stroke();
  }

  // White PCB silkscreen typography
  ctx.fillStyle = "#f4fff9";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `bold 52px ${FONT_EN}`;
  ctx.fillText("nVIDIA", 42, 74);

  ctx.font = `bold 44px ${FONT_EN}`;
  ctx.fillStyle = "#72efdd";
  ctx.fillText("RIVA TNT2 ULTRA", 42, 134);

  ctx.font = `500 28px ${FONT_CN}`;
  ctx.fillStyle = "#e2fff4";
  ctx.fillText("32MB SDRAM  AGP 4X  1999", 42, 192);
  ctx.fillText("128-BIT TWIN TEXEL PIPELINE", 42, 420);

  // Gold AGP edge connector fingers along bottom
  for (let x = 140; x < w - 120; x += 14) {
    if (x > 460 && x < 495) continue; // AGP notch gap
    ctx.fillStyle = "#ffbe0b";
    ctx.fillRect(x, h - 42, 8, 42);
  }
}

/**
 * Builds:
 * 1. Giant floating 3D Intel Pentium 4 (Socket 478) CPU monument with gold PGA pins & SMD caps
 * 2. Giant floating 3D NVIDIA RIVA TNT2 Ultra (1999 AGP) GPU monument with spinning cooling fan,
 *    TSOP SDRAM chips, VGA bracket, and gold AGP fingers
 * 3. Real 2000s Japanese anime/galgame-style character standees loaded from /public/vaporwave/anime/
 *    rendered with a custom Vaporwave CRT + chromatic duotone hologram shader
 */
export function createVaporwaveHardwareAndGalgame(): VaporwaveHardwareAndGalgameSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const postShaderMats: THREE.ShaderMaterial[] = [];
  const redrawers: Array<() => void> = [];

  /* ---- 1. Giant 3D Intel Pentium 4 CPU Monument ---- */
  const p4Canvas = document.createElement("canvas");
  p4Canvas.width = 512;
  p4Canvas.height = 512;
  const p4Ctx = p4Canvas.getContext("2d")!;
  drawPentium4IhsTexture(p4Ctx, 512, 512);
  const p4Tex = new THREE.CanvasTexture(p4Canvas);
  p4Tex.colorSpace = THREE.SRGBColorSpace;
  textures.push(p4Tex);
  redrawers.push(() => {
    drawPentium4IhsTexture(p4Ctx, 512, 512);
    p4Tex.needsUpdate = true;
  });

  const p4Group = new THREE.Group();
  p4Group.position.set(-72, 26, 18);
  p4Group.rotation.set(0.38, 0.45, -0.15);
  p4Group.name = "vaporwave-pentium4-cpu";

  const pcbGreenMat = new THREE.MeshStandardMaterial({
    color: 0x166b43,
    emissive: 0x092e1e,
    emissiveIntensity: 0.32,
    roughness: 0.42,
    metalness: 0.25,
  });
  const ihsTopMat = new THREE.MeshStandardMaterial({
    map: p4Tex,
    roughness: 0.24,
    metalness: 0.78,
  });
  const ihsSideMat = new THREE.MeshStandardMaterial({
    color: 0xd0dce8,
    roughness: 0.22,
    metalness: 0.85,
  });
  const goldPinMat = new THREE.MeshStandardMaterial({
    color: 0xffc83d,
    emissive: 0x7a4b04,
    emissiveIntensity: 0.4,
    roughness: 0.2,
    metalness: 0.92,
  });
  const smdCapMat = new THREE.MeshStandardMaterial({
    color: 0x8f5b28,
    roughness: 0.4,
    metalness: 0.5,
  });
  materials.push(pcbGreenMat, ihsTopMat, ihsSideMat, goldPinMat, smdCapMat);

  const p4SubGeo = new THREE.BoxGeometry(20, 1.1, 20);
  const p4IhsGeo = new THREE.BoxGeometry(15.2, 1.4, 15.2);
  const p4PinGeo = new THREE.CylinderGeometry(0.14, 0.14, 1.2, 5);
  const p4CapGeo = new THREE.BoxGeometry(0.85, 0.45, 0.45);
  geometries.push(p4SubGeo, p4IhsGeo, p4PinGeo, p4CapGeo);

  const p4Sub = new THREE.Mesh(p4SubGeo, pcbGreenMat);
  const p4Ihs = new THREE.Mesh(p4IhsGeo, [
    ihsSideMat, ihsSideMat, ihsTopMat, ihsSideMat, ihsSideMat, ihsSideMat,
  ]);
  p4Ihs.position.y = 1.2;
  p4Group.add(p4Sub, p4Ihs);

  // Perimeter SMD capacitors on top of PCB
  for (let i = -3; i <= 3; i++) {
    for (const side of [-8.6, 8.6]) {
      const capA = new THREE.Mesh(p4CapGeo, smdCapMat);
      capA.position.set(i * 2.1, 0.75, side);
      const capB = new THREE.Mesh(p4CapGeo, smdCapMat);
      capB.position.set(side, 0.75, i * 2.1);
      capB.rotation.y = Math.PI * 0.5;
      p4Group.add(capA, capB);
    }
  }

  // Gold PGA pin-grid array underside (instanced for crisp 60fps performance)
  const pinCount = 12 * 12;
  const pinInst = new THREE.InstancedMesh(p4PinGeo, goldPinMat, pinCount);
  const dummy = new THREE.Object3D();
  let pIdx = 0;
  for (let ix = 0; ix < 12; ix++) {
    for (let iz = 0; iz < 12; iz++) {
      dummy.position.set(-8.25 + ix * 1.5, -1.1, -8.25 + iz * 1.5);
      dummy.updateMatrix();
      pinInst.setMatrixAt(pIdx++, dummy.matrix);
    }
  }
  pinInst.instanceMatrix.needsUpdate = true;
  p4Group.add(pinInst);
  group.add(p4Group);

  /* ---- 2. Giant 3D NVIDIA RIVA TNT2 Ultra GPU Monument ---- */
  const tntCanvas = document.createElement("canvas");
  tntCanvas.width = 768;
  tntCanvas.height = 460;
  const tntCtx = tntCanvas.getContext("2d")!;
  drawRivaTnt2PcbTexture(tntCtx, 768, 460);
  const tntTex = new THREE.CanvasTexture(tntCanvas);
  tntTex.colorSpace = THREE.SRGBColorSpace;
  textures.push(tntTex);
  redrawers.push(() => {
    drawRivaTnt2PcbTexture(tntCtx, 768, 460);
    tntTex.needsUpdate = true;
  });

  const tntGroup = new THREE.Group();
  tntGroup.position.set(74, 27, 18);
  tntGroup.rotation.set(0.24, -0.42, 0.12);
  tntGroup.name = "vaporwave-riva-tnt2-gpu";

  const tntFaceMat = new THREE.MeshStandardMaterial({
    map: tntTex,
    roughness: 0.36,
    metalness: 0.35,
  });
  const blackChipMat = new THREE.MeshStandardMaterial({
    color: 0x161420,
    roughness: 0.45,
    metalness: 0.35,
  });
  const bracketMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5f2,
    roughness: 0.25,
    metalness: 0.88,
  });
  const vgaBlueMat = new THREE.MeshStandardMaterial({
    color: 0x1b65d6,
    emissive: 0x0c347a,
    emissiveIntensity: 0.4,
    roughness: 0.4,
  });
  const fanNeonMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x00f5ff).multiplyScalar(1.45),
    toneMapped: false,
  });
  materials.push(tntFaceMat, blackChipMat, bracketMat, vgaBlueMat, fanNeonMat);

  const pcbGeo = new THREE.BoxGeometry(26, 15.5, 0.75);
  const bracketGeo = new THREE.BoxGeometry(1.1, 18.2, 3.2);
  const vgaGeo = new THREE.BoxGeometry(1.4, 3.6, 2.2);
  const heatsinkGeo = new THREE.CylinderGeometry(4.4, 4.6, 1.6, 24);
  heatsinkGeo.rotateX(Math.PI / 2);
  const fanRingGeo = new THREE.TorusGeometry(4.5, 0.22, 8, 28);
  const fanBladeGeo = new THREE.BoxGeometry(6.8, 1.05, 0.32);
  const vramGeo = new THREE.BoxGeometry(2.4, 1.45, 0.55);
  const capCylGeo = new THREE.CylinderGeometry(0.55, 0.55, 1.5, 10);
  capCylGeo.rotateX(Math.PI / 2);
  geometries.push(pcbGeo, bracketGeo, vgaGeo, heatsinkGeo, fanRingGeo, fanBladeGeo, vramGeo, capCylGeo);

  const pcbMesh = new THREE.Mesh(pcbGeo, [
    pcbGreenMat, pcbGreenMat, pcbGreenMat, pcbGreenMat, tntFaceMat, tntFaceMat,
  ]);
  const bracket = new THREE.Mesh(bracketGeo, bracketMat);
  bracket.position.set(-13.4, -0.5, 0.8);
  const vgaPort = new THREE.Mesh(vgaGeo, vgaBlueMat);
  vgaPort.position.set(-14.2, 1.2, 1.0);

  // Circular heatsink + spinning fan blades over TNT2 core
  const heatsink = new THREE.Mesh(heatsinkGeo, blackChipMat);
  heatsink.position.set(-0.5, 0.5, 1.1);
  const fanRing = new THREE.Mesh(fanRingGeo, fanNeonMat);
  fanRing.position.set(-0.5, 0.5, 1.95);

  const fanRotor = new THREE.Group();
  fanRotor.position.set(-0.5, 0.5, 1.95);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(fanBladeGeo, bracketMat);
    blade.rotation.z = (b / 4) * Math.PI;
    fanRotor.add(blade);
  }

  // 8 black TSOP SDRAM chips arranged in L-pattern around the GPU core
  const vramSpots: Array<[number, number]> = [
    [-7.5, 4.8], [-4.2, 4.8], [-0.9, 4.8], [2.4, 4.8],
    [6.6, 3.2], [6.6, 0.8], [6.6, -1.6], [6.6, -4.0],
  ];
  for (const [vx, vy] of vramSpots) {
    const chip = new THREE.Mesh(vramGeo, blackChipMat);
    chip.position.set(vx, vy, 0.65);
    tntGroup.add(chip);
  }

  // Electrolytic capacitors along the right edge
  for (let c = 0; c < 4; c++) {
    const cap = new THREE.Mesh(capCylGeo, bracketMat);
    cap.position.set(10.6, 4.5 - c * 2.8, 1.1);
    tntGroup.add(cap);
  }

  tntGroup.add(pcbMesh, bracket, vgaPort, heatsink, fanRing, fanRotor);
  group.add(tntGroup);

  /* ---- 3. 2000s Japanese Galgame / Anime Character Standees with Vaporwave Post Shader ---- */
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const loader = new THREE.TextureLoader();

  const standeeDefs: Array<{
    file: string;
    w: number;
    h: number;
    pos: [number, number, number];
    rotY: number;
    tint: number;
    floating: boolean;
  }> = [
    { file: "galgame-higurashi.png", w: 10.5, h: 24.5, pos: [-24, 13.2, 18], rotY: 0.36, tint: 0x00f5ff, floating: false },
    { file: "wikipe-front.png", w: 15.5, h: 22.0, pos: [24, 12.0, 18], rotY: -0.36, tint: 0xff4fa3, floating: false },
    { file: "galgame-tsukihime.png", w: 24.0, h: 15.0, pos: [-62, 34.0, -76], rotY: 0.42, tint: 0xffbe0b, floating: true },
    { file: "wikipe-tan.png", w: 12.5, h: 23.5, pos: [-25, 12.6, -96], rotY: 0.25, tint: 0x72efdd, floating: false },
    { file: "commons-tan.png", w: 13.5, h: 20.5, pos: [25, 11.2, -96], rotY: -0.25, tint: 0xff4fa3, floating: false },
    { file: "anime-styles.png", w: 28.0, h: 16.5, pos: [62, 34.0, -76], rotY: -0.42, tint: 0xc77dff, floating: true },
    { file: "wikipe-tan.png", w: 12.8, h: 24.0, pos: [-38, 12.8, -372], rotY: 0.22, tint: 0x00f5ff, floating: false },
    { file: "galgame-higurashi.png", w: 10.2, h: 24.0, pos: [38, 13.0, -372], rotY: -0.22, tint: 0xff4fa3, floating: false },
    { file: "manga-2000s.jpg", w: 18.0, h: 24.5, pos: [-56, 36.0, -210], rotY: 0.34, tint: 0x72efdd, floating: true },
  ];

  const neonPedestalMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x00f5ff).multiplyScalar(1.45),
    toneMapped: false,
  });
  materials.push(neonPedestalMat);

  const floatingStandees: Array<{ mesh: THREE.Object3D; baseY: number; phase: number }> = [];

  for (let i = 0; i < standeeDefs.length; i++) {
    const def = standeeDefs[i];
    const tex = loader.load(`${basePath}/vaporwave/anime/${def.file}`);
    tex.colorSpace = THREE.SRGBColorSpace;
    textures.push(tex);

    const postMat = createAnimeStandeePostMaterial(tex, def.tint);
    materials.push(postMat);
    postShaderMats.push(postMat);

    const planeGeo = new THREE.PlaneGeometry(def.w, def.h);
    geometries.push(planeGeo);

    const holder = new THREE.Group();
    holder.position.set(def.pos[0], def.pos[1], def.pos[2]);
    holder.rotation.y = def.rotY;
    holder.add(new THREE.Mesh(planeGeo, postMat));

    if (!def.floating) {
      const pedGeo = new THREE.CylinderGeometry(def.w * 0.42, def.w * 0.48, 0.9, 16);
      geometries.push(pedGeo);
      const ped = new THREE.Mesh(pedGeo, neonPedestalMat);
      ped.position.y = -def.h * 0.5 - 0.35;
      holder.add(ped);
    } else {
      floatingStandees.push({ mesh: holder, baseY: def.pos[1], phase: i * 1.4 });
    }
    group.add(holder);
  }

  return {
    group,
    redrawText: () => {
      for (const fn of redrawers) fn();
    },
    update: (time: number) => {
      // Gentle levitation & slow exhibition rotation of Intel Pentium 4 CPU & RIVA TNT2 GPU
      p4Group.position.y = 26 + Math.sin(time * 1.1) * 2.2;
      p4Group.rotation.y = 0.45 + time * 0.34;
      p4Group.rotation.x = 0.38 + Math.sin(time * 0.7) * 0.12;

      tntGroup.position.y = 27 + Math.cos(time * 1.05) * 2.2;
      tntGroup.rotation.y = -0.42 - time * 0.32;
      fanRotor.rotation.z = time * 14.0;

      for (const m of postShaderMats) {
        m.uniforms.uTime.value = time;
      }
      for (const fs of floatingStandees) {
        fs.mesh.position.y = fs.baseY + Math.sin(time * 1.15 + fs.phase) * 2.0;
      }
    },
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
      for (const t of textures) t.dispose();
    },
  };
}
