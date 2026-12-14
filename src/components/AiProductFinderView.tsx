import React, { useEffect, useState } from 'react';
import { Product } from '../data/catalog.ts';
import { executeProductFinderSearch, isChemicalProduct, SearchIntent, ColorFamily } from '../utils/productFinderEngine.ts';
import { FinderFilters, EMPTY_FINDER_FILTERS, ProductFinderControls } from './ProductFinderControls.tsx';

interface AiProductFinderViewProps {
  initialQuery?: string;
  initialFilters?: FinderFilters;
  onSelectProduct: (product: Product) => void;
  onRequestSample: (product: Product) => void;
}
interface AiResponseData {
  success: boolean;
  aiPowered: boolean;
  engine?: string;
  intent?: SearchIntent;
  detectedColors?: ColorFamily[];
  detectedSubstrate?: string;
  products: Product[];
}

export const AiProductFinderView: React.FC<AiProductFinderViewProps> = ({
  initialQuery = '',
  initialFilters = EMPTY_FINDER_FILTERS,
  onSelectProduct,
  onRequestSample,
}) => {
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiResponseData | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSearch = async (query: string, filters: FinderFilters) => {
    if (!query.trim() && !Object.values(filters).some(values => values.length > 0)) {
      setErrorMsg('Enter a product, shade or application, or choose at least one filter.');
      setAiResult(null);
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/ai-product-finder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          category: filters.categories,
          dyeClasses: filters.dyeClasses,
          application: filters.applications,
          shade: filters.shades,
        }),
      });
      if (!res.ok) throw new Error(`Search service returned HTTP ${res.status}`);
      const data = await res.json();
      setAiResult(data);
      if (!data.products?.length) setErrorMsg('No products in the current catalogue match all the selected shade and application requirements. Try broadening your filters.');
    } catch (err) {
      console.warn('Product finder API unavailable; using local catalogue matching.', err);
      const local = executeProductFinderSearch(
        query,
        filters.categories,
        filters.applications,
        filters.shades,
        filters.dyeClasses
      );
      setAiResult(local);
      if (!local.products.length) setErrorMsg('No products in the current catalogue match all the selected requirements. Try broadening your filters.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery.trim() || Object.values(initialFilters).some(values => values.length > 0)) {
      handleSearch(initialQuery, initialFilters);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#fafbf9] py-10 lg:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900">Product Finder</h1>
          <p className="mt-2 text-sm text-stone-600">Find products by shade, product class and intended application.</p>
        </div>

        <div className="mb-8 rounded-2xl bg-[#68B92E] p-4 sm:p-6 shadow-sm">
          <ProductFinderControls
            initialQuery={initialQuery}
            initialFilters={initialFilters}
            onSearch={handleSearch}
          />
        </div>

        {loading && (
          <div className="py-12 text-center text-sm font-semibold text-stone-600">Searching compatible products…</div>
        )}
        {!loading && errorMsg && (
          <div className="mb-6 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700">{errorMsg}</div>
        )}

        {!loading && aiResult && aiResult.products.length > 0 && (
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-stone-900">Products ({aiResult.products.length})</h2>
              <span className="text-xs text-stone-500">Matching catalogue items</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {aiResult.products.map(product => {
                const chemical = isChemicalProduct(product);
                return (
                  <article
                    key={product.id}
                    onClick={() => onSelectProduct(product)}
                    className="group flex cursor-pointer flex-col justify-between border border-stone-200 bg-white p-4 shadow-sm transition hover:border-emerald-600 hover:shadow-md"
                  >
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">{product.sourceType}</span>
                        {product.ciNumber && <span className="text-[10px] font-mono text-stone-500">{product.ciNumber}</span>}
                      </div>
                      <h3 className="mb-4 text-sm font-bold leading-snug text-stone-900 group-hover:text-emerald-800">{product.name}</h3>
                    </div>
                    {!chemical && (product.darkHex || product.lightHex) && (
                      <div className="mb-4">
                        <div className="mb-1 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-stone-500"><span>Shade</span><span>Tint</span></div>
                        <div className="flex h-8 overflow-hidden border border-stone-200">
                          <div className="w-1/2" style={{ backgroundColor: product.darkHex || '#e5e7eb' }} />
                          <div className="w-1/2" style={{ backgroundColor: product.lightHex || product.darkHex || '#f3f4f6' }} />
                        </div>
                      </div>
                    )}
                    <div className="flex items-center justify-between border-t border-stone-100 pt-3">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">View product</span>
                      <button type="button" onClick={e => { e.stopPropagation(); onRequestSample(product); }} className="border border-stone-200 bg-stone-50 px-3 py-1.5 text-[11px] font-bold text-stone-800 hover:bg-stone-100">Request Sample</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
