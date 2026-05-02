import { alerts } from "../data/brandData";

const levelConfig = {
  critical: {
    icon: "🚨",
    label: "CRITICAL",
    className: "alert-critical",
    dot: "bg-red-500",
  },
  warning: {
    icon: "⚠️",
    label: "WARNING",
    className: "alert-warning",
    dot: "bg-yellow-500",
  },
  info: {
    icon: "ℹ️",
    label: "INFO",
    className: "alert-info",
    dot: "bg-blue-500",
  },
};

export function AlertsPanel() {
  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h3 className="font-display text-lg font-semibold text-[var(--color-text)]">Active Alerts</h3>
          <span className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 text-xs font-mono border border-red-500/20">
            {alerts.length} active
          </span>
        </div>
        <p className="text-[var(--color-text-dim)] text-xs">Requires action</p>
      </div>

      <div className="flex flex-col gap-4">
        {alerts.map((alert) => {
          const cfg = levelConfig[alert.level];
          return (
            <div key={alert.id} className={`rounded-xl p-4 ${cfg.className}`}>
              <div className="flex items-start gap-3">
                <span className="text-lg flex-shrink-0 mt-0.5">{cfg.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-xs font-bold tracking-widest opacity-70">{cfg.label}</span>
                    <span className="text-xs opacity-60">·</span>
                    <span className="text-xs opacity-60">{alert.platform}</span>
                    <span className="text-xs opacity-60">·</span>
                    <span className="text-xs opacity-60">{alert.date}</span>
                    {alert.engagement > 100 && (
                      <>
                        <span className="text-xs opacity-60">·</span>
                        <span className="text-xs font-mono">👁 {alert.engagement.toLocaleString()} reach</span>
                      </>
                    )}
                  </div>
                  <h4 className="font-semibold text-sm mb-1.5">{alert.title}</h4>
                  <p className="text-xs opacity-80 leading-relaxed mb-3">{alert.description}</p>
                  <div className="flex items-start gap-1.5">
                    <span className="text-xs font-bold opacity-70 flex-shrink-0">→ Action:</span>
                    <span className="text-xs opacity-80">{alert.action}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
