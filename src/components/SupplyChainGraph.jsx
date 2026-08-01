import { Fragment } from "react";

const TRUST_CHAIN = [
  { icon: "🏭", title: "Software vendor", sub: "a trusted supplier" },
  { icon: "📦", title: "Ships the plugin", sub: "bundles Log4j 2.14.1", tone: "warn" },
  { icon: "🏫", title: "School installs it", sub: "trusted by default" },
];

const ATTACK_PATH = [
  { icon: "🧑‍🎓", title: "Student input", sub: "triggers the logger", tone: "warn" },
  { icon: "💥", title: "Log4Shell fires", sub: "CVE-2021-44228 · JNDI lookup", tone: "bad" },
  { icon: "🗝️", title: "Staff credentials", sub: "pulled out of memory", tone: "bad" },
  { icon: "🗄️", title: "Database console", sub: "fees table, writable", tone: "bad" },
  { icon: "🏴", title: "Full compromise", sub: "admin + billing", tone: "bad" },
];

function Lane({ label, nodes }) {
  return (
    <div className="scg-lane">
      <span className="scg-lane-label">{label}</span>
      <div className="scg-flow">
        {nodes.map((node, i) => (
          <Fragment key={i}>
            {i > 0 ? (
              <span className="scg-edge" aria-hidden="true">
                →
              </span>
            ) : null}
            <div className={`scg-node ${node.tone ? `tone-${node.tone}` : ""}`}>
              <span className="scg-node-icon">{node.icon}</span>
              <b>{node.title}</b>
              <span className="scg-node-sub">{node.sub}</span>
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export default function SupplyChainGraph({ note }) {
  return (
    <div className="scg">
      <div className="scg-head">
        <span className="scg-head-icon">⛓️</span>
        <div>
          <p className="eyebrow">SOFTWARE SUPPLY-CHAIN ATTACK</p>
          <h4>The breach started at the vendor — not the school</h4>
        </div>
      </div>
      <Lane label="1 · The trust chain" nodes={TRUST_CHAIN} />
      <Lane label="2 · The attack path" nodes={ATTACK_PATH} />
      {note ? <p className="scg-note">{note}</p> : null}
    </div>
  );
}
