import { useEffect, useState, useMemo } from "react";
import { AppHeader } from "../components/AppHeader";
import { supabase, ensureAuth, GoogleReview } from "../lib/supabase";

const PAGE_SIZE = 50;

function StarBadge({ stars }: { stars: number }) {
  const color =
    stars >= 4 ? "text-green-400" : stars === 3 ? "text-yellow-400" : "text-red-400";
  return (
    <span className={`text-xs font-bold ${color}`}>
      {"★".repeat(stars)}{"☆".repeat(5 - stars)}
    </span>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-4">
      <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider mb-1">{label}</p>
      <p className="text-[var(--color-text)] text-2xl font-display font-bold">{value}</p>
      {sub && <p className="text-[var(--color-text-dim)] text-xs mt-0.5">{sub}</p>}
    </div>
  );
}

export function ReviewsModule() {
  const [reviews, setReviews] = useState<GoogleReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [starFilter, setStarFilter] = useState<number | "All">("All");
  const [responseFilter, setResponseFilter] = useState<"All" | "Replied" | "Unreplied">("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await ensureAuth();
        // Fetch in batches of 1000 (Supabase default limit)
        let all: GoogleReview[] = [];
        let from = 0;
        const BATCH = 1000;
        while (true) {
          const { data, error } = await supabase
            .from("google_reviews")
            .select("id,review_id,place_id,reviewer_name,stars,text,published_at,response_text,response_at,detailed_food,detailed_service,detailed_atmosphere,likes_count,is_local_guide,reviewer_review_count")
            .order("published_at", { ascending: false })
            .range(from, from + BATCH - 1);
          if (cancelled) return;
          if (error) throw error;
          if (!data || data.length === 0) break;
          all = all.concat(data);
          if (data.length < BATCH) break;
          from += BATCH;
        }
        if (!cancelled) setReviews(all);
      } catch (e: any) {
        if (!cancelled) setError(e.message ?? "Failed to load reviews");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // Stats
  const stats = useMemo(() => {
    if (!reviews.length) return null;
    const total = reviews.length;
    const avgRating = reviews.reduce((a, r) => a + r.stars, 0) / total;
    const replied = reviews.filter((r) => r.response_text).length;
    const replyRate = (replied / total) * 100;
    const dist = [5, 4, 3, 2, 1].map((s) => ({
      stars: s,
      count: reviews.filter((r) => r.stars === s).length,
    }));
    const avgFood = reviews.filter((r) => r.detailed_food).reduce((a, r) => a + (r.detailed_food ?? 0), 0)
      / (reviews.filter((r) => r.detailed_food).length || 1);
    const avgService = reviews.filter((r) => r.detailed_service).reduce((a, r) => a + (r.detailed_service ?? 0), 0)
      / (reviews.filter((r) => r.detailed_service).length || 1);
    const avgAtmos = reviews.filter((r) => r.detailed_atmosphere).reduce((a, r) => a + (r.detailed_atmosphere ?? 0), 0)
      / (reviews.filter((r) => r.detailed_atmosphere).length || 1);
    return { total, avgRating, replied, replyRate, dist, avgFood, avgService, avgAtmos };
  }, [reviews]);

  // Filtered reviews
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return reviews.filter((r) => {
      const matchStar = starFilter === "All" || r.stars === starFilter;
      const matchResp =
        responseFilter === "All" ||
        (responseFilter === "Replied" ? !!r.response_text : !r.response_text);
      const matchQ = !q || (r.text ?? "").toLowerCase().includes(q) || r.reviewer_name.toLowerCase().includes(q);
      return matchStar && matchResp && matchQ;
    });
  }, [reviews, starFilter, responseFilter, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  useEffect(() => { setPage(0); }, [starFilter, responseFilter, search]);

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader module="reviews" lastUpdated="2 May 2026" />
      <main className="flex-1 px-6 py-6 animate-fade-up space-y-6">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-[var(--color-brand-red)] border-t-transparent rounded-full animate-spin" />
              <p className="text-[var(--color-text-dim)] text-sm">Loading {reviews.length.toLocaleString()} reviews…</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-red-400 text-sm">{error}</div>
        ) : (
          <>
            {/* Stats */}
            {stats && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <StatCard label="Total Reviews" value={stats.total.toLocaleString()} sub="All time" />
                  <StatCard label="Avg Rating" value={stats.avgRating.toFixed(2)} sub="Stars" />
                  <StatCard label="Replied" value={stats.replied.toLocaleString()} sub={`${stats.replyRate.toFixed(1)}% reply rate`} />
                  <StatCard label="Unreplied" value={(stats.total - stats.replied).toLocaleString()} sub="Need response" />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* Rating distribution */}
                  <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-5">
                    <h3 className="text-[var(--color-text)] font-semibold text-sm mb-4">Rating Distribution</h3>
                    <div className="space-y-2">
                      {stats.dist.map(({ stars, count }) => (
                        <div key={stars} className="flex items-center gap-2">
                          <span className="text-xs text-yellow-400 w-6 text-right font-bold">{stars}★</span>
                          <div className="flex-1 bg-[var(--color-card-hover)] rounded-full h-2 overflow-hidden">
                            <div
                              className="h-2 rounded-full transition-all"
                              style={{
                                width: `${(count / stats.total) * 100}%`,
                                background: stars >= 4 ? "#22c55e" : stars === 3 ? "#eab308" : "#ef4444",
                              }}
                            />
                          </div>
                          <span className="text-[var(--color-text-dim)] text-xs w-14 text-right font-mono">{count.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Detailed scores */}
                  <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-5">
                    <h3 className="text-[var(--color-text)] font-semibold text-sm mb-4">Avg Detailed Scores</h3>
                    <div className="space-y-4">
                      {[
                        { label: "Food", value: stats.avgFood, icon: "🍕" },
                        { label: "Service", value: stats.avgService, icon: "🤝" },
                        { label: "Atmosphere", value: stats.avgAtmos, icon: "✨" },
                      ].map(({ label, value, icon }) => (
                        <div key={label} className="flex items-center gap-3">
                          <span>{icon}</span>
                          <span className="text-[var(--color-text-dim)] text-sm w-20">{label}</span>
                          <div className="flex-1 bg-[var(--color-card-hover)] rounded-full h-2 overflow-hidden">
                            <div
                              className="h-2 rounded-full bg-[var(--color-brand-red)] transition-all"
                              style={{ width: `${(value / 5) * 100}%` }}
                            />
                          </div>
                          <span className="text-[var(--color-text)] text-sm font-mono w-8 text-right">
                            {value > 0 ? value.toFixed(1) : "—"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search reviews..."
                className="flex-1 min-w-[200px] bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] placeholder-[var(--color-text-dim)] outline-none focus:border-[var(--color-brand-red)]"
              />
              <select
                value={String(starFilter)}
                onChange={(e) => setStarFilter(e.target.value === "All" ? "All" : parseInt(e.target.value) as 1|2|3|4|5)}
                className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] outline-none"
              >
                {["All", "5", "4", "3", "2", "1"].map((v) => (
                  <option key={v} value={v}>{v === "All" ? "All Stars" : `${v} ★`}</option>
                ))}
              </select>
              <select
                value={responseFilter}
                onChange={(e) => setResponseFilter(e.target.value as any)}
                className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] outline-none"
              >
                <option>All</option>
                <option>Replied</option>
                <option>Unreplied</option>
              </select>
            </div>

            <div className="text-[var(--color-text-dim)] text-xs">
              {filtered.length.toLocaleString()} reviews · page {page + 1}/{totalPages || 1}
            </div>

            {/* Reviews list */}
            <div className="space-y-3">
              {paged.map((r) => (
                <div key={r.id} className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-4 space-y-2 hover:border-[var(--color-brand-red)]/30 transition-colors">
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[var(--color-text)] text-sm font-medium">{r.reviewer_name}</span>
                      {r.is_local_guide && (
                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400">Local Guide</span>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <StarBadge stars={r.stars} />
                      <span className="text-[var(--color-text-dim)] text-xs">
                        {r.published_at
                          ? new Date(r.published_at).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" })
                          : "—"}
                      </span>
                    </div>
                  </div>
                  {r.text && (
                    <p className="text-[var(--color-text-dim)] text-sm leading-relaxed line-clamp-4">{r.text}</p>
                  )}
                  {(r.detailed_food || r.detailed_service || r.detailed_atmosphere) && (
                    <div className="flex gap-3 text-xs text-[var(--color-text-dim)]">
                      {r.detailed_food && <span>🍕 Food: {r.detailed_food}/5</span>}
                      {r.detailed_service && <span>🤝 Service: {r.detailed_service}/5</span>}
                      {r.detailed_atmosphere && <span>✨ Atmosphere: {r.detailed_atmosphere}/5</span>}
                    </div>
                  )}
                  {r.response_text && (
                    <div className="mt-2 pl-3 border-l-2 border-[var(--color-brand-red)]/40">
                      <p className="text-xs text-[var(--color-brand-red)] font-medium mb-1">Col'Cacchio Response</p>
                      <p className="text-[var(--color-text-dim)] text-xs leading-relaxed line-clamp-3">{r.response_text}</p>
                    </div>
                  )}
                </div>
              ))}
              {paged.length === 0 && (
                <div className="text-center text-[var(--color-text-dim)] py-16 text-sm">No reviews match your filters</div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex gap-2 justify-center pb-8">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text-dim)] hover:text-[var(--color-text)] hover:bg-[var(--color-card-hover)] disabled:opacity-30 cursor-pointer"
                >← Prev</button>
                <span className="px-3 py-1.5 text-sm text-[var(--color-text-dim)]">
                  {page + 1} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                  disabled={page >= totalPages - 1}
                  className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text-dim)] hover:text-[var(--color-text)] hover:bg-[var(--color-card-hover)] disabled:opacity-30 cursor-pointer"
                >Next →</button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
