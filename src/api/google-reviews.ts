import { Hono } from 'hono';

const app = new Hono();

interface AirtableRecord {
  id: string;
  fields: Record<string, unknown>;
  createdTime?: string;
}

async function fetchPageViaConnector(): Promise<AirtableRecord[]> {
  const props: Record<string, unknown> = {
    baseId: 'app6nZ9iGOM7yPOdJ',
    tableId: 'tblPQfkfLCKWEzrNi',
    maxRecords: 100,
    sort: '[{"field":"Created","direction":"desc"}]',
  };

  // Use Bun.spawn (available in Bun runtime)
  const proc = Bun.spawn(
    ['connector', 'run', 'airtable_oauth', 'airtable_oauth-list-records', JSON.stringify(props)],
    { stdout: 'pipe', stderr: 'pipe' }
  );

  const stdout = await new Response(proc.stdout).text();
  await proc.exited;

  if (proc.exitCode !== 0) {
    const stderr = await new Response(proc.stderr).text();
    console.error('Connector error:', stderr.slice(0, 300));
    return [];
  }

  try {
    const parsed = JSON.parse(stdout);
    if (Array.isArray(parsed)) return parsed;
    if (parsed?.records) return parsed.records;
    return [];
  } catch {
    console.error('Parse error:', stdout.slice(0, 200));
    return [];
  }
}

async function fetchAllReviews(): Promise<AirtableRecord[]> {
  return fetchPageViaConnector();
}

// In-memory cache: 10 min TTL
let cache: { ts: number; data: unknown } | null = null;

function buildPayload(records: AirtableRecord[]) {
  const reviews = records.map((r) => {
    const f = r.fields;
    const stars = Number(f.stars) || 0;
    const text =
      ((f.text as string) || (f.textTranslated as string) || '').trim();
    const responseText = ((f.responseFromOwnerText as string) || '').trim();
    const hasResponse = responseText.length > 0;
    const sentiment =
      (f['Sentiment Category'] as string) ||
      (stars >= 4 ? 'Positive' : stars <= 2 ? 'Negative' : 'Neutral');

    return {
      id: r.id,
      restaurant: (f['Restaurant Name'] as string) || 'Unknown',
      reviewer: (f.reviewerName as string) || 'Anonymous',
      stars,
      text,
      publishedAt: (f.publishedAt as string) || null,
      createdAt: (f.Created as string) || r.createdTime || null,
      sentiment,
      hasResponse,
      responseText: hasResponse ? responseText : null,
      responseDate: (f.responseFromOwnerDate as string) || null,
      isLocalGuide: !!(f.isLocalGuide as boolean),
      reviewerReviewCount: Number(f.reviewerNumberOfReviews) || 0,
      url: (f.reviewUrl as string) || (f.url as string) || null,
    };
  });

  const total = reviews.length;
  const withResponse = reviews.filter((r) => r.hasResponse).length;
  const avgStars =
    total > 0 ? reviews.reduce((s, r) => s + r.stars, 0) / total : 0;
  const byStar = [1, 2, 3, 4, 5].map((s) => ({
    stars: s,
    count: reviews.filter((r) => r.stars === s).length,
  }));
  const bySentiment = {
    positive: reviews.filter((r) => r.sentiment === 'Positive').length,
    neutral: reviews.filter((r) => r.sentiment === 'Neutral').length,
    negative: reviews.filter((r) => r.sentiment === 'Negative').length,
  };

  const byRestaurantMap: Record<string, { count: number; sum: number; neg: number }> = {};
  for (const rev of reviews) {
    if (!byRestaurantMap[rev.restaurant])
      byRestaurantMap[rev.restaurant] = { count: 0, sum: 0, neg: 0 };
    byRestaurantMap[rev.restaurant].count++;
    byRestaurantMap[rev.restaurant].sum += rev.stars;
    if (rev.stars <= 2) byRestaurantMap[rev.restaurant].neg++;
  }

  return {
    reviews,
    stats: {
      total,
      withResponse,
      responseRate: Math.round((withResponse / (total || 1)) * 100),
      avgStars: Math.round(avgStars * 10) / 10,
      byStar,
      bySentiment,
      byRestaurant: Object.entries(byRestaurantMap)
        .map(([name, d]) => ({
          name,
          count: d.count,
          avg: Math.round((d.sum / d.count) * 10) / 10,
          negPct: Math.round((d.neg / d.count) * 100),
        }))
        .sort((a, b) => b.count - a.count),
    },
  };
}

app.get('/', async (c) => {
  try {
    const now = Date.now();
    if (cache && now - cache.ts < 10 * 60 * 1000) {
      return c.json(cache.data);
    }

    const records = await fetchAllReviews();
    const payload = buildPayload(records);
    cache = { ts: now, data: payload };
    return c.json(payload);
  } catch (err) {
    console.error('google-reviews error:', err);
    return c.json({ error: String(err), reviews: [], stats: {} }, 500);
  }
});

export default app;
