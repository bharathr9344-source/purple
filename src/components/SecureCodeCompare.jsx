import { secureCodeFor } from "../utils/secureCode";

export default function SecureCodeCompare({ category }) {
  const code = secureCodeFor(category);
  return (
    <div className="fp-code-grid">
      <div className="fp-code vulnerable">
        <p className="fp-code-label">{code.vulnerable.label}</p>
        <pre>
          <code>{code.vulnerable.code}</code>
        </pre>
      </div>
      <div className="fp-code secure">
        <p className="fp-code-label">{code.secure.label}</p>
        <pre>
          <code>{code.secure.code}</code>
        </pre>
      </div>
    </div>
  );
}
