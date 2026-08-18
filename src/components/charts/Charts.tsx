import { motion } from 'framer-motion';
import { useId, useState } from 'react';

/* ============================================================================
   CHARTS
   ----------------------------------------------------------------------------
   Hand-rolled SVG — no charting dependency. Every chart here is single-series
   or a sequential ramp, so identity never rests on colour alone; where a scale
   has categories, each one carries a visible text label.

   Series colours are stepped for the dark plum surface (#271a4b) and validated
   for colour-vision separation and contrast:
     honey  #c97c10   blue #3f9ae8   mint #12a37c
   ========================================================================== */

export const SERIES = {
  honey: '#c97c10',
  blue: '#3f9ae8',
  mint: '#12a37c',
  /** Brighter variants for text/marks that need to read at small sizes. */
  honeyInk: '#ffcb6e',
  blueInk: '#7cc4ff',
  mintInk: '#4fe0b5',
};

const GRID = 'rgba(195,178,232,0.14)';
const AXIS_TEXT = '#8f7cbb';

/* -------------------------------------------------------------------------- */

export interface SeriesPoint {
  label: string;
  value: number;
  /** Rendered in the tooltip instead of the raw value when present. */
  display?: string;
}

/**
 * Line chart with a crosshair + tooltip. Used for accuracy over time.
 * `nullable` points (value < 0) are treated as gaps rather than zeros — a day
 * with no practice is missing data, not 0% accuracy.
 */
export function LineChart({
  data,
  color = SERIES.blue,
  inkColor = SERIES.blueInk,
  height = 160,
  yMax = 100,
  suffix = '%',
  title,
}: {
  data: SeriesPoint[];
  color?: string;
  inkColor?: string;
  height?: number;
  yMax?: number;
  suffix?: string;
  title: string;
}) {
  const gradId = useId();
  const [hover, setHover] = useState<number | null>(null);

  const W = 320;
  const H = height;
  const padL = 30;
  const padR = 8;
  const padT = 12;
  const padB = 22;

  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const valid = data.filter((d) => d.value >= 0);
  if (valid.length === 0) {
    return <EmptyChart title={title} height={height} />;
  }

  const x = (i: number) => padL + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  const y = (v: number) => padT + plotH - (Math.max(0, Math.min(yMax, v)) / yMax) * plotH;

  // Build the path, breaking it at gaps.
  let d = '';
  let open = false;
  data.forEach((pt, i) => {
    if (pt.value < 0) {
      open = false;
      return;
    }
    d += `${open ? 'L' : 'M'}${x(i).toFixed(1)} ${y(pt.value).toFixed(1)} `;
    open = true;
  });

  const areaPoints = data
    .map((pt, i) => (pt.value >= 0 ? `${x(i).toFixed(1)},${y(pt.value).toFixed(1)}` : null))
    .filter(Boolean) as string[];

  const area =
    areaPoints.length > 1
      ? `M${areaPoints[0].split(',')[0]},${padT + plotH} L${areaPoints.join(' L')} L${
          areaPoints[areaPoints.length - 1].split(',')[0]
        },${padT + plotH} Z`
      : '';

  const active = hover !== null ? data[hover] : null;

  return (
    <figure className="m-0">
      <figcaption className="sr-only">{title}</figcaption>
      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full"
          role="img"
          aria-label={title}
          onMouseLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.35" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* grid */}
          {[0, 0.25, 0.5, 0.75, 1].map((t) => (
            <g key={t}>
              <line
                x1={padL}
                x2={W - padR}
                y1={padT + plotH * t}
                y2={padT + plotH * t}
                stroke={GRID}
                strokeWidth="1"
              />
              <text
                x={padL - 6}
                y={padT + plotH * t + 3.5}
                textAnchor="end"
                fontSize="9"
                fill={AXIS_TEXT}
                fontWeight="700"
              >
                {Math.round(yMax * (1 - t))}
              </text>
            </g>
          ))}

          {area && <path d={area} fill={`url(#${gradId})`} />}

          <motion.path
            d={d}
            fill="none"
            stroke={inkColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />

          {/* markers */}
          {data.map((pt, i) =>
            pt.value < 0 ? null : (
              <circle
                key={i}
                cx={x(i)}
                cy={y(pt.value)}
                r={hover === i ? 5 : 3.2}
                fill={inkColor}
                stroke="#271a4b"
                strokeWidth="2"
              />
            ),
          )}

          {/* crosshair */}
          {hover !== null && data[hover].value >= 0 && (
            <line
              x1={x(hover)}
              x2={x(hover)}
              y1={padT}
              y2={padT + plotH}
              stroke={inkColor}
              strokeWidth="1"
              strokeDasharray="3 3"
              opacity="0.6"
            />
          )}

          {/* x labels — only the ends and middle, to avoid collisions */}
          {data.map((pt, i) => {
            const show = i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2);
            return show ? (
              <text
                key={i}
                x={x(i)}
                y={H - 6}
                textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
                fontSize="9"
                fill={AXIS_TEXT}
                fontWeight="700"
              >
                {pt.label}
              </text>
            ) : null;
          })}

          {/* hover hit areas — wider than the marks */}
          {data.map((_, i) => (
            <rect
              key={i}
              x={x(i) - plotW / (data.length * 2)}
              y={padT}
              width={plotW / data.length}
              height={plotH}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              tabIndex={-1}
            />
          ))}
        </svg>

        {active && active.value >= 0 && (
          <div
            className="pointer-events-none absolute -top-1 rounded-lg border border-surface-3 bg-ink px-2.5 py-1.5 text-xs shadow-xl"
            style={{
              left: `${(x(hover!) / W) * 100}%`,
              transform: 'translateX(-50%)',
            }}
          >
            <div className="font-extrabold text-cream">
              {active.display ?? `${Math.round(active.value)}${suffix}`}
            </div>
            <div className="text-lilac-dim">{active.label}</div>
          </div>
        )}
      </div>
    </figure>
  );
}

/* -------------------------------------------------------------------------- */

/** Vertical bars with per-bar hover. Single series. */
export function BarChart({
  data,
  color = SERIES.honey,
  inkColor = SERIES.honeyInk,
  height = 150,
  suffix = '',
  title,
}: {
  data: SeriesPoint[];
  color?: string;
  inkColor?: string;
  height?: number;
  suffix?: string;
  title: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));

  if (!data.length) return <EmptyChart title={title} height={height} />;

  return (
    <figure className="m-0">
      <figcaption className="sr-only">{title}</figcaption>
      <div className="flex items-end gap-1.5" style={{ height }}>
        {data.map((pt, i) => {
          const pct = pt.value / max;
          const isHover = hover === i;
          return (
            <div
              key={i}
              className="relative flex h-full flex-1 flex-col justify-end"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              {isHover && pt.value > 0 && (
                <div className="absolute -top-1 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg border border-surface-3 bg-ink px-2 py-1 text-xs shadow-xl">
                  <span className="font-extrabold text-cream">
                    {pt.display ?? `${pt.value}${suffix}`}
                  </span>
                </div>
              )}
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(pct * 88, pt.value > 0 ? 4 : 1.5)}%` }}
                transition={{ duration: 0.6, delay: i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                /* 4px rounded data-end, anchored to the baseline */
                className="w-full rounded-t"
                style={{
                  background: pt.value > 0 ? (isHover ? inkColor : color) : 'rgba(195,178,232,0.12)',
                }}
              />
              <span className="mt-1.5 block text-center text-[9px] font-extrabold text-lilac-dim">
                {pt.label}
              </span>
            </div>
          );
        })}
      </div>
    </figure>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * Streak calendar — a sequential heatmap over the last N weeks.
 * Single hue, light→dark by intensity, with a neutral for "no practice".
 */
export function StreakCalendar({
  days,
  weeks = 14,
  title,
}: {
  /** Map of YYYY-MM-DD → xp earned that day. */
  days: Record<string, number>;
  weeks?: number;
  title: string;
}) {
  const [hover, setHover] = useState<{ date: string; xp: number } | null>(null);

  const today = new Date();
  const cells: { date: string; xp: number; future: boolean }[] = [];

  // Start on the Sunday `weeks` back so columns line up as calendar weeks.
  const start = new Date(today);
  start.setDate(start.getDate() - (weeks * 7 - 1));
  start.setDate(start.getDate() - start.getDay());

  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    cells.push({ date: key, xp: days[key] ?? 0, future: d > today });
  }

  const maxXp = Math.max(20, ...Object.values(days));

  // Sequential steps of one hue (honey), lightest → brightest.
  const stepFor = (xp: number) => {
    if (xp <= 0) return 'rgba(195,178,232,0.09)';
    const t = Math.min(1, xp / maxXp);
    if (t < 0.25) return '#7a4a08';
    if (t < 0.5) return '#a8630c';
    if (t < 0.75) return '#d18313';
    return '#ffb84d';
  };

  const columns: typeof cells[] = [];
  for (let w = 0; w < weeks; w++) columns.push(cells.slice(w * 7, w * 7 + 7));

  return (
    <figure className="m-0">
      <figcaption className="sr-only">{title}</figcaption>

      <div className="relative">
        <div className="flex gap-[3px] overflow-x-auto pb-1">
          {columns.map((col, ci) => (
            <div key={ci} className="flex flex-col gap-[3px]">
              {col.map((cell) => (
                <motion.div
                  key={cell.date}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: cell.future ? 0.15 : 1, scale: 1 }}
                  transition={{ duration: 0.25, delay: ci * 0.012 }}
                  onMouseEnter={() => !cell.future && setHover({ date: cell.date, xp: cell.xp })}
                  onMouseLeave={() => setHover(null)}
                  className="h-3 w-3 shrink-0 rounded-[3px]"
                  style={{ background: cell.future ? 'transparent' : stepFor(cell.xp) }}
                  title={`${cell.date}: ${cell.xp} XP`}
                />
              ))}
            </div>
          ))}
        </div>

        <div className="mt-2 flex items-center justify-between text-[10px] font-extrabold text-lilac-dim">
          <span>{weeks} weeks ago</span>
          <span className="flex items-center gap-1">
            Less
            {['rgba(195,178,232,0.09)', '#7a4a08', '#a8630c', '#d18313', '#ffb84d'].map((c) => (
              <span key={c} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: c }} />
            ))}
            More
          </span>
          <span>Today</span>
        </div>

        {hover && (
          <div className="mt-2 rounded-lg bg-surface-2 px-2.5 py-1.5 text-xs">
            <span className="font-extrabold text-cream">{hover.xp} XP</span>
            <span className="text-lilac-dim"> · {hover.date}</span>
          </div>
        )}
      </div>
    </figure>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * Horizontal bars for per-topic mastery. Every bar is direct-labelled with its
 * topic name and value, so this reads correctly with no colour perception at all.
 */
export function TopicBars({
  data,
  title,
}: {
  data: { label: string; value: number; total: number; color: string }[];
  title: string;
}) {
  if (!data.length) return <EmptyChart title={title} height={120} />;

  return (
    <figure className="m-0 space-y-3">
      <figcaption className="sr-only">{title}</figcaption>
      {data.map((row, i) => {
        const pct = row.total > 0 ? row.value / row.total : 0;
        return (
          <div key={row.label}>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
              <span className="font-bold text-cream">{row.label}</span>
              <span className="shrink-0 text-xs font-extrabold text-lilac-dim tabular-nums">
                {Math.round(pct * 100)}% · {row.value}/{row.total}
              </span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-surface-2">
              <motion.div
                className="h-full rounded-full"
                style={{ background: row.color }}
                initial={{ width: 0 }}
                animate={{ width: `${pct * 100}%` }}
                transition={{ duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        );
      })}
    </figure>
  );
}

/* -------------------------------------------------------------------------- */

function EmptyChart({ title, height }: { title: string; height: number }) {
  return (
    <div
      className="grid place-items-center rounded-2xl border border-dashed border-surface-3 text-center"
      style={{ height }}
    >
      <div>
        <p className="text-sm font-bold text-lilac-dim">Not enough data yet</p>
        <p className="text-xs text-lilac-dim/70">{title}</p>
      </div>
    </div>
  );
}
