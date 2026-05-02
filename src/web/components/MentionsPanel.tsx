import { useState } from "react";
import { topMentions } from "../data/brandData";

const platformIcons: Record<string, string> = {
  TripAdvisor: "🌐",
  Facebook: "📘",
  TikTok: "🎵",
  Instagram: "📸",
  Hellopeter: "⭐",
  Reddit: "🔴",
  Twitter: "🐦",
};

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= rating ? "text-yellow-400" : "text-[var(--color-border)]"} style={{ fontSize: 10 }}>★</span>
      ))}
    </div>
  );
}

export function MentionsPanel() {
  const [filter, setFilter] = useState<"all" | "positive" | "negative">("all");

  const filtered = filter === "all" ? topMentions : topMentions.filter((m) => m.type === filter);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Notable Mentions</h3>
        <div className="flex gap-1">
          {(["all", "positive", "negative"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-lg capitalize transition-all ${
                filter === f
                  ? f === "positive"
                    ? "bg-green-500/15 text-green-400 border border-green-500/30"
                    : f === "negative"
                    ? "bg-red-500/15 text-red-400 border border-red-500/30"
                    : "bg-[var(--color-brand-red)]/15 text-[var(--color-brand-red)] border border-[var(--color-brand-red)]/30"
                  : "text-[var(--color-text-dim)] hover:text-[var(--color-text)] border border-transparent"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {filtered.map((m) => (
          <div
            key={m.id}
            className={`p-4 rounded-xl border transition-all ${
              m.type === "positive"
                ? "border-green-500/20 bg-green-500/5"
                : "border-red-500/20 bg-red-500/5"
            }`}
          >
            <div className="flex items-start gap-3">
              <span className="text-lg flex-shrink-0 mt-0.5">
                {m.type === "positive" ? "😊" : "😠"}
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-2">
                  <span className="text-xs font-medium text-[var(--color-text)]">
                    {platformIcons[m.platform] || "💬"} {m.platform}
                  </span>
                  <span className="text-[var(--color-text-dim)] text-xs">·</span>
                  <span className="text-[var(--color-text-dim)] text-xs">{m.branch}</span>
                  <span className="text-[var(--color-text-dim)] text-xs">·</span>
                  <span className="text-[var(--color-text-dim)] text-xs">{m.date}</span>
                  <Stars rating={m.rating} />
                  {m.engagement > 50 && (
                    <span className="text-[var(--color-text-dim)] text-xs ml-auto">
                      👁 {m.engagement.toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="text-[var(--color-text)] text-sm leading-relaxed italic">
                  "{m.content}"
                </p>
                <p className="text-[var(--color-text-dim)] text-xs mt-1.5">— {m.author}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
