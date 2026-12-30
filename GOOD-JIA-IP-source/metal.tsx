"use client";
import { useRef, useEffect } from "react";
export default function Metal({ label }: { label: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current!,
      hero = el.closest("section")!;
    const gl = el.getContext("webgl2", { alpha: true, antialias: true });
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let stopped = false,
      visible = true,
      frame = 0,
      last = 0,
      time = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      rx = 0,
      ry = 0,
      a = 0,
      b = 0,
      px = 0,
      py = 0;
    let draw: undefined | (() => void),
      dispose = () => {};
    function wake() {
      if (!frame && visible && !stopped) frame = requestAnimationFrame(tick);
    }
    function tick(now: number) {
      frame = 0;
      const dt = Math.min(50, now - last);
      if (dt < 30) {
        wake();
        return;
      }
      last = now;
      if (!reduced.matches) time += dt * 0.00046;
      const f = reduced.matches ? 1 : 1 - Math.exp(-dt / 105);
      x += (tx - x) * f;
      y += (ty - y) * f;
      rx += (a - rx) * f;
      ry += (b - ry) * f;
      el.parentElement!.style.backgroundImage =
        "radial-gradient(closest-side at " +
        (50 + x * 9) +
        "% " +
        (50 + y * 9) +
        "%,#9cb4d52b,transparent)";
      if (draw) draw();
      else
        el.previousElementSibling!.setAttribute(
          "style",
          "transform:rotate(" +
            rx * 0.22 +
            "rad) translate(" +
            x +
            "%," +
            y +
            "%)",
        );
      if (
        (draw && !reduced.matches) ||
        Math.abs(tx - x) +
          Math.abs(ty - y) +
          Math.abs(a - rx) +
          Math.abs(b - ry) >
          0.001
      )
        wake();
    }
    async function setup() {
      if (!gl) return;
      const sources = await Promise.all(
        ["shape.vert", "shine.frag"].map(async (name) =>
          (await fetch("/metal/" + name + ".txt")).text(),
        ),
      );
      if (stopped) return;
      const p = gl.createProgram()!;
      const buf = gl.createBuffer();
      dispose = () => {
        gl.deleteBuffer(buf);
        gl.deleteProgram(p);
      };
      sources.forEach((source, i) => {
        const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
        gl.shaderSource(s, source);
        gl.compileShader(s);
        gl.attachShader(p, s);
        gl.deleteShader(s);
      });
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
      gl.useProgram(p);
      const indices = [];
      for (let i = 0; i < 384; i++)
        for (let j = 0; j < 128; j++) {
          const k = i * 129 + j;
          indices.push(k, k + 129, k + 1, k + 1, k + 129, k + 130);
        }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ELEMENT_ARRAY_BUFFER,
        new Uint16Array(indices),
        gl.STATIC_DRAW,
      );
      gl.enable(gl.DEPTH_TEST);
      const rot = gl.getUniformLocation(p, "rot"),
        light = gl.getUniformLocation(p, "light");
      draw = () => {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform2f(
          rot,
          rx + 0.14 * Math.sin(time) + x * 0.09,
          ry + 0.08 * Math.sin(time * 0.7) + y * 0.08,
        );
        gl.uniform2f(light, x, y);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        el.parentElement!.classList.add("live");
      };
      wake();
    }
    function move(e: PointerEvent) {
      const r = hero.getBoundingClientRect();
      tx = (2 * (e.clientX - r.left)) / r.width - 1;
      ty = (2 * (e.clientY - r.top)) / r.height - 1;
      if (el.hasPointerCapture(e.pointerId)) {
        a += (e.clientX - px) * 0.012;
        b += (e.clientY - py) * 0.012;
        px = e.clientX;
        py = e.clientY;
      }
      wake();
    }
    function down(e: PointerEvent) {
      px = e.clientX;
      py = e.clientY;
      el.setPointerCapture(e.pointerId);
    }
    function leave() {
      tx = ty = 0;
      wake();
    }
    function key(e: KeyboardEvent) {
      if (!e.key.startsWith("Arrow")) return;
      e.preventDefault();
      a += e.key === "ArrowRight" ? 0.3 : e.key === "ArrowLeft" ? -0.3 : 0;
      b += e.key === "ArrowDown" ? 0.3 : e.key === "ArrowUp" ? -0.3 : 0;
      wake();
    }
    const resize = new ResizeObserver(() => {
      el.width = el.height = Math.min(
        960,
        Math.ceil(el.clientWidth * devicePixelRatio),
      );
      gl?.viewport(0, 0, el.width, el.height);
      wake();
    });
    resize.observe(el);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(el);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down);
    el.addEventListener("keydown", key);
    reduced.addEventListener("change", wake);
    setup().catch(() => {});
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      io.disconnect();
      resize.disconnect();
      dispose();
      reduced.removeEventListener("change", wake);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("keydown", key);
    };
  }, []);
  return (
    <figure className="alloy">
      <img alt="" src="/metal/form.webp" />
      <canvas ref={ref} tabIndex={0} aria-label={label} />
    </figure>
  );
}
