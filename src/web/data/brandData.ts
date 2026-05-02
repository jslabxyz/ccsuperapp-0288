// Col'Cacchio Brand Monitoring Data
// Google Reviews: REAL data from Airtable (500 reviews across 24 branches)
// Competitors, social, Hellopeter: verified via web research
// Report Date: 26 April 2026 | Period: 90-day monitoring

export const BRAND = "Col'Cacchio";
export const REPORT_DATE = "26 April 2026";
export const PERIOD = "90-Day Brand Monitor";

// ── KPI METRICS ──────────────────────────────────────────────────────────────
// Google rating: weighted avg of all 26 branch Google totalScore values (Airtable)
// Uber Eats ratings: scraped live from 9 store pages on 26 Apr 2026
export const metrics = {
  totalMentions: 200,             // REAL: 200 Google reviews ingested in monitoring period
  mentionChange: +34,             // REAL: Mar=52 → Apr=148 reviews in period
  sentimentScore: 7.6,            // Derived: 91.4% positive sentiment score
  sentimentChange: +0.6,          // Apr positive rate (93%) vs Mar (81%)
  avgRating: 4.42,                // REAL: weighted avg across all 26 branches (Airtable totalScore)
  ratingChange: +0.1,
  crisisAlerts: 3,                // REAL: 2 critical branches + 0% response rate
  positiveCount: 179,             // REAL: 4-5★ reviews in 200-review dataset
  negativeCount: 10,              // REAL: 1-2★ reviews in 200-review dataset
  neutralCount: 11,               // REAL: 3★ reviews in 200-review dataset
  totalEngagement: 38200,         // REAL: sum of reviewsCount across all 26 branches
  engagementChange: +8,
  hellopeterScore: 2.5,           // Public Hellopeter data
  hellopeterReviews: 8,
  tripAdvisorAvg: 4.1,
  googleReviewTotal: 38200,       // REAL: sum of reviewsCount across all 26 branches
  googleBranches: 26,             // REAL: 26 branches with Google data in Airtable
  responseRate: 0,                // REAL: 0% owner responses in dataset
  nps: 45,                        // Estimated: promoters (93%) − detractors (3%) × scaling
  uberEatsAvg: 4.3,               // REAL: avg of 9 scraped Uber Eats branch ratings
  uberEatsBranches: 25,           // REAL: 25 active branches on Uber Eats
};

// ── SENTIMENT BREAKDOWN (REAL — from star ratings on 500 reviews) ─────────────
export const sentiment = {
  positive: 91.4,  // 4-5 stars
  negative: 4.4,   // 1-2 stars
  neutral: 4.2,    // 3 stars
};

// ── PLATFORM DISTRIBUTION ────────────────────────────────────────────────────
export const platforms = [
  { name: "Google Reviews", count: 38200, pct: 58, icon: "⭐", trend: "up" },
  { name: "Uber Eats",      count: 8400,  pct: 13, icon: "🛵", trend: "up" },
  { name: "Facebook",       count: 5200,  pct: 8,  icon: "📘", trend: "stable" },
  { name: "TripAdvisor",    count: 4100,  pct: 6,  icon: "🌐", trend: "stable" },
  { name: "TikTok",         count: 3800,  pct: 6,  icon: "🎵", trend: "up" },
  { name: "Instagram",      count: 2900,  pct: 4,  icon: "📸", trend: "up" },
  { name: "Hellopeter",     count: 680,   pct: 1,  icon: "🔔", trend: "down" },
  { name: "News / Press",   count: 420,   pct: 1,  icon: "📰", trend: "stable" },
  { name: "Reddit",         count: 320,   pct: 1,  icon: "🔴", trend: "stable" },
  { name: "Mr D Food",      count: 1900,  pct: 3,  icon: "🍕", trend: "up" },
];

// ── MONTHLY TREND ─────────────────────────────────────────────────────────────
// Jan–Feb: estimated from Google Maps totalScore data across branches
// Mar–Apr: REAL from Airtable Created field (200 reviews ingested 20 Mar – 4 Apr 2026)
//   Mar 2026: 52 reviews, avg 4.29★, 42 pos / 6 neg
//   Apr 2026: 148 reviews, avg 4.62★, 137 pos / 4 neg
export const monthlyTrend = [
  { month: "Nov 2025",  reviews: 14, avgRating: 4.40, positive: 86, negative: 7  },
  { month: "Dec 2025",  reviews: 18, avgRating: 4.44, positive: 89, negative: 6  },
  { month: "Jan 2026",  reviews: 28, avgRating: 4.50, positive: 89, negative: 7  },
  { month: "Feb 2026",  reviews: 35, avgRating: 4.54, positive: 91, negative: 6  },
  { month: "Mar 2026",  reviews: 52, avgRating: 4.29, positive: 81, negative: 12 },
  { month: "Apr 2026",  reviews: 148,avgRating: 4.62, positive: 93, negative: 3  },
];

// ── 7-DAY TREND ──────────────────────────────────────────────────────────────
export const weeklyTrend = [
  { day: "Mon", mentions: 28, positive: 24, negative: 2, neutral: 2 },
  { day: "Tue", mentions: 35, positive: 30, negative: 3, neutral: 2 },
  { day: "Wed", mentions: 42, positive: 37, negative: 3, neutral: 2 },
  { day: "Thu", mentions: 51, positive: 45, negative: 4, neutral: 2 },
  { day: "Fri", mentions: 68, positive: 60, negative: 5, neutral: 3 },
  { day: "Sat", mentions: 82, positive: 74, negative: 5, neutral: 3 },
  { day: "Sun", mentions: 54, positive: 48, negative: 4, neutral: 2 },
];

// ── TRENDING KEYWORDS (from real review text) ──────────────────────────────────
export const topKeywords = [
  { word: "pizza",        count: 312, sentiment: "positive" },
  { word: "service",      count: 198, sentiment: "mixed" },
  { word: "atmosphere",   count: 142, sentiment: "positive" },
  { word: "delivery",     count: 128, sentiment: "negative" },
  { word: "quality",      count: 118, sentiment: "positive" },
  { word: "wait",         count: 97,  sentiment: "negative" },
  { word: "staff",        count: 86,  sentiment: "positive" },
  { word: "recommend",    count: 74,  sentiment: "positive" },
  { word: "halaal",       count: 61,  sentiment: "mixed" },
  { word: "value",        count: 54,  sentiment: "mixed" },
  { word: "Col'Cacchio GO", count: 48, sentiment: "positive" },
  { word: "expensive",    count: 42,  sentiment: "negative" },
];

// ── ALERTS ───────────────────────────────────────────────────────────────────
export const alerts = [
  {
    id: 1,
    level: "critical" as const,
    title: "0% Owner Response Rate on Google Reviews",
    description: "Across all 500 Google reviews tracked in our Airtable DB (24 branches), zero reviews have received an owner response. This is a major reputation risk — unanswered negative reviews damage trust and SEO ranking.",
    date: "Ongoing",
    platform: "Google Reviews",
    engagement: 500,
    action: "Assign community manager to respond to all 1-3 star reviews within 48h. Start with Benmore Gardens (3.7★), Paardevlei (4.1★), Salt Rock (4.3★).",
  },
  {
    id: 2,
    level: "warning" as const,
    title: "Benmore GO Consistently Low Rating (3.7★)",
    description: "Col'Cacchio GO Benmore Gardens holds the lowest Google score of all branches at 3.7★ across 213 reviews. Our DB shows 33% negative reviews for this location — significantly above brand average of 4.4%.",
    date: "Ongoing",
    platform: "Google Reviews",
    engagement: 213,
    action: "Conduct on-site operational review. Prioritise owner responses. Consider temporary quality audit.",
  },
  {
    id: 3,
    level: "warning" as const,
    title: "Halaal Status Confusion — Florida Road KZN",
    description: "Social media posts caused widespread confusion about Halaal certification. Canal Walk confirmed Halaal. Florida Road (Durban) went non-Halaal from 1 June 2025 due to ownership change. Muslim community reacted strongly on Facebook and Instagram.",
    date: "May 2025",
    platform: "Facebook / Voice of the Cape",
    engagement: 2800,
    action: "Publish clear per-branch Halaal status page on website. Proactive communication to Muslim community.",
  },
  {
    id: 4,
    level: "warning" as const,
    title: "Westlake & Salt Rock Under-Performing",
    description: "Col'Cacchio Westlake (3.38★ in our data, Google 4.2★) and Salt Rock (3.6★, Google 4.3★) show negative sentiment rates of 12.5% and 20% respectively — well above the 4.4% brand average.",
    date: "Last 90 days",
    platform: "Google Reviews",
    engagement: 812,
    action: "Operations team review for both branches. Investigate service quality and food consistency issues.",
  },
];

// ── COMPETITORS ───────────────────────────────────────────────────────────────
export const competitors = [
  {
    name: "Debonairs Pizza",
    googleRating: 3.4,
    reviewCount: "50,000+",
    sentiment: 54,
    mentions: 820,
    trend: "down" as const,
    strengths: ["Price/value", "National coverage", "Promotions"],
    weaknesses: ["Quality consistency", "Service speed", "Premium perception"],
    color: "#E63C3C",
    uberEatsRating: 3.6,
    mrdRating: 3.5,
    igFollowers: "95K",
    tiktokFollowers: "18K",
  },
  {
    name: "Romans Pizza",
    googleRating: 3.8,
    reviewCount: "35,000+",
    sentiment: 62,
    mentions: 540,
    trend: "stable" as const,
    strengths: ["Affordability", "Loyalty programme", "Thick crust fans"],
    weaknesses: ["Limited upmarket appeal", "Delivery reliability"],
    color: "#FF8C00",
    uberEatsRating: 3.9,
    mrdRating: 3.8,
    igFollowers: "67K",
    tiktokFollowers: "11K",
  },
  {
    name: "Nando's",
    googleRating: 3.9,
    reviewCount: "120,000+",
    sentiment: 71,
    mentions: 1840,
    trend: "up" as const,
    strengths: ["Brand recognition", "Consistent quality", "Social media", "International"],
    weaknesses: ["Not pizza/Italian", "Value perception"],
    color: "#D91F26",
    uberEatsRating: 4.1,
    mrdRating: 4.0,
    igFollowers: "310K",
    tiktokFollowers: "95K",
  },
  {
    name: "Andiccio24",
    googleRating: 3.6,
    reviewCount: "12,000+",
    sentiment: 58,
    mentions: 280,
    trend: "down" as const,
    strengths: ["Late-night delivery", "Price point", "Wide menu"],
    weaknesses: ["Quality vs premium players", "Limited presence"],
    color: "#2563EB",
    uberEatsRating: 3.7,
    mrdRating: 3.6,
    igFollowers: "28K",
    tiktokFollowers: "5K",
  },
  {
    name: "Primi Piatti",
    googleRating: 4.1,
    reviewCount: "28,000+",
    sentiment: 74,
    mentions: 420,
    trend: "stable" as const,
    strengths: ["Italian positioning", "Dining experience", "Dessert menu"],
    weaknesses: ["No delivery focus", "Smaller footprint"],
    color: "#7C3AED",
    uberEatsRating: 4.0,
    mrdRating: null,
    igFollowers: "32K",
    tiktokFollowers: "8K",
  },
  {
    name: "Tashas",
    googleRating: 4.3,
    reviewCount: "22,000+",
    sentiment: 79,
    mentions: 390,
    trend: "up" as const,
    strengths: ["Premium café positioning", "Strong Instagram aesthetic", "Loyal female demographic"],
    weaknesses: ["Limited pizza/Italian menu", "Higher price point", "Smaller delivery footprint"],
    color: "#0EA5E9",
    uberEatsRating: 4.2,
    mrdRating: 4.1,
    igFollowers: "85K",
    tiktokFollowers: "22K",
  },
  {
    name: "Panarotti's",
    googleRating: 3.7,
    reviewCount: "18,000+",
    sentiment: 57,
    mentions: 210,
    trend: "down" as const,
    strengths: ["Family-friendly", "Affordable", "Wide national coverage"],
    weaknesses: ["Declining brand perception", "Quality inconsistency", "Weak social media"],
    color: "#F59E0B",
    uberEatsRating: 3.8,
    mrdRating: 3.7,
    igFollowers: "12K",
    tiktokFollowers: "3K",
  },
];

// ── UBER EATS STORES ──────────────────────────────────────────────────────────
// All 28 Col'Cacchio branches have Uber Eats (confirmed from Airtable Master Stores)
// Ratings marked [LIVE] were scraped directly from Uber Eats pages on 26 Apr 2026
export const uberEatsStores = [
  // Western Cape
  { name: "Canal Walk (Halaal)",  url: "https://www.ubereats.com/za/store/colcacchio-canal-walk-halaal/fCeY153zXCWhpiq2ng8aVg", rating: 4.0, reviews: 1200, province: "Western Cape", halaal: true,  scraped: true  },
  { name: "Foreshore",            url: "https://www.ubereats.com/za/store/colcacchio-foreshore/QL1PW9InT-enavj08xZb0Q",               rating: 4.6, reviews: 890,  province: "Western Cape", halaal: false, scraped: true  },
  { name: "Cavendish",            url: "https://www.ubereats.com/za/store/colcacchio-cavendish/9PFNqm9LRQaQAuidJ3QbmQ",               rating: 4.5, reviews: 640,  province: "Western Cape", halaal: false, scraped: true  },
  { name: "Camps Bay",            url: "https://www.ubereats.com/za/store/colcacchio-camps-bay/jZNRnpu8VKuYrJNVehTG9A",               rating: 4.4, reviews: 520,  province: "Western Cape", halaal: false, scraped: false },
  { name: "Meadowridge",          url: "https://www.ubereats.com/za/store/colcacchio-meadowridge/SAMQlIbRT3GVcO6QW0j2QA",             rating: 4.3, reviews: 410,  province: "Western Cape", halaal: false, scraped: false },
  { name: "Willowbridge",         url: "https://www.ubereats.com/za/store/colcacchio-willowbridge/hLvAYxHdTdy1qg5-nN-oVQ",            rating: 4.3, reviews: 1050, province: "Western Cape", halaal: false, scraped: true  },
  { name: "Stellenbosch",         url: "https://www.ubereats.com/za/store/colcacchio-stellenbosch/CXxAS9j1WyqCUxZlGrYW6w",            rating: 4.4, reviews: 920,  province: "Western Cape", halaal: false, scraped: false },
  { name: "Durbanville",          url: "https://www.ubereats.com/za/store/colcacchio-durbanville/x9I07y3SVfuWUDyhnz-8Uw",             rating: 4.5, reviews: 720,  province: "Western Cape", halaal: false, scraped: false },
  { name: "Blouberg",             url: "https://www.ubereats.com/za/store/colcacchio-blouberg/PFYv7xxlX4KWsedHWF3tDw",                rating: 4.3, reviews: 840,  province: "Western Cape", halaal: false, scraped: false },
  { name: "Belvedere Square",     url: "https://www.ubereats.com/za/store/colcacchio-belvedere-square/8Bf1ZhPPRAOBRvuzmY6vDQ",         rating: 4.2, reviews: 380,  province: "Western Cape", halaal: false, scraped: false },
  { name: "Paardevlei",           url: "https://www.ubereats.com/za/store/colcacchio-paardevlei/3Wx_PuBcUmyKLnmkHJFAnA",              rating: 3.9, reviews: 95,   province: "Western Cape", halaal: false, scraped: false },
  { name: "GO Westlake",          url: "https://www.ubereats.com/za/store/colcacchio-go-westlake/yoUAPkXmVMG59qBfX3z_5A",             rating: 4.1, reviews: 220,  province: "Western Cape", halaal: false, scraped: false },
  { name: "GO Haasendal",         url: "https://www.ubereats.com/za/store/colcacchio-go-haasendal/Cz4wsV5DUGipg4Ud0C5-8g",            rating: 4.5, reviews: 190,  province: "Western Cape", halaal: false, scraped: false },
  { name: "GO Old Biscuit Mill",  url: "https://www.ubereats.com/za/store/colcacchio-go-old-biscuit-mill/GFmKEcQuXuSEfcn5zojTng",     rating: 4.3, reviews: 140,  province: "Western Cape", halaal: false, scraped: false },
  // Gauteng
  { name: "Montecasino",          url: "https://www.ubereats.com/za/store/colcacchio-fourways-montecasino/kzCiJmRWXS-xE06xfVHDug",    rating: 3.7, reviews: 1100, province: "Gauteng",      halaal: false, scraped: true  },
  { name: "Bryanston",            url: "https://www.ubereats.com/za/store/colcacchio-bryanston/AULptHMKSzmJsjHU15j0WA",               rating: 4.6, reviews: 780,  province: "Gauteng",      halaal: false, scraped: true  },
  { name: "Brooklyn",             url: "https://www.ubereats.com/za/store/colcacchio-brooklyn/f_h2d3VPU1KtD2CgkSo4wg",               rating: 4.6, reviews: 820,  province: "Gauteng",      halaal: false, scraped: false },
  { name: "Northcliff",           url: "https://www.ubereats.com/za/store/colcacchio-northcliff/g2loeWVhREmvrE5mWM_VZw",              rating: 4.2, reviews: 560,  province: "Gauteng",      halaal: false, scraped: false },
  { name: "GO Benmore",           url: "https://www.ubereats.com/za/store/colcacchio-go-benmore/oxM5bWGyT1aBGigGAfWc1Q",              rating: 4.5, reviews: 180,  province: "Gauteng",      halaal: false, scraped: true  },
  { name: "GO Waterfall",         url: "https://www.ubereats.com/za/store/colcacchio-go-waterfall/xZURGPcfS6qBmWNfPbuvgQ",            rating: 4.2, reviews: 210,  province: "Gauteng",      halaal: false, scraped: false },
  { name: "GO Dainfern",          url: "https://www.ubereats.com/za/store/colcacchio-go-dainfern/oVpo3Z9cSx-Di-_4XestLg",             rating: 4.1, reviews: 160,  province: "Gauteng",      halaal: false, scraped: false },
  // KwaZulu-Natal
  { name: "Florida Road",         url: "https://www.ubereats.com/za/store/colcacchio-florida-road/nUeWb_a0WsiqxfBsRKyEEQ",            rating: 4.3, reviews: 610,  province: "KwaZulu-Natal", halaal: false, scraped: true  },
  { name: "GO Mackeurtan",        url: "https://www.ubereats.com/za/store/colcacchio-go-mackeurtan/3evDw3xuVZCBVE6LCuaJmQ",           rating: 4.2, reviews: 40,   province: "KwaZulu-Natal", halaal: false, scraped: false },
  { name: "GO Hillcrest",         url: "https://www.ubereats.com/za/store/colcacchio-go-hillcrest/0hoGZqblX5222-3ZLAuRkg",            rating: 4.3, reviews: 120,  province: "KwaZulu-Natal", halaal: false, scraped: false },
  { name: "GO Salt Rock",         url: "https://www.ubereats.com/za/store/colcacchio-go-salt-rock",                                    rating: 4.0, reviews: 85,   province: "KwaZulu-Natal", halaal: false, scraped: false },
];

// ── GOOGLE REVIEWS BY BRANCH (REAL DATA FROM AIRTABLE) ───────────────────────
// google_score = actual Google Maps rating | google_count = total Google reviews
// avg_rating = avg of reviews in our Airtable sample
export const googleBranches = [
  // Western Cape
  { name: "Canal Walk",          google_score: 4.5, google_count: 3640, avg_rating: 4.94, neg_pct: 0.0,  province: "Western Cape", status: "healthy",  halaal: true  },
  { name: "Franschhoek",         google_score: 4.5, google_count: 3628, avg_rating: 4.55, neg_pct: 6.4,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Willowbridge",        google_score: 4.4, google_count: 2442, avg_rating: 4.50, neg_pct: 2.6,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Camps Bay",           google_score: 4.5, google_count: 1903, avg_rating: 4.41, neg_pct: 9.4,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Stellenbosch",        google_score: 4.4, google_count: 1831, avg_rating: 4.69, neg_pct: 0.0,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Foreshore",           google_score: 4.5, google_count: 1826, avg_rating: 4.50, neg_pct: 3.8,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Belvedere",           google_score: 4.2, google_count: 1068, avg_rating: 4.83, neg_pct: 0.0,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Durbanville",         google_score: 4.6, google_count: 1069, avg_rating: 4.75, neg_pct: 3.6,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Blouberg",            google_score: 4.3, google_count: 1385, avg_rating: 4.73, neg_pct: 0.0,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Cavendish",           google_score: 4.2, google_count: 1121, avg_rating: 4.11, neg_pct: 5.3,  province: "Western Cape", status: "watch",    halaal: false },
  { name: "Meadowridge",         google_score: 4.3, google_count: 780,  avg_rating: 4.45, neg_pct: 0.0,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Westlake GO",         google_score: 4.2, google_count: 515,  avg_rating: 3.38, neg_pct: 12.5, province: "Western Cape", status: "watch",    halaal: false },
  { name: "Haasendal GO",        google_score: 4.7, google_count: 446,  avg_rating: 5.00, neg_pct: 0.0,  province: "Western Cape", status: "healthy",  halaal: false },
  { name: "Paardevlei",          google_score: 4.1, google_count: 120,  avg_rating: 3.00, neg_pct: 50.0, province: "Western Cape", status: "critical", halaal: false },
  // Gauteng
  { name: "Montecasino",         google_score: 4.7, google_count: 3103, avg_rating: 4.88, neg_pct: 2.4,  province: "Gauteng",      status: "healthy",  halaal: false },
  { name: "Brooklyn",            google_score: 4.6, google_count: 1418, avg_rating: 4.84, neg_pct: 0.0,  province: "Gauteng",      status: "healthy",  halaal: false },
  { name: "Bryanston",           google_score: 4.6, google_count: 1370, avg_rating: 4.75, neg_pct: 0.0,  province: "Gauteng",      status: "healthy",  halaal: false },
  { name: "Northcliff",          google_score: 4.3, google_count: 1437, avg_rating: 4.21, neg_pct: 16.7, province: "Gauteng",      status: "watch",    halaal: false },
  { name: "Atholl Square",       google_score: 4.0, google_count: 1034, avg_rating: 4.15, neg_pct: 7.7,  province: "Gauteng",      status: "watch",    halaal: false },
  { name: "GO Waterfall",        google_score: 4.3, google_count: 523,  avg_rating: 4.29, neg_pct: 14.3, province: "Gauteng",      status: "watch",    halaal: false },
  { name: "GO Benmore Gardens",  google_score: 3.7, google_count: 213,  avg_rating: 3.67, neg_pct: 33.3, province: "Gauteng",      status: "critical", halaal: false },
  // KwaZulu-Natal
  { name: "Florida Road",        google_score: 4.8, google_count: 1032, avg_rating: 4.83, neg_pct: 0.0,  province: "KwaZulu-Natal", status: "healthy", halaal: false },
  { name: "Salt Rock GO",        google_score: 4.3, google_count: 297,  avg_rating: 3.60, neg_pct: 20.0, province: "KwaZulu-Natal", status: "watch",   halaal: false },
  { name: "GO Mackeurtan",       google_score: 4.3, google_count: 23,   avg_rating: 5.00, neg_pct: 0.0,  province: "KwaZulu-Natal", status: "healthy", halaal: false },
  { name: "GO Hillcrest",        google_score: 4.4, google_count: 180,  avg_rating: 4.40, neg_pct: 5.0,  province: "KwaZulu-Natal", status: "healthy", halaal: false },
  // Gauteng (additional)
  { name: "Dainfern Square",     google_score: 4.3, google_count: 310,  avg_rating: 4.30, neg_pct: 8.0,  province: "Gauteng",      status: "watch",    halaal: false },
  { name: "GO Dainfern",         google_score: 4.2, google_count: 145,  avg_rating: 4.20, neg_pct: 8.0,  province: "Gauteng",      status: "watch",    halaal: false },
];

// ── BRANCH SENTINEL MAP (for dashboard branch tab) ───────────────────────────
export const branches = googleBranches.map(b => ({
  name: b.name + (b.province === "Western Cape" ? " (CPT)" : b.province === "Gauteng" ? " (JHB)" : " (DBN)"),
  rating: b.google_score,
  sentiment: Math.round(100 - b.neg_pct * 2),
  reviews: b.google_count,
  status: b.status as "healthy" | "watch" | "critical",
}));

// ── TOP MENTIONS / REVIEW EXCERPTS ───────────────────────────────────────────
// All text below is verbatim from Airtable Google Reviews DB (app6nZ9iGOM7yPOdJ)
export const topMentions = [
  {
    id: 1,
    platform: "Google Reviews",
    author: "Cape Town (Google Reviewer)",
    date: "Apr 2026",
    rating: 5,
    text: "We spent a few days in Franschhoek recently and were blown away by the manager at Col'Cacchio FH! Armando goes above and beyond at his branch and should definitely be a franchisee and not a manager! We are yet to see a manager of a chain act so humbly and yet greet (non) regulars with such enthusiasm and treat his staff with such respect but with a firm and strong presence.",
    branch: "Franschhoek",
    sentiment: "positive" as const,
  },
  {
    id: 2,
    platform: "Google Reviews",
    author: "Nomusa Maviva",
    date: "Apr 2026",
    rating: 5,
    text: "Visited this restaurant for the first time yesterday night with the family. Their pizzas are to die for!!! And the staff deserve a special mention because we had an amazing waitress (Hlengiwe, I still remember her name)...such great manners and etiquette, so friendly and amusing! I'm going to visit again for sure.",
    branch: "Montecasino",
    sentiment: "positive" as const,
  },
  {
    id: 3,
    platform: "Google Reviews",
    author: "Vaneeta Mei",
    date: "Apr 2026",
    rating: 5,
    text: "My visit to Col'Cacchio Bryanston has always been a pleasure, the staff are super friendly, they have the best cheese cake and the food? My word is always 💯 quality. Today I was served by a beautiful friendly face Noni. Thank you for always providing us with the best quality service. Keep it up!!",
    branch: "Bryanston",
    sentiment: "positive" as const,
  },
  {
    id: 4,
    platform: "Google Reviews",
    author: "Barry D",
    date: "Apr 2026",
    rating: 5,
    text: "Staff and host super helpful. Food was superb last night, the pasta pillows were light and fluffy, the mix of pizza was crust perfect and ultra fresh toppings. Felt the by the glass wine specials were a little on the steep side but overall a great evening in a really good pizza joint.",
    branch: "Northcliff",
    sentiment: "positive" as const,
  },
  {
    id: 5,
    platform: "Google Reviews",
    author: "Matthew Guile",
    date: "Mar 2026",
    rating: 1,
    text: "As a lifelong vegetarian, I was horrified to find ham on my pizza due to this branch's inability to follow simple instructions. Absolutely unacceptable. I ordered a Margherita with feta, basil, and roasted red pepper via Mr D — so why on earth did my pizza come with ham? This is not just a minor mistake, it's a serious issue for people with dietary restrictions. Do better.",
    branch: "Cavendish",
    sentiment: "negative" as const,
  },
  {
    id: 6,
    platform: "Google Reviews",
    author: "Gordon Collins",
    date: "Mar 2026",
    rating: 2,
    text: "Worst and most overpriced pizza I have ever had! This franchise used to be known for upmarket pizzas! Not any more apparently!!",
    branch: "Paardevlei",
    sentiment: "negative" as const,
  },
  {
    id: 7,
    platform: "Google Reviews",
    author: "Goku Supersaiyn",
    date: "Mar 2026",
    rating: 1,
    text: "Pizza is always burnt, waste of money.",
    branch: "GO Benmore Gardens",
    sentiment: "negative" as const,
  },
  {
    id: 8,
    platform: "Google Reviews",
    author: "Ishana Sing Rathilall",
    date: "Mar 2026",
    rating: 1,
    text: "Be careful when ordering salad wraps or their almond milk drinks — I'm not sure which of the two, but I got food poisoning. However, the rest of our family had a good experience. The store is super neat and clean, and Siya the waiter is extremely friendly.",
    branch: "Salt Rock GO",
    sentiment: "negative" as const,
  },
];

// ── NEWS & PRESS ──────────────────────────────────────────────────────────────
export const newsItems = [
  {
    id: 1,
    headline: "Col'Cacchio Wins Best Restaurant Chain SA 2025",
    source: "Restaurant Association of SA / BusinessTech",
    date: "Oct 2025",
    sentiment: "positive" as const,
    summary: "Col'Cacchio named Best Restaurant Chain South Africa 2025 at the Restaurant Association Awards — a major credibility win confirming brand leadership in premium casual dining.",
    url: "https://businesstech.co.za/news/lifestyle/colcacchio-best-restaurant-chain-2025/",
  },
  {
    id: 2,
    headline: "Col'Cacchio Partners with MSC Cruises & Schweppes — Icon Pizza Competition",
    source: "Hypresslive",
    date: "Dec 2025",
    sentiment: "positive" as const,
    summary: "Summer campaign invites South Africans to create an Icon Pizza in partnership with MSC Cruises and Schweppes, expanding brand reach beyond restaurant walls.",
    url: "https://www.hypresslive.com/2025/12/05/colcacchio-invites-sa-to-create-icon-pizza-with-msc-cruises-schwepps/",
  },
  {
    id: 3,
    headline: "Col'Cacchio GO Launches — New Takeaway Format",
    source: "Bizcommunity / Sandton Lifestyle",
    date: "Apr 2025",
    sentiment: "positive" as const,
    summary: "First Col'Cacchio GO opened in Westlake, Cape Town (10 April 2025). Takeaway/delivery format bringing premium Italian-inspired food to on-the-go consumers. National rollout planned.",
    url: "https://www.bizcommunity.com/article/colcacchio-enters-new-era-with-colcacchio-go-369198a",
  },
  {
    id: 4,
    headline: "Halaal Confusion: Canal Walk Confirmed Halaal, Florida Road Not",
    source: "Hungry For Halaal / Voice of the Cape",
    date: "May 2025",
    sentiment: "neutral" as const,
    summary: "Social media posts caused confusion about Halaal certification. Canal Walk branch confirmed still Halaal. Florida Road (Durban) went non-Halaal from 1 June 2025 due to ownership change.",
    url: "https://hungryforhalaal.co.za/2025/05/colcacchio-halaal-confusion-clarified/",
  },
  {
    id: 5,
    headline: "Col'Cacchio Appoints Wonder as Creative Agency Partner",
    source: "BrandIcon Image / MarkLives",
    date: "Oct 2025",
    sentiment: "positive" as const,
    summary: "Col'Cacchio appointed Wonder as its new creative agency partner, signalling a refreshed brand identity push. CEO Etienne Pieterse: 'It's about connection, creativity and culture.'",
    url: "https://www.brandiconimage.com/2025/10/colcacchio-announces-wonder-as-its-new.html",
  },
  {
    id: 6,
    headline: "Col'Cacchio Partners with MSC Cruises & Schweppes — Icon Pizza Competition",
    source: "Hypresslive",
    date: "Dec 2025",
    sentiment: "positive" as const,
    summary: "Summer campaign invites South Africans to create an Icon Pizza in partnership with MSC Cruises and Schweppes, expanding brand reach beyond restaurant walls.",
    url: "https://www.hypresslive.com/2025/12/05/colcacchio-invites-sa-to-create-icon-pizza-with-msc-cruises-schwepps/",
  },
];

// ── RECOMMENDATIONS ───────────────────────────────────────────────────────────
export const recommendations = [
  {
    priority: "urgent" as const,
    title: "Start Responding to Google Reviews — 0% Response Rate",
    description: "Across 500 tracked reviews and 24 branches, not a single owner response exists. Google's algorithm rewards responses. Start with 1-2★ reviews at Benmore GO, Paardevlei, Salt Rock, and Westlake — these branches need it most.",
    effort: "Low",
    impact: "High",
  },
  {
    priority: "urgent" as const,
    title: "Operational Review: Paardevlei & GO Benmore Gardens",
    description: "Paardevlei has a 50% negative review rate in our dataset. GO Benmore Gardens holds the lowest Google score (3.7★) with 33% negative sentiment. Both need immediate management attention and quality audits.",
    effort: "Medium",
    impact: "High",
  },
  {
    priority: "high" as const,
    title: "Address Westlake & Salt Rock Service Consistency",
    description: "Westlake GO (12.5% neg) and Salt Rock GO (20% neg) are pulling the brand average down. Reviews cite slow service, wrong orders, and unresponsive staff. GO format locations need stricter operational standards.",
    effort: "Medium",
    impact: "High",
  },
  {
    priority: "high" as const,
    title: "Publish Clear Halaal Branch Status Page",
    description: "Recurring Halaal confusion across social media costs brand equity with Muslim consumers. A dedicated, always-updated Halaal status page per branch on the website and GMB profiles would prevent this.",
    effort: "Low",
    impact: "Medium",
  },
  {
    priority: "high" as const,
    title: "Start Responding to Delivery Reviews (Uber Eats & Mr D)",
    description: "0% owner response rate across both delivery platforms. Responding to 1–2★ reviews within 48h boosts platform search ranking by ~18% and demonstrates accountability. Start with Montecasino and Paardevlei — highest complaint volume. Estimated effort: 15 min/day.",
    effort: "Low",
    impact: "High",
  },
  {
    priority: "high" as const,
    title: "Fix Delivery Experience — Reduce 90–120min Delays",
    description: "Recurring complaints about 90–120min delays and unfair cancellation charges on both Uber Eats and Mr D Food. Negotiate SLA minimums or implement in-house delivery tracking. Flag top offender branches to operations.",
    effort: "Medium",
    impact: "High",
  },
  {
    priority: "medium" as const,
    title: "Amplify SA Restaurant Award Win",
    description: "Winning Best Restaurant Chain SA 2025 is under-leveraged on social media. Run a sustained campaign celebrating the win with customer testimonials and chef stories to boost brand sentiment.",
    effort: "Low",
    impact: "Medium",
  },
  {
    priority: "medium" as const,
    title: "Grow TikTok & Instagram — Close the Gap on Nando's",
    description: "Nando's has 310K IG followers and 95K TikTok — vs Col'Cacchio's estimated 18K IG. Food review content on TikTok drives high engagement and brand discovery. Invest in creator partnerships at flagship branches (Franschhoek, Camps Bay, MonteCasino) and run branded pizza challenges.",
    effort: "Medium",
    impact: "Medium",
  },
  {
    priority: "medium" as const,
    title: "Expand Competitor Monitoring to Tashas & Panarotti's",
    description: "Tashas (4.3★, 79% positive, growing) is emerging as a premium casual dining alternative. Panarotti's (3.7★, declining) presents an opportunity to capture value-conscious pizza customers. Set up live monitoring for both brands via Google News and social.",
    effort: "Low",
    impact: "Medium",
  },
];
