import { BRAND, REPORT_DATE, PERIOD } from "../data/brandData";
import { useTheme } from "../lib/theme";

export function Header() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <header className="border-b border-[var(--color-border)] bg-[var(--color-brand-dark)] sticky top-0 z-50 transition-colors duration-300">
      <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-brand-red)] flex items-center justify-center animate-pulse-glow">
              <span className="text-white text-sm font-bold font-display">CC</span>
            </div>
            <div>
              <h1 className="text-[var(--color-text)] font-display font-bold text-lg leading-none">
                {BRAND}
              </h1>
              <p className="text-[var(--color-text-dim)] text-xs mt-0.5">Brand Intelligence Dashboard</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 text-xs text-[var(--color-text-dim)]">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse"></span>
            Live monitoring
          </div>
          <div className="text-right">
            <p className="text-[var(--color-text-dim)] text-xs">Report Date</p>
            <p className="text-[var(--color-text)] text-sm font-medium font-mono">{REPORT_DATE}</p>
          </div>
          <div className="px-3 py-1.5 rounded-lg border border-[var(--color-brand-red)] text-[var(--color-brand-red)] text-xs font-medium">
            {PERIOD}
          </div>

          {/* Dark / Light toggle */}
          <button
            onClick={toggle}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="relative w-14 h-7 rounded-full border border-[var(--color-border)] transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-brand-red)] cursor-pointer"
            style={{ background: isDark ? "#2E2E2E" : "#E8E0D4" }}
          >
            {/* Track icons */}
            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[11px] select-none pointer-events-none">
              {isDark ? "🌙" : ""}
            </span>
            <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[11px] select-none pointer-events-none">
              {isDark ? "" : "☀️"}
            </span>
            {/* Thumb */}
            <span
              className="absolute top-0.5 w-6 h-6 rounded-full shadow-md transition-all duration-300 flex items-center justify-center text-[11px]"
              style={{
                left: isDark ? "2px" : "calc(100% - 26px)",
                background: isDark ? "#4B4B4B" : "#FFFFFF",
              }}
            >
              {isDark ? "🌙" : "☀️"}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
