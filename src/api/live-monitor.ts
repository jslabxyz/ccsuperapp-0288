/**
 * Live Brand Monitor API
 * Sources: Google News RSS + Instagram (Google-indexed) + Facebook (Google-indexed)
 * Sentiment: NLP keyword engine from brand-monitoring skill
 * Freshness: filters/sorts by recency, prioritises 2025-2026 content
 */

import { Hono } from 'hono';

const app = new Hono();

// ── Sentiment keywords ────────────────────────────────────────────────────────
const POSITIVE = [
  "love","great","amazing","awesome","excellent","perfect","best","fantastic",
  "wonderful","recommend","happy","satisfied","quality","worth","impressed",
  "favourite","brilliant","superb","delicious","outstanding","fresh","lekker",
  "hits different","amazing","obsessed","vibe","loved","incredible","must try",
  "perfect","friendly","warm","attentive","launching","award","winner",
  "celebrates","partnership","growth","plug","nice","good","yummy","fire",
];

const NEGATIVE = [
  "hate","terrible","awful","worst","bad","horrible","disappointed","waste",
  "scam","fake","poor","broken","useless","regret","avoid","never","refund",
  "complaint","problem","issue","dispute","lawsuit","crisis","recall","warning",
  "scandal","danger","unsafe","fine","penalised","controversy","fail","disgusting",
  "cold","burnt","wrong order","missing","overpriced","slow","rude","disgrace",
];

const CRISIS = [
  "lawsuit","recall","investigation","fraud","scandal","danger","safety",
  "warning","banned","illegal","death","injury","toxic","poison","listeria",
  "hygiene","outbreak","fine","court","dispute","royalty fee","food poisoning",
];

function scoreSentiment(text: string): { label: "positive" | "negative" | "neutral"; score: number } {
  const lower = text.toLowerCase();
  let pos = 0, neg = 0;
  POSITIVE.forEach(w => { if (lower.includes(w)) pos++; });
  NEGATIVE.forEach(w => { if (lower.includes(w)) neg++; });
  const total = pos + neg;
  if (total === 0) return { label: "neutral", score: 0 };
  const score = (pos - neg) / total;
  if (score > 0.15) return { label: "positive", score };
  if (score < -0.15) return { label: "negative", score };
  return { label: "neutral", score };
}

function isCrisis(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS.some(w => lower.includes(w));
}

// ── Detect platform from source/link ─────────────────────────────────────────
function detectPlatform(source: string, link: string): string {
  const s = (source + link).toLowerCase();
  if (s.includes("instagram")) return "Instagram";
  if (s.includes("facebook")) return "Facebook";
  if (s.includes("tiktok")) return "TikTok";
  if (s.includes("twitter") || s.includes("x.com")) return "X/Twitter";
  if (s.includes("youtube")) return "YouTube";
  if (s.includes("hellopeter")) return "Hellopeter";
  if (s.includes("tripadvisor")) return "TripAdvisor";
  if (s.includes("reddit")) return "Reddit";
  return "News";
}

// ── XML RSS parser ────────────────────────────────────────────────────────────
function parseRSS(xml: string) {
  const items: Array<{
    title: string; link: string; pubDate: string;
    description: string; source: string;
  }> = [];

  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);
  for (const match of itemMatches) {
    const block = match[1];
    const get = (tag: string) => {
      const m = block.match(new RegExp(
        `<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]></${tag}>|<${tag}[^>]*>([\\s\\S]*?)</${tag}>`
      ));
      return m ? (m[1] || m[2] || "").trim() : "";
    };
    const sourceMatch = block.match(/<source[^>]*url="([^"]*)"[^>]*>([^<]*)<\/source>/);
    const srcUrl = sourceMatch ? sourceMatch[1] : "";
    const srcName = sourceMatch ? sourceMatch[2].trim() : get("source") || "Unknown";

    const desc = get("description")
      .replace(/<[^>]+>/g, " ")
      .replace(/&lt;[^&]*&gt;/g, "")
      .replace(/&amp;/g, "&").replace(/&quot;/g, '"')
      .replace(/&nbsp;/g, " ").replace(/&#39;/g, "'")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
      .replace(/\s{2,}/g, " ").trim()
      .slice(0, 250);

    const link = get("link") || srcUrl;

    items.push({
      title: get("title").replace(/ - [^-]+$/, "").trim(),
      link,
      pubDate: get("pubDate"),
      description: desc,
      source: srcName,
    });
  }
  return items;
}

// ── Parse date string to timestamp ───────────────────────────────────────────
function parseDate(dateStr: string): number {
  if (!dateStr) return 0;
  try { return new Date(dateStr).getTime(); } catch { return 0; }
}

// ── Fetch Google News RSS ─────────────────────────────────────────────────────
async function fetchGoogleNews(query: string, maxItems = 20) {
  const encoded = encodeURIComponent(query);
  const url = `https://news.google.com/rss/search?q=${encoded}&hl=en-ZA&gl=ZA&ceid=ZA:en`;
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BrandMonitor/2.0)" },
      signal: AbortSignal.timeout(8000),
    });
    const xml = await res.text();
    return parseRSS(xml).slice(0, maxItems);
  } catch {
    return [];
  }
}

// ── Enrich items with metadata ────────────────────────────────────────────────
function enrich(
  items: ReturnType<typeof parseRSS>,
  brandName: string,
  overridePlatform?: string
) {
  return items.map((it, i) => {
    const fullText = `${it.title} ${it.description}`;
    const sentiment = scoreSentiment(fullText);
    const crisis = isCrisis(fullText);
    const platform = overridePlatform || detectPlatform(it.source, it.link);
    return {
      id: `${brandName.replace(/\W/g, '')}-${platform}-${i}`,
      brand: brandName,
      title: it.title,
      source: it.source,
      link: it.link,
      pubDate: it.pubDate,
      pubTs: parseDate(it.pubDate),
      description: it.description,
      sentiment: sentiment.label as "positive" | "negative" | "neutral",
      sentimentScore: Math.round(sentiment.score * 100) / 100,
      isCrisis: crisis,
      platform,
    };
  });
}

// ── Main monitoring endpoint ──────────────────────────────────────────────────
app.get("/", async (c) => {
  const BRAND = "Col'Cacchio";

  // Fetch all sources in parallel — Google News + Instagram + Facebook + competitors
  const [
    ccNews,
    ccInstagram,
    ccFacebook,
    deboFB,
    romansFB,
    nandosFB,
    primiFB,
    deboNews,
    romansNews,
    nandosNews,
    primiNews,
  ] = await Promise.all([
    fetchGoogleNews(`"Col'Cacchio" OR "ColCacchio" -site:instagram.com -site:facebook.com`, 20),
    fetchGoogleNews(`site:instagram.com colcacchio OR "col cacchio" OR "col'cacchio"`, 30),
    fetchGoogleNews(`site:facebook.com "col'cacchio" OR "col cacchio" OR colcacchio`, 30),
    fetchGoogleNews(`site:facebook.com "debonairs pizza"`, 10),
    fetchGoogleNews(`site:facebook.com "romans pizza" south africa`, 10),
    fetchGoogleNews(`site:facebook.com "nando's" restaurant south africa`, 10),
    fetchGoogleNews(`site:facebook.com "primi piatti"`, 10),
    fetchGoogleNews(`"Debonairs Pizza" -site:instagram.com -site:facebook.com`, 10),
    fetchGoogleNews(`"Romans Pizza" south africa -site:instagram.com -site:facebook.com`, 10),
    fetchGoogleNews(`"Nando's" restaurant south africa -site:instagram.com`, 10),
    fetchGoogleNews(`"Primi Piatti" south africa -site:instagram.com`, 10),
  ]);

  // Enrich Col'Cacchio items
  const ccNewsItems = enrich(ccNews, BRAND, "News");
  const ccIGItems = enrich(ccInstagram, BRAND, "Instagram");
  const ccFBItems = enrich(ccFacebook, BRAND, "Facebook");

  // Merge + deduplicate by title similarity, sort by date desc
  const allCC = [...ccNewsItems, ...ccIGItems, ...ccFBItems]
    .filter(m => m.title.length > 10)
    .sort((a, b) => b.pubTs - a.pubTs);

  // Dedupe by title (fuzzy: first 40 chars)
  const seen = new Set<string>();
  const ccMentions = allCC.filter(m => {
    const key = m.title.slice(0, 40).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Competitor mentions (FB + News combined)
  const competitorMentions = [
    ...enrich(deboFB, "Debonairs Pizza", "Facebook"),
    ...enrich(deboNews, "Debonairs Pizza", "News"),
    ...enrich(romansFB, "Romans Pizza", "Facebook"),
    ...enrich(romansNews, "Romans Pizza", "News"),
    ...enrich(nandosFB, "Nando's", "Facebook"),
    ...enrich(nandosNews, "Nando's", "News"),
    ...enrich(primiFB, "Primi Piatti", "Facebook"),
    ...enrich(primiNews, "Primi Piatti", "News"),
  ].sort((a, b) => b.pubTs - a.pubTs);

  // Stats
  const posCount = ccMentions.filter(m => m.sentiment === "positive").length;
  const negCount = ccMentions.filter(m => m.sentiment === "negative").length;
  const neutCount = ccMentions.filter(m => m.sentiment === "neutral").length;
  const crisisCount = ccMentions.filter(m => m.isCrisis).length;
  const total = ccMentions.length;

  // Platform breakdown
  const platformBreakdown: Record<string, number> = {};
  ccMentions.forEach(m => {
    platformBreakdown[m.platform] = (platformBreakdown[m.platform] || 0) + 1;
  });

  // Share of voice (all brands, all sources)
  const sovCounts: Record<string, number> = {
    [BRAND]: ccMentions.length,
    "Debonairs Pizza": deboFB.length + deboNews.length,
    "Romans Pizza": romansFB.length + romansNews.length,
    "Nando's": nandosFB.length + nandosNews.length,
    "Primi Piatti": primiFB.length + primiNews.length,
  };
  const totalVoice = Object.values(sovCounts).reduce((a, b) => a + b, 0);
  const shareOfVoice = Object.fromEntries(
    Object.entries(sovCounts).map(([k, v]) => [
      k,
      totalVoice > 0 ? Math.round((v / totalVoice) * 100) : 0,
    ])
  );

  return c.json({
    fetchedAt: new Date().toISOString(),
    brand: BRAND,
    sources: {
      news: ccNewsItems.length,
      instagram: ccIGItems.length,
      facebook: ccFBItems.length,
      total: ccMentions.length,
    },
    stats: {
      total,
      positive: posCount,
      negative: negCount,
      neutral: neutCount,
      crisis: crisisCount,
      sentimentPct: {
        positive: total > 0 ? Math.round((posCount / total) * 100) : 0,
        negative: total > 0 ? Math.round((negCount / total) * 100) : 0,
        neutral: total > 0 ? Math.round((neutCount / total) * 100) : 0,
      },
      platformBreakdown,
    },
    shareOfVoice,
    mentions: ccMentions,
    competitorMentions,
  });
});

export default app;
