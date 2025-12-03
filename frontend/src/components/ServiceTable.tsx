import { Link } from 'react-router-dom';
import type { Service } from '../types/aws';

export type SortKey = 'name' | 'category';
export type SortDirection = 'asc' | 'desc';

interface Props {
  services: Service[];
  favorites: Set<string>;
  onToggleFavorite: (id: string) => void;
  sortKey: SortKey;
  sortDirection: SortDirection;
  onChangeSort: (key: SortKey) => void;
  selectedForCompare: Set<string>;
  onToggleCompare: (id: string) => void;
}

export function ServiceTable({
  services,
  favorites,
  onToggleFavorite,
  sortKey,
  sortDirection,
  onChangeSort,
  selectedForCompare,
  onToggleCompare
}: Props) {
  const renderSortIndicator = (key: SortKey) => {
    if (sortKey !== key) return '↕';
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="table-wrapper">
      <table className="service-table">
        <thead>
          <tr>
            <th>Compare</th>
            <th>★</th>
            <th onClick={() => onChangeSort('name')} className="sortable">
              Name <span className="sort-indicator">{renderSortIndicator('name')}</span>
            </th>
            <th onClick={() => onChangeSort('category')} className="sortable">
              Category <span className="sort-indicator">{renderSortIndicator('category')}</span>
            </th>
            <th>Free Tier</th>
            <th>Pricing model</th>
            <th>Summary</th>
            <th>Key Features</th>
          </tr>
        </thead>
        <tbody>
          {services.map((s) => (
            <tr key={s.id} className={favorites.has(s.id) ? 'favorite-row' : ''}>
              <td>
                <input
                  type="checkbox"
                  checked={selectedForCompare.has(s.id)}
                  onChange={() => onToggleCompare(s.id)}
                  aria-label="Select for comparison"
                />
              </td>
              <td>
                <button
                  aria-label={favorites.has(s.id) ? 'Unfavorite service' : 'Favorite service'}
                  className={favorites.has(s.id) ? 'favorite-toggle active' : 'favorite-toggle'}
                  onClick={() => onToggleFavorite(s.id)}
                >
                  ★
                </button>
              </td>
              <td>
                <Link to={`/services/${s.id}`} className="service-link">
                  {s.name}
                </Link>
              </td>
              <td>{s.category}</td>
              <td>
                {s.free_tier?.available ? (
                  <span className="free-tier-badge">Yes</span>
                ) : (
                  <span className="free-tier-badge muted">No</span>
                )}
              </td>
              <td>{s.pricing_model ?? '—'}</td>
              <td>{s.summary}</td>
              <td>
                <ul className="feature-list">
                  {s.key_features.slice(0, 3).map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                  {s.key_features.length > 3 && <li>…</li>}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
