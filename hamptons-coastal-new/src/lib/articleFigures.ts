// Figures that accompany individual articles, keyed by article id.
// Every number here is taken from the article it sits in; a figure never
// introduces a fact the text does not state.

export interface BarDatum {
  label: string;
  value: number;
  /** Text shown beside the bar, e.g. "$87M". Defaults to the raw value. */
  display?: string;
  /** The bar the reader should look at first. */
  emphasis?: boolean;
}

export interface BarPanel {
  heading: string;
  bars: BarDatum[];
}

export interface BarFigure {
  kind: "bars";
  title: string;
  panels: BarPanel[];
  source: string;
}

export interface TableFigure {
  kind: "table";
  title: string;
  columns: string[];
  /** The column whose numbers are also drawn as a bar, by index. */
  barColumn?: number;
  rows: { cells: string[]; barValue?: number; note?: string }[];
  source: string;
}

export type ArticleFigure = (BarFigure | TableFigure) & {
  /** The figure is placed after this paragraph (zero-based). */
  afterParagraph: number;
};

const FIGURES: Record<string, ArticleFigure[]> = {
  gen_1795521600_hamptons_week_nov17: [
    {
      kind: "bars",
      afterParagraph: 2,
      title: "The week of November 17, three years running",
      panels: [
        {
          heading: "Contracts signed",
          bars: [
            { label: "2024", value: 37 },
            { label: "2025", value: 29 },
            { label: "2026", value: 22, emphasis: true },
          ],
        },
        {
          heading: "Total value",
          bars: [
            { label: "2024", value: 99, display: "$99M" },
            { label: "2025", value: 76, display: "$76M" },
            { label: "2026", value: 87, display: "$87M", emphasis: true },
          ],
        },
      ],
      source: "Hamptons.com weekly market data, East End Long Island listing system",
    },
    {
      kind: "bars",
      afterParagraph: 3,
      title: "Where the week's 22 contracts fell",
      panels: [
        {
          heading: "Contracts by price",
          bars: [
            { label: "Under $1M", value: 2 },
            { label: "$1M to $2M", value: 7 },
            { label: "$2M to $3M", value: 5 },
            { label: "$3M to $5M", value: 5 },
            { label: "$5M to $10M", value: 1 },
            { label: "$10M to $15M", value: 1 },
            { label: "$15M to $20M", value: 1 },
          ],
        },
      ],
      source: "Hamptons.com weekly market data, week of November 17, 2026",
    },
  ],
  gen_1795003200_meadow_lane_first_listing: [
    {
      kind: "table",
      afterParagraph: 5,
      title: "The four listings at a glance",
      columns: ["Property", "Asking", "House", "Land"],
      barColumn: 1,
      rows: [
        { cells: ["1800 Meadow Lane, Southampton", "$42.5M", "11,537 sq ft", "3.6 acres"], barValue: 42.5 },
        { cells: ["27 Meeting House Lane, Amagansett", "$9M", "4,500 sq ft", "0.3 acres"], barValue: 9 },
        {
          cells: ["6 Harbor Lane, Dering Harbor", "$6M", "Built 1914", "Not stated"],
          barValue: 6,
          note: "$18M with an adjoining 3.2 buildable acres",
        },
        { cells: ["140 North Ferry Road, Shelter Island", "$4.8M", "Pre-Revolutionary", "About 2.3 acres"], barValue: 4.8 },
      ],
      source: "Hamptons Real Estate Showcase, Realty Check, November 18, 2026",
    },
  ],
};

export function figuresFor(articleId: string): ArticleFigure[] {
  return FIGURES[articleId] ?? [];
}
