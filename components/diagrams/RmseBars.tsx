import { rmse } from "@/content/projects";

// Real values from the RetailIQ report's model bakeoff. Lower is better.
export default function RmseBars() {
  const max = Math.max(...rmse.map((r) => r.value));
  return (
    <figure className="rmse" style={{ margin: 0 }} aria-label="Test RMSE by model, lower is better">
      {rmse.map((r) => (
        <div className="rmse-row" key={r.model}>
          <div className="rmse-meta">
            <span>{r.model}</span>
            <span>{Math.round(r.value).toLocaleString("en-IN")}</span>
          </div>
          <div className="rmse-bar">
            <i style={{ width: `${(r.value / max) * 100}%` }} data-bar />
          </div>
        </div>
      ))}
      <figcaption className="t-mono rmse-note">Test RMSE in INR · lower is better</figcaption>
    </figure>
  );
}
