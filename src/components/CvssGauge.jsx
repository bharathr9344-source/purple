export default function CvssGauge({ score, severity, vector }) {
  const n = Number(score) || 0;
  const tone = n >= 9 ? "crit" : n >= 7 ? "high" : n >= 4 ? "med" : "low";
  const deg = Math.min(n * 36, 360);

  return (
    <div className={`cvss-gauge ${tone}`}>
      <div
        className="cvss-gauge-ring"
        style={{
          background: `conic-gradient(var(--cvss-tone) ${deg}deg, #ece5fb ${deg}deg)`,
        }}
      >
        <div className="cvss-gauge-inner">
          <strong>{n.toFixed(1)}</strong>
          <span>CVSS</span>
        </div>
      </div>
      <div className="cvss-gauge-info">
        <span className="cvss-gauge-sev">{severity || "—"}</span>
        <span className="cvss-gauge-scale">0.0 – 10.0</span>
        {vector ? <code className="cvss-gauge-vector">{vector}</code> : null}
      </div>
    </div>
  );
}
