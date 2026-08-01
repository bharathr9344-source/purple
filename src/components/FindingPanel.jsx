import { useState } from "react";

import SecureCodeCompare from "./SecureCodeCompare";

const DIFF_STARS = { easy: 1, medium: 2, hard: 3 };

function severityFor(cve) {
  const score = Number(cve?.score || 0);
  if (score >= 9) return { label: "CRITICAL", tone: "crit" };
  if (score >= 7) return { label: "HIGH", tone: "high" };
  if (score >= 4) return { label: "MEDIUM", tone: "med" };
  return { label: "LOW", tone: "low" };
}

function splitLearn(learn) {
  const parts = (learn || "").split(/Fix:\s*/i);
  const how = (parts[0] || "").trim();
  const fix = parts.length > 1 ? parts.slice(1).join("Fix: ").trim() : null;
  return { how, fix };
}

export function FindingPanel({ finding, chain = [], step = 0, compact = false }) {
  const { how, fix } = splitLearn(finding.learn);
  const sev = severityFor(finding.cve);
  const cve = finding.cve;
  const n = DIFF_STARS[finding.difficulty] || 1;
  const [codeOpen, setCodeOpen] = useState(false);

  if (compact) {
    return (
      <div className="fp-compact">
        <div className="fp-compact-head">
          <span className={`fp-sev ${sev.tone}`}>{sev.label}</span>
          <span className="fp-difficulty">
            {"●".repeat(n)}
            <span className="muted">{"○".repeat(3 - n)}</span> {finding.difficulty}
          </span>
        </div>
        {cve ? (
          <p className="fp-cve-mini">
            <span className={`fp-cve-mini-score ${sev.tone}`}>{cve.score}</span>{" "}
            <b>{cve.id}</b> · CVSS {cve.score}
          </p>
        ) : null}
        {how ? <p className="fp-how">{how}</p> : null}
        {fix ? (
          <p className="fp-fix">
            <b>Remediation:</b> {fix}
          </p>
        ) : null}
        <button
          className="finding-peek code-toggle"
          onClick={() => setCodeOpen((o) => !o)}
        >
          {codeOpen
            ? "Hide vulnerable vs secure code"
            : "🔬 Compare vulnerable vs secure code"}
        </button>
        {codeOpen ? <SecureCodeCompare category={finding.category} /> : null}
      </div>
    );
  }

  return (
    <div className="fp">
      <header className="fp-head">
        <div className="fp-head-main">
          <p className="eyebrow">FINDING {step ? `#${step} ` : ""}· {finding.category}</p>
          <h3>{finding.name}</h3>
          <div className="fp-meta">
            <span className={`fp-sev ${sev.tone}`}>{sev.label}</span>
            <span className="fp-difficulty">
              {"●".repeat(n)}
              <span className="muted">{"○".repeat(3 - n)}</span> {finding.difficulty}
            </span>
            {cve ? (
              <span className="fp-cve">
                <a
                  href={`https://nvd.nist.gov/vuln/detail/${cve.id}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.preventDefault()}
                >
                  {cve.id} · CVSS {cve.score}
                </a>
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <section className="fp-block">
        <p className="fp-label">🧨 How it happened</p>
        {how ? <p className="fp-text">{how}</p> : null}
        {cve?.desc ? <p className="fp-cve-desc">{cve.desc}</p> : null}
      </section>

      {chain.length ? (
        <section className="fp-block">
          <p className="fp-label">⛓️ Attack chain</p>
          <ol className="fp-chain">
            {chain.map((stepName, i) => (
              <li key={i} className={i <= step ? "on" : ""}>
                <span className="fp-chain-dot" />
                {stepName}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {fix ? (
        <section className="fp-block">
          <p className="fp-label">🛡️ Remediation techniques</p>
          <p className="fp-text">{fix}</p>
        </section>
      ) : null}

      <section className="fp-block">
        <p className="fp-label">🔬 Vulnerable vs secure coding</p>
        <SecureCodeCompare category={finding.category} />
      </section>
    </div>
  );
}
