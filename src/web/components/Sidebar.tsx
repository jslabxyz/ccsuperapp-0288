import { Link, useLocation } from "wouter";
import { useTheme } from "../lib/theme";

export type Module = "brand" | "uber-eats" | "reviews" | "stores" | "promos";

const modules: { id: Module; label: string; icon: string; sub: string; live?: boolean }[] = [
  { id: "brand",     label: "Brand Monitor",    icon: "📡", sub: "Live mentions & sentiment", live: true },
  { id: "uber-eats", label: "Menu Tracker",     icon: "🛵", sub: "Stores, specials & prices" },
  { id: "reviews",   label: "Google Reviews",   icon: "⭐", sub: "28k reviews across branches" },
  { id: "stores",    label: "Store Contacts",   icon: "📍", sub: "26 branches directory" },
  { id: "promos",    label: "Promo Tracker",    icon: "🏷️", sub: "Active deals & coverage" },
];

export function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  const [location] = useLocation();

  return (
    <aside
      className="flex flex-col border-r border-[var(--color-border)] bg-[var(--color-brand-dark)] transition-all duration-300 shrink-0"
      style={{ width: collapsed ? 64 : 220 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[var(--color-border)]">
        <div className="w-8 h-8 rounded-lg bg-[var(--color-brand-red)] flex items-center justify-center animate-pulse-glow shrink-0">
          <span className="text-white text-sm font-bold font-display">CC</span>
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-[var(--color-text)] font-display font-bold text-sm leading-none">Col'Cacchio</p>
            <p className="text-[var(--color-text-dim)] text-[10px] mt-0.5 truncate">Operations Hub</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-3 flex flex-col gap-0.5 px-2 overflow-y-auto">
        {modules.map((m) => {
          const isActive =
            location.startsWith(`/${m.id}`) ||
            (m.id === "brand" && (location === "/" || location === ""));
          return (
            <Link key={m.id} href={`/${m.id}`}>
              <a
                className={`flex items-center gap-3 rounded-lg px-2 py-2.5 transition-all cursor-pointer group ${
                  isActive
                    ? "bg-[var(--color-brand-red)]/15 text-[var(--color-text)]"
                    : "text-[var(--color-text-dim)] hover:bg-[var(--color-card-hover)] hover:text-[var(--color-text)]"
                }`}
                title={collapsed ? m.label : undefined}
              >
                <span className="text-lg shrink-0">{m.icon}</span>
                {!collapsed && (
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium truncate">{m.label}</span>
                      {m.live && (
                        <span className="relative flex h-1.5 w-1.5 shrink-0">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
                        </span>
                      )}
                    </div>
                    <p className="text-[var(--color-text-dim)] text-[10px] truncate group-hover:text-[var(--color-text-dim)]">{m.sub}</p>
                  </div>
                )}
                {isActive && !collapsed && (
                  <span className="ml-auto w-1 h-5 rounded-full bg-[var(--color-brand-red)] shrink-0" />
                )}
              </a>
            </Link>
          );
        })}
      </nav>

      {/* Bottom controls */}
      <div className="border-t border-[var(--color-border)] p-3 flex flex-col gap-2">
        <button
          onClick={toggle}
          className={`flex items-center gap-2 px-2 py-2 rounded-lg transition-all text-[var(--color-text-dim)] hover:text-[var(--color-text)] hover:bg-[var(--color-card-hover)] cursor-pointer ${collapsed ? "justify-center" : ""}`}
          title={isDark ? "Light mode" : "Dark mode"}
        >
          <span className="text-base">{isDark ? "🌙" : "☀️"}</span>
          {!collapsed && <span className="text-xs">{isDark ? "Dark mode" : "Light mode"}</span>}
        </button>
        <button
          onClick={onToggle}
          className={`flex items-center gap-2 px-2 py-2 rounded-lg transition-all text-[var(--color-text-dim)] hover:text-[var(--color-text)] hover:bg-[var(--color-card-hover)] cursor-pointer ${collapsed ? "justify-center" : ""}`}
          title={collapsed ? "Expand" : "Collapse"}
        >
          <span className="text-sm">{collapsed ? "→" : "←"}</span>
          {!collapsed && <span className="text-xs">Collapse</span>}
        </button>
      </div>
    </aside>
  );
}
