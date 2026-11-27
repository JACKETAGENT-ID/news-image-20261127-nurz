// THE WORLD IN ONE DAY - Friday 27 November 2026
// Data-led broadsheet: 45 verified stories, 10 regions, 6 headline numbers.
// Pure Node 22 stdlib. No network, no randomness, no runtime dates.
// Draws a 1024x1024 PNG with node:zlib and writes it to
// $MAKEFUN_OUTPUT_DIR/entry.png (or /output/entry.png).
import * as fs from "node:fs";
import * as zlib from "node:zlib";
import * as path from "node:path";

// ---------------------------------------------------------------- palette
const PAPER = 0xf7f2e7;
const INK = 0x16130e;
const RED = 0xb3271e;
const NAVY = 0x1f3a5f;
const TEAL = 0x0f6b5c;
const GOLD = 0xc08a1e;
const GREY = 0x6b6455;
const LINE = 0x8a8272;
const CARD = 0xfffdf6;
const OCEAN = 0xd7e6ee;
const LAND = 0xd2b96e;

// ---------------------------------------------------------------- 5x7 font
// Each glyph: 7 rows, 5 bits each (bit 4 = leftmost pixel).
type Glyphs = Record<string, number[]>;
const FONT: Glyphs = {
  A: [0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  B: [0x1e, 0x11, 0x11, 0x1e, 0x11, 0x11, 0x1e],
  C: [0x0e, 0x11, 0x10, 0x10, 0x10, 0x11, 0x0e],
  D: [0x1e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x1e],
  E: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f],
  F: [0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x10],
  G: [0x0e, 0x11, 0x10, 0x17, 0x11, 0x11, 0x0f],
  H: [0x11, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11],
  I: [0x0e, 0x04, 0x04, 0x04, 0x04, 0x04, 0x0e],
  J: [0x07, 0x02, 0x02, 0x02, 0x02, 0x12, 0x0c],
  K: [0x11, 0x12, 0x14, 0x18, 0x14, 0x12, 0x11],
  L: [0x10, 0x10, 0x10, 0x10, 0x10, 0x10, 0x1f],
  M: [0x11, 0x1b, 0x15, 0x15, 0x11, 0x11, 0x11],
  N: [0x11, 0x19, 0x15, 0x13, 0x11, 0x11, 0x11],
  O: [0x0e, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  P: [0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10],
  Q: [0x0e, 0x11, 0x11, 0x11, 0x15, 0x12, 0x0d],
  R: [0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11],
  S: [0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e],
  T: [0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04],
  U: [0x11, 0x11, 0x11, 0x11, 0x11, 0x11, 0x0e],
  V: [0x11, 0x11, 0x11, 0x11, 0x11, 0x0a, 0x04],
  W: [0x11, 0x11, 0x11, 0x15, 0x15, 0x1b, 0x11],
  X: [0x11, 0x11, 0x0a, 0x04, 0x0a, 0x11, 0x11],
  Y: [0x11, 0x11, 0x0a, 0x04, 0x04, 0x04, 0x04],
  Z: [0x1f, 0x01, 0x02, 0x04, 0x08, 0x10, 0x1f],
  "0": [0x0e, 0x11, 0x13, 0x15, 0x19, 0x11, 0x0e],
  "1": [0x04, 0x0c, 0x04, 0x04, 0x04, 0x04, 0x0e],
  "2": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x08, 0x1f],
  "3": [0x1f, 0x02, 0x04, 0x02, 0x01, 0x11, 0x0e],
  "4": [0x02, 0x06, 0x0a, 0x12, 0x1f, 0x02, 0x02],
  "5": [0x1f, 0x10, 0x1e, 0x01, 0x01, 0x11, 0x0e],
  "6": [0x06, 0x08, 0x10, 0x1e, 0x11, 0x11, 0x0e],
  "7": [0x1f, 0x01, 0x02, 0x04, 0x08, 0x08, 0x08],
  "8": [0x0e, 0x11, 0x11, 0x0e, 0x11, 0x11, 0x0e],
  "9": [0x0e, 0x11, 0x11, 0x0f, 0x01, 0x02, 0x0c],
  " ": [0, 0, 0, 0, 0, 0, 0],
  ".": [0, 0, 0, 0, 0, 0x0c, 0x0c],
  ",": [0, 0, 0, 0, 0x0c, 0x04, 0x08],
  ":": [0, 0x0c, 0x0c, 0, 0x0c, 0x0c, 0],
  ";": [0, 0x0c, 0x0c, 0, 0x0c, 0x04, 0x08],
  "!": [0x04, 0x04, 0x04, 0x04, 0x04, 0x00, 0x04],
  "?": [0x0e, 0x11, 0x01, 0x02, 0x04, 0x00, 0x04],
  "'": [0x04, 0x04, 0x08, 0, 0, 0, 0],
  '"': [0x0a, 0x0a, 0x0a, 0, 0, 0, 0],
  "-": [0, 0, 0, 0x1f, 0, 0, 0],
  "/": [0x01, 0x01, 0x02, 0x04, 0x08, 0x10, 0x10],
  "(": [0x02, 0x04, 0x08, 0x08, 0x08, 0x04, 0x02],
  ")": [0x08, 0x04, 0x02, 0x02, 0x02, 0x04, 0x08],
  "%": [0x19, 0x19, 0x02, 0x04, 0x08, 0x13, 0x13],
  "$": [0x04, 0x0f, 0x14, 0x0e, 0x05, 0x1e, 0x04],
  "&": [0x0c, 0x12, 0x14, 0x08, 0x15, 0x12, 0x0d],
  "+": [0, 0x04, 0x04, 0x1f, 0x04, 0x04, 0],
  "=": [0, 0, 0x1f, 0, 0x1f, 0, 0],
  ">": [0x08, 0x04, 0x02, 0x01, 0x02, 0x04, 0x08],
  "<": [0x02, 0x04, 0x08, 0x10, 0x08, 0x04, 0x02],
  "*": [0, 0x04, 0x15, 0x0e, 0x15, 0x04, 0],
  "#": [0x0a, 0x0a, 0x1f, 0x0a, 0x1f, 0x0a, 0x0a],
};

function norm(s: string): string {
  return s
    .toUpperCase()
    .replace(/[’‘]/g, "'")
    .replace(/[—–]/g, "-")
    .replace(/[·•]/g, ".")
    .replace(/×/g, "X")
    .replace(/→/g, ">")
    .replace(/≈/g, "~")
    .replace(/[^A-Z0-9 .,:\;!?'"\-/()%$&+=><*#]/g, "");
}

// ---------------------------------------------------------------- canvas
const W = 1024;
const H = 1024;
const px = new Uint8Array(W * H * 3);
function rgb(c: number): [number, number, number] {
  return [(c >> 16) & 255, (c >> 8) & 255, c & 255];
}
function setPixel(x: number, y: number, c: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  const [r, g, b] = rgb(c);
  px[i] = r; px[i + 1] = g; px[i + 2] = b;
}
function fillRect(x: number, y: number, w: number, h: number, c: number): void {
  const x0 = Math.max(0, x), y0 = Math.max(0, y);
  const x1 = Math.min(W, x + w), y1 = Math.min(H, y + h);
  const [r, g, b] = rgb(c);
  for (let yy = y0; yy < y1; yy++) {
    let i = (yy * W + x0) * 3;
    for (let xx = x0; xx < x1; xx++) { px[i] = r; px[i + 1] = g; px[i + 2] = b; i += 3; }
  }
}
function hline(x: number, y: number, w: number, c: number, t = 1): void {
  fillRect(x, y, w, t, c);
}
function vline(x: number, y: number, h: number, c: number, t = 1): void {
  fillRect(x, y, t, h, c);
}
function rect(x: number, y: number, w: number, h: number, c: number, t = 1): void {
  hline(x, y, w, c, t); hline(x, y + h - t, w, c, t);
  vline(x, y, h, c, t); vline(x + w - t, y, h, c, t);
}
function line(x0: number, y0: number, x1: number, y1: number, c: number): void {
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy, x = x0, y = y0;
  for (;;) {
    setPixel(x, y, c);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
  }
}
function disc(cx: number, cy: number, r: number, c: number): void {
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r) setPixel(cx + x, cy + y, c);
    }
  }
}
function ring(cx: number, cy: number, r: number, c: number): void {
  for (let a = 0; a < 360; a += 2) {
    const t = (a * Math.PI) / 180;
    setPixel(Math.round(cx + r * Math.cos(t)), Math.round(cy + r * Math.sin(t)), c);
  }
}
function tri(x0: number, y0: number, x1: number, y1: number, x2: number, y2: number, c: number): void {
  const minX = Math.min(x0, x1, x2), maxX = Math.max(x0, x1, x2);
  const minY = Math.min(y0, y1, y2), maxY = Math.max(y0, y1, y2);
  const d = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
  if (d === 0) return;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const a = ((x1 - x) * (y2 - y) - (y1 - y) * (x2 - x)) / d;
      const b = ((x2 - x) * (y0 - y) - (y2 - y) * (x0 - x)) / d;
      const cc = 1 - a - b;
      if (a >= 0 && b >= 0 && cc >= 0) setPixel(x, y, c);
    }
  }
}
function text(str: string, x: number, y: number, s: number, c: number): number {
  const t = norm(str);
  let cx = x;
  for (const ch of t) {
    const g = FONT[ch] || FONT[" "];
    for (let r = 0; r < 7; r++) {
      for (let col = 0; col < 5; col++) {
        if (g[r] & (1 << (4 - col))) fillRect(cx + col * s, y + r * s, s, s, c);
      }
    }
    cx += 6 * s;
  }
  return cx;
}
function textW(str: string, s: number): number {
  return norm(str).length * 6 * s - s;
}
function textC(str: string, cx: number, y: number, s: number, c: number): void {
  text(str, cx - Math.floor(textW(str, s) / 2), y, s, c);
}
function wrap(str: string, maxW: number, s: number): string[] {
  const words = norm(str).split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const trial = cur ? cur + " " + w : w;
    if (textW(trial, s) <= maxW || !cur) cur = trial;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function ellipsis(str: string, maxW: number, s: number): string {
  let t = norm(str);
  while (t.length > 1 && textW(t + "...", s) > maxW) t = t.slice(0, -1);
  return t.length < norm(str).length ? t + "..." : t;
}

// ---------------------------------------------------------------- icons
// Small pictograms drawn inside a 40x40 box at (x,y).
function icon(kind: string, x: number, y: number, fg: number, bg: number): void {
  fillRect(x, y, 40, 40, bg);
  rect(x, y, 40, 40, INK, 1);
  const cx = x + 20, cy = y + 20;
  switch (kind) {
    case "burst":
      for (let a = 0; a < 8; a++) {
        const t = (a * Math.PI) / 4;
        line(cx, cy, Math.round(cx + 15 * Math.cos(t)), Math.round(cy + 15 * Math.sin(t)), fg);
      }
      disc(cx, cy, 5, fg);
      break;
    case "flame":
      tri(cx - 9, cy + 12, cx, cy - 14, cx + 9, cy + 12, fg);
      disc(cx, cy + 6, 5, bg);
      break;
    case "gavel":
      fillRect(cx - 12, cy - 10, 24, 6, fg);
      fillRect(cx - 2, cy - 4, 4, 16, fg);
      fillRect(cx - 12, cy + 12, 24, 3, fg);
      break;
    case "stars":
      ring(cx, cy, 12, fg);
      for (let a = 0; a < 12; a++) {
        const t = (a * Math.PI) / 6;
        disc(Math.round(cx + 12 * Math.cos(t)), Math.round(cy + 12 * Math.sin(t)), 2, fg);
      }
      break;
    case "cloud":
      disc(cx - 7, cy - 2, 8, fg); disc(cx + 6, cy - 4, 9, fg); disc(cx + 2, cy + 4, 8, fg);
      fillRect(cx - 13, cy + 2, 28, 7, fg);
      line(cx - 8, cy + 12, cx - 10, cy + 17, fg); line(cx, cy + 12, cx - 2, cy + 17, fg); line(cx + 8, cy + 12, cx + 6, cy + 17, fg);
      break;
    case "ballot":
      fillRect(cx - 11, cy - 6, 22, 18, fg);
      fillRect(cx - 11, cy - 6, 22, 4, bg);
      line(cx - 7, cy + 4, cx - 2, cy + 9, bg); line(cx - 2, cy + 9, cx + 8, cy - 3, bg);
      break;
    case "drop":
      tri(cx - 9, cy + 2, cx, cy - 14, cx + 9, cy + 2, fg);
      disc(cx, cy + 4, 9, fg);
      break;
    case "volcano":
      tri(cx - 14, cy + 13, cx, cy - 10, cx + 14, cy + 13, fg);
      fillRect(cx - 3, cy - 10, 6, 4, fg);
      disc(cx - 6, cy - 14, 3, fg); disc(cx + 4, cy - 16, 3, fg);
      break;
    case "court":
      fillRect(cx - 13, cy - 12, 26, 3, fg);
      fillRect(cx - 1, cy - 12, 3, 24, fg);
      fillRect(cx - 13, cy + 12, 26, 3, fg);
      tri(cx - 13, cy - 9, cx - 8, cy - 9, cx - 10, cy - 2, fg);
      tri(cx + 7, cy - 9, cx + 12, cy - 9, cx + 10, cy - 2, fg);
      break;
    case "ball":
      ring(cx, cy, 13, fg);
      disc(cx, cy, 4, fg);
      line(cx, cy - 13, cx, cy - 4, fg); line(cx - 12, cy + 5, cx - 4, cy + 2, fg); line(cx + 12, cy + 5, cx + 4, cy + 2, fg);
      break;
    case "chip":
      fillRect(cx - 8, cy - 8, 16, 16, fg);
      fillRect(cx - 4, cy - 4, 8, 8, bg);
      for (let i = -1; i <= 1; i++) {
        fillRect(cx + i * 6 - 1, cy - 13, 3, 5, fg); fillRect(cx + i * 6 - 1, cy + 8, 3, 5, fg);
        fillRect(cx - 13, cy + i * 6 - 1, 5, 3, fg); fillRect(cx + 8, cy + i * 6 - 1, 5, 3, fg);
      }
      break;
    case "atom":
      ring(cx, cy, 12, fg); disc(cx, cy, 3, fg);
      ring(cx, cy, 7, fg);
      break;
    case "target":
      ring(cx, cy, 13, fg); ring(cx, cy, 8, fg); disc(cx, cy, 3, fg);
      break;
    default:
      disc(cx, cy, 10, fg);
  }
}

// ---------------------------------------------------------------- data
// All 45 stories were first reported on Friday 27 November 2026 (any time
// zone), as reported that day by Reuters, AP, The Guardian, Asahi,
// PHIVOLCS, Xinhua and the NZ Electoral Commission.
interface Lead { region: string; icon: string; color: number; title: string; source: string; conf: string; }
const LEADS: Lead[] = [
  { region: "UKRAINE", icon: "burst", color: RED, title: "RUSSIAN MISSILES AND 100+ DRONES HIT KYIV AND KHARKIV - AT LEAST 3 KILLED", source: "REUTERS", conf: "HIGH" },
  { region: "GAZA", icon: "flame", color: RED, title: "GAZA STRIKES KILL NINE PALESTINIANS IN A DAY OF HEAVY BOMBING", source: "REUTERS", conf: "HIGH" },
  { region: "KUWAIT", icon: "burst", color: RED, title: "DRONE STRIKE KILLS 2 ITALIAN TECHNICIANS IN KUWAIT - IRAN BLAMED", source: "REUTERS", conf: "HIGH" },
  { region: "EUROPE", icon: "stars", color: NAVY, title: "EU LEADERS DEADLOCKED ON $1.76 TRILLION BUDGET AND UKRAINE LOAN", source: "AP", conf: "HIGH" },
  { region: "USA", icon: "cloud", color: NAVY, title: "THANKSGIVING STORM BATTERS US - HUNDREDS OF FLIGHTS CANCELLED", source: "AP", conf: "HIGH" },
  { region: "NEW ZEALAND", icon: "ballot", color: TEAL, title: "NZ COALITION ONE SEAT SHORT OF MAJORITY IN FINAL COUNT", source: "REUTERS", conf: "HIGH" },
  { region: "MARKETS", icon: "drop", color: GOLD, title: "BRENT NEAR $96 AS HORMUZ TANKER ATTACKS LIFT OIL", source: "REUTERS", conf: "HIGH" },
  { region: "PHILIPPINES", icon: "volcano", color: RED, title: "MAYON VOLCANO UNREST: ALERT LEVEL 3, DANGER ZONE SHUT", source: "PHIVOLCS", conf: "HIGH" },
  { region: "FRANCE", icon: "gavel", color: NAVY, title: "DEPARDIEU TO STAND TRIAL ON RAPE CHARGE, LAWYER SAYS", source: "AP", conf: "HIGH" },
  { region: "SPORT", icon: "ball", color: TEAL, title: "EAGLES STUN COWBOYS 39-38 ON 59-YARD FIELD GOAL", source: "REUTERS", conf: "HIGH" },
  { region: "TECH", icon: "chip", color: NAVY, title: "TRUMP: MARKET CHEERED HUANG BACK AT NVIDIA AFTER WILD WEEK", source: "REUTERS", conf: "HIGH" },
  { region: "S. KOREA", icon: "court", color: NAVY, title: "TOP COURT CONFIRMS OUSTED PRESIDENT'S PERJURY ACQUITTAL", source: "AP", conf: "HIGH" },
  { region: "NUCLEAR", icon: "atom", color: TEAL, title: "IAEA SEEKS CEASEFIRE TO FIX ZAPORIZHZHIA POWER LINK", source: "REUTERS", conf: "HIGH" },
  { region: "NIGERIA", icon: "target", color: RED, title: "COMMUNAL VIOLENCE DEATH TOLL IN NIGERIA REACHES 74", source: "XINHUA", conf: "MED" },
];

interface Num { big: string; label: string; }
const NUMBERS: Num[] = [
  { big: "3", label: "KILLED IN OVERNIGHT STRIKES ON KYIV AND KHARKIV" },
  { big: "9", label: "KILLED IN GAZA STRIKES ON FRIDAY" },
  { big: "74", label: "DEAD IN NIGERIA COMMUNAL VIOLENCE" },
  { big: "65", label: "NZ COALITION SEATS - 1 SHORT OF A MAJORITY" },
  { big: "$96", label: "BRENT CRUDE, NEAR ITS MONTH HIGH" },
  { big: "2,000", label: "REFUGEES REACH CANARY ISLANDS IN 24 HOURS" },
];

// Briefs 15-45. One line each.
const BRIEFS: [string, string][] = [
  ["TRUMP: PUTIN CAN COME TO G20 IN FLORIDA IF HE WANTS", "REUTERS"],
  ["TRUMP TELLS PUTIN TO HALT MILITARY ACTION IN EUROPE", "AP"],
  ["US APPROVES $621.9M MORE MILITARY AID FOR UKRAINE", "REUTERS"],
  ["ZELENSKYY: RUSSIA PLANS MASSIVE OFFENSIVE IN DAYS", "AP"],
  ["UKRAINIAN DRONES HIT POWER PLANT IN SOUTH RUSSIA", "AP"],
  ["UK SUMMONS RUSSIAN ENVOY OVER AIRSPACE VIOLATION", "AP"],
  ["EU PARLIAMENT WARNS OF BLACK SEA SHIPPING ATTACKS", "AP"],
  ["ECB NAMES HERNANDEZ DE COS AS NEXT PRESIDENT", "REUTERS"],
  ["JAPAN EYES $353BN FIVE-YEAR DEFENCE PLAN", "ASAHI"],
  ["JAPAN TOBACCO UP 2% ON IMPERIAL TAKEOVER TALK", "REUTERS"],
  ["INDONESIA BOURSE SANCTIONS FIVE COMPANIES", "REUTERS"],
  ["NEARLY 2,000 REFUGEES REACH CANARIES IN A DAY", "AP"],
  ["KENYA COURT HALTS US-FUNDED EBOLA CENTRE", "AP"],
  ["KENYAN CULT LEADER CONVICTED OF TERRORISM", "REUTERS"],
  ["SUDAN ARMY DOWNS DRONE OVER SOUTH KORDOFAN", "AP"],
  ["MYANMAR REJECTS WORLD COURT GENOCIDE RULING", "AP"],
  ["DUTERTE ICC TRIAL SET TO START ON MONDAY", "REUTERS"],
  ["SERBIA CALLS PRESIDENTIAL VOTE FOR 27 DECEMBER", "AP"],
  ["HONG KONG MARKS YEAR SINCE DEADLY TOWER FIRE", "AP"],
  ["THAI OIL REFINERY BLAST INJURES SEVEN", "AP"],
  ["POPE LEO XIV TO VOTE IN US MIDTERMS BY MAIL", "AP"],
  ["FIFA CONFIRMS CYBERATTACK EXPOSED PERSONAL DATA", "GUARDIAN"],
  ["MUSK PLEDGES 2 SPACEX SHARES FOR EVERY US CHILD", "AP"],
  ["MACY'S PARADE POSTPONED FOR THE FIRST TIME EVER", "AP"],
  ["EGYPT DETAINS DRIVER OVER CAIRO TANKER FIRE", "AP"],
  ["IRAQ SEALS PASHTA CROSSING WITH IRAN", "AP"],
  ["GUINEA-BISSAU DELAYS ELECTIONS UNTIL 2028", "REUTERS"],
  ["MEXICO CHALLENGES SPACEX AIRSPACE OPERATIONS", "REUTERS"],
  ["UTAH STATE STUNS NO. 18 USC 78-74", "REUTERS"],
  ["DAVIS CUP SEMIFINALS BEGIN IN BOLOGNA", "AP"],
  ["INDIA WIN TOSS, ELECT TO FIELD IN 2ND TEST VS NZ", "DECCAN HERALD"],
];

// World-map dots: [x, y, code] in the map panel.
const MAPDOTS: [number, number, string][] = [
  [150, 635, "NA"], [240, 672, "LA"], [500, 628, "EU"], [560, 645, "ME"],
  [505, 668, "AF"], [640, 650, "SA"], [720, 632, "EA"], [690, 670, "SEA"],
  [790, 675, "OC"], [350, 630, "GL"],
];
const MAPLEGEND = "NA N. AMERICA - LA LATIN AMERICA - EU EUROPE - ME MIDDLE EAST - AF AFRICA - SA S. ASIA - EA E. ASIA - SEA SE ASIA - OC OCEANIA - GL GLOBAL";

// UTC timeline: [hour, label]
const TIMELINE: [number, string][] = [
  [0, "BRENT $96"], [4, "NZ FINAL COUNT"], [8, "EU DEADLOCK"],
  [12, "MAYON BULLETIN"], [16, "BLACK FRIDAY"], [20, "BRONCOS V STEELERS"],
];

const DATECHECK = [
  "CAIRO TANKER FIRE, 31 DEAD (25 NOV) - MAYON ASH ERUPTION (25 NOV) - COP31 ENDS WITH NO DEAL (25 NOV)",
  "ALSO CHECKED: SHENZHOU-24 LAUNCH (25 NOV) - TRUMP ON WEDNESDAY MARKETS (25 NOV)",
];

// ---------------------------------------------------------------- PNG
const CRC_TABLE: number[] = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  CRC_TABLE[n] = c >>> 0;
}
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 8 + data.length);
  return out;
}
function encodePNG(): Buffer {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0;
    raw.set(px.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr), chunk("IDAT", idat), chunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- draw
function drawMasthead(): void {
  fillRect(0, 0, W, 6, RED);
  textC("THE WORLD IN ONE DAY", 512, 14, 4, INK);
  textC("FRIDAY - 27 NOVEMBER 2026", 512, 52, 3, RED);
  textC("45 STORIES - 10 REGIONS - EVERY STORY FIRST REPORTED TODAY", 512, 84, 2, GREY);
  hline(16, 106, 992, INK, 2);
}

function drawNumbers(): void {
  const cw = 992 / 6;
  for (let i = 0; i < NUMBERS.length; i++) {
    const x = 16 + i * cw;
    if (i > 0) vline(Math.round(x), 114, 64, LINE, 1);
    const n = NUMBERS[i];
    textC(n.big, Math.round(x + cw / 2), 116, 3, i % 2 === 0 ? RED : NAVY);
    const lines = wrap(n.label, cw - 12, 1);
    let ly = 142;
    for (const ln of lines.slice(0, 3)) { textC(ln, Math.round(x + cw / 2), ly, 1, INK); ly += 10; }
  }
  hline(16, 182, 992, INK, 2);
}

function drawLeads(): void {
  text("LEAD STORIES - 14", 16, 190, 2, INK);
  text("EACH CARD: SOURCE + CONFIDENCE", 700, 190, 1, GREY);
  for (let i = 0; i < LEADS.length; i++) {
    const L = LEADS[i];
    const col = i % 2, row = Math.floor(i / 2);
    const x = 16 + col * 504, y = 208 + row * 58;
    fillRect(x, y, 488, 52, CARD);
    rect(x, y, 488, 52, LINE, 1);
    fillRect(x, y, 4, 52, L.color);
    icon(L.icon, x + 10, y + 6, L.color, CARD);
    const lines = wrap(L.title, 424, 2).slice(0, 2);
    let ty = y + 5;
    for (const ln of lines) { text(ln, x + 58, ty, 2, INK); ty += 15; }
    const meta = (i + 1) + ". " + L.region + " - " + L.source + " - CONFIDENCE: " + L.conf;
    text(meta, x + 58, y + 41, 1, GREY);
  }
}

function drawMap(): void {
  text("WHERE IT HAPPENED - 10 REGIONS", 16, 612, 2, INK);
  const my = 630;
  fillRect(16, my, 992, 72, OCEAN);
  rect(16, my, 992, 72, LINE, 1);
  // Simplified continents (tan blobs).
  fillRect(40, my + 4, 210, 38, LAND);   // N America
  fillRect(90, my + 4, 90, 20, LAND);
  fillRect(205, my + 44, 72, 26, LAND);  // S America
  fillRect(458, my + 2, 84, 24, LAND);   // Europe
  fillRect(460, my + 28, 102, 42, LAND); // Africa
  fillRect(556, my + 2, 248, 46, LAND);  // Asia
  fillRect(648, my + 50, 76, 14, LAND);  // SE Asia islands
  fillRect(758, my + 50, 76, 18, LAND);  // Oceania
  fillRect(300, my + 18, 44, 12, LAND);  // Greenland hint
  for (const [dx, dy, code] of MAPDOTS) {
    disc(dx, dy, 7, RED);
    ring(dx, dy, 7, INK);
    textC(code, dx, dy - 3, 1, 0xffffff);
  }
  textC(MAPLEGEND, 512, my + 76 - 4, 1, GREY);
}

function drawTimeline(): void {
  const y = 740;
  text("THE DAY IN UTC", 16, y - 14, 1, GREY);
  const x0 = 60, x1 = 990;
  hline(x0, y, x1 - x0, INK, 2);
  for (const [h, label] of TIMELINE) {
    const x = Math.round(x0 + (h / 24) * (x1 - x0));
    vline(x, y - 5, 10, RED, 2);
    disc(x, y, 3, RED);
    textC(String(h).padStart(2, "0") + ":00", x, y + 8, 1, INK);
    textC(label, x, y - 22, 1, NAVY);
  }
}

function drawBriefs(): void {
  text("THE REST OF THE DAY - 31 MORE STORIES", 16, 758, 2, INK);
  hline(16, 778, 992, INK, 1);
  for (let i = 0; i < BRIEFS.length; i++) {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 16 + col * 504, y = 786 + row * 11;
    const n = 15 + i;
    const full = n + ". " + BRIEFS[i][0] + " - " + BRIEFS[i][1];
    text(ellipsis(full, 488, 1), x, y, 1, INK);
  }
}

function drawDateCheck(): void {
  const y = 962;
  fillRect(16, y, 992, 38, 0xfff3f0);
  rect(16, y, 992, 38, RED, 1);
  text("DATE CHECK - LEFT OUT: NOT 27 NOV", 24, y + 4, 1, RED);
  text(DATECHECK[0], 24, y + 15, 1, INK);
  text(DATECHECK[1], 24, y + 26, 1, INK);
}

function drawFooter(): void {
  textC("SOURCES: REUTERS - AP - BBC - THE GUARDIAN - ASAHI - PHIVOLCS - XINHUA - NZ ELECTORAL COMMISSION", 512, 1006, 1, GREY);
  textC("ALL 45 EVENTS FIRST REPORTED ON FRIDAY 27 NOVEMBER 2026", 512, 1016, 1, GREY);
}

function main(): void {
  fillRect(0, 0, W, H, PAPER);
  drawMasthead();
  drawNumbers();
  drawLeads();
  drawMap();
  drawTimeline();
  drawBriefs();
  drawDateCheck();
  drawFooter();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "entry.png"), encodePNG());
}

main();
