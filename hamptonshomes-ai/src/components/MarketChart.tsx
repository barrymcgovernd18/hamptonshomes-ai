import Link from "next/link";
import type { BlogChart, BlogChartRow, BlogChartSeries } from "@/lib/blog";

const OCEAN = "#1f3a44";
const SLATE = "#8aa4ad";
const TIER_COLORS = ["#d5e3e6", "#6d8b94", "#1f3a44"];
const TIER_INK = ["#1f3a44", "#f4f0e8", "#f4f0e8"];

/**
 * Year-in-review charts. The drawing is decorative.
 * The same figures sit in a table for assistive tech, using the display strings from the data.
 */
export default function MarketChart({ spec, className = "" }: { spec: BlogChart; className?: string }) {
  return (
    <figure className={className}>
      <figcaption>
        <span className="eyebrow text-ocean">{spec.title}</span>
        {spec.subtitle ? <span className="mt-2 block font-serif text-[1.15rem] font-light italic leading-snug text-ink-faint">{spec.subtitle}</span> : null}
      </figcaption>
      <div className="mt-8" aria-hidden="true">
        {spec.kind === "dual-trend" ? <DualTrend series={spec.series ?? []} /> : null}
        {spec.kind === "stacked" ? <Stacked rows={spec.rows} /> : null}
        {spec.kind === "grouped-columns" ? <GroupedColumns series={spec.series ?? []} /> : null}
        {spec.kind === "grouped-bars" ? <GroupedBars series={spec.series ?? []} /> : null}
        {spec.kind === "bars" ? <Ranked rows={spec.rows} /> : null}
        {spec.kind === "columns" || !spec.kind ? <Columns rows={spec.rows} /> : null}
      </div>
      <div className="sr-only">
        <table>
          <caption>{spec.title}</caption>
          <tbody>
            {screenRows(spec).map((row) => (
              <tr key={row.key}>
                {row.cells.map((cell, index) =>
                  index === 0 ? <th key={cell} scope="row">{cell}</th> : <td key={`${row.key}-${index}`}>{cell}</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {spec.caption ? <p className="mt-6 border-t border-ink/15 pt-4 text-[12px] leading-relaxed text-ink-faint">{spec.caption}</p> : null}
    </figure>
  );
}

function screenRows(spec: BlogChart): { key: string; cells: string[] }[] {
  if (spec.kind === "dual-trend" || spec.kind === "grouped-columns" || spec.kind === "grouped-bars") {
    return (spec.series ?? []).flatMap((series) =>
      series.rows.map((row) => ({
        key: `${series.name}-${row.label}`,
        cells: [series.name, rowLabel(row), row.display, row.detail ?? ""].filter(Boolean),
      }))
    );
  }
  if (spec.kind === "stacked") {
    return spec.rows.flatMap((row) => [
      ...(row.segments ?? []).map((segment) => ({
        key: `${row.label}-${segment.label}`,
        cells: [row.label, segment.label, segment.display],
      })),
      { key: `${row.label}-total`, cells: [row.label, "Total", row.display] },
    ]);
  }
  return spec.rows.map((row) => ({
    key: row.label,
    cells: [rowLabel(row), row.deed ? `${row.display}, recorded deed` : row.display, row.detail ?? ""].filter(Boolean),
  }));
}

function rowLabel(row: BlogChartRow) {
  const thin = row.thin ? `${row.label} (fewer than 10 sales in 2026)` : row.label;
  return row.deed ? `${thin}, recorded deed` : thin;
}

function yearColor(name: string) {
  return name === "2026" ? OCEAN : SLATE;
}

function Legend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <ul className="mb-6 flex flex-wrap gap-x-5 gap-y-2">
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-2 text-[12px] tracking-wide text-ink-muted">
          <span className="inline-block h-2.5 w-2.5 shrink-0" style={{ background: item.color }} aria-hidden="true" />
          {item.name}
        </li>
      ))}
    </ul>
  );
}

function Columns({ rows }: { rows: BlogChartRow[] }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <div>
      <div className="relative h-56 border-b border-ink/10 sm:h-64">
        {[1, 2, 3].map((step) => (
          <span key={step} className="pointer-events-none absolute inset-x-0 border-t border-ink/10" style={{ bottom: `${(step / 3) * 100}%` }} />
        ))}
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${rows.length}, minmax(0, 1fr))` }}>
          {rows.map((row) => {
            const pct = (row.value / max) * 72;
            return (
              <div key={row.label} className="relative">
                <div
                  className="absolute inset-x-[18%] bottom-0 sm:inset-x-[26%]"
                  style={{
                    height: `${Math.max(pct, 1.5)}%`,
                    background: row.highlight ? OCEAN : SLATE,
                    boxShadow: row.highlight ? "inset 0 2px 0 #c9a96e" : undefined,
                  }}
                />
                <span
                  className="absolute inset-x-0 text-center font-serif text-[0.78rem] leading-none text-ink sm:text-[1.25rem]"
                  style={{ bottom: `calc(${pct}% + 0.55rem)` }}
                >
                  {row.display}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="grid" style={{ gridTemplateColumns: `repeat(${rows.length}, minmax(0, 1fr))` }}>
        {rows.map((row) => (
          <div key={row.label} className="px-0.5 pt-3 text-center">
            <span className="block text-[11px] leading-snug text-ink sm:text-[13px]">{row.label}</span>
            {row.detail ? <span className="mt-1 block text-[10px] leading-snug text-ink-faint sm:text-[11px]">{row.detail}</span> : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function DualTrend({ series }: { series: BlogChartSeries[] }) {
  const labels = series[0]?.rows.map((row) => row.label) ?? [];
  const n = Math.max(labels.length, 1);
  const values = series.flatMap((item) => item.rows.map((row) => row.value));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 1);
  const yMin = min - span * 0.55;
  const yMax = max + span * 0.35;
  const xOf = (index: number) => ((index + 0.5) / n) * 100;
  const yOf = (value: number) => ((value - yMin) / (yMax - yMin)) * 100;

  return (
    <div>
      <Legend items={series.map((item) => ({ name: item.name, color: item.name === "Median" ? OCEAN : SLATE }))} />
      <div className="relative h-52 border-b border-ink/10 sm:h-60">
        {[1, 2].map((step) => (
          <span key={step} className="pointer-events-none absolute inset-x-0 border-t border-ink/10" style={{ bottom: `${(step / 3) * 100}%` }} />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {series.map((item) => {
            const color = item.name === "Median" ? OCEAN : SLATE;
            const points = item.rows.map((row, index) => `${xOf(index)},${100 - yOf(row.value)}`).join(" ");
            return (
              <polyline
                key={item.name}
                points={points}
                fill="none"
                stroke={color}
                strokeWidth={item.name === "Median" ? 2.25 : 1.75}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            );
          })}
        </svg>
        {series.map((item) =>
          item.rows.map((row, index) => (
            <span
              key={`${item.name}-${row.label}`}
              className="absolute h-[9px] w-[9px] -translate-x-1/2 translate-y-1/2 rounded-full"
              style={{
                left: `${xOf(index)}%`,
                bottom: `${yOf(row.value)}%`,
                background: item.name === "Median" ? OCEAN : SLATE,
                boxShadow: row.label === "2026" ? "0 0 0 2px #c9a96e" : undefined,
              }}
            />
          ))
        )}
      </div>
      <div className="mt-3 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {labels.map((label, index) => (
          <div key={label} className="px-0.5 text-center">
            <span className="block text-[11px] text-ink-faint sm:text-[12px]">{label}</span>
            {series.map((item) => (
              <span
                key={item.name}
                className="mt-1 block font-serif text-[0.68rem] leading-tight sm:text-[0.95rem] lg:text-[1.05rem]"
                style={{ color: item.name === "Median" ? OCEAN : "#5e7278" }}
              >
                {item.rows[index]?.display}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Stacked({ rows }: { rows: BlogChartRow[] }) {
  const names = rows[0]?.segments?.map((segment) => segment.label) ?? [];
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <div>
      <Legend items={names.map((name, index) => ({ name, color: TIER_COLORS[index] ?? OCEAN }))} />
      <ol className="space-y-5 md:hidden">
        {rows.map((row) => (
          <li key={row.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="text-[13px] text-ink">{row.label}</span>
              <span className="font-serif text-[1.35rem] leading-none text-ink">{row.display}</span>
            </div>
            <TierBar row={row} />
          </li>
        ))}
      </ol>
      <div className="hidden md:block">
        <div className="relative h-64 border-b border-ink/10">
          {[1, 2, 3].map((step) => (
            <span key={step} className="pointer-events-none absolute inset-x-0 border-t border-ink/10" style={{ bottom: `${(step / 3) * 100}%` }} />
          ))}
          <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${rows.length}, minmax(0, 1fr))` }}>
            {rows.map((row) => {
              const pct = (row.value / max) * 74;
              return (
                <div key={row.label} className="relative">
                  <div className="absolute inset-x-[22%] bottom-0 flex flex-col-reverse" style={{ height: `${pct}%` }}>
                    {(row.segments ?? []).map((segment, index) => {
                      const share = row.value > 0 ? segment.value / row.value : 0;
                      const tall = pct * share > 11;
                      return (
                        <div
                          key={segment.label}
                          className="flex items-center justify-center"
                          style={{ flexGrow: segment.value, flexBasis: 0, background: TIER_COLORS[index] ?? OCEAN }}
                        >
                          {tall ? (
                            <span className="font-serif text-[0.95rem] leading-none" style={{ color: TIER_INK[index] ?? "#f4f0e8" }}>
                              {segment.display}
                            </span>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                  <span className="absolute inset-x-0 text-center font-serif text-[1.15rem] leading-none text-ink" style={{ bottom: `calc(${pct}% + 0.55rem)` }}>
                    {row.display}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${rows.length}, minmax(0, 1fr))` }}>
          {rows.map((row) => (
            <div key={row.label} className="px-1 pt-3 text-center">
              <span className="block text-[13px] text-ink">{row.label}</span>
              <span className="mt-1 block text-[11px] leading-snug text-ink-faint">
                {(row.segments ?? []).map((segment) => segment.display).join(" · ")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function TierBar({ row }: { row: BlogChartRow }) {
  return (
    <div>
      <div className="flex h-8 overflow-hidden bg-ink/[0.04]">
        {(row.segments ?? []).map((segment, index) => {
          const share = row.value > 0 ? (segment.value / row.value) * 100 : 0;
          return (
            <div
              key={segment.label}
              className="flex items-center justify-center"
              style={{ width: `${share}%`, background: TIER_COLORS[index] ?? OCEAN }}
            >
              {share >= 14 ? (
                <span className="font-serif text-[0.95rem] leading-none" style={{ color: TIER_INK[index] ?? "#f4f0e8" }}>
                  {segment.display}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-ink-muted">
        {(row.segments ?? []).map((segment, index) => (
          <span key={segment.label}>
            <span className="mr-1 inline-block h-2 w-2 align-middle" style={{ background: TIER_COLORS[index] ?? OCEAN }} />
            {segment.display}
          </span>
        ))}
      </p>
    </div>
  );
}

function GroupedColumns({ series }: { series: BlogChartSeries[] }) {
  const labels = series[0]?.rows.map((row) => row.label) ?? [];
  const max = Math.max(...series.flatMap((item) => item.rows.map((row) => row.value)), 1);
  const detail = (label: string) =>
    series
      .map((item) => item.rows.find((entry) => entry.label === label)?.detail)
      .filter(Boolean)
      .join(" · ");
  return (
    <div>
      <Legend items={series.map((item) => ({ name: item.name, color: yearColor(item.name) }))} />
      <ol className="space-y-5 md:hidden">
        {labels.map((label) => (
          <li key={label}>
            <p className="text-[13px] text-ink">{label}</p>
            <div className="mt-2 space-y-1.5">
              {series.map((item) => {
                const row = item.rows.find((entry) => entry.label === label);
                const pct = row ? (row.value / max) * 100 : 0;
                return (
                  <div key={item.name} className="grid grid-cols-[2.6rem_minmax(0,1fr)_4.5rem] items-center gap-2">
                    <span className="text-[11px] text-ink-faint">{item.name}</span>
                    <span className="block h-3 bg-ink/[0.05]">
                      <span className="block h-full" style={{ width: `${Math.max(pct, 1.5)}%`, background: yearColor(item.name) }} />
                    </span>
                    <span className="text-right font-serif text-[1.15rem] leading-none text-ink">{row?.display}</span>
                  </div>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-ink-faint">{detail(label)}</p>
          </li>
        ))}
      </ol>
      <div className="hidden md:grid md:grid-cols-4 md:gap-4">
        {labels.map((label) => (
          <div key={label} className="text-center">
            <div className="flex h-56 items-end justify-center gap-2 border-b border-ink/10">
              {series.map((item) => {
                const row = item.rows.find((entry) => entry.label === label);
                const pct = row ? (row.value / max) * 100 : 0;
                return (
                  <div key={item.name} className="flex h-full w-[42%] max-w-[4.5rem] flex-col justify-end">
                    <span className="mb-2 block text-center font-serif text-[1.05rem] leading-none text-ink">{row?.display}</span>
                    <div
                      className="w-full"
                      style={{
                        height: `${Math.max(pct, 1.5)}%`,
                        background: yearColor(item.name),
                        boxShadow: item.name === "2026" ? "inset 0 2px 0 #c9a96e" : undefined,
                      }}
                    />
                  </div>
                );
              })}
            </div>
            <span className="mt-2 block text-[13px] text-ink">{label}</span>
            <span className="mt-1 block text-[11px] leading-snug text-ink-faint">{detail(label)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function GroupedBars({ series }: { series: BlogChartSeries[] }) {
  const labels = series[0]?.rows.map((row) => row.label) ?? [];
  const max = Math.max(...series.flatMap((item) => item.rows.map((row) => row.value)), 1);
  const thin = new Set(series.find((item) => item.name === "2026")?.rows.filter((row) => row.thin).map((row) => row.label));
  return (
    <div>
      <Legend items={series.map((item) => ({ name: item.name, color: yearColor(item.name) }))} />
      <ol>
        {labels.map((label) => {
          const href = series[0]?.rows.find((row) => row.label === label)?.href;
          const name = thin.has(label) ? `${label}*` : label;
          return (
            <li key={label} className="border-b border-ink/10 py-3 first:border-t">
              <div className="grid items-center gap-2 sm:grid-cols-[minmax(0,12.5rem)_minmax(0,1fr)] sm:gap-5">
                {href ? (
                  <Link href={href} className="text-[13px] leading-tight text-ink transition-colors hover:text-ocean sm:text-[14px]">
                    {name}
                  </Link>
                ) : (
                  <span className="text-[13px] leading-tight text-ink sm:text-[14px]">{name}</span>
                )}
                <div className="space-y-1.5">
                  {series.map((item) => {
                    const row = item.rows.find((entry) => entry.label === label);
                    const pct = row ? (row.value / max) * 100 : 0;
                    return (
                      <div key={item.name} className="grid grid-cols-[minmax(0,1fr)_4.6rem] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_7.2rem] sm:gap-4">
                        <span className="relative block h-3 bg-ink/[0.05]">
                          <span
                            className="absolute inset-y-0 left-0"
                            style={{
                              width: `${Math.max(pct, row && row.value > 0 ? 1.5 : 0)}%`,
                              background: yearColor(item.name),
                            }}
                          />
                        </span>
                        <span className="text-right">
                          <span className="block font-serif text-[1.05rem] leading-none text-ink sm:text-[1.3rem]">{row?.display}</span>
                          {row?.detail ? <span className="mt-1 block text-[10px] text-ink-faint">{row.detail}</span> : null}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Ranked({ rows }: { rows: BlogChartRow[] }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  return (
    <ol className="space-y-4">
      {rows.map((row, index) => {
        const pct = (row.value / max) * 100;
        return (
          <li key={row.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[13px] leading-tight text-ink sm:text-[14px]">{row.label}</span>
              <span className="shrink-0 font-serif text-[1.25rem] leading-none text-ink sm:text-[1.45rem]">
                {row.display}
                {row.deed ? <span className="ml-0.5 text-[0.85em] text-ink-faint">†</span> : null}
              </span>
            </div>
            <span className="mt-2 block h-3 bg-ink/[0.05]">
              <span
                className="block h-full"
                style={{
                  width: `${Math.max(pct, 1.5)}%`,
                  background: index === 0 ? OCEAN : index < 6 ? "#3e5c66" : SLATE,
                  boxShadow: index === 0 ? "inset 3px 0 0 #c9a96e" : undefined,
                }}
              />
            </span>
            {row.detail ? <span className="mt-1.5 block text-[11px] text-ink-faint">{row.detail}</span> : null}
          </li>
        );
      })}
    </ol>
  );
}
