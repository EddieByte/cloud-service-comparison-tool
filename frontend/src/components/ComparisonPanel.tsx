import type { Service } from '../types/aws';

interface Props {
  services: Service[];
  selectedIds: Set<string>;
}

export function ComparisonPanel({ services, selectedIds }: Props) {
  const selected = services.filter((s) => selectedIds.has(s.id));

  if (selected.length < 2) return null;

  return (
    <div className="comparison-panel">
      <h2>Compare services</h2>
      <p className="subtitle">Showing {selected.length} selected services side by side.</p>
      <div className="table-wrapper comparison-table-wrapper">
        <table className="service-table comparison-table">
          <thead>
            <tr>
              <th>Attribute</th>
              {selected.map((s) => (
                <th key={s.id}>{s.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Category</td>
              {selected.map((s) => (
                <td key={s.id}>{s.category}</td>
              ))}
            </tr>
            <tr>
              <td>Pricing model</td>
              {selected.map((s) => (
                <td key={s.id}>{s.pricing_model ?? '—'}</td>
              ))}
            </tr>
            <tr>
              <td>Free Tier eligible</td>
              {selected.map((s) => (
                <td key={s.id}>{s.free_tier?.available ? 'Yes' : 'No'}</td>
              ))}
            </tr>
            <tr>
              <td>Free tier details</td>
              {selected.map((s) => (
                <td key={s.id}>{s.free_tier?.summary ?? '—'}</td>
              ))}
            </tr>
            <tr>
              <td>Pricing notes</td>
              {selected.map((s) => (
                <td key={s.id}>{s.pricing_notes}</td>
              ))}
            </tr>
            <tr className="align-top">
              <td>Key features</td>
              {selected.map((s) => (
                <td key={s.id}>
                  <ul className="feature-list">
                    {s.key_features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
