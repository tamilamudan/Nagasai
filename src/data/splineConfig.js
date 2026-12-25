/**
 * Central configuration for optional hosted or self-hosted Spline (.splinecode) 3D scenes.
 *
 * To activate a custom Spline Studio scene on any stage:
 * 1. In Spline Editor -> Export -> Code Export -> Play Settings:
 *    - Enable "Hide Background"
 *    - Set Geometry Quality to "Performance"
 *    - Disable "Page Scroll", "Zoom", and "Pan" unless explicitly needed
 *    - Click "Promote to Production"
 * 2. Paste the `https://prod.spline.design/.../scene.splinecode` URL (or self-hosted `/scenes/*.splinecode`)
 *    into the matching environment variable (`VITE_SPLINE_*`) or directly below.
 *
 * When a URL is empty, each stage automatically renders its custom interactive Three.js 3D experience.
 */
export const splineConfig = {
  heroSceneUrl: import.meta.env.VITE_SPLINE_HERO_URL || '',
  commoditySceneUrl: import.meta.env.VITE_SPLINE_COMMODITY_URL || '',
  heritageSceneUrl: import.meta.env.VITE_SPLINE_HERITAGE_URL || '',
  logisticsSceneUrl: import.meta.env.VITE_SPLINE_LOGISTICS_URL || '',
};
