import { SESSION_MS } from "./playerRegistry";
import { ownerPage } from "./ownerPage";

type Stub = { fetch(request: Request): Promise<Response> };
export type PlayerBindings = { PLAYERS?: { idFromName(name: string): unknown; get(id: unknown): Stub }; OWNER_ACCESS_CODE?: string };
const OWNER_HASH = "b99f03fb222aa172e37e75f005bae7f4f90c958594034ec1346655e854b22cfb";
const PLAYER_COOKIE = "__Host-happyceci_player";
const OWNER_COOKIE = "__Host-happyceci_owner";
const actions = new Set(["list", "grant", "name", "logout", "status"]);
async function hash(text: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}
function randomToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,"0")).join("");
}
function cookieValue(request: Request, name: string) {
  const value = (request.headers.get("Cookie") || "").split(";").map(s => s.trim()).find(s => s.startsWith(name + "="))?.slice(name.length + 1);
  return value && /^[a-f0-9]{64}$/.test(value) ? value : "";
}
function cookie(name: string, token: string, seconds: number) {
  return name + "=" + token + "; Path=/; Max-Age=" + seconds + "; HttpOnly; Secure; SameSite=Strict";
}
function json(data: unknown, status = 200) {
  return Response.json(data, {status, headers: {"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff"}});
}
function equal(a: string, b: string) {
  let diff = a.length ^ b.length;
  for (let i = 0; i < b.length; i++) diff |= (a.charCodeAt(i) || 0) ^ b.charCodeAt(i);
  return diff === 0;
}
async function parse(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const size = Number(request.headers.get("Content-Length") || 0);
    if (size > 4096 || !request.headers.get("Content-Type")?.startsWith("application/json")) return null;
    const raw = await request.text();
    if (raw.length > 4096) return null;
    const obj = JSON.parse(raw);
    return obj && typeof obj === "object" && !Array.isArray(obj) ? obj : null;
  } catch { return null; }
}
export async function handleOwnerApi(request: Request, bindings: PlayerBindings): Promise<Response | undefined> {
  const url = new URL(request.url);
  const path = url.pathname;
  if (path === "/owner" || path === "/owner/") return request.method === "GET" ? ownerPage(randomToken()) : json({error:"Method not allowed"},405);
  if (path !== "/api/player/pulse" && !path.startsWith("/api/owner/")) return;
  if (request.method !== "POST") return json({error:"Method not allowed"},405);
  if (request.headers.get("Origin") !== url.origin) return json({error:"Request not allowed"},403);
  const b = await parse(request);
  if (!b) return json({error:"Invalid request"},400);
  if (!bindings.PLAYERS) return json({error:"Player registry unavailable"},503);
  const stub = bindings.PLAYERS.get(bindings.PLAYERS.idFromName("happyceci-players-v1"));
  const call = (action: string, body: Record<string, unknown>) => stub.fetch(new Request("https://registry.internal/" + action, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}));
  try {
    if (path === "/api/player/pulse") {
      const previous = cookieValue(request, PLAYER_COOKIE);
      const raw = previous || randomToken();
      const result = await call("pulse", { token: await hash(raw), id: b.id, ack: b.ack });
      const headers = new Headers(result.headers);
      if (result.ok) headers.set("Set-Cookie", cookie(PLAYER_COOKIE, raw, 90 * 86400));
      return new Response(result.body, {status:result.status,headers});
    }
    const action = path.slice("/api/owner/".length);
    if (action === "login") {
      const expected = bindings.OWNER_ACCESS_CODE ? await hash(bindings.OWNER_ACCESS_CODE) : OWNER_HASH;
      if (typeof b.code !== "string" || b.code.length > 256 || !equal(await hash(b.code.trim()), expected)) return json({error:"Incorrect access code"},401);
      const raw = randomToken();
      const result = await call("session", {token:await hash(raw)});
      if (!result.ok) return result;
      const response = json({ok:true});
      response.headers.set("Set-Cookie",cookie(OWNER_COOKIE,raw,SESSION_MS/1000));
      return response;
    }
    if (!actions.has(action)) return json({error:"Not found"},404);
    const raw = cookieValue(request, OWNER_COOKIE);
    if (!raw) return json({error:"Please sign in as owner"},401);
    const result = await call(action,{token:await hash(raw),id:b.id,amount:b.amount,nickname:b.nickname});
    if (action === "logout") {
      const headers = new Headers(result.headers);
      headers.set("Set-Cookie",cookie(OWNER_COOKIE,"",0));
      return new Response(result.body,{status:result.status,headers});
    }
    return result;
  } catch { return json({error:"Player registry temporarily unavailable"},503); }
}
