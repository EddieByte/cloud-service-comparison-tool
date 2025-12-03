interface Props {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  feature: string;
  onFeatureChange: (value: string) => void;
  showFavoritesOnly: boolean;
  onShowFavoritesOnlyChange: (value: boolean) => void;
  showFreeTierOnly: boolean;
  onShowFreeTierOnlyChange: (value: boolean) => void;
}

export function FiltersBar({
  categories,
  selectedCategory,
  onCategoryChange,
  search,
  onSearchChange,
  feature,
  onFeatureChange,
  showFavoritesOnly,
  onShowFavoritesOnlyChange,
  showFreeTierOnly,
  onShowFreeTierOnlyChange
}: Props) {
  return (
    <div className="filters-bar">
      <div className="filters-row">
        <label>
          Category
          <select
            value={selectedCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            <option value="">All</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label>
          Search
          <input
            type="search"
            placeholder="Search name or summary…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </label>

        <label>
          Feature contains
          <input
            type="search"
            placeholder="e.g. serverless, multi-az"
            value={feature}
            onChange={(e) => onFeatureChange(e.target.value)}
          />
        </label>

        <label className="favorites-filter">
          <input
            type="checkbox"
            checked={showFavoritesOnly}
            onChange={(e) => onShowFavoritesOnlyChange(e.target.checked)}
          />{' '}
          Favorites only
        </label>

        <label className="favorites-filter">
          <input
            type="checkbox"
            checked={showFreeTierOnly}
            onChange={(e) => onShowFreeTierOnlyChange(e.target.checked)}
          />{' '}
          Free Tier only
        </label>
      </div>
    </div>
  );
}
