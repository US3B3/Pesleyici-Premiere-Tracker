// node test.js — sentetik video üzerinde takip ve keyframe matematiğini doğrular
const assert = require('assert');
const { createTracker, buildKeys } = require('./tracker.js');

const W = 320, H = 180;
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
// gerçek görüntü gibi yumuşak doku: gürültünün kutu bulanıklığı
function blurred(w, h, lo, amp, r) {
  const n = Array.from({ length: w * h }, rnd), o = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let s = 0, c = 0;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
      const xx = x + i, yy = y + j;
      if (xx >= 0 && xx < w && yy >= 0 && yy < h) { s += n[yy * w + xx]; c++; }
    }
    o[y * w + x] = lo + amp * ((s / c - 0.5) * 4 + 0.5);
  }
  return o;
}
const bg = blurred(W, H, 40, 80, 3);
const tex = blurred(64, 64, 0, 255, 4);

// i. karede nesne: merkez (60+3i, 90+sin), boyut 30*(1+0.01i)
function frame(i) {
  const cx = 60 + 3 * i, cy = 90 + 10 * Math.sin(i / 8), sz = 30 * (1 + 0.01 * i);
  const d = Uint8Array.from(bg);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x - cx) / sz + 0.5, v = (y - cy) / sz + 0.5;
    if (u >= 0 && u < 1 && v >= 0 && v < 1) d[y * W + x] = tex[((v * 64) | 0) * 64 + ((u * 64) | 0)];
  }
  return { f: { data: d, w: W, h: H }, cx, cy, s: sz / 30 };
}

const f0 = frame(0);
const t = createTracker(f0.f, { x: 45, y: 75, w: 30, h: 30 }, 12);
const trk = [{ cx: 60, cy: 90, s: 1 }];
for (let i = 1; i < 50; i++) {
  const g = frame(i), r = t.update(g.f);
  trk.push(r);
  assert(Math.abs(r.cx - g.cx) < 2 && Math.abs(r.cy - g.cy) < 2, `kare ${i}: konum kaydı ${r.cx},${r.cy} vs ${g.cx},${g.cy}`);
  assert(Math.abs(r.s - g.s) < 0.08, `kare ${i}: ölçek ${r.s} vs ${g.s}`);
}

// keyframe matematiği: medya 1920x1080, sekans 1080x1920 (dikey), Motion kaydırılmış ve büyütülmüş.
// Nesne önce Transform'dan, sonra Motion'dan geçip sekans ortasına düşmeli.
const k = 1920 / W, M = { mx: 0.78, my: 0.45, ax: 0.5, ay: 0.5, sm: 181 };
function check(fixScale) {
  const keys = buildKeys(trk, { k, clipW: 1920, clipH: 1080, seqW: 1080, seqH: 1920, ...M, t0: 2, fps: 25, radius: 0, fixScale });
  keys.forEach(([tm, x, y, sc], i) => {
    const sT = sc / 100, sM = M.sm / 100;
    const qx = x * 1920 + sT * (trk[i].cx * k - 960), qy = y * 1080 + sT * (trk[i].cy * k - 540);  // Transform
    const fx = M.mx * 1080 + sM * (qx - M.ax * 1920), fy = M.my * 1920 + sM * (qy - M.ay * 1080);  // Motion
    assert(Math.abs(fx - 540) < 1e-6 && Math.abs(fy - 960) < 1e-6, `kare ${i}: ${fx},${fy}`);
    assert(Math.abs(tm - (2 + i / 25)) < 1e-9);
    if (fixScale) assert(sc === 100);
  });
  return keys;
}
const keys = check(false);
check(true);
console.log('OK', keys.length, 'keyframe, son ölçek', keys[49][3].toFixed(1) + '%');
