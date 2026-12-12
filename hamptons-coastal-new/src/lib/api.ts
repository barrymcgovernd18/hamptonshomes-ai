// API client for fetching data from the backend
// Uses Server-Side Rendering with ISR (Incremental Static Regeneration)

import { publicArticleAuthor } from "@/lib/schema";
import { isStockPhoto } from "@/lib/photos";

const API_BASE_URL = process.env.BACKEND_URL || process.env.EXPO_PUBLIC_VIBECODE_BACKEND_URL || "http://localhost:3000";

// Supabase config - publicly accessible from Vercel
const SUPABASE_URL = "https://tfzkenrmzoxrkdntkada.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRmemtlbnJtem94cmtkbnRrYWRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njc5OTc0OTcsImV4cCI6MjA4MzU3MzQ5N30.6IxBDHMp0TbeJdRr0114fdnsCHyrRoaIcyG5jKdPAV8";

// Generate SEO-friendly slug from title
function generateArticleSlug(title: string, id: string): string {
  const titleSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 60);
  const shortId = id.slice(-8);
  return `${titleSlug}-${shortId}`;
}

// Infer market from location string
function inferMarketFromLocation(location?: string): string {
  if (!location) return "hamptons";
  const loc = location.toLowerCase();
  if (loc.includes("palm beach") || loc.includes("palm-beach") || loc.includes("west palm") || loc.includes("boca raton") || loc.includes("jupiter")) return "palm-beach";
  if (loc.includes("miami") || loc.includes("coral gables") || loc.includes("coconut grove") || loc.includes("south beach") || loc.includes("brickell") || loc.includes("bay harbor") || loc.includes("surfside") || loc.includes("bal harbour") || loc.includes("key biscayne")) return "miami";
  if (loc.includes("aspen") || loc.includes("snowmass") || loc.includes("basalt") || loc.includes("carbondale") || loc.includes("glenwood") || loc.includes("pitkin")) return "aspen";
  return "hamptons";
}

// Photo object for article inline images
export interface ArticlePhoto {
  url: string;
  caption?: string;
}

// Supabase article record type (without market_id since PostgREST doesn't expose it yet)
interface SupabaseArticleRecord {
  id: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  content: string;
  image_url: string;
  author: string;
  published_at: string;
  category_id: string;
  category_name: string;
  category_slug: string;
  location: string;
  reading_time: number;
  is_featured: boolean;
  pull_quote?: string;
  approval_status?: string;
  photos?: string;
}

// Fetch articles from Supabase (publicly accessible from Vercel)
// Does NOT request market_id column since PostgREST schema cache hasn't picked it up
// Instead infers market from location field
async function fetchSupabaseArticles(): Promise<Article[]> {
  try {
    // Fetch approved articles AND articles with no approval_status set (legacy/migrated)
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/generated_articles?select=id,title,subtitle,excerpt,content,image_url,author,published_at,category_id,category_name,category_slug,location,reading_time,is_featured,pull_quote,approval_status,photos&or=(approval_status.eq.approved,approval_status.is.null)&order=published_at.desc`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        next: { revalidate: 60 },
      }
    );

    if (!response.ok) {
      console.error("[API] Supabase fetch failed:", response.status);
      return [];
    }

    const records: SupabaseArticleRecord[] = await response.json();
    return records.map(record => {
        // Parse photos JSON if present
        let photos: ArticlePhoto[] | undefined;
        if (record.photos) {
          try {
            photos = (JSON.parse(record.photos) as ArticlePhoto[]).filter((ph) => ph && !isStockPhoto(ph.url));
          } catch {
            photos = undefined;
          }
        }

        return {
          id: record.id,
          slug: generateArticleSlug(record.title, record.id),
          title: record.title,
          subtitle: record.subtitle,
          excerpt: record.excerpt,
          content: record.content,
          category: {
            slug: record.category_slug,
            name: record.category_name,
          },
          author: publicArticleAuthor(record.author),
          location: record.location,
          marketId: inferMarketFromLocation(record.location),
          imageUrl: record.image_url,
          photos,
          readingTime: record.reading_time,
          featured: record.is_featured,
          pullQuote: record.pull_quote,
          approvalStatus: record.approval_status,
          publishedAt: record.published_at,
        };
      });
  } catch (error) {
    console.error("[API] Error fetching from Supabase:", error);
    return [];
  }
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  content: string;
  category: {
    slug: string;
    name: string;
  };
  author: string;
  location: string;
  marketId: string;
  imageUrl: string;
  photos?: ArticlePhoto[];
  readingTime: number;
  featured: boolean;
  pullQuote?: string;
  approvalStatus?: string;
  statCallout?: {
    value: string;
    label: string;
  };
  publishedAt: string;
}

export interface Listing {
  id: string;
  address: string;
  village: string;
  marketId: string;
  price: number;
  listingType: "sale" | "rental";
  beds?: number;
  baths?: number;
  sqft?: number;
  acres?: number;
  yearBuilt?: number;
  imageUrl: string;
  imageUrls: string[];
  /** Always the brokerage name. Individual brokers are never shown. */
  brokerage: string;
  description: string;
  featured: boolean;
  /** Seasonal rental rates, when the listing is a rental. */
  rentalPricing?: { period: string; price: number }[];
  /** True when the official site marks the listing as in contract. */
  inContract: boolean;
  createdAt: string;
}

export interface Market {
  id: string;
  name: string;
  shortName: string;
  description: string;
  region: string;
}

// ==================== ARTICLES ====================

export async function fetchArticles(options?: {
  market?: string;
  category?: string;
  featured?: boolean;
  limit?: number;
}): Promise<Article[]> {
  try {
    // Fetch from Supabase (single source of truth)
    let articles = await fetchSupabaseArticles();

    // Filter by market
    if (options?.market) {
      articles = articles.filter(a => a.marketId === options.market);
    }

    // Sort by date
    articles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    let result = options?.featured ? articles.filter(a => a.featured) : articles;

    if (options?.category) {
      result = result.filter(a => a.category.slug === options.category);
    }

    if (options?.limit) {
      result = result.slice(0, options.limit);
    }

    return result;
  } catch (error) {
    console.error("[API] Error fetching articles:", error);
    return [];
  }
}

// Full-length title slug, identical to slugify() in lib/supabase.ts
function titleSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// Extract the short ID from the end of a slug (last 8 characters after the final hyphen)
function extractIdFromSlug(slug: string): string | null {
  const lastHyphen = slug.lastIndexOf("-");
  if (lastHyphen === -1) return null;
  return slug.slice(lastHyphen + 1);
}

// Fetch a single article by its raw ID from Supabase, ignoring approval_status
// Used for preview links - article must exist but doesn't need to be in main feed
async function fetchArticleByIdDirect(id: string): Promise<Article | null> {
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/generated_articles?select=id,title,subtitle,excerpt,content,image_url,author,published_at,category_id,category_name,category_slug,location,reading_time,is_featured,pull_quote,approval_status,photos&id=eq.${encodeURIComponent(id)}&limit=1`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        next: { revalidate: 60 },
      }
    );

    if (!response.ok) return null;

    const records: SupabaseArticleRecord[] = await response.json();
    if (records.length === 0) return null;

    const record = records[0];

    // Parse photos JSON if present
    let photos: ArticlePhoto[] | undefined;
    if (record.photos) {
      try {
        photos = (JSON.parse(record.photos) as ArticlePhoto[]).filter((ph) => ph && !isStockPhoto(ph.url));
      } catch {
        photos = undefined;
      }
    }

    return {
      id: record.id,
      slug: generateArticleSlug(record.title, record.id),
      title: record.title,
      subtitle: record.subtitle,
      excerpt: record.excerpt,
      content: record.content,
      category: {
        slug: record.category_slug,
        name: record.category_name,
      },
      author: publicArticleAuthor(record.author),
      location: record.location,
      marketId: inferMarketFromLocation(record.location),
      imageUrl: record.image_url,
      photos,
      readingTime: record.reading_time,
      featured: record.is_featured,
      pullQuote: record.pull_quote,
      approvalStatus: record.approval_status,
      publishedAt: record.published_at,
    };
  } catch (error) {
    console.error("[API] Error fetching article by ID:", error);
    return null;
  }
}

export async function fetchArticleBySlug(slug: string): Promise<Article | null> {
  try {
    const allArticles = await fetchSupabaseArticles();

    let matchedArticle = allArticles.find(a => a.slug === slug);
    if (!matchedArticle) {
      matchedArticle = allArticles.find(a => a.id === slug);
    }
    if (!matchedArticle) {
      // Card links use the full title slug with no ID suffix
      matchedArticle = allArticles.find(a => titleSlug(a.title) === slug);
    }
    if (!matchedArticle) {
      const idSuffix = extractIdFromSlug(slug);
      if (idSuffix) {
        matchedArticle = allArticles.find(a => a.id.endsWith(idSuffix));
      }
    }

    // If not found in the approved/public feed, try fetching directly by ID
    // This handles preview links where the editor shares an approved article URL
    // before it appears in the main feed
    if (!matchedArticle) {
      matchedArticle = await fetchArticleByIdDirect(slug) ?? undefined;
    }

    return matchedArticle || null;
  } catch (error) {
    console.error("[API] Error fetching article:", error);
    return null;
  }
}

export async function fetchFeaturedArticles(market?: string): Promise<Article[]> {
  return fetchArticles({ market, featured: true });
}

export async function fetchAllArticles(market?: string): Promise<Article[]> {
  return fetchArticles({ market });
}

// Get all article slugs for static generation
export async function getAllArticleSlugs(): Promise<string[]> {
  const articles = await fetchArticles({});
  return articles.map(a => a.slug || a.id);
}

// ==================== LISTINGS ====================
//
// The website shows listings from Hedgerow Exclusive Properties only.
// Every other listing in `featured_listings` is hidden from the site (the
// database and the app are untouched). To show all listings again, set
// LISTING_BROKERAGE_FILTER to null.
//
// Listings are attributed to the brokerage. The individual broker's name,
// phone and email are never selected from the database and never rendered.

const LISTING_BROKERAGE_FILTER: string | null = "hedgerow";
export const LISTING_BROKERAGE_NAME = "Hedgerow Exclusive Properties";

// Columns the website is allowed to read. broker_phone and broker_email are
// deliberately left out. broker_name is read only so it can be removed from
// the description text, and is dropped before the listing leaves this file.
const LISTING_COLUMNS =
  "id,address,village,price,listing_type,beds,baths,sqft,acres,year_built,image_url,image_urls,broker_name,broker_company,description,featured,created_at,rental_pricing";

interface SupabaseListingRecord {
  id: string;
  address: string;
  village: string;
  price: number;
  listing_type: string | null;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  acres: number | null;
  year_built: number | null;
  image_url: string | null;
  image_urls: string | null;
  broker_name: string | null;
  broker_company: string | null;
  description: string | null;
  featured: boolean | null;
  created_at: string;
  rental_pricing?: string | { period?: string; price?: number }[] | null;
}

// Infer marketId from village name
function inferMarketFromVillage(village?: string): string {
  if (!village) return "hamptons";
  const v = village.toLowerCase();
  if (v.includes("palm beach") || v.includes("west palm") || v.includes("boca") || v.includes("jupiter")) return "palm-beach";
  if (v.includes("miami") || v.includes("coral gables") || v.includes("coconut grove") || v.includes("brickell") || v.includes("key biscayne")) return "miami";
  if (v.includes("aspen") || v.includes("snowmass") || v.includes("basalt")) return "aspen";
  return "hamptons";
}

// Remove any sentence of the description that names the individual broker,
// or that contains an email address or a phone number.
export function scrubListingDescription(description: string | null, brokerName: string | null): string {
  if (!description) return "";
  const nameParts = (brokerName || "")
    .split(/\s+/)
    .map((part) => part.replace(/[^A-Za-z'-]/g, ""))
    .filter((part) => part.length >= 4)
    .map((part) => part.toLowerCase());
  const email = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
  const phone = /(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}/;

  return description
    .split(/\n+/)
    .map((paragraph) =>
      paragraph
        .split(/(?<=[.!?])\s+/)
        .filter((sentence) => {
          const lower = sentence.toLowerCase();
          if (email.test(sentence) || phone.test(sentence)) return false;
          return !nameParts.some((part) => lower.includes(part));
        })
        .join(" ")
        .trim()
    )
    .filter(Boolean)
    .join("\n\n");
}

// Listings confirmed on the official Hedgerow site, with the status shown
// there. Checked 30 November 2026 against
// https://hedgerowexclusive.com/portfolio/public-listings/
//
// Prices are NOT taken from this list. The site shows the price in the
// database (featured_listings), the same price the app shows. This list only
// marks in contract status, and marks a shared listing page as confirmed so
// search engines index it. It no longer decides which listings appear.
const HEDGEROW_CURRENT: Record<string, { price: number; inContract?: boolean }> = {
  "70 & 71 cobb lane": { price: 82500000 },
  "70 cobb lane": { price: 42500000 },
  "71 cobb lane": { price: 39950000 },
  "582 & 598 halsey lane": { price: 38900000 },
  "40 & 42 deforest road": { price: 37500000 },
  "9 mitchell dunes lane": { price: 33995000 },
  "448 further lane": { price: 32500000 },
  "1880 meadow lane": { price: 25995000 },
  "582 halsey lane": { price: 25900000 },
  "14 st marys lane": { price: 19950000 },
  "109 hand lane": { price: 17950000 },
  "63 jericho road": { price: 11995000 },
  "272 old montauk highway": { price: 11495000 },
  "351 jobs lane": { price: 9650000, inContract: true },
  "58 cove hollow road": { price: 7995000 },
  "8 margarets drive": { price: 6250000 },
  "15 jackson road": { price: 5950000 },
  "2 hilltop lane": { price: 3995000 },
  "15 edgemere street": { price: 3599000 },
  "568 old sag harbor road": { price: 3550000 },
  "47 herne place": { price: 2599000 },
  "10 winterberry lane": { price: 2490000 },
  "298 & 300 east montauk highway": { price: 2150000 },
  "106 laurel drive": { price: 1495000 },
};

// "70 & 71 Cobb Lane, Water Mill, NY 11976" -> "70 & 71 cobb lane"
export function listingKey(address: string): string {
  return (address || "")
    .split(",")[0]
    .toLowerCase()
    .replace(/\band\b/g, "&")
    .replace(/['’.]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** True when the official Hedgerow list confirms this address: the same test the listing page uses to allow indexing. */
export function isConfirmedListing(address: string): boolean {
  return listingKey(address) in HEDGEROW_CURRENT;
}

function toListing(record: SupabaseListingRecord): Listing {
  const current = HEDGEROW_CURRENT[listingKey(record.address)];
  let imageUrls: string[] = [];
  if (record.image_urls) {
    try {
      const parsed = JSON.parse(record.image_urls);
      if (Array.isArray(parsed)) imageUrls = parsed.filter((u) => typeof u === "string" && !isStockPhoto(u));
    } catch {
      imageUrls = [];
    }
  }

  return {
    id: record.id,
    address: record.address,
    village: record.village,
    marketId: inferMarketFromVillage(record.village),
    price: record.price,
    // The confirmed list is keyed by address, so only a sale can be in contract from it.
    inContract: record.listing_type !== "rental" && !!current?.inContract,
    listingType: record.listing_type === "rental" ? "rental" : "sale",
    beds: record.beds ?? undefined,
    baths: record.baths ?? undefined,
    sqft: record.sqft ?? undefined,
    acres: record.acres ?? undefined,
    yearBuilt: record.year_built ?? undefined,
    // Never a stock photo: no real photo means a plain blank tile.
    imageUrl: (record.image_url && !isStockPhoto(record.image_url) ? record.image_url : "") || imageUrls[0] || "",
    imageUrls,
    brokerage: LISTING_BROKERAGE_NAME,
    description: scrubListingDescription(record.description, record.broker_name),
    featured: !!record.featured,
    rentalPricing: parseRentalPricing(record.rental_pricing),
    createdAt: record.created_at,
  };
}

function parseRentalPricing(raw: SupabaseListingRecord["rental_pricing"]): { period: string; price: number }[] | undefined {
  let value: unknown = raw;
  if (typeof value === "string") {
    try {
      value = JSON.parse(value);
    } catch {
      return undefined;
    }
  }
  if (!Array.isArray(value)) return undefined;
  const rows = value
    .filter((r): r is { period: string; price: number } => !!r && typeof r.period === "string" && typeof r.price === "number")
    .map((r) => ({ period: r.period, price: r.price }));
  return rows.length ? rows : undefined;
}

// One listing by id, for the page a shared link opens. Unlike the Listings
// page, this does not hide a listing that is missing from HEDGEROW_CURRENT:
// a link someone texted must still open (the page marks those noindex).
// Returns the listing plus whether it is a Hedgerow listing and whether the
// official site confirms it today.
export async function fetchListingById(
  id: string
): Promise<{ listing: Listing; hedgerow: boolean; confirmed: boolean } | null> {
  if (!/^[A-Za-z0-9_-]{1,160}$/.test(id)) return null;
  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/featured_listings?select=${LISTING_COLUMNS}&id=eq.${encodeURIComponent(id)}&limit=1`,
      {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        next: { revalidate: 300 },
      }
    );
    if (!response.ok) return null;
    const records: SupabaseListingRecord[] = await response.json();
    const record = records[0];
    if (!record) return null;
    const hedgerow = /hedgerow/i.test(`${record.broker_company ?? ""} ${record.broker_name ?? ""}`);
    const confirmed = listingKey(record.address) in HEDGEROW_CURRENT;
    const listing = toListing(record);
    // Another brokerage's listing is credited to that company, never to Hedgerow.
    if (!hedgerow) listing.brokerage = (record.broker_company || "").trim();
    return { listing, hedgerow, confirmed };
  } catch (error) {
    console.error("[API] Error fetching listing:", error);
    return null;
  }
}

export async function fetchListings(options?: {
  market?: string;
  limit?: number;
}): Promise<Listing[]> {
  try {
    // Hedgerow rows carry the name in broker_name; broker_company is blank on
    // all of them, so match either column.
    const filter = LISTING_BROKERAGE_FILTER
      ? `&or=(broker_company.ilike.*${encodeURIComponent(LISTING_BROKERAGE_FILTER)}*,broker_name.ilike.*${encodeURIComponent(LISTING_BROKERAGE_FILTER)}*)`
      : "";
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/featured_listings?select=${LISTING_COLUMNS}${filter}&order=price.desc`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        next: { revalidate: 300 },
      }
    );

    if (!response.ok) {
      console.error("[API] Supabase listings fetch failed:", response.status);
      return [];
    }

    const records: SupabaseListingRecord[] = await response.json();

    // Second check in code, in case the database filter is ever loosened.
    let listings = records
      .filter(
        (record) =>
          !LISTING_BROKERAGE_FILTER ||
          `${record.broker_company ?? ""} ${record.broker_name ?? ""}`.toLowerCase().includes(LISTING_BROKERAGE_FILTER)
      )
      .map(toListing)
      .sort((a, b) => b.price - a.price);

    if (options?.market) {
      listings = listings.filter((l) => l.marketId === options.market);
    }
    if (options?.limit) {
      listings = listings.slice(0, options.limit);
    }
    return listings;
  } catch (error) {
    console.error("[API] Error fetching listings:", error);
    return [];
  }
}

// ==================== MARKETS ====================

export async function fetchMarkets(): Promise<Market[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/public/markets`, {
      next: { revalidate: 3600 },
    });

    if (!response.ok) {
      console.error(`[API] Failed to fetch markets: ${response.status}`);
      return getDefaultMarkets();
    }

    const data = await response.json();
    return data.markets || getDefaultMarkets();
  } catch (error) {
    console.error("[API] Error fetching markets:", error);
    return getDefaultMarkets();
  }
}

// Fallback markets in case API is unavailable
function getDefaultMarkets(): Market[] {
  return [
    {
      id: "hamptons",
      name: "The Hamptons",
      shortName: "Hamptons",
      description: "Luxury real estate on Long Island's East End",
      region: "New York",
    },
    {
      id: "palm-beach",
      name: "Palm Beach",
      shortName: "Palm Beach",
      description: "Florida's premier oceanfront luxury market",
      region: "Florida",
    },
    {
      id: "miami",
      name: "Miami",
      shortName: "Miami",
      description: "South Florida's vibrant luxury real estate scene",
      region: "Florida",
    },
    {
      id: "aspen",
      name: "Aspen",
      shortName: "Aspen",
      description: "Colorado's premier mountain luxury destination",
      region: "Colorado",
    },
  ];
}

// ==================== CATEGORIES ====================

export const CATEGORIES = [
  { slug: "trades", name: "Trades", description: "Notable property transactions" },
  { slug: "market", name: "Market", description: "Market trends and analysis" },
  { slug: "insights", name: "Insights", description: "Statistics and market intelligence" },
  { slug: "policy", name: "Policy", description: "Zoning, regulations, legal developments" },
  { slug: "listings", name: "Listings", description: "Featured properties and new listings" },
];

// ==================== UTILITIES ====================

export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 80);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function formatPrice(price: number): string {
  return `$${Math.round(price).toLocaleString("en-US")}`;
}

export function getMarketById(id: string): Market | undefined {
  const markets = getDefaultMarkets();
  return markets.find((m) => m.id === id);
}
