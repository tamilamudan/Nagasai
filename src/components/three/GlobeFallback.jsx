import React, { useMemo, useState } from 'react';
import {
  CONTINENT_POLYGONS,
  getNormalizedTradeMarkets,
} from './geoData';

const SVG_WIDTH = 1000;
const SVG_HEIGHT = 520;
const DEG2RAD = Math.PI / 180;

// Hero orthographic globe parameters (centered on Indian Ocean / Salem)
const HERO_SIZE = 600;
const HERO_CX = 300;
const HERO_CY = 300;
const HERO_R = 216;
const HERO_LAT0 = 14 * DEG2RAD;
const HERO_LNG0 = 76 * DEG2RAD;

function projectToSvg(lat, lng) {
  const x = 30 + ((lng + 180) / 360) * 940;
  const y = 26 + ((86 - lat) / 146) * 468;
  return { x, y };
}

function projectToOrtho(lat, lng, radius = HERO_R) {
  const phi = lat * DEG2RAD;
  const lam = lng * DEG2RAD;
  const dLam = lam - HERO_LNG0;

  const cosC =
    Math.sin(HERO_LAT0) * Math.sin(phi) +
    Math.cos(HERO_LAT0) * Math.cos(phi) * Math.cos(dLam);

  let dx = Math.cos(phi) * Math.sin(dLam);
  let dy = -(
    Math.cos(HERO_LAT0) * Math.sin(phi) -
    Math.sin(HERO_LAT0) * Math.cos(phi) * Math.cos(dLam)
  );

  // Clamp far-hemisphere vertices smoothly onto the sphere horizon limb
  if (cosC < 0) {
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
  }

  return {
    x: HERO_CX + radius * dx,
    y: HERO_CY + radius * dy,
    visible: cosC >= -0.05,
  };
}

function buildPolygonPath(coords) {
  if (!coords || coords.length === 0) return '';
  return (
    coords
      .map(([lng, lat], idx) => {
        const { x, y } = projectToSvg(lat, lng);
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ') + ' Z'
  );
}

function buildOrthoPolygonPath(coords) {
  if (!coords || coords.length === 0) return '';
  let anyVisible = false;
  const segments = coords.map(([lng, lat], idx) => {
    const pt = projectToOrtho(lat, lng);
    if (pt.visible) anyVisible = true;
    return `${idx === 0 ? 'M' : 'L'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
  });
  return anyVisible ? `${segments.join(' ')} Z` : '';
}

function buildArcPath(fromPt, toPt) {
  const mx = (fromPt.x + toPt.x) / 2;
  const my = (fromPt.y + toPt.y) / 2;
  const dx = toPt.x - fromPt.x;
  const dy = toPt.y - fromPt.y;
  const dist = Math.hypot(dx, dy);
  const arch = Math.min(115, Math.max(22, dist * 0.28));
  const cx = mx;
  const cy = Math.max(16, my - arch);
  return `M${fromPt.x.toFixed(1)},${fromPt.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${toPt.x.toFixed(1)},${toPt.y.toFixed(1)}`;
}

function buildOrthoArcPath(fromPt, toPt) {
  const mx = (fromPt.x + toPt.x) / 2;
  const my = (fromPt.y + toPt.y) / 2;
  const vx = mx - HERO_CX;
  const vy = my - HERO_CY;
  const len = Math.hypot(vx, vy) || 1;
  const dist = Math.hypot(toPt.x - fromPt.x, toPt.y - fromPt.y);
  const lift = Math.min(68, Math.max(18, dist * 0.34));
  const cx = mx + (vx / len) * lift;
  const cy = my + (vy / len) * lift - lift * 0.22;
  return `M${fromPt.x.toFixed(1)},${fromPt.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${toPt.x.toFixed(1)},${toPt.y.toFixed(1)}`;
}

function HeroGlobeSvg({ activeFilter = 'all', className = '' }) {
  const showExports = activeFilter === 'all' || activeFilter === 'export';
  const showImports = activeFilter === 'all' || activeFilter === 'import';

  const { origin, exportMarkets, importSourcing } = useMemo(
    () => getNormalizedTradeMarkets(activeFilter),
    [activeFilter]
  );

  const orthoContinents = useMemo(
    () =>
      CONTINENT_POLYGONS.map((poly) => ({
        id: poly.id,
        d: buildOrthoPolygonPath(poly.coords),
      })).filter((p) => p.d),
    []
  );

  const graticulePaths = useMemo(() => {
    const paths = [];
    // Latitude parallels
    [-40, -20, 0, 20, 40, 60].forEach((lat) => {
      const pts = [];
      for (let lng = -180; lng <= 180; lng += 6) {
        const pt = projectToOrtho(lat, lng);
        if (pt.visible) pts.push(pt);
      }
      if (pts.length > 1) {
        paths.push({
          key: `lat-${lat}`,
          d: pts
            .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
            .join(' '),
        });
      }
    });
    // Longitude meridians
    [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180].forEach((lng) => {
      const pts = [];
      for (let lat = -84; lat <= 84; lat += 6) {
        const pt = projectToOrtho(lat, lng);
        if (pt.visible) pts.push(pt);
      }
      if (pts.length > 1) {
        paths.push({
          key: `lng-${lng}`,
          d: pts
            .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
            .join(' '),
        });
      }
    });
    return paths;
  }, []);

  const originPt = useMemo(
    () => projectToOrtho(origin.lat, origin.lng),
    [origin.lat, origin.lng]
  );

  return (
    <div
      className={`relative flex items-center justify-center w-full h-full bg-transparent select-none ${className}`}
      role="img"
      aria-label="Architectural 3D-style globe illustrating Nagasai global agricultural trade corridors from Salem, India"
    >
      <svg
        viewBox={`0 0 ${HERO_SIZE} ${HERO_SIZE}`}
        className="w-full h-full max-w-[500px] max-h-[500px] overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="heroGlobeSphereGrad" cx="38%" cy="34%" r="68%">
            <stop offset="0%" stopColor="#1B5A47" />
            <stop offset="45%" stopColor="#10352B" />
            <stop offset="82%" stopColor="#0B281F" />
            <stop offset="100%" stopColor="#071B14" />
          </radialGradient>
          <radialGradient id="heroOuterHalo" cx="50%" cy="50%" r="50%">
            <stop offset="72%" stopColor="#C9A44C" stopOpacity="0.18" />
            <stop offset="88%" stopColor="#10352B" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#10352B" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="heroSalemBeacon" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F3D684" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#C9A44C" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#C9A44C" stopOpacity="0" />
          </radialGradient>
          <clipPath id="heroGlobeClip">
            <circle cx={HERO_CX} cy={HERO_CY} r={HERO_R} />
          </clipPath>
        </defs>

        {/* Soft atmospheric aura (transparent outer fade, no box) */}
        <circle cx={HERO_CX} cy={HERO_CY} r={HERO_R + 42} fill="url(#heroOuterHalo)" />

        {/* Subtle orbital astrolabe rings behind sphere */}
        <ellipse
          cx={HERO_CX}
          cy={HERO_CY}
          rx={HERO_R + 54}
          ry={84}
          transform={`rotate(-22 ${HERO_CX} ${HERO_CY})`}
          fill="none"
          stroke="#C9A44C"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <ellipse
          cx={HERO_CX}
          cy={HERO_CY}
          rx={HERO_R + 66}
          ry={96}
          transform={`rotate(24 ${HERO_CX} ${HERO_CY})`}
          fill="none"
          stroke="#1E6B52"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeDasharray="4 6"
        />

        {/* Shaded emerald globe sphere */}
        <circle
          cx={HERO_CX}
          cy={HERO_CY}
          r={HERO_R}
          fill="url(#heroGlobeSphereGrad)"
        />

        {/* Clipped surface details */}
        <g clipPath="url(#heroGlobeClip)">
          {/* Spherical graticule */}
          <g fill="none" stroke="#1F5947" strokeWidth="0.7" strokeOpacity="0.45">
            {graticulePaths.map((g) => (
              <path key={g.key} d={g.d} />
            ))}
          </g>

          {/* Architectural continents */}
          <g>
            {orthoContinents.map((poly) => (
              <path
                key={poly.id}
                d={poly.d}
                fill="#175240"
                fillOpacity="0.92"
                stroke="#D9B45C"
                strokeOpacity="0.58"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Import arcs */}
          {showImports &&
            importSourcing.map((market) => {
              const pt = projectToOrtho(market.displayLat, market.displayLng);
              return (
                <path
                  key={`ortho-imp-${market.id}`}
                  d={buildOrthoArcPath(pt, originPt)}
                  fill="none"
                  stroke="#F5F3ED"
                  strokeOpacity="0.55"
                  strokeWidth="1.25"
                  strokeDasharray="4 4"
                />
              );
            })}

          {/* Export arcs */}
          {showExports &&
            exportMarkets.map((market) => {
              const pt = projectToOrtho(market.displayLat, market.displayLng);
              return (
                <path
                  key={`ortho-exp-${market.id}`}
                  d={buildOrthoArcPath(originPt, pt)}
                  fill="none"
                  stroke="#D9B45C"
                  strokeOpacity="0.88"
                  strokeWidth="1.65"
                />
              );
            })}

          {/* Import markers */}
          {showImports &&
            importSourcing.map((market) => {
              const pt = projectToOrtho(market.displayLat, market.displayLng);
              if (!pt.visible) return null;
              return (
                <circle
                  key={`ortho-impm-${market.id}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="4"
                  fill="#F5F3ED"
                  stroke="#A9ACAE"
                  strokeWidth="1.2"
                />
              );
            })}

          {/* Export markers */}
          {showExports &&
            exportMarkets.map((market) => {
              const pt = projectToOrtho(market.displayLat, market.displayLng);
              if (!pt.visible) return null;
              return (
                <g key={`ortho-expm-${market.id}`}>
                  <circle cx={pt.x} cy={pt.y} r="7.5" fill="#C9A44C" fillOpacity="0.25" />
                  <circle cx={pt.x} cy={pt.y} r="4.2" fill="#D9B45C" stroke="#0B281F" strokeWidth="1" />
                </g>
              );
            })}

          {/* Salem Origin Beacon */}
          <g transform={`translate(${originPt.x}, ${originPt.y})`}>
            <circle r="22" fill="url(#heroSalemBeacon)" />
            <circle r="10" fill="none" stroke="#D9B45C" strokeWidth="1.2" strokeOpacity="0.7" />
            <circle r="5.2" fill="#F3D684" stroke="#0B281F" strokeWidth="1.2" />
          </g>
        </g>

        {/* Crisp gold rim ring */}
        <circle
          cx={HERO_CX}
          cy={HERO_CY}
          r={HERO_R}
          fill="none"
          stroke="#C9A44C"
          strokeOpacity="0.48"
          strokeWidth="1.4"
        />

        {/* Minimalist faceted grain accents on front arc of orbital rings */}
        <g fill="#D9B45C">
          <polygon points="84,385 88,378 92,385 88,392" opacity="0.9" />
          <polygon points="512,208 516,201 520,208 516,215" opacity="0.9" />
          <polygon points="210,126 213,121 216,126 213,131" fill="#2E8B6E" opacity="0.85" />
          <polygon points="410,468 413,463 416,468 413,473" opacity="0.8" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Architectural SVG world map and trade-corridor visualization.
 * Serves as the zero-crash fallback when WebGL is unavailable or disabled,
 * while preserving visual fidelity and full market interactivity.
 */
export function GlobeFallback({
  variant = 'hero',
  interactive = false,
  selectedMarket = null,
  onSelectMarket,
  activeFilter = 'all',
  className = '',
}) {
  const [hoveredMarket, setHoveredMarket] = useState(null);

  const isInteractive = interactive || typeof onSelectMarket === 'function';
  const showExports = activeFilter === 'all' || activeFilter === 'export';
  const showImports = activeFilter === 'all' || activeFilter === 'import';

  const { origin, exportMarkets, importSourcing } = useMemo(
    () => getNormalizedTradeMarkets(activeFilter),
    [activeFilter]
  );

  const continentPaths = useMemo(
    () =>
      CONTINENT_POLYGONS.map((poly) => ({
        id: poly.id,
        d: buildPolygonPath(poly.coords),
      })),
    []
  );

  const originPt = useMemo(
    () => projectToSvg(origin.lat, origin.lng),
    [origin.lat, origin.lng]
  );

  if (variant === 'hero' && !isInteractive) {
    return <HeroGlobeSvg activeFilter={activeFilter} className={className} />;
  }

  const selectedId =
    typeof selectedMarket === 'string' ? selectedMarket : selectedMarket?.id;

  const activeTooltipMarket = hoveredMarket || null;
  const activeTooltipPt = activeTooltipMarket
    ? projectToSvg(activeTooltipMarket.displayLat, activeTooltipMarket.displayLng)
    : null;

  const handleMarketActivate = (market) => {
    if (!isInteractive) return;
    if (onSelectMarket) {
      onSelectMarket(market);
    }
  };

  const handleMarketHover = (market) => {
    if (!isInteractive) return;
    setHoveredMarket(market);
    if (onSelectMarket) {
      onSelectMarket(market);
    }
  };

  const latLines = [-30, 0, 30, 60];
  const lngLines = [-120, -60, 0, 60, 120];

  return (
    <div
      className={`relative w-full h-full min-h-[340px] overflow-hidden rounded-2xl bg-[#0B281F] select-none ${className}`}
      role="region"
      aria-label="Global agricultural trade routes map centered on Salem, India"
    >
      {/* Subtle architectural radial glow over Indian Ocean / Salem */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 69% 54%, rgba(201, 164, 76, 0.14) 0%, rgba(16, 53, 43, 0.45) 38%, rgba(11, 40, 31, 0.95) 85%)',
        }}
      />

      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="relative z-10 w-full h-full"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Architectural world map highlighting Nagasai export markets and import sourcing corridors"
      >
        <defs>
          <radialGradient id="salemGlowGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#D9B45C" stopOpacity="0.9" />
            <stop offset="50%" stopColor="#C9A44C" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#C9A44C" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="exportArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D9B45C" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#C9A44C" stopOpacity="0.6" />
          </linearGradient>
        </defs>

        {/* Graticule lines */}
        <g stroke="#1C4E3E" strokeWidth="0.7" strokeOpacity="0.55">
          {latLines.map((lat) => {
            const { y } = projectToSvg(lat, 0);
            return (
              <line
                key={`lat-${lat}`}
                x1="28"
                y1={y}
                x2={SVG_WIDTH - 28}
                y2={y}
                strokeDasharray={lat === 0 ? 'none' : '3 5'}
                strokeOpacity={lat === 0 ? 0.65 : 0.4}
              />
            );
          })}
          {lngLines.map((lng) => {
            const { x } = projectToSvg(0, lng);
            return (
              <line
                key={`lng-${lng}`}
                x1={x}
                y1="24"
                x2={x}
                y2={SVG_HEIGHT - 24}
                strokeDasharray="3 5"
                strokeOpacity="0.4"
              />
            );
          })}
        </g>

        {/* Architectural landmass polygons */}
        <g>
          {continentPaths.map((poly) => (
            <path
              key={poly.id}
              d={poly.d}
              fill="#133E31"
              fillOpacity="0.92"
              stroke="#C9A44C"
              strokeOpacity="0.42"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Import sourcing dashed arcs (into Salem) */}
        {showImports && (
          <g fill="none">
            {importSourcing.map((market) => {
              const pt = projectToSvg(market.displayLat, market.displayLng);
              const isSelected = selectedId === market.id || hoveredMarket?.id === market.id;
              return (
                <path
                  key={`arc-import-${market.id}`}
                  d={buildArcPath(pt, originPt)}
                  stroke={isSelected ? '#F5F3ED' : '#A9ACAE'}
                  strokeWidth={isSelected ? 2 : 1.35}
                  strokeOpacity={isSelected ? 0.95 : 0.65}
                  strokeDasharray="5 4"
                />
              );
            })}
          </g>
        )}

        {/* Export market gold arcs (from Salem) */}
        {showExports && (
          <g fill="none">
            {exportMarkets.map((market) => {
              const pt = projectToSvg(market.displayLat, market.displayLng);
              const isSelected = selectedId === market.id || hoveredMarket?.id === market.id;
              return (
                <path
                  key={`arc-export-${market.id}`}
                  d={buildArcPath(originPt, pt)}
                  stroke={isSelected ? '#D9B45C' : 'url(#exportArcGrad)'}
                  strokeWidth={isSelected ? 2.4 : 1.6}
                  strokeOpacity={isSelected ? 1 : 0.78}
                />
              );
            })}
          </g>
        )}

        {/* Import markers */}
        {showImports &&
          importSourcing.map((market) => {
            const pt = projectToSvg(market.displayLat, market.displayLng);
            const isSelected = selectedId === market.id || hoveredMarket?.id === market.id;
            return (
              <g
                key={market.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                className={isInteractive ? 'cursor-pointer' : ''}
                tabIndex={isInteractive ? 0 : undefined}
                role={isInteractive ? 'button' : undefined}
                aria-label={`${market.name} — Import Sourcing (${market.focus})`}
                onMouseEnter={() => handleMarketHover(market)}
                onMouseLeave={() => setHoveredMarket(null)}
                onClick={() => handleMarketActivate(market)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleMarketActivate(market);
                  }
                }}
              >
                <circle
                  r={isSelected ? 11 : 7}
                  fill="#A9ACAE"
                  fillOpacity={isSelected ? 0.28 : 0.14}
                />
                <circle
                  r={isSelected ? 5.2 : 4}
                  fill="#F5F3ED"
                  stroke="#A9ACAE"
                  strokeWidth="1.5"
                />
                {variant === 'trade' && (
                  <text
                    y={-10}
                    textAnchor="middle"
                    fill="#F5F3ED"
                    fillOpacity={isSelected ? 1 : 0.75}
                    fontSize="9.5"
                    fontFamily="Montserrat, sans-serif"
                    fontWeight={isSelected ? '600' : '500'}
                  >
                    {market.name}
                  </text>
                )}
              </g>
            );
          })}

        {/* Export markers */}
        {showExports &&
          exportMarkets.map((market) => {
            const pt = projectToSvg(market.displayLat, market.displayLng);
            const isSelected = selectedId === market.id || hoveredMarket?.id === market.id;
            return (
              <g
                key={market.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                className={isInteractive ? 'cursor-pointer' : ''}
                tabIndex={isInteractive ? 0 : undefined}
                role={isInteractive ? 'button' : undefined}
                aria-label={`${market.name} — Export Destination (${market.focus})`}
                onMouseEnter={() => handleMarketHover(market)}
                onMouseLeave={() => setHoveredMarket(null)}
                onClick={() => handleMarketActivate(market)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleMarketActivate(market);
                  }
                }}
              >
                <circle
                  r={isSelected ? 12 : 8}
                  fill="#C9A44C"
                  fillOpacity={isSelected ? 0.34 : 0.18}
                />
                <circle
                  r={isSelected ? 5.5 : 4.2}
                  fill="#D9B45C"
                  stroke="#0B281F"
                  strokeWidth="1.2"
                />
                {variant === 'trade' && (
                  <text
                    y={16}
                    textAnchor="middle"
                    fill="#D9B45C"
                    fillOpacity={isSelected ? 1 : 0.85}
                    fontSize="9.5"
                    fontFamily="Montserrat, sans-serif"
                    fontWeight={isSelected ? '600' : '500'}
                  >
                    {market.name}
                  </text>
                )}
              </g>
            );
          })}

        {/* Origin hub: Salem, Tamil Nadu, India */}
        <g transform={`translate(${originPt.x}, ${originPt.y})`}>
          <circle r="20" fill="url(#salemGlowGrad)" />
          <circle
            r="10"
            fill="none"
            stroke="#D9B45C"
            strokeWidth="1.2"
            strokeOpacity="0.65"
          />
          <circle r="5.5" fill="#D9B45C" stroke="#F5F3ED" strokeWidth="1.5" />
          <text
            x="13"
            y="-10"
            fill="#F5F3ED"
            fontSize="10.5"
            fontFamily="Montserrat, sans-serif"
            fontWeight="600"
            letterSpacing="0.04em"
          >
            SALEM, INDIA
          </text>
        </g>
      </svg>

      {/* Interactive hover tooltip overlay */}
      {isInteractive && activeTooltipMarket && activeTooltipPt && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-lg border border-[#C9A44C]/40 bg-[#0B281F]/95 px-3 py-2 text-xs shadow-xl backdrop-blur-md"
          style={{
            left: `${(activeTooltipPt.x / SVG_WIDTH) * 100}%`,
            top: `${Math.max(16, ((activeTooltipPt.y - 16) / SVG_HEIGHT) * 100)}%`,
          }}
        >
          <div className="flex items-center gap-1.5 font-semibold text-[#F5F3ED]">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{
                backgroundColor:
                  activeTooltipMarket.type === 'export' ? '#D9B45C' : '#A9ACAE',
              }}
            />
            {activeTooltipMarket.name}
          </div>
          <div className="mt-0.5 text-[11px] text-[#C9A44C]">
            {activeTooltipMarket.type === 'export'
              ? 'Export Destination'
              : 'Import Sourcing'}{' '}
            · {activeTooltipMarket.focus}
          </div>
        </div>
      )}

      {/* Subtle architectural legend in trade mode */}
      {variant === 'trade' && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#C9A44C]/20 bg-[#0B281F]/85 px-3.5 py-2 text-[11px] text-[#F5F3ED]/90 backdrop-blur-sm">
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-2.5 w-2.5 rounded-full border border-[#F5F3ED] bg-[#D9B45C]" />
              Salem Origin Hub
            </span>
            {showExports && (
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full bg-[#C9A44C]" />
                Export Markets (6)
              </span>
            )}
            {showImports && (
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-2 rounded-full border border-[#A9ACAE] bg-[#F5F3ED]" />
                Import Sourcing (5)
              </span>
            )}
          </div>
          <span className="text-[#A9ACAE]">Architectural Trade Map View</span>
        </div>
      )}
    </div>
  );
}

export default GlobeFallback;
