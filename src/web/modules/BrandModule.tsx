import { useState } from "react";
import { AppHeader } from "../components/AppHeader";
import { KPICards } from "../components/KPICards";
import { SentimentPanel } from "../components/SentimentPanel";
import { AlertsPanel } from "../components/AlertsPanel";
import { PlatformPanel } from "../components/PlatformPanel";
import { CompetitorPanel } from "../components/CompetitorPanel";
import { MentionsPanel } from "../components/MentionsPanel";
import { BranchPanel } from "../components/BranchPanel";
import { KeywordsPanel } from "../components/KeywordsPanel";
import { RecommendationsPanel } from "../components/RecommendationsPanel";
import { LiveMonitorPanel } from "../components/LiveMonitorPanel";
import { NewsFeedPanel } from "../components/NewsFeedPanel";
import { DeliveryPanel } from "../components/DeliveryPanel";

type Tab = "overview" | "live" | "news" | "delivery" | "mentions" | "competitors" | "branches" | "actions";

const tabs: { id: Tab; label: string; icon: string; live?: boolean }[] = [
  { id: "overview",    label: "Overview",          icon: "📊" },
  { id: "live",        label: "Live Monitor",       icon: "📡", live: true },
  { id: "news",        label: "News & Press",       icon: "📰" },
  { id: "delivery",    label: "Delivery Channels",  icon: "🛵" },
  { id: "mentions",    label: "Social Mentions",    icon: "💬" },
  { id: "competitors", label: "Competitors",        icon: "🏆" },
  { id: "branches",    label: "Branch Map",         icon: "📍" },
  { id: "actions",     label: "Actions",            icon: "⚡" },
];

export function BrandModule() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  return (
    <div className="flex flex-col min-h-screen">
      <AppHeader module="brand" />

      {/* Sub-tab nav */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-brand-dark)]/80 backdrop-blur-sm sticky top-[57px] z-30">
        <div className="px-6">
          <div className="flex gap-0 overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3.5 text-sm whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                  activeTab === tab.id
                    ? "border-[var(--color-brand-red)] text-[var(--color-text)]"
                    : "border-transparent text-[var(--color-text-dim)] hover:text-[var(--color-text)]"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
                {tab.live && (
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="flex-1 px-6 py-8">

        {activeTab === "overview" && (
          <div className="flex flex-col gap-6 animate-fade-up">
            <div className="red-glow rounded-2xl p-6 border border-[var(--color-border)]">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-[var(--color-text-dim)] text-sm uppercase tracking-widest font-medium mb-1">Brand Intelligence</p>
                  <h2 className="font-display text-3xl font-bold text-[var(--color-text)] mb-2">Col'Cacchio — May 2026</h2>
                  <p className="text-[var(--color-text-dim)] text-sm max-w-2xl leading-relaxed">
                    90-day brand monitoring across Google Reviews (26 branches), Uber Eats, Mr D Food, Hellopeter,
                    TripAdvisor, Facebook, TikTok, Instagram and News. Competitor benchmarking vs 7 brands.
                  </p>
                </div>
                <div className="flex gap-3 flex-wrap">
                  <div className="px-4 py-2.5 rounded-xl bg-green-500/10 border border-green-500/20">
                    <p className="text-green-400 text-xs font-bold">🏆 AWARD</p>
                    <p className="text-white text-sm font-semibold mt-0.5">Best Restaurant Chain SA 2025</p>
                  </div>
                  <div className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20">
                    <p className="text-red-400 text-xs font-bold">⚠️ WATCH</p>
                    <p className="text-white text-sm font-semibold mt-0.5">4 Active Alerts</p>
                  </div>
                </div>
              </div>
            </div>
            <KPICards />
            <SentimentPanel />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <AlertsPanel />
              <div className="flex flex-col gap-4">
                <PlatformPanel />
                <KeywordsPanel />
              </div>
            </div>
          </div>
        )}

        {activeTab === "live" && <div className="animate-fade-up"><LiveMonitorPanel /></div>}
        {activeTab === "news" && <div className="animate-fade-up"><NewsFeedPanel /></div>}
        {activeTab === "delivery" && <div className="animate-fade-up"><DeliveryPanel /></div>}

        {activeTab === "mentions" && (
          <div className="animate-fade-up">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-[var(--color-text)] mb-1">Social Mentions</h2>
              <p className="text-[var(--color-text-dim)] text-sm">Notable mentions across Google, TripAdvisor, Facebook, TikTok, Hellopeter and Instagram.</p>
            </div>
            <MentionsPanel />
          </div>
        )}

        {activeTab === "competitors" && (
          <div className="animate-fade-up">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-[var(--color-text)] mb-1">Competitor Intelligence</h2>
              <p className="text-[var(--color-text-dim)] text-sm">Debonairs, Romans, Nando's, Andiccio24, Primi Piatti, Tashas, Panarotti's — ratings, delivery, social &amp; live mentions.</p>
            </div>
            <CompetitorPanel />
          </div>
        )}

        {activeTab === "branches" && (
          <div className="animate-fade-up">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-[var(--color-text)] mb-1">Branch Sentiment Map</h2>
              <p className="text-[var(--color-text-dim)] text-sm">26 branches monitored across Western Cape, Gauteng and KZN.</p>
            </div>
            <BranchPanel />
          </div>
        )}

        {activeTab === "actions" && (
          <div className="animate-fade-up">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-bold text-[var(--color-text)] mb-1">Action Plan</h2>
              <p className="text-[var(--color-text-dim)] text-sm">Priority recommendations. Urgent items first.</p>
            </div>
            <RecommendationsPanel />
          </div>
        )}

      </main>
    </div>
  );
}
