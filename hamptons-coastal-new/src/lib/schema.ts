/**
 * Canonical entity + JSON-LD for Hamptons Coastal.
 * Hamptons Coastal is editorial / market intelligence, not a brokerage.
 * Do not put firm volume, rankings, or personal production figures in schema.
 * The organization stands on its own. Do not emit a person node.
 */

export const SITE_URL = "https://hamptonscoastal.com";
export const SITE_NAME = "Hamptons Coastal";
export const EDITORIAL_AUTHOR = "Hamptons Coastal Editorial";

export const SITE_ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const APP_NODE_ID = `${SITE_URL}/#ios-app`;
export const APP_STORE_ID = "6759401604";
export const APP_STORE_URL = `https://apps.apple.com/us/app/hamptons-coastal/id${APP_STORE_ID}`;
export const LOGO_URL = `${SITE_URL}/og-hc-logo-square-v2.png`;
export const SITE_DESCRIPTION =
  "Hamptons Coastal is a free Hamptons real estate app and website for the East End, Southampton to Montauk plus Shelter Island: a Daily Brief of new listings, all listings, rentals, a map, local real estate news, a daily Morning Brief, market reports, AI comps, parcel lot lines and sold data. Editorial and market intelligence, not a brokerage.";

/**
 * Public article byline. A personal byline, or a blank one, falls back to
 * the editorial desk. Other bylines are unchanged.
 */
export function publicArticleAuthor(author: string | null | undefined): string {
  const name = (author ?? "").trim().replace(/^by\s+/i, "").trim();
  if (!name || /barry/i.test(name) || /mcgovern/i.test(name)) {
    return EDITORIAL_AUTHOR;
  }
  return name;
}

export function articleAuthorNode(author: string | null | undefined) {
  const name = publicArticleAuthor(author);
  if (name === EDITORIAL_AUTHOR) {
    return { "@type": "Organization" as const, name };
  }
  return { "@type": "Person" as const, name };
}

export function coastalOrganization() {
  return {
    "@type": "Organization",
    "@id": SITE_ORG_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: { "@type": "ImageObject", url: LOGO_URL, width: 2400, height: 2400 },
    image: LOGO_URL,
    description: SITE_DESCRIPTION,
    email: "info@hamptonscoastal.com",
    areaServed: ["Southampton", "Water Mill", "Bridgehampton", "Sagaponack", "Sag Harbor", "Wainscott", "East Hampton", "Amagansett", "Montauk", "Shelter Island"].map((name) => ({ "@type": "Place", name: `${name}, NY` })),
    sameAs: [
      "https://instagram.com/hamptons.coastal",
      "https://twitter.com/hamptonscoastal",
      "https://linkedin.com/in/hamptons-coastal-52179a3b1",
      APP_STORE_URL,
    ],
  };
}

export function mobileAppNode() {
  return {
    "@type": "MobileApplication",
    "@id": APP_NODE_ID,
    name: SITE_NAME,
    url: APP_STORE_URL,
    installUrl: APP_STORE_URL,
    downloadUrl: APP_STORE_URL,
    operatingSystem: "iOS",
    applicationCategory: "LifestyleApplication",
    description: SITE_DESCRIPTION,
    inLanguage: "en-US",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@id": SITE_ORG_ID },
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    alternateName: "Hamptons Coastal app",
    url: `${SITE_URL}/`,
    description: SITE_DESCRIPTION,
    inLanguage: "en-US",
    publisher: { "@id": SITE_ORG_ID },
  };
}

export function siteGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [coastalOrganization(), websiteNode(), mobileAppNode()],
  };
}

export function faqPageJsonLd(faqs: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
  };
}
