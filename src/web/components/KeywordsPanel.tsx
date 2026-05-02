import { topKeywords } from "../data/brandData";

const sentimentColor = {
  positive: "#22C55E",
  negative: "#EF4444",
  mixed: "#F59E0B",
};

const maxCount = Math.max(...topKeywords.map(k => k.count));

export function KeywordsPanel() {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Trending Keywords</h3>
        <span className="text-[var(--color-text-dim)] text-xs">Top 10 topics</span>
      </div>

      <div className="flex flex-col gap-3">
        {topKeywords.map((k, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="font-mono text-xs text-[var(--color-text-dim)] w-4">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm text-[var(--color-text)] font-medium">{k.word}</span>
                <span className="font-mono text-xs text-[var(--color-text-dim)]">{k.count}x</span>
              </div>
              <div className="bg-[var(--color-border)] rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-1000"
                  style={{
                    width: `${(k.count / maxCount) * 100}%`,
                    background: sentimentColor[k.sentiment as keyof typeof sentimentColor],
                    opacity: 0.7,
                    transitionDelay: `${i * 60}ms`,
                  }}
                />
              </div>
            </div>
            <span
              className="text-xs px-1.5 py-0.5 rounded"
              style={{
                background: `${sentimentColor[k.sentiment as keyof typeof sentimentColor]}15`,
                color: sentimentColor[k.sentiment as keyof typeof sentimentColor],
                border: `1px solid ${sentimentColor[k.sentiment as keyof typeof sentimentColor]}30`,
              }}
            >
              {k.sentiment}
            </span>
          </div>
        ))}
      </div>

      <div className="border-t border-[var(--color-border)] pt-4 mt-5">
        <p className="text-[var(--color-text-dim)] text-xs leading-relaxed">
          ⚡ <span className="text-yellow-400">Delivery</span> and <span className="text-yellow-400">wait time</span> are the dominant negative drivers — addressing these two topics could meaningfully shift overall sentiment.
        </p>
      </div>
    </div>
  );
}
