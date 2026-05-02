import { useEffect, useState } from "react";
import { metrics, sentiment } from "../data/brandData";

function useCountUp(target: number, duration = 1500, decimals = 0) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setValue(target);
        clearInterval(timer);
      } else {
        setValue(parseFloat(start.toFixed(decimals)));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, decimals]);
  return value;
}

function KPICard({
  label,
  value,
  change,
  sub,
  accentColor = "var(--color-brand-red)",
  delay = 0,
  icon,
}: {
  label: string;
  value: string | number;
  change?: number;
  sub?: string;
  accentColor?: string;
  delay?: number;
  icon: string;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;

  return (
    <div
      className="glass-card p-6 flex flex-col gap-3 transition-all duration-300 hover:border-[#444] cursor-default"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(16px)",
        transition: `opacity 0.5s ease ${delay}ms, transform 0.5s ease ${delay}ms, border-color 0.2s`,
        borderLeft: `3px solid ${accentColor}`,
      }}
    >
      <div className="flex items-start justify-between">
        <span className="text-2xl">{icon}</span>
        {change !== undefined && (
          <span
            className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              isPositive
                ? "bg-green-500/10 text-green-400"
                : isNegative
                ? "bg-red-500/10 text-red-400"
                : "bg-[var(--color-border)] text-[var(--color-text-dim)]"
            }`}
          >
            {isPositive ? "↑" : isNegative ? "↓" : "→"} {Math.abs(change)}%
          </span>
        )}
      </div>
      <div>
        <p className="text-[var(--color-text-dim)] text-xs font-medium uppercase tracking-wider mb-1">{label}</p>
        <p className="font-mono text-3xl font-bold text-[var(--color-text)] leading-none">{value}</p>
        {sub && <p className="text-[var(--color-text-dim)] text-xs mt-1.5">{sub}</p>}
      </div>
    </div>
  );
}

export function KPICards() {
  const mentions = useCountUp(metrics.totalMentions, 1200);
  const engagement = useCountUp(metrics.totalEngagement, 1400);
  const score = useCountUp(metrics.sentimentScore, 1000, 1);
  const rating = useCountUp(metrics.avgRating, 1000, 1);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <KPICard
        icon="📡"
        label="Total Mentions"
        value={mentions.toLocaleString()}
        change={metrics.mentionChange}
        sub="Across all platforms"
        accentColor="var(--color-brand-red)"
        delay={0}
      />
      <KPICard
        icon="😊"
        label="Sentiment Score"
        value={`${score}/10`}
        change={metrics.sentimentChange}
        sub={`${sentiment.positive}% positive (200 reviews)`}
        accentColor={score >= 7 ? "var(--color-positive)" : score >= 5 ? "var(--color-warning)" : "var(--color-negative)"}
        delay={100}
      />
      <KPICard
        icon="⭐"
        label="Avg Brand Rating"
        value={`${rating}/5`}
        change={metrics.ratingChange}
        sub="26 Google branches · Airtable data"
        accentColor="var(--color-accent-gold)"
        delay={200}
      />
      <KPICard
        icon="🛵"
        label="Delivery Channels"
        value="4.3★"
        change={5}
        sub="Uber Eats + Mr D · 25 branches"
        accentColor="#06C167"
        delay={300}
      />
    </div>
  );
}
