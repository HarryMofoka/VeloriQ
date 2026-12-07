import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useUIState, uiActions, scrollToProductIndex } from '../lib/uiStore';
import { usePricing } from '../lib/usePricing';
import { Search, X, ArrowRight } from 'lucide-react';
import { products } from '../lib/data';

export function SearchModal() {
  const { isSearchOpen } = useUIState();
  const { formatPrice } = usePricing();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') uiActions.closeSearch(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSearchOpen]);

  const filtered =
    query.trim() === ''
      ? products
      : products.filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.subtitle.toLowerCase().includes(query.toLowerCase()) ||
            p.faceStyle.toLowerCase().includes(query.toLowerCase()) ||
            p.sku.toLowerCase().includes(query.toLowerCase())
        );

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Search collections"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-xl flex flex-col pt-28 px-4 md:px-20 overflow-y-auto"
        >
          <div className="max-w-[800px] w-full mx-auto relative">
            <button
              type="button"
              aria-label="Close search"
              onClick={uiActions.closeSearch}
              className="absolute -top-14 right-0 text-white/60 hover:text-white transition-colors p-1"
            >
              <X size={32} />
            </button>

            <div className="relative border-b border-white/20 pb-4 mb-8 flex items-center">
              <Search className="text-white/40 mr-4" size={28} aria-hidden="true" />
              <label htmlFor="veloriq-search-input" className="sr-only">Search VeloriQ collections</label>
              <input
                id="veloriq-search-input"
                autoFocus
                type="text"
                placeholder="Search collections or SKU..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-transparent outline-none text-2xl md:text-4xl font-['Space_Grotesk'] tracking-wider placeholder-white/25"
              />
            </div>

            <div className="flex flex-col gap-3 pb-10">
              {filtered.length === 0 && (
                <div className="text-white/40 font-['Space_Grotesk'] tracking-widest text-lg">
                  NO RESULTS FOUND
                </div>
              )}
              {filtered.map((p) => {
                const idx = products.findIndex((item) => item.id === p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="group w-full text-left cursor-pointer flex items-center justify-between p-5 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 transition-all"
                    onClick={() => {
                      uiActions.closeSearch();
                      scrollToProductIndex(idx);
                    }}
                  >
                    <div className="flex gap-5 items-center">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center shrink-0" style={{ background: p.circleColor }}>
                        <div className="w-9 h-9 rounded-full border border-black/20" />
                      </div>
                      <div>
                        <h3 className="text-xl font-['Space_Grotesk'] font-bold tracking-wide">
                          {p.name} <span className="font-light text-white/60">{p.subtitle}</span>
                        </h3>
                        <p className="text-xs text-white/50 font-['Inter'] mt-0.5">
                          Starting at {formatPrice(p.basePrice)} · {p.sku}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="text-white/40 group-hover:text-white transition-colors" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
