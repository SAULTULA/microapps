const SUPABASE_URL = 'https://jshouysznquecykcyblw.supabase.co';
const SUPABASE_KEY = 'sb_publishable_YOcg2PmPSzVcAY1hxGgp4g_zvMqUxve';

const HEADERS = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  'Content-Type': 'application/json',
};

export async function sbGet(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: HEADERS });
  if (!res.ok) return null;
  return res.json();
}

export async function sbPost(table, body, upsert = false) {
  const headers = upsert
    ? { ...HEADERS, Prefer: 'resolution=merge-duplicates' }
    : HEADERS;
  return fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
}

export async function sbPatch(path, body) {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: 'PATCH',
    headers: HEADERS,
    body: JSON.stringify(body),
  });
}

export async function sbDelete(path) {
  return fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: 'DELETE',
    headers: HEADERS,
  });
}
