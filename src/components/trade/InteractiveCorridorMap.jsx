import { motion, useReducedMotion } from 'framer-motion';
import { CONTINENT_POLYGONS } from '../three/geoData';

const VIEW_W = 720;
const VIEW_H = 340;
const MAX_LAT = 85;
const LAT_SPAN = 143; // 85°N down to 58°S

function project(lat, lng) {
  const x = ((lng + 180) / 360) * VIEW_W;
  const y = ((MAX_LAT - lat) / LAT_SPAN) * VIEW_H;
  return { x, y };
}

function buildPolygonPath(coords) {
  if (!coords || coords.length === 0) return '';
  return (
    coords
      .map(([lng, lat], idx) => {
        const { x, y } = project(lat, lng);
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ') + ' Z'
  );
}

function buildTradeArc(from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2 - Math.min(54, dist * 0.24);
  return `M${from.x.toFixed(1)},${from.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${to.x.toFixed(1)},${to.y.toFixed(1)}`;
}

const CONTINENT_PATHS = CONTINENT_POLYGONS.map((poly) => ({
  id: poly.id,
  d: buildPolygonPath(poly.coords),
}));

const GRATICULE_LATS = [-30, 0, 30, 60];
const GRATICULE_LNGS = [-120, -60, 0, 60, 120];

/**
 * Institutional dark-forest, ivory, and gold equirectangular world map with a
 * faint origin dot at Salem, subtle trade markers, and a pulsing marker on the
 * active country.
 */
export function InteractiveCorridorMap({
  origin,
  markets,
  selectedMarket,
  onSelectMarket,
}) {
  const shouldReduceMotion = useReducedMotion();
  const originPt = project(origin.lat, origin.lng);
  const selectedPt = selectedMarket
    ? project(selectedMarket.lat, selectedMarket.lng)
    : originPt;
  const arcPath = selectedMarket ? buildTradeArc(originPt, selectedPt) : '';

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={`World map highlighting ${selectedMarket?.name || origin.name}`}
      className="h-full w-full select-none bg-[#0A1D16]"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="corridor-map-glow" cx="50%" cy="45%" r="65%">
          <stop offset="0%" stopColor="#173D2F" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#071510" stopOpacity="1" />
        </radialGradient>
      </defs>

      <rect width={VIEW_W} height={VIEW_H} fill="url(#corridor-map-glow)" />

      {/* Subtle Equirectangular Graticule Grid */}
      <g stroke="rgba(240, 212, 120, 0.08)" strokeWidth="0.7" fill="none">
        {GRATICULE_LATS.map((lat) => {
          const { y } = project(lat, 0);
          return <line key={`lat-${lat}`} x1="0" y1={y} x2={VIEW_W} y2={y} />;
        })}
        {GRATICULE_LNGS.map((lng) => {
          const { x } = project(0, lng);
          return <line key={`lng-${lng}`} x1={x} y1="0" x2={x} y2={VIEW_H} />;
        })}
      </g>

      {/* Continents */}
      <g>
        {CONTINENT_PATHS.map((poly) => (
          <path
            key={poly.id}
            d={poly.d}
            fill="#1A4233"
            stroke="rgba(240, 212, 120, 0.28)"
            strokeWidth="0.75"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Subtle Curved Trade Corridor Line from Salem to Active Country */}
      {arcPath && (
        <path
          d={arcPath}
          fill="none"
          stroke="rgba(240, 212, 120, 0.48)"
          strokeWidth="1.25"
          strokeDasharray="3.5 3.5"
        />
      )}

      {/* Faint Origin Marker at Salem, Tamil Nadu, India */}
      <g>
        <circle
          cx={originPt.x}
          cy={originPt.y}
          r="5.5"
          fill="rgba(250, 251, 248, 0.14)"
        />
        <circle
          cx={originPt.x}
          cy={originPt.y}
          r="2.6"
          fill="#FAFBF8"
          fillOpacity="0.7"
        />
      </g>

      {/* Non-Selected Trade Region Markers (subtle & clickable) */}
      <g>
        {markets.map((market) => {
          if (selectedMarket && market.id === selectedMarket.id) return null;
          const pt = project(market.lat, market.lng);
          return (
            <circle
              key={market.id}
              cx={pt.x}
              cy={pt.y}
              r="3"
              fill="rgba(250, 251, 248, 0.35)"
              stroke="rgba(16, 40, 32, 0.7)"
              strokeWidth="0.75"
              className={onSelectMarket ? 'cursor-pointer hover:fill-[#F0D478]' : ''}
              onClick={() => onSelectMarket && onSelectMarket(market)}
            >
              <title>{market.name}</title>
            </circle>
          );
        })}
      </g>

      {/* Selected Country Pulsing / Blinking Gold & Ivory Marker */}
      {selectedMarket && (
        <g>
          {!shouldReduceMotion && (
            <motion.circle
              key={`pulse-${selectedMarket.id}`}
              cx={selectedPt.x}
              cy={selectedPt.y}
              r="5"
              fill="none"
              stroke="#F0D478"
              strokeWidth="1.6"
              initial={{ scale: 1, opacity: 0.9 }}
              animate={{ scale: 3.1, opacity: 0 }}
              transition={{
                duration: 1.6,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center',
              }}
            />
          )}

          <circle
            cx={selectedPt.x}
            cy={selectedPt.y}
            r="8.5"
            fill="rgba(240, 212, 120, 0.24)"
          />

          <motion.circle
            key={`dot-${selectedMarket.id}`}
            cx={selectedPt.x}
            cy={selectedPt.y}
            r="4.5"
            fill="#F0D478"
            stroke="#FAFBF8"
            strokeWidth="1.4"
            animate={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: [1, 0.45, 1] }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        </g>
      )}
    </svg>
  );
}

export default InteractiveCorridorMap;
