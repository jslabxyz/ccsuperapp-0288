import { useState, useEffect, useCallback } from "react";

// ── Types ─────────────────────────────────────────────────────────────────────
interface Mention {
  id: string;
  brand: string;
  title: string;
  source: string;
  link: string;
  pubDate: string;
  pubTs: number;
  description: string;
  sentiment: "positive" | "negative" | "neutral";
  sentimentScore: number;
  isCrisis: boolean;
  platform: string;
}

interface MonitorData {
  fetchedAt: string;
  brand: string;
  sources: { news: number; instagram: number; facebook: number; total: number };
  stats: {
    total: number;
    positive: number;
    negative: number;
    neutral: number;
    crisis: number;
    sentimentPct: { positive: number; negative: number; neutral: number };
    platformBreakdown: Record<string, number>;
  };
  shareOfVoice: Record<string, number>;
  mentions: Mention[];
  competitorMentions: Mention[];
}

// ── Platform config ───────────────────────────────────────────────────────────
const PLATFORM_CFG: Record<string, { icon: string; color: string; bg: string }> = {
  Instagram: { icon: "📸", color: "text-pink-400",   bg: "bg-pink-500/10 border-pink-500/20" },
  Facebook:  { icon: "📘", color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20" },
  News:      { icon: "📰", color: "text-slate-400",  bg: "bg-slate-500/10 border-slate-500/20" },
  TikTok:    { icon: "🎵", color: "text-purple-400", bg: "bg-purple-500/10 border-purple-500/20" },
  Hellopeter:{ icon: "🔔", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  Reddit:    { icon: "🔴", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/20" },
  default:   { icon: "🌐", color: "text-slate-400",  bg: "bg-slate-500/10 border-slate-500/20" },
};

function platformCfg(p: string) { return PLATFORM_CFG[p] || PLATFORM_CFG.default; }

// ── Helpers ───────────────────────────────────────────────────────────────────
function timeAgo(ts: number | string) {
  const ms = typeof ts === "number" ? ts : new Date(ts).getTime();
  if (!ms) return "unknown";
  const diff = Date.now() - ms;
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "< 1h ago";
  if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function isFresh(ts: number): boolean {
  return Date.now() - ts < 30 * 24 * 3600 * 1000; // within 30 days
}

// ── Sub-components ────────────────────────────────────────────────────────────
function PlatformBadge({ platform }: { platform: string }) {
  const cfg = platformCfg(platform);
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded border font-mono ${cfg.bg} ${cfg.color}`}>
      <span>{cfg.icon}</span>
      {platform}
    </span>
  );
}

function SentimentDot({ s }: { s: string }) {
  const cfg: Record<string, string> = {
    positive: "text-green-400 bg-green-500/15 border-green-500/25",
    negative: "text-red-400 bg-red-500/15 border-red-500/25",
    neutral: "text-[var(--color-muted)] bg-[var(--color-border)]/30 border-[var(--color-border)]",
  };
  return (
    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${cfg[s] || cfg.neutral}`}>
      {s.charAt(0).toUpperCase() + s.slice(1)}
    </span>
  );
}

const SOV_COLORS: Record<string, string> = {
  "Col'Cacchio": "bg-[var(--color-brand-red)]",
  "Debonairs Pizza": "bg-red-700",
  "Romans Pizza": "bg-orange-500",
  "Nando's": "bg-yellow-500",
  "Primi Piatti": "bg-purple-500",
};

// ── Platform source bar ───────────────────────────────────────────────────────
function SourceBar({ breakdown, total }: { breakdown: Record<string, number>; total: number }) {
  if (!total) return null;
  const entries = Object.entries(breakdown).sort((a, b) => b[1] - a[1]);
  const barColors: Record<string, string> = {
    Instagram: "bg-gradient-to-r from-pink-500 to-purple-500",
    Facebook: "bg-blue-500",
    News: "bg-slate-500",
    TikTok: "bg-purple-600",
  };
  return (
    <div className="flex flex-col gap-2">
      {entries.map(([plat, count]) => {
        const pct = Math.round((count / total) * 100);
        return (
          <div key={plat} className="flex items-center gap-3">
            <span className="text-xs text-[var(--color-muted)] w-20 shrink-0 flex items-center gap-1">
              <span>{platformCfg(plat).icon}</span> {plat}
            </span>
            <div className="flex-1 bg-[var(--color-surface)] rounded-full h-2 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${barColors[plat] || "bg-slate-500"}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-xs font-mono text-[var(--color-text)] w-14 text-right">
              {count} <span className="text-[var(--color-muted)]">({pct}%)</span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ── Main Panel ────────────────────────────────────────────────────────────────
export function LiveMonitorPanel() {
  const [data, setData] = useState<MonitorData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [filter, setFilter] = useState<"all" | "positive" | "negative" | "neutral" | "crisis" | "Instagram" | "Facebook" | "News">("all");
  const [showCompetitors, setShowCompetitors] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const REFRESH_INTERVAL = 300;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/live-monitor");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json: MonitorData = await res.json();
      setData(json);
      setLastRefresh(new Date());
      setCountdown(REFRESH_INTERVAL);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to fetch live data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) { fetchData(); return REFRESH_INTERVAL; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [countdown, fetchData]);

  const baseMentions = data ? (showCompetitors ? [...data.mentions, ...data.competitorMentions] : data.mentions) : [];
  const filtered = baseMentions.filter(m => {
    if (filter === "all") return true;
    if (filter === "crisis") return m.isCrisis;
    if (["positive","negative","neutral"].includes(filter)) return m.sentiment === filter;
    return m.platform === filter; // platform filter
  });

  const { stats, sources } = data || {};

  return (
    <div className="flex flex-col gap-6">

      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-display font-bold text-[var(--color-text)] flex items-center gap-2">
            Live Monitor
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
            </span>
          </h2>
          <p className="text-sm text-[var(--color-muted)] mt-0.5">
            Google News · Instagram · Facebook — fetched live, auto-refreshes every 5 min
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {sources && (
            <div className="flex items-center gap-3 text-xs text-[var(--color-muted)]">
              <span className="flex items-center gap-1">📸 <span className="font-mono text-pink-400">{sources.instagram}</span></span>
              <span className="flex items-center gap-1">📘 <span className="font-mono text-blue-400">{sources.facebook}</span></span>
              <span className="flex items-center gap-1">📰 <span className="font-mono text-slate-400">{sources.news}</span></span>
            </div>
          )}
          {lastRefresh && (
            <span className="text-xs text-[var(--color-muted)] font-mono">
              {lastRefresh.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" })}
              {countdown > 0 && <span className="text-green-400 ml-1">· {countdown}s</span>}
            </span>
          )}
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text)] hover:bg-[var(--color-surface)] transition-colors disabled:opacity-50"
          >
            <span className={loading ? "animate-spin inline-block" : ""}>↻</span>
            {loading ? "Fetching…" : "Refresh Now"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          ⚠ {error}
        </div>
      )}

      {loading && !data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-[var(--color-surface)] animate-pulse" />
          ))}
        </div>
      )}

      {data && stats && (
        <>
          {/* KPI strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              {
                label: "Total Mentions",
                value: stats.total,
                sub: `${sources?.instagram ?? 0} IG · ${sources?.facebook ?? 0} FB · ${sources?.news ?? 0} News`,
                color: "text-[var(--color-text)]",
              },
              {
                label: "Positive",
                value: `${stats.sentimentPct.positive}%`,
                sub: `${stats.positive} mentions`,
                color: "text-green-400",
              },
              {
                label: "Negative",
                value: `${stats.sentimentPct.negative}%`,
                sub: `${stats.negative} mentions`,
                color: stats.negative > 0 ? "text-red-400" : "text-[var(--color-muted)]",
              },
              {
                label: "Crisis Flags",
                value: stats.crisis,
                sub: stats.crisis > 0 ? "⚠ Review immediately" : "None detected",
                color: stats.crisis > 0 ? "text-red-400" : "text-green-400",
              },
            ].map(k => (
              <div key={k.label} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <p className="text-xs text-[var(--color-muted)] mb-1">{k.label}</p>
                <p className={`text-2xl font-mono font-bold ${k.color}`}>{k.value}</p>
                <p className="text-xs text-[var(--color-muted)] mt-1">{k.sub}</p>
              </div>
            ))}
          </div>

          {/* Sentiment bar */}
          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
            <p className="text-xs text-[var(--color-muted)] mb-3 font-medium uppercase tracking-wide">Sentiment Distribution</p>
            <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
              {stats.sentimentPct.positive > 0 && (
                <div className="bg-green-500 transition-all" style={{ width: `${stats.sentimentPct.positive}%` }} title={`${stats.sentimentPct.positive}% Positive`} />
              )}
              {stats.sentimentPct.neutral > 0 && (
                <div className="bg-[var(--color-border)] transition-all" style={{ width: `${stats.sentimentPct.neutral}%` }} title={`${stats.sentimentPct.neutral}% Neutral`} />
              )}
              {stats.sentimentPct.negative > 0 && (
                <div className="bg-[var(--color-brand-red)] transition-all" style={{ width: `${stats.sentimentPct.negative}%` }} title={`${stats.sentimentPct.negative}% Negative`} />
              )}
            </div>
            <div className="flex gap-5 mt-2 text-xs text-[var(--color-muted)]">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-green-500 inline-block" />{stats.sentimentPct.positive}% Positive</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--color-border)] inline-block" />{stats.sentimentPct.neutral}% Neutral</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--color-brand-red)] inline-block" />{stats.sentimentPct.negative}% Negative</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Feed — 2/3 */}
            <div className="lg:col-span-2 flex flex-col gap-4">

              {/* Filter bar */}
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex gap-1.5 flex-wrap">
                  {/* Sentiment filters */}
                  {(["all", "positive", "negative", "neutral", "crisis"] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                        filter === f
                          ? "bg-[var(--color-brand-red)] text-white"
                          : "bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-text)]"
                      }`}
                    >
                      {f === "all"    ? `All (${baseMentions.length})`
                      : f === "crisis" ? `🚨 Crisis (${baseMentions.filter(m => m.isCrisis).length})`
                      : f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                  ))}
                  {/* Platform filters */}
                  {(["Instagram", "Facebook", "News"] as const).map(p => {
                    const cfg = platformCfg(p);
                    const count = data.mentions.filter(m => m.platform === p).length;
                    if (!count) return null;
                    return (
                      <button
                        key={p}
                        onClick={() => setFilter(p)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                          filter === p
                            ? "bg-[var(--color-brand-red)] text-white"
                            : `bg-[var(--color-surface)] border border-[var(--color-border)] ${cfg.color} hover:opacity-80`
                        }`}
                      >
                        {cfg.icon} {p} ({count})
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setShowCompetitors(v => !v)}
                  className={`text-xs px-3 py-1 rounded-lg border transition-colors whitespace-nowrap ${
                    showCompetitors
                      ? "border-[var(--color-brand-red)]/50 text-[var(--color-brand-red)] bg-[var(--color-brand-red)]/10"
                      : "border-[var(--color-border)] text-[var(--color-muted)] hover:text-[var(--color-text)]"
                  }`}
                >
                  + Competitors
                </button>
              </div>

              {/* Mention cards */}
              <div className="flex flex-col gap-3 max-h-[680px] overflow-y-auto pr-1">
                {filtered.length === 0 && !loading && (
                  <div className="text-center py-12 text-[var(--color-muted)] text-sm">
                    No mentions match this filter.
                  </div>
                )}
                {filtered.map(m => {
                  const fresh = isFresh(m.pubTs);
                  return (
                    <div
                      key={m.id}
                      className={`rounded-xl border p-4 transition-all ${
                        m.isCrisis
                          ? "border-red-500/40 bg-red-500/5"
                          : m.sentiment === "negative"
                          ? "border-orange-500/20 bg-[var(--color-surface)]"
                          : "border-[var(--color-border)] bg-[var(--color-surface)]"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {/* Platform icon column */}
                        <div className={`mt-0.5 text-lg shrink-0 ${platformCfg(m.platform).color}`}>
                          {platformCfg(m.platform).icon}
                        </div>

                        <div className="flex-1 min-w-0">
                          {/* Badges row */}
                          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                            {m.brand !== "Col'Cacchio" && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--color-border)]/40 text-[var(--color-muted)] border border-[var(--color-border)] font-mono">
                                {m.brand}
                              </span>
                            )}
                            <PlatformBadge platform={m.platform} />
                            <SentimentDot s={m.sentiment} />
                            {m.isCrisis && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded border bg-red-500/15 text-red-400 border-red-500/25 font-mono">
                                🚨 Crisis
                              </span>
                            )}
                            {fresh && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded border bg-green-500/10 text-green-400 border-green-500/20 font-mono">
                                ● Live
                              </span>
                            )}
                          </div>

                          {/* Title */}
                          <a
                            href={m.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-[var(--color-text)] hover:text-[var(--color-brand-red)] transition-colors line-clamp-2 leading-snug block"
                          >
                            {m.title}
                          </a>

                          {/* Description */}
                          {m.description && m.description !== m.title && (
                            <p className="text-xs text-[var(--color-muted)] mt-1.5 line-clamp-2 leading-relaxed">
                              {m.description}
                            </p>
                          )}

                          {/* Footer */}
                          <div className="flex items-center gap-2 mt-2.5 pt-2 border-t border-[var(--color-border)]/40">
                            <span className="text-[11px] text-[var(--color-muted)] truncate">{m.source}</span>
                            <span className="text-[11px] font-mono text-[var(--color-muted)] ml-auto shrink-0">
                              {timeAgo(m.pubTs)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right sidebar — 1/3 */}
            <div className="flex flex-col gap-4">

              {/* Share of Voice */}
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                <p className="text-xs text-[var(--color-muted)] font-medium uppercase tracking-wide mb-1">Share of Voice</p>
                <p className="text-[11px] text-[var(--color-muted)] mb-4">% of Google-indexed mentions in competitive set</p>
                <div className="flex flex-col gap-2.5">
                  {Object.entries(data.shareOfVoice)
                    .sort((a, b) => b[1] - a[1])
                    .map(([brand, pct]) => (
                      <div key={brand} className="flex items-center gap-3">
                        <span className={`text-xs w-28 shrink-0 truncate ${brand === "Col'Cacchio" ? "text-[var(--color-brand-red)] font-medium" : "text-[var(--color-muted)]"}`}>
                          {brand}
                        </span>
                        <div className="flex-1 bg-[var(--color-surface)] rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${SOV_COLORS[brand] || "bg-blue-500"}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-[var(--color-text)] w-8 text-right">{pct}%</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Platform breakdown */}
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                <p className="text-xs text-[var(--color-muted)] font-medium uppercase tracking-wide mb-4">Source Breakdown</p>
                <SourceBar breakdown={stats.platformBreakdown} total={stats.total} />
              </div>

              {/* Crisis detail */}
              {stats.crisis > 0 && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/5 p-4">
                  <p className="text-xs font-medium text-red-400 mb-3 flex items-center gap-1.5">
                    🚨 Crisis Keywords Detected
                  </p>
                  <div className="flex flex-col gap-2">
                    {data.mentions.filter(m => m.isCrisis).map(m => (
                      <a
                        key={m.id}
                        href={m.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-red-300 hover:text-red-200 line-clamp-2 flex items-start gap-1"
                      >
                        <span className="shrink-0">→</span> {m.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Data legend */}
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
                <p className="text-xs text-[var(--color-muted)] font-medium mb-3">How This Works</p>
                <div className="flex flex-col gap-2 text-[11px] text-[var(--color-muted)]">
                  <span className="flex items-center gap-2"><span className="text-pink-400">●</span> Instagram posts indexed by Google</span>
                  <span className="flex items-center gap-2"><span className="text-blue-400">●</span> Facebook posts indexed by Google</span>
                  <span className="flex items-center gap-2"><span className="text-slate-400">●</span> Google News RSS (SA edition)</span>
                  <span className="flex items-center gap-2"><span className="text-green-400">●</span> NLP sentiment classification</span>
                  <span className="flex items-center gap-2"><span className="text-green-400">●</span> Auto-refreshes every 5 minutes</span>
                  <span className="flex items-center gap-2"><span className="text-[var(--color-muted)]">●</span> <span className="text-green-400 font-mono">● Live</span> = within last 30 days</span>
                </div>
              </div>

            </div>
          </div>
        </>
      )}
    </div>
  );
}
