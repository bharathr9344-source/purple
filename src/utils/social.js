import rooms from "../data/rooms";
import { computeRoomScore } from "./scoring";
import { loadActivity } from "./streak";

const PROGRESS_KEY = "cyberwolf-progress-v1-";

export function pointsFor(userId) {
  try {
    const raw = localStorage.getItem(`${PROGRESS_KEY}${userId}`);
    const progress = raw ? JSON.parse(raw) : { rooms: {} };
    return rooms.reduce(
      (sum, r) => sum + computeRoomScore(r, { rooms: progress.rooms || {} }),
      0
    );
  } catch {
    return 0;
  }
}

const WEEKDAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function dailyActivity(userId, days = 3) {
  return loadActivity(userId, 1)
    .slice(-days)
    .map((a) => ({
      key: a.key,
      label: WEEKDAY[a.date.getDay()],
      count: a.count,
    }));
}

export function normalizeQuery(query) {
  return String(query || "").trim().toLowerCase();
}

export function searchUsers(users, query, excludeId) {
  const q = normalizeQuery(query);
  if (!q) return [];
  return Object.values(users)
    .filter((u) => u.id !== excludeId)
    .filter(
      (u) =>
        u.username.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q)
    )
    .slice(0, 8);
}
