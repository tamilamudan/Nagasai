import * as THREE from 'three';
import { globalTradeData } from '../../data/companyData.js';

export const GLOBE_RADIUS = 2.0;
const DEG2RAD = Math.PI / 180;

/**
 * Convert geographic latitude & longitude (degrees) into a 3D sphere Vector3.
 * Uses right-handed Three.js Y-up coordinates where continents are oriented
 * naturally without mirroring.
 */
export function latLngToVector3(lat, lng, radius = GLOBE_RADIUS) {
  const phi = (90 - lat) * DEG2RAD;
  const theta = (lng + 180) * DEG2RAD;

  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const y = radius * Math.cos(phi);
  const z = radius * Math.sin(phi) * Math.sin(theta);

  return new THREE.Vector3(x, y, z);
}

/**
 * Compute Y-axis rotation (radians) that brings a given longitude directly
 * toward the +Z camera axis.
 */
export function getInitialGlobeRotationY(lng = globalTradeData.origin.lng) {
  return (270 - lng) * DEG2RAD;
}

/**
 * Simplified, geographically authentic landmass polygons as [lng, lat] rings.
 * Used for both 3D globe vector relief/dot-matrix continents and the SVG fallback.
 */
export const CONTINENT_POLYGONS = [
  {
    id: 'north-america',
    name: 'North America',
    coords: [
      [-166, 65.5], [-162, 55], [-152, 60], [-138, 59], [-130, 54],
      [-124.5, 48], [-124.2, 40.5], [-118, 34], [-110, 24], [-105, 20],
      [-92, 15], [-84, 10], [-78, 8.5], [-83, 10], [-88, 16],
      [-87, 21], [-90.5, 21], [-96, 19], [-97, 26], [-90, 29],
      [-83, 29.5], [-81, 25.2], [-80, 31], [-75.5, 36], [-70, 42],
      [-66, 44.5], [-60, 46.5], [-53, 47], [-56, 52], [-64, 60],
      [-78, 62.5], [-82, 54], [-92, 57], [-94, 63], [-85, 69],
      [-98, 70], [-118, 70], [-135, 69], [-156, 71.2], [-166, 66],
    ],
  },
  {
    id: 'greenland',
    name: 'Greenland',
    coords: [
      [-52, 60], [-44, 60], [-34, 68], [-20, 74], [-22, 81.5],
      [-40, 83], [-62, 81], [-70, 77], [-56, 72], [-52, 64],
    ],
  },
  {
    id: 'south-america',
    name: 'South America',
    coords: [
      [-78, 9], [-75, 11], [-70, 12], [-62, 10], [-52, 4],
      [-48, 0], [-35, -6], [-38, -13], [-41, -22], [-48, -26.5],
      [-54, -34], [-62, -40], [-66, -48], [-68, -55], [-73, -53],
      [-75, -46], [-72, -36], [-70, -20], [-77, -12], [-81, -5],
      [-79, 2],
    ],
  },
  {
    id: 'uk-ireland',
    name: 'British Isles',
    coords: [
      [-6, 50], [-5, 54], [-6, 58.2], [-2, 58], [1.6, 52.8], [1.2, 51],
    ],
  },
  {
    id: 'europe',
    name: 'Europe',
    coords: [
      [-9, 37], [-9, 43], [-2, 43.3], [-4.5, 48.4], [2, 51],
      [8, 54], [8.5, 57], [12, 56], [10, 59], [5, 61],
      [12, 67], [20, 70.5], [28, 71], [32, 69], [40, 66],
      [58, 69], [60, 60], [55, 52], [47, 45], [40, 44],
      [36, 46], [30, 46], [28, 41.2], [24, 38], [22, 36.8],
      [19, 40], [14, 45], [16, 41], [15.8, 38], [12, 41.8],
      [8.5, 44.3], [3, 43], [0, 39], [-5.5, 36],
    ],
  },
  {
    id: 'africa',
    name: 'Africa',
    coords: [
      [-6, 35.8], [10, 37], [12, 33], [22, 32.5], [32.5, 31.2],
      [35, 25], [40, 15], [43.3, 12.5], [51.3, 11.8], [49, 5],
      [41, -2], [40, -10.5], [35.5, -18], [35, -24], [28, -33],
      [19, -34.8], [15, -26], [12, -16], [12, -6], [9, 4],
      [3, 6.2], [-8, 4.5], [-14, 9], [-17.4, 14.7], [-16, 22],
      [-10, 30],
    ],
  },
  {
    id: 'madagascar',
    name: 'Madagascar',
    coords: [
      [49.2, -12], [50.4, -16], [47.2, -25.1], [44.0, -25.0],
      [43.8, -20.0], [46.8, -14.8],
    ],
  },
  {
    id: 'asia',
    name: 'Asia',
    coords: [
      [27, 40.5], [36, 36.8], [35, 31.2], [38, 22], [43.4, 12.7],
      [52, 16], [59.8, 22.5], [56.2, 25.5], [51.5, 24.5], [48.5, 30.0],
      [52.0, 28.0], [56.8, 27.0], [62.0, 25.2], [68.0, 23.0], [72.5, 20.0],
      [75.8, 11.0], [77.5, 8.1], [80.2, 13.1], [84.5, 18.5], [89.0, 22.0],
      [92.0, 21.0], [94.8, 16.0], [98.2, 13.0], [100.0, 8.0], [103.8, 1.3],
      [104.2, 4.5], [100.6, 13.2], [105.0, 9.2], [109.2, 12.5], [108.0, 17.0],
      [107.0, 21.0], [114.2, 22.3], [120.0, 25.5], [121.8, 31.2], [120.2, 35.5],
      [122.2, 37.5], [126.5, 37.5], [129.0, 35.1], [129.0, 40.0], [135.5, 44.0],
      [141.0, 52.0], [139.0, 57.0], [150.0, 60.0], [162.0, 55.0], [172.0, 62.0],
      [178.0, 66.0], [160.0, 70.0], [135.0, 72.0], [105.0, 77.0], [80.0, 73.0],
      [68.0, 70.0], [60.0, 69.0], [60.0, 60.0], [55.0, 52.0], [47.0, 45.0],
      [40.0, 44.0], [36.0, 42.0], [30.0, 41.2],
    ],
  },
  {
    id: 'sri-lanka',
    name: 'Sri Lanka',
    coords: [
      [80.1, 9.8], [81.8, 7.8], [81.2, 6.1], [79.9, 6.4], [79.8, 8.3],
    ],
  },
  {
    id: 'japan',
    name: 'Japan',
    coords: [
      [130.5, 31.5], [136.0, 34.0], [141.0, 37.5], [145.0, 44.0],
      [141.2, 45.3], [139.5, 40.0], [134.0, 35.2], [130.2, 33.2],
    ],
  },
  {
    id: 'taiwan',
    name: 'Taiwan',
    coords: [
      [120.2, 22.0], [121.6, 22.5], [121.9, 25.1], [120.8, 24.8], [120.1, 23.2],
    ],
  },
  {
    id: 'philippines',
    name: 'Philippines',
    coords: [
      [120.0, 18.2], [122.2, 18.0], [126.2, 9.0], [125.0, 5.8],
      [122.0, 7.0], [120.2, 14.2],
    ],
  },
  {
    id: 'sumatra',
    name: 'Sumatra',
    coords: [
      [95.3, 5.5], [99.5, 3.0], [104.5, -1.5], [105.8, -5.8],
      [102.5, -4.0], [97.5, 1.5],
    ],
  },
  {
    id: 'java',
    name: 'Java',
    coords: [
      [105.3, -6.2], [114.4, -7.8], [114.0, -8.7], [106.5, -7.4],
    ],
  },
  {
    id: 'borneo',
    name: 'Borneo',
    coords: [
      [109.0, 1.5], [117.0, 6.5], [118.8, 4.5], [117.5, -1.5],
      [115.0, -3.8], [110.5, -3.0],
    ],
  },
  {
    id: 'sulawesi',
    name: 'Sulawesi',
    coords: [
      [119.0, 1.0], [125.0, 1.5], [123.0, -1.5], [122.5, -5.0],
      [119.5, -5.5], [118.8, -2.5],
    ],
  },
  {
    id: 'new-guinea',
    name: 'New Guinea',
    coords: [
      [131.0, -2.0], [141.0, -2.5], [150.0, -10.2], [143.0, -8.8],
      [137.0, -5.2], [132.0, -4.0],
    ],
  },
  {
    id: 'australia',
    name: 'Australia',
    coords: [
      [114.0, -22.0], [122.0, -17.0], [130.0, -12.0], [136.0, -12.0],
      [136.0, -15.0], [141.0, -16.0], [142.5, -11.0], [146.0, -18.0],
      [153.2, -26.0], [150.0, -37.0], [144.0, -38.5], [138.0, -35.5],
      [132.0, -32.0], [122.0, -34.0], [115.0, -34.0], [115.0, -28.0],
    ],
  },
  {
    id: 'tasmania',
    name: 'Tasmania',
    coords: [
      [144.8, -40.8], [148.2, -41.0], [147.5, -43.3], [145.2, -42.5],
    ],
  },
  {
    id: 'new-zealand-north',
    name: 'New Zealand North',
    coords: [
      [172.8, -34.5], [178.5, -37.7], [175.2, -41.5], [172.8, -40.8],
      [174.0, -38.0],
    ],
  },
  {
    id: 'new-zealand-south',
    name: 'New Zealand South',
    coords: [
      [174.0, -41.5], [172.5, -44.0], [168.5, -46.6], [166.5, -45.5],
      [170.5, -42.5],
    ],
  },
];

function pointInRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];

    const intersect =
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function isLandCoordinate(lat, lng) {
  for (let i = 0; i < CONTINENT_POLYGONS.length; i += 1) {
    if (pointInRing(lng, lat, CONTINENT_POLYGONS[i].coords)) {
      return true;
    }
  }
  return false;
}

/**
 * Sample a uniform Fibonacci sphere and retain only points inside landmass polygons,
 * giving crisp architectural continental relief without external GeoJSON fetches.
 */
export function generateContinentReliefPoints(
  sampleCount = 6500,
  radius = GLOBE_RADIUS * 1.003
) {
  const positions = [];
  const colors = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  const emeraldColor = new THREE.Color('#1B5644');
  const brightEmeraldColor = new THREE.Color('#256E57');
  const goldAccentColor = new THREE.Color('#C9A44C');

  for (let i = 0; i < sampleCount; i += 1) {
    const yNorm = 1 - (i / (sampleCount - 1)) * 2;
    const theta = goldenAngle * i;

    const lat = Math.asin(yNorm) / DEG2RAD;
    // Invert back from Fibonacci theta to [-180, 180] longitude
    const lng = ((((theta * 180) / Math.PI) % 360) + 540) % 360 - 180;

    if (isLandCoordinate(lat, lng)) {
      const vec = latLngToVector3(lat, lng, radius);
      positions.push(vec.x, vec.y, vec.z);

      // Subtle deterministic variation: occasional warm gold mineral glint on landmasses
      const hash = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const c =
        hash > 0.93
          ? goldAccentColor
          : hash > 0.5
          ? brightEmeraldColor
          : emeraldColor;
      colors.push(c.r, c.g, c.b);
    }
  }

  return {
    positions: new Float32Array(positions),
    colors: new Float32Array(colors),
  };
}

/**
 * Build densified 3D line-segment vertices tracing all continent coastlines
 * so lines hug the curved sphere surface cleanly.
 */
export function generateCoastlineSegments(
  radius = GLOBE_RADIUS * 1.005,
  maxDegStep = 3.5
) {
  const positions = [];

  for (let p = 0; p < CONTINENT_POLYGONS.length; p += 1) {
    const ring = CONTINENT_POLYGONS[p].coords;
    for (let i = 0; i < ring.length; i += 1) {
      const [lngA, latA] = ring[i];
      const [lngB, latB] = ring[(i + 1) % ring.length];

      const dLat = latB - latA;
      const dLng = lngB - lngA;
      const distDeg = Math.hypot(dLat, dLng);
      const steps = Math.max(1, Math.ceil(distDeg / maxDegStep));

      for (let s = 0; s < steps; s += 1) {
        const t0 = s / steps;
        const t1 = (s + 1) / steps;
        const v0 = latLngToVector3(latA + dLat * t0, lngA + dLng * t0, radius);
        const v1 = latLngToVector3(latA + dLat * t1, lngA + dLng * t1, radius);
        positions.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z);
      }
    }
  }

  return new Float32Array(positions);
}

/**
 * Build delicate latitude & longitude graticule line segments on the sphere.
 */
export function generateGraticuleSegments(
  radius = GLOBE_RADIUS * 1.001,
  latStep = 30,
  lngStep = 30
) {
  const positions = [];

  // Parallels (latitude lines)
  for (let lat = -60; lat <= 60; lat += latStep) {
    const steps = 96;
    for (let i = 0; i < steps; i += 1) {
      const lng0 = -180 + (360 * i) / steps;
      const lng1 = -180 + (360 * (i + 1)) / steps;
      const v0 = latLngToVector3(lat, lng0, radius);
      const v1 = latLngToVector3(lat, lng1, radius);
      positions.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z);
    }
  }

  // Meridians (longitude lines)
  for (let lng = -180; lng < 180; lng += lngStep) {
    const steps = 64;
    for (let i = 0; i < steps; i += 1) {
      const lat0 = -84 + (168 * i) / steps;
      const lat1 = -84 + (168 * (i + 1)) / steps;
      const v0 = latLngToVector3(lat0, lng, radius);
      const v1 = latLngToVector3(lat1, lng, radius);
      positions.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z);
    }
  }

  return new Float32Array(positions);
}

/**
 * Generate a smooth great-circle elevated trade arc above the sphere surface.
 * Returns { curve, points } where curve is a THREE.CatmullRomCurve3 for pulse animation.
 */
export function createTradeArc(
  from,
  to,
  radius = GLOBE_RADIUS,
  segments = 56
) {
  const startVec = latLngToVector3(from.lat, from.lng, 1).normalize();
  const endVec = latLngToVector3(to.lat, to.lng, 1).normalize();

  const angularDistance = startVec.angleTo(endVec);
  // Scale arc elevation gracefully based on great-circle distance
  const maxAltitude = Math.min(0.85, Math.max(0.14, angularDistance * 0.34));

  const controlPoints = [];
  const controlCount = 16;
  for (let i = 0; i <= controlCount; i += 1) {
    const t = i / controlCount;
    // Spherical linear interpolation along unit sphere
    const dir = new THREE.Vector3().lerpVectors(startVec, endVec, t);
    if (dir.lengthSq() < 1e-6) {
      dir.copy(startVec);
    } else {
      dir.normalize();
    }
    const altitude = Math.sin(Math.PI * t) * maxAltitude;
    controlPoints.push(dir.multiplyScalar(radius * 1.006 + altitude));
  }

  const curve = new THREE.CatmullRomCurve3(controlPoints);
  const points = curve.getPoints(segments);

  return { curve, points };
}

/**
 * Return normalized trade data, applying a subtle marker coordinate offset to
 * Sri Lanka Import Sourcing when both Export and Import markers are visible simultaneously
 * so markers never overlap/z-fight.
 */
export function getNormalizedTradeMarkets(activeFilter = 'all') {
  const origin = globalTradeData.origin;
  const exportsList = globalTradeData.exportMarkets.map((m) => ({
    ...m,
    displayLat: m.lat,
    displayLng: m.lng,
  }));

  const importsList = globalTradeData.importSourcing.map((m) => {
    const isDualSriLanka = m.id === 'sri-lanka-import' && activeFilter === 'all';
    return {
      ...m,
      displayLat: isDualSriLanka ? m.lat - 1.3 : m.lat,
      displayLng: isDualSriLanka ? m.lng + 1.4 : m.lng,
    };
  });

  return {
    origin,
    exportMarkets: exportsList,
    importSourcing: importsList,
  };
}
