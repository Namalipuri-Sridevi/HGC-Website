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

const DYE_CLASSES = [
  'Direct Dyes','Acid Dyes','Basic Dyes','VAT Dyes','Reactive HE (High Exhaust)',
  'Reactive ME (Low Temp)','Reactive M (Cold Brand)','Reactive H (Hot Brand)',
  'Disperse Dyes','UCP GO Dyes','Napthols & Fast Bases','Solvent Dyes','Pigments & Emulsions'
];
const APPLICATIONS = [
  'Cotton & Cellulosic','Silk & Wool','Polyester & Synthetic','Leather & Tannery',
  'Paper & Packaging','Paints & Coatings','Textile Printing & Inks','Food & Beverages','Plastics & Polymers'
];
const SHADES = ['Yellow','Orange','Red','Pink','Blue','Navy','Violet','Green','Brown','Black','White'];

export const EMPTY_FINDER_FILTERS: FinderFilters = { categories: [], dyeClasses: [], applications: [], shades: [] };

export const ProductFinderControls: React.FC<Props> = ({ initialQuery = '', initialFilters = EMPTY_FINDER_FILTERS, onSearch, compact = false }) => {
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState<FinderFilters>(initialFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const groups = [
    { key: 'categories' as const, title: 'Product Category', options: CATEGORIES.map(c => ({ label: c.name, value: c.slug })) },
    { key: 'dyeClasses' as const, title: 'Dye Class', options: DYE_CLASSES.map(v => ({ label: v, value: v })) },
    { key: 'applications' as const, title: 'Application', options: APPLICATIONS.map(v => ({ label: v, value: v })) },
    { key: 'shades' as const, title: 'Colour Shade', options: SHADES.map(v => ({ label: v, value: v })) },
  ];

  const toggle = (key: keyof FinderFilters, value: string) => {
    setFilters(current => ({
      ...current,
      [key]: current[key].includes(value) ? current[key].filter(v => v !== value) : [...current[key], value],
    }));
  };
  const selectedCount = Object.values(filters).reduce((n, values) => n + values.length, 0);

  return (
    <form onSubmit={e => { e.preventDefault(); onSearch(query, filters); setFiltersOpen(false); }} className="w-full">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search by product, shade or application..." className="w-full rounded-xl bg-white text-stone-900 pl-12 pr-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-emerald-400" />
        </div>
        <button type="button" onClick={() => setFiltersOpen(v => !v)} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/50 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M7 12h10m-7 6h4"/></svg>
          Filters{selectedCount > 0 ? ` (${selectedCount})` : ''}
        </button>
        <button type="submit" className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#098549] hover:bg-emerald-50">Search</button>
      </div>

      {filtersOpen && (
        <div className="mt-3 rounded-2xl border border-white/30 bg-white p-4 sm:p-5 text-stone-900 shadow-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {groups.map(group => (
              <fieldset key={group.key} className="min-w-0">
                <legend className="mb-2 text-xs font-extrabold uppercase tracking-wider text-stone-700">{group.title}</legend>
                <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
                  {group.options.map(option => (
                    <label key={option.value} className="flex cursor-pointer items-start gap-2 text-xs leading-5 text-stone-700 hover:text-emerald-800">
                      <input type="checkbox" checked={filters[group.key].includes(option.value)} onChange={() => toggle(group.key, option.value)} className="mt-1 accent-[#098549]" />
                      <span>{option.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
            <button type="button" onClick={() => setFilters(EMPTY_FINDER_FILTERS)} className="text-xs font-semibold text-stone-500 hover:text-stone-900">Clear filters</button>
            <button type="submit" className="rounded-lg bg-[#098549] px-4 py-2 text-xs font-bold text-white hover:bg-[#065f32]">Apply filters</button>
          </div>
        </div>
      )}
    </form>
  );
};
