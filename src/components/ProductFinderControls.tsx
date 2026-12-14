import React, { useState } from 'react';
import { CATEGORIES } from '../data/catalog.ts';

export interface FinderFilters {
  categories: string[];
  dyeClasses: string[];
  applications: string[];
  shades: string[];
}

interface Props {
  initialQuery?: string;
  initialFilters?: FinderFilters;
  onSearch: (query: string, filters: FinderFilters) => void;
  compact?: boolean;
}

const APPLICATIONS = [
  'Cotton & Cellulosic',
  'Silk & Wool',
  'Polyester & Synthetic',
  'Leather & Tannery',
  'Paper & Packaging',
  'Paints & Coatings',
  'Textile Printing & Inks',
  'Food & Beverages',
  'Plastics & Polymers',
];

const SHADES = [
  'Yellow', 'Orange', 'Red', 'Pink', 'Blue', 'Navy',
  'Violet', 'Green', 'Brown', 'Black', 'White',
];

export const EMPTY_FINDER_FILTERS: FinderFilters = {
  categories: [],
  dyeClasses: [],
  applications: [],
  shades: [],
};

export const ProductFinderControls: React.FC<Props> = ({
  initialQuery = '',
  initialFilters = EMPTY_FINDER_FILTERS,
  onSearch,
  compact = false,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState<FinderFilters>(() => ({
    categories: [...(initialFilters.categories || [])],
    dyeClasses: [...(initialFilters.dyeClasses || [])],
    applications: [...(initialFilters.applications || [])],
    shades: [...(initialFilters.shades || [])],
  }));

  const groups = [
    {
      key: 'categories' as const,
      title: 'Product Category',
      allLabel: 'All Categories',
      options: CATEGORIES.map(category => ({ label: category.name, value: category.slug })),
    },
    {
      key: 'applications' as const,
      title: 'Application',
      allLabel: 'All Applications',
      options: APPLICATIONS.map(value => ({ label: value, value })),
    },
    {
      key: 'shades' as const,
      title: 'Colour Shade',
      allLabel: 'All Shades',
      options: SHADES.map(value => ({ label: value, value })),
    },
  ];

  const toggle = (key: 'categories' | 'applications' | 'shades', value: string) => {
    setFilters(current => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter(item => item !== value)
        : [...current[key], value],
    }));
  };

  const clearGroup = (key: 'categories' | 'applications' | 'shades') => {
    setFilters(current => ({ ...current, [key]: [] }));
  };

  const selectedCount = filters.categories.length + filters.applications.length + filters.shades.length;

  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        onSearch(query, filters);
      }}
      className="w-full"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search by product, shade or application..."
            aria-label="Search products"
            className="w-full rounded-xl bg-white py-3.5 pl-12 pr-4 text-sm text-stone-900 outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-white px-7 py-3.5 text-sm font-bold text-[#176b28] shadow-sm transition hover:bg-emerald-50"
        >
          Search products
        </button>
      </div>

      <div className={`mt-4 grid grid-cols-1 gap-3 ${compact ? 'lg:grid-cols-3' : 'md:grid-cols-2 xl:grid-cols-3'}`}>
        {groups.map(group => (
          <fieldset key={group.key} className="min-w-0 rounded-xl border border-white/50 bg-white p-3 text-stone-800 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-stone-100 pb-2">
              <legend className="text-xs font-extrabold uppercase tracking-wider text-stone-800">
                {group.title}
              </legend>
              <button
                type="button"
                onClick={() => clearGroup(group.key)}
                className="text-[11px] font-semibold text-emerald-800 underline-offset-2 hover:underline"
              >
                {group.allLabel}
              </button>
            </div>
            <div className={`grid gap-x-3 gap-y-2 ${group.key === 'categories' ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'}`}>
              {group.options.map(option => (
                <label
                  key={option.value}
                  className="flex min-w-0 cursor-pointer items-start gap-2 text-xs leading-5 text-stone-700 hover:text-emerald-800"
                >
                  <input
                    type="checkbox"
                    checked={filters[group.key].includes(option.value)}
                    onChange={() => toggle(group.key, option.value)}
                    className="mt-1 h-3.5 w-3.5 shrink-0 accent-[#278a36]"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
            {filters[group.key].length > 0 && (
              <p className="mt-3 border-t border-stone-100 pt-2 text-[10px] font-semibold text-emerald-800">
                {filters[group.key].length} selected
              </p>
            )}
          </fieldset>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-white/95">
          {selectedCount ? `${selectedCount} filter option${selectedCount === 1 ? '' : 's'} selected` : 'Choose one or more options in any filter'}
        </span>
        <button
          type="button"
          onClick={() => {
            setFilters(EMPTY_FINDER_FILTERS);
            setQuery('');
            onSearch('', EMPTY_FINDER_FILTERS);
          }}
          className="text-xs font-semibold text-white underline underline-offset-2 hover:text-white/80"
        >
          Clear all
        </button>
      </div>
    </form>
  );
};
