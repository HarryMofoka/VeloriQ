import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useUIState, uiActions } from '../lib/uiStore';
import { products } from '../lib/data';
import { usePricing } from '../lib/usePricing';
import { X, Trash2, Plus, Minus, CheckCircle2 } from 'lucide-react';

export function CartDrawer() {
  const { isCartOpen, cartItems, user } = useUIState();
  const { formatPrice } = usePricing();
  const [checkoutEmail, setCheckoutEmail] = useState(user?.email || '');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.email && !checkoutEmail) setCheckoutEmail(user.email);
  }, [user, checkoutEmail]);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') uiActions.closeCart(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCartOpen]);

  const total = cartItems.reduce((acc, item) => {
    const p = products.find((prod) => prod.id === item.productId);
    return acc + (p ? p.basePrice * item.quantity : 0);
  }, 0);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(checkoutEmail.trim())) {
      setError('Enter a valid email address for your order confirmation.');
      return;
    }
    setError('');
    const order = uiActions.placeOrder(checkoutEmail);
    setConfirmedOrderId(order.id);
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={uiActions.closeCart}
            className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Shopping Cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 24, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-[400px] z-[1001] premium-panel p-8 flex flex-col shadow-[0_0_60px_rgba(0,0,0,0.8)] border-l border-white/5"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-['Space_Grotesk'] font-bold tracking-wider">YOUR CART</h2>
              <button
                type="button"
                aria-label="Close cart"
                onClick={() => { setConfirmedOrderId(null); uiActions.closeCart(); }}
                className="text-white/50 hover:text-white transition-colors p-1"
              >
                <X size={24} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar flex flex-col gap-5">
              {confirmedOrderId ? (
                <div role="status" aria-live="polite" className="p-6 bg-emerald-950/50 border border-emerald-500/30 rounded-2xl text-center space-y-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <h3 className="font-['Space_Grotesk'] font-bold text-lg">Order Confirmed</h3>
                  <p className="text-xs text-white/70">Reference: <strong>{confirmedOrderId}</strong></p>
                  <button
                    type="button"
                    onClick={() => { setConfirmedOrderId(null); uiActions.closeCart(); }}
                    className="mt-2 px-5 py-2.5 bg-white text-black rounded-full text-xs font-bold uppercase tracking-wider"
                  >
                    Continue Browsing
                  </button>
                </div>
              ) : cartItems.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-white/40 font-['Space_Grotesk'] tracking-widest text-sm">
                  YOUR CART IS EMPTY
                </div>
              ) : (
                cartItems.map((item) => {
                  const p = products.find((prod) => prod.id === item.productId);
                  if (!p) return null;
                  return (
                    <div key={item.productId} className="flex gap-4 items-center bg-white/5 p-4 rounded-xl border border-white/5">
                      <div className="w-14 h-14 rounded-full flex items-center justify-center shrink-0" style={{ background: p.circleColor }}>
                        <div className="w-10 h-10 rounded-full border border-black/20" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-['Space_Grotesk'] font-bold tracking-wide">{p.name}</h3>
                        <p className="text-white/50 text-xs tracking-wider uppercase">{p.subtitle} · {p.sku}</p>
                        <div className="text-sm font-['Inter'] mt-1">{formatPrice(p.basePrice * item.quantity)}</div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${p.subtitle}`}
                            onClick={() => uiActions.updateQuantity(item.productId, -1)}
                            className="p-1 bg-white/10 hover:bg-white/20 rounded"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="text-xs font-mono w-5 text-center">{item.quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${p.subtitle}`}
                            onClick={() => uiActions.updateQuantity(item.productId, 1)}
                            className="p-1 bg-white/10 hover:bg-white/20 rounded"
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${p.subtitle} from cart`}
                        onClick={() => uiActions.removeFromCart(item.productId)}
                        className="text-white/40 hover:text-red-400 transition-colors p-2"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {cartItems.length > 0 && !confirmedOrderId && (
              <form onSubmit={handleCheckout} className="mt-6 pt-5 border-t border-white/10 shrink-0 space-y-3" noValidate>
                <div className="flex justify-between items-center">
                  <span className="font-['Space_Grotesk'] tracking-widest text-sm text-white/50 uppercase">Total Estimate</span>
                  <span className="font-bold text-xl">{formatPrice(total)}</span>
                </div>
                <label className="block">
                  <span className="sr-only">Order confirmation email</span>
                  <input
                    type="email"
                    required
                    value={checkoutEmail}
                    onChange={(e) => setCheckoutEmail(e.target.value)}
                    placeholder="Confirmation email (you@example.com)"
                    className="w-full px-3.5 py-2.5 bg-white/10 border border-white/20 rounded-xl text-xs text-white placeholder-white/40"
                  />
                </label>
                {error && <p role="alert" className="text-rose-400 text-xs">{error}</p>}
                <button
                  type="submit"
                  className="w-full bg-white text-black font-['Space_Grotesk'] tracking-widest uppercase font-bold text-sm py-3.5 rounded-full hover:bg-gray-200 transition-colors"
                >
                  Confirm Order
                </button>
              </form>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
