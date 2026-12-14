import React from 'react';
import { ProductFinderControls, FinderFilters } from './ProductFinderControls.tsx';

interface ProductFinderBannerProps {
  onSearch: (params: { query: string; filters: FinderFilters }) => void;
  onOpenAiFinder: (initialQuery?: string) => void;
}

export const ProductFinderBanner: React.FC<ProductFinderBannerProps> = ({ onSearch }) => (
  <section className="relative overflow-hidden text-white py-12 lg:py-16 shadow-inner bg-[#68B92E] bg-cover bg-center bg-no-repeat" style={{ backgroundImage: "url('/assets/aistudio/image_0dfa3b9c.png')", backgroundSize: "cover", backgroundPosition: "center" }}>
    <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
      <div className="max-w-2xl mb-6">
        <div className="text-xs font-black tracking-[0.22em] uppercase text-white/90 mb-2">FIND THE RIGHT PRODUCT</div>
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">Product <span className="font-light">Finder</span></h2>
        <p className="text-sm sm:text-base text-white/95 leading-relaxed mt-2">Search our range by product, shade or application.</p>
      </div>
      <ProductFinderControls onSearch={(query, filters) => onSearch({ query, filters })} />
    </div>
  </section>
);
