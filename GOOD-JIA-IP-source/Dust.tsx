import { gridScan } from "./gridScan";
import { useEffect, useRef } from "react";
export default function Dust() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!,
      ctx = c.getContext("2d")!;
    let w = 0,
      h = 0,
      id = 0,
      last = -100,
      x = 0,
      y = 0,
      visible = false;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let tx = 0,
      ty = 0,
      dx = 0,
      dy = 0,
      origin = performance.now();
    const field = Array.from({ length: 390 }, () => [
      Math.random(),
      Math.random() - 0.5,
      Math.random(),
      Math.random(),
    ]);
    function draw(ms: number) {
      if (!visible) return;
      if (!reduce.matches) id = requestAnimationFrame(draw);
      if (ms - last < (w < 760 ? 40 : 32)) return;
      last = ms;
      const t = reduce.matches ? 0 : ms * 0.00024;
      ctx.clearRect(0, 0, w, h);
      const dark = document.documentElement.dataset.theme !== "light";
      dx += (tx - dx) * 0.085;
      dy += (ty - dy) * 0.085;
      const phase = reduce.matches
        ? 0.49
        : (Math.max(0, ms - origin) / 8400 + 0.29) % 1;
      gridScan(ctx, w, h, phase, dx, dy, dark);
      ctx.fillStyle = dark ? "#99fff7" : "#324f74";
      ctx.font = "11px monospace";
      for (const [a, b, v, u] of field) {
        const p = (a + t * 0.015) % 1,
          px = p * w,
          py =
            h *
            (0.48 +
              0.24 * Math.sin(p * 5.8 + t * 0.32 + 0.45) +
              b * (0.06 + 0.33 * u) +
              0.04 * Math.cos(p * 14 + t));
        const d = Math.hypot(px - x, py - y),
          hot = Math.max(0, 1 - d / 155);
        ctx.globalAlpha =
          (0.08 + 0.43 * v * v + 0.3 * hot) *
          (0.72 + 0.28 * Math.sin(t * 4 + a * 300));
        if (u < 0.014 && v > 0.46) {
          const r = 5 + v * 10;
          const glow = ctx.createRadialGradient(px, py, 0, px, py, r);
          glow.addColorStop(0, "#ff95ee50");
          glow.addColorStop(1, "#72dfff00");
          ctx.save();
          ctx.fillStyle = glow;
          ctx.fillRect(px - r, py - r, r * 2, r * 2);
          ctx.restore();
        }
        if (u > 0.89)
          ctx.fillText("·:01+/#*"[Math.floor(v * 8)], px, py - hot * 14);
        else ctx.fillRect(px, py - hot * 14, v * 1.8, v * 1.8);
        if (v > 0.985) {
          ctx.shadowColor = "#94faff";
          ctx.shadowBlur = 12;
          ctx.fillText("+", px, py);
          ctx.fillRect(px + 2, py - 5, 2, 2);
          ctx.shadowBlur = 0;
        }
      }
    }
    function resize() {
      w = document.documentElement.clientWidth;
      c.style.width = w + "px";
      const ratio = Math.min(devicePixelRatio, 1.5);
      c.width = w * ratio;
      h = c.clientHeight;
      c.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      last = -100;
      refresh();
    }
    function refresh() {
      cancelAnimationFrame(id);
      last = -100;
      draw(performance.now());
    }
    function move(e: PointerEvent) {
      if (reduce.matches || !visible) return;
      const r = c.getBoundingClientRect();
      x = e.clientX - r.left;
      y = e.clientY - r.top;
      tx = Math.max(-1, Math.min(1, (2 * x) / w - 1));
      ty = Math.max(-1, Math.min(1, (2 * y) / h - 1));
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(id);
      if (visible) draw(performance.now());
    });
    const theme = new MutationObserver(refresh);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    reduce.addEventListener("change", refresh);
    observer.observe(c);
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move);
    return () => {
      observer.disconnect();
      theme.disconnect();
      reduce.removeEventListener("change", refresh);
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="dust" />;
}


