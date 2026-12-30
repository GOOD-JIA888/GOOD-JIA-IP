"use client";
import SignalTitle from "./SignalTitle"
import ToyViewer from "../components/toy/CharacterViewer";



import React, {
  useState,
  useEffect,
  useRef,
  useContext,
  createContext,
} from "react";
import { motion, MotionConfig } from "motion/react";
import { profile as P, projects, labs, sections } from "./data";
import {
  Pointer,
  Asset,
  CopyEmail,
  settle,
  useScrollFeedback,
} from "./feedback";
import { Name, Signature } from "./brand";
import {StudioLogo,Edition,NumberMark,Fortune} from "./sigil";
import Note from "./note.mdx";
import Zh from "./zh.mdx";
const Lang = createContext(false);
function useT() {
  const cn = useContext(Lang);
  return (s: string) => s.split("|")[+cn] || s.split("|")[0];
}
const nav = [
  "Work|作品",
  "About|关于",
  "Playground|实验室",
  "Notes|笔记",
  "Let’s Talk|联系",
];
const paths = ["work", "about", "playground", "notes", "contact"];
const Route = createContext("");
function useLinks() {
  const route = useContext(Route).split("/")[0];
  const t = useT();
  return nav.map((n, i) => (
    <a
      key={n}
      aria-current={route === paths[i] ? "page" : undefined}
      href={"/" + paths[i] + "/"}
    >
      {t(n)}

    </a>
  ));
}
function LanguageSwitcher({ toggle }: { toggle: () => void }) {
  return <button onClick={toggle}>{useT()("中文|EN")}</button>;
}
function ThemeToggle() {
  return (
    <button
      aria-label={useT()("Toggle theme|切换主题")}
      onClick={() =>
        (localStorage.theme = document.documentElement.dataset.theme =
          document.documentElement.dataset.theme === "dark" ? "light" : "dark")
      }
    >
      <span className="theme" />
    </button>
  );
}
function CommandPalette({
  open,
}: {
  open: React.RefObject<HTMLDialogElement | null>;
}) {
  const [q, Q] = useState(""),
    t = useT();
  return (
    <dialog ref={open} aria-label={t("Search|搜索")} onClose={() => Q("")}>
      <button onClick={() => open.current?.close()}>× {t("Close|关闭")}</button>
      <input
        value={q}
        autoFocus
        placeholder={t("Search|搜索")}
        onChange={(e) => Q(e.target.value)}
      />
      {[
        ...useLinks(),
        ...projects.map((p) => (
          <a key={p.i} href={"/work/" + p.slug + "/"}>
            {p.name}
          </a>
        )),
      ].filter((a) =>
        String(a.props.children).toLowerCase().includes(q.toLowerCase()),
      )}
      <p className="no-results" role="status">
        {t("No matches. Try another name.|没有匹配结果，请换个关键词。")}
      </p>
    </dialog>
  );
}
function Header({ toggle }: { toggle: () => void }) {
  const d = useRef<HTMLDialogElement>(null),
    l = useLinks();
  useScrollFeedback();
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (d.current?.open) d.current.close();
        else if (!document.querySelector("dialog[open]"))
          d.current?.showModal();
      }
    }

    addEventListener("keydown", key);
    return () => {
      removeEventListener("keydown", key);
    };
  }, []);
  return (
    <>
      <header>
        <div className="row wrap">
          <StudioLogo cn={useContext(Lang)}/>
          <nav>{l.slice(0, 4)}</nav>
          <div className="tools">
            {l[4]}
            <LanguageSwitcher toggle={toggle} />
            <ThemeToggle />
            <button
              className="menu"
              aria-label="Menu"
              onClick={() => d.current?.showModal()}
            >
              ☰
            </button>
          </div>
        </div>
      </header>
      <CommandPalette open={d} />
    </>
  );
}
function Invitation() {
  return useContext(Lang) ? <>聊聊<em>吧</em></> : <>Let’s <em>Talk</em></>;
}
function Footer() {
  const t = useT(),
    [time, T] = useState("");
  const cn = useContext(Lang);
  useEffect(() => {
    const f = () =>
      T(new Date().toLocaleTimeString("en-GB", { timeZone: P.zone }));
    f();
    let id = setInterval(f, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <footer>
      <div className="sign-off">
        <a className="big" href={"mailto:" + P.email}><Invitation /></a>
        <Fortune cn={cn}/>
      </div>
      <div className="row">
        <CopyEmail email={P.email} cn={cn} />
        {Object.entries(P.social).map(([s, u]) => (
          <a key={s} href={u}>
            {s}
          </a>
        ))}
        <span>
          {t(P.city)} {time}
        </span>
        <a href="#top">{t("Top|顶部")} ↑</a>
      </div>
      <div className="colophon">
        <small>
          {t(
            "Demo profile · Sample contact and platform links|示例身份 · 邮箱及平台链接待替换",
          )}
        </small>
        <Signature cn={cn} />
      </div>
    </footer>
  );
}
const curves = 184;
function Art({ instrument = false }: { instrument?: boolean }) {
  const readout = useRef<HTMLSpanElement>(null);
  const [v, V] = useState(0),
    t = useT();
  return (
    <>
      <button
        className="art"
        aria-label={t("Change sculpture|切换雕塑")}
        onClick={() => V((v + 1) % 3)}
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const el = e.currentTarget,
            rect = el.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width,
            y = (e.clientY - rect.top) / rect.height;
          el.style.setProperty("--turn", (x - 0.5) * 20 + "deg");
          el.style.setProperty("--cx", x * 100 + "%");
          el.style.setProperty("--cy", y * 100 + "%");
          const fmt = (n: number) => String(Math.round(n)).padStart(3, "0");
          if (readout.current)
            readout.current.textContent =
              "X " + fmt(x * 630) + "   Y " + fmt(y * 500);
        }}
      >
        {instrument && (
          <span className="field" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
            <span className="probe" />
          </span>
        )}
        <svg viewBox="-315 -250 630 500" aria-hidden="true">
          <g key={v}>
            {Array.from({ length: curves }, (_, i) => {
              let a = (i / curves) * Math.PI * 2,
                r = 154 + 36 * Math.sin(3 * a + v),
                x = r * Math.cos(a) * 1.18,
                y = r * Math.sin(a) * 0.78 - 23 * Math.cos(2 * a),
                b = (a * 180) / Math.PI;
              return (
                <ellipse
                  key={i}
                  cx={x}
                  cy={y}
                  rx={113 + 22 * Math.sin(a * 3)}
                  ry={38 + 28 * Math.cos(3 * a + v)}
                  transform={
                    "rotate(" +
                    (b + 42 * Math.cos(2 * a + v) + v * 30) +
                    " " +
                    x +
                    " " +
                    y +
                    ")"
                  }
                />
              );
            })}
          </g>
        </svg>
      </button>
      {instrument && (
        <small className="fig telemetry">
          <span>FIG. 0{v + 1}</span>
          <span className="steps" aria-hidden="true">
            {[0, 1, 2].map((n) => (
              <i key={n} className={v === n ? "lit" : ""} />
            ))}
          </span>
          <span className="curve-count">
            {curves} {t("curves|条曲线")}
          </span>
          <span aria-hidden="true" className="coords" ref={readout} />
        </small>
      )}
    </>
  );
}
const swatches = [
  [151, 295, "#FF4D00"],
  [172, 213, "#FFAC16"],
  [230, 147, "#D7E942"],
  [313, 111, "#31C995"],
  [401, 111, "#36B8F5"],
  [473, 154, "#535BFF"],
  [492, 233, "#BD73ED"],
] as const;
const contour =
  "M 119 367 C 55 273 150 111 290 65 C 423 20 550 87 552 205 C 553 271 514 309 451 304 C 380 297 366 328 345 372 C 310 449 174 449 119 367 Z";
const skillGroups = [
  [
    "User research|用户研究",
    "User interviews|用户访谈",
    "Field studies|实地观察",
    "Survey design|问卷设计",
    "Insight synthesis|洞察提炼",
  ],
  [
    "UX strategy|体验策略",
    "Journey mapping|用户旅程地图",
    "Service blueprints|服务蓝图",
    "Persona building|用户画像",
    "Opportunity maps|机会地图",
  ],
  [
    "Information architecture|信息架构",
    "Card sorting|卡片分类",
    "Navigation design|导航设计",
    "Content mapping|内容梳理",
    "Tree testing|树测试",
  ],
  [
    "Interaction design|交互设计",
    "Task flows|任务流程",
    "Wireframing|线框设计",
    "Rapid prototyping|快速原型",
    "Gesture design|手势交互",
  ],
  [
    "Interface design|界面设计",
    "Visual hierarchy|视觉层级",
    "Design tokens|设计变量",
    "Component design|组件设计",
    "Responsive UI|响应式界面",
  ],
  [
    "Motion design|动效设计",
    "Microinteractions|微交互",
    "Spring motion|弹簧动效",
    "Page transitions|页面转场",
    "Motion studies|动效原型",
  ],
  [
    "UX evaluation|体验评估",
    "Usability testing|可用性测试",
    "Accessibility|无障碍设计",
    "A/B testing|A/B 测试",
    "Heuristic review|启发式评估",
  ],
];
type SkillPop = { id: number; group: number; skill: string };
function useSkillPops() {
  const [items, setItems] = useState<SkillPop[]>([]);
  const counts = useRef(skillGroups.map(() => 0)),
    serial = useRef(0);
  const timers = useRef(new Map<number, number>());
  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
      timers.current.clear();
    },
    [],
  );
  function pop(group: number) {
    const id = ++serial.current,
      choices = skillGroups[group];
    const skill = choices[1 + (counts.current[group]++ % (choices.length - 1))];
    setItems((old) => [{ id, group, skill }, ...old.slice(0, 2)]);
    window.clearTimeout(timers.current.get(id - 3));
    timers.current.delete(id - 3);
    timers.current.set(
      id,
      window.setTimeout(() => {
        setItems((old) => old.filter((item) => item.id !== id));
        timers.current.delete(id);
      }, 2900),
    );
    return skill;
  }
  return { items, pop };
}

function DataTraces({ running }: { running: boolean }) {
  return (
    <g className="data-traces" data-running={running} aria-hidden="true">
      <g className="query-trace">
        <text x="34" y="24">
          SELECT token, hex
        </text>
        <text x="34" y="41">
          FROM design.palette
        </text>
        <text x="177" y="41" fill="var(--accent)">
          _
        </text>
      </g>
      <g className="plot-trace" transform="translate(488 21)">
        <path
          d="M0 0H112M0 18H112M0 36H112"
          strokeDasharray="2 4"
          opacity=".45"
        />
        <path
          d="M0 30L13 21 24 26 37 13 49 17 65 5 77 14 90 8 100 11 112 0"
          strokeWidth="1.6"
        />
        <circle cx="112" cy="0" r="3" fill="var(--accent)" stroke="none" />
        <text x="58" y="56">
          Δ / 07
        </text>
      </g>
      <g className="axis-trace" transform="translate(26 185)">
        {Array.from({ length: 21 }, (_, i) => (
          <path key={i} d={`M0 ${i * 8}h${i % 5 ? 5 : 13}`} />
        ))}
        <text x="20" y="4">
          00
        </text>
        <text x="20" y="84">
          50
        </text>
        <text x="20" y="164">
          100
        </text>
      </g>
      <g className="matrix-trace" transform="translate(32 418)">
        {Array.from({ length: 20 }, (_, i) => (
          <rect
            key={i}
            x={(i % 5) * 10}
            y={Math.floor(i / 5) * 10}
            width="6"
            height="6"
            stroke="none"
            fill="currentColor"
            opacity={0.2 + ((i * 7) % 11) / 14}
          />
        ))}
        <text x="0" y="55">
          [4 × 5]
        </text>
      </g>
      <g transform="translate(535 327)">
        <g
          className="float-pointer"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path
            d="M0 0L14 59 25 42 41 63 52 55 36 34 56 29Z"
            fill="var(--bg)"
            strokeWidth="2.6"
          />
          <path
            d="M10 14L15 34M10 14L28 23"
            stroke="var(--accent)"
            strokeWidth="2.6"
          />
          <path
            d="M-10 -9l-7 -7M-3 -13v-9M-14 -2h-9"
            stroke="var(--accent)"
            strokeWidth="1.8"
          />
        </g>
      </g>
    </g>
  );
}

function Palette() {
  const { items, pop } = useSkillPops();
  const [draft, setDraft] = useState(false);
  useEffect(() => {
    if (!draft) return;
    const timeout = setTimeout(() => setDraft(false), 6500);
    return () => clearTimeout(timeout);
  }, [draft]);
  const t = useT(),
    [selected, setSelected] = useState(0),
    [hover, setHover] = useState<number | null>(null);
  const board = useRef<HTMLElement>(null),
    next = useRef(0),
    holdUntil = useRef(0);
  const [paused, pause] = useState(false),
    [visible, show] = useState(false),
    [keyboard, focus] = useState(false);
  const [announcement, announce] = useState("");
  const fire = useRef(pop);
  useEffect(() => {
    fire.current = pop;
  }, [pop]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => pause(media.matches);
    preference();
    let inside = false;
    const sync = () => show(inside && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inside = entry.intersectionRatio >= 0.35;
        sync();
      },
      { threshold: [0, 0.35] },
    );
    observer.observe(board.current!);
    media.addEventListener("change", preference);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  useEffect(() => {
    if (draft || paused || !visible || keyboard || hover !== null) return;
    let timer: number;
    function beat() {
      const delay = holdUntil.current - performance.now();
      if (delay > 0) {
        timer = window.setTimeout(beat, delay);
        return;
      }
      const i = next.current;
      next.current = (i + 1) % swatches.length;
      setSelected(i);
      fire.current(i);
      timer = window.setTimeout(beat, 1100);
    }
    timer = window.setTimeout(beat, 750);
    return () => window.clearTimeout(timer);
  }, [draft, paused, visible, keyboard, hover]);
  const index = hover ?? selected;
  const [x, y, hex] = swatches[index];
  const rgb = hex
    .slice(1)
    .match(/../g)!
    .map((v) => parseInt(v, 16));
  return (
    <>
      <section
        ref={board}
        className="art palette"
        data-draft={draft}
        aria-label={t("Interactive color palette|交互调色盘")}
        style={{ "--paint": hex } as React.CSSProperties}
      >
        <span className="field" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <svg viewBox="0 0 630 500" aria-hidden="true">
          <defs>
            <path id="board" d={contour} />
            <pattern
              id="hatch"
              width="4"
              height="4"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(35)"
            >
              <path d="M0 0V4" strokeWidth="1.6" />
            </pattern>
          </defs>
          <DataTraces running={visible && !paused && !draft} />
          <g strokeWidth="1.3">
            <g className="wake" data-running={visible && !paused && !draft}>
              {Array.from({ length: 7 }, (_, i) => (
                <use
                  key={i}
                  href="#board"
                  style={
                    {
                      "--phase": -i * 660 + "ms",
                      "--depth": i + 1,
                    } as React.CSSProperties
                  }
                />
              ))}
            </g>
            <use href="#board" fill="var(--bg)" strokeWidth="2.4" />
            <use
              href="#board"
              transform="translate(9.75 7.2) scale(.97)"
              strokeDasharray="1 5"
              opacity=".65"
            />
            <ellipse
              cx="264"
              cy="351"
              rx="41"
              ry="28"
              transform="rotate(-24 264 351)"
              fill="url(#hatch)"
              strokeWidth="2"
            />
            <ellipse
              cx="267"
              cy="358"
              rx="35"
              ry="21"
              transform="rotate(-24 267 358)"
              fill="var(--bg)"
            />
          </g>
          <g
            className="code-mark"
            strokeWidth="8"
            strokeLinecap="square"
            strokeLinejoin="miter"
          >
            <path d="M295 217l-30 25 30 25 M365 217l30 25 -30 25" />
            <path d="M344 201l-28 82" stroke={hex} />
          </g>
          <g className="symbols">
            <text x="34" y="79">
              {"{ rgb }"}
            </text>
            <text x="385" y="395">
              {"palette[" + String(index + 1).padStart(2, "0") + "]"}
            </text>
            <text x="385" y="427" className="hex-code">
              {"=> " + hex}
            </text>
          </g>
          {rgb.map((v, i) => (
            <g key={i} strokeWidth="3">
              <path d={"M36 " + (95 + i * 8) + "h79"} opacity=".14" />
              <path
                d={"M36 " + (95 + i * 8) + "h" + (v * 79) / 255}
                stroke={["#ff502a", "#28b47c", "#527aff"][i]}
              />
            </g>
          ))}
          <g strokeWidth="1.5">
            <path d="M375 385h-13l-16 31h-29" strokeDasharray="3 4" />
            <path d="M312 416h-6" stroke={hex} strokeWidth="5" />
          </g>
          <g
            style={{ transform: "translate(" + x + "px," + y + "px)" }}
            className="selector"
          >
            <circle r="38" strokeDasharray="1 4" strokeWidth="3" />
            <path d="M-43 0h9M34 0h9M0 -43v9M0 34v9" strokeWidth="2" />
          </g>
        </svg>
        <button
          className="blueprint"
          aria-label={t("Reveal monogram construction|查看标志制图")}
          aria-pressed={draft}
          onClick={() => setDraft((v) => !v)}
        >
          {draft && (
            <svg viewBox="0 0 100 80" aria-hidden="true">
              <g strokeWidth=".35" opacity=".56" strokeDasharray="2 1">
                {[10, 25, 50, 75, 90].map((v) => (
                  <path key={v} d={`M${v} 0V80 M0 ${v * 0.8}H100`} />
                ))}
                <circle cx="46" cy="35" r="22" />
                <path d="M15 74 83 6" />
              </g>
              <g transform="translate(16 7) scale(1.4)">
                <path
                  className="draft-path"
                  fill="none"
                  pathLength="1"
                  strokeWidth="6"
                  stroke="var(--accent)"
                  d="M34 11A15 15 0 1 0 29 33M20 20H40V32Q40 44 27 44H22"
                />
              </g>
            </svg>
          )}
        </button>
        {swatches.map(([cx, cy, color], i) => (
          <button
            key={color}
            aria-label={
              t(skillGroups[i][0]) +
              " · " +
              color +
              t(" · Reveal skill| · 查看技能")
            }
            aria-pressed={selected === i}
            className="pigment"
            data-pulse={items[0]?.group === i ? "on" : undefined}
            onFocus={(e) => focus(e.currentTarget.matches(":focus-visible"))}
            style={{
              left: cx / 6.3 + "%",
              top: cy / 5 + "%",
              backgroundColor: color,
            }}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") setHover(i);
            }}
            onPointerLeave={() => setHover(null)}
            onBlur={() => {
              focus(false);
              setHover(null);
            }}
            onClick={() => {
              setDraft(false);
              next.current = (i + 1) % swatches.length;
              holdUntil.current = performance.now() + 2600;
              announce(pop(i));
              setSelected(i);
            }}
          />
        ))}
        <span className="skill-stage" aria-hidden="true">
          {items.map(({ id, group, skill }, rank) => {
            const [cx, cy, color] = swatches[group];
            return (
              <span
                key={id}
                className="skill-slot"
                style={
                  {
                    "--origin": (cx - 315) / 6.3 + "cqw",
                    "--height": cy / 6.3 + "cqw",
                    "--dot": color,
                    "--rank": rank,
                  } as React.CSSProperties
                }
              >
                <span className="skill-pop">
                  <i />
                  {t(skill)}
                </span>
              </span>
            );
          })}
        </span>
        <span className="sr-only" role="status" aria-atomic="true">
          {announcement ? t(announcement) : ""}
        </span>
      </section>
      <small className="fig telemetry">
        <button
          className="cycle-toggle"
          aria-label={t(
            paused ? "Play skills|播放技能" : "Pause skills|暂停技能",
          )}
          onClick={() => {
            setDraft(false);
            pause(!paused);
          }}
        >
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>{" "}
          {t(paused ? "Play|播放" : "Pause|暂停")}
        </button>
        <span className="paint-chip" style={{ background: hex }} />
        RGB ({rgb.join(", ")})
      </small>
    </>
  );
}

const exhibits=[
  {title:"玩偶-JIA",en:"Puppet",src:undefined},
  {title:"道士-JIA",en:"Oracle",src:"/models/v21.glb"},
  {title:"画家-JIA",en:"Painter",src:"/models/painter.glb"}
]
function Hero() {
 const t=useT()
 const [index,select]=useState(0),[pending,request]=useState<number|null>(null)
 const [loaded,mark]=useState<number[]>([]),[direction,orient]=useState(1)
 const [previous,leave]=useState<number|null>(null)
 const busy=pending!==null||previous!==null
 function change(step:number){
   if(busy)return
   orient(step)
   request((index+step+exhibits.length)%exhibits.length)
 }
 useEffect(()=>{
   if(pending===null||!loaded.includes(pending))return
   leave(index);select(pending);request(null)
 },[pending,loaded,index])
 useEffect(()=>{
   if(previous===null)return
   const id=setTimeout(()=>leave(null),matchMedia("(prefers-reduced-motion: reduce)").matches?1:1300)
   return ()=>clearTimeout(id)
 },[previous])
 return <section className="hero immersive dream formed" data-direction={direction} data-puppet={!exhibits[index].src} onPointerMove={e=>{
   if(!exhibits[index].src)return
   const box=e.currentTarget.querySelector("h1")!.getBoundingClientRect()
   const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height
   e.currentTarget.classList.toggle("watching",x>0&&x<1&&y>.04&&y<.96)
   e.currentTarget.style.setProperty("--look",Math.max(-1,Math.min(1,(x-.28)*3))*20+"%")
 }} onPointerLeave={e=>e.currentTarget.classList.remove("watching")}>
    <aside aria-hidden="true" className="printSheet"><i/><b/><em/></aside>
    <SignalTitle puppet={!exhibits[index].src}/>
    <aside className="edition"><i>NO. 0{index+1}</i>　{exhibits[index].title}</aside>
    {exhibits.map((model,i)=>i===index||i===pending||loaded.includes(i)?(
      <figure key={model.title} className="jiaStage" data-oracle={!!model.src} aria-hidden={index!==i}
       data-phase={i===index?(previous===null?"still":"enter"):previous===i?"leave":"hidden"} aria-label={model.title}>
       <ToyViewer src={model.src} dao={!!model.src} size={i===2?.997:model.src?1.21:1}
        paused={i!==index&&i!==pending&&i!==previous}
        onReady={()=>mark(old=>old.includes(i)?old:[...old,i])}
        onFailure={()=>{request(null);mark(old=>old.filter(k=>k!==i))}}/>
      </figure>):null)}
    <div><div className="micro"><i/>{t(P.status)}</div>
    <div className="intro">{t("B2B Product Designer|企业级产品设计师")}<br/><em>{t("based in |现居")+t(P.city)}</em></div></div>
    <nav className="folioTurn" aria-label={t("Characters|人物")}>
      <button disabled={busy} onClick={()=>change(-1)} aria-label={t("Previous character|上一个角色")}>←</button>
      <span aria-live="polite">{pending!==null?t("Loading…|加载中…"):exhibits[index].en}</span>
      <button className="switchDream" disabled={busy} onClick={()=>change(1)} aria-label={t("Next character|下一个角色")}>→</button>
    </nav>
    <a className="micro down" href="#selected">{t("Selected work|精选作品")} ↓</a>
 </section>
}
type Project = (typeof projects)[number];
function ImageReveal({ p }: { p: Project }) {
  const cn = useContext(Lang);
  return (
    <motion.div
      className="cover"
      layout="preserve-aspect"
      style={{ viewTransitionName: "img" + p.i } as React.CSSProperties}
      initial={{ clipPath: p.i % 2 ? "inset(0 9% 0 0)" : "inset(0 0 10% 0)" }}
      whileInView={{ clipPath: "inset(0 0 0% 0)" }}
      viewport={{ once: true }}
      transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1], layout: settle }}
    >
      <Asset src={"/" + p.i + ".webp"} alt={p.name} lazy cn={cn} />
      {p.i < 2 && (
        <video
          onPlaying={(e) => {
            const v = e.currentTarget;
            if (!v.closest(".card:hover") || document.hidden) v.pause();
            else v.classList.add("playing");
          }}
          onWaiting={(e) => e.currentTarget.classList.remove("playing")}
          onError={(e) => e.currentTarget.classList.remove("playing")}
          onPause={(e) => e.currentTarget.classList.remove("playing")}
          loop
          muted
          playsInline
          preload="none"
          src={"/" + p.i + ".mp4"}
        />
      )}
    </motion.div>
  );
}
function ProjectCard({ p }: { p: Project }) {
  const anchor = useRef<HTMLAnchorElement>(null),
    delay = useRef(0);
  function stop() {
    clearTimeout(delay.current);
    const video = anchor.current?.querySelector("video");
    video?.pause();
    video?.classList.remove("playing");
  }
  useEffect(() => {
    document.addEventListener("visibilitychange", stop);
    window.addEventListener("pagehide", stop);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", stop);
      window.removeEventListener("pagehide", stop);
    };
  }, []);

  const t = useT();
  return (
    <motion.a
      ref={anchor}
      layout
      transition={{ layout: settle }}
      className="card"
      href={"/work/" + p.slug + "/"}
      onClick={() => {
        sessionStorage.backPage = location.href;
        sessionStorage.y = scrollY;
      }}
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          !matchMedia(
            "(hover:hover) and (prefers-reduced-motion:no-preference)",
          ).matches
        )
          return;
        const c = e.currentTarget;
        if (!c.closest(".mode1")) {
          const box = c.querySelector(".cover")!.getBoundingClientRect();
          const offset = (v: number) =>
            Math.max(-1, Math.min(1, 1 - 2 * v)) * 1.6 + "%";
          c.style.setProperty(
            "--pan-x",
            offset((e.clientX - box.left) / box.width),
          );
          c.style.setProperty(
            "--pan-y",
            offset((e.clientY - box.top) / box.height),
          );
        }
        c.style.setProperty("--x", e.clientX + "px");
        c.style.setProperty("--y", e.clientY + "px");
      }}
      onMouseEnter={(e) => {
        const card = e.currentTarget,
          video = card.querySelector("video");
        if (
          !video ||
          !matchMedia(
            "(hover:hover) and (prefers-reduced-motion:no-preference)",
          ).matches
        )
          return;
        clearTimeout(delay.current);
        delay.current = window.setTimeout(() => {
          if (card.matches(":hover") && !document.hidden)
            video.play().catch(() => video.classList.remove("playing"));
        }, 145);
      }}
      onMouseLeave={stop}
    >
      <ImageReveal p={p} />
      <h3>
        <span className="project-name">{p.name}</span>{" "} <NumberMark i={p.i}/>
      </h3>
      <small>
        {p.type} · {t(p.role)} · {p.year} · Demo
      </small>
      <p>{t(p.desc)}</p>
    </motion.a>
  );
}
function ProjectFilter({
  q,
  set,
}: {
  q: URLSearchParams;
  set: (k: string, v: string) => void;
}) {
  const t = useT();
  return (
    <div className="row filters">
      {["Grid|网格", "List|列表", "Gallery|画廊"].map((s, i) => (
        <button
          key={s}
          aria-pressed={Number(q.get("view")) === i}
          onClick={() => set("view", String(i))}
        >
          {t(s)}
        </button>
      ))}
      {(["type", "year"] as const).map((k) => (
        <select
          key={k}
          aria-label={t(k === "type" ? "Category|类别" : "Year|年份")}
          value={q.get(k) || ""}
          onChange={(e) => set(k, e.target.value)}
        >
          <option value="">
            {t(k === "type" ? "Category|类别" : "Year|年份")}
          </option>
          {Array.from(new Set(projects.map((p) => p[k]))).map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
      ))}
      <button onClick={() => set("", "")}>{t("Reset|重置")}</button>
    </div>
  );
}
function ProjectGallery({ home = false }) {
  const t = useT(),
    [query, Q] = useState(""),
    q = new URLSearchParams(query);
  useEffect(() => {
    function sync() {
      if (!home) Q(location.search);
    }
    if (!home) sync();
    addEventListener("popstate", sync);
    let frame = 0;
    if (
      location.href === sessionStorage.backPage &&
      scrollY === 0 &&
      !location.hash
    ) {
      const y = Number(sessionStorage.y) || 0;
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (scrollY === 0) scrollTo({ top: y, behavior: "instant" });
        });
      });
    }
    function cancel() {
      cancelAnimationFrame(frame);
    }
    const events = ["wheel", "touchstart", "pointerdown", "keydown"];
    events.forEach((k) =>
      window.addEventListener(k, cancel, { once: true, passive: true }),
    );
    return () => {
      cancel();
      events.forEach((k) => window.removeEventListener(k, cancel));
      removeEventListener("popstate", sync);
    };
  }, []);
  const Title = home ? "h2" : "h1";
  const list = home
    ? projects.slice(0, 4)
    : projects.filter(
        (p) =>
          (!q.get("type") || p.type === q.get("type")) &&
          (!q.get("year") || p.year === q.get("year")),
      );
  return (
    <section id="selected">
      <div className="row title">
        <Title>
          <span>{home ? <>{t("Selected |精选")}<em>{t("Work|作品")}</em></> : t("Work|作品")}</span>
          <sup className="index-count">
            ({String(list.length).padStart(2, "0")})
          </sup>
        </Title>
        {home ? (
          <a href="/work/">{t("All work|全部作品")}</a>
        ) : (
          <ProjectFilter
            q={q}
            set={(k, v) => {
              if (k) v ? q.set(k, v) : q.delete(k);
              const nextSearch = k && q.toString() ? "?" + q : "";
              if (location.search === nextSearch) return;
              history.pushState(history.state, "", "/work/" + nextSearch);
              Q(location.search);
            }}
          />
        )}
      </div>
      <div className={"gallery mode" + (q.get("view") || 0)}>
        {list.map((p) => (
          <ProjectCard key={p.i} p={p} />
        ))}
        {!list.length && (
          <p className="empty">
            {t("No matches. Try resetting filters.|没有匹配项目，请重置筛选。")}
          </p>
        )}
      </div>
    </section>
  );
}
function Studio() {
  const t = useT(),
    [detail, choose] = useState(0);
  const modes = [
    "Full painting|完整画作",
    "Helmet detail|头盔细节",
    "Watch detail|腕表细节",
  ];
  return (
    <section className="studio" id="studio" aria-labelledby="studio-title">
      <div className="studio-intro">
        <small>
          {t("Painting|绘画")}
        </small>
        <h2 id="studio-title">
          {t("Personal|个人")}
          <em>{t("Artworks|创作")}</em>
        </h2>
        <p>
          {t(
            "A mechanical mask, a crooked tie and a small smile on the wrist.|机械面具、歪斜的领带，还有藏在手腕上的笑脸。",
          )}
        </p>
      </div>
      <div className="art-views">
        <div role="group" aria-label={t("Painting views|画作视图")}>
          {modes.map((m, i) => (
            <button
              key={m}
              aria-label={t(m)}
              aria-pressed={detail === i}
              onClick={() => choose(i)}
            >
              <span />
            </button>
          ))}
        </div>
        <small aria-live="polite">{t(modes[detail])}</small>
      </div>
      <figure data-crop={detail}>
        <ImageLightbox
          p={{
            name: t("Painting with a mechanical mask|机械面具绘画"),
            i: "gj-painting",
          }}
        />
        <figcaption>
          <span>GOOD-JIA</span>
          <a href="/gj-painting.webp" target="_blank" rel="noopener">
            {t("View original|查看原画")}
          </a>
        </figcaption>
      </figure>
    </section>
  );
}
function ImageLightbox({ p }: { p: { name: string; i: number | string } }) {
  const d = useRef<HTMLDialogElement>(null),
    [z, Z] = useState(false),
    t = useT();
  return (
    <>
      <button
        className="zoom"
        aria-label={t("Enlarge |放大 ") + p.name}
        onClick={() => {
          d.current?.showModal();
          d.current?.scrollTo(0, 0);
        }}
      >
        <Asset
          lazy={typeof p.i === "string"}
          src={"/" + p.i + ".webp"}
          alt={p.name}
          cn={t("en|zh") === "zh"}
        />
      </button>
      <dialog
        className="light"
        aria-label={p.name}
        ref={d}
        onClose={() => Z(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) d.current?.close();
        }}
      >
        <button onClick={() => d.current?.close()}>{t("Close|关闭")} ×</button>
        <button
          aria-label={t(z ? "Zoom out|缩小" : "Zoom in|放大")}
          onClick={() => Z(!z)}
        >
          {z ? "−" : "+"}
        </button>
        <div className="light-image" style={{ width: z ? "160%" : "100%" }}>
          <Asset
            lazy={typeof p.i === "string"}
            src={"/" + p.i + ".webp"}
            alt={p.name}
            cn={t("en|zh") === "zh"}
          />
        </div>
      </dialog>
    </>
  );
}
function Screen({
  p,
  old = false,
  active = false,
}: {
  p: Project;
  old?: boolean;
  active?: boolean;
}) {
  const t = useT();
  return (
    <div
      className={"screen " + (old ? "old" : "")}
      style={{ background: old ? "#eee" : p.color }}
    >
      <small>
        {p.name} / {t(p.label)}
      </small>
      <strong key={String(active)}>{active ? p.b : p.a}</strong>
      <div>{old ? "01　02　03　04　05　06" : "01 ━━━━━ 02"}</div>
    </div>
  );
}
function BeforeAfterSlider({ p }: { p: Project }) {
  const [n, N] = useState(43);
  return (
    <div
      className="compare"
      style={{ "--split": n + "%" } as React.CSSProperties}
    >
      <Screen p={p} />
      <div style={{ clipPath: "inset(0 " + (100 - n) + "% 0 0)" }}>
        <Screen p={p} old />
      </div>
      <input
        aria-label="Before / After"
        type="range"
        value={n}
        onChange={(e) => N(+e.target.value)}
      />
    </div>
  );
}
function ProjectDetailSection({ j, p }: { j: number; p: Project }) {
  const [error, setError] = useState(false);
  const [on, O] = useState(false),
    t = useT();
  const copy = [
    p.desc,
    "Self-initiated concept for " + p.name + ".|自主概念项目 " + p.name + "。",
    p.role,
    p.problem,
    "Hypothesis to test: can people identify the key field in two seconds?|待验证假设：用户能在两秒内找到关键字段吗？",
    p.idea,
    "Test two levels of density using the comparison below.|通过下方对比体验两种信息密度。",
    "Geist · 8px · " + p.color,
    "",
    "",
    "",
    "Concept, visual direction and a two-state prototype. No live metrics.|概念、视觉方向和双状态原型。尚无上线数据。",
    "Next test: check whether color still supports recognition in bright light.|下一步测试强光下的色彩识别。",
  ];
  return (
    <section id={"s" + j}>
      <h2>
        <small>{String(j + 1).padStart(2, "0")}</small>
        {t(sections[j])}
      </h2>
      {copy[j] && <p>{t(copy[j])}</p>}
      {j === 8 && (
        <>
          <ImageLightbox p={p} />
          {p.i < 2 && (
            <video
              onError={() => setError(true)}
              onCanPlay={() => setError(false)}
              controls
              playsInline
              muted
              preload="none"
              poster={"/" + p.i + ".webp"}
              src={"/" + p.i + ".mp4"}
            />
          )}
        </>
      )}
      {j === 8 && error && (
        <p role="status">
          {t(
            "Video unavailable. Open the still image above.|视频暂时无法播放，可查看上方静态图。",
          )}
        </p>
      )}
      {j === 9 && (
        <button aria-pressed={on} className="w-full" onClick={() => O(!on)}>
          <Screen p={p} active={on} />
          {t("Switch state|切换状态")} ↔
        </button>
      )}
      {j === 10 && <BeforeAfterSlider p={p} />}
    </section>
  );
}
function Detail({ p }: { p: Project }) {
  const t = useT(),
    [short, S] = useState(false),
    list = p.sections.filter((j) => !short || [0, 3, 5, 8, 11].includes(j)),
    next = projects[(p.i + 1) % projects.length];
  const [back, B] = useState("/work/");
  useEffect(() => {
    if (
      sessionStorage.backPage &&
      new URL(sessionStorage.backPage).origin === location.origin &&
      document.referrer === sessionStorage.backPage
    )
      B(sessionStorage.backPage);
  }, []);
  return (
    <>
      <progress max={1} aria-label={t("Reading progress|阅读进度")} />
      <div className="row">
        <a href={back}>{t("Back|返回")}</a>
        <small>
          <Edition i={p.i} cn={t("en|zh")==="zh"}/> DEMO / {p.year}
        </small>
      </div>
      <div className="case-lead" style={{"--project":p.color} as React.CSSProperties}>
        <div className="case-heading">
          <h1>{p.name}</h1>
          <div>
            <small>{p.type} / {t(p.role)}</small>
            <p>{t(p.desc)}</p>
          </div>
          {(p.type === "Brand" || p.slug === "wave") && (
            <div className="challenge">
              <small>{t("Design challenge|设计挑战")}</small>
              <p>{t(p.problem)}</p>
            </div>
          )}
        </div>
        <div style={{ viewTransitionName: "img" + p.i }} className="banner">
          <ImageLightbox p={p} />
        </div>
      </div>
      <div className="case">
        <aside>
          <button onClick={() => S(!short)}>
            {t(short ? "Full read|完整阅读" : "Quick read|快速阅读")} ↔
          </button>
          {list.map((j) => (
            <a key={j} href={"#s" + j}>
              {t(sections[j])}
            </a>
          ))}
        </aside>
        <article>
          {list.map((j) => (
            <ProjectDetailSection key={j} p={p} j={j} />
          ))}
          <a className="next-case" href={"/work/" + next.slug + "/"}>
            <small>{t("Next project|下一项目")}</small>
            {next.name}
          </a>
        </article>
      </div>
    </>
  );
}
function MagneticButton() {
  const [n, N] = useState(0),
    t = useT();
  return (
    <button
      className="mag"
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.transform =
          "translate(" +
          (e.clientX - r.left - r.width / 2) * 0.38 +
          "px," +
          (e.clientY - r.top - r.height / 2) * 0.38 +
          "px)";
      }}
      onPointerCancel={(e) => (e.currentTarget.style.transform = "")}
      onPointerLeave={(e) => (e.currentTarget.style.transform = "")}
      onClick={() => N((old) => old + 1)}
    >
      <span key={n}>{n || t("Press|点击")}</span>
    </button>
  );
}
function Lab({ i }: { i: number }) {
  const box = useRef<HTMLDivElement>(null),
    [n, N] = useState(18),
    t = useT();
  return (
    <div className={"lab experiment-" + i} ref={box}>
      {i === 0 ? (
        <MagneticButton />
      ) : i === 1 ? (
        <>
          <strong
            style={{
              fontWeight: n * 8 + 100,
              letterSpacing: n / 40 - 1 + "px",
            }}
          >
            Form
          </strong>
          <input
            aria-label="Weight"
            type="range"
            value={n}
            onChange={(e) => N(+e.target.value)}
          />
        </>
      ) : i === 2 ? (
        <button
          className="colors"
          aria-label={t("Generate|生成")}
          onClick={() => N(Math.floor(Math.random() * 360))}
        >
          {[0, 1, 2, 3, 4].map((k) => (
            <span
              key={k}
              style={{
                background:
                  "hsl(" + (n + k * 32) + " 74% " + (45 + k * 10) + "%)",
              }}
            >
              {k === 2 ? "↻" : ""}
            </span>
          ))}
        </button>
      ) : (
        ["●", "✳", "▲"].map((s, k) => (
          <motion.button
            key={s}
            drag
            dragConstraints={box}
            dragElastic={0.3}
            dragTransition={{ bounceStiffness: 300, bounceDamping: 14 }}
            whileTap={{ scale: 0.85 }}
            onClick={() => N((old) => old + 1)}
            animate={{ rotate: n * 36 + k * 15 }}
          >
            {s}
          </motion.button>
        ))
      )}
    </div>
  );
}
function Play({ id, home = false }: { id?: string; home?: boolean }) {
  const t = useT();
  return (
    <section className="play">
      {home ? (
        <h2>
          <a href="/playground/">{t("Playground|实验室")}</a>
        </h2>
      ) : id ? (
        <>
          <a href="/playground/">{t("Playground|实验室")}</a>
          <h1>{t(labs[Number(id)])}</h1>
        </>
      ) : (
        <h1>{t("Playground|实验室")}</h1>
      )}
      <div className={id ? "solo" : "labs"}>
        {labs.map((s, i) =>
          id && Number(id) !== i ? null : (
            <div key={s}>
              <Lab i={i} />
              {!id && (
                <h3>
                  <a href={"/playground/" + i + "/"}>

                    {t(s)}
                  </a>
                </h3>
              )}
              {id && (
                <p>
                  {t(
                    [
                      "Move toward the circle or press it to count. CSS transforms + Pointer Events.|靠近圆形或点击计数。使用指针事件和 CSS 变换。",
                      "Slide to vary weight and tracking. Geist variable font.|滑动改变字重与间距。使用 Geist 可变字体。",
                      "Tap to generate five related hues using HSL offsets.|点击生成五种相邻色。使用 HSL 色相偏移。",
                      "Throw the shapes against the edge. Motion inertia and springs.|拖动物体撞向边缘。使用 Motion 惯性与弹簧。",
                    ][i],
                  )}
                </p>
              )}
            </div>
          ),
        )}
      </div>
    </section>
  );
}
function About({ full = false }) {
  const t = useT(),
    box = useRef<HTMLDivElement>(null),
    [top, T] = useState(6);
  return (
    <section className="about">
      <div ref={box} className="photos">
        {[8, 7, 6].map((i) => (
          <motion.img
            key={i}
            style={{ zIndex: i === top ? 4 : 1, left: 10 + (i - 6) * 10 + "%" }}
            drag
            dragConstraints={box}
            onPointerDown={() => T(i)}
            initial={{ rotate: (i - 7) * 5 }}
            whileTap={{ scale: 1.04 }}
            src={
              ["/gj-portrait.webp", "/gj-street.webp", "/gj-painting.webp"][
                i - 6
              ]
            }
            width={i === 8 ? 900 : 1254}
            height={i === 8 ? 1350 : 1254}
            className={i === 8 ? "painting" : undefined}
            loading={full ? "eager" : "lazy"}
            alt={
              [
                t("GOOD-JIA · Halftone portrait|GOOD-JIA · 网点肖像"),
                t("GOOD-JIA · City walk|GOOD-JIA · 街头背影"),
                t("GOOD-JIA · Painting|GOOD-JIA · 绘画作品"),
              ][i - 6]
            }
          />
        ))}
        <em>{t("Drag me!|拖一下！")}</em>
      </div>
      <article>
        {full ? (
          <h1>{t("About |关于")}<em>{t("me|我")}</em></h1>
        ) : (
          <h2>
            <a href="/about/">{t("About |关于")}<em>{t("me|我")}</em></a>
          </h2>
        )}
        <p>{t(P.bio)}</p>
        <p>
          {t(
            "My design principle is simple. Make the next action obvious.|我的设计原则很简单，让下一步操作一目了然。",
          )}
        </p>
        {full && (
          <>
            <h3>{t("Experience|经历")}</h3>
            {P.history.map(([y, s]) => (
              <p key={y}>
                {y !== "—" && y + " "}{t(s)}
              </p>
            ))}
            <h3>{t("Practice|实践")}</h3>UI/UX · Motion · Prototyping
            <p>{P.tools}</p>
            {t("Observe → Sketch → Build → Test|观察 → 草图 → 构建 → 测试")}
            <h3>{t("Currently|最近")}</h3>
            <p>{t(P.now)}</p>
            <a className="resume" href="/resume.pdf" download>
              {t("Demo résumé|示例简历")} ↓
            </a>
          </>
        )}
      </article>
    </section>
  );
}
function CustomCursor() {
  return <Pointer label={useT()("View|查看")} />;
}
function PageTransition({ page, cn }: { page: string; cn: boolean }) {
  const [key, id] = page.split("/"),
    t = useT();
  return (
    <main data-page={key || "home"} data-detail={id}>
      {!key ? (
        <>
          <Hero />
          <ProjectGallery home />
          <Studio />
          <About />
          <Play home />
        </>
      ) : key === "work" ? (
        id ? (
          <Detail p={projects.find((p) => p.slug === id)!} />
        ) : (
          <ProjectGallery />
        )
      ) : key === "about" ? (
        <About full />
      ) : key === "playground" ? (
        <Play id={id} />
      ) : key === "notes" ? (
        <>
          <h1>{t("Notes|笔记")}</h1>
          <div className="essay">
            <article>
              <small>{t("Interaction design|交互设计")}</small>
              {cn ? <Zh /> : <Note />}
            </article>
            <Lab i={0} />
          </div>
        </>
      ) : key === "contact" ? (
        <section className="contact">
          <div className="micro">
            <i />
            {t(P.status)}
          </div>
          <h1>
            <Invitation />
            <b>.</b>
          </h1>
          <div className="row">
            <a href={"mailto:" + P.email}>{P.email}</a>
            <p>
              {t("For project enquiries & opportunities|项目合作与工作机会")}
            </p>
          </div>
        </section>
      ) : (
        <section className="missing">
          <div>
            <h1>
              404<b>.</b>
            </h1>
            <p>{t("This page is missing.|找不到这个页面。")}</p>
            <a href="/">{t("Back home|返回首页")}</a>
          </div>
          <Art />
        </section>
      )}
    </main>
  );
}
export default function Site({ page }: { page: string }) {
  const [cn, C] = useState(false);
  useEffect(() => {
    function restore() {
      document.documentElement.dataset.theme = localStorage.theme || "dark";
      C(localStorage.lang === "zh");
    }
    addEventListener("pageshow", restore);
    restore();
    return () => removeEventListener("pageshow", restore);
  }, []);
  useEffect(() => {
    document.documentElement.lang = cn ? "zh" : "en";
  }, [cn]);
  return (
    <MotionConfig reducedMotion="user" transition={settle}>
      <Route.Provider value={page}>
        <Lang.Provider value={cn}>
          <div id="top" className={"wrap " + (page ? "inner" : "home")}>
            <Header
              toggle={() => {
                C((old) => {
                  localStorage.lang = old ? "en" : "zh";
                  return !old;
                });
              }}
            />
            <PageTransition page={page} cn={cn} />
            <Footer />
            <CustomCursor />
          </div>
        </Lang.Provider>
      </Route.Provider>
    </MotionConfig>
  );
}


