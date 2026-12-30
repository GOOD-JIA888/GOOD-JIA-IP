import { memo, useId } from "react";
import styles from "./viewer.module.css";

// Repeated decimal and binary runs follow complete circular baselines.
const streams = [
  "00110101 + 01001110 : 108 / 00101101 · ",
  "09  81  27  03  /  0x24  ::  101001  +  ",
  "1010.0110   *   1100.1001  /  0011.0101  ",
  "0001  0010  0011  0101  1000  1101  +  ",
  "010101 //  3141592653 · 5897932384 //  ",
  "10 01 00 11  :  00111011  /  00010101   ",
];
const bands = [
  [128, 7.6, 0.59, 84],
  [155, 6.5, 0.48, 118],
  [190, 8, 0.4, 146],
  [223, 6, 0.31, 169],
  [259, 7, 0.21, 207],
  [293, 6, 0.12, 229],
];
export default memo(function Aura({ active }: { active: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={styles.aura} data-active={active}>
      <div className={styles.disc} aria-hidden="true">
        <svg viewBox="-310 -310 620 620" fill="none">
          {bands.map(([r, size, opacity, duration], i) => {
            const path = id + "band" + i;
            const count = Math.round((2 * Math.PI * r) / (size * 0.69));
            const digits = streams[i].repeat(24).slice(0, count);
            return (
              <g key={r} opacity={opacity}>
                <defs>
                  <path
                    id={path}
                    d={`M 0 -${r} A ${r} ${r} 0 1 1 0 ${r} A ${r} ${r} 0 1 1 0 -${r}`}
                  />
                </defs>
                <circle
                  r={r + size + 2}
                  stroke="currentColor"
                  strokeWidth=".7"
                  opacity=".62"
                />
                <circle
                  r={r - 6}
                  stroke="currentColor"
                  opacity=".66"
                  strokeDasharray={i % 2 ? "1 5" : "1.2 8"}
                  strokeWidth={i % 2 ? 2 : 4}
                />
                <g
                  className={styles.ring}
                  style={{
                    animationDuration: duration + "s",
                    animationDirection: i % 2 ? "reverse" : "normal",
                  }}
                >
                  <text
                    fill="currentColor"
                    fontSize={size}
                    fontFamily="ui-monospace,monospace"
                    xmlSpace="preserve"
                  >
                    <textPath
                      href={"#" + path}
                      textLength={Math.PI * 2 * r - 3}
                      lengthAdjust="spacing"
                    >
                      {digits}
                    </textPath>
                  </text>
                  {Array.from({ length: 8 }, (_, j) => (
                    <g
                      key={j}
                      transform={`rotate(${j * 45 + i * 13}) translate(0 -${r + size + 2})`}
                    >
                      <path d="M0 -4L1 0L0 4L-1 0Z" fill="currentColor" />
                      <path
                        d="M-16 0H16"
                        stroke="currentColor"
                        strokeWidth="1.2"
                      />
                    </g>
                  ))}
                </g>
              </g>
            );
          })}
        </svg>
      </div>
      <h2
        className={styles.mantra}
        lang="zh-Hant"
        aria-label="性感設計 在線做法"
      >
        <span>
          <b>性感</b>
          <b>設計</b>
        </span>
        <span>
          <b>在線</b>
          <b>做法</b>
        </span>
      </h2>
    </div>
  );
});
