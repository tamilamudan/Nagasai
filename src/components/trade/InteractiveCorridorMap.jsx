import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { geoEquirectangular, geoGraticule10, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import countries110m from 'world-atlas/countries-110m.json';

const VIEW_W = 720;
const VIEW_H = 360;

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
 * Borderless, transparent-background flat rectangular world map projected with
 * d3-geo (geoEquirectangular) and world-atlas countries-110m.json, rendering muted
 * sage continents, a faint Salem origin dot, a dashed route arc, and an anchored
 * blinking/pulsing gold marker at the active country's [lon, lat].
 */
export function InteractiveCorridorMap({
  origin,
  markets,
  selectedMarket,
  onSelectMarket,
}) {
  const shouldReduceMotion = useReducedMotion();

  const { projection, countryPaths, graticulePath } = useMemo(() => {
    const proj = geoEquirectangular().fitExtent(
      [
        [8, 12],
        [VIEW_W - 8, VIEW_H - 12],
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
      className="h-full w-full select-none bg-transparent"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Subtle Equirectangular Graticule */}
      {graticulePath && (
        <path
          d={graticulePath}
          fill="none"
          stroke="rgba(27, 67, 54, 0.08)"
          strokeWidth="0.65"
        />
      )}

      {/* World Continents in Muted Sage/Forest Green */}
      <g>
        {countryPaths.map((country) => (
          <path
            key={country.id}
            d={country.d}
            fill="#C7D4CC"
            stroke="rgba(27, 67, 54, 0.25)"
            strokeWidth="0.6"
            strokeLinejoin="round"
          />
        ))}
      </g>

      {/* Dashed Trade Corridor Arc from Salem to Active Market */}
      {arcPath && (
        <path
          d={arcPath}
          fill="none"
          stroke="#9B7218"
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeDasharray="4 4"
        />
      )}

      {/* Faint Origin Dot at Salem, Tamil Nadu, India */}
      {originPt && (
        <g>
          <circle
            cx={originPt[0]}
            cy={originPt[1]}
            r="5.5"
            fill="rgba(16, 40, 32, 0.14)"
          />
          <circle
            cx={originPt[0]}
            cy={originPt[1]}
            r="2.8"
            fill="#102820"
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
              fill="rgba(27, 67, 54, 0.35)"
              stroke="rgba(255, 255, 255, 0.85)"
              strokeWidth="0.75"
              className={onSelectMarket ? 'cursor-pointer hover:fill-[#9B7218]' : ''}
              onClick={() => onSelectMarket && onSelectMarket(market)}
            >
              <title>{market.name}</title>
            </circle>
          );
        })}
      </g>

      {/* Active Country Glowing Blinking/Pulsing Gold Marker (anchored strictly in place) */}
      {selectedMarket && selectedPt && (
        <g
          key={selectedMarket.id}
          transform={`translate(${selectedPt[0].toFixed(2)}, ${selectedPt[1].toFixed(2)})`}
        >
          {!shouldReduceMotion && (
            <motion.circle
              cx={0}
              cy={0}
              r="5.5"
              fill="none"
              stroke="#9B7218"
              strokeWidth="1.75"
              initial={{ scale: 1, opacity: 0.85 }}
              animate={{ scale: 3.2, opacity: 0 }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeOut',
              }}
              style={{
                transformOrigin: '0px 0px',
              }}
            />
          )}

          <circle
            cx={0}
            cy={0}
            r="9"
            fill="rgba(212, 175, 55, 0.24)"
          />

          <motion.circle
            cx={0}
            cy={0}
            r="4.8"
            fill="#D4AF37"
            stroke="#102820"
            strokeWidth="1.5"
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
    </svg>
  );
}

export default InteractiveCorridorMap;
