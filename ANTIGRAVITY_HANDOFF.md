# Handoff
- `src/App.tsx` routes and home; `src/pages` shop, product, bag, checkout, booking.
- Animation: `experiences/EyeIntro.tsx` is a WebGL fragment shader driven by GSAP ScrollTrigger (`p` 0..1). Swap the shader for a rendered image sequence here.
- Three.js: `experiences/Hero3D.tsx` builds the sunglasses from curves. Replace `Glasses` with a GLB loader when a model is available.
- Data: `data/products.ts` (140 generated entries). Point `fetchProducts` at your API; detail, bag and wishlist still import `products` directly.
- State: `store/shop.ts`; only bag and wishlist are saved.
- Production hosting needs a rewrite of all paths to index.html.
- Virtual try-on: not built.
