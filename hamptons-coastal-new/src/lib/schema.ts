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
    description:
      "Luxury real estate intelligence platform covering the Hamptons, Palm Beach, Miami, and Aspen. Editorial and market intelligence, not a brokerage.",
    email: "info@hamptonscoastal.com",
    sameAs: [
      "https://instagram.com/hamptons.coastal",
      "https://twitter.com/hamptonscoastal",
      "https://linkedin.com/in/hamptons-coastal-52179a3b1",
    ],
  };
}

export function websiteNode() {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    publisher: { "@id": SITE_ORG_ID },
  };
}

export function siteGraphJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [coastalOrganization(), websiteNode()],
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
