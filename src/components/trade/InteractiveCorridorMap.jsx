import { useCallback, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { feature } from 'topojson-client';
import countries110m from 'world-atlas/countries-110m.json';

const VIEW_W = 720;
const VIEW_H = 380;

const COUNTRIES_GEO = (() => {
  const collection = feature(countries110m, countries110m.objects.countries);
  return {
    type: 'FeatureCollection',
    features: collection.features.filter(
      (f) => f.id !== '010' && f.properties?.name !== 'Antarctica'
    ),
  };
})();

function buildTradeArc(from, to) {
  if (!from || !to) return '';
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const dist = Math.hypot(dx, dy);
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2 - Math.min(58, dist * 0.25);
  return `M${from[0].toFixed(1)},${from[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${to[0].toFixed(1)},${to[1].toFixed(1)}`;
}

function formatCoord(value, pos, neg) {
  return `${Math.abs(value).toFixed(2)}° ${value >= 0 ? pos : neg}`;
}

/**
 * Refined, flat rectangular world map projected with d3-geo (geoEquirectangular)
 * and world-atlas countries-110m.json, featuring muted sage continents on warm-white,
 * geographical grid lines, animated dotted gold trade routes from Salem, pulsing
 * active markers, and optional zoom/pan controls.
 */
export function InteractiveCorridorMap({
  origin,
  markets,
  selectedMarket,
  onSelectMarket,
}) {
  const shouldReduceMotion = useReducedMotion();
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const { projection, countryPaths, graticulePath } = useMemo(() => {
    const proj = geoEquirectangular().fitExtent(
      [
        [10, 14],
        [VIEW_W - 10, VIEW_H - 44],
      ],
      COUNTRIES_GEO
    );
    const pathGen = geoPath(proj);
    return {
      projection: proj,
      countryPaths: COUNTRIES_GEO.features.map((f, idx) => ({
        id: f.id || `country-${idx}`,
        d: pathGen(f) || '',
      })),
      graticulePath: pathGen(geoGraticule10()) || '',
    };
  }, []);

  const clampPan = useCallback((nx, ny, z) => {
    const maxOffsetX = (VIEW_W * (z - 1)) / (2 * z);
    const maxOffsetY = (VIEW_H * (z - 1)) / (2 * z);
    return {
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, nx)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, ny)),
    };
  }, []);

  const handleZoomIn = () => {
    setZoom((prev) => {
      const next = Math.min(2.4, +(prev + 0.35).toFixed(2));
      setPan((p) => clampPan(p.x, p.y, next));
      return next;
    });
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(1, +(prev - 0.35).toFixed(2));
      setPan((p) => (next === 1 ? { x: 0, y: 0 } : clampPan(p.x, p.y, next)));
      return next;
    });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handlePointerDown = (e) => {
    if (zoom <= 1 || e.button !== 0) return;
    panRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!panRef.current.active) return;
    const dx = (e.clientX - panRef.current.startX) / zoom;
    const dy = (e.clientY - panRef.current.startY) / zoom;
    setPan(clampPan(panRef.current.originX + dx, panRef.current.originY + dy, zoom));
  };

  const handlePointerUp = (e) => {
    if (!panRef.current.active) return;
    panRef.current.active = false;
    setIsPanning(false);
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const originPt = projection([origin.lng, origin.lat]);
  const selectedPt = selectedMarket
    ? projection([selectedMarket.lng, selectedMarket.lat])
    : originPt;
  const arcPath = selectedMarket ? buildTradeArc(originPt, selectedPt) : '';

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: shouldReduceMotion ? 0.01 : 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full overflow-hidden rounded-2xl border border-borderSoft bg-ivory shadow-sm"
    >
      {/* Subtle Zoom Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-sm border border-borderSoft p-1 shadow-sm">
        <button
          type="button"
          onClick={handleZoomIn}
          disabled={zoom >= 2.4}
          aria-label="Zoom in map"
          className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-full text-deep hover:bg-mist disabled:opacity-40 transition-colors"
        >
          <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          disabled={zoom <= 1}
          aria-label="Zoom out map"
          className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-full text-deep hover:bg-mist disabled:opacity-40 transition-colors"
        >
          <Minus className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
        </button>
        {zoom > 1 && (
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset map view"
            className="inline-flex h-9 w-9 sm:h-7 sm:w-7 items-center justify-center rounded-full text-forest hover:bg-mist transition-colors"
          >
            <RotateCcw className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`World map highlighting ${selectedMarket?.name || origin.name}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        style={{ touchAction: zoom > 1 ? 'none' : 'pan-y' }}
        className={`block w-full aspect-[16/10] sm:aspect-[16/10] select-none bg-[#F8FAF7] ${
          zoom > 1 ? (isPanning ? 'cursor-grabbing' : 'cursor-grab') : ''
        }`}
        preserveAspectRatio="xMidYMid meet"
      >
        <g
          transform={`translate(${VIEW_W / 2}, ${VIEW_H / 2}) scale(${zoom}) translate(${-VIEW_W / 2 + pan.x}, ${-VIEW_H / 2 + pan.y})`}
        >
          {/* Subtle Geographical Grid Lines */}
          {graticulePath && (
            <path
              d={graticulePath}
              fill="none"
              stroke="rgba(27, 67, 54, 0.085)"
              strokeWidth={0.65 / zoom}
            />
          )}

          {/* World Countries (Muted Sage-Green + Crisp Boundaries) */}
          <g>
            {countryPaths.map((country) => (
              <path
                key={country.id}
                d={country.d}
                fill="#C4D3CA"
                stroke="rgba(16, 40, 32, 0.28)"
                strokeWidth={0.65 / zoom}
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Animated Dotted Gold Trade Route from Salem, India */}
          {arcPath && (
            <motion.path
              key={`arc-${selectedMarket?.id || 'origin'}`}
              d={arcPath}
              fill="none"
              stroke="#9B7218"
              strokeOpacity="0.72"
              strokeWidth={1.6 / zoom}
              strokeDasharray="4 4"
              initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.7, ease: [0.22, 1, 0.36, 1] }}
            />
          )}

          {/* Origin Marker: Salem, Tamil Nadu, India */}
          {originPt && (
            <g transform={`translate(${originPt[0].toFixed(2)}, ${originPt[1].toFixed(2)})`}>
              <circle
                cx={0}
                cy={0}
                r={6.5 / zoom}
                fill="rgba(16, 40, 32, 0.14)"
              />
              <circle
                cx={0}
                cy={0}
                r={3.5 / zoom}
                fill="#102820"
                stroke="#F0D478"
                strokeWidth={1.2 / zoom}
              />
              <text
                x={8 / zoom}
                y={3 / zoom}
                fontSize={8.5 / zoom}
                fontWeight="700"
                fill="#102820"
                letterSpacing="0.08em"
              >
                INDIA
              </text>
            </g>
          )}

          {/* Inactive Destination Markers (Muted Gold, Clickable) */}
          <g>
            {markets.map((market) => {
              if (selectedMarket && market.id === selectedMarket.id) return null;
              const pt = projection([market.lng, market.lat]);
              if (!pt) return null;
              return (
                <g
                  key={market.id}
                  className={onSelectMarket ? 'cursor-pointer' : ''}
                  onClick={() => onSelectMarket && onSelectMarket(market)}
                >
                  <circle
                    cx={pt[0]}
                    cy={pt[1]}
                    r={11 / zoom}
                    fill="transparent"
                  />
                  <circle
                    cx={pt[0]}
                    cy={pt[1]}
                    r={3.5 / zoom}
                    fill="rgba(155, 114, 24, 0.48)"
                    stroke="rgba(255, 255, 255, 0.9)"
                    strokeWidth={0.8 / zoom}
                  >
                    <title>{market.name}</title>
                  </circle>
                </g>
              );
            })}
          </g>

          {/* Active Country Pulsing / Blinking Gold Marker (anchored strictly in place) */}
          {selectedMarket && selectedPt && (
            <g
              key={selectedMarket.id}
              transform={`translate(${selectedPt[0].toFixed(2)}, ${selectedPt[1].toFixed(2)})`}
            >
              {!shouldReduceMotion && (
                <motion.circle
                  cx={0}
                  cy={0}
                  r={5.5 / zoom}
                  fill="none"
                  stroke="#9B7218"
                  strokeWidth={1.7 / zoom}
                  initial={{ scale: 1, opacity: 0.85 }}
                  animate={{ scale: 3.1, opacity: 0 }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: 'easeOut',
                  }}
                  style={{ transformOrigin: '0px 0px' }}
                />
              )}

              <circle
                cx={0}
                cy={0}
                r={9 / zoom}
                fill="rgba(212, 175, 55, 0.25)"
              />

              <motion.circle
                cx={0}
                cy={0}
                r={4.8 / zoom}
                fill="#D4AF37"
                stroke="#102820"
                strokeWidth={1.5 / zoom}
                initial={{ opacity: 1 }}
                animate={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: [1, 0.4, 1] }
                }
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { duration: 1.35, repeat: Infinity, ease: 'easeInOut' }
                }
              />
            </g>
          )}
        </g>
      </svg>

      {/* Clean Compact Active Corridor Bar */}
      {selectedMarket && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-borderSoft bg-white/95 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="h-2 w-2 rounded-full bg-[#D4AF37] ring-2 ring-[#9B7218]/25 shrink-0"
              aria-hidden="true"
            />
            <span className="font-bold text-deep truncate">
              {selectedMarket.name}
            </span>
            <span className="text-muted truncate hidden sm:inline">
              &bull; {selectedMarket.focus}
            </span>
          </div>
          <span className="font-mono text-forest font-semibold whitespace-nowrap">
            {formatCoord(selectedMarket.lat, 'N', 'S')},{' '}
            {formatCoord(selectedMarket.lng, 'E', 'W')}
          </span>
        </div>
      )}
    </motion.div>
  );
}

export default InteractiveCorridorMap;
