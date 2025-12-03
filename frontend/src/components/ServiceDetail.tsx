import type { Service } from '../types/aws';

interface Props {
  service: Service;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onShowPricing: () => void;
  onRefresh: () => void;
}

export function ServiceDetail({ service, isFavorite, onToggleFavorite, onShowPricing, onRefresh }: Props) {
  return (
    <div className="service-detail">
      <header className="service-detail-header">
        <div>
          <h1>{service.name}</h1>
          <p className="service-category">{service.category}</p>
          {service.last_updated && (
            <p className="service-updated" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
              Last updated: {new Date(service.last_updated).toLocaleString()}
            </p>
          )}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="secondary-button" onClick={onRefresh}>
            Check for Updates
          </button>
          <button
            className={isFavorite ? 'favorite-toggle large active' : 'favorite-toggle large'}
            onClick={onToggleFavorite}
          >
            {isFavorite ? '★ Favorited' : '☆ Add to favorites'}
          </button>
        </div>
      </header>

      <p className="service-summary">{service.summary}</p>

      {service.detailed_description && service.detailed_description.length > 0 && (
        <div className="service-detailed-description glass-panel">
          <h3>Description</h3>
          <ul>
            {service.detailed_description.map((desc, i) => (
              <li key={i}>{desc}</li>
            ))}
          </ul>
        </div>
      )}

      <p className="service-summary">
        <strong>Free Tier Eligibility:</strong> {service.free_tier?.available ? 'Yes' : 'No'}
      </p>

      <section>
        <h2>Key features</h2>
        <ul className="feature-list">
          {service.key_features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>

      {service.free_tier?.available && (
        <section className="free-tier-section">
          <details>
            <summary>Free tier details</summary>
            {service.free_tier.summary && <p>{service.free_tier.summary}</p>}
            {service.free_tier.limits && (
              <label className="free-tier-dropdown">
                View limits:
                <select>
                  {Object.entries(service.free_tier.limits).map(([label, value]) => (
                    <option key={label} value={label}>
                      {label}: {value}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </details>
        </section>
      )}

      <section className="service-links">
        <h2>Links</h2>
        <ul>
          {service.links?.docs && (
            <li>
              <a href={service.links.docs} target="_blank" rel="noreferrer">
                Documentation
              </a>
            </li>
          )}
          {service.links?.console && (
            <li>
              <a href={service.links.console} target="_blank" rel="noreferrer">
                AWS Console
              </a>
            </li>
          )}
        </ul>
      </section>

      <section>
        <button onClick={onShowPricing} className="primary-button">
          View pricing notes
        </button>
      </section>
    </div>
  );
}
