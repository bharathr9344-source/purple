const W = 680;
const H = 260;
const PAD = { top: 26, right: 24, bottom: 34, left: 34 };

function xPos(i, n) {
  return PAD.left + (i * (W - PAD.left - PAD.right)) / (n - 1);
}

export default function ScoreChart({ series, dayLabels }) {
  const n = dayLabels.length;
  const max = Math.max(3, ...series.flatMap((s) => s.values));
  const chartH = H - PAD.top - PAD.bottom;

  const yFor = (v) => PAD.top + chartH - (v / max) * chartH;

  const gridLines = [0, 0.5, 1];
  const labelStyle = { fontSize: 11, fill: "#9a93b8" };

  return (
    <div className="score-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="3-day score comparison">
        {gridLines.map((g) => (
          <line
            key={g}
            x1={PAD.left}
            x2={W - PAD.right}
            y1={yFor(max * g)}
            y2={yFor(max * g)}
            stroke="#ece6f8"
            strokeDasharray="4 4"
          />
        ))}

        {dayLabels.map((label, i) => (
          <text
            key={label + i}
            x={xPos(i, n)}
            y={H - 10}
            textAnchor="middle"
            style={labelStyle}
          >
            {label}
          </text>
        ))}

        {series.map((s) => {
          const pts = s.values
            .map((v, i) => `${xPos(i, n)},${yFor(v)}`)
            .join(" ");
          return (
            <g key={s.id || s.label}>
              <polyline
                points={pts}
                fill="none"
                stroke={s.color}
                strokeWidth={3}
                strokeLinejoin="round"
                strokeLinecap="round"
                opacity={s.dim ? 0.35 : 1}
              />
              {s.values.map((v, i) => (
                <circle
                  key={i}
                  cx={xPos(i, n)}
                  cy={yFor(v)}
                  r={i === n - 1 ? 5 : 3.5}
                  fill={s.color}
                  stroke="#fff"
                  strokeWidth={2}
                  opacity={s.dim ? 0.35 : 1}
                />
              ))}
              <text
                x={xPos(n - 1, n)}
                y={yFor(s.values[n - 1]) - 11}
                textAnchor="middle"
                style={{ fontSize: 12, fontWeight: 800, fill: s.color }}
              >
                {s.values[n - 1]}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="chart-legend">
        {series.map((s) => (
          <span className="chart-legend-item" key={s.id || s.label}>
            <span className="chart-dot" style={{ background: s.color }} />
            <b>{s.label}</b>
            <span className="muted">{s.total} pts</span>
          </span>
        ))}
      </div>
    </div>
  );
}
