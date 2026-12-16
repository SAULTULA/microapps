import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://jshouysznquecykcyblw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_YOcg2PmPSzVcAY1hxGgp4g_zvMqUxve';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export async function sbGet(table, query = {}) {
  let q = supabase.from(table).select('*');
  if (query.eq) q = q.eq(query.eq[0], query.eq[1]);
  if (query.order) q = q.order(query.order[0], { ascending: query.order[1] ?? false });
  const { data } = await q;
  return data;
}

export async function sbPost(table, body, upsert = false) {
  if (upsert) {
    return supabase.from(table).upsert(body);
  }
  return supabase.from(table).insert(body);
}

export async function sbDelete(table, col, val) {
  return supabase.from(table).delete().eq(col, val);
}
