const KEY_PREFIX = "cyberwolf-streak-v1-";

function dayKey(offset) {
  const d = new Date(Date.now() + offset * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const TODAY = () => dayKey(0);
const YESTERDAY = () => dayKey(-1);

function storageKey(userId) {
  return `${KEY_PREFIX}${userId || "guest"}`;
}

export function loadStreak(userId) {
  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (raw) {
      const p = JSON.parse(raw);
      return {
        streak: Number(p.streak) || 0,
        longest: Number(p.longest) || 0,
        lastActive: p.lastActive || null,
      };
    }
  } catch {
    /* ignore */
  }
  return { streak: 0, longest: 0, lastActive: null };
}

export function updateStreak(userId) {
  const { streak, longest, lastActive, days } = loadStreak(userId);
  const today = TODAY();

  const next =
    lastActive === today
      ? streak
      : lastActive === YESTERDAY()
        ? streak + 1
        : 1;

  const activity = days || {};
  activity[today] = (Number(activity[today]) || 0) + 1;

  const record = {
    streak: next,
    longest: Math.max(longest, next),
    lastActive: today,
    days: activity,
  };
  localStorage.setItem(storageKey(userId), JSON.stringify(record));
  return record;
}

export function loadActivity(userId, weeks = 16) {
  const total = weeks * 7;
  const out = [];

  for (let i = total - 1; i >= 0; i -= 1) {
    out.push({ key: dayKey(-i), count: 0, date: new Date(Date.now() - i * 86400000) });
  }

  try {
    const raw = localStorage.getItem(storageKey(userId));
    if (!raw) return out;
    const p = JSON.parse(raw);

    let days = p.days;
    if (!days && p.lastActive) {
      const active = new Set();
      const last = new Date(`${p.lastActive}T00:00:00`);
      const streak = Number(p.streak) || 0;
      for (let k = 0; k < streak; k += 1) {
        const d = new Date(last.getTime() - k * 86400000);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        active.add(`${y}-${m}-${day}`);
      }
      days = Object.fromEntries([...active].map((key) => [key, 1]));
    }

    if (days) {
      for (const cell of out) {
        cell.count = Number(days[cell.key]) || 0;
      }
    }
  } catch {
    /* ignore */
  }
  return out;
}
