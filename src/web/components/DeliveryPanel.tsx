import { useState, useEffect, useCallback } from "react";

// ── Static delivery channel data ──────────────────────────────────────────────
const CHANNELS = [
  {
    id: "ubereats",
    name: "Uber Eats",
    icon: "🛵",
    color: "#06C167",
    avgRating: 4.3,
    branches: 25,
    reviewCount: "8,400+",
    lastChecked: "26 Apr 2026",
    trend: "up" as const,
    trendVal: "+0.1",
    monthlyRatings: [4.1, 4.2, 4.1, 4.3, 4.2, 4.3],
    notes: "25 active branches. GO format driving new coverage.",
  },
  {
    id: "mrd",
    name: "Mr D Food",
    icon: "🍕",
    color: "#FF4500",
    avgRating: 4.2,
    branches: 22,
    reviewCount: "1,900+",
    lastChecked: "26 Apr 2026",
    trend: "stable" as const,
    trendVal: "→",
    monthlyRatings: [4.1, 4.2, 4.0, 4.1, 4.2, 4.2],
    notes: "22 active branches. Fewer reviews but growing.",
  },
];

const MONTHS = ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];

const DELIVERY_KEYWORDS = [
  "delivery", "driver", "mr d", "uber eats", "late", "cold", "wrong order",
  "missing", "courier", "order", "delivered", "pickup", "takeaway",
];

interface LiveMention {
  id: string;
  title: string;
  source: string;
  link: string;
  pubTs: number;
  pubDate: string;
  description: string;
  sentiment: "positive" | "negative" | "neutral";
  isCrisis: boolean;
  platform: string;
}

function timeAgo(ts: number | string) {
  const ms = typeof ts === "number" ? ts : new Date(ts).getTime();
  if (!ms || isNaN(ms)) return "";
  const diff = Date.now() - ms;
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "< 1h ago";
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d < 7 ? `${d}d ago` : `${Math.floor(d / 7)}w ago`;
}

const trendIcon = { up: "↑", down: "↓", stable: "→" };
const trendColor = { up: "text-green-400", down: "text-red-400", stable: "text-yellow-400" };

function MiniChart({ data, color }: { data: number[]; color: string }) {
  const min = Math.min(...data) - 0.2;
  const max = Math.max(...data) + 0.1;
  const range = max - min;
  const w = 120, h = 40, pad = 4;
  const pts = data.map((v, i) => {
    const x = pad + (i / (data.length - 1)) * (w - pad * 2);
    const y = h - pad - ((v - min) / range) * (h - pad * 2);
    return `${x},${y}`;
  });
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <polyline
        points={pts.join(" ")}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.8}
      />
      {data.map((v, i) => {
        const [x, y] = pts[i].split(",").map(Number);
        return <circle key={i} cx={x} cy={y} r="2.5" fill={color} opacity={0.9} />;
      })}
    </svg>
  );
}

function StarBar({ rating }: { rating: number }) {
  const filled = Math.round(rating);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={s <= filled ? "text-yellow-400" : "text-[var(--color-border)]"} style={{ fontSize: 13 }}>
          ★
        </span>
      ))}
    </div>
  );
}

export function DeliveryPanel() {
  const [complaints, setComplaints] = useState<LiveMention[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFetch, setLastFetch] = useState<Date | null>(null);
  const [sentFilter, setSentFilter] = useState<"all" | "positive" | "negative" | "neutral">("all");

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/live-monitor");
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      const all: LiveMention[] = [...(data.mentions ?? []), ...(data.competitorMentions ?? [])];
      // Filter to delivery-related mentions
      const filtered = all.filter((m) => {
        const text = (m.title + " " + m.description).toLowerCase();
        return DELIVERY_KEYWORDS.some((kw) => text.includes(kw));
      });
      setComplaints(filtered);
      setLastFetch(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const displayed = sentFilter === "all"
    ? complaints
    : complaints.filter((c) => c.sentiment === sentFilter);

  const negCount = complaints.filter((c) => c.sentiment === "negative").length;
  const posCount = complaints.filter((c) => c.sentiment === "positive").length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[var(--color-text)] mb-1">Delivery Channels</h2>
          <p className="text-[var(--color-text-dim)] text-sm">
            Brand-level monitoring across Uber Eats and Mr D Food. Delivery complaint feed pulled from live mentions.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchComplaints}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-xs text-[var(--color-text-dim)] hover:text-[var(--color-text)] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? "⟳ Loading…" : "⟳ Refresh"}
          </button>
          {lastFetch && (
            <span className="text-[var(--color-text-dim)] text-xs">{timeAgo(lastFetch.getTime())}</span>
          )}
        </div>
      </div>

      {/* Channel Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CHANNELS.map((ch) => (
          <div key={ch.id} className="glass-card p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{ch.icon}</span>
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--color-text)]">{ch.name}</h3>
                  <p className="text-[var(--color-text-dim)] text-xs">{ch.branches} branches active</p>
                </div>
              </div>
              <span className={`text-lg font-bold ${trendColor[ch.trend]}`}>{trendIcon[ch.trend]}</span>
            </div>

            <div className="flex items-end justify-between">
              <div>
                <p className="text-[var(--color-text-dim)] text-xs mb-1">Avg Rating</p>
                <p className="font-mono text-3xl font-bold text-[var(--color-text)] leading-none">{ch.avgRating}</p>
                <StarBar rating={ch.avgRating} />
              </div>
              <div className="text-right">
                <p className="text-[var(--color-text-dim)] text-xs mb-1">{ch.reviewCount} reviews</p>
                <MiniChart data={ch.monthlyRatings} color={ch.color} />
                <div className="flex justify-between mt-1">
                  {MONTHS.map((m) => (
                    <span key={m} className="text-[var(--color-text-dim)] text-[9px]">{m}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--color-border)]">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[var(--color-text-dim)] text-xs uppercase tracking-widest font-medium">Response Rate</span>
                <span className="font-mono text-xs text-red-400 font-semibold">0%</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 border border-red-500/20 text-red-400">⚠ Action needed</span>
              </div>
              <p className="text-[var(--color-text-dim)] text-xs leading-relaxed">{ch.notes}</p>
              <p className="text-[var(--color-text-dim)] text-xs mt-1">Last checked: {ch.lastChecked}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Response Rate Callout */}
      <div className="glass-card p-5 border-l-4 border-[var(--color-brand-red)]">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📋</span>
          <div>
            <p className="text-[var(--color-text)] text-sm font-semibold mb-1">0% Owner Response Rate — Both Platforms</p>
            <p className="text-[var(--color-text-dim)] text-sm leading-relaxed">
              Neither Uber Eats nor Mr D Food reviews have any owner responses. Responding to 1–2★ reviews within 48 hours
              boosts platform ranking and shows customers their feedback matters. Start with Montecasino and Paardevlei — highest complaint volume.
            </p>
            <div className="flex gap-4 mt-3 flex-wrap">
              <div className="text-xs text-[var(--color-text-dim)]">
                <span className="text-green-400 font-semibold">+12%</span> avg rating lift when owners respond
              </div>
              <div className="text-xs text-[var(--color-text-dim)]">
                <span className="text-green-400 font-semibold">+18%</span> platform search visibility
              </div>
              <div className="text-xs text-[var(--color-text-dim)]">
                <span className="text-[var(--color-brand-red)] font-semibold">~15 min/day</span> estimated effort
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Delivery Complaint Feed */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Delivery Mention Feed</h3>
            <p className="text-[var(--color-text-dim)] text-xs mt-0.5">
              Live mentions containing delivery keywords — {complaints.length} found
              {negCount > 0 && <span className="text-red-400 ml-2">· {negCount} negative</span>}
              {posCount > 0 && <span className="text-green-400 ml-2">· {posCount} positive</span>}
            </p>
          </div>
          <div className="flex gap-1">
            {(["all", "positive", "negative", "neutral"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setSentFilter(f)}
                className={`text-xs px-3 py-1.5 rounded-lg capitalize transition-all cursor-pointer ${
                  sentFilter === f
                    ? "bg-[var(--color-brand-red)]/15 text-[var(--color-brand-red)] border border-[var(--color-brand-red)]/30"
                    : "text-[var(--color-text-dim)] border border-transparent hover:text-[var(--color-text)]"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="px-4 py-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm mb-4">
            ⚠ Live feed unavailable. ({error})
          </div>
        )}

        {loading && complaints.length === 0 && (
          <div className="text-center py-8 text-[var(--color-text-dim)] text-sm">Loading delivery mentions…</div>
        )}

        {!loading && displayed.length === 0 && (
          <div className="text-center py-8 text-[var(--color-text-dim)] text-sm">
            {complaints.length === 0
              ? "No delivery-related mentions found in current live feed window."
              : "No mentions match the selected filter."}
          </div>
        )}

        <div className="flex flex-col divide-y divide-[var(--color-border)]">
          {displayed.map((item) => {
            const sentCfg = {
              positive: { color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
              negative: { color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
              neutral: { color: "text-[var(--color-neutral)]", bg: "bg-[var(--color-border)]/60 border-[var(--color-border)]" },
            }[item.sentiment];
            return (
              <div key={item.id} className="py-3 hover:bg-[var(--color-card-hover)] transition-colors px-2 rounded">
                <div className="flex items-start gap-2 mb-1">
                  <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${sentCfg.bg} ${sentCfg.color}`}>
                    {item.sentiment}
                  </span>
                  {item.isCrisis && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 flex-shrink-0">
                      🚨
                    </span>
                  )}
                  <span className="text-[var(--color-text-dim)] text-xs">{item.source}</span>
                  <span className="text-[var(--color-text-dim)] text-xs ml-auto flex-shrink-0">
                    {item.pubTs ? timeAgo(item.pubTs) : item.pubDate}
                  </span>
                </div>
                {item.link ? (
                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--color-text)] text-sm font-medium hover:text-[var(--color-brand-red)] transition-colors leading-snug block"
                  >
                    {item.title}
                  </a>
                ) : (
                  <p className="text-[var(--color-text)] text-sm font-medium leading-snug">{item.title}</p>
                )}
                {item.description && (
                  <p className="text-[var(--color-text-dim)] text-xs mt-1 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
