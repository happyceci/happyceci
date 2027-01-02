// Partition local saves per game account; separate documents never change
// namespaces mid-session, even when another tab signs in to a different account.
export const accountStorageKey = "happyceci.active-account.v1";
let cachedAccount: string | undefined;
export function gameAccountId() {
  if(typeof window === "undefined")return "";
  if(cachedAccount===undefined){
    try {
      const account = localStorage.getItem(accountStorageKey);
      cachedAccount = account && /^[0-9a-f-]{36}$/i.test(account) ? account : "";
    }catch{cachedAccount="";}
  }
  return cachedAccount ?? "";
}
export function gameStorageKey(key: string) {
  const account = gameAccountId();
  return account ? key+".account."+account : key;
}
