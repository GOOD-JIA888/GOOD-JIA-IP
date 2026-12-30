"use client";
import dynamic from "next/dynamic";
import { Component, ReactNode, useEffect, useRef, useState } from "react";
import CharacterFallback from "./CharacterFallback";
import styles from "./viewer.module.css";
const Stage = dynamic(() => import("./Stage"), {
  ssr: false,
  loading: () => <span>加载场景…</span>,
});
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <CharacterFallback /> : this.props.children;
  }
}
export type Options = {
  paused?:boolean; onReady?:()=>void; onFailure?:()=>void;
  lit?: boolean;
  ghost?: boolean;
  dao?: boolean;
  src?: string;
  size?: number;
  position?: [number, number, number];
  motion?: number;
  expression?: Record<string, number>;
};
export default function CharacterViewer(props: Options) {
  const [zoom, setZoom] = useState(1),
    [epoch, reset] = useState(0),
    [lit, light] = useState(true),
    [ghost, show] = useState(true);
  useEffect(()=>{if(props.paused)setZoom(1)},[props.paused])
  const [reduce, quiet] = useState(false);
  useEffect(() => {
    quiet(matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  const root = useRef<HTMLDivElement>(null);
  const [active, set] = useState(false),
    [ready, start] = useState(false);
  useEffect(() => {
    let visible = false;
    const update = () => {
      set(visible && !document.hidden);
      if (visible) start(true);
    };
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      update();
    });
    observer.observe(root.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return (
    <div ref={root} className={styles.frame}>
      {ready && (
        <Boundary key={epoch}>
          <Stage
            {...props}
            size={(props.size ?? 1) * zoom}
            lit={lit}
            ghost={ghost}
            motion={reduce ? 0 : props.motion}
            active={active&&!props.paused}
          />
        </Boundary>
      )}
      <details className={styles.deck}>
        <summary aria-label="显示工具">＋　View</summary>
        <div className={styles.bar}>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => {
              setZoom(1);
              reset((n) => n + 1);
            }}
            aria-label="重置视角"
          >
            ↺　RESET
          </button>
        </div>
        <div className={styles.tools}>
          <button
            aria-label="放大"
            onClick={() => setZoom((x) => Math.min(1.6, x + 0.1))}
          >
            ＋
          </button>
          <button
            aria-label="缩小"
            onClick={() => setZoom((x) => Math.max(0.6, x - 0.1))}
          >
            −
          </button>
          <button
            aria-label="轮廓光"
            aria-pressed={lit}
            onClick={() => light(!lit)}
          >
            ☼
          </button>
          {!props.dao && (
            <button
              aria-label="后层人偶"
              aria-pressed={ghost}
              onClick={() => show(!ghost)}
            >
              ◫
            </button>
          )}
        </div>
      </details>
    </div>
  );
}
