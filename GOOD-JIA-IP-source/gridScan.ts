/** Project a rectangular tunnel into the existing particle layer. */
export function gridScan(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  phase: number,
  dx: number,
  dy: number,
  dark: boolean,
) {
  const narrow = w < 760;
  const cx = w * (0.5 + 0.032 * dx),
    cy = h * ((w < 950 ? 0.445 : 0.47) + 0.025 * dy);
  const rx = w * (narrow ? 0.53 : 0.55),
    ry = h * (narrow ? 0.39 : 0.44);
  const nx = Math.round(rx / (narrow ? 40 : 68)),
    ny = Math.round(ry / (narrow ? 44 : 66));
  const near = 0.21,
    far = 1.55;
  const lines = new Path2D();
  function ray(x: number, y: number) {
    lines.moveTo(x * near, y * near);
    lines.lineTo(x * far, y * far);
  }
  for (let i = -nx; i <= nx; i++) {
    ray((rx * i) / nx, ry);
    ray((rx * i) / nx, -ry);
  }
  for (let j = 1 - ny; j < ny; j++) {
    ray(rx, (ry * j) / ny);
    ray(-rx, (ry * j) / ny);
  }
  // Depth intervals grow towards the camera.
  for (let z = 0.68; z < 4.6; z += 0.215) {
    const k = 1 / z;
    lines.rect(-rx * k, -ry * k, 2 * rx * k, 2 * ry * k);
  }
  ctx.save();
  ctx.translate(cx, cy);
  ctx.transform(1, dy * 0.012, dx * 0.018, 1, 0, 0);
  ctx.scale(rx, ry);
  const fade = ctx.createRadialGradient(0, 0, 0.32, 0, 0, 1.45);
  const base = dark ? "156,132,255" : "96,48,176";
  for (const [stop, a] of [
    [0, 0],
    [0.3, 0.055],
    [0.62, 0.13],
    [1, 0.09],
  ])
    fade.addColorStop(stop, "rgba(" + base + "," + a + ")");
  ctx.scale(1 / rx, 1 / ry);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = fade;
  ctx.lineWidth = 0.82;
  ctx.stroke(lines);
  const signal = dark ? "95,255,232" : "174,48,138";
  const power = Math.min(1, phase * 6, (1 - phase) * 5);
  const k = 0.31 + phase * 0.91;
  // Clip the pulse to four perspective walls, keeping the centre clear.
  for (const [ax, ay] of [
    [rx, 0],
    [-rx, 0],
    [0, ry],
    [0, -ry],
  ]) {
    const bx = ax ? 0 : rx,
      by = ay ? 0 : ry;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo((ax - bx) * 2, (ay - by) * 2);
    ctx.lineTo((ax + bx) * 2, (ay + by) * 2);
    ctx.closePath();
    ctx.clip();
    const band = ctx.createLinearGradient(
      ax * (k - 0.19),
      ay * (k - 0.19),
      ax * (k + 0.06),
      ay * (k + 0.06),
    );
    for (const [s, a] of [
      [0, 0],
      [0.42, 0.08],
      [0.72, 0.54],
      [0.76, 0.91],
      [0.85, 0.19],
      [1, 0],
    ])
      band.addColorStop(s, "rgba(" + signal + "," + a + ")");
    ctx.globalAlpha = power * 0.54;
    ctx.strokeStyle = band;
    ctx.lineWidth = 1.15;
    ctx.stroke(lines);
    ctx.globalAlpha = power * 0.078;
    ctx.fillStyle = band;
    ctx.fillRect(-w, -h, w * 2, h * 2);
    ctx.restore();
  }
  ctx.globalAlpha = power * 0.37;
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = "rgb(" + signal + ")";
  ctx.shadowColor = ctx.strokeStyle;
  ctx.shadowBlur = 8;
  ctx.strokeRect(-rx * k, -ry * k, 2 * rx * k, 2 * ry * k);
  ctx.restore();
}



