import { useState } from "react";

import { pointsFor, searchUsers } from "../utils/social";

function initials(name) {
  return String(name || "?")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase())
    .slice(0, 2)
    .join("") || "?";
}

function UserRow({ u, me, isFollowing, action, actionLabel, note }) {
  return (
    <div className="social-row">
      <span className="social-avatar">{initials(u.username)}</span>
      <div className="social-info">
        <b>{u.username}</b>
        <span className="social-meta">
          <span className="user-id-chip">{u.id}</span>
          <span className="pill small">{pointsFor(u.id)} pts</span>
          {note ? <span className="muted social-note">{note}</span> : null}
        </span>
      </div>
      {u.id !== me ? (
        <button
          className={`btn ghost social-btn ${isFollowing ? "on" : ""}`}
          onClick={() => action(u.id)}
        >
          {actionLabel}
        </button>
      ) : (
        <span className="pill medium">You</span>
      )}
    </div>
  );
}

export default function SocialCard({ users, me, following, followers, follow, unfollow }) {
  const [query, setQuery] = useState("");

  const results = searchUsers(users, query, me);
  const showResults = query.trim().length > 0;

  const followingUsers = following
    .map((id) => users[id])
    .filter(Boolean);
  const followerUsers = followers
    .map((id) => users[id])
    .filter(Boolean);

  return (
    <section className="card social-card">
      <div className="solved-head">
        <div>
          <p className="eyebrow">HUNTER NETWORK</p>
          <h3 className="section-title">Follow hunters & compare scores</h3>
        </div>
      </div>

      <div className="social-search">
        <input
          className="sim-field"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by hunter ID (CW-XXXX-XXXX) or username…"
          autoComplete="off"
        />
        <span className="pill medium social-count">
          {following.length} following · {followers.length} followers
        </span>
      </div>

      {showResults ? (
        <div className="social-results">
          <p className="fp-label">🔎 SEARCH RESULTS</p>
          {results.length ? (
            results.map((u) => (
              <UserRow
                key={u.id}
                u={u}
                me={me}
                isFollowing={following.includes(u.id)}
                action={following.includes(u.id) ? unfollow : follow}
                actionLabel={
                  following.includes(u.id)
                    ? "Following ✓"
                    : followers.includes(u.id)
                      ? "Follow back"
                      : "+ Follow"
                }
              />
            ))
          ) : (
            <p className="muted">
              No hunter matches "{query.trim()}". Try their exact CW-… ID.
            </p>
          )}
        </div>
      ) : null}

      <div className="social-cols">
        <div className="social-col">
          <p className="fp-label">⬇️ Following · {followingUsers.length}</p>
          {followingUsers.length ? (
            followingUsers.map((u) => (
              <UserRow
                key={u.id}
                u={u}
                me={me}
                isFollowing
                action={unfollow}
                actionLabel="Unfollow"
              />
            ))
          ) : (
            <p className="muted">You're not following anyone yet.</p>
          )}
        </div>

        <div className="social-col">
          <p className="fp-label">⬆️ Followers · {followerUsers.length}</p>
          {followerUsers.length ? (
            followerUsers.map((u) => (
              <UserRow
                key={u.id}
                u={u}
                me={me}
                isFollowing={following.includes(u.id)}
                action={following.includes(u.id) ? unfollow : follow}
                actionLabel={
                  following.includes(u.id) ? "Following ✓" : "Follow back"
                }
              />
            ))
          ) : (
            <p className="muted">No followers yet. Share your hunter ID!</p>
          )}
        </div>
      </div>
    </section>
  );
}
