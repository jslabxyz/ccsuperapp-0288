import { useState, useEffect, useCallback } from "react";
import { competitors } from "../data/brandData";

// Col'Cacchio entry
const colcacchio = {
  name: "Col'Cacchio",
  googleRating: 4.42,
  reviewCount: "38,200+",
  sentiment: 91,
  mentions: 500,
  trend: "up" as const,
  strengths: ["Best Chain SA 2025 🏆", "Premium quality", "26 branches + delivery", "High Google ratings"],
  weaknesses: ["0% review response rate", "Benmore GO low score", "Delivery delays"],
  color: "#C41E3A",
  highlight: true,
  uberEatsRating: 4.3,
  mrdRating: 4.2,
  igFollowers: "18K",
  tiktokFollowers: "4K",
};

const trendIcon = { up: "↑", down: "↓", stable: "→" } as const;
const trendColor = { up: "text-green-400", down: "text-red-400", stable: "text-yellow-400" } as const;

type LiveMention = {
  id: string;
  title: string;
  source: string;
  link: string;
  pubTs: number;
  pubDate: string;
  description: string;
  sentiment: "positive" | "negative" | "neutral";
  platform: string;
  brand: string;
};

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

type ViewTab = "overview" | "delivery" | "social" | "live";

export function CompetitorPanel() {
  const [selected, setSelected] = useState<string | null>(null);
  const [view, setView] = useState<ViewTab>("overview");
  const [liveMentions, setLiveMentions] = useState<LiveMention[]>([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);

  const all = [colcacchio, ...competitors];
  const total = all.reduce((s, c) => s + c.mentions, 0);

  const fetchLive = useCallback(async () => {
    setLiveLoading(true);
    setLiveError(null);
    try {
      const res = await fetch("/api/live-monitor");
      if (!res.ok) throw new Error(`${res.status}`);
      const data = await res.json();
      setLiveMentions(data.competitorMentions ?? []);
    } catch (e) {
      setLiveError(e instanceof Error ? e.message : "Failed to fetch");
    } finally {
      setLiveLoading(false);
    }
  }, []);

  useEffect(() => {
    if (view === "live") fetchLive();
  }, [view, fetchLive]);

  const viewTabs: { id: ViewTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "delivery", label: "Delivery Channels" },
    { id: "social", label: "Social Reach" },
    { id: "live", label: "Live Mentions" },
  ];

  return (
    <div className="flex flex-col gap-6">

      {/* View toggle */}
      <div className="flex gap-1 border-b border-[var(--color-border)] pb-0">
        {viewTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setView(t.id)}
            className={`px-4 py-2.5 text-sm transition-all border-b-2 -mb-px cursor-pointer ${
              view === t.id
                ? "border-[var(--color-brand-red)] text-[var(--color-text)] font-medium"
                : "border-transparent text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
            }`}
          >
            {t.label}
            {t.id === "live" && (
              <span className="ml-1.5 relative inline-flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW ── */}
      {view === "overview" && (
        <>
          {/* SOV Ring */}
          <div className="glass-card p-6">
            <h3 className="font-display text-lg font-semibold text-[var(--color-text)] mb-5">Share of Voice</h3>
            <div className="flex items-center gap-8 flex-wrap">
              <div className="relative w-36 h-36 flex-shrink-0">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                  {(() => {
                    let offset = 0;
                    const circ = 2 * Math.PI * 48;
                    return all.map((c, i) => {
                      const sov = c.mentions / total;
                      const dash = sov * circ;
                      const el = (
                        <circle key={i} cx="60" cy="60" r="48" fill="none"
                          stroke={c.color} strokeWidth="14"
                          strokeDasharray={`${dash} ${circ - dash}`}
                          strokeDashoffset={-offset}
                          opacity={(c as any).highlight ? 1 : 0.55}
                        />
                      );
                      offset += dash;
                      return el;
                    });
                  })()}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <p className="font-mono text-xl font-bold text-[var(--color-text)] leading-none">
                    {Math.round((colcacchio.mentions / total) * 100)}%
                  </p>
                  <p className="text-[var(--color-text-dim)] text-xs mt-0.5">Col'C</p>
                </div>
              </div>
              <div className="flex flex-col gap-2 flex-1">
                {all.map((c, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                    <span className={`text-sm flex-1 ${(c as any).highlight ? "text-[var(--color-text)] font-semibold" : "text-[var(--color-text-dim)]"}`}>
                      {c.name}
                    </span>
                    <span className="font-mono text-xs text-[var(--color-text-dim)]">{c.mentions.toLocaleString()} mentions</span>
                    <span className="font-mono text-sm text-[var(--color-text)] w-10 text-right">{Math.round((c.mentions / total) * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Comparison table */}
          <div className="glass-card p-6">
            <h3 className="font-display text-lg font-semibold text-[var(--color-text)] mb-5">Brand Comparison</h3>
            <div className="hidden md:grid grid-cols-[1.4fr_90px_100px_80px_80px] gap-3 px-3 py-2 text-xs uppercase tracking-widest text-[var(--color-text-dim)] border-b border-[var(--color-border)] mb-2">
              <span>Brand</span>
              <span className="text-center">Google ★</span>
              <span className="text-center">Reviews</span>
              <span className="text-center">Sentiment</span>
              <span className="text-center">Trend</span>
            </div>
            <div className="flex flex-col gap-1">
              {all.map((c, i) => {
                const isCC = (c as any).highlight;
                return (
                  <div key={i} onClick={() => setSelected(selected === c.name ? null : c.name)}
                    className={`grid grid-cols-1 md:grid-cols-[1.4fr_90px_100px_80px_80px] gap-3 px-3 py-3 rounded-lg border transition-all cursor-pointer items-center ${
                      isCC
                        ? "border-[var(--color-brand-red)]/30 bg-[var(--color-brand-red)]/5 hover:bg-[var(--color-brand-red)]/8"
                        : "border-[var(--color-border)] hover:bg-[var(--color-card-hover)]"
                    } ${selected === c.name ? "ring-1 ring-[var(--color-border)]" : ""}`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                      <span className="text-sm font-medium text-[var(--color-text)]">{c.name}</span>
                      {isCC && <span className="text-xs bg-[var(--color-brand-red)]/20 text-[var(--color-brand-red)] px-1.5 py-0.5 rounded font-medium border border-[var(--color-brand-red)]/30">YOU</span>}
                      {isCC && <span className="text-xs">🏆</span>}
                    </div>
                    <div className="hidden md:flex justify-center">
                      <span className="font-mono text-sm text-[var(--color-text)]">{c.googleRating}★</span>
                    </div>
                    <div className="hidden md:flex justify-center">
                      <span className="font-mono text-xs text-[var(--color-text-dim)]">{c.reviewCount}</span>
                    </div>
                    <div className="hidden md:flex justify-center">
                      <span className={`font-mono text-sm font-semibold ${c.sentiment >= 80 ? "text-green-400" : c.sentiment >= 60 ? "text-yellow-400" : "text-red-400"}`}>
                        {c.sentiment}%
                      </span>
                    </div>
                    <div className="hidden md:flex justify-center">
                      <span className={`text-sm font-bold ${trendColor[c.trend]}`}>{trendIcon[c.trend]}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SWOT expand */}
          {selected && (() => {
            const brand = all.find((c) => c.name === selected);
            if (!brand) return null;
            return (
              <div className="glass-card p-6 animate-fade-up">
                <h3 className="font-display text-lg font-semibold text-[var(--color-text)] mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ background: brand.color }} />
                  {brand.name} — Quick Analysis
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-green-400 text-xs font-semibold uppercase tracking-widest mb-2">✓ Strengths</p>
                    <ul className="space-y-1">
                      {brand.strengths.map((s, i) => (
                        <li key={i} className="text-[var(--color-text-dim)] text-sm flex items-start gap-2">
                          <span className="text-green-400 mt-0.5">•</span> {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-red-400 text-xs font-semibold uppercase tracking-widest mb-2">✗ Weaknesses</p>
                    <ul className="space-y-1">
                      {brand.weaknesses.map((w, i) => (
                        <li key={i} className="text-[var(--color-text-dim)] text-sm flex items-start gap-2">
                          <span className="text-red-400 mt-0.5">•</span> {w}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <p className="text-green-400 text-sm">
              🏆 <strong>Col'Cacchio leads with 91% positive sentiment and 4.42★ avg Google rating</strong> — best-in-class vs all tracked competitors.
            </p>
          </div>
        </>
      )}

      {/* ── DELIVERY CHANNELS ── */}
      {view === "delivery" && (
        <div className="glass-card p-6">
          <h3 className="font-display text-lg font-semibold text-[var(--color-text)] mb-5">Delivery Platform Ratings</h3>
          <div className="hidden md:grid grid-cols-[1.6fr_100px_100px_120px] gap-3 px-3 py-2 text-xs uppercase tracking-widest text-[var(--color-text-dim)] border-b border-[var(--color-border)] mb-2">
            <span>Brand</span>
            <span className="text-center">Uber Eats ★</span>
            <span className="text-center">Mr D Food ★</span>
            <span className="text-center">Advantage</span>
          </div>
          <div className="flex flex-col gap-1">
            {all.map((c, i) => {
              const isCC = (c as any).highlight;
              const ue = (c as any).uberEatsRating as number | null;
              const mrd = (c as any).mrdRating as number | null;
              const colUE = colcacchio.uberEatsRating;
              const colMRD = colcacchio.mrdRating;
              const ueBetter = ue !== null && colUE > ue;
              const mrdBetter = mrd !== null && colMRD > mrd;
              return (
                <div key={i}
                  className={`grid grid-cols-1 md:grid-cols-[1.6fr_100px_100px_120px] gap-3 px-3 py-3 rounded-lg border items-center ${
                    isCC ? "border-[var(--color-brand-red)]/30 bg-[var(--color-brand-red)]/5" : "border-[var(--color-border)]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                    <span className="text-sm font-medium text-[var(--color-text)]">{c.name}</span>
                    {isCC && <span className="text-xs bg-[var(--color-brand-red)]/20 text-[var(--color-brand-red)] px-1.5 py-0.5 rounded font-medium border border-[var(--color-brand-red)]/30">YOU</span>}
                  </div>
                  <div className="hidden md:flex justify-center">
                    <span className={`font-mono text-sm ${ue === null ? "text-[var(--color-text-dim)]" : isCC || ueBetter ? "text-green-400" : "text-[var(--color-text)]"}`}>
                      {ue !== null ? `${ue}★` : "—"}
                    </span>
                  </div>
                  <div className="hidden md:flex justify-center">
                    <span className={`font-mono text-sm ${mrd === null ? "text-[var(--color-text-dim)]" : isCC || mrdBetter ? "text-green-400" : "text-[var(--color-text)]"}`}>
                      {mrd !== null ? `${mrd}★` : "—"}
                    </span>
                  </div>
                  <div className="hidden md:flex justify-center">
                    {isCC ? (
                      <span className="text-xs text-green-400 font-medium">✓ Leads both</span>
                    ) : (
                      <span className={`text-xs font-medium ${(ueBetter || mrdBetter) ? "text-green-400" : "text-[var(--color-text-dim)]"}`}>
                        {ueBetter && mrdBetter ? "Col'C wins both" : ueBetter ? "Col'C wins UE" : mrdBetter ? "Col'C wins MRD" : "Competitive"}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[var(--color-text-dim)] text-xs mt-4">Data sourced from live platform scrapes and verified research. Last updated 26 Apr 2026.</p>
        </div>
      )}

      {/* ── SOCIAL REACH ── */}
      {view === "social" && (
        <div className="glass-card p-6">
          <h3 className="font-display text-lg font-semibold text-[var(--color-text)] mb-5">Social Media Reach</h3>
          <div className="hidden md:grid grid-cols-[1.6fr_100px_120px_120px] gap-3 px-3 py-2 text-xs uppercase tracking-widest text-[var(--color-text-dim)] border-b border-[var(--color-border)] mb-2">
            <span>Brand</span>
            <span className="text-center">Sentiment</span>
            <span className="text-center">Instagram</span>
            <span className="text-center">TikTok</span>
          </div>
          <div className="flex flex-col gap-1">
            {all.map((c, i) => {
              const isCC = (c as any).highlight;
              const ig = (c as any).igFollowers as string;
              const tt = (c as any).tiktokFollowers as string;
              return (
                <div key={i}
                  className={`grid grid-cols-1 md:grid-cols-[1.6fr_100px_120px_120px] gap-3 px-3 py-3 rounded-lg border items-center ${
                    isCC ? "border-[var(--color-brand-red)]/30 bg-[var(--color-brand-red)]/5" : "border-[var(--color-border)]"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: c.color }} />
                    <span className="text-sm font-medium text-[var(--color-text)]">{c.name}</span>
                    {isCC && <span className="text-xs bg-[var(--color-brand-red)]/20 text-[var(--color-brand-red)] px-1.5 py-0.5 rounded font-medium border border-[var(--color-brand-red)]/30">YOU</span>}
                  </div>
                  <div className="hidden md:flex justify-center">
                    <span className={`font-mono text-sm font-semibold ${c.sentiment >= 80 ? "text-green-400" : c.sentiment >= 60 ? "text-yellow-400" : "text-red-400"}`}>
                      {c.sentiment}%
                    </span>
                  </div>
                  <div className="hidden md:flex justify-center items-center gap-1.5">
                    <span className="text-pink-400 text-sm">📸</span>
                    <span className={`font-mono text-sm ${isCC ? "text-yellow-400" : "text-[var(--color-text)]"}`}>{ig ?? "—"}</span>
                  </div>
                  <div className="hidden md:flex justify-center items-center gap-1.5">
                    <span className="text-purple-400 text-sm">🎵</span>
                    <span className={`font-mono text-sm ${isCC ? "text-yellow-400" : "text-[var(--color-text)]"}`}>{tt ?? "—"}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 p-3 rounded-lg bg-yellow-500/5 border border-yellow-500/20">
            <p className="text-yellow-400 text-sm">
              ⚠ <strong>Col'Cacchio social reach gap:</strong> Nando's has 17× more Instagram followers (310K vs 18K). Priority: invest in creator partnerships and TikTok content to close the gap.
            </p>
          </div>
        </div>
      )}

      {/* ── LIVE MENTIONS ── */}
      {view === "live" && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Live Competitor Mentions</h3>
              <p className="text-[var(--color-text-dim)] text-xs mt-0.5">
                Google News + Facebook — {liveMentions.length} mentions tracked
              </p>
            </div>
            <button
              onClick={fetchLive}
              disabled={liveLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-xs text-[var(--color-text-dim)] hover:text-[var(--color-text)] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {liveLoading ? "⟳ Loading…" : "⟳ Refresh"}
            </button>
          </div>

          {liveError && (
            <div className="px-4 py-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm mb-4">
              ⚠ Live feed unavailable. ({liveError})
            </div>
          )}
          {liveLoading && liveMentions.length === 0 && (
            <div className="text-center py-8 text-[var(--color-text-dim)] text-sm">Loading competitor mentions…</div>
          )}
          {!liveLoading && liveMentions.length === 0 && !liveError && (
            <div className="text-center py-8 text-[var(--color-text-dim)] text-sm">No competitor mentions in current feed window.</div>
          )}

          <div className="flex flex-col divide-y divide-[var(--color-border)]">
            {liveMentions.map((m) => {
              const sentCfg = {
                positive: { color: "text-green-400", bg: "bg-green-500/10 border-green-500/20" },
                negative: { color: "text-red-400", bg: "bg-red-500/10 border-red-500/20" },
                neutral: { color: "text-[var(--color-neutral)]", bg: "bg-[var(--color-border)]/60 border-[var(--color-border)]" },
              }[m.sentiment];
              return (
                <div key={m.id} className="py-3 px-2 hover:bg-[var(--color-card-hover)] transition-colors rounded">
                  <div className="flex items-start gap-2 mb-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${sentCfg.bg} ${sentCfg.color}`}>
                      {m.brand}
                    </span>
                    <span className="text-[var(--color-text-dim)] text-xs">{m.source}</span>
                    <span className="text-[var(--color-text-dim)] text-xs ml-auto flex-shrink-0">
                      {m.pubTs ? timeAgo(m.pubTs) : m.pubDate}
                    </span>
                  </div>
                  {m.link ? (
                    <a href={m.link} target="_blank" rel="noopener noreferrer"
                      className="text-[var(--color-text)] text-sm font-medium hover:text-[var(--color-brand-red)] transition-colors leading-snug block">
                      {m.title}
                    </a>
                  ) : (
                    <p className="text-[var(--color-text)] text-sm font-medium leading-snug">{m.title}</p>
                  )}
                  {m.description && (
                    <p className="text-[var(--color-text-dim)] text-xs mt-1 leading-relaxed line-clamp-2">{m.description}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
