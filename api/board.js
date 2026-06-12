/* The Last Session — leaderboard API (Vercel serverless function, zero dependencies).
   Storage: Upstash Redis over REST. Add the Upstash integration from the Vercel
   Marketplace and it injects KV_REST_API_URL / KV_REST_API_TOKEN automatically
   (plain Upstash env names also work). Set BOARD_KEY yourself — it is the host's
   secret for reading and wiping the board.

   POST   {name,time,q,wrong}  -> keep the best (lowest) time per name; returns {ok,count}
   GET    ?key=BOARD_KEY       -> full sorted standings (host only)
   DELETE ?key=BOARD_KEY       -> wipe the board for a new case week (host only)   */

// Resolve the Upstash REST creds regardless of the prefix the Vercel integration
// applied (e.g. STORAGE_KV_REST_API_URL, UPSTASH_REDIS_REST_URL, or un-prefixed).
function findEnv(re, exclude) {
  for (const k of Object.keys(process.env)) {
    if (re.test(k) && !(exclude && exclude.test(k)) && process.env[k]) return process.env[k];
  }
  return undefined;
}
const KV_URL =
  process.env.KV_REST_API_URL ||
  process.env.UPSTASH_REDIS_REST_URL ||
  findEnv(/(REST_API_URL|REDIS_REST_URL)$/);
const KV_TOKEN =
  process.env.KV_REST_API_TOKEN ||
  process.env.UPSTASH_REDIS_REST_TOKEN ||
  findEnv(/(REST_API_TOKEN|REDIS_REST_TOKEN)$/, /READ_ONLY/);
const KEY = "lastsession:board";

async function redis(cmd) {
  const r = await fetch(KV_URL, {
    method: "POST",
    headers: { Authorization: "Bearer " + KV_TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  if (!r.ok) throw new Error("kv " + r.status);
  return (await r.json()).result;
}

const isHost = (req) => !!process.env.BOARD_KEY && req.query && req.query.key === process.env.BOARD_KEY;

module.exports = async (req, res) => {
  try {
    if (!KV_URL || !KV_TOKEN) return res.status(503).json({ error: "storage not configured" });

    if (req.method === "POST") {
      const b = req.body || {};
      const name = (typeof b.name === "string" ? b.name : "").trim().slice(0, 22);
      const time = Math.round(Number(b.time));
      const q = Math.round(Number(b.q));
      const wrong = Math.round(Number(b.wrong) || 0);
      if (!name || !Number.isFinite(time) || time < 0 || time > 86400 || !Number.isFinite(q) || q < 0 || q > 500)
        return res.status(400).json({ error: "bad entry" });
      const slug = name.toLowerCase().replace(/[^a-z0-9]/g, "_").slice(0, 40) || "anon";
      const prevRaw = await redis(["HGET", KEY, slug]);
      const prev = prevRaw ? JSON.parse(prevRaw) : null;
      if (!prev || time < prev.time)
        await redis(["HSET", KEY, slug, JSON.stringify({ name, time, q, wrong, ts: Date.now() })]);
      const count = await redis(["HLEN", KEY]);
      return res.status(200).json({ ok: true, count });
    }

    if (req.method === "GET") {
      if (!isHost(req)) return res.status(403).json({ error: "the board is sealed" });
      const flat = (await redis(["HGETALL", KEY])) || [];
      const entries = [];
      for (let i = 1; i < flat.length; i += 2) entries.push(JSON.parse(flat[i]));
      entries.sort((a, b) => a.time - b.time || a.q - b.q);
      return res.status(200).json({ entries });
    }

    if (req.method === "DELETE") {
      if (!isHost(req)) return res.status(403).json({ error: "the board is sealed" });
      await redis(["DEL", KEY]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "storage unavailable" });
  }
};
