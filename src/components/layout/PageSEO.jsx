import { useEffect } from 'react';
import { siteInfo } from '../../data/companyData';

const DEFAULT_TITLE = `${siteInfo.brandName} | Global Agricultural Commodity Trade`;
const DEFAULT_DESCRIPTION =
  'Nagasai Resources India Private Limited and Nagasai Exim Corp — Salem-based global agricultural commodity imports and exports. Trusted Indian rice, spices, pulses, and agro-produce trade.';

function upsertMetaTag(selector, attributes, content) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    Object.entries(attributes).forEach(([key, value]) => {
      element.setAttribute(key, value);
    });
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Updates document title and standard/Open Graph meta tags per route.
 */
export function PageSEO({ title, description }) {
  const resolvedTitle = title || DEFAULT_TITLE;
  const resolvedDescription = description || DEFAULT_DESCRIPTION;

  useEffect(() => {
    document.title = resolvedTitle;

    upsertMetaTag('meta[name="description"]', { name: 'description' }, resolvedDescription);
    upsertMetaTag('meta[property="og:title"]', { property: 'og:title' }, resolvedTitle);
    upsertMetaTag(
      'meta[property="og:description"]',
      { property: 'og:description' },
      resolvedDescription
    );
    upsertMetaTag('meta[name="twitter:title"]', { name: 'twitter:title' }, resolvedTitle);
    upsertMetaTag(
      'meta[name="twitter:description"]',
      { name: 'twitter:description' },
      resolvedDescription
    );
  }, [resolvedTitle, resolvedDescription]);

  return null;
}

export default PageSEO;
