"use client";
import { useState, useEffect, useRef } from "react";
import { profile } from "./data";
import {Mark} from "./sigil";
export function Name({ cn }: { cn: boolean }) {
  const [awake, wake] = useState(false),
    face = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!awake) return;
    const node = face.current!;
    function look(e: PointerEvent) {
      const b = node.getBoundingClientRect();
      node.style.setProperty(
        "--gx",
        Math.tanh((e.clientX - b.left - b.width * 0.32) / 160) * 0.1 + "em",
      );
      node.style.setProperty(
        "--gy",
        Math.tanh((e.clientY - b.top - b.height * 0.5) / 160) * 0.1 + "em",
      );
    }
    const timer = setTimeout(() => wake(false), 5500);
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches)
      window.addEventListener("pointermove", look);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", look);
    };
  }, [awake]);
  const pair = profile.name.indexOf("OO");
  return (
    <h1 ref={face} className="big nameplate" data-awake={awake}>
      {pair < 0 ? (
        profile.name
      ) : (
        <>
          <span className="firstName">
            {profile.name.slice(0, pair)}
            <span className="eye">O</span>
            <span className="eye">O</span>
            {profile.name.slice(pair + 2).split("-")[0]}
          </span>
          <span className="name-dash">-</span>
          <em>{profile.name.split("-")[1]}</em>
        </>
      )}
      <button
        className="period"
        aria-label={cn ? "眨眨眼" : "Wink"}
        aria-pressed={awake}
        onClick={() => wake((a) => !a)}
      >
        <span className="yuan" aria-hidden="true">袁</span>
      </button>
    </h1>
  );
}
const lines = [
  ["I stayed for the details.", "我为细节多停留了一会儿。"],
  ["One more pixel to the left.", "再往左挪一个像素。"],
  ["Yes, I checked the kerning.", "嗯，字距也检查过了。"],
  ["You found my favorite corner.", "你找到了我最喜欢的角落。"],
];
export function Signature({ cn }: { cn: boolean }) {
  const [count, set] = useState(0);
  return (
    <div className="signature">
      <span role="status">
        {count > 0 && (
          <em key={count}>{lines[(count - 1) % lines.length][+cn]}</em>
        )}
      </span>
      <button
        aria-label={cn ? "盖一枚 GOOD-JIA 印章" : "Stamp GOOD-JIA"}
        onClick={() => set((c) => c + 1)}
      >
        <span key={count} className={count ? "imprint" : ""}>
          <Mark />
          <small>
            {count ? "№ " + String(count).padStart(3, "0") : "GOOD-JIA"}
          </small>
        </span>
      </button>
    </div>
  );
}
