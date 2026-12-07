import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useUIState, uiActions, scrollToProductIndex } from '../lib/uiStore';
import { products } from '../lib/data';
import { usePricing } from '../lib/usePricing';
import { X, ChevronRight } from 'lucide-react';

export function MenuDrawer() {
  const { isMenuOpen } = useUIState();
  const { currency, setCurrency } = usePricing();

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') uiActions.closeMenu(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isMenuOpen]);

  return (
    <AnimatePresence>
      {isMenuOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={uiActions.closeMenu}
            className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-md"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="VeloriQ Navigation Menu"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 24, stiffness: 200 }}
            className="fixed left-0 top-0 bottom-0 w-full max-w-[400px] z-[1001] premium-panel p-8 flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.8)] border-r border-white/5"
          >
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-2xl font-['Space_Grotesk'] font-bold tracking-[0.2em] uppercase italic">VeloriQ</h2>
              <button type="button" aria-label="Close navigation menu" onClick={uiActions.closeMenu} className="text-white/50 hover:text-white transition-colors p-1">
                <X size={24} />
              </button>
            </div>

            <nav className="flex flex-col gap-4 flex-1" aria-label="Watch collections">
              {products.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    uiActions.closeMenu();
                    scrollToProductIndex(idx);
                  }}
                  className="group w-full text-left flex items-center justify-between text-xl font-['Space_Grotesk'] font-medium tracking-wide border-b border-white/10 pb-3.5"
                >
                  <span className="group-hover:text-white/70 transition-colors">0{idx + 1} · {p.subtitle}</span>
                  <ChevronRight className="opacity-50 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
                </button>
              ))}
            </nav>

            <div className="mt-6 pt-6 border-t border-white/10 space-y-4">
              <label className="flex items-center justify-between text-xs uppercase tracking-widest text-white/60">
                <span>Currency</span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-white/10 border border-white/20 rounded px-2.5 py-1 text-white"
                >
                  <option value="USD" className="bg-black">USD ($)</option>
                  <option value="ZAR" className="bg-black">ZAR (R)</option>
                  <option value="EUR" className="bg-black">EUR (€)</option>
                  <option value="GBP" className="bg-black">GBP (£)</option>
                </select>
              </label>
              <div className="text-xs tracking-widest text-white/30 font-['Space_Grotesk']">
                © {new Date().getFullYear()} VELORIQ. ALL RIGHTS RESERVED.
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
