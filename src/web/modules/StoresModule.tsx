import { useState, useEffect } from "react";
import { supabase, ensureAuth, type Store } from "../lib/supabase";
import { AppHeader } from "../components/AppHeader";

const GROUP_COLOR: Record<string, string> = {
  "Classic": "bg-[var(--color-brand-red)]/15 text-[var(--color-brand-red)] border-[var(--color-brand-red)]/30",
  "Go":      "bg-blue-500/15 text-blue-400 border-blue-500/30",
  "Go Plus": "bg-purple-500/15 text-purple-400 border-purple-500/30",
};

function formatPhone(tel: string | null) {
  if (!tel) return null;
  // 27821234567 → +27 82 123 4567
  const t = tel.replace(/\D/g, "");
  if (t.startsWith("27") && t.length >= 11) return `+${t.slice(0,2)} ${t.slice(2,4)} ${t.slice(4,7)} ${t.slice(7)}`;
  return tel;
}

export function StoresModule() {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState("All");
  const [provinceFilter, setProvinceFilter] = useState("All");
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    ensureAuth().then(async () => {
      const { data } = await supabase.from("stores").select("*").order("name");
      setStores(data ?? []);
      setLoading(false);
    });
  }, []);

  function getProvince(store: Store) {
    const a = (store.address ?? "").toLowerCase();
    if (a.includes("wc") || a.includes("cape town") || a.includes("western cape") || a.includes("claremont") || a.includes("stellenbosch")) return "Western Cape";
    if (a.includes("gt") || a.includes("gauteng") || a.includes("sandton") || a.includes("pretoria") || a.includes("johannesburg") || a.includes("bryanston") || a.includes("dainfern") || a.includes("fourways") || a.includes("benmore")) return "Gauteng";
    if (a.includes("durban") || a.includes("kwazulu") || a.includes("kzn") || a.includes("hillcrest") || a.includes("salt rock") || a.includes("mackeurtan") || a.includes("umhlali")) return "KwaZulu-Natal";
    return "Other";
  }

  const groups = ["All", "Classic", "Go", "Go Plus"];
  const provinces = ["All", "Western Cape", "Gauteng", "KwaZulu-Natal"];

  const filtered = stores.filter(s => {
    const matchGroup = groupFilter === "All" || s.store_group === groupFilter;
    const matchProvince = provinceFilter === "All" || getProvince(s) === provinceFilter;
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || (s.address ?? "").toLowerCase().includes(search.toLowerCase());
    return matchGroup && matchProvince && matchSearch;
  });

  function copy(text: string, key: string) {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader module="stores" lastUpdated="Live · Supabase" />
      <main className="flex-1 px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--color-text)] mb-1">Store Contacts</h2>
            <p className="text-[var(--color-text-dim)] text-sm">
              {loading ? "Loading…" : `${stores.length} branches — phones, addresses, links`}
            </p>
          </div>
          {/* Stats */}
          {!loading && (
            <div className="flex gap-3 flex-wrap text-center">
              {groups.slice(1).map(g => (
                <div key={g} className="px-4 py-2 rounded-xl glass-card">
                  <p className="text-[var(--color-text-dim)] text-xs">{g}</p>
                  <p className="font-mono text-lg font-bold text-[var(--color-text)]">{stores.filter(s => s.store_group === g).length}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="glass-card p-4 flex flex-wrap gap-3 items-center mb-6">
          <input type="text" placeholder="Search stores or address…" value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)] text-xs placeholder-[var(--color-text-dim)] focus:outline-none focus:border-[var(--color-brand-red)] w-52" />
          <div className="flex gap-1">
            {groups.map(g => (
              <button key={g} onClick={() => setGroupFilter(g)}
                className={`text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer ${groupFilter === g ? "bg-[var(--color-brand-red)]/15 text-[var(--color-brand-red)] border border-[var(--color-brand-red)]/30" : "text-[var(--color-text-dim)] border border-transparent hover:text-[var(--color-text)]"}`}>
                {g}
              </button>
            ))}
          </div>
          <div className="flex gap-1">
            {provinces.map(p => (
              <button key={p} onClick={() => setProvinceFilter(p)}
                className={`text-xs px-3 py-1.5 rounded-lg transition-all cursor-pointer ${provinceFilter === p ? "bg-[var(--color-brand-red)]/15 text-[var(--color-brand-red)] border border-[var(--color-brand-red)]/30" : "text-[var(--color-text-dim)] border border-transparent hover:text-[var(--color-text)]"}`}>
                {p === "All" ? "All Provinces" : p === "Western Cape" ? "WC" : p === "Gauteng" ? "GP" : "KZN"}
              </button>
            ))}
          </div>
          <span className="text-[var(--color-text-dim)] text-xs ml-auto">{filtered.length} stores</span>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[var(--color-text-dim)]">Loading stores from Supabase…</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(store => {
              const phone = formatPhone(store.telephone);
              const province = getProvince(store);
              const ratingColor = store.rating >= 4.5 ? "text-green-400" : store.rating >= 4.0 ? "text-yellow-400" : "text-red-400";
              return (
                <div key={store.id} className="glass-card p-5 flex flex-col gap-3 hover:border-[var(--color-brand-red)]/30 transition-all">
                  {/* Name + group */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-[var(--color-text)] font-semibold text-sm leading-snug">{store.name}</h3>
                      <p className="text-[var(--color-text-dim)] text-xs mt-0.5">{province}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full border flex-shrink-0 ${GROUP_COLOR[store.store_group] ?? "bg-[var(--color-border)]/40 text-[var(--color-text-dim)] border-[var(--color-border)]"}`}>
                      {store.store_group}
                    </span>
                  </div>

                  {/* Ratings */}
                  <div className="flex gap-4">
                    <div>
                      <p className="text-[var(--color-text-dim)] text-[10px] uppercase tracking-widest">UE Rating</p>
                      <p className={`font-mono text-sm font-bold ${ratingColor}`}>{store.rating}★</p>
                    </div>
                    <div>
                      <p className="text-[var(--color-text-dim)] text-[10px] uppercase tracking-widest">Menu Items</p>
                      <p className="font-mono text-sm font-bold text-[var(--color-text)]">{store.item_count}</p>
                    </div>
                  </div>

                  {/* Address */}
                  {store.address && (
                    <button onClick={() => copy(store.address!, `addr-${store.id}`)}
                      className="flex items-start gap-2 text-left group cursor-pointer w-full">
                      <span className="text-sm shrink-0 mt-0.5">📍</span>
                      <span className="text-[var(--color-text-dim)] text-xs leading-relaxed group-hover:text-[var(--color-text)] transition-colors line-clamp-2">
                        {copied === `addr-${store.id}` ? "✓ Copied!" : store.address}
                      </span>
                    </button>
                  )}

                  {/* Phone */}
                  {phone && (
                    <button onClick={() => copy(phone, `tel-${store.id}`)}
                      className="flex items-center gap-2 group cursor-pointer w-full">
                      <span className="text-sm shrink-0">📞</span>
                      <span className={`text-xs font-mono transition-colors ${copied === `tel-${store.id}` ? "text-green-400" : "text-[var(--color-text-dim)] group-hover:text-[var(--color-text)]"}`}>
                        {copied === `tel-${store.id}` ? "✓ Copied!" : phone}
                      </span>
                    </button>
                  )}

                  {/* Links */}
                  <div className="flex gap-2 pt-1">
                    {store.uber_eats_url && (
                      <a href={store.uber_eats_url} target="_blank" rel="noopener noreferrer"
                        className="flex-1 text-center text-xs py-1.5 rounded-lg border border-[#06C167]/30 text-[#06C167] hover:bg-[#06C167]/10 transition-colors">
                        🛵 Uber Eats
                      </a>
                    )}
                    <button onClick={() => copy(store.uber_eats_url ?? store.name, `link-${store.id}`)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-[var(--color-border)] text-[var(--color-text-dim)] hover:text-[var(--color-text)] transition-colors cursor-pointer">
                      {copied === `link-${store.id}` ? "✓" : "⎘"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
