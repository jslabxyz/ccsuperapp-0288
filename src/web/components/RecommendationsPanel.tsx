import { recommendations } from "../data/brandData";

const priorityConfig = {
  urgent: { label: "URGENT", bg: "bg-red-500/10 border-red-500/30", badge: "bg-red-500/20 text-red-400 border-red-500/30", dot: "bg-red-500" },
  high: { label: "HIGH", bg: "bg-orange-500/10 border-orange-500/30", badge: "bg-orange-500/20 text-orange-400 border-orange-500/30", dot: "bg-orange-500" },
  medium: { label: "MEDIUM", bg: "bg-yellow-500/10 border-yellow-500/20", badge: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", dot: "bg-yellow-500" },
};

const effortImpact = {
  Low: "text-green-400",
  Medium: "text-yellow-400",
  High: "text-red-400",
};

export function RecommendationsPanel() {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Action Recommendations</h3>
        <div className="flex gap-2 text-xs text-[var(--color-text-dim)]">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500 inline-block"></span>2 urgent</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-500 inline-block"></span>2 high</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {recommendations.map((r, i) => {
          const cfg = priorityConfig[r.priority];
          return (
            <div key={i} className={`rounded-xl p-4 border ${cfg.bg}`}>
              <div className="flex items-start gap-3">
                <span className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${cfg.dot}`} />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded border ${cfg.badge}`}>
                      {cfg.label}
                    </span>
                  </div>
                  <h4 className="text-[var(--color-text)] text-sm font-semibold mb-1.5 leading-snug">{r.title}</h4>
                  <p className="text-[var(--color-text-dim)] text-xs leading-relaxed mb-3">{r.description}</p>
                  <div className="flex gap-4">
                    <div>
                      <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider">Effort</p>
                      <p className={`text-xs font-semibold ${effortImpact[r.effort as keyof typeof effortImpact]}`}>{r.effort}</p>
                    </div>
                    <div>
                      <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider">Impact</p>
                      <p className={`text-xs font-semibold ${effortImpact[r.impact as keyof typeof effortImpact]}`}>{r.impact}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
