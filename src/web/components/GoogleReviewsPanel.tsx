import { useState, useEffect } from "react";
import { googleBranches } from "../data/brandData";

// ── Types ─────────────────────────────────────────────────────────────────────
interface Review {
  id: string;
  restaurant: string;
  reviewer: string;
  stars: number;
  text: string;
  publishedAt: string | null;
  createdAt: string | null;
  sentiment: string;
  hasResponse: boolean;
  responseText: string | null;
  responseDate: string | null;
  isLocalGuide: boolean;
  reviewerReviewCount: number;
  url: string | null;
}

// ── Map Airtable restaurant names → googleBranches names ──────────────────────
const AIRTABLE_TO_BRANCH: Record<string, string> = {
  "Atholl square":                        "Atholl Square",
  "Col'Cacchio - Westlake":               "Westlake GO",
  "Col'Cacchio Belvedere":                "Belvedere",
  "Col'Cacchio Blouberg":                 "Blouberg",
  "Col'Cacchio Brooklyn":                 "Brooklyn",
  "Col'Cacchio Bryanston":                "Bryanston",
  "Col'Cacchio Camps Bay":                "Camps Bay",
  "Col'Cacchio Canal Walk":               "Canal Walk",
  "Col'Cacchio Cavendish":                "Cavendish",
  "Col'Cacchio Durbanville":              "Durbanville",
  "Col'Cacchio Florida Road":             "Florida Road",
  "Col'Cacchio Foreshore":                "Foreshore",
  "Col'Cacchio Franschhoek":              "Franschhoek",
  "Col'Cacchio GO Benmore Gardens":       "GO Benmore Gardens",
  "Col'Cacchio GO Mackeurtan Avenue":     "GO Mackeurtan",
  "Col'Cacchio GO Old Biscuit Mill":      "GO Old Biscuit Mill",
  "Col'Cacchio GO Waterfall":             "GO Waterfall",
  "Col'Cacchio GO Westlake":              "GO Westlake",
  "Col'Cacchio Haasendal":                "Haasendal GO",
  "Col'Cacchio Meadowridge":              "Meadowridge",
  "Col'Cacchio Montecasino":              "Montecasino",
  "Col'Cacchio Northcliff":               "Northcliff",
  "Col'Cacchio Paardevlei":               "Paardevlei",
  "Col'Cacchio Salt Rock":                "Salt Rock GO",
  "Col'Cacchio Stellenbosch":             "Stellenbosch",
  "Col'Cacchio Willowbridge":             "Willowbridge",
};

// Reverse map: branch name → Airtable name(s)
function reviewsForBranch(reviews: Review[], branchName: string): Review[] {
  return reviews.filter(r => {
    const mapped = AIRTABLE_TO_BRANCH[r.restaurant] ?? r.restaurant;
    return mapped === branchName || r.restaurant === branchName;
  });
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const statusConfig = {
  healthy:  { icon: "🟢", label: "Healthy",  dot: "bg-green-500",  badge: "bg-green-500/10 text-green-400 border-green-500/20"  },
  watch:    { icon: "🟡", label: "Monitor",  dot: "bg-yellow-500", badge: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" },
  critical: { icon: "🔴", label: "Critical", dot: "bg-red-500",    badge: "bg-red-500/10 text-red-400 border-red-500/20"         },
};

function StarRow({ stars }: { stars: number }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <span key={i} className={`text-sm ${i <= stars ? "text-yellow-400" : "text-[var(--color-border)]"}`}>★</span>
      ))}
    </span>
  );
}

function formatDate(iso: string | null): string {
  if (!iso) return "Unknown date";
  try {
    return new Date(iso).toLocaleDateString("en-ZA", { month: "short", year: "numeric" });
  } catch { return "Unknown date"; }
}

const PROVINCES = ["All", "Western Cape", "Gauteng", "KwaZulu-Natal"];

// ── Store Drawer ──────────────────────────────────────────────────────────────
function StoreDrawer({
  branchName,
  reviews,
  onBack,
}: {
  branchName: string;
  reviews: Review[];
  onBack: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "positive" | "neutral" | "negative">("all");
  const [sortMode, setSortMode] = useState<"latest" | "lowest" | "highest">("latest");

  const branch = googleBranches.find(b => b.name === branchName);

  const filtered = reviews
    .filter(r => {
      if (filter === "positive") return r.stars >= 4;
      if (filter === "negative") return r.stars <= 2;
      if (filter === "neutral")  return r.stars === 3;
      return true;
    })
    .sort((a, b) => {
      if (sortMode === "lowest")  return a.stars - b.stars;
      if (sortMode === "highest") return b.stars - a.stars;
      // latest: use createdAt
      const da = new Date(a.createdAt ?? a.publishedAt ?? 0).getTime();
      const db = new Date(b.createdAt ?? b.publishedAt ?? 0).getTime();
      return db - da;
    });

  const posCount  = reviews.filter(r => r.stars >= 4).length;
  const negCount  = reviews.filter(r => r.stars <= 2).length;
  const respCount = reviews.filter(r => r.hasResponse).length;
  const withText  = reviews.filter(r => r.text).length;

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="glass-card p-5">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-[var(--color-text-dim)] hover:text-[var(--color-text)] transition-colors mb-4"
        >
          ← Back to all branches
        </button>

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--color-text)]">{branchName}</h2>
            {branch && (
              <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                <span className="font-mono text-yellow-400 font-bold">{branch.google_score}★</span>
                <span className="text-[var(--color-text-dim)] text-xs">{branch.google_count?.toLocaleString()} Google reviews total</span>
                <span className="text-xs text-[var(--color-text-dim)]">·</span>
                <span className="text-xs text-[var(--color-text-dim)]">{branch.province}</span>
                {branch.halaal && <span className="text-xs text-green-400 font-medium">✓ Halaal</span>}
              </div>
            )}
          </div>
          {branch && (
            <span className={`text-xs px-2 py-1 rounded-full border font-medium flex-shrink-0 ${statusConfig[branch.status].badge}`}>
              {statusConfig[branch.status].label}
            </span>
          )}
        </div>

        {/* Mini stats */}
        <div className="grid grid-cols-4 gap-2 mt-4">
          {[
            { label: "In Sample",  value: String(reviews.length), color: "text-[var(--color-text)]" },
            { label: "Positive",   value: String(posCount),       color: "text-green-400" },
            { label: "Negative",   value: String(negCount),       color: negCount > 0 ? "text-red-400" : "text-[var(--color-text-dim)]" },
            { label: "Responded",  value: String(respCount),      color: respCount > 0 ? "text-green-400" : "text-red-400" },
          ].map((s, i) => (
            <div key={i} className="rounded-lg bg-black/20 border border-[var(--color-border)] p-2.5 text-center">
              <p className={`font-mono text-lg font-bold ${s.color}`}>{s.value}</p>
              <p className="text-[10px] text-[var(--color-text-dim)] uppercase tracking-widest mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <p className="text-[10px] text-[var(--color-text-dim)] mt-3">
          Showing {reviews.length} of {branch?.google_count?.toLocaleString() ?? "?"} total reviews · Airtable sample · {withText} with text
        </p>
      </div>

      {/* Filters & sort */}
      <div className="glass-card p-3 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex gap-1.5 flex-wrap">
          {(["all", "positive", "neutral", "negative"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
                filter === f
                  ? "border-[var(--color-brand-red)] text-white bg-[var(--color-brand-red)]/10"
                  : "border-[var(--color-border)] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
              }`}
            >
              {f === "all" ? `All (${reviews.length})` :
               f === "positive" ? `Positive (${posCount})` :
               f === "negative" ? `Negative (${negCount})` :
               `Neutral (${reviews.filter(r => r.stars === 3).length})`}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {(["latest", "lowest", "highest"] as const).map(s => (
            <button
              key={s}
              onClick={() => setSortMode(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize ${
                sortMode === s
                  ? "border-[var(--color-brand-red)] text-white bg-[var(--color-brand-red)]/10"
                  : "border-[var(--color-border)] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
              }`}
            >
              {s === "latest" ? "Latest" : s === "lowest" ? "Lowest ★ first" : "Highest ★ first"}
            </button>
          ))}
        </div>
      </div>

      {/* No reviews state */}
      {reviews.length === 0 && (
        <div className="glass-card p-10 text-center">
          <p className="text-[var(--color-text-dim)] text-sm">No reviews in Airtable sample for this branch yet.</p>
          <p className="text-[var(--color-text-dim)] text-xs mt-1">They will appear here once Apify syncs them.</p>
        </div>
      )}

      {/* No match after filter */}
      {reviews.length > 0 && filtered.length === 0 && (
        <div className="glass-card p-8 text-center">
          <p className="text-[var(--color-text-dim)] text-sm">No {filter} reviews in this sample.</p>
        </div>
      )}

      {/* Review cards */}
      <div className="flex flex-col gap-3">
        {filtered.map((r) => {
          const needsResponse = !r.hasResponse && r.stars <= 2;
          const noResponseOk  = !r.hasResponse && r.stars >= 4;
          return (
            <div
              key={r.id}
              className={`glass-card p-5 border transition-all ${
                r.stars <= 2
                  ? "border-red-500/30"
                  : r.stars === 3
                  ? "border-yellow-500/20"
                  : "border-[var(--color-border)]"
              }`}
            >
              {/* Review header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-white/5 border border-[var(--color-border)] flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-[var(--color-text-dim)]">
                      {r.reviewer.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-[var(--color-text)] font-medium">{r.reviewer}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {r.isLocalGuide && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/20 font-medium">
                          Local Guide
                        </span>
                      )}
                      {r.reviewerReviewCount > 0 && (
                        <span className="text-[10px] text-[var(--color-text-dim)]">
                          {r.reviewerReviewCount} reviews
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <StarRow stars={r.stars} />
                  <p className="text-[10px] text-[var(--color-text-dim)] mt-0.5">
                    {formatDate(r.publishedAt ?? r.createdAt)}
                  </p>
                </div>
              </div>

              {/* Review text */}
              {r.text ? (
                <p className="text-sm text-[var(--color-text-dim)] leading-relaxed mb-4">
                  "{r.text}"
                </p>
              ) : (
                <p className="text-xs text-[var(--color-text-dim)]/50 italic mb-4">No text left</p>
              )}

              {/* Owner response */}
              <div className={`rounded-lg p-3 border ${
                r.hasResponse
                  ? "bg-green-500/5 border-green-500/20"
                  : needsResponse
                  ? "bg-yellow-500/5 border-yellow-500/20"
                  : "bg-[var(--color-card)] border-[var(--color-border)]"
              }`}>
                {r.hasResponse ? (
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest">🏢 Owner Response</span>
                      {r.responseDate && (
                        <span className="text-[10px] text-[var(--color-text-dim)]">· {formatDate(r.responseDate)}</span>
                      )}
                    </div>
                    <p className="text-xs text-[var(--color-text-dim)] leading-relaxed">{r.responseText}</p>
                  </div>
                ) : needsResponse ? (
                  <div className="flex items-center gap-2">
                    <span className="text-yellow-400 text-xs">⚠</span>
                    <p className="text-xs text-yellow-400 font-medium">No owner response — this negative review needs attention</p>
                  </div>
                ) : noResponseOk ? (
                  <p className="text-[10px] text-[var(--color-text-dim)]/50">No owner response</p>
                ) : (
                  <p className="text-[10px] text-[var(--color-text-dim)]/50">No owner response</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main Panel ────────────────────────────────────────────────────────────────
export function GoogleReviewsPanel() {
  const [province, setProvince]       = useState("All");
  const [sort, setSort]               = useState<"score" | "count" | "neg">("score");
  const [selectedBranch, setSelected] = useState<string | null>(null);
  const [allReviews, setAllReviews]   = useState<Review[]>([]);

  useEffect(() => {
    fetch("/reviews-data.json?t=" + Date.now())
      .then(r => r.json())
      .then(d => setAllReviews(d.reviews ?? []))
      .catch(() => {});
  }, []);

  const totalReviews  = googleBranches.reduce((s, b) => s + (b.google_count || 0), 0);
  const avgScore      = (googleBranches.reduce((s, b) => s + (b.google_score || 0), 0) / googleBranches.length).toFixed(2);
  const criticalCount = googleBranches.filter(b => b.status === "critical").length;
  const watchCount    = googleBranches.filter(b => b.status === "watch").length;

  const filtered = googleBranches
    .filter(b => province === "All" || b.province === province)
    .sort((a, b) => {
      if (sort === "score") return (b.google_score || 0) - (a.google_score || 0);
      if (sort === "count") return (b.google_count || 0) - (a.google_count || 0);
      return b.neg_pct - a.neg_pct;
    });

  // If a branch is selected, show the drawer
  if (selectedBranch !== null) {
    const branchReviews = reviewsForBranch(allReviews, selectedBranch);
    return (
      <StoreDrawer
        branchName={selectedBranch}
        reviews={branchReviews}
        onBack={() => setSelected(null)}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Total Google Reviews", value: totalReviews.toLocaleString(), sub: "across 26 branches",     color: "text-blue-400"   },
          { label: "Avg Google Score",     value: `${avgScore}★`,               sub: "across all branches",    color: "text-yellow-400" },
          { label: "Critical Branches",    value: String(criticalCount),         sub: "need urgent attention",  color: "text-red-400"    },
          { label: "Watch Branches",       value: String(watchCount),            sub: "require monitoring",     color: "text-yellow-400" },
        ].map((c, i) => (
          <div key={i} className="glass-card p-4">
            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-widest mb-1">{c.label}</p>
            <p className={`font-mono text-2xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-[var(--color-text-dim)] text-xs mt-1">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap gap-3 items-center justify-between">
          <div className="flex gap-2 flex-wrap">
            <span className="text-[var(--color-text-dim)] text-xs self-center uppercase tracking-widest">Province:</span>
            {PROVINCES.map(p => (
              <button
                key={p}
                onClick={() => setProvince(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  province === p
                    ? "border-[var(--color-brand-red)] text-white bg-[var(--color-brand-red)]/10"
                    : "border-[var(--color-border)] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <div className="flex gap-2 items-center">
            <span className="text-[var(--color-text-dim)] text-xs uppercase tracking-widest">Sort:</span>
            {[
              { key: "score", label: "Rating"       },
              { key: "count", label: "Review Count" },
              { key: "neg",   label: "Issues"       },
            ].map(s => (
              <button
                key={s.key}
                onClick={() => setSort(s.key as typeof sort)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  sort === s.key
                    ? "border-[var(--color-brand-red)] text-white bg-[var(--color-brand-red)]/10"
                    : "border-[var(--color-border)] text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Branch list */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Google Reviews by Branch</h3>
            <p className="text-xs text-[var(--color-text-dim)] mt-0.5">Click any branch to see individual reviews</p>
          </div>
          <div className="flex gap-3 text-xs text-[var(--color-text-dim)]">
            <span>🟢 {googleBranches.filter(b => b.status === "healthy").length} healthy</span>
            <span>🟡 {watchCount} watch</span>
            <span>🔴 {criticalCount} critical</span>
          </div>
        </div>

        {/* Table header */}
        <div className="hidden md:grid grid-cols-[1fr_80px_100px_80px_80px_90px_60px] gap-3 px-3 py-2 text-xs uppercase tracking-widest text-[var(--color-text-dim)] border-b border-[var(--color-border)] mb-2">
          <span>Branch</span>
          <span className="text-center">Google ★</span>
          <span className="text-center">Total Reviews</span>
          <span className="text-center">Neg %</span>
          <span className="text-center">Status</span>
          <span className="text-center">Province</span>
          <span className="text-center">Sample</span>
        </div>

        <div className="flex flex-col gap-1">
          {filtered.map((b, i) => {
            const cfg = statusConfig[b.status];
            const barWidth    = Math.max(0, Math.min(100, (b.google_score / 5) * 100));
            const negBarWidth = Math.min(100, b.neg_pct * 3);
            const sampleCount = reviewsForBranch(allReviews, b.name).length;

            return (
              <div
                key={i}
                onClick={() => setSelected(b.name)}
                className={`grid grid-cols-1 md:grid-cols-[1fr_80px_100px_80px_80px_90px_60px] gap-3 px-3 py-3 rounded-lg border transition-all items-center cursor-pointer group ${
                  b.status === "critical"
                    ? "border-red-500/30 bg-red-500/5 hover:bg-red-500/10 hover:border-red-500/50"
                    : b.status === "watch"
                    ? "border-yellow-500/20 bg-yellow-500/5 hover:bg-yellow-500/10 hover:border-yellow-500/40"
                    : "border-[var(--color-border)] hover:bg-white/3 hover:border-[var(--color-brand-red)]/40"
                }`}
              >
                {/* Name */}
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${cfg.dot}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-[var(--color-text)] font-medium group-hover:text-[var(--color-brand-red)] transition-colors">
                      {b.name}
                    </p>
                    <p className="text-xs text-[var(--color-text-dim)] md:hidden">{b.province} · {b.google_count?.toLocaleString()} reviews</p>
                    {b.halaal && <span className="text-xs text-green-400 font-medium">✓ Halaal</span>}
                  </div>
                </div>

                {/* Google Score */}
                <div className="hidden md:flex flex-col items-center gap-1">
                  <span className="font-mono text-sm text-[var(--color-text)] font-semibold">{b.google_score}★</span>
                  <div className="w-full bg-[var(--color-border)] rounded-full h-1">
                    <div className="h-full rounded-full" style={{
                      width: `${barWidth}%`,
                      background: b.google_score >= 4.5 ? "#22C55E" : b.google_score >= 4.0 ? "#F59E0B" : "#EF4444"
                    }} />
                  </div>
                </div>

                {/* Review Count */}
                <div className="hidden md:flex justify-center">
                  <span className="font-mono text-sm text-[var(--color-text-dim)]">{b.google_count?.toLocaleString()}</span>
                </div>

                {/* Negative % */}
                <div className="hidden md:flex flex-col items-center gap-1">
                  <span className={`font-mono text-xs font-semibold ${
                    b.neg_pct >= 20 ? "text-red-400" : b.neg_pct >= 10 ? "text-yellow-400" : "text-green-400"
                  }`}>{b.neg_pct}%</span>
                  <div className="w-full bg-[var(--color-border)] rounded-full h-1">
                    <div className="h-full rounded-full bg-red-400" style={{ width: `${negBarWidth}%` }} />
                  </div>
                </div>

                {/* Status badge */}
                <div className="hidden md:flex justify-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.badge}`}>{cfg.label}</span>
                </div>

                {/* Province */}
                <div className="hidden md:flex justify-center">
                  <span className="text-xs text-[var(--color-text-dim)]">
                    {b.province === "Western Cape" ? "WC" : b.province === "Gauteng" ? "GP" : "KZN"}
                  </span>
                </div>

                {/* Sample count */}
                <div className="hidden md:flex justify-center items-center gap-1">
                  {sampleCount > 0 ? (
                    <span className="text-xs font-mono text-blue-400 font-medium">{sampleCount}</span>
                  ) : (
                    <span className="text-xs text-[var(--color-text-dim)]/40">—</span>
                  )}
                  <span className="text-[var(--color-text-dim)] text-xs group-hover:text-[var(--color-text)] transition-colors">›</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Response rate callout */}
        <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20">
          <p className="text-red-400 text-sm font-semibold">⚠️ 0% Owner Response Rate</p>
          <p className="text-[var(--color-text-dim)] text-xs mt-1">
            Across all 500 tracked reviews, zero have received an owner response. Google rewards responsive businesses with higher visibility. Start with critical branches.
          </p>
        </div>
      </div>
    </div>
  );
}
