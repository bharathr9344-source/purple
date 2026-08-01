import { Fragment } from "react";

export default function AttackChainGraph({ steps, solved = 0 }) {
  if (!steps?.length) return null;
  const done = Math.min(Math.max(Number(solved) || 0, 0), steps.length);

  return (
    <div className="acg">
      <div className="acg-track">
        {steps.map((step, i) => {
          const isDone = i < done;
          const isImpact = i === steps.length - 1;
          return (
            <Fragment key={i}>
              {i > 0 ? (
                <span className="acg-edge" aria-hidden="true">
                  →
                </span>
              ) : null}
              <div
                className={`acg-node ${isDone ? "solved" : ""} ${
                  isImpact ? "impact" : ""
                }`}
              >
                <span className="acg-num">{isDone ? "✓" : i + 1}</span>
                <span className="acg-text">{step}</span>
              </div>
            </Fragment>
          );
        })}
      </div>
      <div className="acg-legend">
        <span className="acg-legend-item solved">
          <i />
          confirmed
        </span>
        <span className="acg-legend-item">
          <i />
          pending
        </span>
        <span className="acg-legend-item impact">
          <i />
          chain impact
        </span>
      </div>
    </div>
  );
}
