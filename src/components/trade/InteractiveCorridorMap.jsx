import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import countries110m from 'world-atlas/countries-110m.json';

const VIEW_W = 720;
const VIEW_H = 340;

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
  const my = (from[1] + to[1]) / 2 - Math.min(54, dist * 0.24);
  return `M${from[0].toFixed(1)},${from[1].toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${to[0].toFixed(1)},${to[1].toFixed(1)}`;
}

/**
 * Institutional flat rectangular world map projected with d3-geo (geoEquirectangular)
 * and world-atlas countries-110m.json, featuring accurate [lon, lat] markers, a faint
 * Salem origin dot, dashed trade corridor arc, and a pulsing gold/ivory marker on the active market.
 */
export function InteractiveCorridorMap({
  origin,
  markets,
  selectedMarket,
  onSelectMarket,
}) {
  const shouldReduceMotion = useReducedMotion();

  const { projection, countryPaths, graticulePath } = useMemo(() => {
    // Keep bottom ~64px clear so southern markers sit cleanly above the label/coordinates row
    const proj = geoEquirectangular().fitExtent(
      [
        [10, 12],
        [VIEW_W - 10, VIEW_H - 64],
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

  const originPt = projection([origin.lng, origin.lat]);
  const selectedPt = selectedMarket
    ? projection([selectedMarket.lng, selectedMarket.lat])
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
        <radialGradient id="corridor-map-glow" cx="50%" cy="42%" r="65%">
          <stop offset="0%" stopColor="#173D2F" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#071510" stopOpacity="1" />
        </radialGradient>
      </defs>

      <rect width={VIEW_W} height={VIEW_H} fill="url(#corridor-map-glow)" />

      {/* Natural Earth Graticule */}
      {graticulePath && (
        <path
          d={graticulePath}
          fill="none"
          stroke="rgba(240, 212, 120, 0.08)"
          strokeWidth="0.65"
        />
      )}

      {/* World Countries (Natural Earth 110m) */}
      <g>
        {countryPaths.map((country) => (
          <path
            key={country.id}
            d={country.d}
            fill="#1A4233"
            stroke="rgba(240, 212, 120, 0.25)"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Dashed Curved Corridor Arc from Salem to Selected Market */}
      {arcPath && (
        <path
          d={arcPath}
          fill="none"
          stroke="rgba(240, 212, 120, 0.52)"
          strokeWidth="1.25"
          strokeDasharray="3.5 3.5"
        />
      )}

      {/* Faint Origin Dot at Salem, Tamil Nadu, India */}
      {originPt && (
        <g>
          <circle
            cx={originPt[0]}
            cy={originPt[1]}
            r="5.5"
            fill="rgba(250, 251, 248, 0.14)"
          />
          <circle
            cx={originPt[0]}
            cy={originPt[1]}
            r="2.6"
            fill="#FAFBF8"
            fillOpacity="0.75"
          />
        </g>
      )}

      {/* Non-Selected Trade Region Dots (muted & clickable) */}
      <g>
        {markets.map((market) => {
          if (selectedMarket && market.id === selectedMarket.id) return null;
          const pt = projection([market.lng, market.lat]);
          if (!pt) return null;
          return (
            <circle
              key={market.id}
              cx={pt[0]}
              cy={pt[1]}
              r="3"
              fill="rgba(250, 251, 248, 0.36)"
              stroke="rgba(10, 29, 22, 0.85)"
              strokeWidth="0.75"
              className={onSelectMarket ? 'cursor-pointer hover:fill-[#F0D478]' : ''}
              onClick={() => onSelectMarket && onSelectMarket(market)}
            >
              <title>{market.name}</title>
            </circle>
          );
        })}
      </g>

      {/* Active Country High-Contrast Blinking/Pulsing Gold Marker */}
      {selectedMarket && selectedPt && (
        <g>
          {!shouldReduceMotion && (
            <motion.circle
              key={`pulse-${selectedMarket.id}`}
              cx={selectedPt[0]}
              cy={selectedPt[1]}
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
            cx={selectedPt[0]}
            cy={selectedPt[1]}
            r="8.5"
            fill="rgba(240, 212, 120, 0.25)"
          />

          <motion.circle
            key={`dot-${selectedMarket.id}`}
            cx={selectedPt[0]}
            cy={selectedPt[1]}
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
