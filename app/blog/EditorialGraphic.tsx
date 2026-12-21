import type { EditorialVisual } from "./waveOneArticles";

export function EditorialGraphic({ visual }: { visual: EditorialVisual }) {
  const isWorkflow = visual.type === "workflow";
  return (
    <figure className={`editorial-graphic editorial-graphic--${visual.type}`}>
      <figcaption>{visual.caption}</figcaption>
      {isWorkflow ? (
        <ol className="editorial-flow">
          {visual.items.map((item, index) => (
            <li key={item.label}>
              <span className="editorial-flow-number" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <strong>{item.label}</strong>
              {index < visual.items.length - 1 && (
                <span className="editorial-flow-arrow" aria-hidden="true">→</span>
              )}
            </li>
          ))}
        </ol>
      ) : (
        <div className="editorial-scorecard">
          {visual.items.map((item) => (
            <div className="editorial-scorecard-item" key={item.label}>
              <strong>{item.label}</strong>
              <p>{item.detail}</p>
              <div className="editorial-rating-options" aria-label="Possible evaluation outcomes">
                <span>Pass</span><span>Partial</span><span>Fail</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </figure>
  );
}
