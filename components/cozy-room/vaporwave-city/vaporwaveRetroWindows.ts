import * as THREE from "three";
import { FONT_CN, FONT_EN } from "./vaporwavePalette";

export interface RetroSkyWindowsBundle {
  wikipedia: THREE.CanvasTexture;
  mirc: THREE.CanvasTexture;
  winamp: THREE.CanvasTexture;
  redrawText: () => void;
  dispose: () => void;
}

function drawBevelRect(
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
  ctx.fillStyle = inset ? "#ffffff" : "#404040";
  ctx.fillRect(x, y + h - 2, w, 2);
  ctx.fillRect(x + w - 2, y, 2, h);
}

function drawWikipedia2004(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Classic 2004-2008 Wikipedia Monobook browser window
  drawBevelRect(ctx, 0, 0, w, h, false);

  // Classic browser titlebar
  const tb = ctx.createLinearGradient(6, 6, w - 6, 6);
  tb.addColorStop(0, "#000080");
  tb.addColorStop(0.7, "#1084d0");
  tb.addColorStop(1, "#6b2cbf");
  ctx.fillStyle = tb;
  ctx.fillRect(6, 6, w - 12, 42);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `bold 22px ${FONT_EN}`;
  ctx.fillText("Vaporwave - Wikipedia, the free encyclopedia", 18, 27);

  // URL bar
  drawBevelRect(ctx, 10, 54, w - 20, 34, true);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(14, 58, w - 28, 26);
  ctx.fillStyle = "#000080";
  ctx.font = `500 18px ${FONT_CN}`;
  ctx.fillText("http://en.wikipedia.org/wiki/Vaporwave_(pppopipupu)", 22, 71);

  // Monobook page background (#f9f9f9 sidebar + #ffffff article pane)
  ctx.fillStyle = "#f9f9f9";
  ctx.fillRect(10, 94, 190, h - 104);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(202, 94, w - 212, h - 104);
  ctx.strokeStyle = "#aaaaaa";
  ctx.lineWidth = 2;
  ctx.strokeRect(202, 94, w - 212, h - 104);

  // Classic Wikipedia puzzle globe emblem in top-left sidebar
  ctx.save();
  ctx.translate(104, 168);
  ctx.fillStyle = "#dcdce2";
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#666677";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#222233";
  ctx.textAlign = "center";
  ctx.font = `bold 24px ${FONT_CN}`;
  ctx.fillText("W 維 ヴ", 0, -10);
  ctx.fillText("Ω Я あ", 0, 18);
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#111111";
  ctx.font = `bold 20px ${FONT_EN}`;
  ctx.fillText("WIKIPEDIA", 104, 240);
  ctx.font = `500 14px ${FONT_CN}`;
  ctx.fillStyle = "#555555";
  ctx.fillText("The Free Encyclopedia", 104, 262);

  // Sidebar navigation box
  ctx.strokeStyle = "#aaaaaa";
  ctx.strokeRect(22, 286, 164, 260);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(24, 288, 160, 256);
  ctx.textAlign = "left";
  ctx.fillStyle = "#002bb8";
  ctx.font = `500 16px ${FONT_CN}`;
  const nav = [
    "Main page",
    "Contents",
    "Featured content",
    "Random article",
    "Pentium 4",
    "RIVA TNT2",
    "mIRC (1995)",
    "KDE 2.2",
    "2000s Galgame",
  ];
  for (let i = 0; i < nav.length; i++) {
    ctx.fillText("• " + nav[i], 32, 314 + i * 26);
  }

  // Main article heading & lead text
  ctx.fillStyle = "#000000";
  ctx.font = `bold 34px ${FONT_EN}`;
  ctx.fillText("Vaporwave (pppopipupu)", 224, 134);
  ctx.fillStyle = "#aaaaaa";
  ctx.fillRect(224, 158, w - 250, 2);

  ctx.fillStyle = "#444444";
  ctx.font = `500 16px ${FONT_CN}`;
  ctx.fillText("From Wikipedia, the free encyclopedia (2004 Monobook Edition)", 224, 178);

  const paragraphs = [
    "Vaporwave (蒸汽波) is a microgenre of electronic music",
    "and a visual art movement featuring 1990s-2000s web",
    "nostalgia, classical marble busts, glowing cyan pools,",
    "palm beaches, Windows 98 chrome, early KDE desktops,",
    "Intel Pentium 4 CPUs, and NVIDIA RIVA TNT2 GPUs.",
    "",
    "Contents:  [1] Aesthetics   [2] 2000s Anime   [3] Saturn",
    "See also:  pppopipupu (ぷっ・ぽ・ぴ・ぷ・ぷ)  [edit]",
  ];
  ctx.font = `500 19px ${FONT_CN}`;
  for (let i = 0; i < paragraphs.length; i++) {
    ctx.fillStyle = i >= 6 ? "#002bb8" : "#1a1a1a";
    ctx.fillText(paragraphs[i], 224, 224 + i * 34);
  }

  // Right-side Wikipedia Infobox
  const ix = w - 232;
  const iy = 188;
  ctx.fillStyle = "#f2f4f8";
  ctx.fillRect(ix, iy, 206, 330);
  ctx.strokeStyle = "#8899aa";
  ctx.strokeRect(ix, iy, 206, 330);

  ctx.fillStyle = "#ccf0ff";
  ctx.fillRect(ix + 2, iy + 2, 202, 36);
  ctx.fillStyle = "#000044";
  ctx.textAlign = "center";
  ctx.font = `bold 18px ${FONT_EN}`;
  ctx.fillText("Vaporwave City", ix + 103, iy + 20);

  // Mini sunset preview inside infobox
  const mini = ctx.createLinearGradient(ix + 20, iy + 48, ix + 20, iy + 148);
  mini.addColorStop(0, "#240046");
  mini.addColorStop(0.55, "#ff2a85");
  mini.addColorStop(1, "#00f5ff");
  ctx.fillStyle = mini;
  ctx.fillRect(ix + 20, iy + 48, 166, 98);

  ctx.textAlign = "left";
  ctx.fillStyle = "#111111";
  ctx.font = `500 15px ${FONT_CN}`;
  ctx.fillText("Era: 1998 - 2004", ix + 14, iy + 174);
  ctx.fillText("CPU: Pentium 4 2.4G", ix + 14, iy + 204);
  ctx.fillText("GPU: RIVA TNT2", ix + 14, iy + 234);
  ctx.fillText("Pool: Glowing Cyan", ix + 14, iy + 264);
  ctx.fillText("IRC: #vaporwave", ix + 14, iy + 294);
}

function drawMircWindow(ctx: CanvasRenderingContext2D, w: number, h: number) {
  drawBevelRect(ctx, 0, 0, w, h, false);

  // mIRC 6.16 classic titlebar
  const tb = ctx.createLinearGradient(6, 6, w - 6, 6);
  tb.addColorStop(0, "#000080");
  tb.addColorStop(0.65, "#1084d0");
  tb.addColorStop(1, "#ff2a85");
  ctx.fillStyle = tb;
  ctx.fillRect(6, 6, w - 12, 42);

  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = `bold 22px ${FONT_EN}`;
  ctx.fillText("mIRC v6.16 - [#vaporwave-city (+nt)]", 18, 27);

  // Menu bar
  ctx.fillStyle = "#d4d0c8";
  ctx.fillRect(6, 50, w - 12, 30);
  ctx.fillStyle = "#000000";
  ctx.font = `bold 17px ${FONT_EN}`;
  ctx.fillText("File   View   Favorites   Tools   Commands   Window   Help", 16, 65);

  // Main IRC chat area (white classic mIRC log)
  const chatW = w - 230;
  const chatH = h - 166;
  drawBevelRect(ctx, 10, 86, chatW, chatH, true);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(14, 90, chatW - 8, chatH - 8);

  // Right-side Nicklist panel
  drawBevelRect(ctx, chatW + 16, 86, 204, chatH, true);
  ctx.fillStyle = "#f7f7fb";
  ctx.fillRect(chatW + 20, 90, 196, chatH - 8);

  const msgs: Array<{ text: string; col: string }> = [
    { text: "* Now talking in #vaporwave-city", col: "#007f00" },
    { text: "* Topic is 'pppopipupu 2000s 蒸汽波海滨都市 & 发光泳池'", col: "#007f00" },
    { text: "[04:20] <@pppop> 欢迎来到 2001 年的 mIRC 频道！", col: "#000080" },
    { text: "[04:20] <+wikipe_tan> 海滩旁边新建了辉光青色大泳池~", col: "#9c009c" },
    { text: "[04:21] <+pentium4> Northwood 2.40GHz 800MHz FSB 稳定运行", col: "#0055aa" },
    { text: "[04:22] <tnt2_ultra> NVIDIA RIVA TNT2 32MB AGP 4X 启动", col: "#006644" },
    { text: "[04:22] <kde_2_2> Konqueror + Bash 终端已同步悬浮天空", col: "#333399" },
    { text: "[04:23] * saturn_ring changes mode +v pppopipupu", col: "#007f00" },
    { text: "[04:24] <@pppop> CRT 扫描线已开启，A E S T H E T I C !", col: "#cc0066" },
  ];
  ctx.font = `500 20px ${FONT_CN}`;
  for (let i = 0; i < msgs.length; i++) {
    ctx.fillStyle = msgs[i].col;
    ctx.fillText(msgs[i].text, 24, 120 + i * 44);
  }

  // Nicklist entries
  const nicks = [
    "@pppop",
    "@saturn_ring",
    "+wikipe_tan",
    "+commons_tan",
    "+pentium4",
    "tnt2_ultra",
    "kde_2_2",
    "win98_se",
    "galgame_01",
    "palm_beach",
  ];
  ctx.font = `500 18px ${FONT_CN}`;
  for (let i = 0; i < nicks.length; i++) {
    ctx.fillStyle = nicks[i].startsWith("@") ? "#cc0066" : nicks[i].startsWith("+") ? "#0000aa" : "#222222";
    ctx.fillText(nicks[i], chatW + 30, 118 + i * 36);
  }

  // Input box & bottom channel switchbar
  drawBevelRect(ctx, 10, h - 72, w - 20, 32, true);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(14, h - 68, w - 28, 24);
  ctx.fillStyle = "#000000";
  ctx.font = `500 18px ${FONT_CN}`;
  ctx.fillText("/me enjoys the glowing cyan pool at midnight _", 22, h - 56);

  const tabs = ["Status", "#vaporwave-city", "#galgame-2000s", "#hardware-1999"];
  for (let i = 0; i < tabs.length; i++) {
    drawBevelRect(ctx, 10 + i * 198, h - 36, 190, 28, i === 1);
    ctx.fillStyle = i === 1 ? "#000080" : "#111111";
    ctx.font = `bold 15px ${FONT_EN}`;
    ctx.fillText(tabs[i], 22 + i * 198, h - 22);
  }
}

function drawWinamp295(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Classic dark brushed steel Winamp 2.95 main player
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#2f3242");
  bg.addColorStop(0.5, "#1d1f2b");
  bg.addColorStop(1, "#141620");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#6e7899";
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // Top Winamp titlebar
  ctx.fillStyle = "#3c4360";
  ctx.fillRect(8, 8, w - 16, 36);
  ctx.fillStyle = "#ffd166";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold 22px ${FONT_EN}`;
  ctx.fillText("WINAMP 2.95  [ VAPORWAVE EDITION ]", w / 2, 26);

  // Black LCD display
  ctx.fillStyle = "#05070d";
  ctx.fillRect(22, 58, w - 44, 148);
  ctx.strokeStyle = "#4c5678";
  ctx.lineWidth = 3;
  ctx.strokeRect(22, 58, w - 44, 148);

  // Green digital time & scrolling song title
  ctx.textAlign = "left";
  ctx.fillStyle = "#00ff88";
  ctx.font = `bold 52px ${FONT_CN}`;
  ctx.fillText("04:20", 42, 114);

  ctx.fillStyle = "#00f5ff";
  ctx.font = `500 24px ${FONT_CN}`;
  ctx.fillText("1. pppopipupu - 仮想海滨泳池の夜 (1999).mp3", 232, 92);

  ctx.fillStyle = "#ffbe0b";
  ctx.font = `bold 20px ${FONT_EN}`;
  ctx.fillText("192 kbps   44 kHz   STEREO   [EQ ON]", 232, 134);

  // Neon spectrum bars inside LCD
  const heights = [0.6, 0.9, 0.72, 0.95, 0.55, 0.85, 0.78, 0.92, 0.64, 0.82, 0.5, 0.74, 0.88, 0.62, 0.79, 0.45];
  for (let i = 0; i < heights.length; i++) {
    const bh = heights[i] * 48;
    const g = ctx.createLinearGradient(0, 198 - bh, 0, 198);
    g.addColorStop(0, "#ff2a85");
    g.addColorStop(0.5, "#ffbe0b");
    g.addColorStop(1, "#00ff88");
    ctx.fillStyle = g;
    ctx.fillRect(232 + i * 28, 198 - bh, 20, bh);
  }

  // Equalizer sliders & transport buttons
  const btns = ["|<", ">", "||", "[]", ">|", "EJECT"];
  for (let i = 0; i < btns.length; i++) {
    drawBevelRect(ctx, 26 + i * 112, 232, 100, 48, false);
    ctx.fillStyle = "#141620";
    ctx.textAlign = "center";
    ctx.font = `bold 22px ${FONT_EN}`;
    ctx.fillText(btns[i], 76 + i * 112, 256);
  }
}

export function createRetroSkyWindows(): RetroSkyWindowsBundle {
  const textures: THREE.CanvasTexture[] = [];
  const redrawers: Array<() => void> = [];

  const makeTex = (
    w: number,
    h: number,
    drawFn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  ): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    drawFn(ctx, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    textures.push(tex);
    redrawers.push(() => {
      drawFn(ctx, w, h);
      tex.needsUpdate = true;
    });
    return tex;
  };

  const wikipedia = makeTex(960, 600, drawWikipedia2004);
  const mirc = makeTex(960, 600, drawMircWindow);
  const winamp = makeTex(720, 310, drawWinamp295);

  return {
    wikipedia,
    mirc,
    winamp,
    redrawText: () => {
      for (const fn of redrawers) fn();
    },
    dispose: () => {
      for (const t of textures) t.dispose();
    },
  };
}
