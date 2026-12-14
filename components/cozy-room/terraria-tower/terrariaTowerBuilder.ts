import * as THREE from "three";
import type { TerrariaTextureBundle } from "./terrariaTextures";
import { createTerrariaAssetFactory } from "./terrariaFurnitureAndNpcs";

export interface TerrariaTowerSystem {
  group: THREE.Group;
  update: (time: number) => void;
  dispose: () => void;
}

type FgBlock = "dirt" | "wood" | "ice" | "sand" | "stone" | "cloud" | "platform" | "gold";
type BgWall = "dirt" | "wood" | "stone" | "cloud";

const TILE = 1.0;
const FG_DEPTH = 6.2;
const BG_DEPTH = 0.5;
// Back wall sits strictly behind foreground blocks: zero coplanar faces, zero Z-fighting!
const BG_Z = -FG_DEPTH * 0.5 - BG_DEPTH * 0.5 - 0.04;

/**
 * Tile-by-tile 3D voxel reconstruction of the exact 14-story Terraria NPC Sky-Tower
 * & Floating Upper-Left Cloud/Sand Island from the user's screenshots.
 *
 * Uses unique (gx, gy) foreground & background tile maps rendered via InstancedMesh,
 * guaranteeing zero overlapping faces and zero Z-fighting. Front (+Z) is completely open.
 */
export function createTerrariaTower(textures: TerrariaTextureBundle): TerrariaTowerSystem {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const factory = createTerrariaAssetFactory(textures);

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  /* ---- Unique Tile Grids (Zero Duplicate Cells = Zero Z-Fighting) ---- */
  const fgMap = new Map<string, { x: number; y: number; kind: FgBlock }>();
  const bgMap = new Map<string, { x: number; y: number; kind: BgWall }>();

  const setFg = (x: number, y: number, kind: FgBlock) => {
    fgMap.set(`${x},${y}`, { x, y, kind });
  };
  const delFg = (x: number, y: number) => {
    fgMap.delete(`${x},${y}`);
  };
  const fillFg = (x1: number, y1: number, x2: number, y2: number, kind: FgBlock) => {
    for (let x = x1; x <= x2; x++) {
      for (let y = y1; y <= y2; y++) setFg(x, y, kind);
    }
  };
  const fillBg = (x1: number, y1: number, x2: number, y2: number, kind: BgWall) => {
    for (let x = x1; x <= x2; x++) {
      for (let y = y1; y <= y2; y++) bgMap.set(`${x},${y}`, { x, y, kind });
    }
  };
  const hollowRoom = (
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    wall: BgWall,
    frame: FgBlock,
    opts?: {
      floor?: FgBlock;
      ceil?: FgBlock;
      left?: FgBlock | "none";
      right?: FgBlock | "none";
    }
  ) => {
    fillBg(x1 + 1, y1 + 1, x2 - 1, y2 - 1, wall);
    fillFg(x1, y1, x2, y1, opts?.floor ?? frame);
    fillFg(x1, y2, x2, y2, opts?.ceil ?? frame);
    if (opts?.left !== "none") fillFg(x1, y1, x1, y2, opts?.left ?? frame);
    if (opts?.right !== "none") fillFg(x2, y1, x2, y2, opts?.right ?? frame);
  };

  const placeOnTile = (obj: THREE.Object3D, gx: number, floorGy: number, z = 0.2, scale = 0.72) => {
    obj.scale.setScalar(scale);
    const wy = floorGy + 0.5;
    obj.position.set(gx, wy, z);
    group.add(obj);
    const npcEntry = factory.animated.npcs.find((n) => n.group === obj);
    if (npcEntry) npcEntry.baseY = wy;
    return obj;
  };

  const addWallArt = (tex: THREE.CanvasTexture, gx: number, gy: number, w: number, h: number) => {
    const geo = trackGeo(new THREE.PlaneGeometry(w, h));
    const mat = trackMat(new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.75 }));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(gx, gy, BG_Z + BG_DEPTH * 0.5 + 0.08);
    group.add(mesh);
  };

  const addBanner = (gx: number, gy: number, colorHex: number) => {
    const geo = trackGeo(new THREE.BoxGeometry(0.8, 2.6, 0.14));
    const mat = trackMat(new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.8 }));
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(gx, gy, BG_Z + BG_DEPTH * 0.5 + 0.16);
    group.add(mesh);
  };

  /* ============================================================================
   * 1. LOWER SECTION (gy = 0..56 — exact tile map of 图片 (2).jpg)
   * ============================================================================ */

  // Floor 0: Ground Workshop (gy = 0..7, gx = 0..27)
  hollowRoom(0, 0, 27, 7, "wood", "wood");
  fillBg(7, 1, 19, 6, "stone");
  fillFg(8, 0, 15, 0, "dirt");
  for (let y = 1; y <= 3; y++) {
    delFg(0, y);
    delFg(27, y);
  }
  setFg(-1, 0, "platform");
  setFg(-2, -1, "platform");
  setFg(-3, -2, "platform");
  setFg(27, 8, "wood");

  placeOnTile(factory.createDoor(), 0, 0, 0, 0.82);
  placeOnTile(factory.createDoor(), 27, 0, 0, 0.82);
  placeOnTile(factory.createAnvil(), 6, 0, 0.3, 0.85);
  placeOnTile(factory.createTable(), 10.5, 0, -0.3, 0.82);
  placeOnTile(factory.createChair(1), 13.2, 0, -0.2, 0.82);
  placeOnTile(factory.createCampfire(), 16.5, 0, 0.4, 0.9);
  placeOnTile(factory.createChest(false), 22.5, 0, -0.4, 0.85);
  placeOnTile(factory.createTorch(true), 6, 3.5, -2.3, 0.85);
  placeOnTile(factory.createTorch(false), 21, 3.0, -2.3, 0.85);
  addWallArt(textures.trophySun, 12.5, 4.4, 2.8, 2.8);
  const disco = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.72, 12, 10)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xe6f2ff, roughness: 0.12, metalness: 0.95 }))
  );
  disco.position.set(18.5, 5.8, -0.5);
  group.add(disco);

  // Floor 1: Tax Collector + Chests + Right Open Wing (gy = 7..14)
  hollowRoom(1, 7, 17, 14, "wood", "wood");
  for (let y = 8; y <= 10; y++) delFg(17, y);
  fillFg(18, 7, 32, 7, "wood");
  addWallArt(textures.skeletonFrame, -0.2, 9.8, 1.7, 3.0);
  addWallArt(textures.trophySun, 6.5, 11.4, 2.8, 2.8);
  placeOnTile(
    factory.createNpc({
      name: "tax-collector",
      skin: 0xdcccb8,
      hair: 0x8a8a94,
      shirt: 0xd6d2cc,
      pants: 0x4a4542,
      hat: "cap",
      hatColor: 0x625e5c,
    }),
    2.6,
    7,
    0.5,
    0.85
  );
  placeOnTile(factory.createChest(false), 9.5, 7, -0.3, 0.82);
  placeOnTile(factory.createChest(false), 12.0, 7, -0.3, 0.82);
  placeOnTile(factory.createDoor(), 17, 7, 0, 0.82);
  placeOnTile(factory.createTorch(false), 2.5, 10.5, -2.3, 0.82);
  placeOnTile(factory.createTorch(false), 9.5, 11.0, -2.3, 0.82);
  placeOnTile(factory.createTorch(false), 13.5, 11.0, -2.3, 0.82);
  placeOnTile(factory.createChest(false), 19.8, 7, -0.3, 0.82);
  placeOnTile(factory.createFurnace(), 24.0, 7, -0.3, 0.9);
  placeOnTile(factory.createExtractinator(), 28.8, 7, 0.1, 0.9);

  // Floor 2: Heavy Workbench + Right Wing Gold Chest & Statue (gy = 14..21)
  hollowRoom(1, 14, 17, 21, "wood", "wood");
  for (let y = 15; y <= 17; y++) delFg(17, y);
  fillFg(18, 14, 32, 14, "platform");
  placeOnTile(factory.createChair(1), 6.2, 14, -0.2, 0.82);
  placeOnTile(factory.createTable(0x8884a2), 8.6, 14, -0.2, 0.82);
  placeOnTile(factory.createTable(), 13.5, 14, -0.2, 0.82);
  placeOnTile(factory.createDoor(), 17, 14, 0, 0.82);
  placeOnTile(factory.createTorch(false), 11.5, 17.5, -2.3, 0.82);
  placeOnTile(factory.createChest(true), 20.8, 14, -0.2, 0.85);
  placeOnTile(factory.createTable(0x6e4729), 24.8, 14, -0.3, 0.82);
  placeOnTile(factory.createStatue(), 29.0, 14, 0.2, 0.88);

  // Floor 3: Explorer/Merchant + Right Wing Forest Pylon (gy = 21..28)
  hollowRoom(1, 21, 17, 28, "wood", "wood");
  for (let y = 22; y <= 24; y++) delFg(17, y);
  fillFg(0, 23, 0, 25, "wood");
  fillFg(18, 21, 32, 21, "platform");
  placeOnTile(
    factory.createNpc({
      name: "merchant-explorer",
      skin: 0xf2c6a0,
      hair: 0x6b4226,
      shirt: 0x9c7244,
      pants: 0x5c3e24,
      hat: "explorer",
      hatColor: 0xc9a85c,
    }),
    4.5,
    21,
    0.5,
    0.85
  );
  placeOnTile(factory.createTable(0x9a92a8), 12.8, 21, -0.2, 0.82);
  placeOnTile(factory.createChair(-1), 15.2, 21, -0.2, 0.82);
  placeOnTile(factory.createDoor(), 17, 21, 0, 0.82);
  placeOnTile(factory.createTorch(false), 10.2, 24.5, -2.3, 0.82);
  placeOnTile(factory.createStatue(), 24.5, 21, -0.2, 0.88);
  placeOnTile(factory.createForestPylon(), 29.8, 21, 0.2, 0.92);

  // Floor 4: Framed Portrait + Diagonal Stairs & Potted Sakura Balcony (gy = 28..35)
  hollowRoom(1, 28, 17, 35, "wood", "wood");
  addWallArt(textures.paintingPortrait, 5.2, 31.8, 3.0, 3.0);
  addBanner(12.2, 32.8, 0xd9cfc2);
  placeOnTile(factory.createTorch(false), 8.2, 31.5, -2.3, 0.82);
  placeOnTile(factory.createChair(1), 11.4, 28, -0.2, 0.82);
  placeOnTile(factory.createTable(), 13.8, 28, -0.2, 0.82);
  for (let s = 0; s < 6; s++) setFg(18 + s, 30 - s, "platform");
  fillFg(18, 30, 31, 30, "platform");
  placeOnTile(factory.createPottedSakura(), 24.8, 30, 0.2, 0.9);

  // Floor 5: Dirt Wall Campfire Room + Blue Ice-Brick Overhang & Dryad! (gy = 35..41)
  hollowRoom(1, 35, 17, 41, "dirt", "wood", { left: "dirt", right: "ice" });
  fillFg(-1, 37, 0, 40, "dirt");
  fillFg(18, 34, 19, 35, "ice");
  setFg(18, 33, "ice");
  fillFg(17, 40, 19, 41, "ice");
  placeOnTile(factory.createTorch(false), 3.0, 37.5, -2.3, 0.82);
  placeOnTile(factory.createChair(1), 7.5, 35, -0.2, 0.82);
  placeOnTile(factory.createTable(), 10.2, 35, -0.2, 0.82);
  placeOnTile(factory.createCampfire(), 14.0, 35, 0.3, 0.88);
  placeOnTile(
    factory.createNpc({
      name: "dryad",
      skin: 0xf4c7a8,
      hair: 0x3ea846,
      shirt: 0x3b963f,
      pants: 0x2c7834,
      hat: "none",
    }),
    19.0,
    35,
    0.4,
    0.85
  );

  // Floor 6: Narrower Dirt Wall Witch Doctor Room + Bouncy Pink Slime (gy = 41..49)
  hollowRoom(4, 41, 16, 49, "dirt", "wood", { floor: "wood", ceil: "stone", left: "wood", right: "wood" });
  fillFg(2, 43, 3, 46, "dirt");
  fillFg(17, 41, 19, 41, "ice");
  placeOnTile(factory.createChair(1), 8.2, 41, -0.2, 0.82);
  placeOnTile(factory.createTorch(false), 9.2, 44.5, -2.3, 0.82);
  placeOnTile(factory.createTorch(false), 14.0, 44.5, -2.3, 0.82);
  placeOnTile(
    factory.createNpc({
      name: "witch-doctor",
      skin: 0x4c9e44,
      hair: 0x2b5c26,
      shirt: 0x8f6b32,
      pants: 0x4e371a,
      hat: "skull",
      hatColor: 0xe6dcc8,
      hasStaff: true,
      staffColor: 0xff6b35,
    }),
    11.4,
    41,
    0.5,
    0.86
  );
  placeOnTile(factory.createPinkSlime(), 18.4, 41, 0.4, 0.92);

  // Floor 7: Fluffy White Cloud Wall Tavernkeep Room (gy = 49..56 — Stitch Floor!)
  hollowRoom(5, 49, 16, 56, "cloud", "dirt", { floor: "stone", ceil: "stone", left: "wood", right: "stone" });
  fillBg(3, 50, 4, 54, "cloud");
  for (let y = 50; y <= 52; y++) delFg(16, y);
  fillFg(10, 56, 12, 56, "platform");
  placeOnTile(factory.createTable(), 8.4, 49, -0.3, 0.82);
  placeOnTile(factory.createTorch(false), 12.2, 51.2, -2.3, 0.82);
  placeOnTile(factory.createDoor(), 16, 49, 0, 0.82);
  placeOnTile(
    factory.createNpc({
      name: "tavernkeep",
      skin: 0xf2c29b,
      hair: 0xf2c29b,
      shirt: 0xf0ece6,
      pants: 0x6b472c,
      hat: "none",
    }),
    14.2,
    49,
    0.5,
    0.88
  );

  /* ============================================================================
   * 2. UPPER SECTION (gy = 56..114 — exact tile map of 图片 (1).jpg & 图片.jpg)
   * ============================================================================ */

  // Floor 8: Dye Trader Left + Extended Right Wing Dirt Room (gy = 56..64)
  hollowRoom(3, 56, 15, 64, "dirt", "dirt", { floor: "stone", ceil: "dirt", left: "dirt", right: "dirt" });
  hollowRoom(15, 56, 27, 64, "dirt", "dirt", { left: "none" });
  for (let y = 57; y <= 59; y++) delFg(15, y);
  fillFg(4, 57, 7, 57, "wood");
  placeOnTile(factory.createTable(), 5.8, 57, -0.2, 0.8);
  placeOnTile(factory.createTorch(false), 6.5, 60.5, -2.3, 0.82);
  placeOnTile(
    factory.createNpc({
      name: "dye-trader",
      skin: 0xd99b6c,
      hair: 0x261a2e,
      shirt: 0x5c3688,
      pants: 0x3b2259,
      hat: "turban",
      hatColor: 0x7b3fa8,
    }),
    9.2,
    56,
    0.5,
    0.85
  );
  placeOnTile(factory.createChair(-1), 11.4, 56, -0.2, 0.82);
  placeOnTile(factory.createDoor(), 15, 56, 0, 0.82);
  placeOnTile(factory.createStandingLamp(), 19.2, 56, -0.4, 0.88);
  placeOnTile(factory.createTable(), 22.0, 56, -0.3, 0.82);
  placeOnTile(factory.createChair(-1), 24.8, 56, -0.2, 0.82);

  // Floor 9: Mechanic Left + Wider Nurse Right Room (gy = 64..72)
  hollowRoom(3, 64, 15, 72, "dirt", "dirt");
  hollowRoom(15, 64, 32, 72, "dirt", "dirt", { left: "none" });
  fillFg(18, 64, 20, 64, "platform");
  fillFg(33, 65, 33, 70, "dirt");
  addBanner(5.2, 70.0, 0xb82424);
  placeOnTile(factory.createTable(), 6.5, 64, -0.2, 0.82);
  placeOnTile(
    factory.createNpc({
      name: "mechanic",
      skin: 0xf4c9a8,
      hair: 0xe66a1f,
      shirt: 0xc92c2c,
      pants: 0x523629,
      hat: "none",
    }),
    11.0,
    64,
    0.5,
    0.85
  );
  placeOnTile(factory.createChair(-1), 13.4, 64, -0.2, 0.82);
  placeOnTile(factory.createTorch(false), 10.5, 67.8, -2.3, 0.82);
  placeOnTile(factory.createTable(), 23.2, 64, -0.3, 0.82);
  placeOnTile(factory.createStandingLamp(), 25.5, 64, -0.4, 0.88);
  placeOnTile(factory.createChair(-1), 27.5, 64, -0.2, 0.82);
  placeOnTile(
    factory.createNpc({
      name: "nurse",
      skin: 0xf5cfb2,
      hair: 0x8f5b3c,
      shirt: 0xf2f2f5,
      pants: 0xe8e8ee,
      hat: "nurse",
      hatColor: 0xffffff,
    }),
    30.2,
    64,
    0.5,
    0.85
  );

  // Floor 10: Furnace & Bed Left + Elevated Wizard Right (gy = 72..80)
  hollowRoom(3, 72, 15, 80, "dirt", "dirt");
  hollowRoom(15, 72, 31, 80, "dirt", "dirt", { left: "none" });
  for (let y = 73; y <= 75; y++) delFg(15, y);
  fillFg(5, 76, 9, 76, "dirt");
  placeOnTile(factory.createTable(), 7.2, 76, -0.2, 0.78);
  placeOnTile(factory.createFurnace(), 7.0, 72, -0.3, 0.88);
  placeOnTile(factory.createBed(), 12.0, 72, -0.2, 0.85);
  placeOnTile(factory.createDoor(), 15, 72, 0, 0.82);
  placeOnTile(factory.createTorch(false), 12.2, 75.0, -2.3, 0.82);
  fillFg(24, 73, 30, 73, "dirt");
  placeOnTile(factory.createChair(1), 21.0, 72, -0.2, 0.82);
  placeOnTile(
    factory.createNpc({
      name: "wizard",
      skin: 0xf2c6a0,
      hair: 0xf0f0f5,
      shirt: 0x2c4b8f,
      pants: 0x1e3263,
      hat: "wizard",
      hatColor: 0x2d58b8,
      hasStaff: true,
      staffColor: 0x55f0ff,
    }),
    26.2,
    73,
    0.5,
    0.86
  );

  // Floor 11: Narrow Left Vertical Shaft + Center GIANT GOLD COIN HOARD + Open Right Cloud Balcony (gy = 80..92)
  hollowRoom(8, 80, 15, 92, "dirt", "dirt");
  fillFg(6, 82, 7, 88, "dirt");
  placeOnTile(factory.createChest(false), 9.6, 80, -0.3, 0.82);
  placeOnTile(factory.createChair(-1), 13.2, 80, -0.2, 0.82);
  placeOnTile(factory.createTorch(false), 12.2, 84.5, -2.3, 0.82);
  placeOnTile(factory.createTorch(false), 12.2, 88.5, -2.3, 0.82);

  hollowRoom(15, 80, 23, 86, "dirt", "dirt", { left: "none" });
  hollowRoom(15, 86, 23, 92, "dirt", "dirt", { left: "none" });
  // True voxel pyramid of sparkling GOLD COINS filling the vault!
  fillFg(16, 81, 22, 82, "gold");
  fillFg(17, 83, 21, 83, "gold");
  fillFg(18, 84, 20, 84, "gold");
  setFg(19, 85, "gold");
  placeOnTile(factory.createTorch(false), 21.2, 84.5, -2.3, 0.82);
  placeOnTile(factory.createChair(1), 17.2, 86, -0.2, 0.82);
  placeOnTile(factory.createTable(), 20.6, 86, -0.2, 0.8);

  // Open-Air Right Terrace Balcony (gx = 24..33, gy = 80) — NO roof!
  fillFg(24, 80, 33, 80, "dirt");
  setFg(24, 81, "gold");
  placeOnTile(
    factory.createNpc({
      name: "santa-festive",
      skin: 0xf5cfb0,
      hair: 0xf2f2f2,
      shirt: 0xd42c2c,
      pants: 0x991c1c,
      hat: "santa",
      hatColor: 0xe62e2e,
    }),
    27.5,
    80,
    0.5,
    0.88
  );

  // Floor 12: Left Overhang ("godly mengxin") + Guide Center + Right Stepped Wing (gy = 92..98)
  hollowRoom(1, 93, 9, 98, "dirt", "dirt", { right: "none" });
  fillFg(2, 91, 3, 92, "dirt");
  hollowRoom(9, 92, 24, 98, "dirt", "dirt", { left: "none" });
  fillFg(10, 92, 12, 92, "platform");
  fillBg(13, 94, 13, 97, "cloud");
  fillFg(25, 93, 25, 96, "dirt");

  placeOnTile(factory.createChair(1), 2.5, 93, -0.2, 0.78);
  placeOnTile(factory.createTable(), 4.8, 93, -0.2, 0.78);
  const player = placeOnTile(
    factory.createNpc({
      name: "godly-mengxin",
      skin: 0xe8c4a6,
      hair: 0x523426,
      shirt: 0x7c4a3a,
      pants: 0x3b2c38,
      hat: "cap",
      hatColor: 0x9c8b78,
      hasWings: true,
    }),
    6.8,
    93,
    0.5,
    0.86
  );
  const nameTag = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(7.2, 1.8)),
    trackMat(new THREE.MeshBasicMaterial({ map: textures.playerNameTag, transparent: true, side: THREE.DoubleSide }))
  );
  nameTag.position.set(0, 4.5, 0.3);
  player.add(nameTag);

  placeOnTile(
    factory.createNpc({
      name: "guide",
      skin: 0xf2c8a2,
      hair: 0x7a4e2b,
      shirt: 0x9e9278,
      pants: 0x455a78,
      hat: "none",
    }),
    11.0,
    92,
    0.5,
    0.86
  );
  placeOnTile(factory.createTorch(false), 14.2, 95.0, -2.3, 0.82);
  placeOnTile(factory.createChair(1), 17.8, 92, -0.2, 0.82);
  placeOnTile(factory.createTable(), 20.4, 92, -0.2, 0.82);

  // Floor 13: Iconic Top Fluffy Cloud Penthouse with Hanging T-Shaped Dirt Chandelier & Spire (gy = 98..106)
  hollowRoom(5, 98, 21, 106, "cloud", "dirt");
  fillBg(4, 105, 4, 106, "cloud");
  fillBg(22, 102, 22, 105, "cloud");
  fillFg(12, 103, 12, 105, "dirt");
  fillFg(10, 102, 14, 102, "dirt");
  setFg(10, 101, "dirt");
  setFg(14, 101, "dirt");
  fillFg(12, 107, 12, 114, "dirt");
  placeOnTile(factory.createTorch(false), 9.6, 98, -2.0, 0.88);
  placeOnTile(factory.createTable(), 14.0, 98, -0.2, 0.8);
  placeOnTile(factory.createChest(true), 16.8, 98, -0.2, 0.85);
  placeOnTile(factory.createChair(-1), 19.2, 98, -0.2, 0.82);

  /* ============================================================================
   * 3. FLOATING UPPER-LEFT SKY ISLAND (exact tile map of 图片.jpg)
   * ============================================================================ */
  hollowRoom(-27, 90, -15, 97, "cloud", "dirt");
  fillFg(-22, 97, -20, 97, "platform");
  setFg(-19, 89, "dirt");
  placeOnTile(
    factory.createNpc({
      name: "painter",
      skin: 0xf2c6a0,
      hair: 0x5c3620,
      shirt: 0xece8e2,
      pants: 0x4a5572,
      hat: "cap",
      hatColor: 0xc92c2c,
    }),
    -24.8,
    90,
    0.5,
    0.86
  );
  placeOnTile(factory.createTable(), -21.8, 90, -0.2, 0.78);
  placeOnTile(factory.createChair(-1), -18.8, 90, -0.2, 0.78);
  placeOnTile(factory.createTorch(false), -23.0, 93.5, -2.3, 0.82);

  // Adjacent Unfinished Sand-Block & Dirt Double Frame (gx = -15..-5, gy = 90..107)
  fillFg(-15, 90, -10, 90, "dirt");
  fillFg(-15, 97, -5, 97, "dirt");
  fillFg(-10, 91, -10, 105, "dirt");
  fillFg(-10, 91, -5, 91, "dirt");
  fillBg(-13, 91, -12, 93, "dirt");
  fillFg(-16, 98, -16, 105, "sand");
  fillFg(-15, 105, -10, 105, "dirt");
  fillFg(-15, 106, -11, 106, "sand");
  fillFg(-14, 107, -12, 107, "sand");
  fillFg(-5, 98, -5, 106, "sand");
  setFg(-6, 98, "sand");

  /* ============================================================================
   * 4. INSTANCED VOXEL MESH GENERATION (Zero Overlap, Zero Z-Fighting)
   * ============================================================================ */
  const fgMatMap: Record<FgBlock, THREE.Material> = {
    dirt: trackMat(new THREE.MeshStandardMaterial({ map: textures.dirtBlock, roughness: 0.92 })),
    wood: trackMat(new THREE.MeshStandardMaterial({ map: textures.woodBlock, roughness: 0.82 })),
    ice: trackMat(new THREE.MeshStandardMaterial({ map: textures.iceBrick, roughness: 0.32, metalness: 0.12 })),
    sand: trackMat(new THREE.MeshStandardMaterial({ map: textures.sandBlock, roughness: 0.9 })),
    stone: trackMat(new THREE.MeshStandardMaterial({ map: textures.stoneWall, roughness: 0.88 })),
    cloud: trackMat(new THREE.MeshStandardMaterial({ map: textures.cloudWall, roughness: 0.85 })),
    platform: trackMat(new THREE.MeshStandardMaterial({ map: textures.woodBlock, roughness: 0.8 })),
    gold: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.goldCoins,
        emissive: 0x7a5200,
        emissiveIntensity: 0.42,
        roughness: 0.25,
        metalness: 0.85,
      })
    ),
  };

  const bgMatMap: Record<BgWall, THREE.Material> = {
    dirt: trackMat(new THREE.MeshStandardMaterial({ map: textures.dirtWall, roughness: 0.95 })),
    wood: trackMat(new THREE.MeshStandardMaterial({ map: textures.woodWall, roughness: 0.88 })),
    stone: trackMat(new THREE.MeshStandardMaterial({ map: textures.stoneWall, roughness: 0.92 })),
    cloud: trackMat(
      new THREE.MeshStandardMaterial({
        map: textures.cloudWall,
        emissive: 0x3b3d4a,
        emissiveIntensity: 0.28,
        roughness: 0.85,
      })
    ),
  };

  const blockGeo = trackGeo(new THREE.BoxGeometry(TILE, TILE, FG_DEPTH));
  const platformGeo = trackGeo(new THREE.BoxGeometry(TILE, 0.36, FG_DEPTH * 0.78));
  const wallTileGeo = trackGeo(new THREE.BoxGeometry(TILE, TILE, BG_DEPTH));

  const fgBuckets = new Map<FgBlock, Array<{ x: number; y: number }>>();
  for (const cell of fgMap.values()) {
    const arr = fgBuckets.get(cell.kind) ?? [];
    arr.push({ x: cell.x, y: cell.y });
    fgBuckets.set(cell.kind, arr);
  }
  const dummy = new THREE.Object3D();
  for (const [kind, cells] of fgBuckets.entries()) {
    const geo = kind === "platform" ? platformGeo : blockGeo;
    const inst = new THREE.InstancedMesh(geo, fgMatMap[kind], cells.length);
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      dummy.position.set(c.x, kind === "platform" ? c.y + 0.32 : c.y, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  }

  const bgBuckets = new Map<BgWall, Array<{ x: number; y: number }>>();
  for (const cell of bgMap.values()) {
    const arr = bgBuckets.get(cell.kind) ?? [];
    arr.push({ x: cell.x, y: cell.y });
    bgBuckets.set(cell.kind, arr);
  }
  for (const [kind, cells] of bgBuckets.entries()) {
    const inst = new THREE.InstancedMesh(wallTileGeo, bgMatMap[kind], cells.length);
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i];
      dummy.position.set(c.x, c.y, BG_Z);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  }

  /* ============================================================================
   * 5. TERRARIA DUSK PINE FOREST BACKDROP
   * ============================================================================ */
  const skyGeo = trackGeo(new THREE.SphereGeometry(620, 32, 24));
  const skyMat = trackMat(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        varying vec3 vDir;
        void main() {
          float h = clamp(vDir.y, -0.2, 1.0);
          vec3 top = vec3(0.24, 0.19, 0.34);
          vec3 mid = vec3(0.49, 0.38, 0.48);
          vec3 hor = vec3(0.66, 0.50, 0.52);
          vec3 col = mix(hor, mid, smoothstep(-0.05, 0.28, h));
          col = mix(col, top, smoothstep(0.25, 0.75, h));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  group.add(new THREE.Mesh(skyGeo, skyMat));

  const meadowGeo = trackGeo(new THREE.PlaneGeometry(520, 320));
  meadowGeo.rotateX(-Math.PI / 2);
  const meadowMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b4d32, roughness: 0.95 }));
  const meadow = new THREE.Mesh(meadowGeo, meadowMat);
  meadow.position.set(0, -1.6, 0);
  group.add(meadow);

  const pineTrunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e211b, roughness: 0.95 }));
  const pineLeafMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2c3624, roughness: 0.92 }));
  const pineConeGeo = trackGeo(new THREE.ConeGeometry(9.5, 25, 7));
  const pineTrunkGeo = trackGeo(new THREE.CylinderGeometry(1.5, 2.2, 30, 6));

  const pineCoords: Array<[number, number, number]> = [
    [-72, -48, 1.7], [-44, -62, 2.1], [-12, -74, 1.8], [32, -62, 1.9], [64, -48, 1.8],
    [94, -56, 2.2], [-102, -68, 2.3], [118, -72, 2.3], [-58, -104, 2.5], [52, -106, 2.4],
  ];
  for (const [px, pz, sc] of pineCoords) {
    const pTree = new THREE.Group();
    const tr = new THREE.Mesh(pineTrunkGeo, pineTrunkMat);
    tr.position.y = 15;
    const c1 = new THREE.Mesh(pineConeGeo, pineLeafMat);
    c1.position.y = 28;
    const c2 = new THREE.Mesh(pineConeGeo, pineLeafMat);
    c2.position.y = 40;
    c2.scale.setScalar(0.8);
    const c3 = new THREE.Mesh(pineConeGeo, pineLeafMat);
    c3.position.y = 50;
    c3.scale.setScalar(0.58);
    pTree.add(tr, c1, c2, c3);
    pTree.position.set(px, -2, pz);
    pTree.scale.setScalar(sc);
    group.add(pTree);
  }

  const cloudPuffGeo = trackGeo(new THREE.BoxGeometry(10, 4.2, 3.8));
  const cloudPuffMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4e4e8, emissive: 0x42353d, emissiveIntensity: 0.25, roughness: 0.9 })
  );
  const cloudBehind = new THREE.Group();
  cloudBehind.position.set(32, 85, -14);
  for (const [ox, oy, sx] of [[0, 0, 1.7], [-8, -1, 1.1], [8, -1, 1.2], [2, 2.2, 0.9]] as const) {
    const p = new THREE.Mesh(cloudPuffGeo, cloudPuffMat);
    p.position.set(ox, oy, 0);
    p.scale.x = sx;
    cloudBehind.add(p);
  }
  group.add(cloudBehind);

  return {
    group,
    update: (time: number) => {
      for (let i = 0; i < factory.animated.torches.length; i++) {
        const fl = factory.animated.torches[i];
        const s = 0.9 + Math.sin(time * 9.5 + i * 2.1) * 0.14;
        fl.scale.set(s, 1.0 + Math.cos(time * 11.0 + i) * 0.18, s);
      }
      for (let i = 0; i < factory.animated.campfires.length; i++) {
        const cf = factory.animated.campfires[i];
        cf.scale.set(1.0 + Math.sin(time * 8 + i) * 0.08, 0.92 + Math.cos(time * 12 + i) * 0.16, 1.0);
      }
      if (factory.animated.pylonCrystal) {
        factory.animated.pylonCrystal.rotation.y = time * 1.4;
        factory.animated.pylonCrystal.position.y = 3.2 + Math.sin(time * 2.4) * 0.32;
      }
      if (factory.animated.slime) {
        const hop = Math.abs(Math.sin(time * 3.2));
        factory.animated.slime.scale.set(1.0 + (1 - hop) * 0.16, 0.85 + hop * 0.24, 1.0 + (1 - hop) * 0.16);
      }
      for (const gear of factory.animated.gears) {
        gear.rotation.z = time * 2.2;
      }
      for (const n of factory.animated.npcs) {
        n.group.position.y = n.baseY + Math.sin(time * 2.2 + n.phase) * 0.05;
        n.group.rotation.y = Math.sin(time * 0.75 + n.phase) * 0.2;
      }
      cloudBehind.position.x = 32 + Math.sin(time * 0.15) * 5;
    },
    dispose: () => {
      factory.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
