import * as THREE from "three";

export interface TerrariaTextureBundle {
  dirtBlock: THREE.CanvasTexture;
  dirtWall: THREE.CanvasTexture;
  woodBlock: THREE.CanvasTexture;
  woodWall: THREE.CanvasTexture;
  stoneWall: THREE.CanvasTexture;
  cloudWall: THREE.CanvasTexture;
  iceBrick: THREE.CanvasTexture;
  sandBlock: THREE.CanvasTexture;
  goldCoins: THREE.CanvasTexture;
  brickFurnace: THREE.CanvasTexture;
  paintingPortrait: THREE.CanvasTexture;
  trophySun: THREE.CanvasTexture;
  skeletonFrame: THREE.CanvasTexture;
  playerNameTag: THREE.CanvasTexture;
  dispose: () => void;
}

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makePixelTex(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
  list?: THREE.CanvasTexture[]
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  list?.push(tex);
  return tex;
}

export function createTerrariaTextures(): TerrariaTextureBundle {
  const all: THREE.CanvasTexture[] = [];

  // 1. Dirt Block (Terraria rich warm brown soil with rocky speckles)
  const dirtBlock = makePixelTex(
    32,
    32,
    (ctx, w, h) => {
      const rand = createRng(101);
      const shades = ["#7c5238", "#6b432c", "#8e6043", "#593622", "#9a6b4c"];
      for (let y = 0; y < h; y += 2) {
        for (let x = 0; x < w; x += 2) {
          ctx.fillStyle = shades[Math.floor(rand() * shades.length)];
          ctx.fillRect(x, y, 2, 2);
        }
      }
      ctx.strokeStyle = "#3a2114";
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, w - 2, h - 2);
    },
    [1, 1],
    all
  );

  // 2. Dark Terraria Dirt Back Wall (bumpy dark chocolate pebbles)
  const dirtWall = makePixelTex(
    64,
    64,
    (ctx, w, h) => {
      const rand = createRng(202);
      ctx.fillStyle = "#1b100a";
      ctx.fillRect(0, 0, w, h);
      const colors = ["#3b2416", "#2f1b10", "#492d1b", "#26150c"];
      for (let y = 0; y < h; y += 8) {
        for (let x = 0; x < w; x += 8) {
          const ox = (y / 8) % 2 === 0 ? 0 : 4;
          ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
          ctx.fillRect((x + ox) % w, y + 1, 6, 6);
          ctx.fillStyle = "#543521";
          ctx.fillRect((x + ox + 1) % w, y + 1, 2, 2);
        }
      }
    },
    [3, 2],
    all
  );

  // 3. Wood Plank Block (structural floors/ceilings)
  const woodBlock = makePixelTex(
    32,
    32,
    (ctx, w, h) => {
      const shades = ["#8a5d3b", "#784f31", "#9b6b46", "#664026"];
      for (let y = 0; y < h; y += 8) {
        ctx.fillStyle = shades[(y / 8) % shades.length];
        ctx.fillRect(0, y, w, 7);
        ctx.fillStyle = "#472b18";
        ctx.fillRect(0, y + 7, w, 1);
      }
      ctx.fillStyle = "#472b18";
      ctx.fillRect(15, 0, 1, 8);
      ctx.fillRect(7, 8, 1, 8);
      ctx.fillRect(23, 16, 1, 8);
      ctx.fillRect(11, 24, 1, 8);
    },
    [1, 1],
    all
  );

  // 4. Wood Plank Back Wall (horizontal dark oak boards)
  const woodWall = makePixelTex(
    64,
    64,
    (ctx, w, h) => {
      const rand = createRng(303);
      for (let y = 0; y < h; y += 8) {
        ctx.fillStyle = y % 16 === 0 ? "#4e3320" : "#442c1b";
        ctx.fillRect(0, y, w, 7);
        for (let x = 0; x < w; x += 4) {
          if (rand() > 0.65) {
            ctx.fillStyle = "#5c3d27";
            ctx.fillRect(x, y + 2, 4, 2);
          }
        }
        ctx.fillStyle = "#26160c";
        ctx.fillRect(0, y + 7, w, 1);
      }
    },
    [2, 2],
    all
  );

  // 5. Grey Stone Back Wall (Ground Floor Workshop)
  const stoneWall = makePixelTex(
    64,
    64,
    (ctx, w, h) => {
      const rand = createRng(404);
      ctx.fillStyle = "#2c2b30";
      ctx.fillRect(0, 0, w, h);
      const cols = ["#4a4952", "#3d3c44", "#57555e", "#33323a"];
      for (let y = 0; y < h; y += 8) {
        for (let x = 0; x < w; x += 12) {
          const ox = (y / 8) % 2 === 0 ? 0 : 6;
          ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
          ctx.fillRect((x + ox) % w, y + 1, 10, 6);
        }
      }
    },
    [2, 2],
    all
  );

  // 6. Fluffy White Cloud Back Wall (Tavernkeep floor, Top Penthouse, Left Sky Island)
  const cloudWall = makePixelTex(
    64,
    64,
    (ctx, w, h) => {
      const rand = createRng(505);
      ctx.fillStyle = "#dce2ed";
      ctx.fillRect(0, 0, w, h);
      const puffs = ["#ffffff", "#eef2f9", "#cbd4e4", "#b8c4d9"];
      for (let i = 0; i < 42; i++) {
        ctx.fillStyle = puffs[Math.floor(rand() * puffs.length)];
        const px = Math.floor(rand() * w);
        const py = Math.floor(rand() * h);
        const r = 6 + Math.floor(rand() * 10);
        ctx.fillRect(px - r / 2, py - r / 2, r, r * 0.75);
      }
    },
    [2, 1.5],
    all
  );

  // 7. Ice Brick (Blue/White frosted bricks on Dryad's overhang ledge)
  const iceBrick = makePixelTex(
    32,
    32,
    (ctx, w, h) => {
      ctx.fillStyle = "#9ec4e8";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#d4ebff";
      ctx.fillRect(2, 2, 12, 12);
      ctx.fillRect(18, 2, 12, 12);
      ctx.fillRect(8, 18, 14, 12);
      ctx.fillStyle = "#6c97c4";
      ctx.fillRect(0, 15, w, 2);
      ctx.fillRect(15, 0, 2, 16);
      ctx.fillRect(6, 16, 2, 16);
    },
    [1, 1],
    all
  );

  // 8. Sand / Gold-Flecked Block (Upper-left floating island frame)
  const sandBlock = makePixelTex(
    32,
    32,
    (ctx, w, h) => {
      const rand = createRng(606);
      const cols = ["#c9b073", "#b89c5e", "#dbca8e", "#9e8349"];
      for (let y = 0; y < h; y += 2) {
        for (let x = 0; x < w; x += 2) {
          ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
          ctx.fillRect(x, y, 2, 2);
        }
      }
    },
    [1, 1],
    all
  );

  // 9. Sparkling Gold Coin Pile Texture (Floor 12 iconic hoard!)
  const goldCoins = makePixelTex(
    64,
    64,
    (ctx, w, h) => {
      const rand = createRng(707);
      ctx.fillStyle = "#b57c08";
      ctx.fillRect(0, 0, w, h);
      const cols = ["#ffd93d", "#f5b700", "#fff3a1", "#d49100", "#ffea70"];
      for (let y = 0; y < h; y += 4) {
        for (let x = 0; x < w; x += 4) {
          ctx.fillStyle = cols[Math.floor(rand() * cols.length)];
          ctx.fillRect(x, y, 3, 3);
        }
      }
    },
    [2, 2],
    all
  );

  // 10. Red Brick Furnace Front
  const brickFurnace = makePixelTex(
    32,
    24,
    (ctx, w, h) => {
      ctx.fillStyle = "#8a3629";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#541e16";
      for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 1);
      // Glowing firebox opening
      ctx.fillStyle = "#1a0a06";
      ctx.fillRect(8, 10, 16, 12);
      ctx.fillStyle = "#ff5500";
      ctx.fillRect(10, 13, 12, 9);
      ctx.fillStyle = "#ffd13b";
      ctx.fillRect(12, 16, 8, 6);
    },
    undefined,
    all
  );

  // 11. Framed Terraria Portrait Painting (Floor 5)
  const paintingPortrait = makePixelTex(
    48,
    48,
    (ctx, w, h) => {
      ctx.fillStyle = "#7a532d";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#c9a56b";
      ctx.fillRect(3, 3, w - 6, h - 6);
      ctx.fillStyle = "#2b3b54";
      ctx.fillRect(6, 6, w - 12, h - 12);
      // Pale hooded/haired figure silhouette matching screenshot
      ctx.fillStyle = "#d9d4cc";
      ctx.fillRect(14, 12, 20, 16);
      ctx.fillStyle = "#b5b0c4";
      ctx.fillRect(16, 28, 16, 14);
      ctx.fillStyle = "#222533";
      ctx.fillRect(19, 19, 3, 3);
      ctx.fillRect(26, 19, 3, 3);
    },
    undefined,
    all
  );

  // 12. Sun / Eye Wall Trophy Plaque (Floors 1 & 2)
  const trophySun = makePixelTex(
    48,
    48,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#8a5a32";
      ctx.beginPath();
      ctx.arc(24, 24, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e0a952";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#1c1310";
      ctx.beginPath();
      ctx.arc(24, 24, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f5d79b";
      ctx.fillRect(21, 2, 6, 8);
      ctx.fillRect(21, 38, 6, 8);
      ctx.fillRect(2, 21, 8, 6);
      ctx.fillRect(38, 21, 8, 6);
    },
    undefined,
    all
  );

  // 13. Skeleton Frame (Floor 2 left)
  const skeletonFrame = makePixelTex(
    32,
    48,
    (ctx, w, h) => {
      ctx.fillStyle = "#291c18";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#6e5648";
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w - 4, h - 4);
      ctx.fillStyle = "#d6cfc2";
      ctx.fillRect(10, 8, 12, 12);
      ctx.fillStyle = "#1a1412";
      ctx.fillRect(12, 12, 3, 3);
      ctx.fillRect(17, 12, 3, 3);
      ctx.fillStyle = "#b8b0a4";
      ctx.fillRect(12, 22, 8, 18);
    },
    undefined,
    all
  );

  // 14. Floating Green Player Nametag ("godly mengxin")
  const playerNameTag = makePixelTex(
    256,
    64,
    (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.font = 'bold 30px "Comic Sans MS", "Maple Mono NL", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#081408";
      ctx.strokeText("godly mengxin", w / 2, h / 2);
      ctx.fillStyle = "#3dff6a";
      ctx.fillText("godly mengxin", w / 2, h / 2);
    },
    undefined,
    all
  );

  return {
    dirtBlock,
    dirtWall,
    woodBlock,
    woodWall,
    stoneWall,
    cloudWall,
    iceBrick,
    sandBlock,
    goldCoins,
    brickFurnace,
    paintingPortrait,
    trophySun,
    skeletonFrame,
    playerNameTag,
    dispose: () => {
      for (const t of all) t.dispose();
    },
  };
}
