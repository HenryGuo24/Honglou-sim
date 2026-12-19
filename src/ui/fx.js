export function startFantasyFx(canvas) {
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = 0, h = 0, rafId = 0, stopped = false;

  const resize = () => {
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  const isMobile = w < 520;
  const petalCount = isMobile ? 22 : 38;
  const noteCount = isMobile ? 7 : 12;

  const petals = Array.from({ length: petalCount }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 4 + Math.random() * 6,
    vy: 0.45 + Math.random() * 0.85,
    vx: -0.25 + Math.random() * 0.5,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.04,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.35 + Math.random() * 0.45,
    tint: Math.random() > 0.35 ? "244, 194, 204" : "226, 146, 162"
  }));

  const notes = Array.from({ length: noteCount }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vy: 0.25 + Math.random() * 0.45,
    drift: Math.random() * Math.PI * 2,
    size: 13 + Math.random() * 9,
    glyph: ["♪", "♫", "♬"][Math.floor(Math.random() * 3)],
    alpha: 0.14 + Math.random() * 0.22
  }));

  const drawPetal = (p) => {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = `rgba(${p.tint}, ${p.alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, -p.r);
    ctx.quadraticCurveTo(p.r * 0.9, -p.r * 0.2, 0, p.r);
    ctx.quadraticCurveTo(-p.r * 0.9, -p.r * 0.2, 0, -p.r);
    ctx.fill();
    ctx.restore();
  };

  const tick = () => {
    if (stopped) return;
    ctx.clearRect(0, 0, w, h);

    for (const p of petals) {
      p.phase += 0.025;
      p.x += p.vx + Math.sin(p.phase) * 0.45;
      p.y += p.vy;
      p.rot += p.vRot;
      if (p.y > h + 20) { p.y = -20; p.x = Math.random() * w; }
      if (p.x < -30) p.x = w + 20;
      if (p.x > w + 30) p.x = -20;
      drawPetal(p);
    }

    ctx.font = "600 16px serif";
    for (const n of notes) {
      n.drift += 0.015;
      n.y -= n.vy;
      const nx = n.x + Math.sin(n.drift) * 14;
      if (n.y < -30) { n.y = h + 30; n.x = Math.random() * w; }
      ctx.fillStyle = `rgba(143, 96, 56, ${n.alpha})`;
      ctx.font = `600 ${n.size}px serif`;
      ctx.fillText(n.glyph, nx, n.y);
    }

    rafId = requestAnimationFrame(tick);
  };

  const onVis = () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
    } else if (!stopped) {
      rafId = requestAnimationFrame(tick);
    }
  };
  document.addEventListener("visibilitychange", onVis);
  rafId = requestAnimationFrame(tick);

  return () => {
    stopped = true;
    cancelAnimationFrame(rafId);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVis);
  };
}

export function startWaterRipple(svgFilterId = "rippleTurbulence") {
  const turb = document.getElementById(svgFilterId);
  if (!turb) return;
  let t = 0;
  function tick() {
    t += 0.006;
    const fx = (0.007 + Math.sin(t) * 0.002).toFixed(4);
    const fy = (0.02 + Math.cos(t * 0.8) * 0.004).toFixed(4);
    turb.setAttribute("baseFrequency", `${fx} ${fy}`);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}