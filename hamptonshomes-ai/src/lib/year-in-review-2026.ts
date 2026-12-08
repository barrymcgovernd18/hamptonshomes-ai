import type { BlogChart, BlogChartRow, BlogChartSeries, BlogPost } from "./blog";
import chartFile from "./year-in-review-2026.charts.json";

/**
 * 2026 Hamptons luxury ($5M+) year in review.
 * Prose is the approved draft. Chart figures are the approved chart file.
 * Do not round, revise, or restate either set of numbers.
 */

const H = {
  southampton: "/blog/southampton-luxury-market-overview-2026-10",
  waterMill: "/blog/water-mill-luxury-market-overview-2026-10",
  bridgehampton: "/blog/bridgehampton-luxury-market-overview-2026-10",
  sagaponack: "/blog/sagaponack-luxury-market-overview-2026-10",
  wainscott: "/blog/wainscott-luxury-market-snapshot-2026-10",
  eastHampton: "/blog/east-hampton-luxury-market-overview-2026-10",
  amagansett: "/blog/amagansett-luxury-market-overview-2026-10",
  montauk: "/blog/montauk-luxury-market-overview-2026-10",
  sagHarbor: "/blog/sag-harbor-village-luxury-market-overview-2026-10",
  northHaven: "/blog/north-haven-luxury-market-2026-10",
  shelter: "/blog/shelter-island-luxury-market-2026-10",
} as const;

const MARKET_HREF: Record<string, string> = {
  Southampton: H.southampton,
  "East Hampton": H.eastHampton,
  "Water Mill": H.waterMill,
  Bridgehampton: H.bridgehampton,
  Sagaponack: H.sagaponack,
  "Sag Harbor and Noyac": H.sagHarbor,
  Amagansett: H.amagansett,
  Wainscott: H.wainscott,
  "North Haven": H.northHaven,
  Montauk: H.montauk,
  "Shelter Island": H.shelter,
};

const TIER_ORDER = ["$5M to $10M", "$10M to $20M", "$20M and above"] as const;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type RawRow = {
  label: string;
  value: number;
  display: string;
  detail?: string;
  highlight?: boolean;
  thin?: boolean;
  deed_only?: boolean;
};

type RawSeries = { name: string; rows: RawRow[] };

type RawCharts = {
  charts: {
    "volume-by-year": { title: string; subtitle: string; rows: RawRow[] };
    "median-average": { title: string; subtitle: string; series: RawSeries[] };
    "price-tiers": {
      title: string;
      subtitle: string;
      rows: { label: string; tiers: Record<string, number>; total: number }[];
    };
    quarterly: { title: string; subtitle: string; series: RawSeries[] };
    "volume-by-market": { title: string; subtitle: string; series: RawSeries[] };
    "top-10": { title: string; subtitle: string; rows: RawRow[] };
  };
};

const charts = (chartFile as RawCharts).charts;

function rowsOf(rows: RawRow[], hrefs?: Record<string, string>): BlogChartRow[] {
  return rows.map((row) => ({
    label: row.label,
    value: row.value,
    display: row.display,
    detail: row.detail,
    highlight: row.highlight,
    thin: row.thin,
    href: hrefs?.[row.label],
  }));
}

function seriesOf(series: RawSeries[], hrefs?: Record<string, string>): BlogChartSeries[] {
  return series.map((item) => ({ name: item.name, rows: rowsOf(item.rows, hrefs) }));
}

function saleDetail(detail?: string) {
  if (!detail) return detail;
  const match = /^(.*), (\d{4})-(\d{2})-(\d{2})$/.exec(detail);
  if (!match) return detail;
  const month = MONTHS[Number(match[3]) - 1];
  if (!month) return detail;
  return `${match[1]}, ${month} ${Number(match[4])}`;
}

function reviewCharts(): Record<string, BlogChart> {
  const volume = charts["volume-by-year"];
  const median = charts["median-average"];
  const tiers = charts["price-tiers"];
  const quarterly = charts.quarterly;
  const markets = charts["volume-by-market"];
  const top = charts["top-10"];

  return {
    "volume-by-year": {
      variant: "review",
      kind: "columns",
      title: volume.title,
      subtitle: volume.subtitle,
      rows: rowsOf(volume.rows),
    },
    "median-average": {
      variant: "review",
      kind: "dual-trend",
      title: median.title,
      subtitle: median.subtitle,
      rows: rowsOf(median.series[0]?.rows ?? []),
      series: seriesOf(median.series),
    },
    "price-tiers": {
      variant: "review",
      kind: "stacked",
      title: tiers.title,
      subtitle: tiers.subtitle,
      rows: tiers.rows.map((row) => ({
        label: row.label,
        value: row.total,
        display: String(row.total),
        highlight: row.label === "2026",
        segments: TIER_ORDER.map((label) => ({
          label,
          value: row.tiers[label],
          display: String(row.tiers[label]),
        })),
      })),
    },
    quarterly: {
      variant: "review",
      kind: "grouped-columns",
      title: quarterly.title,
      subtitle: quarterly.subtitle,
      rows: rowsOf(quarterly.series[1]?.rows ?? quarterly.series[0]?.rows ?? []),
      series: seriesOf(quarterly.series),
    },
    "volume-by-market": {
      variant: "review",
      kind: "grouped-bars",
      title: markets.title,
      subtitle: markets.subtitle,
      caption: "An asterisk marks fewer than 10 sales in 2026.",
      rows: rowsOf(markets.series[0]?.rows ?? [], MARKET_HREF),
      series: seriesOf(markets.series, MARKET_HREF),
    },
    "top-10": {
      variant: "review",
      kind: "bars",
      title: top.title,
      subtitle: top.subtitle,
      caption: "A dagger marks a recorded deed.",
      rows: top.rows.map((row) => ({
        label: row.label,
        value: row.value,
        display: row.display,
        detail: saleDetail(row.detail),
        deed: row.deed_only,
      })),
    },
  };
}

export const yearInReviewPosts: BlogPost[] = [
  {
    slug: "hamptons-luxury-market-year-in-review-2026",
    title: "Hamptons Luxury Year in Review 2026: 276 Sales, $2.96 billion",
    excerpt:
      "276 sales at $5 million and above from January 1 through December 4, 2026, $2.96 billion. Median $8.1 million and average $10.7 million, against 252 sales and $2.99 billion over the same dates in 2025.",
    date: "2026-12-08",
    dateModified: "2026-12-08",
    author: "Barry McGovern",
    category: "Market Report",
    image: "/images/43-east-dune-lane.jpg",
    authorBox: true,
    hideCta: true,
    about: [
      "Southampton",
      "Water Mill",
      "Bridgehampton",
      "Sagaponack",
      "Wainscott",
      "East Hampton",
      "Sag Harbor",
      "North Haven",
      "Shelter Island",
      "Amagansett",
      "Montauk",
    ],
    keywords:
      "Hamptons luxury market 2026, Hamptons real estate year in review, $5 million sales, East End luxury market, Southampton, East Hampton",
    metaDescription:
      "276 sales at $5 million and above through December 4, 2026, $2.96 billion in all. Median $8.1 million. Average $10.7 million.",
    charts: reviewCharts(),
    content: `
*$5 million and above, January 1 through December 4, 2026, compared with the same dates in 2025.*

## The year in numbers

- **276 sales, $2.96 billion.** 2025 over the same dates: 252 sales, $2.99 billion. Sales up 10%, dollars down 1%. The 2026 count has already passed all of 2025 (270 sales, $3.21 billion).
- **Median $8.1M, average $10.7M.** 2025: $7.8M median, $11.8M average.
- **96 sales at $10 million and above, 27 at $20 million and above.** 2025: 93 and 30.
- **5 sales at $40 million and above**, led by 43 East Dune Lane at $72.0M. 2025 over the same dates: 8.
- **Buyers paid a median 91.8% of the original list price** (2025: 90.0%). Median 249 days from list to close (2025: 276).

## More sales, the same dollars

{{chart:volume-by-year}}

2026 is the second busiest year in the data by sales count (276, behind 307 in 2021) and the third by dollars, behind 2021 ($3.18 billion) and 2025 ($2.99 billion). Volume is within 0.9% of 2025 on 24 more sales.

{{chart:median-average}}

The median moved from $7.8M to $8.1M. The average eased from $11.8M to $10.7M. The top end was thinner: 27 sales at $20 million and above against 30, and 2025 included a $115.0M sale.

## Where the sales sit

{{chart:price-tiers}}

65% of 2026 sales, 180 of 276, closed between $5 million and $10 million. 69 closed between $10 million and $20 million and 27 cleared $20 million. The $10 million and above group is 96 sales, up from 93.

## The year by quarter

{{chart:quarterly}}

- **Q1:** 64 sales, $876M, against 53 sales and $583M in 2025. Q1 carried the two largest sales of the year, $72.0M and $59.0M.
- **Q2:** 83 sales, $882M, the busiest quarter of the year and up 4% on 2025.
- **Q3:** 63 sales, $521M, against 66 sales and $838M. Sale counts were close; dollars were not. The largest Q3 sale was $23.0M against $115.0M in 2025, and Q3 had 1 sale at $20 million and above against 6 in Q3 2025.
- **Q4 to date (Oct 1 to Dec 4):** 66 sales, $680M, against 57 sales and $717M over the same dates in 2025. Full-quarter 2025 was 75 sales and $938M.

## By market

{{chart:volume-by-market}}

- **Up:** [Sagaponack](${H.sagaponack}) ($268.1M on 17 sales, from $173.6M), [Southampton](${H.southampton}) ($679.4M on 54 sales, from $592.7M), [North Haven](${H.northHaven}) ($123.4M on 11 sales, from $38.1M), [Sag Harbor](${H.sagHarbor}) and Noyac ($239.3M on 36 sales, from $186.7M).
- **Down:** [East Hampton](${H.eastHampton}) ($520.6M, from $743.5M), [Bridgehampton](${H.bridgehampton}) ($345.3M, from $470.2M), [Amagansett](${H.amagansett}) ($133.4M, from $203.9M).
- **[Southampton](${H.southampton})** was the largest market by dollars at $679.4M across 54 sales, median $10.5M. **[East Hampton](${H.eastHampton})** was second at $520.6M on 49 sales, down from $743.5M.
- **[Sagaponack](${H.sagaponack})** had the highest median of any market with 10 or more sales: $13.5M on 17 sales.
- **South of the highway** ([Southampton](${H.southampton}), [Water Mill](${H.waterMill}), [Bridgehampton](${H.bridgehampton}), [Sagaponack](${H.sagaponack}) and [East Hampton](${H.eastHampton}), where the side is known) took 113 sales and $1.56 billion. North of the highway: 77 sales and $591.0M, or 27% of classified dollars against 17% in 2025 (128 south sales, $1.91 billion; 53 north sales, $404.2M).

Small samples: [Wainscott](${H.wainscott}) (9), [Montauk](${H.montauk}) (8) and [Shelter Island](${H.shelter}) (8) have fewer than 10 sales in 2026, and 2025 comparisons for [North Haven](${H.northHaven}) (5) and [Shelter Island](${H.shelter}) (2) rest on a handful of deals. Treat those percentage moves as direction only.

## The ten largest sales

{{chart:top-10}}

| Address | Market | Price | Closed |
|---|---|---:|---|
| 43 East Dune Lane | [East Hampton South](${H.eastHampton}) | $72.0M | Mar 2026 |
| 115 Beach Lane | [Wainscott](${H.wainscott}) | $59.0M | Mar 2026 |
| 9 West Dune Lane (recorded deed) | [East Hampton South](${H.eastHampton}) | $45.0M | May 2026 |
| 55 Dunes Lane | [Amagansett](${H.amagansett}) | $43.5M | Feb 2026 |
| 137 Murray Lane | [Southampton South](${H.southampton}) | $41.65M | Oct 2026 |
| 160 Wyandanch Lane | [Southampton South](${H.southampton}) | $38.5M | Dec 2026 |
| 42 Hither Lane and 55 Middle Lane | [East Hampton South](${H.eastHampton}) | $30.0M | Jan 2026 |
| 112-114 and 126 Old Montauk Highway | [Montauk](${H.montauk}) | $30.0M | Apr 2026 |
| Undisclosed address, Southampton | [Southampton South](${H.southampton}) | $29.5M | Jan 2026 |
| 346 Meadow Lane | [Southampton South](${H.southampton}) | $28.0M | Jan 2026 |

Together these ten sales total $417.15M, or 14% of 2026 volume.

## What it means for 2027

- **Breadth at $10 million and above.** 96 sales is the second highest count in the five-year data, behind 98 in 2021. At $20 million and above it was 27 against 30 in 2025.
- **Buyers are still negotiating.** The median sale closed at 91.8% of original list price, and 17% of sales closed at or above it. Median time from list to close was 249 days, against 276 in 2025.
- **Price per square foot eased about 5%.** Median $1,431 per square foot in 2026 on 221 homes, against $1,510 on 202 homes in 2025 (square footage is as reported in the MLS).
- **Fall closings held up.** 66 sales since October 1 against 57 over the same dates last year.

Thinking about selling or buying at this level? [Request a confidential valuation](/contact).

---

**Source and cutoff.** Closed sales of $5 million and above across [Southampton](${H.southampton}), [Water Mill](${H.waterMill}), [Bridgehampton](${H.bridgehampton}), [Sagaponack](${H.sagaponack}), [Wainscott](${H.wainscott}), [East Hampton](${H.eastHampton}), [Amagansett](${H.amagansett}), [Montauk](${H.montauk}), [Sag Harbor](${H.sagHarbor}), Noyac, [North Haven](${H.northHaven}) and [Shelter Island](${H.shelter}), from EastEndLI (MLS) plus recorded deeds. Data runs through December 4, 2026; sales closing or recorded after that date, and late-reported sales, are not included, so December figures will be revised. 2025 comparisons use January 1 to December 4, 2025 unless stated. 276 sales include 11 land sales and 17 recorded-deed sales not listed in the MLS. List-price statistics cover 211 of 276 sales in 2026, because some late-2026 records do not carry a list price. Sale dates are as reported and may differ from recording dates.
`,
  },
];
