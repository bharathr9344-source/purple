import { Link } from "react-router-dom";

import { useAuth } from "../context/auth";
import { useProgress } from "../context/progress";
import SocialCard from "../components/SocialCard";
import ScoreChart from "../components/ScoreChart";
import { colorFor } from "../utils/chart";
import rooms from "../data/rooms";import {
  avgScore,
  computeRoomScore,
  earnedBadges,
  maxPoints,
  rankFor,
  totalPoints,
} from "../utils/scoring";
import {
  computeSkills,
  formatMemberSince,
  skillLabel,
} from "../utils/profile";
import { loadActivity } from "../utils/streak";
import { dailyActivity, pointsFor } from "../utils/social";

const ICONS = {
  target: "🎯",
  brain: "🧠",
  syringe: "💉",
  key: "🔑",
  link: "⛓️",
  trophy: "🏆",
  crown: "👑",
  sword: "⚔️",
  shield: "🛡️",
  seedling: "🌱",
};

function initials(name) {
  return String(name || "?")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase())
    .slice(0, 2)
    .join("") || "?";
}

function formatTime(sec) {
  if (!sec && sec !== 0) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

const DAY_NAMES = ["Mon", "", "Wed", "", "Fri", "", "Sun"];
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function toKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function levelFor(count) {
  if (count === 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

function heatmapWeeks(activity) {
  const map = new Map(activity.map((a) => [a.key, a.count]));
  const today = new Date();
  const todayIdx = (today.getDay() + 6) % 7;
  const thisMonday = new Date(today);
  thisMonday.setHours(0, 0, 0, 0);
  thisMonday.setDate(today.getDate() - todayIdx);

  const start = new Date(thisMonday);
  start.setDate(thisMonday.getDate() - 15 * 7);

  const cols = [];
  let prevMonth = null;
  for (let c = 0; c < 16; c += 1) {
    const colStart = new Date(start);
    colStart.setDate(start.getDate() + c * 7);
    const cells = [];
    for (let r = 0; r < 7; r += 1) {
      const d = new Date(colStart);
      d.setDate(colStart.getDate() + r);
      const key = toKey(d);
      cells.push({ key, count: map.get(key) || 0 });
    }
    const month = MONTH_NAMES[colStart.getMonth()];
    const showMonth = month !== prevMonth;
    prevMonth = month;
    cols.push({ cells, month: showMonth ? month : "" });
  }
  return { cols, thisWeek: todayIdx };
}

export default function Profile() {
  const { user, userId, users, logout, streak, longestStreak, mode, setMode, following, followers, follow, unfollow } =
    useAuth();
  const { progress } = useProgress();

  const points = totalPoints(rooms, progress);
  const max = maxPoints(rooms);
  const rank = rankFor(points, rooms);
  const completed = rooms.filter(
    (r) => progress.rooms[r.id]?.status === "completed"
  );
  const badges = earnedBadges(rooms, progress);
  const avg = avgScore(rooms, progress);
  const skills = computeSkills(rooms, progress);

  if (!user) return null;

  const activity = loadActivity(userId);
  const { cols } = heatmapWeeks(activity);
  const todayKey = activity[activity.length - 1]?.key;
  const activeDays = activity.filter((a) => a.count > 0).length;

  const meActivity = dailyActivity(userId, 3);
  const dayLabels = meActivity.map((a) => a.label);
  const meTotal = pointsFor(userId);
  const friendSeries = following
    .filter((id) => users[id])
    .map((id, i) => ({
      id,
      label: users[id].username,
      color: colorFor(i + 1),
      values: dailyActivity(id, 3).map((a) => a.count),
      total: pointsFor(id),
    }));

  return (
    <main className="page profile-page">
      <header className="card profile-head">
        <div className="profile-top">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">{initials(user.username)}</div>
            {streak > 0 ? (
              <span className="profile-online" title="Active today" />
            ) : null}
          </div>
          <div className="profile-id">
            <p className="eyebrow">CYBER WOLF CHAIN HUNTER</p>
            <h2 className="section-title">{user.username}</h2>
            <div className="profile-id-row">
              <span className="user-id-chip" title="Your unique hunter ID">
                ID {userId}
              </span>
              <span className="pill medium social-chip">👥 {followers.length} followers</span>
              <span className="pill medium social-chip">⬇️ {following.length} following</span>
              <span className="pill medium">Member since {formatMemberSince(user.createdAt)}</span>
            </div>
          </div>
          <div className="profile-rank">
            <span className="profile-rank-icon">{ICONS[rank.icon]}</span>
            <strong>{rank.name}</strong>
            <span className="profile-rank-pts">
              {points} / {max} pts
            </span>
          </div>
        </div>

        <div className="room-progress profile-rank-bar">
          <div className="room-progress-bar profile-progress">
            <span style={{ width: `${Math.min(100, (points / max) * 100)}%` }} />
          </div>
          <span className="room-progress-label">
            {Math.round((points / max) * 100)}% of the pack's max points
          </span>
        </div>
      </header>

      <section className="card mode-card">
        <div className="mode-card-head">
          <p className="eyebrow">CHOOSE YOUR PATH</p>
          <p className="muted">
            This tunes your home screen and what we recommend first.
          </p>
        </div>
        <div className="mode-options">
          <button
            className={`mode-option ${mode === "learner" ? "on" : ""}`}
            onClick={() => setMode("learner")}
          >
            <span className="mode-icon">🐣</span>
            <b>Learner</b>
            <p className="muted">
              Guided, chapter-based lessons. Learn the basics, see how the
              exploit works step by step, then practice.
            </p>
            <span className="pill medium">
              {mode === "learner" ? "ACTIVE" : "Recommended for beginners"}
            </span>
          </button>
          <button
            className={`mode-option ${mode === "explorer" ? "on" : ""}`}
            onClick={() => setMode("explorer")}
          >
            <span className="mode-icon">🧭</span>
            <b>Explorer</b>
            <p className="muted">
              Straight into the vulnerable web. A sandbox full of buggy apps —
              hunt flags on your own, OWASP Juice Shop style.
            </p>
            <span className="pill medium">
              {mode === "explorer" ? "ACTIVE" : "For hands-on hunters"}
            </span>
          </button>
        </div>
      </section>

      <section className="dash-stats">
        <div className="card stat-card streak-card">
          <span className="stat-icon">🔥</span>
          <span className="stat-label">Daily Streak</span>
          <strong>{streak} days</strong>
          <span className="muted">longest {longestStreak} days</span>
        </div>
        <div className="card stat-card">
          <span className="stat-icon">🏆</span>
          <span className="stat-label">Total Points</span>
          <strong>{points}</strong>
          <span className="muted">{max} max available</span>
        </div>
        <div className="card stat-card">
          <span className="stat-icon">🧩</span>
          <span className="stat-label">Rooms Solved</span>
          <strong>{completed.length} / {rooms.length}</strong>
          <span className="muted">chains fully exploited</span>
        </div>
        <div className="card stat-card">
          <span className="stat-icon">📊</span>
          <span className="stat-label">Average Score</span>
          <strong>{avg}%</strong>
          <span className="muted">across solved rooms</span>
        </div>
      </section>

      <SocialCard
        users={users}
        me={userId}
        following={following}
        followers={followers}
        follow={follow}
        unfollow={unfollow}
      />

      <section className="card score-compare-card">
        <div className="solved-head">
          <div>
            <p className="eyebrow">SCORE COMPARISON</p>
            <h3 className="section-title">Last 3 days · you vs friends</h3>
          </div>
          <span className="pill medium">you: {meTotal} pts</span>
        </div>
        {friendSeries.length ? (
          <ScoreChart
            dayLabels={dayLabels}
            series={[
              {
                id: "me",
                label: `${user.username} (You)`,
                color: colorFor(0),
                values: meActivity.map((a) => a.count),
                total: meTotal,
              },
              ...friendSeries,
            ]}
          />
        ) : (
          <div className="chart-empty">
            <p>📈 Follow a hunter to compare your daily score.</p>
            <p className="muted">
              Search their CW-… ID above and hit Follow — their line appears
              here.
            </p>
          </div>
        )}
      </section>

      <section className="card activity-card">
        <div className="solved-head activity-head">
          <div>
            <p className="eyebrow">DAILY ACTIVITY</p>
            <h3 className="section-title">Last 16 weeks</h3>
          </div>
          <div className="activity-legend">
            <span className="muted">Less</span>
            <span className="act act-0" title="No activity" />
            <span className="act act-1" title="1 session" />
            <span className="act act-2" title="2–3 sessions" />
            <span className="act act-3" title="4–6 sessions" />
            <span className="act act-4" title="7+ sessions" />
            <span className="muted">More</span>
          </div>
        </div>
        <div className="heatmap">
          <div className="heat-weekdays">
            {DAY_NAMES.map((d, i) => (
              <span key={i}>{d}</span>
            ))}
          </div>
          <div className="heat-cols">
            {cols.map((col, ci) => (
              <div className="heat-col" key={ci}>
                <span className="heat-month">{col.month}</span>
                {col.cells.map((cell) => (
                  <span
                    className={`act act-${levelFor(cell.count)}${cell.key === todayKey ? " today" : ""}`}
                    key={cell.key}
                    title={`${cell.key} · ${cell.count} ${cell.count === 1 ? "session" : "sessions"}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
        <p className="muted activity-note">
          🔥 {activeDays} active days in the last 112 days · darkest green = most sessions
        </p>
      </section>

      <div className="dash-grid profile-grid">
        <section className="card skills-card">
          <p className="eyebrow">SKILLS</p>
          <div className="skill-list">
            {skills.map((s) => (
              <div className="skill-item" key={s.roomId}>
                <div className="skill-top">
                  <b>{s.skill}</b>
                  <span className="skill-chip" data-level={s.level}>
                    {skillLabel(s.level)}
                  </span>
                </div>
                <div className="skill-bar">
                  <span style={{ width: `${s.level}%` }} />
                </div>
                <small className="muted">
                  {s.detail} · room score {s.pct}%
                </small>
              </div>
            ))}
          </div>
        </section>

        <section className="card badges-card">
          <p className="eyebrow">BADGES</p>
          {badges.length ? (
            <div className="badge-grid">
              {badges.map((b) => (
                <div className="badge" key={b.id}>
                  <span className="badge-icon">{ICONS[b.icon]}</span>
                  <b>{b.name}</b>
                  <small className="muted">{b.desc}</small>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">
              No badges yet. Complete your first chain to earn{" "}
              <b>First Blood</b>.
            </p>
          )}
        </section>
      </div>

      <section className="card solved-card">
        <div className="solved-head">
          <p className="eyebrow">SOLVED ROOMS</p>
          <Link to="/playgrounds" className="btn ghost">
            Continue Hunting →
          </Link>
        </div>
        <div className="solved-list">
          {rooms.map((room) => {
            const r = progress.rooms[room.id];
            const done = r?.status === "completed";
            const score = computeRoomScore(room, progress);
            return (
              <Link
                to={`/room/${room.id}`}
                className={`solved-item ${done ? "done" : ""}`}
                key={room.id}
              >
                <div className="solved-item-main">
                  <b>{room.title}</b>
                  <span className="muted solved-item-sub">
                    <span className={`pill small ${room.difficulty.toLowerCase()}`}>
                      {room.difficulty}
                    </span>
                    {done
                      ? `Solved in ${formatTime(r.timeSec)} · ${score} pts`
                      : "Not solved yet"}
                  </span>
                </div>
                <span className={done ? "done" : "pill"}>{done ? "✓ SOLVED" : "PENDING"}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="dash-actions">
        <button
          className="btn secondary"
          onClick={() => {
            if (window.confirm("Sign out of Cyber Wolf Chain?")) logout();
          }}
        >
          Sign out
        </button>
      </div>
    </main>
  );
}
