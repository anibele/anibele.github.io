type Glyph = { d: string; w: number };
type Hieroglyph = Glyph & { cx: number; cy: number; size: number; a: number[][]; b: number[][] };
export type QuoteGeometry = {
  lines: [Glyph, Glyph[]][];
  end: Glyph;
  hiero: Hieroglyph[];
  bits: number[][];
};
export const cycleSeconds = 9;
export const readingStart = 5.15;

export function motion(
  c: CanvasRenderingContext2D,
  lib: QuoteGeometry,
  mobile: boolean,
  light: boolean,
) {
  const W = mobile ? 640 : 1080,
    H = mobile ? 642 : 440,
    S = c.canvas.width / W;
  const base = light ? '#222931' : '#e9e9e7',
    colors = light ? ['#86553a', '#263d49', '#215b85'] : ['#dfb795', '#faf7ef', '#91c7f1'];
  const path = <G extends Glyph>(g: G) => ({ ...g, p: new Path2D(g.d) });
  const end = path(lib.end);
  const lines = lib.lines.map(([s, n]) => [path(s), n.map(path)] as const);
  function write(
    g: { p: Path2D },
    x: number,
    y: number,
    color: string,
    opacity = 1,
    size = 1,
    outline = false,
  ) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.translate(-25, -120);
    c.globalAlpha = opacity;
    c.fillStyle = color;
    c.strokeStyle = color;
    c.lineWidth = 0.8;
    if (outline) c.stroke(g.p);
    else c.fill(g.p);
    c.restore();
  }
  const clamp = (t: number) => Math.min(1, Math.max(0, t));
  const glyphs = lib.hiero.map(path),
    smooth = (t: number) => clamp(t) ** 2 * (3 - 2 * clamp(t)),
    rnd = (i: number) => (((Math.sin(54 * i + 12) * 42377) % 1) + 1) % 1;
  return (t: number) => {
    c.setTransform(S, 0, 0, S, 0, 0);
    c.clearRect(0, 0, W, H);
    lines.forEach(([s, letters], i) => {
      const k = mobile ? 0.84 : 1,
        kw = mobile ? 1.02 : 1;
      const w = letters.reduce((v, g) => v + g.w, 0) * kw;
      let y = mobile ? 79 + 169 * i : 105 + 86 * i;
      let x = (W - (s.w * k + (mobile ? 0 : 17 + w + (i === 2 ? end.w : 0)))) / 2;
      write(s, x, y, base, 1, k);
      x = mobile ? (W - w - (i === 2 ? end.w * k : 0)) / 2 : x + s.w * k + 17;
      y += mobile ? 71 : 0;
      if (i === 2) write(end, x + w + 4, y, base, 1, k);
      c.save();
      c.translate(x, y);
      c.scale(kw, kw);
      let dx = 0;
      const color = colors[i],
        width = w / kw;
      const phase = clamp((t - 1.73) / 1.38),
        head = 14 + phase * (width - 11);
      const strength = smooth((t - 1.73) / 0.13) * (1 - smooth((t - 3.09) / 0.28));
      const bump = (v: number, r: number) => Math.exp((-v * v) / (r * r));
      const beat = bump(phase - 0.47, 0.053) + 0.43 * bump(phase - 0.615, 0.067);
      letters.forEach((g, j) => {
        if (i === 0) {
          // Past: interpolate between the sampled hieroglyph and letter contours.
          const h = glyphs[j],
            start = smooth((t - 0.14 - j * 0.024) / 0.19),
            p = smooth((t - 0.68 - j * 0.104) / 0.39);
          const cx = (width * (j + 0.5)) / letters.length,
            cy = -17;
          write(g, dx, 0, color, 1 - start + start * smooth((p - 0.32) / 0.68));
          if (start > 0 && p < 1) {
            write(
              h,
              cx - h.cx * h.size,
              cy - h.cy * h.size,
              color,
              start * (1 - smooth(p / 0.57)),
              h.size,
            );
            write(
              h,
              cx - h.cx * h.size,
              cy - h.cy * h.size,
              color,
              0.8 * start * (1 - smooth(p / 0.57)),
              h.size,
              true,
            );
            if (p > 0) {
              c.fillStyle = color;
              c.globalAlpha = Math.sin(Math.PI * p) * 0.83;
              const n = Math.max(h.a.length, h.b.length);
              for (let z = 0; z < n; z++) {
                const a = h.a[Math.floor((z * h.a.length) / n)],
                  b = h.b[Math.floor((z * h.b.length) / n)];
                const xx = cx + (a[0] - h.cx) * h.size,
                  yy = cy + (a[1] - h.cy) * h.size;
                c.fillRect(xx + (dx + b[0] - xx) * p, yy + (b[1] - yy) * p, 1.85, 1.85);
              }
            }
          }
        } else if (i === 1) {
          // Present: the light, ECG and letter expansion share the same phase.
          const shine = strength * bump(dx + g.w * 0.5 - head, 30);
          const zoom = 1 + 0.048 * beat + 0.02 * shine;
          c.save();
          c.shadowColor =
            (light ? '#487995' : '#a6defd') +
            Math.round(158 * shine + 31 * beat)
              .toString(16)
              .padStart(2, '0');
          c.shadowBlur = S * (shine * 10 + beat * 3);
          write(
            g,
            dx + (dx - width / 2) * (zoom - 1),
            -0.8 * beat,
            light ? '#263d49' : '#ffffff',
            1,
            zoom,
          );
          c.shadowBlur = 0;
          write(g, dx + (dx - width / 2) * (zoom - 1), -0.8 * beat, color, 1 - shine, zoom);
          c.restore();
        } else {
          const fade = smooth((t - 3.18) / 0.25),
            p = smooth((t - 3.98 - j * 0.066) / 0.49);
          write(g, dx, 0, color, 1 - fade * 0.76 * (1 - p));
          if (fade > 0 && p < 1) write(g, dx, 0, color, 0.35 * fade * (1 - p), 1, true);
        }
        dx += g.w;
      });
      if (i === 1 && strength > 0) {
        const wave = (x: number) => {
          const u = (x - 14) / (width - 11);
          return (
            12 -
            5 * bump(u - 0.26, 0.042) +
            5 * bump(u - 0.415, 0.019) -
            31 * bump(u - 0.47, 0.023) +
            10 * bump(u - 0.52, 0.023) -
            7 * bump(u - 0.65, 0.061)
          );
        };
        c.save();
        c.lineWidth = 1.8;
        c.lineJoin = 'round';
        c.lineCap = 'round';
        const ink = light ? '#125475' : '#bce7ff';
        const line = c.createLinearGradient(14, 0, width + 3, 0);
        line.addColorStop(0, ink + '00');
        line.addColorStop(0.18, ink + '94');
        line.addColorStop(0.47, ink);
        line.addColorStop(1, ink + 'be');
        c.beginPath();
        c.moveTo(14, wave(14));
        for (let x = 14; x < head; x += 0.45) c.lineTo(x, wave(x));
        c.lineTo(head, wave(head));
        c.globalAlpha = strength;
        c.lineWidth = 4;
        c.strokeStyle = light ? '#d0d3d4' : '#181b1f';
        c.stroke();
        c.lineWidth = 1.8;
        c.strokeStyle = line;
        c.shadowColor = ink;
        c.shadowBlur = 3 * S;
        c.stroke();
        c.fillStyle = light ? '#17526b' : '#fff';
        c.shadowBlur = 7 * S;
        c.beginPath();
        c.arc(head, wave(head), 2.6 + 0.65 * beat, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      // Future: converge the digits on their positions in the final word.
      if (i === 2 && t > 3.13 && t < 5.1) {
        c.lineWidth = 1.32;
        c.lineCap = 'round';
        lib.bits.forEach(([xx, yy], j) => {
          const u = (xx + 10) / (width + 10),
            p = smooth((t - 3.27 - u * 0.31 - rnd(j) * 0.19) / 0.76);
          const alpha =
            smooth((t - 3.13 - rnd(j) * 0.29) / 0.24) * (1 - smooth((t - 4.21 - u * 0.32) / 0.33));
          if (!alpha) return;
          const bx = 2 + ((j % 15) * (width - 6)) / 14,
            by = -40 + Math.floor(j / 15) * 11;
          c.save();
          c.translate(bx + (xx - bx) * p, by + (yy - by) * p);
          c.scale(1 - 0.34 * p, 1 - 0.34 * p);
          c.globalAlpha = alpha;
          c.strokeStyle = j % 3 === 0 ? color : light ? '#155277' : '#b3e5ff';
          c.beginPath();
          if (rnd(j + 401) > 0.5) {
            c.moveTo(-1.6, -2);
            c.lineTo(0.4, -3.3);
            c.lineTo(0.4, 3.3);
            c.moveTo(-1.3, 3.3);
            c.lineTo(1.8, 3.3);
          } else c.ellipse(0, 0, 2.05, 3.3, 0, 0, Math.PI * 2);
          c.stroke();
          c.restore();
        });
      }
      c.restore();
    });
  };
}
