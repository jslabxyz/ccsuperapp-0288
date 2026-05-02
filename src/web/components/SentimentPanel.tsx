import { useEffect, useState } from "react";
import { sentiment, weeklyTrend, topKeywords } from "../data/brandData";

function Bar({ pct, color, label, count }: { pct: number; color: string; label: string; count: number }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 300);
    return () => clearTimeout(t);
  }, [pct]);

  return (
    <div className="flex items-center gap-3">
      <span className="text-[var(--color-text-dim)] text-xs w-16 text-right">{label}</span>
      <div className="flex-1 bg-[var(--color-border)] rounded-full h-2.5 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-1500 ease-out"
          style={{ width: `${width}%`, background: color }}
        />
      </div>
      <span className="font-mono text-sm text-[var(--color-text)] w-8">{pct}%</span>
      <span className="text-[var(--color-text-dim)] text-xs w-12">({count})</span>
    </div>
  );
}

const maxMentions = Math.max(...weeklyTrend.map((d) => d.mentions));

export function SentimentPanel() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Sentiment Breakdown */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Sentiment Analysis</h3>
          <span className="text-xs text-[var(--color-text-dim)] border border-[var(--color-border)] px-2 py-1 rounded">
            200 Google reviews
          </span>
        </div>

        <div className="flex flex-col gap-4 mb-6">
          <Bar pct={sentiment.positive} color="var(--color-positive)" label="Positive" count={457} />
          <Bar pct={sentiment.neutral} color="var(--color-neutral)" label="Neutral" count={21} />
          <Bar pct={sentiment.negative} color="var(--color-negative)" label="Negative" count={22} />
        </div>

        {/* Overall score */}
        <div className="border-t border-[var(--color-border)] pt-4 flex items-center justify-between">
          <div>
            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider">Overall Health</p>
            <p className="text-[var(--color-text)] font-mono text-2xl font-bold mt-0.5">7.6 / 10</p>
          </div>
          <div className="text-right">
            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider">Google Response Rate</p>
            <p className="text-[var(--color-negative)] font-mono text-2xl font-bold mt-0.5">0%</p>
          </div>
          <div className="text-right">
            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider">Status</p>
            <span className="px-3 py-1 rounded-full bg-green-500/10 text-green-400 text-sm font-medium border border-green-500/20">
              ✓ Strong
            </span>
          </div>
        </div>
      </div>

      {/* 7-day Trend */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">7-Day Mention Trend</h3>
          <div className="flex gap-3 text-xs text-[var(--color-text-dim)]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500 inline-block"></span>Positive</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>Negative</span>
          </div>
        </div>

        <div className="flex items-end gap-2" style={{ height: 144 }}>
          {weeklyTrend.map((d, i) => {
            const totalPct = (d.mentions / maxMentions) * 100;
            const posHPct = (d.positive / d.mentions) * 100;
            const negHPct = (d.negative / d.mentions) * 100;
            const neutHPct = 100 - posHPct - negHPct;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 relative group">
                <div
                  className="w-full flex flex-col-reverse rounded-t overflow-hidden"
                  style={{ height: `${totalPct}%`, minHeight: 6 }}
                >
                  <div style={{ height: `${posHPct}%` }} className="bg-green-500/70" />
                  <div style={{ height: `${neutHPct}%` }} className="bg-slate-600/70" />
                  <div style={{ height: `${negHPct}%` }} className="bg-red-500/70" />
                </div>
                <span className="text-[var(--color-text-dim)] text-xs">{d.day}</span>
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[var(--color-card)] border border-[var(--color-border)] px-1.5 py-0.5 rounded text-xs text-[var(--color-text)] font-mono opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                  {d.mentions}
                </div>
              </div>
            );
          })}
        </div>

        <div className="border-t border-[var(--color-border)] pt-4 mt-4">
          <p className="text-[var(--color-text-dim)] text-xs">
            📈 <span className="text-yellow-400">Thursday spike (+38%)</span> — Halaal status confusion on social media generated surge in mentions
          </p>
        </div>
      </div>
    </div>
  );
}
