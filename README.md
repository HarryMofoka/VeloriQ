# VeloriQ — Super Luxury Smartwatches

An interactive 3D luxury smartwatch showcase and storefront built with **React 19**, **Three.js / React Three Fiber**, **GSAP ScrollTrigger**, **Lenis**, **TypeScript**, and **Tailwind CSS v4**.

## Features

- **Procedural 3D Smartwatch Engine:** Real-time procedural horology built in `WatchModel.tsx` using Three.js geometries, shared PBR `MeshPhysicalMaterial`s, dynamic canvas watch faces (throttled to ~15 FPS), and full GPU texture/material disposal on unmount.
- **Scroll-Driven Transitions:** Smooth Lenis scrolling coupled with GSAP `ScrollTrigger` morphs watch orientation, case/strap/accent materials, backdrop palette, and watch faces across 5 collections (`Luxury Gold`, `Sport Edition`, `Classic Silver`, `Tactical Olive`, and `Noir Titanium`).
- **Complete Offline-First Storefront:**
  - Persistent shopping bag (`localStorage`) with quantity steppers (`-`/`+`) and inline checkout creating tracked `VLQ-...` orders.
  - Real-time search modal with direct smooth-scroll navigation to each watch slide.
  - Offline account sign-in and live order history in the Account drawer.
  - Multi-currency pricing (`USD`, `ZAR`, `EUR`, `GBP`) with 6-hour cached FX lookup, timeout handling, and manual currency selection in the Menu drawer.
- **Accessible & Resilient:** Semantic `<button>` controls, ARIA dialog roles, `Escape`-to-close modals, `:focus-visible` indicators, `prefers-reduced-motion` support, and a `WebGLErrorBoundary` fallback.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server on port 3000 |
| `npm run lint` | Run strict TypeScript typecheck (`tsc --noEmit`) |
| `npm test` | Run automated Node test suite (`tests/veloriq.test.mjs`) |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run clean` | Remove `dist/` cross-platform |

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the module map, state flow, and rendering pipeline.

## License

[MIT](LICENSE)
