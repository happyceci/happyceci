// Player emails, when registered, are visible only to the signed-in owner.
import { AccountRegistry } from "./accountRegistry";
export type Sql = { exec(query: string, ...args: (string | number | null)[]): Iterable<Record<string, unknown>> };
const DAY = 86400000;
const LIMIT = 9000;
export const SESSION_MS = 12 * 60 * 60 * 1000;
const tokenPattern = /^[a-f0-9]{64}$/;
function json(value: unknown, status = 200) {
  return Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
}
export class Registry {
  private accounts: AccountRegistry;
  constructor(private sql: Sql) {
    sql.exec("CREATE TABLE IF NOT EXISTS players (token_hash TEXT PRIMARY KEY, id TEXT UNIQUE NOT NULL, nickname TEXT NOT NULL DEFAULT '', last_seen INTEGER NOT NULL, total_sent INTEGER NOT NULL DEFAULT 0, credited INTEGER NOT NULL DEFAULT 0)");
    sql.exec("CREATE INDEX IF NOT EXISTS players_seen ON players(last_seen)");
    sql.exec("CREATE TABLE IF NOT EXISTS owner_sessions (token_hash TEXT PRIMARY KEY, expires INTEGER NOT NULL)");
    this.accounts = new AccountRegistry(sql);
  }
  private one(query: string, ...args: (string | number | null)[]) {
    return Array.from(this.sql.exec(query, ...args))[0];
  }
  private prune(now: number) {
    this.sql.exec("DELETE FROM players WHERE last_seen < ? AND total_sent = credited AND id NOT IN (SELECT player_id FROM accounts)", now - 30 * DAY);
    this.sql.exec("DELETE FROM players WHERE last_seen < ? AND id NOT IN (SELECT player_id FROM accounts)", now - 90 * DAY);
    this.sql.exec("DELETE FROM owner_sessions WHERE expires <= ?", now);
  }
  async fetch(request: Request) {
    const action = new URL(request.url).pathname;
    const b = await request.json() as Record<string, unknown>;
    if(action.startsWith("/account/")) return this.accounts.handle(action,b);
    const now = Date.now();
    const token = typeof b.token === "string" && tokenPattern.test(b.token) ? b.token : "";
    if (action === "/pulse") {
      const accountId = this.accounts.playerForToken(b.accountToken,now);
      if(b.requireAccount && !accountId) return json({error:"Please sign in."},401);
      if(!accountId&&!token) return json({error:"Invalid session"},401);
      let player = accountId ? this.one("SELECT id,total_sent,credited FROM players WHERE id=?",accountId) : this.one("SELECT p.id,p.total_sent,p.credited FROM players p LEFT JOIN accounts a ON p.id=a.player_id WHERE p.token_hash=? AND a.player_id IS NULL", token);
      if (!player) {
        if(accountId||this.one("SELECT id FROM players WHERE token_hash=?",token)) return json({error:"Please sign in."},401);
        this.prune(now);
        this.sql.exec("INSERT INTO players(token_hash,id,last_seen) VALUES(?,?,?)", token, crypto.randomUUID(), now);
        player = this.one("SELECT id,total_sent,credited FROM players WHERE token_hash = ?", token);
      }
      const ack = Number.isSafeInteger(b.ack) && b.id === player.id ? Math.max(Number(player.credited), Math.min(Number(player.total_sent), Number(b.ack))) : Number(player.credited);
      this.sql.exec("UPDATE players SET last_seen=?, credited=? WHERE id=?", now, ack, String(player.id));
      // The player's own response NEVER contains the owner-only nickname.
      return json({ id: player.id, totalSent: player.total_sent, credited: ack });
    }
    if (!token) return json({ error: "Invalid session" }, 401);
    if (action === "/session") {
      this.prune(now);
      this.sql.exec("INSERT INTO owner_sessions(token_hash,expires) VALUES(?,?)", token, now + SESSION_MS);
      return json({ ok: true });
    }
    if (!this.one("SELECT token_hash FROM owner_sessions WHERE token_hash=? AND expires>?", token, now)) return json({ error: "Please sign in as owner" }, 401);
    if (action === "/status") return json({ ok: true });
    if (action === "/logout") {
      this.sql.exec("DELETE FROM owner_sessions WHERE token_hash=?", token);
      return json({ ok: true });
    }
    if (action === "/list") {
      this.prune(now);
      const players = Array.from(this.sql.exec("SELECT p.id,p.nickname,p.last_seen AS lastSeen,(p.total_sent-p.credited) AS pending,a.email FROM players p LEFT JOIN accounts a ON a.player_id=p.id ORDER BY (a.email IS NOT NULL) DESC,p.last_seen DESC LIMIT 1000"));
      return json({ players, now });
    }
    if (action === "/name" || action === "/grant") {
      if (typeof b.id !== "string") return json({ error: "Choose a player" }, 400);
      const player = this.one("SELECT id,total_sent,credited FROM players WHERE id=?", b.id);
      if (!player) return json({ error: "Player not found" }, 404);
      if (action === "/name") {
        if (typeof b.nickname !== "string" || [...b.nickname.trim()].length > 40) return json({ error: "Use a nickname of 40 characters or fewer" }, 400);
        this.sql.exec("UPDATE players SET nickname=? WHERE id=?", b.nickname.trim(), b.id);
      } else {
        if (typeof b.amount !== "number" || !Number.isSafeInteger(b.amount) || b.amount < 1 || b.amount > LIMIT) return json({ error: "Send 1–9000 game coins" }, 400);
        if (Number(player.total_sent) - Number(player.credited) + b.amount > LIMIT) return json({ error: "That player already has too many coins waiting" }, 409);
        this.sql.exec("UPDATE players SET total_sent=total_sent+? WHERE id=?", b.amount, b.id);
      }
      return json({ ok: true });
    }
    return json({ error: "Not found" }, 404);
  }
}
