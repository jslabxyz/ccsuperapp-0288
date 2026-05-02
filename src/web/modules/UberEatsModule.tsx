import { useEffect, useState, useMemo } from "react";
import { AppHeader } from "../components/AppHeader";
import { supabase, ensureAuth, Store, MenuItem, Promotion } from "../lib/supabase";

type Tab = "stores" | "menu" | "analytics" | "specials";

// ── KPI Card ──────────────────────────────────────────────────────────────────
function KPICard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-4">
      <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider mb-1">{label}</p>
      <p className="text-[var(--color-text)] text-2xl font-display font-bold">{value}</p>
      {sub && <p className="text-[var(--color-text-dim)] text-xs mt-0.5">{sub}</p>}
    </div>
  );
}

// ── Stores Tab ────────────────────────────────────────────────────────────────
function StoresTab({ stores }: { stores: Store[] }) {
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("All");

  const groups = useMemo(() => {
    const s = new Set(stores.map((s) => s.store_group).filter(Boolean));
    return ["All", ...Array.from(s).sort()];
  }, [stores]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return stores.filter((s) => {
      const matchGroup = groupFilter === "All" || s.store_group === groupFilter;
      const matchSearch = !q || s.name.toLowerCase().includes(q) || (s.address ?? "").toLowerCase().includes(q);
      return matchGroup && matchSearch;
    });
  }, [stores, search, groupFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search stores..."
          className="flex-1 min-w-[200px] bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] placeholder-[var(--color-text-dim)] outline-none focus:border-[var(--color-brand-red)]"
        />
        <select
          value={groupFilter}
          onChange={(e) => setGroupFilter(e.target.value)}
          className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] outline-none"
        >
          {groups.map((g) => <option key={g}>{g}</option>)}
        </select>
      </div>
      <div className="text-[var(--color-text-dim)] text-xs">{filtered.length} stores</div>
      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-card-hover)]">
              {["Store", "Group", "Rating", "Items", "Price", "UE Link"].map((h) => (
                <th key={h} className="text-left text-[var(--color-text-dim)] text-xs font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-card-hover)] transition-colors">
                <td className="px-4 py-3">
                  <p className="text-[var(--color-text)] font-medium">{s.name}</p>
                  {s.address && <p className="text-[var(--color-text-dim)] text-xs truncate max-w-[220px]">{s.address}</p>}
                </td>
                <td className="px-4 py-3 text-[var(--color-text-dim)] text-xs">{s.store_group || "—"}</td>
                <td className="px-4 py-3">
                  {s.rating ? (
                    <span className="flex items-center gap-1 text-yellow-400 text-xs font-medium">
                      ★ {s.rating.toFixed(1)}
                      <span className="text-[var(--color-text-dim)]">({s.rating_count?.toLocaleString() ?? 0})</span>
                    </span>
                  ) : "—"}
                </td>
                <td className="px-4 py-3 text-[var(--color-text)] text-xs">{s.item_count ?? "—"}</td>
                <td className="px-4 py-3 text-[var(--color-text-dim)] text-xs">{s.price_range || "—"}</td>
                <td className="px-4 py-3">
                  {s.uber_eats_url ? (
                    <a href={s.uber_eats_url} target="_blank" rel="noreferrer"
                      className="text-[var(--color-brand-red)] text-xs hover:underline">Open ↗</a>
                  ) : <span className="text-[var(--color-text-dim)] text-xs">N/A</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center text-[var(--color-text-dim)] py-12 text-sm">No stores match</div>
        )}
      </div>
    </div>
  );
}

// ── Menu Tab ──────────────────────────────────────────────────────────────────
function MenuTab({ stores, items }: { stores: Store[]; items: MenuItem[] }) {
  const [search, setSearch] = useState("");
  const [storeFilter, setStoreFilter] = useState("All");
  const [catFilter, setCatFilter] = useState("All");
  const [page, setPage] = useState(0);
  const PAGE_SIZE = 50;

  const storeMap = useMemo(() => Object.fromEntries(stores.map((s) => [s.id, s.name])), [stores]);

  const categories = useMemo(() => {
    const s = new Set(items.map((i) => i.category).filter(Boolean));
    return ["All", ...Array.from(s).sort()];
  }, [items]);

  const storeNames = useMemo(() => {
    return ["All", ...stores.map((s) => s.name).sort()];
  }, [stores]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    const storeId = storeFilter === "All" ? null : stores.find((s) => s.name === storeFilter)?.id ?? null;
    return items.filter((i) => {
      const matchStore = !storeId || i.store_id === storeId;
      const matchCat = catFilter === "All" || i.category === catFilter;
      const matchQ = !q || i.name.toLowerCase().includes(q) || (i.description ?? "").toLowerCase().includes(q);
      return matchStore && matchCat && matchQ;
    });
  }, [items, search, storeFilter, catFilter, stores]);

  const paged = filtered.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);

  // Reset page on filter change
  useEffect(() => { setPage(0); }, [search, storeFilter, catFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search menu items..."
          className="flex-1 min-w-[200px] bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] placeholder-[var(--color-text-dim)] outline-none focus:border-[var(--color-brand-red)]"
        />
        <select
          value={storeFilter}
          onChange={(e) => setStoreFilter(e.target.value)}
          className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] outline-none"
        >
          {storeNames.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] outline-none"
        >
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      <div className="text-[var(--color-text-dim)] text-xs">
        {filtered.length.toLocaleString()} items · page {page + 1}/{totalPages || 1}
      </div>
      <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-card-hover)]">
              {["Item", "Category", "Store", "Price", "Link"].map((h) => (
                <th key={h} className="text-left text-[var(--color-text-dim)] text-xs font-medium px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paged.map((item) => (
              <tr key={item.id} className="border-b border-[var(--color-border)] hover:bg-[var(--color-card-hover)] transition-colors">
                <td className="px-4 py-3">
                  <p className="text-[var(--color-text)] font-medium">{item.name}</p>
                  {item.description && (
                    <p className="text-[var(--color-text-dim)] text-xs truncate max-w-[260px]">{item.description}</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-brand-red)]/10 text-[var(--color-brand-red)]">
                    {item.category || "—"}
                  </span>
                </td>
                <td className="px-4 py-3 text-[var(--color-text-dim)] text-xs">{storeMap[item.store_id] ?? "—"}</td>
                <td className="px-4 py-3 text-[var(--color-text)] text-xs font-mono">
                  {item.price ? `R${item.price.toFixed(2)}` : "—"}
                </td>
                <td className="px-4 py-3">
                  {item.deep_link ? (
                    <a href={item.deep_link} target="_blank" rel="noreferrer"
                      className="text-[var(--color-brand-red)] text-xs hover:underline">View ↗</a>
                  ) : <span className="text-[var(--color-text-dim)] text-xs">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {paged.length === 0 && (
          <div className="text-center text-[var(--color-text-dim)] py-12 text-sm">No items match</div>
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text-dim)] hover:text-[var(--color-text)] hover:bg-[var(--color-card-hover)] disabled:opacity-30 cursor-pointer"
          >← Prev</button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-sm text-[var(--color-text-dim)] hover:text-[var(--color-text)] hover:bg-[var(--color-card-hover)] disabled:opacity-30 cursor-pointer"
          >Next →</button>
        </div>
      )}
    </div>
  );
}

// ── Analytics Tab ─────────────────────────────────────────────────────────────
function AnalyticsTab({ stores, items }: { stores: Store[]; items: MenuItem[] }) {
  const avgRating = useMemo(() => {
    const rated = stores.filter((s) => s.rating > 0);
    if (!rated.length) return 0;
    return rated.reduce((a, s) => a + s.rating, 0) / rated.length;
  }, [stores]);

  const avgPrice = useMemo(() => {
    const priced = items.filter((i) => i.price > 0);
    if (!priced.length) return 0;
    return priced.reduce((a, i) => a + i.price, 0) / priced.length;
  }, [items]);

  const categories = useMemo(() => {
    const m = new Map<string, number>();
    items.forEach((i) => {
      if (i.category) m.set(i.category, (m.get(i.category) ?? 0) + 1);
    });
    return Array.from(m.entries()).sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [items]);

  const itemsPerStore = useMemo(() => {
    const m = new Map<string, number>();
    items.forEach((i) => { m.set(i.store_id, (m.get(i.store_id) ?? 0) + 1); });
    return stores
      .map((s) => ({ name: s.name.replace("Col'Cacchio ", "").replace("Col Cacchio ", ""), count: m.get(s.id) ?? 0 }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
  }, [stores, items]);

  const maxItems = Math.max(...itemsPerStore.map((s) => s.count), 1);

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KPICard label="Total Stores" value={stores.length} sub="On Uber Eats" />
        <KPICard label="Menu Items" value={items.length.toLocaleString()} sub="Across all stores" />
        <KPICard label="Avg Rating" value={avgRating.toFixed(2)} sub="Stars (Uber Eats)" />
        <KPICard label="Avg Item Price" value={`R${avgPrice.toFixed(2)}`} sub="All menu items" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Items per store */}
        <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-5">
          <h3 className="text-[var(--color-text)] font-semibold text-sm mb-4">Items per Store (Top 15)</h3>
          <div className="space-y-2">
            {itemsPerStore.map((s) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="text-[var(--color-text-dim)] text-xs w-32 truncate shrink-0">{s.name}</span>
                <div className="flex-1 bg-[var(--color-card-hover)] rounded-full h-2 overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-[var(--color-brand-red)] transition-all"
                    style={{ width: `${(s.count / maxItems) * 100}%` }}
                  />
                </div>
                <span className="text-[var(--color-text)] text-xs font-mono w-10 text-right">{s.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Top categories */}
        <div className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-5">
          <h3 className="text-[var(--color-text)] font-semibold text-sm mb-4">Top Menu Categories</h3>
          <div className="space-y-2">
            {categories.map(([cat, count]) => (
              <div key={cat} className="flex items-center gap-2">
                <span className="text-[var(--color-text-dim)] text-xs w-32 truncate shrink-0">{cat}</span>
                <div className="flex-1 bg-[var(--color-card-hover)] rounded-full h-2 overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-blue-500 transition-all"
                    style={{ width: `${(count / (categories[0]?.[1] ?? 1)) * 100}%` }}
                  />
                </div>
                <span className="text-[var(--color-text)] text-xs font-mono w-10 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Specials Tab ──────────────────────────────────────────────────────────────
function SpecialsTab({ promos }: { promos: Promotion[] }) {
  const [groupFilter, setGroupFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [search, setSearch] = useState("");

  const groups = useMemo(() => {
    const s = new Set(promos.map((p) => p.store_group).filter(Boolean));
    return ["All", ...Array.from(s).sort()];
  }, [promos]);

  const statuses = useMemo(() => {
    const s = new Set(promos.map((p) => p.status ?? "unknown").filter(Boolean));
    return ["All", ...Array.from(s).sort()];
  }, [promos]);

  const now = new Date();
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return promos.filter((p) => {
      const matchGroup = groupFilter === "All" || p.store_group === groupFilter;
      const matchStatus = statusFilter === "All" || (p.status ?? "unknown") === statusFilter;
      const matchQ = !q || p.messaging.toLowerCase().includes(q) || p.theme.join(" ").toLowerCase().includes(q);
      return matchGroup && matchStatus && matchQ;
    });
  }, [promos, groupFilter, statusFilter, search]);

  const isActive = (p: Promotion) => {
    try {
      return new Date(p.start_date) <= now && new Date(p.end_date) >= now;
    } catch { return false; }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search specials..."
          className="flex-1 min-w-[180px] bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] placeholder-[var(--color-text-dim)] outline-none focus:border-[var(--color-brand-red)]"
        />
        <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}
          className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] outline-none">
          {groups.map((g) => <option key={g}>{g}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text)] outline-none">
          {statuses.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="text-[var(--color-text-dim)] text-xs">{filtered.length} promotions</div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p) => {
          const active = isActive(p);
          return (
            <div key={p.id} className="bg-[var(--color-card)] border border-[var(--color-border)] rounded-xl p-4 space-y-3 hover:border-[var(--color-brand-red)]/40 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {p.theme.map((t) => (
                    <span key={t} className="text-xs px-2 py-0.5 rounded-full bg-[var(--color-brand-red)]/10 text-[var(--color-brand-red)]">{t}</span>
                  ))}
                </div>
                <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-medium ${
                  active ? "bg-green-500/15 text-green-400" : "bg-[var(--color-card-hover)] text-[var(--color-text-dim)]"
                }`}>
                  {active ? "Active" : p.status ?? "Inactive"}
                </span>
              </div>
              <p className="text-[var(--color-text)] text-sm font-medium leading-snug">{p.messaging}</p>
              <div className="space-y-1 text-xs text-[var(--color-text-dim)]">
                <div className="flex gap-4">
                  <span><span className="font-medium">Type:</span> {p.offer_type || "—"}</span>
                  <span><span className="font-medium">Group:</span> {p.store_group || "—"}</span>
                </div>
                <div className="flex gap-4">
                  <span>
                    {p.start_date ? new Date(p.start_date).toLocaleDateString("en-ZA", { day: "numeric", month: "short" }) : "—"}
                    {" – "}
                    {p.end_date ? new Date(p.end_date).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                  </span>
                </div>
                {p.mechanic && <p><span className="font-medium">Mechanic:</span> {p.mechanic}</p>}
                {p.recommended_items?.length > 0 && (
                  <p className="truncate"><span className="font-medium">Items:</span> {p.recommended_items.join(", ")}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {filtered.length === 0 && (
        <div className="text-center text-[var(--color-text-dim)] py-16 text-sm">No specials match</div>
      )}
    </div>
  );
}

// ── Main Module ───────────────────────────────────────────────────────────────
export function UberEatsModule() {
  const [tab, setTab] = useState<Tab>("stores");
  const [stores, setStores] = useState<Store[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await ensureAuth();
        const [storesRes, itemsRes, promosRes] = await Promise.all([
          supabase.from("stores").select("*").order("name"),
          supabase.from("menu_items").select("*").order("name"),
          supabase.from("promotions").select("*").order("start_date", { ascending: false }),
        ]);
        if (cancelled) return;
        if (storesRes.error) throw storesRes.error;
        if (itemsRes.error) throw itemsRes.error;
        if (promosRes.error) throw promosRes.error;
        setStores(storesRes.data ?? []);
        setItems(itemsRes.data ?? []);
        setPromos(promosRes.data ?? []);
      } catch (e: any) {
        if (!cancelled) setError(e.message ?? "Failed to load data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "stores",    label: "Stores",    icon: "🏪" },
    { id: "menu",      label: "Menu",      icon: "🍕" },
    { id: "analytics", label: "Analytics", icon: "📊" },
    { id: "specials",  label: "Specials",  icon: "🏷️" },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader module="uber-eats" lastUpdated="2 May 2026" />
      <main className="flex-1 px-6 py-6 animate-fade-up">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-[var(--color-brand-red)] border-t-transparent rounded-full animate-spin" />
              <p className="text-[var(--color-text-dim)] text-sm">Loading Uber Eats data…</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-6 text-red-400 text-sm">{error}</div>
        ) : (
          <>
            {/* Tab bar */}
            <div className="flex gap-1 mb-6 border-b border-[var(--color-border)]">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px cursor-pointer ${
                    tab === t.id
                      ? "border-[var(--color-brand-red)] text-[var(--color-text)]"
                      : "border-transparent text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
                  }`}
                >
                  <span>{t.icon}</span>
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "stores"    && <StoresTab stores={stores} />}
            {tab === "menu"      && <MenuTab stores={stores} items={items} />}
            {tab === "analytics" && <AnalyticsTab stores={stores} items={items} />}
            {tab === "specials"  && <SpecialsTab promos={promos} />}
          </>
        )}
      </main>
    </div>
  );
}
