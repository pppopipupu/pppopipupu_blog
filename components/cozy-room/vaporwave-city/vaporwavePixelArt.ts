import * as THREE from "three";
import { FONT_CN, FONT_EN } from "./vaporwavePalette";

export interface AnimePixelArtBundle {
  textures: THREE.CanvasTexture[];
  redrawText: () => void;
  dispose: () => void;
}

interface PixelArtworkSpec {
  titleCn: string;
  titleEn: string;
  subtitle: string;
  accent: string;
  secondary: string;
  bgTop: string;
  bgMid: string;
  bgBot: string;
  palette: Record<string, string>;
  rows: string[]; // 32 columns x 32 rows high-detail anime pixel art
}

const HIGH_DETAIL_ANIME_ARTWORKS: PixelArtworkSpec[] = [
  {
    // 0: 90s City-Pop Anime Girl (32x32 detailed portrait with headphones & twin hair highlights)
    titleCn: "電脳歌姫",
    titleEn: "CITY POP 98",
    subtitle: "CH-01",
    accent: "#ff3ea5",
    secondary: "#00f5ff",
    bgTop: "#150533",
    bgMid: "#47116e",
    bgBot: "#8c1d6c",
    palette: {
      H: "#ff3ea5", // hot pink hair
      h: "#ff88cc", // hair midtone
      L: "#ffd6f0", // hair specular shine
      D: "#7a1252", // hair shadow
      S: "#ffe4d6", // skin light
      s: "#f2bfa8", // skin shadow
      B: "#ff99b8", // anime cheek blush
      E: "#140829", // eye outline
      C: "#00f5ff", // cyan iris
      c: "#0088cc", // deep iris
      W: "#ffffff", // eye highlight / collar
      V: "#3b1766", // sailor uniform
      v: "#6e2cb5", // uniform mid
      Y: "#ffbe0b", // star clip & ribbon pin
      G: "#281242", // headphones dark
    },
    rows: [
      "..........HHHHHHHHHHHH..........",
      "........HHhhhhLLLLhhhhHH........",
      "......HHhhHHHHHHHHHHHHhhHH......",
      ".....HhhHHLLLLHHHHLLLLHHhhH.....",
      "....HhHHHHhhhhHHHHhhhhHHHHhH....",
      "...GhHHHHHHHHHHHHHHHHHHHHHHhG...",
      "..GGhHHHhhSSSSSSSSSSSShhHHHhGG..",
      "..GChHHhSSSSSSSSSSSSSSSShHHhCG..",
      "..GChHHhSShhSSSSSSSShhSShHHhCG..",
      "..GChHHhSShSSSSSSSSSShSShHHhCG..",
      "..GChHHhSSSSSSSSSSSSSSSShHHhCG..",
      "..GGhHHSSSEEEESSSSEEEESSSHHhGG..",
      "...DhHHSSSEWWESSSSEWWESSSHHhD...",
      "...DhHHSSSECcESSSSECcESSSHHhD...",
      "...DhHHSSSECCESSSSECCESSSHHhD...",
      "...DhHHSSBBSSSsSSsSSBBSSSHHhD...",
      "...DDhHSSSSSSSsSSsSSSSSSSHhDD...",
      "...DDhHHSSSSSSssssSSSSSSHHhDD...",
      "....DhHHHSSSSSSSSSSSSSSHHHhD....",
      "....DDhHHHSSssssssssSSHHHhDD....",
      "....DDhhHHHHSSssssSSHHHHhhDD....",
      "...DDDhhHHHHHVVWWVVHHHHHhhDDD...",
      "...DDhhHHVVVVVWWWWVVVVVHHhhDD...",
      "..DDDhhHVVvvVWWYYWWVvvVVHhhDDD..",
      "..DDhhHHVVvvVVWYYWVVvvVVHHhhDD..",
      "..DDhHHHVVvvVVVHHVVVvvVVHHHhDD..",
      "...DhHHHVVvvVVHHHHVVvvVVHHHhD...",
      "....DHHHVVVVVHHHHHHVVVVVHHHD....",
      "....DHHVVVVVVHH..HHVVVVVVHHD....",
      ".....DDVVVVVV......VVVVVVDD.....",
      ".......VVVV..........VVVV.......",
      "................................",
    ],
  },
  {
    // 1: Retro 90s Super-Mecha Unit-01 (32x32 detailed mechanical shading & glowing optics)
    titleCn: "初号機九八",
    titleEn: "MECHA UNIT-98",
    subtitle: "EVA-SYS",
    accent: "#00f5ff",
    secondary: "#38f9a5",
    bgTop: "#0e0624",
    bgMid: "#260d4d",
    bgBot: "#12264a",
    palette: {
      V: "#6c2bd9", // purple armor
      v: "#9d5cff", // purple highlight
      d: "#361273", // purple shadow
      G: "#00f5a0", // neon green trim
      g: "#00a86b", // dark green
      Y: "#ffbe0b", // gold V-fin & optics
      y: "#ff8800", // amber shadow
      C: "#00f5ff", // cyan sensor
      W: "#eef4ff", // white armor plates
      w: "#b8c7e0", // grey metal
      K: "#120924", // dark mechanical frame
      R: "#ff2a85", // red core
    },
    rows: [
      "..Y..........................Y..",
      "...Y........................Y...",
      "...YY......................YY...",
      "....YY......VVvvvvVV......YY....",
      ".....YY....VVvGGGGvVV....YY.....",
      "......YY..VVvGCCCCGvVV..YY......",
      ".......YYVVvVVRRRRVVvVVYY.......",
      "........YVVVVVVVVVVVVVVY........",
      "........VVvVVWWWWWVVvVVV........",
      ".......VVvVWWWWWWWWWVvVVV.......",
      ".......VVdVKKKKKKKKKVdVVV.......",
      ".......VVdVKYYKKKKYYKdVVV.......",
      ".......VVdVKKYYKKYYKKdVVV.......",
      ".......VVdVKKKKKKKKKKdVVV.......",
      "........VdVWWwGGGGwWWdVV........",
      "........VdVWWWwWWwWWWdVV........",
      ".........ddVVWWWWWWVVdd.........",
      ".......GGddVVvRRRRvVVddGG.......",
      "......GGGddVVVVVVVVVVddGGG......",
      ".....GGgddVVvVVWWVVvVVddgGG.....",
      "....GGgdddVVvVVCCVVvVVdddgGG....",
      "....GgddddVVVVVVVVVVVVddddgG....",
      "...GGddKKddVVvGGGGvVVddKKddGG...",
      "...GgddKKdddVVVVVVVVdddKKddgG...",
      "....dddKKddddVVwwVVddddKKddd....",
      ".......KKddddVVwwVVddddKK.......",
      ".......KKKddVVVVVVVVddKKK.......",
      "........KKKKdVV..VVdKKKK........",
      ".........KKKdVV..VVdKKK.........",
      "..........KKVV....VVKK..........",
      "................................",
      "................................",
    ],
  },
  {
    // 2: Cyber-Shrine Kitsune / Neko Maiden (32x32 detailed ears, shrine ribbon, spirit orb)
    titleCn: "電脳猫巫女",
    titleEn: "NEKO SHRINE",
    subtitle: "LUCKY-98",
    accent: "#72efdd",
    secondary: "#ff3ea5",
    bgTop: "#1a0638",
    bgMid: "#4d1066",
    bgBot: "#24174f",
    palette: {
      W: "#fff7ff", // white fur/hair
      w: "#d8c4eb", // lavender shadow
      P: "#ff3ea5", // neon pink inner ear & ribbon
      p: "#ff99cc", // soft pink
      R: "#e61c5d", // shrine red
      C: "#00f5ff", // cyan spirit orb & eyes
      c: "#0088aa", // deep cyan
      B: "#180830", // outline
      Y: "#ffbe0b", // gold bell
      S: "#ffe8dc", // skin
      M: "#72efdd", // mint glow
    },
    rows: [
      "...PP......................PP...",
      "...PWP....................PWP...",
      "..PWWPP..................PPWWP..",
      "..PWpWPP....WWWWWWWW....PPWpWP..",
      "..PWppWPP..WWwwwwwwWW..PPWppWP..",
      "..PWWppWPPPWWWWWWWWWWPPPWppWWP..",
      "...PWWWWWWWWWWWWWWWWWWWWWWWWP...",
      "....PWWWWWWWWWWWWWWWWWWWWWWP....",
      "....WWWWWWwwSSSSSSSSwwWWWWWW....",
      "....WWWWWwSSSSSSSSSSSSwWWWWW....",
      "...WWWWWWSSBBBSSSSBBBSSWWWWWW...",
      "...WWWWWWSSBWCSSSSCWCSSWWWWWW...",
      "...WWWWWWSSBCCSSSSCCBSSWWWWWW...",
      "...WWWWWSSppSSSsSSsSSppSSWWWWW..",
      "....WWWWSSSSSSSsSSsSSSSSSWWWW...",
      "....WWWWwSSSSSSSPPPSSSSSwWWWW...",
      ".....WWWwwSSSSSSSSSSSSwwWWW.....",
      "......WWWWwSSssssssSSwWWWW......",
      ".......WWWWWWRRWWWRRWWWWW.......",
      "......WWWWWRRRWYYWRRRWWWWW......",
      ".....WWWWWWRRRWYYWRRRWWWWWW.....",
      "....WWWWWRRRRRWWWWWRRRRRWWWW....",
      "....WWWRRRRRRWWWWWWWRRRRRWWW....",
      ".....WWRRRPPRWWMMWWRPPRRRWW.....",
      "......WRRRPPRWCMMCWRPPRRRW......",
      ".......RRRRRRWCCCCWRRRRRR.......",
      ".......RRRRRRRWMMWRRRRRRR.......",
      "........RRRRRRRRRRRRRRRR........",
      ".........RRRRR....RRRRR.........",
      "..........CCC......CCC..........",
      "................................",
      "................................",
    ],
  },
  {
    // 3: Midnight Tokyo Ramen & Izakaya Lantern (32x32 detailed bowl, narutomaki, steam)
    titleCn: "深夜拉麺屋",
    titleEn: "MIDNIGHT RAMEN",
    subtitle: "OPEN 24H",
    accent: "#ffbe0b",
    secondary: "#ff3ea5",
    bgTop: "#120426",
    bgMid: "#360a47",
    bgBot: "#1c0933",
    palette: {
      W: "#ffffff", // steam & naruto
      w: "#b8f2ff", // steam cyan tint
      Y: "#ffbe0b", // noodles & egg yolk
      y: "#ff8800", // broth amber
      P: "#ff2a85", // naruto swirl & neon trim
      G: "#38f9a5", // green onion
      g: "#00a86b", // nori seaweed
      R: "#d90429", // red ramen bowl
      r: "#8d0801", // bowl shadow
      C: "#00f5ff", // bowl pattern
      K: "#1b0b2e", // chopsticks / stand
      O: "#ff9e5e", // chashu pork
    },
    rows: [
      ".......W........w........W......",
      "......W........W........w.......",
      ".......w........W........W......",
      "........W......w........w.......",
      ".......w........W......W........",
      "...................KKK..........",
      ".................KKKK...........",
      "...............KKKK....gggg.....",
      ".............KKKK....gggggg.....",
      ".........ggKKKK....gggggggg.....",
      "........gggKKOOOOOgggggggg......",
      ".......gggOOOOyOyyOgggggg.......",
      "......WWPPWWOOyyyyOOGGYYY.......",
      ".....WWPWWPWWYYYYYYGGGYYYY......",
      "....WWPWWWWPWWYYYYYYYYYYYYY.....",
      "....WWPPWWPPWWyYYyYYyYYyYYY.....",
      "...RRRRRRRRRRRRRRRRRRRRRRRRR....",
      "...RRRRRRRRRRRRRRRRRRRRRRRRR....",
      "...RRCCRRCCRRCCRRCCRRCCRRCCR....",
      "....RRRRRRRRRRRRRRRRRRRRRRR.....",
      "....RRRRYYYYYYYYYYYYYYYRRRR.....",
      ".....RRRRRRRRRRRRRRRRRRRRR......",
      "......rrRRRRRRRRRRRRRRRrr.......",
      ".......rrrRRRRRRRRRRRrrr........",
      "........rrrrRRRRRRRrrrr.........",
      "..........rrrrrrrrrrr...........",
      "..........KKKKKKKKKKK...........",
      ".........KKKKKKKKKKKKK..........",
      "................................",
      "................................",
      "................................",
      "................................",
    ],
  },
  {
    // 4: Retro Synthwave Sports Car (AE86 / Countach silhouette cruising into sunset, 32x32)
    titleCn: "湾岸高速98",
    titleEn: "NIGHT DRIVE",
    subtitle: "TURBO",
    accent: "#ff5e62",
    secondary: "#00f5ff",
    bgTop: "#140430",
    bgMid: "#6b126e",
    bgBot: "#240046",
    palette: {
      Y: "#ffd166", // sunset sun top
      O: "#ff6b6b", // sunset sun mid
      P: "#ff2a85", // magenta horizon / taillights
      C: "#00f5ff", // cyan grid & trim
      c: "#0077b6", // deep cyan windshield
      W: "#f4ecff", // white retro coupe body
      w: "#a89cc8", // body shadow
      D: "#16072e", // road / tires
      R: "#ff1744", // glowing brake lights
      V: "#3c096c", // mountains
    },
    rows: [
      "...........YYYYYYYYYY...........",
      ".........YYYYYYYYYYYYYY.........",
      "........YYYYYYYYYYYYYYYY........",
      ".......OOOOOOOOOOOOOOOOOO.......",
      ".......OOOOOOOOOOOOOOOOOO.......",
      "......PPPPPPPPPPPPPPPPPPPP......",
      "..........................VV....",
      "...VV.PPPPPPPPPPPPPPPPPPPPVVV...",
      "..VVVV....................VVVV..",
      ".VVVVVVPPPPPPPPPPPPPPPPPPVVVVVV.",
      "VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV",
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
      "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
      "DDDDDDDDDDWWWWWWWWWWWWDDDDDDDDDD",
      "DDDDDDDDDWWccccccccccWWDDDDDDDDD",
      "DDDDDDDDWWccCCCCCCCCccWWDDDDDDDD",
      "DDDDDDDWWccccccccccccccWWDDDDDDD",
      "DDDDDDWWWWWWWWWWWWWWWWWWWWDDDDDD",
      "DDDDDWWwwwwwwwwwwwwwwwwwwWWDDDDD",
      "DDDDDWRRRRRWWCCCCCCWWRRRRRWDDDDD",
      "DDDDDWWRRRWWWPPPPPPWWWRRRWWDDDDD",
      "DDDDDWWWWWWWWWWWWWWWWWWWWWWDDDDD",
      "DDDDDwwDDDDwwwwwwwwwwDDDDwwDDDDD",
      "DDDDDwwDDDDwwwwwwwwwwDDDDwwDDDDD",
      "DDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDD",
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
      "DDDDD..C......DD......C..DDDDDDD",
      "DDDD..C.......DD.......C..DDDDDD",
      "DDD..C........DD........C..DDDDD",
      "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC",
      "D..C..........DD..........C..DDD",
      "..C...........DD...........C..DD",
    ],
  },
  {
    // 5: Magical Girl Crescent Moon & Starlight Wand (32x32)
    titleCn: "星屑魔法陣",
    titleEn: "STARLIGHT 99",
    subtitle: "MAGIC",
    accent: "#c77dff",
    secondary: "#ffbe0b",
    bgTop: "#0c0424",
    bgMid: "#2c0b59",
    bgBot: "#5c1470",
    palette: {
      Y: "#ffe066", // gold crescent & wand
      y: "#ff9f1c", // gold shadow
      W: "#ffffff", // star core
      C: "#00f5ff", // cyan sparkles
      P: "#ff3ea5", // pink gem & ribbon
      p: "#ff99dd", // soft pink cloud
      V: "#9d4edd", // violet aura
    },
    rows: [
      "......C.........................",
      ".....CWC.............YYYYYY.....",
      "......C............YYYYYYYYYY...",
      "..................YYYYYYYYYyy...",
      ".................YYYYY..........",
      "................YYYYY....C......",
      "...............YYYYY....CWC.....",
      "...............YYYY......C......",
      "...............YYYY.............",
      "...............YYYYY............",
      "......W.........YYYYY...........",
      ".....WPW.........YYYYYY.........",
      "....WPPPW.........YYYYYYYYyy....",
      "...WPPPPPW..........YYYYYYYY....",
      "....WPPPW.............YYYY......",
      ".....WPW........................",
      "......Y.....W...................",
      ".....YYY...CWC..................",
      "....YYYYY...W...................",
      ".....YYY........................",
      "......Y.........................",
      "......Y........ppppp............",
      "......Y......ppppppppp....C.....",
      ".....pYp....ppppppppppp..CWC....",
      "....ppYpp..ppppppppppppp..C.....",
      "...pppYpppppppppppppppppp.......",
      "..ppppYppppppppppppppppppp......",
      "......Y.........................",
      "......Y.........................",
      ".....YYY........................",
      "................................",
      "................................",
    ],
  },
];

function drawArtworkCanvas(ctx: CanvasRenderingContext2D, w: number, h: number, spec: PixelArtworkSpec) {
  // Rich stepped vaporwave sky backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, spec.bgTop);
  bg.addColorStop(0.55, spec.bgMid);
  bg.addColorStop(1, spec.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle retro dithered pixel grid
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  for (let x = 0; x < w; x += 12) ctx.fillRect(x, 0, 2, h);
  for (let y = 0; y < h; y += 12) ctx.fillRect(0, y, w, 2);

  // Draw 32x32 pixel artwork cleanly at 10px per pixel (320x320 inside 384x480)
  const pxSize = 10;
  const ox = Math.floor((w - 32 * pxSize) / 2);
  const oy = 26;

  // Inner dark pixel art stage with corner brackets
  ctx.fillStyle = "rgba(10, 4, 24, 0.72)";
  ctx.fillRect(ox - 8, oy - 8, 32 * pxSize + 16, 32 * pxSize + 16);
  ctx.strokeStyle = spec.secondary;
  ctx.lineWidth = 4;
  ctx.strokeRect(ox - 8, oy - 8, 32 * pxSize + 16, 32 * pxSize + 16);

  for (let r = 0; r < spec.rows.length; r++) {
    const row = spec.rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const color = spec.palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(ox + c * pxSize, oy + r * pxSize, pxSize, pxSize);
    }
  }

  // Outer pixel arcade frame
  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  // Corner pixel accent squares
  ctx.fillStyle = spec.secondary;
  ctx.fillRect(10, 10, 14, 14);
  ctx.fillRect(w - 24, 10, 14, 14);
  ctx.fillRect(10, h - 24, 14, 14);
  ctx.fillRect(w - 24, h - 24, 14, 14);

  // Lower title plaque
  const plaqueY = oy + 32 * pxSize + 20;
  ctx.fillStyle = "rgba(12, 4, 28, 0.92)";
  ctx.fillRect(18, plaqueY, w - 36, h - plaqueY - 18);
  ctx.strokeStyle = spec.secondary;
  ctx.lineWidth = 3;
  ctx.strokeRect(18, plaqueY, w - 36, h - plaqueY - 18);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = spec.accent;
  ctx.font = `500 34px ${FONT_CN}`;
  ctx.fillText(spec.titleCn, w / 2, plaqueY + 34);

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 24px ${FONT_EN}`;
  ctx.fillText(`${spec.titleEn}  [${spec.subtitle}]`, w / 2, plaqueY + 76);
}

export function createAnimePixelArtBundle(): AnimePixelArtBundle {
  const textures: THREE.CanvasTexture[] = [];
  const redrawers: Array<() => void> = [];

  for (const spec of HIGH_DETAIL_ANIME_ARTWORKS) {
    const canvas = document.createElement("canvas");
    canvas.width = 384;
    canvas.height = 480;
    const ctx = canvas.getContext("2d")!;
    drawArtworkCanvas(ctx, canvas.width, canvas.height, spec);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;

    textures.push(tex);
    redrawers.push(() => {
      drawArtworkCanvas(ctx, canvas.width, canvas.height, spec);
      tex.needsUpdate = true;
    });
  }

  return {
    textures,
    redrawText: () => {
      for (const fn of redrawers) fn();
    },
    dispose: () => {
      for (const t of textures) t.dispose();
    },
  };
}
