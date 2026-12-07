# VeloriQ Architecture

## Overview

VeloriQ is a scroll-driven 3D luxury smartwatch showcase and offline-capable storefront built with **React 19**, **TypeScript (strict mode)**, **Vite 6**, **Three.js / React Three Fiber**, **GSAP + ScrollTrigger**, **Lenis**, and **Tailwind CSS v4**.

## Module Map

| Path | Responsibility |
| --- | --- |
| `src/App.tsx` | Initializes Lenis smooth scrolling, reactive `isMobile` resize listener, and GSAP `ScrollTrigger` timeline interpolating `watchState` across all 5 watch collections. |
| `src/lib/data.ts` | Product catalog (`products`) with 3D material/lighting palettes, SKUs, stock status, specs, and face styles. |
| `src/lib/store.ts` | Mutable animation state (`watchState`) read inside `useFrame` and `requestAnimationFrame` without triggering React re-renders. |
| `src/lib/uiStore.ts` | Reactive storefront state (`cartItems`, `orders`, `user`, modal/drawer visibility) persisted in `localStorage`, plus `scrollToProductIndex` smooth section navigation. |
| `src/lib/usePricing.ts` | Multi-currency formatter (`USD`, `ZAR`, `EUR`, `GBP`) with 6-hour `localStorage` TTL caching, `AbortController` timeout, response validation, and manual currency override. |
| `src/components/CanvasContainer.tsx` | React Three Fiber `<Canvas>` host wrapped in `WebGLErrorBoundary` for graceful fallback on devices without WebGL. |
| `src/components/WatchModel.tsx` | Procedural 3D smartwatch built from Three.js geometries, shared `MeshPhysicalMaterial` instances, canvas-rendered watch faces throttled to ~15 FPS, and full GPU resource disposal on unmount. |
| `src/components/HtmlOverlay.tsx` | Semantic HUD layer: header navigation, clickable step indicators, product slides with specs & SKU, and social links. |
| `src/components/CartDrawer.tsx` | Persistent shopping bag with quantity steppers (`-`/`+`), live total calculation, and inline checkout generating `VLQ-...` order records. |
| `src/components/SearchModal.tsx` | Instant catalog search using `usePricing().formatPrice` and direct smooth scrolling to selected watches. |
| `src/components/UserOverlay.tsx` | Offline account sign-in/profile management and live order history viewer. |
| `src/components/MenuDrawer.tsx` | Collection navigation drawer with manual currency switcher. |

## State & Rendering Flow

1. **Scroll -> 3D & Backdrop:** Lenis feeds scroll updates to GSAP `ScrollTrigger`, which writes normalized progress and interpolated colors into `watchState`. `WatchModel` (`useFrame`) and `HtmlOverlay` (`requestAnimationFrame`) read `watchState` directly for 60 FPS motion.
2. **Storefront Actions:** Clicking `Add to cart`, adjusting quantities, placing an order, or signing in updates `uiStore`, which notifies subscribed React components and persists state to `localStorage`.
3. **Offline Resilience:** Currency detection falls back cleanly to `USD` (or user-selected currency) when offline or when geolocation/FX endpoints are unreachable.
