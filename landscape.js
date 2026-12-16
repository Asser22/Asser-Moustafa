// A synthetic objective, sampled on a grid. The path follows its numerical gradient.
(() => {
  const canvas = document.querySelector("#landscape");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const backdrop = document.createElement("canvas");
  const plate = backdrop.getContext("2d");
  const start = document.querySelector("#start");
  const run = document.querySelector("#run");
  const status = document.querySelector("#plot-status");
  const W = 760,
    H = 395,
    limit = 2.1;
  function loss(x, z) {
    const peak = (cx, cz, a, b, h) =>
      h * Math.exp(-a * (x - cx) ** 2 - b * (z - cz) ** 2);
    return (
      0.16 +
      0.07 * (x * x + z * z) +
      peak(-0.85, -0.55, 1.5, 1.9, 2.55) +
      peak(0.75, -1.22, 1.85, 3.1, 1.75) +
      peak(1.15, 0.63, 2.6, 3, 0.98) +
      peak(-1.43, 0.43, 3.5, 3, 0.7) +
      0.13 * Math.sin(3 * x + 0.7 * z) * Math.cos(2.3 * z)
    );
  }
  function project(x, z, h = loss(x, z)) {
    return [380 + 106 * x - 53 * z, 205 + 19 * x + 32 * z - 61 * h];
  }
  function line(context, pts, color, width = 1) {
    context.beginPath();
    pts.forEach(([x, y], i) =>
      i ? context.lineTo(x, y) : context.moveTo(x, y),
    );
    context.strokeStyle = color;
    context.lineWidth = width;
    context.stroke();
  }
  function label(context, text, x, y) {
    context.font = "12px Plex, monospace";
    context.fillStyle = "#455c4e";
    context.fillText(text, x, y);
  }
  function drawPlate() {
    plate.clearRect(0, 0, W, H);
    const n = 74,
      step = (2 * limit) / n;
    const grid = Array.from({ length: n + 1 }, (_, j) =>
      Array.from({ length: n + 1 }, (_, i) =>
        project(-limit + i * step, -limit + j * step),
      ),
    );
    for (let j = 0; j < n; j++) {
      const z = -limit + j * step;
      for (let i = 0; i < n; i++) {
        const x = -limit + i * step,
          h = loss(x, z);
        const slope =
          (loss(x + 0.01, z) - h) / 0.01 - (loss(x, z + 0.01) - h) / 0.02;
        const light = Math.max(0, Math.min(1, 0.49 + 0.16 * slope + 0.1 * h));
        const c = [46 + 164 * light, 85 + 136 * light, 74 + 123 * light].map(
          Math.round,
        );
        const pts = [
          grid[j][i],
          grid[j][i + 1],
          grid[j + 1][i + 1],
          grid[j + 1][i],
        ];
        plate.beginPath();
        pts.forEach(([px, py], k) =>
          k ? plate.lineTo(px, py) : plate.moveTo(px, py),
        );
        plate.closePath();
        plate.fillStyle = "rgb(" + c.join(",") + ")";
        plate.fill();
        plate.strokeStyle = "rgba(19,65,49,.66)";
        plate.lineWidth = 0.65;
        plate.stroke();
      }
    }
    // Axes lie on the base plane, offset from the sampled surface.
    const side = limit + 0.14;
    line(
      plate,
      [
        project(-limit, side, 0),
        project(side, side, 0),
        project(side, -limit, 0),
      ],
      "#718777",
      0.9,
    );
    for (let i = -2; i <= 2; i += 0.5) {
      line(plate, [project(i, side, 0), project(i, side + 0.07, 0)], "#718777");
      line(plate, [project(side, i, 0), project(side + 0.07, i, 0)], "#718777");
    }
    label(plate, "x", ...project(0, side + 0.48, 0));
    label(plate, "y", ...project(side + 0.25, 0, 0));
  }
  function trajectory() {
    const points = [];
    let x = Number(start.value),
      z = 0.18;
    const d = 0.001,
      rate = 0.055;
    for (let i = 0; i < 70; i++) {
      points.push(project(x, z));
      const dx = (loss(x + d, z) - loss(x - d, z)) / (2 * d);
      const dz = (loss(x, z + d) - loss(x, z - d)) / (2 * d);
      x = Math.max(-limit, Math.min(limit, x - rate * dx));
      z = Math.max(-limit, Math.min(limit, z - rate * dz));
    }
    return points;
  }
  let path = trajectory(),
    progress = 1,
    frame = 0;
  function paint() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(backdrop, 0, 0, W, H);
    const count = Math.max(1, Math.ceil(progress * path.length));
    const shown = path.slice(0, count),
      [x, y] = shown[count - 1];
    line(ctx, shown, "#ffedc8", 5.5);
    line(ctx, shown, "#b84119", 2.8);
    ctx.fillStyle = "#b84119";
    ctx.strokeStyle = "#fff3d1";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, 2 * Math.PI);
    ctx.fill();
    ctx.stroke();
    const [sx, sy] = path[0],
      left = sx < W / 2;
    const ex = left ? Math.max(70, sx - 40) : Math.min(W - 85, sx + 45),
      ey = Math.max(21, sy - 66);
    line(
      ctx,
      [
        [sx, sy],
        [ex, ey],
        [ex + (left ? -36 : 36), ey],
      ],
      "#985034",
      1.15,
    );
    label(ctx, "start", ex + (left ? -35 : 2), ey - 6);
  }
  function fit() {
    const bounds = canvas.getBoundingClientRect();
    const scale = Math.max(
      1,
      Math.min(2, ((window.devicePixelRatio || 1) * bounds.width) / W),
    );
    for (const el of [canvas, backdrop]) {
      el.width = Math.round(W * scale);
      el.height = Math.round(H * scale);
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    plate.setTransform(scale, 0, 0, scale, 0, 0);
    drawPlate();
    paint();
  }
  function updateStart() {
    cancelAnimationFrame(frame);
    document.querySelector("#start-value").textContent = Number(start.value)
      .toFixed(2)
      .replace("-", "−");
    path = trajectory();
    progress = 1;
    paint();
    status.textContent = "Trajectory updated for start x " + start.value + ".";
  }
  start.addEventListener("input", updateStart);
  run.addEventListener("click", () => {
    cancelAnimationFrame(frame);
    const begin = performance.now();
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 1800;
    status.textContent = "Running descent.";
    function step(now) {
      const t = duration ? Math.min(1, (now - begin) / duration) : 1;
      progress = t * t;
      paint();
      if (t < 1) frame = requestAnimationFrame(step);
      else
        status.textContent =
          "Completed 69 gradient steps from x " + start.value + ".";
    }
    frame = requestAnimationFrame(step);
  });
  canvas.hidden = false;
  document.querySelector(".plot-fallback").hidden = true;
  document.querySelector(".lab-controls").hidden = false;
  run.hidden = false;
  fit();
  new ResizeObserver(fit).observe(canvas.parentElement);
  document.fonts.ready.then(fit);
})();
