"use client";
import { Mascot } from "./sigil";
import { useEffect, useRef, useState } from "react";
import { motion, useSpring, useReducedMotion } from "motion/react";
export const settle = {
  type: "spring",
  stiffness: 410,
  damping: 39,
  mass: 0.92,
} as const;
export function Pointer({ label }: { label: string }) {
  const el = useRef<HTMLSpanElement>(null),
    reduce = useReducedMotion();
  const spring = { stiffness: 1250, damping: 56, mass: 0.58 };
  const x = useSpring(0, spring),
    y = useSpring(0, spring);
  useEffect(() => {
    if (
      reduce ||
      !matchMedia("(hover:hover) and (pointer:fine) and (min-width:901px)")
        .matches
    )
      return;
    const c = el.current!;
    function hide() {
      c.classList.remove("visible");
    }
    function track(e: PointerEvent) {
      if (
        e.pointerType !== "mouse" ||
        !(e.target instanceof Element) ||
        !e.target.closest(".card")
      ) {
        hide();
        return;
      }
      if (!c.classList.contains("visible")) {
        x.jump(e.clientX);
        y.jump(e.clientY);
        c.classList.add("visible");
      } else {
        x.set(e.clientX);
        y.set(e.clientY);
      }
    }
    window.addEventListener("pointermove", track);
    window.addEventListener("blur", hide);
    document.addEventListener("pointerleave", hide);
    window.addEventListener("pagehide", hide);
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("blur", hide);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("pagehide", hide);
      hide();
    };
  }, [reduce, x, y]);
  return (
    <motion.span
      aria-hidden="true"
      ref={el}
      className="cursor"
      style={{ x, y }}
    >
      <Mascot />
      {label}
    </motion.span>
  );
}
export function Asset({
  src,
  alt,
  lazy = false,
  cn = false,
}: {
  src: string;
  alt: string;
  lazy?: boolean;
  cn?: boolean;
}) {
  const [attempt, setAttempt] = useState(0),
    [status, set] = useState("pending");
  const image = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const im = image.current;
    if (im?.complete) set(im.naturalWidth ? "ready" : "error");
  }, [attempt]);
  useEffect(() => {
    if (status !== "error" || attempt >= 1) return;
    const timer = window.setTimeout(() => {
      set("pending");
      setAttempt(1);
    }, 900);
    return () => clearTimeout(timer);
  }, [status, attempt]);
  return (
    <>
      <img
        ref={image}
        key={attempt}
        className="asset"
        data-state={status}
        src={src + (attempt ? "?retry=" + attempt : "")}
        loading={lazy ? "lazy" : "eager"}
        alt={alt}
        onLoad={() => set("ready")}
        onError={() => set("error")}
      />
      {status === "error" && (
        <span role="status" className="failed">
          {cn ? "图片加载失败" : "Image unavailable"} · {alt}
        </span>
      )}
    </>
  );
}
export function CopyEmail({ email, cn }: { email: string; cn: boolean }) {
  const [status, set] = useState("idle"),
    sequence = useRef(0),
    timer = useRef(0);
  useEffect(
    () => () => {
      ++sequence.current;
      clearTimeout(timer.current);
    },
    [],
  );
  async function copy() {
    const ticket = ++sequence.current;
    clearTimeout(timer.current);
    set("pending");
    try {
      await navigator.clipboard.writeText(email);
      if (ticket !== sequence.current) return;
      set("done");
    } catch {
      if (ticket !== sequence.current) return;
      set("failed");
      return;
    }
    timer.current = window.setTimeout(() => {
      if (ticket === sequence.current) set("idle");
    }, 2000);
  }
  return (
    <div className="mail">
      <button
        onClick={copy}
        aria-busy={status === "pending"}
        aria-label={(cn ? "复制邮箱 " : "Copy email ") + email}
      >
        {email}{" "}
        <span key={status} aria-hidden="true">
          {status === "pending"
            ? "…"
            : status === "done"
              ? "✓"
              : status === "failed"
                ? "↻"
                : "⧉"}
        </span>
      </button>
      <span role="status">
        {status === "done"
          ? cn
            ? "已复制"
            : "Copied"
          : status === "failed"
            ? cn
              ? "无法复制，请手动选择"
              : "Copy failed. Select manually."
            : ""}
      </span>
      {status === "failed" && (
        <input
          aria-label="Email"
          readOnly
          value={email}
          onFocus={(e) => e.currentTarget.select()}
          onClick={(e) => e.currentTarget.select()}
        />
      )}
    </div>
  );
}
export function useScrollFeedback() {
  useEffect(() => {
    const root = document.documentElement,
      header = document.querySelector("header"),
      progress = document.querySelector("progress");
    let last = scrollY,
      frame = 0;
    function update() {
      frame = 0;
      const y = Math.max(0, scrollY),
        max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      if (Math.abs(y - last) > 9 || y < 92) {
        header?.classList.toggle("hide", y > 92 && y > last);
        last = y;
      }
      if (progress) {
        const ratio = Math.min(1, y / max);
        progress.value = ratio;
        root.style.setProperty("--read", String(ratio));
        const anchors = Array.from(
          document.querySelectorAll<HTMLAnchorElement>(".case aside a"),
        );
        const active = anchors
          .filter(
            (a) =>
              (document.getElementById(a.hash.slice(1))?.getBoundingClientRect()
                .top ?? Infinity) <=
              innerHeight * 0.33,
          )
          .pop();
        anchors.forEach((a) => {
          if (a === active) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      }
    }
    function tick() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const size = new ResizeObserver(tick);
    size.observe(document.body);
    window.addEventListener("scroll", tick, { passive: true });
    window.addEventListener("resize", tick);
    tick();
    return () => {
      size.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", tick);
      window.removeEventListener("resize", tick);
    };
  }, []);
}
