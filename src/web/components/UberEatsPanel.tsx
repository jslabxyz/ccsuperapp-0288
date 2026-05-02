import { useState, useEffect } from "react";
import { uberEatsStores } from "../data/brandData";

interface Promo {
  name: string;
  price: string | null;
  ratingPct: number | null;
  ratingCount: number | null;
  description: string | null;
}

interface StorePromos {
  name: string;
  url: string;
  province: string;
  promos: Promo[];
  noPromos: boolean;
  error: boolean;
}

const PROVINCE_COLORS: Record<string, { text: string; bg: string; border: string }> = {
  "Western Cape": { text: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   },
  "Gauteng":      { text: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20" },
  "KwaZulu-Natal":{ text: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" },
};

const PROMO_COLORS = [
  "border-yellow-500/30 bg-yellow-500/5",
  "border-orange-500/30 bg-orange-500/5",
  "border-red-500/30 bg-red-500/5",
  "border-pink-500/30 bg-pink-500/5",
];

type ViewMode = "sheet" | "stores";
type SortMode = "province" | "promo-count" | "alpha";

export function UberEatsPanel() {
  const [promoData, setPromoData] = useState<StorePromos[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>("sheet");
  const [sort, setSort] = useState<SortMode>("province");
  const [filterProvince, setFilterProvince] = useState("All");
  const [filterPromo, setFilterPromo] = useState("All");
  const [search, setSearch] = useState("");
  const [scraping, setScraping] = useState(false);
  const [lastScraped, setLastScraped] = useState<string | null>(null);
  const [scrapeMsg, setScrapeMsg] = useState<string | null>(null);
  const scrapeBase = typeof window !== "undefined"
    ? `${window.location.protocol}//${window.location.hostname}:3005`
    : "http://localhost:3005";

  function loadData() {
    fetch("/uber-promos.json?t=" + Date.now())
      .then(r => r.json())
      .then(d => { setPromoData(d); setLoading(false); if (d[0]?.scrapedAt) setLastScraped(d[0].scrapedAt); })
      .catch(() => setLoading(false));
  }

  useEffect(() => { loadData(); }, []);

  function handleRefresh() {
    setScraping(true);
    setScrapeMsg("Scraping all 26 stores — this takes ~2 minutes...");
    fetch(`${scrapeBase}/refresh-promos/status`).then(r => r.json()).then(s => {
      if (s.scraping) { setScrapeMsg("Already scraping, check back shortly..."); setScraping(false); return; }
    }).catch(() => {});

    fetch(`${scrapeBase}/refresh-promos`, { method: "POST" })
      .then(r => r.json())
      .then(d => {
        if (d.status === "busy") { setScrapeMsg("Already scraping..."); setScraping(false); return; }
        setScrapeMsg("Scraping in progress (~2 min)...");
        // Poll status every 8s until done
        const interval = setInterval(() => {
          fetch(`${scrapeBase}/refresh-promos/status`)
            .then(r => r.json())
            .then(s => {
              if (!s.scraping) {
                clearInterval(interval);
                setScraping(false);
                setScrapeMsg("Done! Reloading data...");
                setTimeout(() => { loadData(); setScrapeMsg(null); }, 800);
              }
            })
            .catch(() => { clearInterval(interval); setScraping(false); });
        }, 8000);
      })
      .catch(() => { setScraping(false); setScrapeMsg("Scrape server offline (port 3005). Restart the sandbox."); });
  }

  const avgRating = (uberEatsStores.reduce((s, b) => s + b.rating, 0) / uberEatsStores.length).toFixed(1);
  const storesWithPromos = promoData.filter(s => s.promos.length > 0);
  const storesNoPromos = promoData.filter(s => s.promos.length === 0);

  // All unique promo names
  const allPromoNames = Array.from(new Set(promoData.flatMap(s => s.promos.map(p => p.name)))).sort();

  // Filtered + sorted stores
  const filtered = promoData
    .filter(s => filterProvince === "All" || s.province === filterProvince)
    .filter(s => filterPromo === "All" || s.promos.some(p => p.name === filterPromo))
    .filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === "promo-count") return b.promos.length - a.promos.length;
      if (sort === "alpha") return a.name.localeCompare(b.name);
      // province order
      const order = ["Western Cape", "Gauteng", "KwaZulu-Natal"];
      return order.indexOf(a.province) - order.indexOf(b.province);
    });

  // Promo-centric view: group by promo name
  const promosByName: Record<string, { stores: string[]; price: string | null; description: string | null }> = {};
  for (const s of filtered) {
    for (const p of s.promos) {
      if (!promosByName[p.name]) promosByName[p.name] = { stores: [], price: p.price, description: p.description };
      promosByName[p.name].stores.push(s.name);
    }
  }

  return (
    <div className="flex flex-col gap-6">

      {/* KPI row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: "Active HOT THIS WEEK Promos", value: String(allPromoNames.length), sub: "live on Uber Eats now", color: "text-yellow-400" },
          { label: "Stores Running Promos", value: `${storesWithPromos.length}/26`, sub: "3 stores have no active promo", color: "text-green-400" },
          { label: "Lowest Promo Price", value: "R 314", sub: "Cheezy Margherita & Ruspante", color: "text-blue-400" },
          { label: "Highest Promo Price", value: "R 404", sub: "Norm's Pralina & Ragazzo", color: "text-orange-400" },
        ].map((c, i) => (
          <div key={i} className="glass-card p-4">
            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-widest mb-1">{c.label}</p>
            <p className={`font-mono text-2xl font-bold ${c.color}`}>{c.value}</p>
            <p className="text-[var(--color-text-dim)] text-xs mt-1">{c.sub}</p>
          </div>
        ))}
      </div>

      {/* Scrape status */}
      {scrapeMsg && (
        <div className={`glass-card p-3 flex items-center gap-3 border ${scraping ? "border-yellow-500/30 bg-yellow-500/5" : "border-green-500/30 bg-green-500/5"}`}>
          {scraping && <span className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse flex-shrink-0" />}
          <p className={`text-xs font-medium ${scraping ? "text-yellow-400" : "text-green-400"}`}>{scrapeMsg}</p>
        </div>
      )}

      {/* Controls */}
      <div className="glass-card p-4 flex flex-wrap gap-3 items-center justify-between">
        {/* View toggle */}
        <div className="flex gap-1 p-1 rounded-lg bg-black/30 border border-[var(--color-border)]">
          {([["sheet", "📋 By Store"], ["stores", "🏷️ By Promo"]] as [ViewMode, string][]).map(([v, label]) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                view === v ? "bg-[var(--color-brand-red)] text-white" : "text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-2 flex-wrap items-center">
          {/* Search */}
          <input
            type="text"
            placeholder="Search store..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-text)] placeholder-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-brand-red)] w-36"
          />

          {/* Province filter */}
          <select
            value={filterProvince}
            onChange={e => setFilterProvince(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-brand-red)]"
          >
            <option value="All">All Provinces</option>
            <option value="Western Cape">Western Cape</option>
            <option value="Gauteng">Gauteng</option>
            <option value="KwaZulu-Natal">KwaZulu-Natal</option>
          </select>

          {/* Promo filter */}
          <select
            value={filterPromo}
            onChange={e => setFilterPromo(e.target.value)}
            className="px-3 py-1.5 rounded-lg text-xs bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-brand-red)] max-w-[200px]"
          >
            <option value="All">All Promos</option>
            {allPromoNames.map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>

          {/* Sort */}
          <select
            value={sort}
            onChange={e => setSort(e.target.value as SortMode)}
            className="px-3 py-1.5 rounded-lg text-xs bg-[var(--color-card)] border border-[var(--color-border)] text-[var(--color-text)] focus:outline-none focus:border-[var(--color-brand-red)]"
          >
            <option value="province">Sort: Province</option>
            <option value="promo-count">Sort: Promo Count</option>
            <option value="alpha">Sort: A–Z</option>
          </select>

          {/* Refresh button */}
          <button
            onClick={handleRefresh}
            disabled={scraping}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 ${
              scraping
                ? "border-yellow-500/30 text-yellow-400 bg-yellow-500/10 cursor-not-allowed"
                : "border-[#06B025]/40 text-[#06B025] bg-[#06B025]/10 hover:bg-[#06B025]/20"
            }`}
          >
            <span className={scraping ? "animate-spin" : ""}>↻</span>
            {scraping ? "Scraping..." : "Refresh Promos"}
          </button>
        </div>

        {lastScraped && (
          <p className="text-[10px] text-[var(--color-text-dim)] w-full mt-1">
            Last scraped: {new Date(lastScraped).toLocaleString("en-ZA")}
          </p>
        )}
      </div>

      {loading ? (
        <div className="glass-card p-12 text-center text-[var(--color-text-dim)]">Loading live promo data...</div>
      ) : view === "sheet" ? (
        /* ── BY STORE view ── */
        <div className="glass-card overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1.8fr_1fr_2fr_2fr_2fr_2fr] gap-0 px-4 py-3 text-xs uppercase tracking-widest text-[var(--color-text-dim)] border-b border-[var(--color-border)] bg-black/20">
            <span>Store</span>
            <span>Province</span>
            <span className="text-yellow-400/70">🌟 Promo 1</span>
            <span className="text-yellow-400/70">🌟 Promo 2</span>
            <span className="text-yellow-400/70">🌟 Promo 3</span>
            <span className="text-yellow-400/70">🌟 Promo 4</span>
          </div>

          <div className="divide-y divide-[var(--color-border)]">
            {filtered.map((s, i) => {
              const pc = PROVINCE_COLORS[s.province] || PROVINCE_COLORS["Western Cape"];
              const ue = uberEatsStores.find(u => u.name.toLowerCase().includes(s.name.toLowerCase().split(' ')[0]));
              return (
                <div
                  key={i}
                  className="grid grid-cols-[1.8fr_1fr_2fr_2fr_2fr_2fr] gap-0 px-4 py-3 hover:bg-white/2 transition-all items-center group"
                >
                  {/* Store name */}
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-[#06B025]/10 border border-[#06B025]/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-[8px] font-bold text-[#06B025]">UE</span>
                    </div>
                    <div>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-white font-medium hover:text-[var(--color-brand-red)] transition-colors"
                      >
                        {s.name} ↗
                      </a>
                      {ue && (
                        <p className="text-[10px] text-[var(--color-text-dim)]">{ue.rating}★ · {ue.reviews.toLocaleString()} ratings</p>
                      )}
                    </div>
                  </div>

                  {/* Province badge */}
                  <div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${pc.bg} ${pc.border} border ${pc.text} font-medium`}>
                      {s.province === "Western Cape" ? "WC" : s.province === "Gauteng" ? "GP" : "KZN"}
                    </span>
                  </div>

                  {/* Promo slots 1–4 */}
                  {[0, 1, 2, 3].map(pi => {
                    const promo = s.promos[pi];
                    if (!promo) {
                      return (
                        <div key={pi} className="px-2">
                          <span className="text-[10px] text-[var(--color-text-dim)]/40 italic">—</span>
                        </div>
                      );
                    }
                    return (
                      <div key={pi} className={`mx-1 px-2 py-1.5 rounded-lg border ${PROMO_COLORS[pi]} transition-all`}>
                        <p className="text-[10px] text-white font-medium leading-tight">{promo.name}</p>
                        <p className="text-[11px] font-mono font-bold text-yellow-400 mt-0.5">{promo.price}</p>
                        {promo.ratingPct != null && (
                          <p className="text-[9px] text-[var(--color-text-dim)] mt-0.5">
                            👍 {promo.ratingPct}% ({promo.ratingCount})
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Stores with no promos */}
          {storesNoPromos.length > 0 && filterProvince === "All" && filterPromo === "All" && !search && (
            <div className="px-4 py-3 border-t border-[var(--color-border)] bg-black/10">
              <p className="text-xs text-[var(--color-text-dim)]">
                <span className="text-yellow-400 font-medium">⚠ No active promos:</span>{" "}
                {storesNoPromos.map(s => s.name).join(" · ")}
              </p>
            </div>
          )}

          <div className="px-4 py-2 border-t border-[var(--color-border)] bg-black/10 flex items-center justify-between">
            <p className="text-[10px] text-[var(--color-text-dim)]">
              Showing {filtered.length} stores · Scraped live from Uber Eats
            </p>
            <p className="text-[10px] text-[var(--color-text-dim)]">
              Scraped {new Date().toLocaleDateString("en-ZA")}
            </p>
          </div>
        </div>
      ) : (
        /* ── BY PROMO view ── */
        <div className="flex flex-col gap-4">
          {Object.entries(promosByName).map(([promoName, data], i) => (
            <div key={promoName} className={`glass-card p-5 border-l-4 ${
              i === 0 ? "border-l-yellow-500" : i === 1 ? "border-l-orange-500" : i === 2 ? "border-l-red-500" : "border-l-pink-500"
            }`}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display text-base font-bold text-white">🌟 {promoName}</h3>
                  {data.description && (
                    <p className="text-xs text-[var(--color-text-dim)] mt-0.5">{data.description}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <p className="font-mono text-xl font-bold text-yellow-400">{data.price}</p>
                  <p className="text-xs text-[var(--color-text-dim)]">at {data.stores.length} stores</p>
                </div>
              </div>

              {/* Store grid */}
              <div className="flex flex-wrap gap-1.5">
                {data.stores.map(storeName => {
                  const sd = promoData.find(s => s.name === storeName);
                  const pc = PROVINCE_COLORS[sd?.province || "Western Cape"];
                  return (
                    <span
                      key={storeName}
                      className={`text-[10px] px-2 py-1 rounded-md border ${pc.bg} ${pc.border} ${pc.text} font-medium`}
                    >
                      {storeName}
                    </span>
                  );
                })}
              </div>

              {/* Stores NOT running this promo */}
              {(() => {
                const missing = promoData
                  .filter(s => s.promos.length > 0)
                  .filter(s => !s.promos.some(p => p.name === promoName))
                  .map(s => s.name);
                return missing.length > 0 ? (
                  <div className="mt-3 pt-3 border-t border-[var(--color-border)]">
                    <p className="text-[10px] text-[var(--color-text-dim)]">
                      <span className="text-red-400 font-medium">Not running:</span>{" "}
                      {missing.join(" · ")}
                    </p>
                  </div>
                ) : null;
              })()}
            </div>
          ))}
        </div>
      )}

      {/* Stores with no promos callout */}
      {storesNoPromos.length > 0 && (
        <div className="glass-card p-4 border border-yellow-500/20 bg-yellow-500/5">
          <p className="text-yellow-400 text-sm font-semibold mb-1">⚠ {storesNoPromos.length} stores have no active HOT THIS WEEK promotion</p>
          <p className="text-[var(--color-text-dim)] text-xs">
            {storesNoPromos.map(s => s.name).join(", ")} — these stores are missing the promotional section entirely on Uber Eats.
            Consider pushing a national promo campaign to ensure consistent coverage.
          </p>
        </div>
      )}
    </div>
  );
}
