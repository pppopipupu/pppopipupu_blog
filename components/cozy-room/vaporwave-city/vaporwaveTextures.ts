import * as THREE from "three";
import { FONT_CN, FONT_EN, createSeededRandom } from "./vaporwavePalette";

export interface VaporwaveTextureBundle {
  centerSign: THREE.CanvasTexture;
  win98Windows: THREE.CanvasTexture[];
  kdeDesktop: THREE.CanvasTexture;
  bashTerminal: THREE.CanvasTexture;
  animePixels: THREE.CanvasTexture[];
  kanjiSigns: THREE.CanvasTexture[];
  buildingFacades: THREE.CanvasTexture[];
  checkerMarble: THREE.CanvasTexture;
  vendingFront: THREE.CanvasTexture;
  cassetteFace: THREE.CanvasTexture;
  redrawAllText: () => void;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function drawWin98Bevel(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  inset = false
) {
  ctx.fillStyle = "#c0c0c0";
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = inset ? "#808080" : "#ffffff";
  ctx.fillRect(x, y, w, 2);
  ctx.fillRect(x, y, 2, h);
  ctx.fillStyle = inset ? "#404040" : "#dfdfdf";
  ctx.fillRect(x + 2, y + 2, w - 4, 2);
  ctx.fillRect(x + 2, y + 2, 2, h - 4);
  ctx.fillStyle = inset ? "#ffffff" : "#404040";
  ctx.fillRect(x, y + h - 2, w, 2);
  ctx.fillRect(x + w - 2, y, 2, h);
  ctx.fillStyle = inset ? "#dfdfdf" : "#808080";
  ctx.fillRect(x + 2, y + h - 4, w - 4, 2);
  ctx.fillRect(x + w - 4, y + 2, 2, h - 4);
}

function drawPixelMatrix(
  ctx: CanvasRenderingContext2D,
  rows: string[],
  palette: Record<string, string>,
  offsetX: number,
  offsetY: number,
  pixelSize: number
) {
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      const ch = row[c];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(offsetX + c * pixelSize, offsetY + r * pixelSize, pixelSize, pixelSize);
    }
  }
}

function drawCenterSign(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);

  // Translucent neon glass backing plate
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "rgba(24, 6, 52, 0.88)");
  bg.addColorStop(0.55, "rgba(56, 12, 92, 0.84)");
  bg.addColorStop(1, "rgba(20, 6, 44, 0.90)");
  ctx.fillStyle = bg;
  ctx.fillRect(28, 28, w - 56, h - 56);

  // Subtle scanlines inside sign plate
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  for (let y = 32; y < h - 32; y += 8) {
    ctx.fillRect(32, y, w - 64, 3);
  }

  // Double neon frame (magenta outer + cyan inner)
  ctx.strokeStyle = "#ff2a85";
  ctx.lineWidth = 10;
  ctx.shadowColor = "#ff2a85";
  ctx.shadowBlur = 28;
  ctx.strokeRect(32, 32, w - 64, h - 64);

  ctx.strokeStyle = "#00f5ff";
  ctx.lineWidth = 4;
  ctx.shadowColor = "#00f5ff";
  ctx.shadowBlur = 18;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  // Top fictional Japanese Gojuon furigana header (Maple Mono NL)
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 42px ${FONT_CN}`;
  ctx.shadowColor = "#00f5ff";
  ctx.shadowBlur = 18;
  ctx.fillStyle = "#72efdd";
  ctx.fillText("╔═══ 仮想五十音 ◈ プッ・ポ・ピ・プ・プ ═══╗", w / 2, 118);

  // Individual fictional Gojuon ruby syllables positioned directly above "pppopipupu"
  const rubyItems = [
    { kana: "ぷっ", x: w * 0.23 },
    { kana: "ぽ゚", x: w * 0.365 },
    { kana: "ぴ゚", x: w * 0.49 },
    { kana: "ぷ゚", x: w * 0.625 },
    { kana: "ぷぁ", x: w * 0.765 },
  ];
  ctx.font = `500 68px ${FONT_CN}`;
  for (const item of rubyItems) {
    // Chromatic offset for ruby kana
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255, 42, 133, 0.8)";
    ctx.fillText(item.kana, item.x - 4, 212);
    ctx.fillStyle = "rgba(0, 245, 255, 0.8)";
    ctx.fillText(item.kana, item.x + 4, 212);
    ctx.shadowColor = "#ffbe0b";
    ctx.shadowBlur = 22;
    ctx.fillStyle = "#fff3b0";
    ctx.fillText(item.kana, item.x, 212);
  }

  // Main Hero Text "pppopipupu" in Comic Sans MS with chromatic aberration + neon gradient
  const mainY = 445;
  ctx.font = `bold 242px ${FONT_EN}`;

  // Chromatic aberration red/magenta & cyan ghosts
  ctx.shadowBlur = 24;
  ctx.shadowColor = "#ff2a85";
  ctx.fillStyle = "rgba(255, 42, 133, 0.85)";
  ctx.fillText("pppopipupu", w / 2 - 11, mainY + 4);

  ctx.shadowColor = "#00f5ff";
  ctx.fillStyle = "rgba(0, 245, 255, 0.85)";
  ctx.fillText("pppopipupu", w / 2 + 11, mainY - 4);

  // Pearlescent vaporwave fill gradient
  const textGrad = ctx.createLinearGradient(0, mainY - 125, 0, mainY + 115);
  textGrad.addColorStop(0.0, "#ffffff");
  textGrad.addColorStop(0.35, "#ff99dd");
  textGrad.addColorStop(0.55, "#fff5ff");
  textGrad.addColorStop(0.78, "#72efdd");
  textGrad.addColorStop(1.0, "#ff2a85");

  ctx.shadowColor = "#ff3ea5";
  ctx.shadowBlur = 32;
  ctx.fillStyle = textGrad;
  ctx.fillText("pppopipupu", w / 2, mainY);

  ctx.shadowBlur = 0;
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#ffffff";
  ctx.strokeText("pppopipupu", w / 2, mainY);

  // Bottom bilingual tagline (Maple Mono NL for CN + Comic Sans MS for EN)
  ctx.font = `500 40px ${FONT_CN}`;
  ctx.shadowColor = "#ff2a85";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#ff99dd";
  ctx.fillText("蒸汽波梦幻都市  ★  虚拟海滨广场", w * 0.34, 650);

  ctx.font = `bold 40px ${FONT_EN}`;
  ctx.shadowColor = "#00f5ff";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#00f5ff";
  ctx.fillText("A E S T H E T I C  1 9 9 8", w * 0.74, 650);
  ctx.shadowBlur = 0;
}

function drawWin98Window(ctx: CanvasRenderingContext2D, w: number, h: number, variant: number) {
  drawWin98Bevel(ctx, 0, 0, w, h, false);

  // Title bar
  const tb = ctx.createLinearGradient(8, 8, w - 8, 8);
  tb.addColorStop(0, "#000080");
  tb.addColorStop(0.65, "#1084d0");
  tb.addColorStop(1, "#ff2a85");
  ctx.fillStyle = tb;
  ctx.fillRect(8, 8, w - 16, 44);

  // Window control buttons
  const btnLabels = ["_", "□", "X"];
  for (let i = 0; i < 3; i++) {
    const bx = w - 122 + i * 36;
    drawWin98Bevel(ctx, bx, 14, 32, 32, false);
    ctx.fillStyle = "#000000";
    ctx.font = `bold 20px ${FONT_EN}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(btnLabels[i], bx + 16, 31);
  }

  ctx.textAlign = "left";
  ctx.textBaseline = "middle";

  if (variant === 0) {
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 24px ${FONT_EN}`;
    ctx.fillText("Vaporwave_City_98.exe - pppopipupu", 20, 30);

    // Classic info icon circle
    ctx.fillStyle = "#00f5ff";
    ctx.beginPath();
    ctx.arc(72, 130, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#000080";
    ctx.font = `bold 44px ${FONT_EN}`;
    ctx.textAlign = "center";
    ctx.fillText("i", 72, 132);

    ctx.textAlign = "left";
    ctx.fillStyle = "#120428";
    ctx.font = `500 28px ${FONT_CN}`;
    ctx.fillText("欢迎进入 pppopipupu 蒸汽波都市！", 128, 108);
    ctx.font = `bold 25px ${FONT_EN}`;
    ctx.fillStyle = "#5a189a";
    ctx.fillText("System Status: 1998.08  [Saturn Orbit OK]", 128, 152);

    // Inset progress bar
    drawWin98Bevel(ctx, 28, 204, w - 56, 44, true);
    for (let i = 0; i < 18; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#000080" : "#ff2a85";
      ctx.fillRect(36 + i * 36, 212, 28, 28);
    }

    ctx.fillStyle = "#120428";
    ctx.font = `500 22px ${FONT_CN}`;
    ctx.fillText("正在载入海滩棕榈树与虚拟记忆体... 98%", 32, 276);

    // Classic OK / Cancel buttons
    drawWin98Bevel(ctx, w / 2 - 160, h - 78, 140, 48, false);
    drawWin98Bevel(ctx, w / 2 + 20, h - 78, 140, 48, false);
    ctx.fillStyle = "#000000";
    ctx.textAlign = "center";
    ctx.font = `bold 24px ${FONT_EN}`;
    ctx.fillText("OK", w / 2 - 90, h - 54);
    ctx.font = `500 22px ${FONT_CN}`;
    ctx.fillText("美学确认", w / 2 + 90, h - 54);
  } else if (variant === 1) {
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 24px ${FONT_EN}`;
    ctx.fillText("VaporPlayer 98 - 420.midi", 20, 30);

    // Dark LCD equalizer screen
    drawWin98Bevel(ctx, 24, 68, w - 48, 180, true);
    ctx.fillStyle = "#090418";
    ctx.fillRect(28, 72, w - 56, 172);

    const bars = [0.45, 0.82, 0.64, 0.94, 0.55, 0.78, 0.9, 0.42, 0.71, 0.88, 0.58, 0.66, 0.48, 0.85];
    for (let i = 0; i < bars.length; i++) {
      const bh = bars[i] * 115;
      const bx = 46 + i * 48;
      const g = ctx.createLinearGradient(0, 234 - bh, 0, 234);
      g.addColorStop(0, "#ff2a85");
      g.addColorStop(0.5, "#00f5ff");
      g.addColorStop(1, "#72efdd");
      ctx.fillStyle = g;
      ctx.fillRect(bx, 234 - bh, 34, bh);
    }
    ctx.fillStyle = "#00f5ff";
    ctx.font = `500 24px ${FONT_CN}`;
    ctx.fillText("♪ 正在播放: 仮想現実の午後 (1998 Remix)", 44, 102);

    // Transport buttons
    const labels = ["|<", "PLAY", "||", "[]", ">|"];
    for (let i = 0; i < labels.length; i++) {
      const bx = 36 + i * 136;
      drawWin98Bevel(ctx, bx, 272, 120, 52, false);
      ctx.fillStyle = "#000080";
      ctx.textAlign = "center";
      ctx.font = `bold 22px ${FONT_EN}`;
      ctx.fillText(labels[i], bx + 60, 298);
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#120428";
    ctx.font = `bold 22px ${FONT_EN}`;
    ctx.fillText("Stereo 44kHz  |  04:20 / 07:12  |  CH-98", 36, 356);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 24px ${FONT_EN}`;
    ctx.fillText("Internet Explorer 4.0 - pppopipupu", 20, 30);

    // Address bar
    ctx.fillStyle = "#000000";
    ctx.font = `bold 20px ${FONT_EN}`;
    ctx.fillText("Address:", 20, 80);
    drawWin98Bevel(ctx, 118, 60, w - 140, 40, true);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(122, 64, w - 148, 32);
    ctx.fillStyle = "#000080";
    ctx.font = `bold 20px ${FONT_EN}`;
    ctx.fillText("http://pppopipupu.neocities.org/vapor98.htm", 132, 81);

    // Viewport
    drawWin98Bevel(ctx, 20, 114, w - 40, h - 134, true);
    const vp = ctx.createLinearGradient(24, 118, 24, h - 24);
    vp.addColorStop(0, "#1c0542");
    vp.addColorStop(0.6, "#ff2a85");
    vp.addColorStop(1, "#00f5ff");
    ctx.fillStyle = vp;
    ctx.fillRect(24, 118, w - 48, h - 142);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fff3b0";
    ctx.font = `bold 46px ${FONT_EN}`;
    ctx.fillText("~ pppopipupu Home ~", w / 2, 185);
    ctx.fillStyle = "#ffffff";
    ctx.font = `500 28px ${FONT_CN}`;
    ctx.fillText("欢迎光临 1998 蒸汽波个人主页", w / 2, 248);
    ctx.fillStyle = "#00f5ff";
    ctx.font = `bold 24px ${FONT_EN}`;
    ctx.fillText("Visitor Counter: 0 0 9 8 4 2", w / 2, 310);
  }
}

function drawEarlyKdeDesktop(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Early KDE 2.x/3.0 classic deep blue-teal wallpaper
  const wp = ctx.createLinearGradient(0, 0, w, h);
  wp.addColorStop(0, "#1b3b6f");
  wp.addColorStop(0.55, "#2b5996");
  wp.addColorStop(1, "#4c2c72");
  ctx.fillStyle = wp;
  ctx.fillRect(0, 0, w, h);

  // Subtle KDE gear watermark on wallpaper
  ctx.save();
  ctx.translate(w * 0.8, h * 0.42);
  ctx.strokeStyle = "rgba(180, 225, 255, 0.14)";
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(0, 0, 115, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.fillStyle = "rgba(180, 225, 255, 0.14)";
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(-16, -148, 32, 36);
    ctx.restore();
  }
  ctx.fillStyle = "rgba(210, 240, 255, 0.18)";
  ctx.font = `bold 124px ${FONT_EN}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("K", 0, 6);
  ctx.restore();

  // Desktop icons on left column
  const icons = [
    { label: "Home", color: "#72efdd" },
    { label: "Konqueror", color: "#4cc9f0" },
    { label: "Konsole", color: "#ff99dd" },
    { label: "pppopipupu", color: "#ffbe0b" },
    { label: "Trash", color: "#c0c0c0" },
  ];
  for (let i = 0; i < icons.length; i++) {
    const iy = 36 + i * 102;
    ctx.fillStyle = icons[i].color;
    ctx.fillRect(36, iy, 46, 42);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, iy, 46, 42);
    ctx.fillStyle = "#ffffff";
    ctx.font = `bold 17px ${FONT_EN}`;
    ctx.textAlign = "center";
    ctx.fillText(icons[i].label, 59, iy + 62);
  }

  // Konqueror File Manager Window (Keramik / Plastik style)
  const wx = 148;
  const wy = 46;
  const ww = 660;
  const wh = 400;
  ctx.fillStyle = "#dcdad5";
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeStyle = "#5c7ca8";
  ctx.lineWidth = 4;
  ctx.strokeRect(wx, wy, ww, wh);

  const kBar = ctx.createLinearGradient(wx, wy, wx, wy + 40);
  kBar.addColorStop(0, "#6396d8");
  kBar.addColorStop(0.5, "#3b6eb5");
  kBar.addColorStop(1, "#274c82");
  ctx.fillStyle = kBar;
  ctx.fillRect(wx + 2, wy + 2, ww - 4, 40);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `bold 21px ${FONT_EN}`;
  ctx.fillText("Konqueror - /home/pppop/vaporwave_city", wx + 18, wy + 22);

  // KDE titlebar buttons
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = "#a5c8f2";
    ctx.fillRect(wx + ww - 102 + i * 30, wy + 9, 24, 24);
    ctx.strokeStyle = "#1b3b6f";
    ctx.lineWidth = 2;
    ctx.strokeRect(wx + ww - 102 + i * 30, wy + 9, 24, 24);
  }

  // Location bar
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(wx + 16, wy + 54, ww - 32, 34);
  ctx.strokeStyle = "#8a99ad";
  ctx.strokeRect(wx + 16, wy + 54, ww - 32, 34);
  ctx.fillStyle = "#1b3b6f";
  ctx.font = `500 20px ${FONT_CN}`;
  ctx.fillText("Location: file:/home/pppop/虚拟城市/kde2", wx + 26, wy + 72);

  // Directory view pane
  ctx.fillStyle = "#f7f9fc";
  ctx.fillRect(wx + 16, wy + 102, ww - 32, wh - 118);
  ctx.strokeRect(wx + 16, wy + 102, ww - 32, wh - 118);

  const files = [
    { name: "saturn_rings.3d", col: "#ff2a85" },
    { name: "palm_beach.tex", col: "#00b4d8" },
    { name: "pppopipupu.rc", col: "#9d4edd" },
    { name: "anime_pixel/", col: "#ff9e00" },
    { name: "kde2_theme.kth", col: "#3b6eb5" },
    { name: "README_中文.txt", col: "#2ec4b6" },
  ];
  for (let i = 0; i < files.length; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const fx = wx + 54 + col * 205;
    const fy = wy + 132 + row * 124;
    ctx.fillStyle = files[i].col;
    ctx.fillRect(fx, fy, 64, 52);
    ctx.strokeStyle = "#1b3b6f";
    ctx.strokeRect(fx, fy, 64, 52);
    ctx.fillStyle = "#1a1a2e";
    ctx.font = `500 18px ${FONT_CN}`;
    ctx.textAlign = "center";
    ctx.fillText(files[i].name, fx + 32, fy + 76);
  }

  // Secondary floating KSirc / KDE Panel Info
  const sx = 635;
  const sy = 250;
  ctx.fillStyle = "#e6e8ef";
  ctx.fillRect(sx, sy, 350, 260);
  ctx.strokeStyle = "#ff2a85";
  ctx.lineWidth = 3;
  ctx.strokeRect(sx, sy, 350, 260);
  ctx.fillStyle = "#3b6eb5";
  ctx.fillRect(sx + 2, sy + 2, 346, 34);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.font = `bold 18px ${FONT_EN}`;
  ctx.fillText("KSirc - #kde-vaporwave", sx + 12, sy + 20);
  ctx.fillStyle = "#10182b";
  ctx.fillRect(sx + 12, sy + 46, 326, 200);
  ctx.fillStyle = "#72efdd";
  ctx.font = `500 18px ${FONT_CN}`;
  ctx.fillText("<pppop> KDE 2.2 启动完成!", sx + 22, sy + 80);
  ctx.fillStyle = "#ff99dd";
  ctx.fillText("<saturn> 轨道信号稳定 99%", sx + 22, sy + 116);
  ctx.fillStyle = "#fff3b0";
  ctx.font = `bold 18px ${FONT_EN}`;
  ctx.fillText("<kwin> AESTHETIC MODE ON", sx + 22, sy + 154);
  ctx.fillStyle = "#00f5ff";
  ctx.font = `500 18px ${FONT_CN}`;
  ctx.fillText("<neko> 欢迎来到梦境都市~", sx + 22, sy + 192);

  // Bottom KDE Kicker Panel
  const ph = 64;
  const py = h - ph;
  const kicker = ctx.createLinearGradient(0, py, 0, h);
  kicker.addColorStop(0, "#e8edf5");
  kicker.addColorStop(1, "#aeb8c9");
  ctx.fillStyle = kicker;
  ctx.fillRect(0, py, w, ph);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, py, w, 3);

  // Iconic K-Menu button
  ctx.fillStyle = "#2b6cb0";
  ctx.fillRect(10, py + 8, 96, 48);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(10, py + 8, 96, 48);
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 28px ${FONT_EN}`;
  ctx.textAlign = "center";
  ctx.fillText("K", 36, py + 34);
  ctx.font = `bold 18px ${FONT_EN}`;
  ctx.fillText("KDE", 74, py + 34);

  // Virtual desktop pager (1 2 3 4)
  for (let i = 0; i < 4; i++) {
    const px = 124 + i * 44;
    ctx.fillStyle = i === 0 ? "#3b6eb5" : "#cfd6e3";
    ctx.fillRect(px, py + 12, 38, 40);
    ctx.strokeStyle = "#4a5568";
    ctx.strokeRect(px, py + 12, 38, 40);
    ctx.fillStyle = i === 0 ? "#ffffff" : "#1a202c";
    ctx.font = `bold 18px ${FONT_EN}`;
    ctx.fillText(String(i + 1), px + 19, py + 34);
  }

  // Taskbar items
  const tasks = ["Konqueror", "KSirc", "pppopipupu"];
  for (let i = 0; i < tasks.length; i++) {
    const tx = 318 + i * 185;
    ctx.fillStyle = i === 0 ? "#b8c7de" : "#dde3ee";
    ctx.fillRect(tx, py + 10, 174, 44);
    ctx.strokeStyle = "#5a6b82";
    ctx.strokeRect(tx, py + 10, 174, 44);
    ctx.fillStyle = "#1a202c";
    ctx.font = `bold 18px ${FONT_EN}`;
    ctx.fillText(tasks[i], tx + 87, py + 34);
  }

  // KDE Digital Clock
  ctx.fillStyle = "#1a202c";
  ctx.fillRect(w - 118, py + 10, 106, 44);
  ctx.fillStyle = "#00f5ff";
  ctx.font = `500 24px ${FONT_CN}`;
  ctx.fillText("04:20", w - 65, py + 34);
}

function drawBashTerminal(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Terminal dark glass + retro chrome border
  ctx.fillStyle = "#1c1230";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#00f5ff";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // Titlebar
  const bar = ctx.createLinearGradient(0, 0, w, 0);
  bar.addColorStop(0, "#240046");
  bar.addColorStop(0.5, "#7b2cbf");
  bar.addColorStop(1, "#ff2a85");
  ctx.fillStyle = bar;
  ctx.fillRect(6, 6, w - 12, 46);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `bold 22px ${FONT_EN}`;
  ctx.fillText("GNU bash 2.05b — pppop@vaporwave-city:~", 22, 30);

  // CRT interior
  ctx.fillStyle = "#090314";
  ctx.fillRect(14, 60, w - 28, h - 74);

  // Scanlines
  ctx.fillStyle = "rgba(0, 245, 255, 0.04)";
  for (let y = 64; y < h - 18; y += 6) {
    ctx.fillRect(14, y, w - 28, 2);
  }

  const lines: Array<{ text: string; color: string; y: number }> = [
    { text: "pppop@vaporwave-city:~$ neofetch --aesthetic", color: "#72efdd", y: 98 },
    { text: "      .---.         OS: VaporLinux 1998.9 (x86)", color: "#ff99dd", y: 142 },
    { text: "   .-'~~~~~'-.      Host: pppopipupu_blog [CozyRoom]", color: "#00f5ff", y: 180 },
    { text: "  (  SATURN   )     DE: KDE 2.2.2 + Win98 Subsystem", color: "#ffbe0b", y: 218 },
    { text: "   '-._____.-'      Shell: /bin/bash  |  Font: Maple Mono NL", color: "#72efdd", y: 256 },
    { text: "      \\   /         City: 蒸汽波3D梦幻海滨都市", color: "#ff3ea5", y: 294 },
    { text: "pppop@vaporwave-city:~$ ping -c 2 saturn.orbit.vapor", color: "#72efdd", y: 350 },
    { text: "64 bytes from saturn.orbit.vapor: seq=1 ttl=98 time=4.20 ms", color: "#e0d4ff", y: 390 },
    { text: "64 bytes from saturn.orbit.vapor: seq=2 ttl=98 time=4.19 ms", color: "#e0d4ff", y: 428 },
    { text: "pppop@vaporwave-city:~$ ls /city/objects/", color: "#72efdd", y: 482 },
    { text: "marble_bust.obj  floppy_98.mesh  palm_beach/  anime_pixel/", color: "#ffbe0b", y: 522 },
    { text: "pppop@vaporwave-city:~$ echo 'ぷっ・ぽ・ぴ・ぷ・ぷ' █", color: "#00f5ff", y: 578 },
  ];

  ctx.font = `500 24px ${FONT_CN}`;
  for (const line of lines) {
    ctx.shadowColor = line.color;
    ctx.shadowBlur = 8;
    ctx.fillStyle = line.color;
    ctx.fillText(line.text, 34, line.y);
  }
  ctx.shadowBlur = 0;
}

const ANIME_SPRITES: Array<{
  titleCn: string;
  titleEn: string;
  accent: string;
  bgTop: string;
  bgBot: string;
  palette: Record<string, string>;
  rows: string[];
}> = [
  {
    // 0: 90s Cyber Anime Magical Girl
    titleCn: "電脳少女",
    titleEn: "CYBER IDOL",
    accent: "#ff2a85",
    bgTop: "#1f0842",
    bgBot: "#48106e",
    palette: {
      P: "#ff4fa3",
      p: "#ff99cc",
      D: "#9e1c60",
      S: "#ffe5d9",
      s: "#f4bfa8",
      C: "#00f5ff",
      W: "#ffffff",
      B: "#1a0933",
      Y: "#ffbe0b",
      V: "#7209b7",
    },
    rows: [
      "....PPPPPPPP....",
      "...PPppppppPP...",
      "..PPpPPPPPPpPP..",
      ".PPpPPSSSSPPpPP.",
      ".PPpPSSSSSSPpPP.",
      ".PPpSBWSSWBSppP.",
      ".PPpSBCSSCBSpPP.",
      ".PPpPSSSSSSPpPP.",
      "..DPpSsPPssPpD..",
      "..DDPPSSSSPPDD..",
      "..DD.VVWWVV.DD..",
      ".DDD.VYYYYV.DDD.",
      ".DD..VVVVVV..DD.",
      "....VVWWWWVV....",
      "...VVV.VV.VVV...",
      "...CC......CC...",
    ],
  },
  {
    // 1: Retro Anime Mecha Head
    titleCn: "初号機九八",
    titleEn: "MECHA-98",
    accent: "#00f5ff",
    bgTop: "#13092b",
    bgBot: "#2b1055",
    palette: {
      V: "#7b2cbf",
      v: "#9d4edd",
      G: "#00f5a0",
      Y: "#ffbe0b",
      C: "#00f5ff",
      W: "#f0f4ff",
      D: "#1e1238",
      R: "#ff2a85",
    },
    rows: [
      ".Y............Y.",
      "..Y...VVVV...Y..",
      "...Y.VVvvVV.Y...",
      "....YVVRRVVY....",
      "....VVGGGGVV....",
      "...VVVWWWWVVV...",
      "...VVDDDDDDVV...",
      "...VVDCCCCDVV...",
      "...VVDDDDDDVV...",
      "....VWWGGWWV....",
      "....VVWWWWVV....",
      "...VVVVRRVVVV...",
      "..VVvVVVVVVvVV..",
      "..GG.VVVVVV.GG..",
      ".GGG..VVVV..GGG.",
      "......DDDD......",
    ],
  },
  {
    // 2: Pixel Cyber Neko Mascot
    titleCn: "猫娘喫茶",
    titleEn: "NEKO CAFE",
    accent: "#72efdd",
    bgTop: "#240046",
    bgBot: "#6b126e",
    palette: {
      W: "#fff5ff",
      P: "#ff4fa3",
      p: "#ffb3d9",
      C: "#00f5ff",
      B: "#1a0933",
      Y: "#ffbe0b",
      M: "#72efdd",
    },
    rows: [
      "..PP........PP..",
      ".PWpP......PpWP.",
      ".PWWP.YYYY.PWWP.",
      ".PWWPPPPPPPPWWP.",
      ".PWWWWWWWWWWWWP.",
      ".PWWBWWWWWWBWWP.",
      ".PWWCWWWWWWCWWP.",
      ".PWpWWWPWWWPpWP.",
      ".PWWWWWWWWWWWWP.",
      "..PWWWWWWWWWWP..",
      "...PPPMMMMPPP...",
      "..WW.PMYYMP.WW..",
      ".WWW.PMMMMP.WWW.",
      "..WW..PPPP..WW..",
      ".....WW..WW.....",
      "....CCC..CCC....",
    ],
  },
  {
    // 3: Pixel Midnight Anime Ramen
    titleCn: "深夜拉麺",
    titleEn: "RAMEN 24H",
    accent: "#ffbe0b",
    bgTop: "#1a0736",
    bgBot: "#5c1349",
    palette: {
      W: "#ffffff",
      C: "#00f5ff",
      Y: "#ffbe0b",
      O: "#ff7b00",
      P: "#ff2a85",
      G: "#72efdd",
      R: "#e63946",
      B: "#240046",
    },
    rows: [
      "....W....W..W...",
      "...W....W....W..",
      "....W....W..W...",
      "........OOOOOO..",
      "....GGGGYYYYOO..",
      "..WWPPWWYYYYGG..",
      ".WWPWWPWWYYYYYG.",
      ".PPPPPPPPPPPPPP.",
      ".RRRRRRRRRRRRRR.",
      "..RRYYYYYYYYRR..",
      "..RRRRRRRRRRRR..",
      "...RRCCCCCCRR...",
      "....RRRRRRRR....",
      ".....BBBBBB.....",
      "....BBBBBBBB....",
      "................",
    ],
  },
  {
    // 4: Pixel City-Pop Sunset Dolphin
    titleCn: "都市音楽",
    titleEn: "CITY POP",
    accent: "#ff5e62",
    bgTop: "#180438",
    bgBot: "#ff2a85",
    palette: {
      Y: "#ffbe0b",
      O: "#ff5e62",
      P: "#ff2a85",
      C: "#00f5ff",
      M: "#72efdd",
      W: "#ffffff",
      B: "#240046",
    },
    rows: [
      ".....YYYYYY.....",
      "...YYYYYYYYYY...",
      "..YYYYYYYYYYYY..",
      "..OOOOOOOOOOOO..",
      ".OOOOOOCCCOOOOO.",
      ".PPPPCCCCWWPPPP.",
      ".PPPCCCCCCWPPPP.",
      "..PPCCCC..CCPP..",
      "..BBCC.....CBB..",
      ".BBBBBBBBBBBBBB.",
      "CMCMCMCMCMCMCMCM",
      "BBBBBBBBBBBBBBBB",
      "CMCMCMCMCMCMCMCM",
      "BBBBBBBBBBBBBBBB",
      "CMCMCMCMCMCMCMCM",
      "BBBBBBBBBBBBBBBB",
    ],
  },
];

function drawAnimePixelArt(ctx: CanvasRenderingContext2D, w: number, h: number, kind: number) {
  const spec = ANIME_SPRITES[kind % ANIME_SPRITES.length];
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, spec.bgTop);
  bg.addColorStop(1, spec.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle pixel grid pattern
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  for (let x = 0; x < w; x += 16) ctx.fillRect(x, 0, 2, h);
  for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 2);

  // Crisp pixel sprite centered in upper 256x256 area
  drawPixelMatrix(ctx, spec.rows, spec.palette, 24, 20, 13);

  // Pixel border
  ctx.strokeStyle = spec.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  // Bottom caption banner
  ctx.fillStyle = "rgba(12, 4, 28, 0.9)";
  ctx.fillRect(8, 240, w - 16, h - 248);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = spec.accent;
  ctx.font = `500 28px ${FONT_CN}`;
  ctx.fillText(spec.titleCn, w / 2, 266);

  ctx.fillStyle = "#ffffff";
  ctx.font = `bold 20px ${FONT_EN}`;
  ctx.fillText(spec.titleEn, w / 2, 298);
}

function drawKanjiSign(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  bgColor: string,
  fgColor: string,
  borderColor: string
) {
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 72px ${FONT_CN}`;
  ctx.shadowColor = fgColor;
  ctx.shadowBlur = 18;
  ctx.fillStyle = fgColor;

  const chars = Array.from(text);
  const step = (h - 60) / Math.max(1, chars.length);
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], w / 2, 48 + step * (i + 0.5));
  }
  ctx.shadowBlur = 0;
}

function drawBuildingFacade(ctx: CanvasRenderingContext2D, w: number, h: number, variant: number) {
  const rand = createSeededRandom(9801 + variant * 137);
  const baseColors = ["#14072b", "#1c0a3a", "#100c2c", "#24093d"];
  ctx.fillStyle = baseColors[variant % baseColors.length];
  ctx.fillRect(0, 0, w, h);

  // Subtle vertical structural ribs
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  for (let x = 0; x < w; x += 32) {
    ctx.fillRect(x, 0, 3, h);
  }

  const litColors = ["#ff2a85", "#00f5ff", "#ffbe0b", "#c77dff", "#72efdd", "#ff99dd"];
  const cols = 8;
  const rows = 20;
  const padX = 12;
  const padY = 12;
  const cellW = (w - padX * 2) / cols;
  const cellH = (h - padY * 2) / rows;

  for (let r = 0; r < rows; r++) {
    const bandGlow = r % 5 === 0 && rand() > 0.45;
    if (bandGlow) {
      ctx.fillStyle = variant % 2 === 0 ? "rgba(255, 42, 133, 0.55)" : "rgba(0, 245, 255, 0.55)";
      ctx.fillRect(4, padY + r * cellH, w - 8, 5);
    }
    for (let c = 0; c < cols; c++) {
      const lit = rand() > 0.34;
      const wx = padX + c * cellW + 4;
      const wy = padY + r * cellH + 4;
      const ww = cellW - 8;
      const wh = cellH - 8;
      if (lit) {
        const col = litColors[Math.floor(rand() * litColors.length)];
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.48 + rand() * 0.52;
        ctx.fillRect(wx, wy, ww, wh);
        ctx.globalAlpha = 1;
      } else {
        ctx.fillStyle = "rgba(18, 6, 36, 0.85)";
        ctx.fillRect(wx, wy, ww, wh);
      }
    }
  }
}

function drawCheckerMarble(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const tiles = 8;
  const size = w / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const light = (x + y) % 2 === 0;
      ctx.fillStyle = light ? "#f2e8ff" : "#1c0b33";
      ctx.fillRect(x * size, y * size, size, size);
      // Subtle marble vein
      ctx.strokeStyle = light ? "rgba(157, 78, 221, 0.16)" : "rgba(0, 245, 255, 0.14)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x * size, y * size + size * 0.3);
      ctx.quadraticCurveTo(
        x * size + size * 0.5,
        y * size + size * 0.6,
        x * size + size,
        y * size + size * 0.25
      );
      ctx.stroke();
    }
  }
}

function drawVendingFront(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#72efdd";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#ff2a85";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, w - 10, h - 10);

  // Header sign
  ctx.fillStyle = "#ff2a85";
  ctx.fillRect(16, 16, w - 32, 64);
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `500 30px ${FONT_CN}`;
  ctx.fillText("緑茶・炭酸 98", w / 2, 48);

  // Glass display with colorful cans
  ctx.fillStyle = "#16072e";
  ctx.fillRect(20, 96, w - 40, 220);
  const canColors = ["#ff2a85", "#00f5ff", "#ffbe0b", "#72efdd", "#c77dff"];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 5; col++) {
      ctx.fillStyle = canColors[(row * 3 + col) % canColors.length];
      ctx.fillRect(32 + col * 40, 112 + row * 68, 26, 46);
    }
  }

  // Dispense chute
  ctx.fillStyle = "#120428";
  ctx.fillRect(26, 344, w - 52, 92);
  ctx.fillStyle = "#00f5ff";
  ctx.font = `bold 20px ${FONT_EN}`;
  ctx.fillText("PUSH 100 YEN", w / 2, 390);
}

function drawCassetteFace(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#1a0836";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#00f5ff";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  // Pastel label stripe
  const grad = ctx.createLinearGradient(28, 28, w - 28, 28);
  grad.addColorStop(0, "#ff2a85");
  grad.addColorStop(0.5, "#ffbe0b");
  grad.addColorStop(1, "#00f5ff");
  ctx.fillStyle = grad;
  ctx.fillRect(28, 28, w - 56, 84);

  ctx.fillStyle = "#120428";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold 34px ${FONT_EN}`;
  ctx.fillText("pppopipupu - SIDE A 90min", w / 2, 70);

  // Two tape reels
  for (const cx of [w * 0.32, w * 0.68]) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, h * 0.58, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#120428";
    ctx.beginPath();
    ctx.arc(cx, h * 0.58, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#ff99dd";
  ctx.font = `500 24px ${FONT_CN}`;
  ctx.fillText("╠═ 高音質カセット ══ VAPOR TAPE ═╣", w / 2, h - 38);
}

export function createVaporwaveTextures(): VaporwaveTextureBundle {
  const allTextures: THREE.CanvasTexture[] = [];
  const textRedrawers: Array<() => void> = [];

  const registerTexture = (
    w: number,
    h: number,
    drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
    options?: { nearest?: boolean; repeat?: [number, number]; hasText?: boolean }
  ): THREE.CanvasTexture => {
    const [canvas, ctx] = makeCanvas(w, h);
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    if (options?.nearest) {
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.NearestFilter;
      tex.generateMipmaps = false;
    } else {
      tex.anisotropy = 4;
    }
    if (options?.repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(options.repeat[0], options.repeat[1]);
    }
    allTextures.push(tex);
    if (options?.hasText) {
      textRedrawers.push(() => {
        drawFn(ctx, w, h);
        tex.needsUpdate = true;
      });
    }
    return tex;
  };

  const centerSign = registerTexture(2048, 768, drawCenterSign, { hasText: true });

  const win98Windows = [0, 1, 2].map((variant) =>
    registerTexture(720, 420, (ctx, w, h) => drawWin98Window(ctx, w, h, variant), { hasText: true })
  );

  const kdeDesktop = registerTexture(1024, 640, drawEarlyKdeDesktop, { hasText: true });
  const bashTerminal = registerTexture(1024, 640, drawBashTerminal, { hasText: true });

  const animePixels = [0, 1, 2, 3, 4].map((kind) =>
    registerTexture(256, 320, (ctx, w, h) => drawAnimePixelArt(ctx, w, h, kind), {
      nearest: true,
      hasText: true,
    })
  );

  const kanjiDefs = [
    { text: "夢幻都市", bg: "#1c0538", fg: "#ff3ea5", border: "#00f5ff" },
    { text: "電脳喫茶", bg: "#0a1536", fg: "#00f5ff", border: "#ff2a85" },
    { text: "仮想現実", bg: "#240046", fg: "#ffbe0b", border: "#ff3ea5" },
    { text: "深夜特急", bg: "#14082c", fg: "#72efdd", border: "#9d4edd" },
    { text: "美学空間", bg: "#2a063b", fg: "#ff99dd", border: "#00f5ff" },
    { text: "土星軌道", bg: "#100830", fg: "#00f5ff", border: "#ffbe0b" },
  ];
  const kanjiSigns = kanjiDefs.map((d) =>
    registerTexture(
      144,
      512,
      (ctx, w, h) => drawKanjiSign(ctx, w, h, d.text, d.bg, d.fg, d.border),
      { hasText: true }
    )
  );

  const buildingFacades = [0, 1, 2, 3].map((v) =>
    registerTexture(256, 512, (ctx, w, h) => drawBuildingFacade(ctx, w, h, v), {
      repeat: [1, 1],
    })
  );

  const checkerMarble = registerTexture(512, 512, drawCheckerMarble, { repeat: [6, 6] });
  const vendingFront = registerTexture(256, 460, drawVendingFront, { hasText: true });
  const cassetteFace = registerTexture(512, 320, drawCassetteFace, { hasText: true });

  return {
    centerSign,
    win98Windows,
    kdeDesktop,
    bashTerminal,
    animePixels,
    kanjiSigns,
    buildingFacades,
    checkerMarble,
    vendingFront,
    cassetteFace,
    redrawAllText: () => {
      for (const fn of textRedrawers) fn();
    },
    dispose: () => {
      for (const t of allTextures) t.dispose();
    },
  };
}
