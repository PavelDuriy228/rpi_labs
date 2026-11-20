import { categories } from "../lib/catalog.js";

export default function Filters({
  query,
  onQuery,
  category,
  onCategory,
  sort,
  onSort,
  onlyFavorites,
  onFavorites,
}) {
  return (
    <div className="filters">
      <label className="search-field">
        <span className="field-label">Поиск</span>
        <input
          type="search"
          placeholder="Преподаватель, дисциплина или тема"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
        />
      </label>
      <label>
        <span className="field-label">Направление</span>
        <select
          aria-label="Направление"
          value={category}
          onChange={(e) => onCategory(e.target.value)}
        >
          <option value="">Все направления</option>
          {categories.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      {onSort && (
        <label>
          <span className="field-label">Сортировка</span>
          <select
            aria-label="Сортировка"
            value={sort}
            onChange={(e) => onSort(e.target.value)}
          >
            <option value="default">По умолчанию</option>
            <option value="price">Сначала дешевле</option>
            <option value="experience">По стажу</option>
            <option value="name">По алфавиту</option>
          </select>
        </label>
      )}
      {onFavorites && (
        <label className="checkbox-label favorites-filter">
          <input
            type="checkbox"
            checked={onlyFavorites}
            onChange={(e) => onFavorites(e.target.checked)}
          />
          Только избранные
        </label>
      )}
    </div>
  );
}
