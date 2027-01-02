import { pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";
import { Buffer } from "node:buffer";
import type { Sql } from "./playerRegistry";

export const ACCOUNT_SESSION_MS = 30 * 24 * 60 * 60 * 1000;
const tokenPattern = /^[a-f0-9]{64}$/;
export const normalizeEmail = (value: unknown) => typeof value === "string" && value.trim().length <= 254 && /^[^\s@<>,";]+@[^\s@<>,";]+\.[^\s@<>,";]+$/.test(value.trim()) ? value.trim().toLowerCase() : "";
const validToken = (value: unknown): value is string => typeof value === "string" && tokenPattern.test(value);
const json = (data: unknown, status = 200) => Response.json(data, {status,headers:{"Cache-Control":"no-store"}});
function passwordHash(password: string, salt: string) {
  // Slow, salted password hashing inside the Durable Object, not the edge Worker.
  return pbkdf2Sync(password, Buffer.from(salt,"hex"),600000,32,"sha256");
}
function safePassword(password: unknown): password is string {
  return typeof password==="string" && [...password].length >= 15 && password.length <= 128 && !/^\s*$/.test(password);
}
export class AccountRegistry {
  constructor(private sql: Sql) {
    sql.exec("CREATE TABLE IF NOT EXISTS accounts (email TEXT PRIMARY KEY, player_id TEXT UNIQUE NOT NULL, password_salt TEXT NOT NULL, password_hash TEXT NOT NULL, created INTEGER NOT NULL)");
    sql.exec("CREATE TABLE IF NOT EXISTS account_sessions (token_hash TEXT PRIMARY KEY, player_id TEXT NOT NULL, expires INTEGER NOT NULL)");
    sql.exec("CREATE INDEX IF NOT EXISTS account_sessions_expiry ON account_sessions(expires)");
    sql.exec("CREATE TABLE IF NOT EXISTS auth_limits (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL)");
  }
  private one(query: string, ...args: (string | number | null)[]) {return Array.from(this.sql.exec(query,...args))[0];}
  private prune(now: number) {
    this.sql.exec("DELETE FROM account_sessions WHERE expires<=?",now);
    this.sql.exec("DELETE FROM auth_limits WHERE expires<=?",now);
  }
  // Rate limits bound password attempts without retaining visitors' IP addresses.
  private limit(key: string, max: number, window: number, now: number) {
    const row=this.one("SELECT count,expires FROM auth_limits WHERE key=?",key);
    if(row&&Number(row.expires)>now) {
      if(Number(row.count)>=max) return false;
      this.sql.exec("UPDATE auth_limits SET count=count+1 WHERE key=?",key);
    } else {
      this.sql.exec("INSERT INTO auth_limits(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=1,expires=excluded.expires",key,now+window);
    }
    return true;
  }
  playerForToken(token: unknown, now=Date.now()) {
    return validToken(token) ? this.one("SELECT a.player_id AS id FROM account_sessions s JOIN accounts a ON a.player_id=s.player_id WHERE s.token_hash=? AND s.expires>?",token,now)?.id as string | undefined : undefined;
  }
  private session(id:string,token:string,now:number,linkedGuest:boolean) {
    // A single active session per email prevents different devices from claiming the same gift.
    this.sql.exec("DELETE FROM account_sessions WHERE player_id=?",id);
    this.sql.exec("INSERT INTO account_sessions(token_hash,player_id,expires) VALUES(?,?,?)",token,id,now+ACCOUNT_SESSION_MS);
    this.sql.exec("UPDATE players SET last_seen=? WHERE id=?",now,id);
    return json({id,linkedGuest});
  }
  async handle(action: string,b: Record<string,unknown>) {
    const now=Date.now();
    this.prune(now);
    if(action==="/account/register" || action==="/account/login") {
      const email=normalizeEmail(b.email);
      if(!email||!safePassword(b.password)||!validToken(b.sessionHash)||!validToken(b.emailHash)||!validToken(b.browserHash))return json({error:"Enter a valid email and a game password with at least 15 characters."},400);
      if(action==="/account/register" && b.consent!==true)return json({error:"Please read and accept the privacy notice."},400);
      if(!this.limit("email:"+b.emailHash,8,600000,now)||!this.limit("browser:"+b.browserHash,15,600000,now)||!this.limit("global-auth",90,60000,now))return json({error:"Too many attempts. Wait a few minutes and try again."},429);
      const account=this.one("SELECT player_id,password_salt,password_hash FROM accounts WHERE email=?",email);
      if(action==="/account/login"){
        // Do comparable hashing work whether or not the email is registered.
        const salt=account?String(account.password_salt):"00000000000000000000000000000000";
        const actual=passwordHash(b.password,salt);
        const expected=account?Buffer.from(String(account.password_hash),"hex"):Buffer.alloc(32);
        const correct=expected.length===actual.length&&timingSafeEqual(actual,expected);
        if(!account||!correct)return json({error:"Email or game password is incorrect."},401);
        return this.session(String(account.player_id),b.sessionHash,now,false);
      }
      // Never overwrite an existing email account or disclose its password.
      if(account)return json({error:"Could not create an account. If you have one already, sign in instead."},409);
      if(!validToken(b.newPlayerHash)) return json({error:"Could not create a player."},400);
      const salt=randomBytes(16).toString("hex");
      const digest=passwordHash(b.password,salt).toString("hex");
      const guest=b.keepProgress===true&&validToken(b.guestHash)?this.one("SELECT p.id FROM players p LEFT JOIN accounts a ON a.player_id=p.id WHERE p.token_hash=? AND a.player_id IS NULL",b.guestHash):undefined;
      const id=guest?String(guest.id):crypto.randomUUID();
      if(!guest)this.sql.exec("INSERT INTO players(token_hash,id,last_seen) VALUES(?,?,?)",b.newPlayerHash,id,now);
      this.sql.exec("INSERT INTO accounts(email,player_id,password_salt,password_hash,created) VALUES(?,?,?,?,?)",email,id,salt,digest,now);
      return this.session(id,b.sessionHash,now,Boolean(guest));
    }
    if(action==="/account/status") {
      const id=this.playerForToken(b.token,now);
      return id?json({id}):json({error:"Please sign in."},401);
    }
    if(action==="/account/delete"){
      const id=this.playerForToken(b.token,now);
      if(!id||!safePassword(b.password)||!validToken(b.browserHash))return json({error:"Sign in and enter your game password."},401);
      if(!this.limit("delete:"+id,5,600000,now))return json({error:"Too many attempts. Try again later."},429);
      const account=this.one("SELECT password_salt,password_hash FROM accounts WHERE player_id=?",id);
      if(!account)return json({error:"Account not found."},404);
      const actual=passwordHash(b.password,String(account.password_salt));
      const expected=Buffer.from(String(account.password_hash),"hex");
      if(expected.length!==actual.length||!timingSafeEqual(actual,expected))return json({error:"Incorrect game password."},401);
      this.sql.exec("DELETE FROM account_sessions WHERE player_id=?",id);
      this.sql.exec("DELETE FROM accounts WHERE player_id=?",id);
      this.sql.exec("DELETE FROM players WHERE id=?",id);
      return json({ok:true});
    }
    if(action==="/account/logout"){
      if(validToken(b.token))this.sql.exec("DELETE FROM account_sessions WHERE token_hash=?",b.token);
      return json({ok:true});
    }
    return json({error:"Not found"},404);
  }
}
