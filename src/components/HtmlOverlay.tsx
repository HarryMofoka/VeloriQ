import React, { useRef, useEffect } from 'react';
import { products } from '../lib/data';
import { watchState } from '../lib/store';
import { usePricing } from '../lib/usePricing';
import { scrollToProductIndex, uiActions, useUIState } from '../lib/uiStore';
import { ShoppingCart, User, Search, Menu } from 'lucide-react';

export function HtmlOverlay({ activeSection }: { activeSection: number }) {
  const { formatPrice } = usePricing();
  const { cartItems } = useUIState();
  const cursorRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const cutoutLeftRef = useRef<HTMLDivElement>(null);
  const cutoutRightRef = useRef<HTMLDivElement>(null);

  // Cursor follow
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate(${e.clientX - 180}px, ${e.clientY - 180}px)`;
      }
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Sync backdrop + cutout colors with watchState via RAF
  useEffect(() => {
    let raf: number;
    const sync = () => {
      const isMobile = window.innerWidth <= 768;
      const hex = '#' + watchState.colors.backdrop.getHexString();
      if (backdropRef.current) backdropRef.current.style.backgroundColor = hex;
      if (cutoutLeftRef.current) cutoutLeftRef.current.style.backgroundColor = hex;
      if (cutoutRightRef.current) cutoutRightRef.current.style.backgroundColor = hex;

      const rawStep = watchState.progress * (products.length - 1);
      const slides = document.querySelectorAll('.content-slide');

      slides.forEach((slide, i) => {
        const el = slide as HTMLElement;
        const dist = rawStep - i;
        const absDist = Math.abs(dist);
        
        // Opacity drops to 0 when sliding away by 40% of the interval
        // That guarantees a dead-zone between 0.4 and 0.6 where text is entirely hidden
        let opacity = 0;
        if (absDist < 0.4) {
          opacity = 1 - (absDist / 0.4);
          // Ease it using sine for a smoother fade
          opacity = Math.sin(opacity * (Math.PI / 2));
        }

        // Float up/down directionably
        const yOffset = -dist * 60;

        if (opacity > 0) {
          el.style.opacity = opacity.toString();
          el.style.transform = isMobile 
            ? `translateY(${yOffset}px)`
            : `translateY(calc(-50% + ${yOffset}px))`;
          el.style.pointerEvents = opacity > 0.8 ? 'auto' : 'none';
          el.style.visibility = 'visible';
        } else {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          el.style.visibility = 'hidden';
        }
      });

      raf = requestAnimationFrame(sync);
    };
    raf = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(raf);
  }, []);

  const activeSide = products[activeSection]?.watchSide || 'left';

  return (
    <>
      {/* ── Layer 0: Colored backdrop ─────────────── */}
      <div ref={backdropRef} className="backdrop-layer" />

      {/* ── Layer 1: Dark textured panel ──────────── */}
      <div className="dark-panel" />

      {/* ── Layer 2: Concave cutouts ──────────────── */}
      <div ref={cutoutLeftRef} className="cutout-left" />
      <div ref={cutoutRightRef} className="cutout-right" />

      {/* ── Cursor glow ──────────────────────────── */}
      <div ref={cursorRef} className="cursor-blob" />

      {/* ── Header ───────────────────────────────── */}
      <header className="site-header" id="site-header">
        <div className="brand-group">
          <button
            type="button"
            onClick={uiActions.toggleMenu}
            aria-label="Open navigation menu"
            className="hamburger bg-transparent border-0 p-1 cursor-pointer hover:scale-110 transition-transform"
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <h1>VeloriQ</h1>
        </div>
        <nav className="nav-links" aria-label="Collection categories">
          <button
            type="button"
            onClick={() => scrollToProductIndex(0)}
            className={activeSection <= 2 ? 'active' : ''}
          >
            Men
          </button>
          <button
            type="button"
            onClick={() => scrollToProductIndex(3)}
            className={activeSection >= 3 ? 'active' : ''}
          >
            Women
          </button>
        </nav>
        <div className="header-actions">
          <button
            type="button"
            onClick={uiActions.toggleSearch}
            aria-label="Search watches"
            className="bg-transparent border-0 p-1 cursor-pointer hover:scale-110 transition-transform"
          >
            <Search size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={uiActions.toggleUser}
            aria-label="Account and orders"
            className="bg-transparent border-0 p-1 cursor-pointer hover:scale-110 transition-transform"
          >
            <User size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={uiActions.toggleCart}
            aria-label={`Open shopping bag (${cartItems.reduce((acc, i) => acc + i.quantity, 0)} items)`}
            className="relative bg-transparent border-0 p-1 cursor-pointer hover:scale-110 transition-transform"
          >
            <ShoppingCart size={18} aria-hidden="true" />
            {cartItems.length > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-2 -right-2 bg-white text-black text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold"
              >
                {cartItems.reduce((acc, i) => acc + i.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ── Step indicators (left) ───────────────── */}
      <nav className="step-nav" id="step-nav" aria-label="Watch collection sections">
        {products.map((p, i) => (
          <button
            type="button"
            key={p.id}
            onClick={() => scrollToProductIndex(i)}
            aria-label={`Jump to ${p.name} ${p.subtitle}`}
            aria-current={i === activeSection ? 'step' : undefined}
            className={`step-entry bg-transparent border-0 text-left ${i === activeSection ? 'active' : 'inactive'}`}
          >
            <span className="step-num">0{i + 1}</span>
            {i === activeSection && <div className="step-strike" aria-hidden="true" />}
          </button>
        ))}
      </nav>

      {/* ── Content slides ───────────────────────── */}
      {products.map((p) => {
        // Content goes on opposite side from the watch
        const contentSide = p.watchSide === 'left' ? 'content-right' : 'content-left';
        return (
          <section
            key={p.id}
            aria-label={`${p.name} ${p.subtitle}`}
            className={`content-slide ${contentSide}`}
          >
            <div className="sw-label">
              <div className="vline" />
              <span>Smart Watch &middot; {p.sku}</span>
            </div>

            <h2 className="watch-title" id={`watch-title-${p.id}`}>
              {p.name}
              <br />
              <span className="thin">{p.subtitle}</span>
            </h2>

            <p className="watch-desc">{p.description}</p>
            <p className="text-[11px] uppercase tracking-[0.16em] text-white/50 mb-5">
              {p.specs}
            </p>

            <button
              type="button"
              className="cta-btn"
              id={`cta-btn-${p.id}`}
              onClick={() => uiActions.addToCart(p.id)}
            >
              Add to cart — {formatPrice(p.basePrice)}
            </button>
          </section>
        );
      })}

      {/* ── WATCH watermark (right edge) ─────────── */}
      <div className="watch-watermark" aria-hidden="true">WATCH</div>

      {/* ── Social links (bottom left) ───────────── */}
      <footer className="social-links" id="social-links">
        <a
          href="https://www.facebook.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="VeloriQ on Facebook"
        >
          f
        </a>
        <a
          href="https://x.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="VeloriQ on X"
        >
          x
        </a>
        <a
          href="https://www.instagram.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="VeloriQ on Instagram"
        >
          ig
        </a>
      </footer>

      {/* ── Scroll indicator (bottom right) ──────── */}
      <div className="scroll-indicator">
        <div className="line" />
      </div>

      {/* ── Scroll spacer sections (invisible) ───── */}
      <div className="scroll-space">
        {products.map((p) => (
          <div key={p.id} className="page" />
        ))}
      </div>
    </>
  );
}
