// Draws the White Sakura tree once, into a texture. R = tone, A = cover.
// The layout follows XylarBlox's blossom_tree.rs.
const W = 1000, WATER = 372;

function random(seed) {
  let s = seed;
  const unit = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { unit, between: (a, b) => a + (b - a) * unit() };
}

export function drawTree(scale = 1.6) {
  const c = document.createElement('canvas');
  c.width = W * scale;
  c.height = WATER * scale;
  const g = c.getContext('2d');
  g.scale(scale, scale);
  const r = random(4242);
  const dab = (x, y, size, tone, a) => {
    const t = Math.max(0, Math.min(255, tone)) | 0;
    g.fillStyle = `rgba(${t},${t},${t},${a})`;
    g.beginPath();
    g.arc(x, y, size, 0, 6.2832);
    g.fill();
  };
  const base = [262, WATER - 2], centre = [262, 190], reach = [212, 128];

  const grow = (x, y, angle, length, width) => {
    if (width < 0.7) return;
    let h = angle;
    const steps = length | 0;
    for (let i = 0; i < steps; i++) {
      h += r.between(-0.045, 0.045);
      x += Math.cos(h);
      y -= Math.sin(h);
      const w = width * (1 - 0.32 * (i / steps));
      dab(x, y, w, 30, 1);
      dab(x - w * 0.4, y, w * 0.35, 84, 0.6);
    }
    const n = r.unit() < 0.35 ? 3 : 2;
    for (let b = 0; b < n; b++) {
      const lean = h + r.between(0.28, 0.62) * (b % 2 ? -1 : 1);
      grow(x, y, lean + (Math.PI / 2 - lean) * 0.06, length * r.between(0.68, 0.86), width * 0.64);
    }
  };
  const bloom = (clusters, light) => {
    for (const [x, y, size] of clusters) {
      const height = 1 - (y - centre[1] + reach[1]) / (2.2 * reach[1]);
      for (const shadow of [true, false])
        for (let i = 0; i < (shadow ? 42 : 85); i++) {
          const turn = r.between(0, 6.2832), away = Math.sqrt(r.unit()) * size;
          const dx = Math.cos(turn) * away * 1.25, dy = Math.sin(turn) * away * 0.8;
          const lit = 0.5 - dy / (1.9 * size);
          const tone = shadow ? r.between(44, 96) : Math.min(246, 112 + 96 * lit + 52 * height + r.between(-34, 26));
          dab(x + dx, y + dy + (shadow ? 4 : 0), r.between(0.7, 2.3), tone * light, 0.92);
        }
    }
  };
  for (let i = 0; i < 9; i++) dab(base[0] + (i - 4) * 4, base[1], 6 - Math.abs(i - 4), 34, 1);
  const clusters = Array.from({ length: 210 }, () => {
    const turn = r.between(0, 6.2832), out = Math.sqrt(r.unit());
    return [
      centre[0] + Math.cos(turn) * out * reach[0],
      centre[1] + Math.sin(turn) * out * reach[1] * (Math.sin(turn) > 0 ? 0.55 : 1),
      r.between(17, 32),
    ];
  }).sort((a, b) => b[1] - a[1]);
  bloom(clusters.slice(0, 70), 0.62);
  grow(base[0], base[1], Math.PI / 2 + 0.08, 62, 10);
  bloom(clusters.slice(70), 1);
  for (let i = 0; i < 420; i++)
    dab(262 + (r.unit() + r.unit() - 1) * 190, WATER + r.between(-7, 3), r.between(1.5, 5), r.between(16, 74), 0.9);
  return c;
}
