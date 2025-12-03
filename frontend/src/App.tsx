import { useEffect, useMemo, useState } from 'react';
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom';
import { fetchServiceById, fetchServices, refreshService } from './api/client';
import type { Service } from './types/aws';
import { useFavorites } from './hooks/useFavorites';
import { FiltersBar } from './components/FiltersBar';
import { PricingModal } from './components/PricingModal';
import { ServiceDetail } from './components/ServiceDetail';
import { ComparisonPanel } from './components/ComparisonPanel';

// Local sort type definitions for the service grid
type SortKey = 'name' | 'category';
type SortDirection = 'asc' | 'desc';

type Theme = 'dark' | 'light';

function useTheme(): { theme: Theme; toggleTheme: () => void } {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'dark';
    const saved = window.localStorage.getItem('theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem('theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return { theme, toggleTheme };
}

function ThemeToggleButton() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button className="theme-toggle" type="button" onClick={toggleTheme}>
      {theme === 'dark' ? 'Light mode' : 'Dark mode'}
    </button>
  );
}

function ServiceListPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [feature, setFeature] = useState('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [showFreeTierOnly, setShowFreeTierOnly] = useState(false);

  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [selectedCompareIds, setSelectedCompareIds] = useState<Set<string>>(new Set());

  const { favorites, toggleFavorite } = useFavorites();

  useEffect(() => {
    setLoading(true);
    fetchServices()
      .then((res) => {
        setServices(res.services);
        setError(null);
      })
      .catch((err: unknown) => {
        console.error(err);
        setError('Failed to load services.');
      })
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(services.map((s) => s.category))).sort(),
    [services]
  );

  const filteredAndSorted = useMemo(() => {
    let result = services;
    if (category) {
      result = result.filter((s) => s.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((s) => `${s.name} ${s.summary}`.toLowerCase().includes(q));
    }
    if (feature) {
      const q = feature.toLowerCase();
      result = result.filter((s) => s.key_features.some((f) => f.toLowerCase().includes(q)));
    }
    if (showFavoritesOnly) {
      result = result.filter((s) => favorites.has(s.id));
    }
    if (showFreeTierOnly) {
      result = result.filter((s) => s.free_tier?.available);
    }

    const sorted = [...result].sort((a, b) => {
      const aVal = a[sortKey].toLowerCase();
      const bVal = b[sortKey].toLowerCase();
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return sorted;
  }, [services, category, search, feature, favorites, showFavoritesOnly, sortKey, sortDirection]);

  const handleChangeSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const handleToggleCompare = (id: string) => {
    setSelectedCompareIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const selectedForCompare = useMemo(
    () => services.filter((s) => selectedCompareIds.has(s.id)),
    [services, selectedCompareIds]
  );

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>AWS Service Comparison</h1>
          <p className="subtitle">Compare core AWS services, features, and pricing notes.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <ThemeToggleButton />
          <Link to="/" className="home-link">
            Overview
          </Link>
        </div>
      </header>

      <FiltersBar
        categories={categories}
        selectedCategory={category}
        onCategoryChange={setCategory}
        search={search}
        onSearchChange={setSearch}
        feature={feature}
        onFeatureChange={setFeature}
        showFavoritesOnly={showFavoritesOnly}
        onShowFavoritesOnlyChange={setShowFavoritesOnly}
        showFreeTierOnly={showFreeTierOnly}
        onShowFreeTierOnlyChange={setShowFreeTierOnly}
      />

      {loading && <p>Loading services…</p>}
      {error && <p className="error">{error}</p>}

      {!loading && !error && (
        <>
          <section className="service-grid">
            {filteredAndSorted.map((s) => (
              <article key={s.id} className="service-card">
                <header className="service-card-header">
                  <div>
                    <Link to={`/services/${s.id}`} className="service-link">
                      <h2>{s.name}</h2>
                    </Link>
                    <p className="service-category">{s.category}</p>
                  </div>
                  <div className="service-card-actions">
                    <button
                      aria-label={favorites.has(s.id) ? 'Unfavorite service' : 'Favorite service'}
                      className={favorites.has(s.id) ? 'favorite-toggle active' : 'favorite-toggle'}
                      onClick={() => toggleFavorite(s.id)}
                    >
                      ★
                    </button>
                    <label className="compare-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedCompareIds.has(s.id)}
                        onChange={() => handleToggleCompare(s.id)}
                      />{' '}
                      Compare
                    </label>
                  </div>
                </header>

                <div className="service-card-content">
                  {s.detailed_description && s.detailed_description.length > 0 ? (
                    <ul className="feature-list">
                      {s.detailed_description.slice(0, 3).map((desc, i) => (
                        <li key={i}>{desc}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="service-summary">{s.summary}</p>
                  )}
                </div>

                <div className="service-meta-row">
                  <span className="service-pricing-model">
                    {s.pricing_model ?? 'Pricing: see notes'}
                  </span>
                  <span className={s.free_tier?.available ? 'free-tier-badge' : 'free-tier-badge muted'}>
                    {s.free_tier?.available ? 'Free Tier' : 'No Free Tier'}
                  </span>
                </div>
                {/* Key features moved/removed from primary view to avoid clutter if description is bulleted */}
              </article>
            ))}
          </section>

          <ComparisonPanel services={services} selectedIds={selectedCompareIds} />
        </>
      )
      }
    </div >
  );
}

function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pricingOpen, setPricingOpen] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchServiceById(id)
      .then((s) => {
        setService(s);
        setError(null);
      })
      .catch((err: unknown) => {
        console.error(err);
        setError('Failed to load service.');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="page">Loading service…</p>;
  if (error || !service)
    return (
      <div className="page">
        <p className="error">{error ?? 'Service not found.'}</p>
        <button onClick={() => navigate('/')}>Back to list</button>
      </div>
    );

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>AWS Service Comparison</h1>
          <p className="subtitle">Service details</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <ThemeToggleButton />
          <button className="link-button" onClick={() => navigate('/')}>Back to overview</button>
        </div>
      </header>

      <ServiceDetail
        service={service}
        isFavorite={isFavorite(service.id)}
        onToggleFavorite={() => toggleFavorite(service.id)}
        onShowPricing={() => setPricingOpen(true)}
        onRefresh={() => {
          refreshService(service.id)
            .then((updated) => setService(updated))
            .catch((err) => console.error('Failed to refresh', err));
        }}
      />

      <PricingModal
        open={pricingOpen}
        serviceName={service.name}
        pricingNotes={service.pricing_notes}
        pricingEstimates={service.pricing_estimates ?? undefined}
        onClose={() => setPricingOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ServiceListPage />} />
      <Route path="/services/:id" element={<ServiceDetailPage />} />
    </Routes>
  );
}
