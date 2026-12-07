import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useUIState, uiActions } from '../lib/uiStore';
import { usePricing } from '../lib/usePricing';
import { X, User, LogOut } from 'lucide-react';

export function UserOverlay() {
  const { isUserOpen, user, orders } = useUIState();
  const { formatPrice } = usePricing();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isUserOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') uiActions.closeUser(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isUserOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    uiActions.signIn(name, email);
    setName('');
    setEmail('');
  };

  return (
    <AnimatePresence>
      {isUserOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={uiActions.closeUser}
            className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="VeloriQ Account and Orders"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed top-[90px] right-[20px] md:right-[80px] w-[calc(100vw-40px)] max-w-[360px] z-[1001] premium-panel p-7 rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] border border-white/10"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3 text-white/70">
                <User size={20} aria-hidden="true" />
                <span className="font-['Space_Grotesk'] tracking-widest uppercase text-sm font-bold">Account</span>
              </div>
              <button type="button" aria-label="Close account dialog" onClick={uiActions.closeUser} className="text-white/50 hover:text-white p-1">
                <X size={20} />
              </button>
            </div>

            {user ? (
              <div className="space-y-4">
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <p className="font-semibold text-sm">{user.name}</p>
                  <p className="text-xs text-white/50">{user.email}</p>
                </div>
                <button
                  type="button"
                  onClick={uiActions.signOut}
                  className="w-full py-2.5 border border-white/20 rounded-xl text-xs uppercase tracking-widest inline-flex items-center justify-center gap-2 hover:bg-white/10"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3" noValidate>
                <p className="text-xs text-white/60">Sign in or create a local VeloriQ Care profile to track orders.</p>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  aria-label="Full name"
                  className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-xl text-xs text-white placeholder-white/40"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  aria-label="Email address"
                  className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-xl text-xs text-white placeholder-white/40"
                />
                {error && <p role="alert" className="text-rose-400 text-xs">{error}</p>}
                <button
                  type="submit"
                  className="w-full bg-white text-black font-['Space_Grotesk'] tracking-widest uppercase font-bold text-xs py-3 rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Continue
                </button>
              </form>
            )}

            <div className="mt-6 pt-5 border-t border-white/10">
              <h4 className="text-xs font-['Space_Grotesk'] uppercase tracking-widest text-white/50 mb-3">
                Order Status ({orders.length})
              </h4>
              {orders.length === 0 ? (
                <p className="text-xs text-white/40">No orders placed yet.</p>
              ) : (
                <ul className="space-y-2 max-h-36 overflow-y-auto">
                  {orders.map((ord) => (
                    <li key={ord.id} className="p-2.5 bg-white/5 rounded-lg text-xs flex justify-between items-center">
                      <span><strong>{ord.id}</strong> · {ord.status}</span>
                      <span>{formatPrice(ord.totalUSD)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
