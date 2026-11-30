export const VAPOR_PALETTE = {
  skyZenith: 0x0b0220,
  skyUpper: 0x240046,
  skyMid: 0x5a189a,
  skyHorizon: 0xff2a85,
  skyGlow: 0xff9e5e,
  fogColor: 0x2a0845,
  gridMagenta: 0xff2a85,
  gridCyan: 0x00f5ff,
  neonPink: 0xff3ea5,
  neonCyan: 0x00f5ff,
  neonViolet: 0x9d4edd,
  neonGold: 0xffbe0b,
  neonMint: 0x72efdd,
  marbleLight: 0xf4ecff,
  marbleDark: 0x23113b,
  sandPink: 0xf2b5d4,
  sandGold: 0xffcba4,
  oceanDeep: 0x160b3b,
  oceanMid: 0x3b0a66,
  palmTrunk: 0x3a1448,
  palmLeaf: 0x1b0b2e,
  palmRim: 0xff47a3,
  buildingDark: 0x14082c,
  buildingMid: 0x230d47,
  buildingViolet: 0x321261,
} as const;

export const FONT_EN = '"Comic Sans MS", "Comic Sans", cursive';
export const FONT_CN = '"Maple Mono NL", "Noto Sans CJK JP", "Yu Gothic", monospace';
export const FONT_MIXED = '"Comic Sans MS", "Comic Sans", "Maple Mono NL", monospace';

export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
