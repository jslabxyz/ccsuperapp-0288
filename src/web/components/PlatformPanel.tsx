import { platforms, metrics } from "../data/brandData";

export function PlatformPanel() {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Platform Distribution</h3>
        <span className="text-[var(--color-text-dim)] text-xs">{metrics.totalMentions} total</span>
      </div>

      <div className="flex flex-col gap-3">
        {platforms.map((p, i) => (
          <div key={i} className="flex items-center gap-3 group">
            <span className="text-base w-6 text-center flex-shrink-0">{p.icon}</span>
            <span className="text-sm text-[var(--color-text)] w-28 flex-shrink-0">{p.name}</span>
            <div className="flex-1 bg-[var(--color-border)] rounded-full h-2 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{
                  width: `${p.pct}%`,
                  background: `linear-gradient(90deg, var(--color-brand-red), #E05573)`,
                  transitionDelay: `${i * 80}ms`,
                }}
              />
            </div>
            <span className="font-mono text-sm text-[var(--color-text)] w-8 text-right">{p.pct}%</span>
            <span className="text-[var(--color-text-dim)] text-xs w-12 text-right">{p.count}</span>
            <span className={`text-xs w-4 ${p.trend === "up" ? "text-green-400" : p.trend === "down" ? "text-red-400" : "text-[var(--color-neutral)]"}`}>
              {p.trend === "up" ? "↑" : p.trend === "down" ? "↓" : "→"}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-[var(--color-border)] pt-4 mt-6 grid grid-cols-2 gap-4">
        <div>
          <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider mb-1">Top Platform</p>
          <p className="text-[var(--color-text)] text-sm font-medium">🌐 TripAdvisor (31%)</p>
        </div>
        <div>
          <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider mb-1">Fastest Growing</p>
          <p className="text-[var(--color-text)] text-sm font-medium">🎵 TikTok (+42%)</p>
        </div>
      </div>
    </div>
  );
}
