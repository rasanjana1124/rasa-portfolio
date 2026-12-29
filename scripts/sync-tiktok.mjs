const HANDLE = "rasanjana_sandeeptha";
const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
}

const res = await fetch(`https://www.tiktok.com/@${HANDLE}`, {
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9"
  }
});
const html = await res.text();

const heartMatch = html.match(/"heartCount":(\d+)/);
const followerMatch = html.match(/"followerCount":(\d+)/);
if (!heartMatch || !followerMatch) {
  throw new Error("Could not parse TikTok stats (blocked or layout changed)");
}

const patchRes = await fetch(
  `${SUPABASE_URL}/rest/v1/site_stats?handle=eq.${encodeURIComponent(HANDLE)}`,
  {
    method: "PATCH",
    headers: {
      apikey: SERVICE_KEY,
      Authorization: `Bearer ${SERVICE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=representation"
    },
    body: JSON.stringify({
      likes: Number(heartMatch[1]),
      followers: Number(followerMatch[1]),
      updated_at: new Date().toISOString()
    })
  }
);

if (!patchRes.ok) {
  throw new Error(`Supabase update failed: ${patchRes.status} ${await patchRes.text()}`);
}

const updated = await patchRes.json();
console.log("Updated:", updated);
