import { newsItems } from "../data/brandData";

const sentimentConfig = {
  positive: { color: "text-green-400", bg: "bg-green-500/10 border-green-500/20", label: "Positive" },
  negative: { color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", label: "Negative" },
  neutral: { color: "text-[var(--color-neutral)]", bg: "bg-[var(--color-border)] border-[var(--color-border)]", label: "Neutral" },
};

export function NewsPanel() {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">News & Press Coverage</h3>
        <span className="text-[var(--color-text-dim)] text-xs">{newsItems.length} articles</span>
      </div>

      <div className="flex flex-col gap-4">
        {newsItems.map((item) => {
          const cfg = sentimentConfig[item.sentiment];
          return (
            <div key={item.id} className="border-l-2 border-[var(--color-border)] pl-4 hover:border-[var(--color-brand-red)] transition-all group">
              <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>
                  {cfg.label}
                </span>
                <span className="text-[var(--color-text-dim)] text-xs">{item.source}</span>
                <span className="text-[var(--color-text-dim)] text-xs ml-auto">{item.date}</span>
              </div>
              <h4 className="text-[var(--color-text)] text-sm font-semibold group-hover:text-[var(--color-brand-red)] transition-colors mb-1">
                {item.headline}
              </h4>
              <p className="text-[var(--color-text-dim)] text-xs leading-relaxed">{item.summary}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
