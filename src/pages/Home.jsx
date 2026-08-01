import { Link } from "react-router-dom";

import rooms from "../data/rooms";
import { findCourse, levels } from "../data/curriculum";
import { playgrounds } from "../data/playgrounds";
import { useAuth } from "../context/auth";
import { useProgress } from "../context/progress";
import { generateLearningGuide } from "../utils/pdf";
import { totalPoints, rankFor, maxPoints } from "../utils/scoring";

const TOP_COURSE_IDS = [
  "owasp:a01",
  "client:xss",
  "client:csrf",
  "api:bola",
  "exploit:shells",
  "cloud:iam",
];

const topCourses = TOP_COURSE_IDS.map((id) => findCourse(id))
  .filter(Boolean)
  .slice(0, 6);

const CHAIN_NODES = [
  { icon: "🔍", label: "Recon" },
  { icon: "⚡", label: "Exploit" },
  { icon: "🪜", label: "Escalate" },
  { icon: "💥", label: "Impact" },
];

function SectionHead({ kicker, title, sub }) {
  return (
    <div className="section-head">
      {kicker ? <p className="section-kicker">{kicker}</p> : null}
      <h2 className="section-title">{title}</h2>
      {sub ? <p className="muted section-sub">{sub}</p> : null}
    </div>
  );
}

function HeroChain() {
  return (
    <div className="hero-art" aria-hidden="true">
      <div className="hero-chain">
        {CHAIN_NODES.map((node, i) => (
          <div key={node.label} className={`chain-node ${i === 3 ? "impact" : ""}`}>
            <span className="chain-node-icon">{node.icon}</span>
            <span className="chain-node-label">{node.label}</span>
          </div>
        ))}
      </div>
      <p className="hero-art-caption">One finding unlocks the next — that's an attack chain.</p>
    </div>
  );
}

export default function Home() {
  const { user, mode } = useAuth();
  const { progress, getRoom } = useProgress();
  const points = totalPoints(rooms, progress);
  const rank = rankFor(points, rooms);
  const completedCount = rooms.filter((r) => getRoom(r.id).status === "completed").length;

  const heroStats = [
    { icon: "🏆", label: "Points", value: points },
    { icon: "🏠", label: "Rooms Completed", value: `${completedCount}/${rooms.length}` },
    { icon: "📈", label: "Rank", value: rank.name },
    { icon: "🎯", label: "Max Points", value: maxPoints(rooms) },
  ];

  return (
    <main className="page home-page">
      <section className="home-hero card">
        <span className="hero-glow g1" aria-hidden="true" />
        <span className="hero-glow g2" aria-hidden="true" />
        <span className="hero-glow g3" aria-hidden="true" />

        <div className="hero-top">
          <span className="hero-badge">
            <span className="hero-badge-dot" /> CTF-STYLE CHAIN LEARNING
          </span>
          <span className="hero-status">
            {user ? `${mode === "learner" ? "🐣 Learner" : "🧭 Explorer"} mode` : "Safe · Simulated · Educational"}
          </span>
        </div>

        <div className="hero-grid">
          <div className="hero-content">
            <p className="eyebrow">TWO PATHS · ONE PACK</p>
            <h1>Learn attacks the way hackers chain them.</h1>
            <p className="lead">
              Learn the fundamentals in chapter-based lessons, then hunt flags
              inside vulnerable web apps. Exploit every link, map it to OWASP
              2025, score it with CVSS — and build your hunter profile.
            </p>
            <div className="hero-actions">
              {mode === "learner" ? (
                <>
                  <Link to="/learn" className="btn">
                    Start Learning →
                  </Link>
                  <Link to="/playgrounds" className="btn secondary">
                    🧪 Try the Playground
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/playgrounds" className="btn">
                    Enter Playground →
                  </Link>
                  <Link to="/learn" className="btn secondary">
                    🎓 Take a Lesson
                  </Link>
                </>
              )}
              {user ? (
                <Link to="/profile" className="btn ghost">
                  Switch Path
                </Link>
              ) : (
                <Link to="/register" className="btn ghost">
                  Join the Pack
                </Link>
              )}
              <button
                className="btn ghost"
                onClick={() => generateLearningGuide(rooms)}
              >
                📘 PDF Guide
              </button>
            </div>
          </div>

          <HeroChain />
        </div>

        <div className="hero-stats">
          {heroStats.map((s) => (
            <div className="stat" key={s.label}>
              <span className="stat-ico">{s.icon}</span>
              <span className="stat-label">{s.label}</span>
              <strong>{s.value}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="track-section" id="paths">
        <SectionHead
          kicker="Pick your path"
          title="Choose your path"
          sub={
            mode === "learner"
              ? "You're in Learner mode — chapter-based lessons come first."
              : "You're in Explorer mode — the vulnerable web comes first."
          }
        />
        <div className="track-grid">
          <article className={`card track-card ${mode === "learner" ? "featured" : ""}`}>
            <div className="track-icon">🐣</div>
            <p className="eyebrow">PATH 1 · LEARN</p>
            <h3>Learn the skills</h3>
            <p className="muted">
              A 21-path curriculum across five levels — web fundamentals, the
              OWASP Top 10, injection, access control, APIs, cloud, and the
              secure SDLC with HIPAA and PCI-DSS. Slide-based courses, one
              chapter at a time.
            </p>
            <div className="track-meta">
              <span className="chip">📚 71 courses</span>
              <span className="chip">🎯 81 skills</span>
              <span className="chip">🗂 5 levels</span>
            </div>
            <Link to="/learn" className="btn">
              Enter the Curriculum →
            </Link>
          </article>

          <article className={`card track-card ${mode === "explorer" ? "featured" : ""}`}>
            <div className="track-icon">🧭</div>
            <p className="eyebrow">PATH 2 · EXPLORE</p>
            <h3>Hunt in the playground</h3>
            <p className="muted">
              Seven real-looking apps — a school portal, a bank, a clinic, a
              treasure storefront, an OWASP Top 10 corporate portal, a tea shop
              and an e-commerce platform — each hiding multiple vulnerabilities,
              several with graph-based attack chains. Explore freely like a
              pentester and confirm findings with zero hand-holding.
            </p>
            <div className="track-meta">
              <span className="chip">🧪 65 live features</span>
              <span className="chip">🏴 hidden flags</span>
              <span className="chip">⛓️ attack chains</span>
            </div>
            <Link to="/playgrounds" className="btn">
              Enter the Playgrounds →
            </Link>
          </article>
        </div>
      </section>

      <section className="courses-section" id="courses">
        <SectionHead
          kicker="Start here"
          title="Top courses"
          sub="The most-loved courses across the 21-path curriculum — build the fundamentals fast."
        />
        <div className="course-grid">
          {topCourses.map(({ path, course }, i) => {
            const level = levels.find((l) => l.level === path.level);
            return (
              <article className="card course-card" key={course.id}>
                {i === 0 ? <span className="course-ribbon">🔥 Popular</span> : null}
                <div className="course-card-top">
                  <span className={`course-icon lv-${path.level}`}>{course.icon}</span>
                  <span className="course-level" data-level={path.level}>
                    L{path.level} · {level ? level.name : ""}
                  </span>
                </div>
                <h3>{course.title}</h3>
                <p className="muted course-path">
                  {path.emoji} {path.title}
                </p>
                <div className="course-card-tags">
                  <span className="chip">⏱ {course.minutes} min</span>
                  <span className="chip">📖 {course.chapters.length} chapters</span>
                  {course.owasp ? <span className="chip">{course.owasp}</span> : null}
                </div>
                <Link to={`/learn/${course.id}`} className="btn">
                  Take this course →
                </Link>
              </article>
            );
          })}
        </div>
        <p className="courses-more">
          <Link to="/learn">
            Browse all 71 courses across 5 levels <span aria-hidden="true">→</span>
          </Link>
        </p>
      </section>

      <section className="playground-strip" id="playgrounds">
        <SectionHead
          kicker="Hands-on"
          title="Or hunt in a playground"
          sub="Live sandboxed apps, each hiding real OWASP-style vulnerabilities. Pick a world and start your pentest."
        />
        <div className="playground-strip-grid">
          {playgrounds.map((p) => (
            <Link
              to={`/playgrounds/${p.id}`}
              className="card playground-chip"
              key={p.id}
            >
              <span className="playground-chip-emoji">{p.emoji}</span>
              <div className="playground-chip-body">
                <strong>{p.name}</strong>
                <span className="muted">{p.theme}</span>
              </div>
              <span className="playground-chip-go" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
