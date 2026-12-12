import { createHmac } from "node:crypto";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const { SUPABASE_URL, SUPABASE_SECRET_KEY, GUESTBOOK_SALT } = process.env;
  const fail = status => res.status(status).json({ error: status });
  if (!SUPABASE_URL || !SUPABASE_SECRET_KEY || !GUESTBOOK_SALT) return fail(503);
  const board = req.query.board;
  if (typeof board !== "string" || !/^(guestbook|post:[\p{L}\p{N}_./-]{1,155})$/u.test(board)) return fail(400);
  const headers = { apikey: SUPABASE_SECRET_KEY, "Content-Type": "application/json" };
  if (SUPABASE_SECRET_KEY.startsWith("eyJ")) headers.Authorization = "Bearer " + SUPABASE_SECRET_KEY;
  const api = async (path, body) => {
    const response = await fetch(new URL("/rest/v1/" + path, SUPABASE_URL), {
      method: body ? "POST" : "GET", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) throw Error("Database unavailable");
    return response.json();
  };
  try {
    if (req.method === "GET") {
      const page = Number(req.query.page ?? 0);
      if (!Number.isInteger(page) || page < 0 || page > 10000) return fail(400);
      const params = new URLSearchParams({
        select: "id,nickname,message,created_at,reply,campus_likes(count)",
        approved: "eq.true", board: "eq." + board, order: "created_at.desc,id.desc",
        offset: String(page * 10), limit: "11"
      });
      const rows = await api("campus_notes?" + params);
      return res.status(200).json({more: rows.length > 10, notes: rows.slice(0,10).map(row => ({
        id: row.id, name: row.nickname, text: row.message, date: row.created_at,
        reply: row.reply, likes: row.campus_likes[0]?.count ?? 0
      }))});
    }
    if (req.method !== "POST") return fail(405);
    if (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host) return fail(403);
    if (req.headers["content-type"]?.split(";")[0] !== "application/json") return fail(415);
    const ip = req.headers["x-vercel-forwarded-for"] || req.socket?.remoteAddress;
    if (!ip) return fail(503);
    const visitor = createHmac("sha256", GUESTBOOK_SALT).update(ip).digest("hex");
    const clean = value => typeof value === "string" ? value.trim() : "";
    const nick = clean(req.body?.name), msg = clean(req.body?.text), liked = clean(req.body?.liked);
    if (liked ? !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(liked)
      : !nick || nick.length > 24 || !msg || msg.length > 500) return fail(400);
    const status = await api("rpc/campus_write", { b: board, visitor, nick, msg, liked: liked || null });
    if (status === "limited") return fail(429);
    return res.status(200).json({ status });
  } catch {
    return fail(502);
  }
}
