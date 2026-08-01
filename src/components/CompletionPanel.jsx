import { Link } from "react-router-dom";

function severityTone(sev = "") {
  const s = String(sev).toLowerCase();
  if (s.startsWith("crit")) return "crit";
  if (s.startsWith("high")) return "high";
  if (s.startsWith("med")) return "med";
  return "low";
}

function ChainDiagram({ chain }) {
  return (
    <div className="cp-chain">
      {chain.map((step, i) => (
        <div key={i} className="cp-step">
          <div className="cp-step-node">
            <span className="cp-step-num">{i + 1}</span>
            <p className="cp-step-text">{step}</p>
          </div>
          {i < chain.length - 1 ? (
            <div className="cp-step-link" aria-hidden="true">
              <span className="cp-arrow">↓</span>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function CvssCard({ cvss }) {
  if (!cvss) return null;
  const tone = severityTone(cvss.severity);
  const metrics = (cvss.vector || "")
    .replace(/^CVSS:/i, "")
    .split("/")
    .filter(Boolean)
    .map((m) => m.split(":"))
    .filter(([k, v]) => k && v)
    .map(([k, v]) => ({ k, v }));
  return (
    <div className={`cp-cvss ${tone}`}>
      <p className="cp-section-label">📊 CVSS Score</p>
      <div className="cp-cvss-main">
        <div className="cp-cvss-score">
          <strong>{cvss.score}</strong>
          <span className={`cp-cvss-sev ${tone}`}>{cvss.severity}</span>
        </div>
        <div className="cp-cvss-metrics">
          {metrics.map(({ k, v }) => (
            <span key={k} className="cp-cvss-metric">
              <b>{k}</b> {v}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function CveList({ cves }) {
  if (!cves || !cves.length) return null;
  return (
    <div className="cp-cves">
      <p className="cp-section-label">🎯 Related CVE References</p>
      <div className="cp-cve-list">
        {cves.map((cve) => {
          const tone = severityTone(Number(cve.score) >= 7 ? "high" : Number(cve.score) >= 4 ? "medium" : "low");
          return (
            <div key={cve.id} className="cp-cve">
              <span className={`cp-cve-score ${tone}`}>{cve.score}</span>
              <div className="cp-cve-body">
                <p className="cp-cve-id">
                  {cve.id}
                  {cve.year ? <span className="cp-cve-year"> · {cve.year}</span> : null}
                </p>
                <p className="cp-cve-name">{cve.name}</p>
                <p className="cp-cve-desc">{cve.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function CompletionPanel({ playground, analysisLabel, onReset }) {
  return (
    <div className="cp">
      <header className="cp-head">
        <span className="cp-check">✓</span>
        <div className="cp-head-text">
          <p className="eyebrow">PENTEST COMPLETE</p>
          <h3>Every vulnerability in this playground is confirmed.</h3>
          <p>
            Here is the full picture — how the attack chain unfolds, how severe
            it is, and the real CVEs it maps to.
          </p>
        </div>
      </header>

      <div className="cp-grid">
        <section className="cp-card">
          <p className="cp-section-label">⛓️ Attack Chain</p>
          <ChainDiagram chain={playground.chain} />
        </section>

        <div className="cp-side">
          <CvssCard cvss={playground.cvss} />
          <CveList cves={playground.cves} />
        </div>
      </div>

      {playground.supplyChainNote ? (
        <section className="cp-card cp-supply">
          <p className="cp-section-label">📦 Software Supply Chain Angle</p>
          <p>{playground.supplyChainNote}</p>
        </section>
      ) : null}

      <div className="hunt-complete-actions">
        <Link to={`/playgrounds/${playground.id}/analysis`} className="btn">
          📄 {analysisLabel || "Open the Post-Breach Report"}
        </Link>
        <button className="btn ghost" onClick={onReset}>
          ↻ Reset findings
        </button>
      </div>
    </div>
  );
}
