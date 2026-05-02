import { useState, useEffect } from "react";
import { supabase, ensureAuth, type Promotion } from "../lib/supabase";
import { AppHeader } from "../components/AppHeader";

const STATUS_CFG: Record<string, { color: string; bg: string }> = {
  approved:   { color: "text-green-400",  bg: "bg-green-500/10 border-green-500/20" },
  pending:    { color: "text-yellow-400", bg: "bg-yellow-500/10 border-yellow-500/20" },
  active:     { color: "text-blue-400",   bg: "bg-blue-500/10 border-blue-500/20" },
  rejected:   { color: "text-red-400",    bg: "bg-red-500/10 border-red-500/20" },
  default:    { color: "text-[var(--color-text-dim)]", bg: "bg-[var(--color-border)]/40 border-[var(--color-border)]" },
};

const GROUP_COLOR: Record<string, string> = {
  "Go":       "text-blue-400 bg-blue-500/10 border-blue-500/20",
  "Go Plus":  "text-purple-400 bg-purple-500/10 border-purple-500/20",
  "Classic":  "text-[var(--color-brand-red)] bg-[var(--color-brand-red)]/10 border-[var(--color-brand-red)]/20",
};

function isActive(p: Promotion) {
  const now = new Date();
  return new Date(p.start_date) <= now && new Date(p.end_date) >= now;
}

function daysUntil(dateStr: string) {
  const diff = new Date(dateStr).getTime() - Date.now();
  const d = Math.ceil(diff / 86400000);
  return d;
}

type ViewTab = "active" | "all" | "coverage";

export function PromosModule() {
  const [promos, setPromos] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewTab>("active");
  const [monthFilter, setMonthFilter] = useState("All");
  const [groupFilter, setGroupFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    ensureAuth().then(async () => {
      const { data } = await supabase
        .from("promotions")
        .select("*")
        .order("start_date", { ascending: false });
      setPromos(data ?? []);
      setLoading(false);
    });
  }, []);

  const months = ["All", ...Array.from(new Set(promos.map(p => p.month))).sort().reverse()];
  const groups = ["All", "Go", "Go Plus", "Classic"];
  const activePromos = promos.filter(isActive);
  const upcoming = promos.filter(p => new Date(p.start_date) > new Date() && daysUntil(p.start_date) <= 14);

  let displayed = promos;
  if (view === "active") displayed = activePromos.length ? activePromos : promos.filter(p => new Date(p.start_date) > new Date());
  if (monthFilter !== "All") displayed = displayed.filter(p => p.month === monthFilter);
  if (groupFilter !== "All") displayed = displayed.filter(p => p.store_group === groupFilter);
  if (search.trim()) {
    const q = search.toLowerCase();
    displayed = displayed.filter(p =>
      p.promo_id.toLowerCase().includes(q) ||
      (p.theme ?? []).join(" ").toLowerCase().includes(q) ||
      p.offer_type.toLowerCase().includes(q) ||
      p.messaging.toLowerCase().includes(q)
    );
  }

  // Coverage view: group by month + week
  const coverageMap = new Map<string, Promotion[]>();
  promos.forEach(p => {
    const key = `${p.month} — ${p.week}`;
    if (!coverageMap.has(key)) coverageMap.set(key, []);
    coverageMap.get(key)!.push(p);
  });

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader module="promos" lastUpdated="Live · Supabase" />
      <main className="flex-1 px-6 py-8">
        {/* Summary cards */}
        {!loading && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Promos", value: promos.length, icon: "🏷️", color: "var(--color-brand-red)" },
              { label: "Active Now",   value: activePromos.length, icon: "🟢", color: "#22C55E" },
              { label: "Upcoming (14d)", value: upcoming.length, icon: "📅", color: "#F59E0B" },
              { label: "Store Groups", value: 3, icon: "🏪", color: "#818CF8" },
            ].map(c => (
              <div key={c.label} className="glass-card p-5" style={{ borderLeft: `3px solid ${c.color}` }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xl">{c.icon}</span>
                </div>
                <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-wider mb-1">{c.label}</p>
                <p className="font-mono text-2xl font-bold text-[var(--color-text)]">{c.value}</p>
              </div>
            ))}
          </div>
        )}

        {/* View tabs */}
        <div className="flex gap-1 border-b border-[var(--color-border)] mb-6">
          {([["active","🟢 Active / Upcoming"], ["all","📋 All Promos"], ["coverage","🗂 Coverage Map"]] as const).map(([id, label]) => (
            <button key={id} onClick={() => setView(id)}
              className={`px-4 py-2.5 text-sm transition-all border-b-2 -mb-px cursor-pointer ${view === id ? "border-[var(--color-brand-red)] text-[var(--color-text)] font-medium" : "border-transparent text-[var(--color-text-dim)] hover:text-[var(--color-text)]"}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Coverage map view */}
        {view === "coverage" && (
          <div className="flex flex-col gap-4">
            {Array.from(coverageMap.entries()).slice(0, 12).map(([key, ps]) => (
              <div key={key} className="glass-card p-5">
                <h3 className="font-display text-base font-semibold text-[var(--color-text)] mb-3">{key}</h3>
                <div className="flex flex-wrap gap-2">
                  {ps.map(p => {
                    const cfg = STATUS_CFG[p.status?.toLowerCase() ?? "default"] ?? STATUS_CFG.default;
                    const gcfg = GROUP_COLOR[p.store_group] ?? GROUP_COLOR.Classic;
                    return (
                      <div key={p.id} className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-2 ${cfg.bg} ${cfg.color}`}>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] border ${gcfg}`}>{p.store_group}</span>
                        <span className="font-mono">{p.promo_id}</span>
                        <span>{p.offer_type}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* List views */}
        {view !== "coverage" && (
          <>
            {/* Filters */}
            <div className="glass-card p-4 flex flex-wrap gap-3 items-center mb-6">
              <input type="text" placeholder="Search promos…" value={search}
                onChange={e => setSearch(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)] text-xs placeholder-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-brand-red)] w-44" />
              <div className="flex gap-1">
                {groups.map(g => (
                  <button key={g} onClick={() => setGroupFilter(g)}
                    className={`text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer ${groupFilter === g ? "bg-[var(--color-brand-red)]/15 text-[var(--color-brand-red)] border border-[var(--color-brand-red)]/30" : "text-[var(--color-text-dim)] border border-transparent hover:text-[var(--color-text)]"}`}>
                    {g}
                  </button>
                ))}
              </div>
              <select value={monthFilter} onChange={e => setMonthFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)] text-xs focus:outline-none focus:border-[var(--color-brand-red)]">
                {months.map(m => <option key={m}>{m}</option>)}
              </select>
              <span className="text-[var(--color-text-dim)] text-xs ml-auto">{displayed.length} promos</span>
            </div>

            {loading && <div className="text-center py-20 text-[var(--color-text-dim)]">Loading promotions…</div>}

            <div className="flex flex-col gap-3">
              {displayed.map(p => {
                const cfg = STATUS_CFG[p.status?.toLowerCase() ?? "default"] ?? STATUS_CFG.default;
                const gcfg = GROUP_COLOR[p.store_group] ?? GROUP_COLOR.Classic;
                const active = isActive(p);
                const daysStart = daysUntil(p.start_date);
                const isExpanded = expanded === p.id;
                return (
                  <div key={p.id} className={`glass-card overflow-hidden transition-all ${active ? "border-green-500/20" : ""}`}>
                    <button onClick={() => setExpanded(isExpanded ? null : p.id)}
                      className="w-full p-5 flex items-start gap-4 text-left cursor-pointer hover:bg-[var(--color-card-hover)] transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1.5">
                          <span className="font-mono text-xs text-[var(--color-text)] font-semibold">{p.promo_id}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full border ${gcfg}`}>{p.store_group}</span>
                          {active && <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400">🟢 Active</span>}
                          {!active && daysStart > 0 && daysStart <= 14 && <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400">📅 {daysStart}d away</span>}
                          {p.status && <span className={`text-xs px-2 py-0.5 rounded-full border ${cfg.bg} ${cfg.color}`}>{p.status}</span>}
                        </div>
                        <p className="text-[var(--color-text)] text-sm font-medium">{p.offer_type} {p.theme?.length ? `— ${p.theme[0]}` : ""}</p>
                        <p className="text-[var(--color-text-dim)] text-xs mt-0.5">
                          {p.start_date} → {p.end_date} · {p.month} {p.week}
                        </p>
                      </div>
                      <span className="text-[var(--color-text-dim)] text-sm mt-0.5 shrink-0">{isExpanded ? "▲" : "▼"}</span>
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-5 border-t border-[var(--color-border)] pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {p.messaging && (
                          <div>
                            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-widest mb-1">Messaging</p>
                            <p className="text-[var(--color-text)] text-sm leading-relaxed">{p.messaging}</p>
                          </div>
                        )}
                        {p.mechanic && (
                          <div>
                            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-widest mb-1">Mechanic</p>
                            <p className="text-[var(--color-text)] text-sm leading-relaxed">{p.mechanic}</p>
                          </div>
                        )}
                        {p.recommended_items?.length > 0 && (
                          <div className="md:col-span-2">
                            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-widest mb-2">Recommended Items</p>
                            <div className="flex flex-wrap gap-1.5">
                              {p.recommended_items.slice(0,12).map((item, i) => (
                                <span key={i} className="text-xs px-2 py-0.5 rounded-lg bg-[var(--color-card-hover)] border border-[var(--color-border)] text-[var(--color-text-dim)]">{item}</span>
                              ))}
                            </div>
                          </div>
                        )}
                        {p.rationale && (
                          <div className="md:col-span-2">
                            <p className="text-[var(--color-text-dim)] text-xs uppercase tracking-widest mb-1">Rationale</p>
                            <p className="text-[var(--color-text-dim)] text-xs leading-relaxed">{p.rationale}</p>
                          </div>
                        )}
                        <div className="md:col-span-2 flex gap-4 flex-wrap text-xs text-[var(--color-text-dim)]">
                          {p.priority && <span>Priority: <strong className="text-[var(--color-text)]">{p.priority}</strong></span>}
                          {p.marketing_approval && <span>Marketing: <strong className="text-[var(--color-text)]">{p.marketing_approval}</strong></span>}
                          {p.operations_approval && <span>Ops: <strong className="text-[var(--color-text)]">{p.operations_approval}</strong></span>}
                          {p.audience && <span>Audience: <strong className="text-[var(--color-text)]">{p.audience}</strong></span>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {!loading && displayed.length === 0 && (
                <div className="text-center py-12 text-[var(--color-text-dim)]">No promos match your filters.</div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
