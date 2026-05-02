import { branches } from "../data/brandData";

const statusConfig = {
  healthy: { icon: "🟢", label: "Healthy", color: "text-green-400" },
  watch: { icon: "🟡", label: "Monitor", color: "text-yellow-400" },
  critical: { icon: "🔴", label: "Critical", color: "text-red-400" },
};

export function BranchPanel() {
  const sorted = [...branches].sort((a, b) => {
    const order = { critical: 0, watch: 1, healthy: 2 };
    return order[a.status] - order[b.status];
  });

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Branch Sentiment Map</h3>
        <div className="flex gap-3 text-xs text-[var(--color-text-dim)]">
          <span>🟢 {branches.filter(b => b.status === 'healthy').length} healthy</span>
          <span>🟡 {branches.filter(b => b.status === 'watch').length} watch</span>
          <span>🔴 {branches.filter(b => b.status === 'critical').length} critical</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {sorted.map((b, i) => {
          const cfg = statusConfig[b.status];
          return (
            <div
              key={i}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                b.status === "critical"
                  ? "border-red-500/30 bg-red-500/5"
                  : b.status === "watch"
                  ? "border-yellow-500/20 bg-yellow-500/5"
                  : "border-[var(--color-border)] hover:border-[#444]"
              }`}
            >
              <span className="text-base flex-shrink-0">{cfg.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[var(--color-text)] font-medium truncate">{b.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="flex-1 bg-[var(--color-border)] rounded-full h-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${b.sentiment}%`,
                        background: b.sentiment >= 65 ? "#22C55E" : b.sentiment >= 50 ? "#F59E0B" : "#EF4444",
                      }}
                    />
                  </div>
                  <span className="font-mono text-xs text-[var(--color-text-dim)] flex-shrink-0">{b.sentiment}%</span>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="font-mono text-sm text-[var(--color-text)]">{b.rating}★</p>
                <p className="text-[var(--color-text-dim)] text-xs">{b.reviews} reviews</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
