/**
 * Lighthouse CI configuration — Core Web Vitals budgets for the Nagasai web app.
 *
 * Enforces Google's mobile "good" CWV thresholds:
 *   - Largest Contentful Paint (LCP) <= 2500 ms
 *   - Cumulative Layout Shift (CLS)  <= 0.1
 *   - Interaction to Next Paint (INP) <= 200 ms (gated via TBT lab proxy)
 *
 * Collection runs against the *production* Vite preview server.
 */

/** The fixed port the production preview server is started on for the audit. */
const PORT = 3100;
const BASE_URL = `http://localhost:${PORT}`;

/** Pages whose budgets are enforced in CI. */
const MARKETING_URLS = [
  `${BASE_URL}/`,
  `${BASE_URL}/products`,
  `${BASE_URL}/quality-logistics`,
  `${BASE_URL}/global-trade`,
];

/**
 * Core Web Vitals budgets on mobile — Google's "good" thresholds.
 */
const LCP_BUDGET_MS = 2500; // good LCP <= 2.5s
const INP_BUDGET_MS = 200; // good INP <= 200ms (TBT lab proxy)
const CLS_BUDGET = 0.1; // good CLS <= 0.1

/** Category score floors (0 - 1 scale). */
const MIN_PERFORMANCE_SCORE = 0.9;
const MIN_SEO_SCORE = 0.95;
const MIN_ACCESSIBILITY_SCORE = 0.95;
const MIN_BEST_PRACTICES_SCORE = 0.9;

module.exports = {
  ci: {
    collect: {
      startServerCommand: `npx vite preview --port ${PORT} --strictPort`,
      startServerReadyPattern: 'Local:',
      startServerReadyTimeout: 120000,
      url: MARKETING_URLS,
      numberOfRuns: 3,
      settings: {
        preset:
          process.env.LHCI_FORM_FACTOR === 'desktop' ? 'desktop' : undefined,
        onlyCategories: [
          'performance',
          'seo',
          'accessibility',
          'best-practices',
        ],
      },
    },
    assert: {
      aggregationMethod: 'median-run',
      assertions: {
        // Core Web Vitals budgets
        'largest-contentful-paint': [
          'error',
          { maxNumericValue: LCP_BUDGET_MS },
        ],
        'cumulative-layout-shift': ['error', { maxNumericValue: CLS_BUDGET }],
        'total-blocking-time': ['error', { maxNumericValue: INP_BUDGET_MS }],
        'interaction-to-next-paint': [
          'warn',
          { maxNumericValue: INP_BUDGET_MS },
        ],

        // Category floors
        'categories:performance': [
          'error',
          { minScore: MIN_PERFORMANCE_SCORE },
        ],
        'categories:seo': ['error', { minScore: MIN_SEO_SCORE }],
        'categories:accessibility': [
          'error',
          { minScore: MIN_ACCESSIBILITY_SCORE },
        ],
        'categories:best-practices': [
          'error',
          { minScore: MIN_BEST_PRACTICES_SCORE },
        ],
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './.lighthouseci',
    },
  },
};
