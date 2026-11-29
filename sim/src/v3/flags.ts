import * as THREE from "three";

// National flags drawn in code (no image downloads). Each texture holds two copies of the flag
// side by side so the flag is visible from both sides of the ball (equirectangular mapping).

type Ctx = CanvasRenderingContext2D;
const hStripes = (c: Ctx, x: number, y: number, w: number, h: number, cols: string[]) =>
  cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x, y + (h * i) / cols.length, w, h / cols.length + 1); });
const vStripes = (c: Ctx, x: number, y: number, w: number, h: number, cols: string[]) =>
  cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(x + (w * i) / cols.length, y, w / cols.length + 1, h); });

const star = (c: Ctx, cx: number, cy: number, r: number) => {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.382;
    c.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a));
  }
  c.closePath();
  c.fill();
};

// Nordic cross helpers, in flag units (W x H); vx/vw = vertical bar start/width, hy/hh = horizontal bar
function nordic(c: Ctx, x: number, y: number, w: number, h: number, W: number, H: number, vx: number, vw: number, hy: number, hh: number, bg: string, fg: string) {
  c.fillStyle = bg; c.fillRect(x, y, w, h);
  c.fillStyle = fg; c.fillRect(x + (w * vx) / W, y, (w * vw) / W, h); c.fillRect(x, y + (h * hy) / H, w, (h * hh) / H);
}
function nordicInner(c: Ctx, x: number, y: number, w: number, h: number, W: number, H: number, vx: number, vw: number, hy: number, hh: number, fg: string) {
  c.fillStyle = fg; c.fillRect(x + (w * vx) / W, y, (w * vw) / W, h); c.fillRect(x, y + (h * hy) / H, w, (h * hh) / H);
}

function drawFlag(c: Ctx, id: string, x: number, y: number, w: number, h: number) {
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  switch (id) {
    case "ID": hStripes(c, x, y, w, h, ["#E70011", "#FFFFFF"]); break;
    case "PL": hStripes(c, x, y, w, h, ["#FFFFFF", "#DC143C"]); break;
    case "UA": hStripes(c, x, y, w, h, ["#0057B7", "#FFD700"]); break;
    case "DE": hStripes(c, x, y, w, h, ["#000000", "#DD0000", "#FFCE00"]); break;
    case "NL": hStripes(c, x, y, w, h, ["#AE1C28", "#FFFFFF", "#21468B"]); break;
    case "FR": vStripes(c, x, y, w, h, ["#002654", "#FFFFFF", "#ED2939"]); break;
    case "IT": vStripes(c, x, y, w, h, ["#009246", "#FFFFFF", "#CE2B37"]); break;
    case "IE": vStripes(c, x, y, w, h, ["#169B62", "#FFFFFF", "#FF883E"]); break;
    case "JP":
      c.fillStyle = "#FFFFFF"; c.fillRect(x, y, w, h);
      c.fillStyle = "#BC002D"; c.beginPath(); c.ellipse(x + w / 2, y + h / 2, (w * 0.3 * h) / w, h * 0.3, 0, 0, Math.PI * 2); c.fill();
      break;
    case "SE":
      c.fillStyle = "#006AA7"; c.fillRect(x, y, w, h);
      c.fillStyle = "#FECC02"; c.fillRect(x + (w * 5) / 16, y, (w * 2) / 16, h); c.fillRect(x, y + (h * 4) / 10, w, (h * 2) / 10);
      break;
    case "US": {
      hStripes(c, x, y, w, h, Array.from({ length: 13 }, (_, i) => (i % 2 ? "#FFFFFF" : "#B22234")));
      const cw = w * 0.4, ch = (h * 7) / 13;
      c.fillStyle = "#3C3B6E"; c.fillRect(x, y, cw, ch);
      c.fillStyle = "#FFFFFF";
      for (let row = 0; row < 9; row++) {
        const n = row % 2 === 0 ? 6 : 5;
        for (let k = 0; k < n; k++) {
          const col = row % 2 === 0 ? 1 + 2 * k : 2 + 2 * k;
          star(c, x + (cw * col) / 12, y + (ch * (row + 1)) / 10, h * 0.03);
        }
      }
      break;
    }
    case "GB": {
      c.fillStyle = "#012169"; c.fillRect(x, y, w, h);
      const diag = (width: number, color: string) => {
        c.strokeStyle = color; c.lineWidth = width;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y + h); c.moveTo(x + w, y); c.lineTo(x, y + h); c.stroke();
      };
      diag((h * 6) / 30, "#FFFFFF");
      diag((h * 2) / 30, "#C8102E");
      c.fillStyle = "#FFFFFF"; c.fillRect(x + w / 2 - (h * 5) / 30, y, (h * 10) / 30, h); c.fillRect(x, y + h / 2 - (h * 5) / 30, w, (h * 10) / 30);
      c.fillStyle = "#C8102E"; c.fillRect(x + w / 2 - (h * 3) / 30, y, (h * 6) / 30, h); c.fillRect(x, y + h / 2 - (h * 3) / 30, w, (h * 6) / 30);
      break;
    }
    // ---- added for episodes (all drawn to published proportions, simplified only where noted) ----
    case "AT": hStripes(c, x, y, w, h, ["#C8102E", "#FFFFFF", "#C8102E"]); break;
    case "HU": hStripes(c, x, y, w, h, ["#CD2A3E", "#FFFFFF", "#436F4D"]); break;
    case "BG": hStripes(c, x, y, w, h, ["#FFFFFF", "#00966E", "#D62612"]); break;
    case "EE": hStripes(c, x, y, w, h, ["#0072CE", "#000000", "#FFFFFF"]); break;
    case "LT": hStripes(c, x, y, w, h, ["#FDB913", "#006A44", "#C1272D"]); break;
    case "LV": hStripes(c, x, y, w, h, ["#9E3039", "#9E3039", "#FFFFFF", "#9E3039", "#9E3039"]); break;
    case "GA": hStripes(c, x, y, w, h, ["#009E60", "#FCD116", "#3A75C4"]); break;
    case "SL": hStripes(c, x, y, w, h, ["#1EB53A", "#FFFFFF", "#0072C6"]); break;
    case "MU": hStripes(c, x, y, w, h, ["#EA2839", "#1A206D", "#FFD500", "#00A551"]); break;
    case "TH": hStripes(c, x, y, w, h, ["#A51931", "#F4F5F8", "#2D2A4A", "#2D2A4A", "#F4F5F8", "#A51931"]); break;
    case "CO": hStripes(c, x, y, w, h, ["#FCD116", "#FCD116", "#003893", "#CE1126"]); break;
    case "BW": hStripes(c, x, y, w, h, [...Array(9).fill("#75AADB"), "#FFFFFF", ...Array(4).fill("#000000"), "#FFFFFF", ...Array(9).fill("#75AADB")]); break;
    case "RO": vStripes(c, x, y, w, h, ["#002B7F", "#FCD116", "#CE1126"]); break;
    case "BE": vStripes(c, x, y, w, h, ["#000000", "#FDDA24", "#EF3340"]); break;
    case "NG": vStripes(c, x, y, w, h, ["#008751", "#FFFFFF", "#008751"]); break;
    case "ML": vStripes(c, x, y, w, h, ["#14B53A", "#FCD116", "#CE1126"]); break;
    case "GN": vStripes(c, x, y, w, h, ["#CE1126", "#FCD116", "#009460"]); break;
    case "CI": vStripes(c, x, y, w, h, ["#F77F00", "#FFFFFF", "#009E60"]); break;
    case "DK": nordic(c, x, y, w, h, 37, 28, 12, 4, 12, 4, "#C8102E", "#FFFFFF"); break;
    case "FI": nordic(c, x, y, w, h, 18, 11, 5, 3, 4, 3, "#FFFFFF", "#002F6C"); break;
    case "NO": nordic(c, x, y, w, h, 22, 16, 6, 4, 6, 4, "#BA0C2F", "#FFFFFF"); nordicInner(c, x, y, w, h, 22, 16, 7, 2, 7, 2, "#00205B"); break;
    case "IS": nordic(c, x, y, w, h, 25, 18, 7, 4, 7, 4, "#02529C", "#FFFFFF"); nordicInner(c, x, y, w, h, 25, 18, 8, 2, 8, 2, "#DC1E35"); break;
    case "CH": {
      c.fillStyle = "#DA291C"; c.fillRect(x, y, w, h);
      c.fillStyle = "#FFFFFF";
      c.fillRect(x + (w * 13) / 32, y + (h * 6) / 32, (w * 6) / 32, (h * 20) / 32);
      c.fillRect(x + (w * 6) / 32, y + (h * 13) / 32, (w * 20) / 32, (h * 6) / 32);
      break;
    }
    case "GR": {
      hStripes(c, x, y, w, h, Array.from({ length: 9 }, (_, i) => (i % 2 ? "#FFFFFF" : "#0D5EAF")));
      const cw = (w * 10) / 27, ch = (h * 10) / 18;
      c.fillStyle = "#0D5EAF"; c.fillRect(x, y, cw, ch);
      c.fillStyle = "#FFFFFF"; c.fillRect(x + (cw * 4) / 10, y, (cw * 2) / 10, ch); c.fillRect(x, y + (ch * 4) / 10, cw, (ch * 2) / 10);
      break;
    }
    case "BD":
      c.fillStyle = "#006A4E"; c.fillRect(x, y, w, h);
      c.fillStyle = "#F42A41"; c.beginPath(); c.ellipse(x + w * 0.45, y + h * 0.5, w * 0.2, h * (2 / 6), 0, 0, Math.PI * 2); c.fill();
      break;
    case "VN":
      c.fillStyle = "#DA251D"; c.fillRect(x, y, w, h);
      c.fillStyle = "#FFFF00"; c.save(); c.translate(x + w / 2, y + h / 2); c.scale(w / h / 1.5, 1); star(c, 0, 0, h * 0.3); c.restore();
      break;
    case "IN": {
      hStripes(c, x, y, w, h, ["#FF9933", "#FFFFFF", "#138808"]);
      // Ashoka Chakra: navy wheel with 24 spokes in the white band
      const cx = x + w / 2, cy = y + h / 2, rx = (w / 1.5) * (h / 3 / h) * 0.45 * 1.5, ry = h / 3 * 0.45;
      c.strokeStyle = "#000080"; c.lineWidth = Math.max(1, ry * 0.12);
      c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); c.stroke();
      c.lineWidth = Math.max(1, ry * 0.05);
      for (let k = 0; k < 24; k++) { const a = (k * Math.PI) / 12; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); c.stroke(); }
      break;
    }
    case "TR": {
      // 3:2 flag in flag units W=1.5G, H=G (G = flag height); crescent + star per Turkish flag law (simplified spacing)
      c.fillStyle = "#E30A17"; c.fillRect(x, y, w, h);
      const ux = w / 1.5, uy = h;
      const circle = (cxG: number, rG: number, col: string) => { c.fillStyle = col; c.beginPath(); c.ellipse(x + cxG * ux, y + 0.5 * uy, rG * ux, rG * uy, 0, 0, Math.PI * 2); c.fill(); };
      circle(0.5, 0.25, "#FFFFFF");
      circle(0.5625, 0.2, "#E30A17");
      c.fillStyle = "#FFFFFF"; c.save(); c.translate(x + 0.854 * ux, y + 0.5 * uy); c.scale(ux / uy, 1); c.rotate(-Math.PI / 2); star(c, 0, 0, 0.125 * uy); c.restore();
      break;
    }
    default: c.fillStyle = "#888"; c.fillRect(x, y, w, h);
  }
  c.restore();
}

const cache = new Map<string, THREE.CanvasTexture>();
export function flagTexture(id: string): THREE.CanvasTexture {
  const hit = cache.get(id);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = 1024; canvas.height = 512;
  const c = canvas.getContext("2d")!;
  drawFlag(c, id, 0, 0, 512, 512);
  drawFlag(c, id, 512, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(id, tex);
  return tex;
}
