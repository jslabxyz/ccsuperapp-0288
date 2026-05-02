import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Auto-sign-in with service account
let _authed = false;
export async function ensureAuth() {
  if (_authed) return;
  const { data } = await supabase.auth.getSession();
  if (data.session) { _authed = true; return; }
  await supabase.auth.signInWithPassword({
    email: import.meta.env.VITE_SUPABASE_EMAIL as string,
    password: import.meta.env.VITE_SUPABASE_PASSWORD as string,
  });
  _authed = true;
}

// ── Types ─────────────────────────────────────────────────────────────────────
export interface Store {
  id: string;
  name: string;
  slug: string;
  store_group: string;
  cuisine: string;
  rating: number;
  rating_count: number;
  telephone: string | null;
  address: string | null;
  price_range: string | null;
  store_url: string | null;
  item_count: number;
  uber_eats_url: string | null;
  created_at: string;
}

export interface MenuItem {
  id: string;
  store_id: string;
  category: string;
  name: string;
  description: string | null;
  price: number;
  currency: string;
  deep_link: string | null;
  created_at: string;
}

export interface Promotion {
  id: string;
  promo_id: string;
  month: string;
  week: string;
  start_date: string;
  end_date: string;
  theme: string[];
  store_group: string;
  offer_type: string;
  messaging: string;
  mechanic: string;
  recommended_items: string[];
  audience: string | null;
  funding_split: string | null;
  status: string | null;
  rationale: string | null;
  priority: string | null;
  marketing_approval: string | null;
  operations_approval: string | null;
  created_at: string;
}

export interface GoogleReview {
  id: string;
  review_id: string;
  place_id: string;
  store_id: string | null;
  reviewer_name: string;
  reviewer_photo_url: string | null;
  reviewer_review_count: number;
  is_local_guide: boolean;
  stars: number;
  text: string | null;
  published_at: string | null;
  likes_count: number;
  response_text: string | null;
  response_at: string | null;
  detailed_food: number | null;
  detailed_service: number | null;
  detailed_atmosphere: number | null;
  review_url: string | null;
  created_at: string;
}
