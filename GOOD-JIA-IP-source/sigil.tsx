"use client";
import { useState, useRef, useEffect, useId } from "react";
import { projects, profile } from "./data";

// Two lenses from GOOD, the curved stem of J and the folded crown.
export function Face() {
  return (
    <g
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <g className="crown">
        <path
          d="M11 18 16 4Q32 1 48 4L53 18Q32 14 11 18Z"
          fill="currentColor"
          strokeWidth="2"
        />
        <circle
          cx="32"
          cy="9.6"
          r="4.6"
          fill="var(--cut,#15120f)"
          stroke="none"
        />
        <path
          d="M32 5.8a3.8 3.8 0 0 1 0 7.6a1.9 1.9 0 0 1 0-3.8a1.9 1.9 0 0 0 0-3.8"
          stroke="none"
          fill="currentColor"
        />
        <path d="M52 17Q56 25 62 21Q59 29 52 23" stroke="none" fill="#d34c2f" />
      </g>
      <circle cx="18" cy="34" r="12.6" />
      <circle cx="46" cy="34" r="12.6" />
      <path d="M2 32h3m54 0h3M30 32q2-3 4 0M36 49c0 10-8 13-13 6" />
      <path
        className="lids"
        d="M12.5 34q5.5 5 11 0m17 0q5.5 5 11 0"
        strokeWidth="3.2"
      />
      <path
        className="pupils"
        d="M18 27Q19 33 25 34Q19 35 18 41Q17 35 11 34Q17 33 18 27M46 27Q47 33 53 34Q47 35 46 41Q45 35 39 34Q45 33 46 27"
        fill="currentColor"
        stroke="none"
        opacity="0"
      />
    </g>
  );
}
export function Mark({ awake = false }: { awake?: boolean }) {
  return (
    <svg viewBox="0 0 64 64" className="gj" aria-hidden="true">
      {awake ? <Face /> : (
        <path
          d="M40 14A19 19 0 1 0 44 26H25M44 26H57V38Q57 58 37 58H25"
          stroke="currentColor"
          strokeWidth="9"
          fill="none"
          pathLength="1"
        />
      )}
    </svg>
  );
}
export function Mascot() {
  return (
    <svg viewBox="0 0 64 64" className="gj" aria-hidden="true">
      <Face />
    </svg>
  );
}
const calls = [
  ["Eyes open.", "開眼"],
  ["Pixels aligned.", "歸位"],
  ["One last tweak.", "再改一版"],
];
export function StudioLogo({ cn }: { cn: boolean }) {
  const [hit, set] = useState(0),
    [lit, shine] = useState(false);
  useEffect(() => {
    if (!hit) return;
    const t = setTimeout(() => shine(false), 2400);
    return () => clearTimeout(t);
  }, [hit]);
  return (
    <div className="dao-logo" data-lit={lit}>
      <button
        className="wake-dao"
        aria-label={cn ? "唤醒小道士" : "Wake Dao Jia"}
        onClick={() => {
          set((n) => n + 1);
          shine(true);
        }}
      >
        <Mark awake={lit} />
        {lit && <span key={hit} className="rays" aria-hidden="true" />}
      </button>
      <a href="/" className="logo" aria-label={profile.name}>
        <span>{profile.name}</span>
      </a>
      <span role="status" className="call">
        {lit ? calls[(hit - 1) % calls.length][+cn] : ""}
      </span>
    </div>
  );
}

const charms = [
  [
    "Keep the beat. Lose the dashboard.",
    "看一眼配速，眼睛先下班。",
    "M3 34h13l7-16 8 30 9-23 5 9h16",
  ],
  [
    "Leave enough room for the fog.",
    "山有留白，霧才進得來。",
    "M3 42l18-23 9 12 10-16 21 27M7 48h35M24 39h32",
  ],
  [
    "Make the date louder than the logo.",
    "海報可以低調，日期不行。",
    "M8 8h48v48H8zM8 32h48M32 8v48M32 44h12V32M20 8v12H8",
  ],
  [
    "Design within a thumb’s reach.",
    "拇指夠得到，耳朵就自在。",
    "M9 37v-7a23 23 0 0 1 46 0v7M9 34h8v18H9zM55 34h-8v18h8zM25 33v10m7-17v24m7-17v10",
  ],
  [
    "Let the season speak before the label.",
    "先讀春秋，再聞茶香。",
    "M8 32h42q0 22-21 22T8 32M50 35q19 1-4 11M26 27Q22 8 44 8Q43 25 26 27ZM26 27l10-11",
  ],
  [
    "Measure the building by its shadow.",
    "牆有多高，問問影子。",
    "M6 47 22 17l22-9v33L22 52V17M6 47l16 5 36-3-14-8M30 26l7-3v12l-7 3Z",
  ],
];
export function NumberMark({ i }: { i: number }) {
  return (
    <span className="project-code">
      <svg viewBox="0 0 24 20" aria-hidden="true">
        {[0, 1, 2].map((j) => (
          <path
            key={j}
            d={((i + 1) >> j) & 1 ? "M1 0H23" : "M1 0H10M14 0H23"}
            transform={"translate(0 " + (3 + j * 7) + ")"}
            stroke="currentColor"
            strokeWidth="3.4"
          />
        ))}
      </svg>
      GJ {String(i + 1).padStart(2, "0")}
    </span>
  );
}
export function Edition({ i, cn }: { i: number; cn: boolean }) {
  const [open, show] = useState(false),
    id = useId(),
    ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) show(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") show(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <span ref={ref} className="edition">
      <button
        aria-expanded={open}
        aria-controls={id}
        onClick={() => show(!open)}
        onBlur={(e) => {
          if (!ref.current?.contains(e.relatedTarget)) show(false);
        }}
      >
        <NumberMark i={i} />
      </button>
      <span id={id} hidden={!open} className="incantation" role="status">
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <path
            d={charms[i][2]}
            pathLength="1"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.6"
          />
        </svg>
        <strong>{projects[i].name}</strong>
        <span>{charms[i][+cn]}</span>
      </span>
    </span>
  );
}

function Lotus() {
  return (
    <g
      stroke="currentColor"
      strokeWidth="1.6"
      fill="none"
      strokeLinejoin="round"
    >
      <path d="M0 0C-7-6-12-17 0-31C12-17 7-6 0 0ZM0 0Q-21 0-24-23Q-14-20-8-13M0 0Q21 0 24-23Q14-20 8-13" />
      <path d="M-20-10L-34-13Q-21 3 0 0Q21 3 34-13L20-10M-12 5Q0 8 12 5" />
    </g>
  );
}
const lots = [
  [
    "留白",
    "Leave space",
    "把最后加上的东西，试着拿掉。",
    "Take out the last thing you added.",
  ],
  [
    "開眼",
    "Look again",
    "把画面缩小，看看谁还在说话。",
    "Zoom out. Who’s still talking?",
  ],
  [
    "慢半拍",
    "Take a beat",
    "按下要快，松开可以留点余韵。",
    "Press fast. Let the release linger.",
  ],
  [
    "收工",
    "Call it a day",
    "存好这一版，出门看看天色。",
    "Save this version. Go look at the sky.",
  ],
  [
    "破格",
    "Break the grid",
    "只让一个元素出格，看看会怎样。",
    "Let one thing slip out of line.",
  ],
  [
    "順手",
    "Trust the thumb",
    "单手试一遍，再决定按钮放哪儿。",
    "Try it one-handed before you ship.",
  ],
];
function Seal() {
  const orbit = useId().replace(/:/g, "") + "seal";
  return (
    <svg viewBox="0 0 160 160" className="dao-seal" aria-hidden="true">
      <defs>
        <path id={orbit + "base"} d="M10 80a70 70 0 0 0 140 0" />
        <path id={orbit} d="M80 80m-61 0a61 61 0 1 1 122 0a61 61 0 1 1-122 0" />
      </defs>
      <g className="rim" fill="currentColor">
        <text fontSize="14" fontFamily="serif" fontWeight="600">
          <textPath href={"#" + orbit} textLength="190" lengthAdjust="spacing">
            性感設計 在線做法
          </textPath>
        </text>
        <text fontSize="13" fontFamily="monospace">
          <textPath
            href={"#" + orbit + "base"}
            startOffset="9%"
            textLength="182"
            lengthAdjust="spacing"
          >
            ✦ GOOD-JIA ✦
          </textPath>
        </text>
      </g>
      <g transform="translate(80 100) scale(1.32)">
        <Lotus />
      </g>
      <path
        d="M80 33Q81 44 88 45Q81 46 80 54Q79 46 72 45Q79 44 80 33"
        fill="#d34c2f"
      />
    </svg>
  );
}

export function Fortune({ cn }: { cn: boolean }) {
  const [pick, draw] = useState(0);
  const panel = useRef<HTMLDialogElement>(null),
    paper = useRef<SVGSVGElement>(null);
  const [word, title, zh, en] = lots[pick];
  function save() {
    if (!paper.current) return;
    const svg = new XMLSerializer().serializeToString(paper.current);
    const url = URL.createObjectURL(
      new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "GOOD-JIA-" + (pick + 1) + ".svg";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  return (
    <>
      <button
        className="draw-lot"
        aria-label={cn ? "抽一支设计签" : "Draw a design fortune"}
        aria-haspopup="dialog"
        onClick={() => {
          draw(Math.floor(Math.random() * lots.length));
          panel.current?.showModal();
        }}
      >
        <Seal />
      </button>
      <dialog
        className="fortune"
        ref={panel}
        aria-label={cn ? "设计签" : "Design fortune"}
        onClick={(e) => {
          if (e.target === panel.current) panel.current.close();
        }}
      >
        <div>
          <button
            className="fold"
            aria-label={cn ? "关闭" : "Close"}
            onClick={() => panel.current?.close()}
          >
            ×
          </button>
          <div aria-live="polite">
            <svg
              key={pick}
              ref={paper}
              xmlns="http://www.w3.org/2000/svg"
              width="720"
              height="1120"
              viewBox="0 0 360 560"
              color="#271c16"
              fill="#271c16"
              textAnchor="middle"
              fontFamily="serif"
              role="img"
              aria-label={word + " · " + (cn ? zh : en)}
            >
              <rect width="360" height="560" fill="#f6e7c5" />
              <text
                x="180"
                y="38"
                fontSize="12"
                fontFamily="monospace"
                letterSpacing="3"
              >
                GOOD-JIA / 0{pick + 1}
              </text>
              <g transform="translate(180 146)" stroke="#a36c32" fill="none">
                <circle r="81" strokeDasharray="1 4" />
                <circle r="73" strokeDasharray="18 3 1 3" strokeWidth=".7" />
                <circle r="66" strokeWidth=".65" />
              </g>
              <g
                transform="translate(138.4 90) scale(1.3)"
                style={{ "--cut": "#f6e7c5" } as React.CSSProperties}
              >
                <Face />
              </g>
              <g transform="translate(180 204) scale(.84)" color="#bd3821">
                <Lotus />
              </g>
              {Array.from(word).map((letter, j) => (
                <text
                  key={j}
                  x="180"
                  y={word.length === 2 ? 306 + 70 * j : 285 + 53 * j}
                  fontSize={word.length === 2 ? 68 : 50}
                  fontWeight="bold"
                >
                  {letter}
                </text>
              ))}
              <g transform="translate(235 348) rotate(-6)">
                <rect width="29" height="30" fill="#bd3821" />
                <text x="14.5" y="23" fontSize="22" fill="#fff0cf">
                  袁
                </text>
              </g>
              <text x="180" y="440" fontSize="27" fontStyle="italic">
                {title}
              </text>
              <text x="180" y="476" fontSize="15">
                {cn ? zh : en}
              </text>
              <text
                x="180"
                y="531"
                fill="#a73520"
                fontSize="13"
                letterSpacing="4"
              >
                性感設計 · 在線做法
              </text>
            </svg>
          </div>
          <div className="lot-actions">
            <button onClick={() => draw((pick + 1) % lots.length)}>
              {cn ? "再抽一签" : "Draw again"}
            </button>
            <button onClick={save}>{cn ? "保存签纸" : "Save print"}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
