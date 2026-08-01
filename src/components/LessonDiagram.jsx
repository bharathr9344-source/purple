import { Fragment } from "react";

export default function LessonDiagram({ diagram }) {
  if (!diagram) return null;

  return (
    <figure className="lesson-diagram">
      {diagram.caption ? (
        <figcaption className="lesson-diagram-caption">
          📐 {diagram.caption}
        </figcaption>
      ) : null}
      <div className="lesson-diagram-flows">
        {diagram.flows.map((flow, fi) => (
          <div className="lesson-diagram-flow" key={fi}>
            {flow.label ? (
              <span className="lesson-diagram-flow-label">{flow.label}</span>
            ) : null}
            <div className="lesson-diagram-row">
              {flow.steps.map((step, si) => (
                <Fragment key={si}>
                  {si > 0 ? (
                    <span className="lesson-diagram-arrow" aria-hidden="true">
                      →
                    </span>
                  ) : null}
                  <div
                    className={`lesson-diagram-node ${
                      step.tone ? `tone-${step.tone}` : ""
                    }`}
                  >
                    {step.icon ? (
                      <span className="lesson-diagram-node-icon">{step.icon}</span>
                    ) : null}
                    <b>{step.title}</b>
                    {step.sub ? (
                      <span className="lesson-diagram-node-sub">{step.sub}</span>
                    ) : null}
                  </div>
                </Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>
    </figure>
  );
}
