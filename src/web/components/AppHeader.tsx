const MODULE_META: Record<string, { label: string; icon: string; desc: string }> = {
  brand:     { label: "Brand Monitor",   icon: "📡", desc: "Live mentions, sentiment, competitors & news" },
  "uber-eats": { label: "Menu Tracker",  icon: "🛵", desc: "47 stores · 3,605 items · 512 specials · Uber Eats" },
  reviews:   { label: "Google Reviews",  icon: "⭐", desc: "Airtable-synced reviews across 26 branches" },
  stores:    { label: "Store Contacts",  icon: "📍", desc: "Branch directory — 26 stores across WC, GP & KZN" },
  promos:    { label: "Promo Tracker",   icon: "🏷️", desc: "Active promotions & coverage across delivery platforms" },
};

export function AppHeader({ module, lastUpdated }: { module: string; lastUpdated?: string }) {
  const meta = MODULE_META[module] ?? MODULE_META["brand"];

  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-brand-dark)]/90 backdrop-blur-sm sticky top-0 z-40 transition-colors duration-300">
      <div className="px-6 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-xl">{meta.icon}</span>
          <div>
            <h1 className="text-[var(--color-text)] font-display font-bold text-base leading-none">{meta.label}</h1>
            <p className="text-[var(--color-text-dim)] text-xs mt-0.5">{meta.desc}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {module === "brand" && (
            <div className="hidden md:flex items-center gap-2 text-xs text-[var(--color-text-dim)]">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse" />
              Live monitoring
            </div>
          )}
          {lastUpdated && (
            <div className="text-right">
              <p className="text-[var(--color-text-dim)] text-xs">Last updated</p>
              <p className="text-[var(--color-text)] text-xs font-mono">{lastUpdated}</p>
            </div>
          )}
          <div className="px-3 py-1.5 rounded-lg border border-[var(--color-brand-red)] text-[var(--color-brand-red)] text-xs font-medium">
            May 2026
          </div>
        </div>
      </div>
    </header>
  );
}
