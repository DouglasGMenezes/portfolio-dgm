import heroImg from './assets/foto.png'
import { useState, useEffect, useRef, useCallback } from "react";

/* ═══ DESIGN TOKENS ═══ */
const C = {
  void: "#04080F", surface: "#0A1018", surfaceHover: "#0F1520",
  border: "#182030", borderLight: "#1a2438",
  text: "#C9CDD4", muted: "#5C6370", dim: "#3A414D",
  heading: "#E8ECF2", accent: "#94A3B8",
  white: "#F1F3F7",
  bright: "#FFFFFF",
  sky: "#00D4FF", skyDim: "#09c6ff", skyGlow: "rgba(0,212,255,0.2)",
  orange: "#FF8C42",
};
const FONT = { display: "'Space Grotesk',sans-serif", body: "'Inter',sans-serif", mono: "'JetBrains Mono',monospace" };

/* ═══ HOOKS ═══ */
function useWidth() {
  const [w, setW] = useState(typeof window !== "undefined" ? window.innerWidth : 1024);
  useEffect(() => { const h = () => setW(window.innerWidth); window.addEventListener("resize", h); return () => window.removeEventListener("resize", h); }, []);
  return w;
}

function useTyping(texts, speed = 55, pause = 2400) {
  const [display, setDisplay] = useState("");
  const [idx, setIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [del, setDel] = useState(false);
  useEffect(() => {
    const cur = texts[idx]; let t;
    if (!del && charIdx < cur.length) t = setTimeout(() => setCharIdx(c => c + 1), speed);
    else if (!del && charIdx === cur.length) t = setTimeout(() => setDel(true), pause);
    else if (del && charIdx > 0) t = setTimeout(() => setCharIdx(c => c - 1), speed / 2);
    else { setDel(false); setIdx(i => (i + 1) % texts.length); }
    setDisplay(cur.slice(0, charIdx));
    return () => clearTimeout(t);
  }, [charIdx, del, idx, texts, speed, pause]);
  return display;
}

/* ═══ MILKY WAY CANVAS ═══ */
function MilkyWay() {
  const canvasRef = useRef(null);
  const nebulaRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    let raf, vw = 0, vh = 0;

    /* nebula painted once on offscreen canvas */
    const buildNebula = (w, h) => {
      const off = document.createElement("canvas");
      off.width = w * dpr; off.height = h * dpr;
      const o = off.getContext("2d");
      o.setTransform(dpr, 0, 0, dpr, 0, 0);
      const clouds = [
        { x: 0.0, y: 0.9, rx: 0.35, ry: 0.12, c: [80,110,170], a: 0.05 },
        { x: 0.3, y: 0.6, rx: 0.32, ry: 0.10, c: [100,90,155], a: 0.04 },
        { x: 0.55, y: 0.4, rx: 0.30, ry: 0.09, c: [90,115,175], a: 0.05 },
        { x: 0.8, y: 0.2, rx: 0.34, ry: 0.11, c: [75,100,160], a: 0.045 },
        { x: 1.0, y: 0.05, rx: 0.28, ry: 0.08, c: [85,95,150], a: 0.04 },
        { x: 0.4, y: 0.55, rx: 0.18, ry: 0.04, c: [170,145,120], a: 0.025 },
        { x: 0.15, y: 0.75, rx: 0.15, ry: 0.035, c: [160,135,115], a: 0.02 },
      ];
      clouds.forEach(cl => {
        const px = cl.x * w, py = cl.y * h;
        const maxR = Math.max(cl.rx * w, cl.ry * h);
        const g = o.createRadialGradient(px, py, 0, px, py, maxR);
        const [r, gb, b] = cl.c;
        g.addColorStop(0, `rgba(${r},${gb},${b},${cl.a})`);
        g.addColorStop(0.5, `rgba(${r},${gb},${b},${cl.a * 0.5})`);
        g.addColorStop(1, "transparent");
        o.save();
        o.translate(px, py);
        o.scale(1, (cl.ry * h) / (cl.rx * w));
        o.translate(-px, -py);
        o.fillStyle = g;
        o.fillRect(0, 0, w, h);
        o.restore();
      });
      nebulaRef.current = off;
    };

    /* stars with individual twinkle */
    const stars = [];
    const NUM = 2000;
    for (let i = 0; i < NUM; i++) {
      const onBand = Math.random() < 0.5;
      let x, y;
      if (onBand) {
        const t = Math.random();
        x = t * 1.4 - 0.2 + (Math.random() - 0.5) * 0.18;
        y = (1 - t * 1.4 + 0.2) + (Math.random() - 0.5) * 0.18;
      } else {
        x = Math.random(); y = Math.random();
      }
      stars.push({
        x, y,
        r: onBand ? Math.random() * 1.2 + 0.3 : Math.random() * 0.8 + 0.2,
        baseA: onBand ? Math.random() * 0.55 + 0.2 : Math.random() * 0.3 + 0.05,
        twinkleSpeed: Math.random() * 3 + 0.5,
        twinkleAmp: Math.random() * 0.6 + 0.2,
        twinklePhase: Math.random() * Math.PI * 2,
        blinker: Math.random() < 0.12,
        blinkInterval: Math.random() * 6000 + 3000,
        blinkPhase: Math.random() * 10000,
      });
    }

    const resize = () => {
      vw = window.innerWidth; vh = window.innerHeight;
      canvas.width = vw * dpr; canvas.height = vh * dpr;
      canvas.style.width = vw + "px"; canvas.style.height = vh + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNebula(vw, vh);
    };
    resize(); window.addEventListener("resize", resize);

    const draw = (t) => {
      ctx.clearRect(0, 0, vw, vh);

      /* static nebula */
      const neb = nebulaRef.current;
      if (neb) ctx.drawImage(neb, 0, 0, vw, vh);

      /* twinkling stars */
      stars.forEach(s => {
        let twinkle;
        if (s.blinker) {
          const cycle = ((t + s.blinkPhase) % s.blinkInterval) / s.blinkInterval;
          twinkle = cycle < 0.08 ? 1.0 : 0.35 + Math.sin(t * 0.001 + s.twinklePhase) * 0.15;
        } else {
          twinkle = 1 - s.twinkleAmp * 0.5 + s.twinkleAmp * 0.5 * Math.sin(t * 0.001 * s.twinkleSpeed + s.twinklePhase);
        }
        const opacity = s.baseA * Math.max(0.08, Math.min(1, twinkle));
        const sx = s.x * vw, sy = s.y * vh;

        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(210,220,240,${opacity.toFixed(3)})`;
        ctx.fill();

        if (s.r > 1.0 && opacity > 0.5) {
          ctx.strokeStyle = `rgba(220,230,255,${(opacity * 0.25).toFixed(3)})`;
          ctx.lineWidth = 0.3;
          ctx.beginPath(); ctx.moveTo(sx - s.r * 2.5, sy); ctx.lineTo(sx + s.r * 2.5, sy); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(sx, sy - s.r * 2.5); ctx.lineTo(sx, sy + s.r * 2.5); ctx.stroke();
        }
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvasRef} style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none" }} />;
}

/* ═══ WIREFRAME GLOBE ═══ */
function Globe({ size = 160 }) {
  const [rot, setRot] = useState(0);
  useEffect(() => {
    let raf;
    const tick = () => { setRot(r => r + 0.25); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const r = size / 2 - 6;
  const cx = size / 2, cy = size / 2;
  const lats = [-60, -30, 0, 30, 60];
  const lons = 10;
  const brazilLat = -15, brazilLon = -47;
  const toRad = d => d * Math.PI / 180;
  const lonOffset = rot % 360;

  const lonPaths = [];
  for (let i = 0; i < lons; i++) {
    const angle = (i * (360 / lons) + lonOffset) % 360;
    const rad = toRad(angle);
    const rx = Math.abs(Math.cos(rad)) * r;
    if (rx > 2) {
      const front = angle > 90 && angle < 270;
      lonPaths.push(
        <ellipse key={`lon${i}`} cx={cx} cy={cy} rx={rx} ry={r}
          fill="none" stroke={C.sky} strokeWidth="0.35"
          opacity={front ? 0.12 : 0.3} />
      );
    }
  }

  const bRad = toRad(brazilLon + lonOffset);
  const bx = cx + r * Math.cos(toRad(brazilLat)) * Math.sin(bRad);
  const by = cy - r * Math.sin(toRad(brazilLat));
  const bVis = Math.cos(bRad) > -0.1;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id="glow-sm"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <filter id="glow-lg"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      {/* outer atmosphere glow */}
      <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke={C.sky} strokeWidth="0.5" opacity="0.15" filter="url(#glow-lg)" />
      <circle cx={cx} cy={cy} r={r + 8} fill="none" stroke={C.sky} strokeWidth="0.3" opacity="0.06" filter="url(#glow-lg)" />
      <g transform={`rotate(-20.5 ${cx} ${cy})`}>
        {/* main sphere outline */}
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.sky} strokeWidth="0.6" opacity="0.45" />
        {/* latitude lines */}
        {lats.map(l => {
          const lr = r * Math.cos(toRad(l));
          const ly = cy - r * Math.sin(toRad(l));
          return <ellipse key={l} cx={cx} cy={ly} rx={lr} ry={lr * 0.15} fill="none" stroke={C.sky} strokeWidth="0.3" opacity="0.2" />;
        })}
        {/* longitude lines */}
        {lonPaths}
        {/* equator highlight */}
        <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.15} fill="none" stroke={C.sky} strokeWidth="0.5" opacity="0.15" />
        {/* brazil location pin */}
        {bVis && <>
          <circle cx={bx} cy={by} r="2.5" fill={C.sky} opacity="1" filter="url(#glow-sm)" />
          <circle cx={bx} cy={by} r="6" fill="none" stroke={C.sky} strokeWidth="0.4" opacity="0.3">
            <animate attributeName="r" values="4;8;4" dur="2.5s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="0.4;0.1;0.4" dur="2.5s" repeatCount="indefinite" />
          </circle>
        </>}
      </g>
    </svg>
  );
}

/* ═══ LAYOUT HELPERS ═══ */
function Section({ id, children, style }) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVis(true); }, { threshold: 0.1 });
    obs.observe(el); return () => obs.disconnect();
  }, []);
  return (
    <section ref={ref} id={id} style={{
      maxWidth: 880, margin: "0 auto", padding: "72px 20px",
      opacity: vis ? 1 : 0, transform: vis ? "none" : "translateY(20px)",
      transition: "opacity 0.6s ease, transform 0.6s ease", ...style,
    }}>{children}</section>
  );
}

function SectionTitle({ label }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
      <div style={{ width: 5, height: 5, borderRadius: "50%", background: C.sky, boxShadow: `0 0 10px ${C.sky}, 0 0 20px ${C.skyGlow}`, flexShrink: 0 }} />
      <h2 style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 22, color: C.bright, margin: 0, letterSpacing: "-0.01em", textShadow: "0 0 20px rgba(255,255,255,0.08)" }}>{label}</h2>
      <div style={{ flex: 1, height: "0.5px", background: C.border }} />
    </div>
  );
}

/* ═══ NAV ═══ */
function Nav() {
  const w = useWidth();
  const mobile = w < 720;
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const h = () => setScrolled(window.scrollY > 30); window.addEventListener("scroll", h); return () => window.removeEventListener("scroll", h); }, []);

  const links = [
    { label: "Sobre", href: "#about" }, { label: "Projetos", href: "#projects" },
    { label: "Skills", href: "#skills" }, { label: "Blog", href: "#blog" },
    { label: "Contato", href: "#contact" },
  ];

  const navBg = scrolled || open ? "rgba(4,8,15,0.92)" : "transparent";
  const navBorder = scrolled ? `0.5px solid ${C.border}` : "0.5px solid transparent";

  return (
    <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 200, background: navBg, backdropFilter: scrolled ? "blur(10px)" : "none", borderBottom: navBorder, transition: "all 0.3s" }}>
      <div style={{ maxWidth: 880, margin: "0 auto", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 16, color: C.white, letterSpacing: "-0.02em" }}>{"</DM>"}</span>
        {mobile ? (
          <button onClick={() => setOpen(!open)} style={{ background: "none", border: "none", color: C.text, cursor: "pointer", fontSize: 20, padding: 4 }}>
            {open ? "✕" : "☰"}
          </button>
        ) : (
          <div style={{ display: "flex", gap: 24 }}>
            {links.map(l => (
              <a key={l.href} href={l.href} style={{ color: C.muted, textDecoration: "none", fontSize: 13, fontFamily: FONT.display, fontWeight: 500, transition: "color 0.2s" }}
                onMouseEnter={e => e.target.style.color = C.heading} onMouseLeave={e => e.target.style.color = C.muted}>{l.label}</a>
            ))}
          </div>
        )}
      </div>
      {mobile && open && (
        <div style={{ padding: "8px 20px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
          {links.map(l => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)} style={{ color: C.text, textDecoration: "none", fontSize: 15, fontFamily: FONT.display, fontWeight: 500 }}>{l.label}</a>
          ))}
        </div>
      )}
    </nav>
  );
}

/* ═══ HERO ═══ */
function Hero() {
  const typed = useTyping(["microsserviços em Spring Boot", "APIs REST e mensageria", "arquitetura limpa e DDD", "Docker, AWS, PostgreSQL"]);
  const w = useWidth();
  return (
    <section style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 20px" }}>
      <div style={{ textAlign: "center", position: "relative", zIndex: 1, maxWidth: 600 }}>
        <div style={{
          width: 120, height: 120, borderRadius: "50%", margin: "0 auto 24px",
          border: `0.5px solid ${C.sky}50`, overflow: "hidden",
          boxShadow: `0 0 25px ${C.skyGlow}, 0 0 50px rgba(0,212,255,0.06)`,
        }}>
          <img src={heroImg} alt="Douglas Menezes"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
        <h1 style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: w < 520 ? 32 : 42, color: C.bright, margin: "0 0 6px", letterSpacing: "-0.03em", lineHeight: 1.1, textShadow: "0 0 30px rgba(255,255,255,0.12), 0 0 60px rgba(0,212,255,0.1)" }}>Douglas Menezes</h1>
        <p style={{ fontFamily: FONT.display, fontSize: 15, color: C.muted, margin: "0 0 28px", letterSpacing: "0.02em", fontWeight: 400 }}>Backend Developer · Java · Spring Boot</p>
        <div style={{
          display: "inline-block", background: C.surface, border: `0.5px solid ${C.border}`,
          borderRadius: 6, padding: "10px 16px", fontFamily: FONT.mono, fontSize: 13, color: C.text, textAlign: "left",
          maxWidth: "100%", overflow: "hidden",
        }}>
          <span style={{ color: C.muted }}>$</span> <span>{typed}</span>
          <span style={{ display: "inline-block", width: 7, height: 14, background: C.sky, marginLeft: 1, verticalAlign: "text-bottom", animation: "blink 1s step-end infinite", opacity: 0.6 }} />
        </div>
        <style>{`@keyframes blink{0%,100%{opacity:.6}50%{opacity:0}}`}</style>
      </div>
    </section>
  );
}

/* ═══ ABOUT ═══ */
function About() {
  const w = useWidth();
  return (
    <Section id="about">
      <SectionTitle label="Sobre" />
      <div style={{ display: "grid", gridTemplateColumns: w < 640 ? "1fr" : "1fr 1fr", gap: 20 }}>
        <div style={{ background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: 22 }}>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.75, margin: 0, fontFamily: FONT.body }}>
            Desenvolvedor backend júnior trabalhando diariamente com Java e Spring Boot em uma plataforma de viagens corporativas com múltiplos microsserviços.
          </p>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.75, margin: "12px 0 0", fontFamily: FONT.body }}>
            Foco em evoluir para nível pleno, com projetos pessoais que espelham padrões do ambiente profissional. Aprendendo React para visão full-stack sem perder o foco backend.
          </p>
        </div>
        <div style={{ background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: 18, fontFamily: FONT.mono, fontSize: 12, color: C.muted, lineHeight: 1.9 }}>
          <div style={{ marginBottom: 6, color: C.dim }}>// profile.json</div>
          <div style={{ color: C.text }}>{"{"}</div>
          {[
            ['"stack"', '"Java 17, Spring Boot, PostgreSQL"'],
            ['"arch"', '"Microsserviços, REST, DDD"'],
            ['"tools"', '"IntelliJ, Docker, Git, Maven"'],
            ['"cloud"', '"AWS (SQS, RDS, CodeArtifact)"'],
            ['"learning"', '"React, Bash, System Design"'],
          ].map(([k, v], i, arr) => (
            <div key={k} style={{ paddingLeft: 16 }}>
              <span style={{ color: C.orange }}>{k}</span>
              <span style={{ color: C.text }}>: </span>
              <span style={{ color: C.muted }}>{v}</span>
              {i < arr.length - 1 && <span style={{ color: C.text }}>,</span>}
            </div>
          ))}
          <div style={{ color: C.text }}>{"}"}</div>
        </div>
      </div>
    </Section>
  );
}

/* ═══ PROJECTS (GitHub API) ═══ */
const FALLBACK_REPOS = [
  { name: "fintech-microservices", description: "Plataforma fintech com arquitetura de microsserviços", language: "Java", stargazers_count: 0, html_url: "https://github.com/DouglasGMenezes/fintech-microservices", updated_at: "2026-06-01" },
  { name: "fintech-app-front", description: "Frontend React/Vite da plataforma fintech", language: "JavaScript", stargazers_count: 0, html_url: "https://github.com/DouglasGMenezes/fintech-app-front", updated_at: "2026-06-01" },
  { name: "TripManager", description: "Sistema de gestão de viagens — evolução arquitetural em 4 fases", language: "Java", stargazers_count: 0, html_url: "https://github.com/DouglasGMenezes/TripManager", updated_at: "2026-05-01" },
];

function Projects() {
  const w = useWidth();
  const [repos, setRepos] = useState(FALLBACK_REPOS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("https://api.github.com/users/DouglasGMenezes/repos?sort=updated&per_page=6");
        if (res.ok) {
          const data = await res.json();
          if (data.length > 0) setRepos(data.filter(r => !r.fork).slice(0, 6));
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  return (
    <Section id="projects">
      <SectionTitle label="Projetos" />
      {loading && <p style={{ color: C.muted, fontSize: 13, fontFamily: FONT.mono }}>Buscando repositórios...</p>}
      <div style={{ display: "grid", gridTemplateColumns: w < 520 ? "1fr" : w < 800 ? "1fr 1fr" : "repeat(3,1fr)", gap: 14 }}>
        {repos.map(r => (
          <a key={r.name} href={r.html_url} target="_blank" rel="noopener noreferrer" style={{
            background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: 20,
            textDecoration: "none", display: "flex", flexDirection: "column",
            transition: "border-color 0.2s, background 0.2s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = C.dim; e.currentTarget.style.background = C.surfaceHover; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = C.border; e.currentTarget.style.background = C.surface; }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
              <span style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 14, color: C.bright }}>{r.name}</span>
              {r.stargazers_count > 0 && <span style={{ fontSize: 11, color: C.muted, fontFamily: FONT.mono }}>★ {r.stargazers_count}</span>}
            </div>
            <p style={{ color: C.muted, fontSize: 13, lineHeight: 1.5, margin: "0 0 12px", fontFamily: FONT.body, flex: 1 }}>{r.description || "Sem descrição"}</p>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {r.language && <span style={{ fontSize: 11, fontFamily: FONT.mono, color: C.dim, background: `${C.border}`, padding: "2px 8px", borderRadius: 3 }}>{r.language}</span>}
              <span style={{ fontSize: 11, color: C.dim, fontFamily: FONT.mono }}>{new Date(r.updated_at).toLocaleDateString("pt-BR", { month: "short", year: "numeric" })}</span>
            </div>
          </a>
        ))}
      </div>
    </Section>
  );
}

/* ═══ SKILLS ═══ */
const SKILLS = [
  { name: "Java", pct: 80 }, { name: "Spring Boot", pct: 75 }, { name: "REST APIs", pct: 80 },
  { name: "PostgreSQL", pct: 70 }, { name: "Git", pct: 75 }, { name: "Maven", pct: 70 },
  { name: "Docker", pct: 60 }, { name: "Linux/Bash", pct: 55 }, { name: "AWS", pct: 45 },
  { name: "React", pct: 35 },
];

function Skills() {
  return (
    <Section id="skills">
      <SectionTitle label="Skills" />
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {SKILLS.sort((a, b) => b.pct - a.pct).map(s => (
          <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 90, fontFamily: FONT.display, fontSize: 13, color: C.text, fontWeight: 500, textAlign: "right", flexShrink: 0 }}>{s.name}</span>
            <div style={{ flex: 1, height: 3, background: C.border, borderRadius: 2, overflow: "hidden" }}>
              <div style={{ width: `${s.pct}%`, height: "100%", background: C.sky, borderRadius: 2, opacity: 0.45 }} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ═══ BLOG (with persistent storage) ═══ */
function Blog({ onAdmin }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get("blog-posts");
        if (res?.value) setPosts(JSON.parse(res.value).filter(p => p.published));
      } catch {}
      setLoading(false);
    })();
  }, []);

  return (
    <Section id="blog">
      <SectionTitle label="Blog" />
      {loading ? (
        <p style={{ color: C.muted, fontSize: 13, fontFamily: FONT.mono }}>Carregando posts...</p>
      ) : posts.length === 0 ? (
        <div style={{ background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: 28, textAlign: "center" }}>
          <p style={{ color: C.muted, fontSize: 14, margin: 0, fontFamily: FONT.body }}>Nenhum post publicado ainda.</p>
          <p style={{ color: C.dim, fontSize: 12, margin: "8px 0 0", fontFamily: FONT.mono }}>Posts podem ser criados pelo painel admin.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {posts.map(p => (
            <div key={p.id} style={{ background: C.surface, border: `0.5px solid ${C.border}`, borderRadius: 8, padding: 20 }}>
              <h3 style={{ fontFamily: FONT.display, fontWeight: 600, fontSize: 16, color: C.heading, margin: "0 0 6px" }}>{p.title}</h3>
              <span style={{ fontSize: 11, color: C.dim, fontFamily: FONT.mono }}>{new Date(p.date).toLocaleDateString("pt-BR")}</span>
              <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: "10px 0 0", fontFamily: FONT.body }}>{p.content}</p>
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

/* ═══ ADMIN PANEL ═══ */
function AdminPanel({ open, onClose }) {
  const [posts, setPosts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [published, setPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await window.storage.get("blog-posts");
      if (res?.value) setPosts(JSON.parse(res.value));
    } catch { setPosts([]); }
  }, []);

  useEffect(() => { if (open) load(); }, [open, load]);

  const save = async () => {
    setSaving(true);
    try {
      let updated;
      if (editId) {
        updated = posts.map(p => p.id === editId ? { ...p, title, content, published } : p);
      } else {
        const newPost = { id: Date.now().toString(), title, content, published, date: new Date().toISOString() };
        updated = [newPost, ...posts];
      }
      await window.storage.set("blog-posts", JSON.stringify(updated));
      setPosts(updated);
      setTitle(""); setContent(""); setEditId(null); setPublished(true);
    } catch (e) { console.error(e); }
    setSaving(false);
  };

  const remove = async (id) => {
    const updated = posts.filter(p => p.id !== id);
    await window.storage.set("blog-posts", JSON.stringify(updated));
    setPosts(updated);
  };

  const edit = (p) => { setEditId(p.id); setTitle(p.title); setContent(p.content); setPublished(p.published); };
  const cancel = () => { setEditId(null); setTitle(""); setContent(""); setPublished(true); };

  if (!open) return null;

  const inputStyle = {
    width: "100%", boxSizing: "border-box", background: C.void, border: `0.5px solid ${C.border}`,
    borderRadius: 4, padding: "8px 10px", color: C.text, fontFamily: FONT.body, fontSize: 13,
    outline: "none",
  };
  const btnStyle = (bg, clr) => ({
    background: bg, color: clr, border: "none", borderRadius: 4, padding: "6px 14px",
    fontFamily: FONT.display, fontSize: 12, fontWeight: 500, cursor: "pointer",
  });

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 300, display: "flex", justifyContent: "flex-end" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.5)" }} onClick={onClose} />
      <div style={{
        position: "relative", width: "min(420px, 90vw)", height: "100%", background: C.surface,
        borderLeft: `0.5px solid ${C.border}`, overflowY: "auto", padding: 24,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontFamily: FONT.display, fontSize: 18, fontWeight: 600, color: C.heading, margin: 0 }}>Admin · Blog</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: C.muted, cursor: "pointer", fontSize: 18 }}>✕</button>
        </div>

        {/* Form */}
        <div style={{ marginBottom: 24, display: "flex", flexDirection: "column", gap: 10 }}>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Título do post" style={inputStyle} />
          <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Conteúdo..." rows={5} style={{ ...inputStyle, resize: "vertical" }} />
          <label style={{ display: "flex", alignItems: "center", gap: 8, color: C.muted, fontSize: 12, fontFamily: FONT.display, cursor: "pointer" }}>
            <input type="checkbox" checked={published} onChange={e => setPublished(e.target.checked)} /> Publicado
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={save} disabled={!title.trim() || saving} style={btnStyle(C.sky, C.void)}>
              {saving ? "Salvando..." : editId ? "Atualizar" : "Criar post"}
            </button>
            {editId && <button onClick={cancel} style={btnStyle("transparent", C.muted)}>Cancelar</button>}
          </div>
        </div>

        {/* Posts list */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {posts.map(p => (
            <div key={p.id} style={{ background: C.void, border: `0.5px solid ${C.border}`, borderRadius: 6, padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                <span style={{ fontFamily: FONT.display, fontSize: 13, fontWeight: 600, color: C.heading }}>{p.title}</span>
                <span style={{ fontSize: 10, color: p.published ? C.sky : C.dim, fontFamily: FONT.mono }}>
                  {p.published ? "publicado" : "rascunho"}
                </span>
              </div>
              <p style={{ color: C.muted, fontSize: 12, margin: "0 0 8px", fontFamily: FONT.body, lineHeight: 1.5 }}>
                {p.content.length > 80 ? p.content.slice(0, 80) + "..." : p.content}
              </p>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => edit(p)} style={{ ...btnStyle("transparent", C.sky), padding: "3px 8px", fontSize: 11, border: `0.5px solid ${C.border}` }}>Editar</button>
                <button onClick={() => remove(p.id)} style={{ ...btnStyle("transparent", "#a04040"), padding: "3px 8px", fontSize: 11, border: `0.5px solid ${C.border}` }}>Excluir</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ═══ CONTACT ═══ */
function Contact() {
  const w = useWidth();
  const email = "goulartdouglas4@gmail.com";
  const whatsapp = "5551999042826";
  const linkedin = "https://www.linkedin.com/in/douglas-goulart-de-menezes-445422145";

  const btnBase = {
    display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 18px",
    borderRadius: 6, fontSize: 13, fontFamily: FONT.display, fontWeight: 500,
    textDecoration: "none", transition: "all 0.2s", cursor: "pointer",
    border: `0.5px solid ${C.border}`, background: "transparent", color: C.text,
  };

  return (
    <Section id="contact">
      <SectionTitle label="Contato" />
      <div style={{ display: "flex", gap: w < 640 ? 20 : 40, flexDirection: w < 640 ? "column" : "row", alignItems: w < 640 ? "stretch" : "flex-start" }}>
        <div style={{ flex: 1 }}>
          <p style={{ color: C.text, fontSize: 14, lineHeight: 1.7, margin: "0 0 20px", fontFamily: FONT.body }}>
            Aberto a oportunidades, colaborações open source e conversas sobre arquitetura backend.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <a href={`mailto:${email}`} style={btnBase}
              onMouseEnter={e => e.currentTarget.style.borderColor = "#db4b35"}
              onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
              Email
            </a>
            <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent("Olá Douglas, vi seu portfólio e gostaria de conversar.")}`}
              target="_blank" rel="noopener noreferrer" style={btnBase}
              onMouseEnter={e => e.currentTarget.style.borderColor = "#25D366"}
              onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
              WhatsApp
            </a>
            <a href={linkedin} target="_blank" rel="noopener noreferrer" style={btnBase}
              onMouseEnter={e => e.currentTarget.style.borderColor = "#0A66C2"}
              onMouseLeave={e => e.currentTarget.style.borderColor = C.border}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              LinkedIn
            </a>
          </div>
        </div>
        {/* Globe */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <Globe size={w < 640 ? 120 : 150} />
          <span style={{ fontSize: 11, fontFamily: FONT.mono, color: C.sky, opacity: 0.6 }}>-29.95, -51.62 · Brasil</span>
        </div>
      </div>
    </Section>
  );
}

/* ═══ FOOTER ═══ */
function Footer({ onAdmin }) {
  return (
    <footer style={{ textAlign: "center", padding: "24px 20px 32px", borderTop: `0.5px solid ${C.border}` }}>
      <p style={{ margin: 0, fontSize: 12, color: C.dim, fontFamily: FONT.display }}>
        Douglas Menezes · {new Date().getFullYear()}
      </p>
      <button onClick={onAdmin}
        style={{ background: "none", border: "none", color: C.dim, fontSize: 11, cursor: "pointer", fontFamily: FONT.mono, marginTop: 8, opacity: 0.4, transition: "opacity 0.2s" }}
        onMouseEnter={e => e.currentTarget.style.opacity = "0.8"}
        onMouseLeave={e => e.currentTarget.style.opacity = "0.4"}
        title="Admin panel"
      >admin</button>
    </footer>
  );
}

/* ═══ APP ═══ */
export default function Portfolio() {
  const [admin, setAdmin] = useState(false);
  return (
    <div style={{ background: C.void, minHeight: "100vh", position: "relative", overflow: "hidden" }}>
      <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      <MilkyWay />
      <div style={{ position: "relative", zIndex: 1 }}>
        <Nav />
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Blog />
        <Contact />
        <Footer onAdmin={() => setAdmin(true)} />
      </div>
      <AdminPanel open={admin} onClose={() => setAdmin(false)} />
    </div>
  );
}
