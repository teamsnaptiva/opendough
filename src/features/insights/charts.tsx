import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useApp } from '../../app/AppContext';
import { formatNumber } from '../../domain/numbers';
import { formatDate } from '../../lib/format';

const H = 240;
const PAD = { l: 32, r: 14, t: 14, b: 34 };

/** Draws at the container's real pixel width so labels never shrink below readable size. */
function Responsive({ height, label, children }: { height: number; label: string; children: (w: number) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setW(Math.max(260, Math.round(el.getBoundingClientRect().width)));
    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    return () => ro?.disconnect();
  }, []);
  return (
    <div ref={ref}>
      <svg className="chart" width={w} height={height} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label}>
        {children(w)}
      </svg>
    </div>
  );
}

function yScale(v: number): number {
  return PAD.t + (H - PAD.t - PAD.b) * (1 - (v - 1) / 9);
}

function YGrid({ W }: { W: number }) {
  return (
    <>
      {[1, 4, 7, 10].map((v) => (
        <g key={v}>
          <line className="grid" x1={PAD.l} x2={W - PAD.r} y1={yScale(v)} y2={yScale(v)} />
          <text x={PAD.l - 8} y={yScale(v) + 4} textAnchor="end">
            {v}
          </text>
        </g>
      ))}
    </>
  );
}

export function LineChart({ points, label }: { points: { date: string; value: number }[]; label: string }) {
  const { lang } = useApp();
  if (points.length === 0) return null;
  const times = points.map((p) => Date.parse(p.date));
  const t0 = Math.min(...times);
  const t1 = Math.max(...times);
  return (
    <Responsive height={H} label={label}>
      {(W) => {
        const x = (t: number) => (t1 === t0 ? (PAD.l + W - PAD.r) / 2 : PAD.l + ((t - t0) / (t1 - t0)) * (W - PAD.l - PAD.r));
        const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(times[i]!).toFixed(1)},${yScale(p.value).toFixed(1)}`).join(' ');
        return (
          <>
            <YGrid W={W} />
            <line className="axis" x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} />
            <text x={PAD.l} y={H - 10}>
              {formatDate(t0, lang)}
            </text>
            {t1 !== t0 && (
              <text x={W - PAD.r} y={H - 10} textAnchor="end">
                {formatDate(t1, lang)}
              </text>
            )}
            {points.length > 1 && <path className="series" d={d} />}
            {points.map((p, i) => (
              <circle key={i} className="dot" cx={x(times[i]!)} cy={yScale(p.value)} r={5} />
            ))}
          </>
        );
      }}
    </Responsive>
  );
}

export function BarChart({ rows, label }: { rows: { label: string; value: number; n: number }[]; label: string }) {
  const { lang } = useApp();
  if (rows.length === 0) return null;
  const rowH = 34;
  const h = rows.length * rowH + 20;
  return (
    <Responsive height={h} label={label}>
      {(W) => {
        const left = Math.min(150, Math.round(W * 0.38));
        const right = 76;
        const maxChars = Math.max(8, Math.floor(left / 7));
        const x = (v: number) => left + ((W - left - right) * v) / 10;
        return (
          <>
            {[0, 5, 10].map((v) => (
              <g key={v}>
                <line className="grid" x1={x(v)} x2={x(v)} y1={4} y2={h - 16} />
                <text x={x(v)} y={h - 2} textAnchor="middle">
                  {v}
                </text>
              </g>
            ))}
            {rows.map((r, i) => (
              <g key={r.label}>
                <text x={left - 8} y={i * rowH + 26} textAnchor="end">
                  {r.label.length > maxChars ? `${r.label.slice(0, maxChars - 1)}…` : r.label}
                </text>
                <rect className="bar" x={x(0)} y={i * rowH + 10} width={Math.max(2, x(r.value) - x(0))} height={rowH - 12} rx={4} />
                <text className="bar-label" x={x(r.value) + 6} y={i * rowH + 26}>
                  {formatNumber(r.value, lang, 1)} (n={r.n})
                </text>
              </g>
            ))}
          </>
        );
      }}
    </Responsive>
  );
}

export function ScatterChart({ points, label, xLabel }: { points: { x: number; y: number }[]; label: string; xLabel: string }) {
  const { lang } = useApp();
  if (points.length === 0) return null;
  const xs = points.map((p) => p.x);
  let x0 = Math.floor(Math.min(...xs) - 2);
  let x1 = Math.ceil(Math.max(...xs) + 2);
  if (x1 - x0 < 4) {
    x0 -= 2;
    x1 += 2;
  }
  return (
    <Responsive height={H} label={label}>
      {(W) => {
        const x = (v: number) => PAD.l + ((v - x0) / (x1 - x0)) * (W - PAD.l - PAD.r);
        return (
          <>
            <YGrid W={W} />
            <line className="axis" x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} />
            <text x={PAD.l} y={H - 10}>
              {formatNumber(x0, lang)}
            </text>
            <text x={(PAD.l + W - PAD.r) / 2} y={H - 10} textAnchor="middle">
              {xLabel}
            </text>
            <text x={W - PAD.r} y={H - 10} textAnchor="end">
              {formatNumber(x1, lang)}
            </text>
            {points.map((p, i) => (
              <circle key={i} className="dot" cx={x(p.x)} cy={yScale(p.y)} r={5} opacity={0.85} />
            ))}
          </>
        );
      }}
    </Responsive>
  );
}
