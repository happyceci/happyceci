import { SESSION_MS } from "./playerRegistry";
import { ownerPage } from "./ownerPage";
import { ACCOUNT_SESSION_MS, normalizeEmail } from "./accountRegistry";
import { playerLoginPage } from "./playerLoginPage";


type Stub = { fetch(request: Request): Promise<Response> };
export type PlayerBindings = { REQUIRE_EMAIL_LOGIN?: string; PLAYERS?: { idFromName(name: string): unknown; get(id: unknown): Stub }; OWNER_ACCESS_CODE?: string };
const OWNER_HASH = "b99f03fb222aa172e37e75f005bae7f4f90c958594034ec1346655e854b22cfb";
const PLAYER_COOKIE = "__Host-happyceci_player";
const ACCOUNT_COOKIE = "__Host-happyceci_account";
const BROWSER_COOKIE = "__Host-happyceci_auth_browser";
const OWNER_COOKIE = "__Host-happyceci_owner";
const actions = new Set(["list", "grant", "name", "logout", "status", "move-gift"]);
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
  const requireAccount = bindings.REQUIRE_EMAIL_LOGIN === "true";
  if (path === "/login" || path === "/login/" || path === "/account") {
    if(request.method !== "GET")return json({error:"Method not allowed"},405);
    if(path==="/account"){
      const raw=cookieValue(request,ACCOUNT_COOKIE);
      if(!raw||!bindings.PLAYERS)return new Response(null,{status:302,headers:{Location:"/login","Cache-Control":"no-store"}});
      try{
        const stub=bindings.PLAYERS.get(bindings.PLAYERS.idFromName("happyceci-players-v1"));
        const response=await stub.fetch(new Request("https://registry.internal/account/status",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await hash(raw)})}));
        if(!response.ok)return new Response(null,{status:302,headers:{Location:"/login","Cache-Control":"no-store"}});
      }catch{return json({error:"Account temporarily unavailable"},503);}
    }
    return playerLoginPage(randomToken(),path==="/account");
  }
  const isAccount = path.startsWith("/api/account/");
  const gate = path === "/" && request.method === "GET" && requireAccount;
  if (!gate && !isAccount && path !== "/api/player/pulse" && !path.startsWith("/api/owner/")) return;
  if(gate){
    if(!bindings.PLAYERS)return json({error:"Game sign-in temporarily unavailable"},503);
    const token=cookieValue(request,ACCOUNT_COOKIE);
    const owner=cookieValue(request,OWNER_COOKIE);
    const stub=bindings.PLAYERS.get(bindings.PLAYERS.idFromName("happyceci-players-v1"));
    const check=async(action:string,raw:string)=>raw?(await stub.fetch(new Request("https://registry.internal/"+action,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:await hash(raw)})}))).ok:false;
    try{if(await check("account/status",token)||await check("status",owner))return;}
    catch{return json({error:"Game sign-in temporarily unavailable"},503);}
    return new Response(null,{status:302,headers:{Location:"/login","Cache-Control":"no-store"}});
  }
  if (request.method !== "POST") return json({error:"Method not allowed"},405);
  if (request.headers.get("Origin") !== url.origin) return json({error:"Request not allowed"},403);
  const b = await parse(request);
  if (!b) return json({error:"Invalid request"},400);
  if (!bindings.PLAYERS) return json({error:"Player registry unavailable"},503);
  const stub = bindings.PLAYERS.get(bindings.PLAYERS.idFromName("happyceci-players-v1"));
  const call = (action: string, body: Record<string, unknown>) => stub.fetch(new Request("https://registry.internal/" + action, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}));
  try {
    if (isAccount) {
      const action = path.slice("/api/account/".length);
      if(action === "config") {
        const raw = cookieValue(request,ACCOUNT_COOKIE);
        const account = raw ? await call("account/status",{token:await hash(raw)}) : null;
        const data=account?.ok?await account.json() as {id: string}:null;
        return json({enabled:true,required:requireAccount,signedIn:account?.ok??false,accountId:data?.id??null});
      }
      if(action === "logout" || action === "delete"){
        const raw=cookieValue(request,ACCOUNT_COOKIE);
        if(action==="delete"){
          const browser=cookieValue(request,BROWSER_COOKIE)||randomToken();
          if(!raw||typeof b.password!=="string"||b.password.length>128)return json({error:"Enter your game password."},400);
          const result=await call("account/delete",{token:await hash(raw),password:b.password,browserHash:await hash(browser)});
          if(!result.ok)return result;
        }else if(raw)await call("account/logout",{token:await hash(raw)});
        const response=json({ok:true});
        response.headers.append("Set-Cookie",cookie(ACCOUNT_COOKIE,"",0));
        response.headers.append("Set-Cookie",cookie(PLAYER_COOKIE,"",0));
        return response;
      }
      if(action === "register" || action === "login"){
        const email=normalizeEmail(b.email);
        if(!email||typeof b.password!=="string"||[...b.password].length<15||b.password.length>128)return json({error:"Enter a valid email and a new game password with at least 15 characters."},400);
        if(action==="register"&&b.consent!==true)return json({error:"Please read and accept the privacy notice."},400);
        const browser=cookieValue(request,BROWSER_COOKIE)||randomToken();
        const session=randomToken();
        const guest=cookieValue(request,PLAYER_COOKIE);
        const result=await call("account/"+action,{email,password:b.password,consent:b.consent,keepProgress:b.keepProgress,sessionHash:await hash(session),emailHash:await hash(email),browserHash:await hash(browser),guestHash:guest?await hash(guest):"",newPlayerHash:await hash(randomToken())});
        const headers=new Headers(result.headers);
        headers.append("Set-Cookie",cookie(BROWSER_COOKIE,browser,86400*30));
        if(result.ok)headers.append("Set-Cookie",cookie(ACCOUNT_COOKIE,session,ACCOUNT_SESSION_MS/1000));
        return new Response(result.body,{status:result.status,headers});
      }
      return json({error:"Not found"},404);
    }
    if (path === "/api/player/pulse") {
      const previous = cookieValue(request, PLAYER_COOKIE);
      const raw = previous || randomToken();
      const account = cookieValue(request,ACCOUNT_COOKIE);
      const owner = cookieValue(request,OWNER_COOKIE);
      const allowOwner = requireAccount && owner && (await call("status",{token:await hash(owner)})).ok;
      const result = await call("pulse", { token: await hash(raw), accountToken: account?await hash(account):"", requireAccount:requireAccount&&!allowOwner, expectedAccountId:b.expectedAccountId, id: b.id, ack: b.ack,discarded:b.discarded,balance:b.balance });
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
    const result = await call(action,{token:await hash(raw),id:b.id,amount:b.amount,nickname:b.nickname,targetId:b.targetId});
    if (action === "logout") {
      const headers = new Headers(result.headers);
      headers.set("Set-Cookie",cookie(OWNER_COOKIE,"",0));
      return new Response(result.body,{status:result.status,headers});
    }
    return result;
  } catch { return json({error:"Player registry temporarily unavailable"},503); }
}
