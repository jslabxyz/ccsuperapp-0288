import { useState, useEffect, useCallback } from "react";
import { newsItems } from "../data/brandData";

// ── Types ─────────────────────────────────────────────────────────────────────
interface LiveItem {
  id: string;
  title: string;
  source: string;
  link: string;
  pubDate: string;
  pubTs: number;
  description: string;
  sentiment: "positive" | "negative" | "neutral";
  isCrisis: boolean;
  platform: string;
  brand: string;
}

type SentFilter = "all" | "positive" | "negative" | "neutral" | "crisis";
type SourceFilter = "all" | "News" | "Instagram" | "Facebook" | "Reddit";

const PLATFORM_ICON: Record<string, string> = {
  News: "📰",
  Instagram: "📸",
  Facebook: "📘",
  TikTok: "🎵",
  Reddit: "🔴",
  Hellopeter: "🔔",
  default: "🌐",
};

const SENT_CFG = {
  positive: { color: "text-green-400", bg: "bg-green-500/10 border-green-500/20", label: "Positive" },
  negative: { color: "text-red-400", bg: "bg-red-500/10 border-red-500/20", label: "Negative" },
  neutral: { color: "text-[var(--color-neutral)]", bg: "bg-[var(--color-border)]/60 border-[var(--color-border)]", label: "Neutral" },
};

function timeAgo(ts: number | string) {
  const ms = typeof ts === "number" ? ts : new Date(ts).getTime();
  if (!ms || isNaN(ms)) return "";
  const diff = Date.now() - ms;
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "< 1h ago";
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  if (d < 30) return `${Math.floor(d / 7)}w ago`;
  return `${Math.floor(d / 30)}mo ago`;
}

// Convert static newsItems to LiveItem shape for unified rendering
const staticItems: LiveItem[] = newsItems.map((n, i) => ({
  id: `static-${i}`,
  title: n.headline,
  source: n.source,
  link: (n as any).url ?? "#",
  pubDate: n.date,
  pubTs: 0,
  description: n.summary,
  sentiment: n.sentiment,
  isCrisis: false,
  platform: "News",
  brand: "Col'Cacchio",
}));

export function NewsFeedPanel() {
  const [liveItems, setLiveItems] = useState<LiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);

  const [sentFilter, setSentFilter] = useState<SentFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(false);

  const fetchLive = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/live-monitor");
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      // Pull news-only items (not social mentions) from live monitor
      const items: LiveItem[] = (data.mentions ?? []).filter(
        (m: LiveItem) => m.platform === "News" || m.platform === "Reddit" || m.platform === "Hellopeter"
      );
      setLiveItems(items);
      setLastFetch(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch live data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  // Merge live + static, deduplicate by title prefix
  const liveSet = new Set(liveItems.map((i) => i.title.slice(0, 30).toLowerCase()));
  const deduped = [...liveItems, ...staticItems.filter((s) => !liveSet.has(s.title.slice(0, 30).toLowerCase()))];

  // Apply filters
  let filtered = deduped;
  if (sentFilter === "crisis") {
    filtered = filtered.filter((i) => i.isCrisis);
  } else if (sentFilter !== "all") {
    filtered = filtered.filter((i) => i.sentiment === sentFilter);
  }
  if (sourceFilter !== "all") {
    filtered = filtered.filter((i) => i.platform === sourceFilter);
  }
  if (search.trim()) {
    const q = search.toLowerCase();
    filtered = filtered.filter(
      (i) => i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q) || i.source.toLowerCase().includes(q)
    );
  }

  const displayed = showAll ? filtered : filtered.slice(0, 20);
  const crisisCount = deduped.filter((i) => i.isCrisis).length;
  const negCount = deduped.filter((i) => i.sentiment === "negative").length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--color-text)] mb-1">News & Press Coverage</h2>
          <p className="text-[var(--color-text-dim)] text-sm">
            Live Google News feed + press archive. Auto-refreshes every 5 minutes.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {crisisCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold">
              🚨 {crisisCount} crisis
            </div>
          )}
          {negCount > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-medium">
              ⚠ {negCount} negative
            </div>
          )}
          <button
            onClick={fetchLive}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-xs text-[var(--color-text-dim)] hover:text-[var(--color-text)] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "⟳ Refreshing…" : "⟳ Refresh"}
          </button>
          {lastFetch && (
            <span className="text-[var(--color-text-dim)] text-xs">{timeAgo(lastFetch.getTime())}</span>
          )}
        </div>
      </div>

      {/* Filter bar */}
      <div className="glass-card p-4 flex flex-wrap gap-3 items-center">
        {/* Search */}
        <input
          type="text"
          placeholder="Search headlines…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)] text-xs placeholder-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-brand-red)] w-48"
        />

        {/* Sentiment filters */}
        <div className="flex gap-1">
          {(["all", "positive", "negative", "neutral", "crisis"] as SentFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setSentFilter(f)}
              className={`text-xs px-3 py-1.5 rounded-lg capitalize transition-all cursor-pointer ${
                sentFilter === f
                  ? f === "crisis"
                    ? "bg-red-500/20 text-red-400 border border-red-500/40"
                    : f === "positive"
                    ? "bg-green-500/20 text-green-400 border border-green-500/40"
                    : f === "negative"
                    ? "bg-red-500/10 text-red-400 border border-red-500/20"
                    : "bg-[var(--color-brand-red)]/15 text-[var(--color-brand-red)] border border-[var(--color-brand-red)]/30"
                  : "text-[var(--color-text-dim)] border border-transparent hover:text-[var(--color-text)]"
              }`}
            >
              {f === "crisis" ? "🚨 Crisis" : f}
            </button>
          ))}
        </div>

        {/* Source filter */}
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value as SourceFilter)}
          className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)] text-xs focus:outline-none focus:border-[var(--color-brand-red)]"
        >
          <option value="all">All sources</option>
          <option value="News">📰 News</option>
          <option value="Instagram">📸 Instagram</option>
          <option value="Facebook">📘 Facebook</option>
          <option value="Reddit">🔴 Reddit</option>
        </select>

        <span className="text-[var(--color-text-dim)] text-xs ml-auto">
          {filtered.length} article{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Error state */}
      {error && (
        <div className="px-4 py-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm">
          ⚠ Live feed unavailable — showing cached articles. ({error})
        </div>
      )}

      {/* Feed */}
      <div className="glass-card divide-y divide-[var(--color-border)]">
        {displayed.length === 0 && (
          <div className="p-8 text-center text-[var(--color-text-dim)] text-sm">
            {loading ? "Loading live articles…" : "No articles match your filters."}
          </div>
        )}
        {displayed.map((item) => {
          const cfg = SENT_CFG[item.sentiment];
          const icon = PLATFORM_ICON[item.platform] ?? PLATFORM_ICON.default;
          return (
            <div
              key={item.id}
              className="px-6 py-4 hover:bg-[var(--color-card-hover)] transition-colors group"
            >
              <div className="flex items-start gap-3">
                {/* Platform icon */}
                <span className="text-xl mt-0.5 flex-shrink-0">{icon}</span>

                <div className="flex-1 min-w-0">
                  {/* Meta row */}
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    {item.isCrisis && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 font-semibold">
                        🚨 Crisis
                      </span>
                    )}
                    <span className={`text-xs px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>
                      {cfg.label}
                    </span>
                    <span className="text-[var(--color-text-dim)] text-xs">{item.source}</span>
                    <span className="text-[var(--color-border)] text-xs">·</span>
                    <span className="text-[var(--color-text-dim)] text-xs">
                      {item.pubTs ? timeAgo(item.pubTs) : item.pubDate}
                    </span>
                  </div>

                  {/* Headline */}
                  {item.link && item.link !== "#" ? (
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--color-text)] text-sm font-semibold group-hover:text-[var(--color-brand-red)] transition-colors leading-snug block mb-1"
                    >
                      {item.title} ↗
                    </a>
                  ) : (
                    <p className="text-[var(--color-text)] text-sm font-semibold leading-snug mb-1">
                      {item.title}
                    </p>
                  )}

                  {/* Summary */}
                  {item.description && (
                    <p className="text-[var(--color-text-dim)] text-xs leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Load more */}
      {filtered.length > 20 && !showAll && (
        <button
          onClick={() => setShowAll(true)}
          className="w-full py-3 rounded-xl border border-[var(--color-border)] text-[var(--color-text-dim)] text-sm hover:text-[var(--color-text)] hover:border-[var(--color-brand-red)] transition-all cursor-pointer"
        >
          Show {filtered.length - 20} more articles
        </button>
      )}
    </div>
  );
}
