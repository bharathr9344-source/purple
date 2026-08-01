import CvssGauge from "./CvssGauge";
import AttackChainGraph from "./AttackChainGraph";
import SupplyChainGraph from "./SupplyChainGraph";

function CveCard({ cve }) {
  const n = Number(cve.score) || 0;
  const tone = n >= 9 ? "crit" : n >= 7 ? "high" : n >= 4 ? "med" : "low";
  return (
    <div className="scoreboard-cve">
      <div className="scoreboard-cve-top">
        <span className="scoreboard-cve-id">{cve.id}</span>
        <span className={`scoreboard-cve-score ${tone}`}>{cve.score}</span>
      </div>
      <b>{cve.name}</b>
      <p className="muted">{cve.desc}</p>
    </div>
  );
}

export default function ThreatScoreboard({ playground, solved = 0 }) {
  return (
    <section className="card scoreboard">
      <div className="scoreboard-head">
        <p className="eyebrow">⚡ THREAT SCOREBOARD</p>
        <h3>Severity, real CVEs & the attack chain at a glance</h3>
      </div>

      <div className="scoreboard-grid">
        {playground.cvss ? (
          <div className="scoreboard-col">
            <p className="scoreboard-label">📊 CVSS SEVERITY</p>
            <CvssGauge {...playground.cvss} />
          </div>
        ) : null}

        {playground.cves?.length ? (
          <div className="scoreboard-col">
            <p className="scoreboard-label">🎯 REAL-WORLD CVEs</p>
            <div className="scoreboard-cves">
              {playground.cves.map((cve) => (
                <CveCard key={cve.id} cve={cve} />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="scoreboard-chain">
        <p className="scoreboard-label">⛓️ ATTACK CHAIN GRAPH</p>
        <AttackChainGraph steps={playground.chain} solved={solved} />
      </div>

      {playground.supplyChain ? (
        <SupplyChainGraph note={playground.supplyChainNote} />
      ) : null}
    </section>
  );
}
