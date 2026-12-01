import type { ArticleFigure as Figure, BarPanel, TableFigure } from "@/lib/articleFigures";

// Charts are drawn in HTML so they stay sharp, scale with the text and can be
// read by a screen reader. One series, one colour: the emphasised bar is stone,
// the rest a quieter tone of the same.

function Bars({ panel }: { panel: BarPanel }) {
  const max = Math.max(...panel.bars.map((b) => b.value));
  const hasEmphasis = panel.bars.some((b) => b.emphasis);
  return (
    <div>
      <h3 className="meta mb-4 text-tide">{panel.heading}</h3>
      <dl className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
        {panel.bars.map((bar) => {
          const text = bar.display ?? String(bar.value);
          const strong = bar.emphasis || !hasEmphasis;
          return (
            <div key={bar.label} className="figure-row contents">
              <dt className={`whitespace-nowrap text-[0.9375rem] ${bar.emphasis ? "text-snow" : "text-tide"}`}>{bar.label}</dt>
              <dd className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`figure-bar block h-[0.875rem] rounded-r-[4px] ${strong ? "bg-stone" : "bg-stone/35"}`}
                  style={{ width: `${Math.max((bar.value / max) * 82, 1.5)}%` }}
                />
                <span className={`text-[0.9375rem] tabular-nums ${bar.emphasis ? "text-snow" : "text-snow/80"}`}>{text}</span>
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

function Table({ figure }: { figure: TableFigure }) {
  const max = Math.max(...figure.rows.map((r) => r.barValue ?? 0));
  const bar = (value: number) => (
    <span
      aria-hidden="true"
      className="figure-bar mt-2 block h-[0.375rem] rounded-r-[3px] bg-stone"
      style={{ width: `${Math.max((value / max) * 100, 3)}%`, minWidth: "0.375rem" }}
    />
  );
  return (
    <>
      {/* Phones: one block per row, so nothing scrolls sideways. */}
      <ul className="sm:hidden">
        {figure.rows.map((row) => (
          <li key={row.cells[0]} className="figure-row border-b border-rule py-4 first:pt-0 last:border-b-0 last:pb-0">
            <div className="text-[1rem] leading-snug text-snow">{row.cells[0]}</div>
            {row.cells.slice(1).map((cell, i) => {
              const index = i + 1;
              return index === figure.barColumn && row.barValue !== undefined ? (
                <div key={index} className="mt-2">
                  <span className="text-[1.125rem] tabular-nums text-snow">{cell}</span>
                  {bar(row.barValue)}
                </div>
              ) : null;
            })}
            <div className="mt-3 text-[0.875rem] text-tide">
              {row.cells
                .map((cell, index) => (index === 0 || index === figure.barColumn ? null : `${figure.columns[index]}: ${cell}`))
                .filter(Boolean)
                .join("  ·  ")}
            </div>
            {row.note && <div className="mt-1 text-[0.8125rem] text-tide">{row.note}</div>}
          </li>
        ))}
      </ul>
      <table className="hidden w-full border-collapse text-left text-[0.9375rem] sm:table">
        <thead>
          <tr className="border-b border-rule">
            {figure.columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                className={`meta pb-3 pr-6 font-normal text-tide last:pr-0 ${index === figure.barColumn ? "w-[9.5rem]" : ""}`}
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {figure.rows.map((row) => (
            <tr key={row.cells[0]} className="figure-row border-b border-rule align-top last:border-b-0">
              {row.cells.map((cell, index) => (
                <td key={index} className={`py-4 pr-6 last:pr-0 ${index === 0 ? "text-snow" : "text-snow/80"}`}>
                  {index === figure.barColumn && row.barValue !== undefined ? (
                    <>
                      <span className="tabular-nums text-snow">{cell}</span>
                      {bar(row.barValue)}
                    </>
                  ) : (
                    cell
                  )}
                  {index === 0 && row.note && <span className="mt-1 block text-[0.8125rem] text-tide">{row.note}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default function ArticleFigure({ figure }: { figure: Figure }) {
  return (
    <figure className="my-12 border-y border-rule py-9">
      <figcaption className="mb-7 text-[1.375rem] leading-snug text-snow">{figure.title}</figcaption>
      {figure.kind === "bars" ? (
        <div className={figure.panels.length > 1 ? "grid gap-9 sm:grid-cols-2 sm:gap-12" : ""}>
          {figure.panels.map((panel) => (
            <Bars key={panel.heading} panel={panel} />
          ))}
        </div>
      ) : (
        <Table figure={figure} />
      )}
      <div className="mt-7 text-[0.8125rem] text-tide">Source: {figure.source}</div>
    </figure>
  );
}
