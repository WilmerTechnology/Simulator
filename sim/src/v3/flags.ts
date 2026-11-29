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
