import { useEffect, useRef, useState } from "react";
import { bundledTranslation, englishLanguageName, gameLanguages, languageCodes } from "./gameLanguages";

type NativeTranslator = { translate: (text: string) => Promise<string>; destroy?: () => void };
type TranslatorAPI = {
  create: (opts: { sourceLanguage: string; targetLanguage: string; monitor?: (target: EventTarget) => void }) => Promise<NativeTranslator>;
};
type TextRecord = { original: string; rendered: string };
type Phase = "ready" | "loading" | "working" | "limited";
const STORAGE_KEY = "happyceci.language.v1";
const CACHE_KEY = "happyceci.language-cache.v2";
const translatedAttrs = ["aria-label", "aria-description", "title", "alt", "placeholder"];
const skipSelector = "[data-no-translate], script, style, noscript, textarea, input, code, pre";
const needsTranslation = (text: string) => /[A-Za-z]/.test(text) && !/^HAPPY CECI$/i.test(text) && !/^https?:\/\//.test(text);
const normalize = (raw: string) => raw.trim().replace(/\s+/g, " ");
function preserveSpaces(raw: string, translated: string) {
  return (raw.match(/^\s*/)?.[0] ?? "") + translated + (raw.match(/\s*$/)?.[0] ?? "");
}

export function useGameLanguage() {
  const root = useRef<HTMLElement>(null);
  const [code, setCode] = useState("en");
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("ready");
  const [progress, setProgress] = useState(0);
  const selectedRef = useRef("en");
  const epoch = useRef(0);
  const translator = useRef<NativeTranslator | null>(null);
  const cached = useRef(new Map<string, string>());
  const pending = useRef(new Set<string>());
  const inFlight = useRef(new Set<string>());
  const runningEpoch = useRef<number | null>(null);
  const nodeRecords = useRef(new WeakMap<Text, TextRecord>());
  const attrRecords = useRef(new WeakMap<Element, Map<string, TextRecord>>());
  const frame = useRef<number | null>(null);
  const scanRef = useRef<() => void>(() => {});
  const mounted = useRef(false);

  function requestScan() {
    if (!mounted.current || frame.current !== null) return;
    frame.current = window.requestAnimationFrame(() => { frame.current = null; scanRef.current(); });
  }
  function saveCache() {
    try {
      const entries = Array.from(cached.current.entries()).slice(-1600);
      localStorage.setItem(CACHE_KEY, JSON.stringify({ code: selectedRef.current, entries }));
    } catch { /* A full storage quota must not affect game progress. */ }
  }
  function loadCache(lang: string) {
    cached.current = new Map();
    try {
      const data = JSON.parse(localStorage.getItem(CACHE_KEY) ?? "null");
      if (data?.code === lang && Array.isArray(data.entries)) {
        for (const pair of data.entries.slice(-1600)) if (Array.isArray(pair) && typeof pair[0] === "string" && typeof pair[1] === "string") cached.current.set(pair[0], pair[1]);
      }
    } catch { /* Ignore outdated cache. */ }
  }
  async function pump() {
    const engine = translator.current, version = epoch.current;
    if (!engine || runningEpoch.current === version || !pending.current.size) return;
    runningEpoch.current = version;
    setPhase("working");
    let failed = false;
    try {
      while (version === epoch.current && pending.current.size) {
        const batch = Array.from(pending.current).slice(0, 12);
        batch.forEach(key => { pending.current.delete(key); inFlight.current.add(key); });
        let values: string[];
        if (batch.length === 1) values = [await engine.translate(batch[0])];
        else {
          const combined = await engine.translate(batch.join("\n"));
          values = combined.split(/\r?\n/).map(value => value.trim()).filter(Boolean);
          if (values.length !== batch.length || values.some(value => !value)) {
            values = [];
            for (const item of batch) {
              if (version !== epoch.current) return;
              values.push(await engine.translate(item));
            }
          }
        }
        if (version !== epoch.current) return;
        batch.forEach((key, i) => { cached.current.set(key, values[i].trim() || key); inFlight.current.delete(key); });
        saveCache();
        requestScan();
      }
    } catch {
      failed = true;
      if (version === epoch.current) { translator.current = null; pending.current.clear(); inFlight.current.clear(); }
    } finally {
      if (runningEpoch.current === version) runningEpoch.current = null;
      if (version === epoch.current && mounted.current) setPhase(failed ? "limited" : "ready");
    }
  }
  function translateRaw(raw: string): string {
    const lang = selectedRef.current, source = normalize(raw);
    if (lang === "en" || !source || !needsTranslation(source)) return raw;
    const builtIn = bundledTranslation(source, lang);
    if (builtIn) return preserveSpaces(raw, builtIn);
    const translation = cached.current.get(source);
    if (translation !== undefined) return preserveSpaces(raw, translation);
    if (translator.current && !inFlight.current.has(source)) pending.current.add(source);
    return raw;
  }
  scanRef.current = () => {
    const main = root.current;
    if (!main) return;
    const processText = (node: Text) => {
      if (!node.parentElement || node.parentElement.closest(skipSelector)) return;
      const current = node.data;
      const known = nodeRecords.current.get(node);
      const original = known && current === known.rendered ? known.original : current;
      const rendered = translateRaw(original);
      nodeRecords.current.set(node, { original, rendered });
      if (current !== rendered) node.data = rendered;
    };
    const processAttrs = (element: Element) => {
      if (element.closest("[data-no-translate]") || (element.closest(skipSelector) && !element.matches("input, textarea"))) return;
      let records = attrRecords.current.get(element);
      for (const attr of translatedAttrs) {
        const current = element.getAttribute(attr);
        if (current === null) { records?.delete(attr); continue; }
        if (!records) { records = new Map(); attrRecords.current.set(element, records); }
        const known = records.get(attr);
        const original = known && current === known.rendered ? known.original : current;
        const rendered = translateRaw(original);
        records.set(attr, { original, rendered });
        if (current !== rendered) element.setAttribute(attr, rendered);
      }
    };
    const walk = (area: Element) => {
      processAttrs(area);
      const walker = document.createTreeWalker(area, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      let node: Node | null;
      while ((node = walker.nextNode())) {
        if (node.nodeType === Node.TEXT_NODE) processText(node as Text);
        else if (node.nodeType === Node.ELEMENT_NODE) processAttrs(node as Element);
      }
    };
    const hash = window.location.hash.slice(1) || "home";
    const visible = document.getElementById(hash);
    if (visible && main.contains(visible)) walk(visible);
    walk(main);
    void pump();
  };
  async function activate(lang: string, fromClick: boolean) {
    if (!languageCodes.has(lang) || !mounted.current) return;
    const version = ++epoch.current;
    if (selectedRef.current !== lang) { loadCache(lang); }
    selectedRef.current = lang;
    pending.current.clear();
    inFlight.current.clear();
    try { translator.current?.destroy?.(); } catch { /* browser is closing the previous language */ }
    translator.current = null;
    setCode(lang);
    document.documentElement.lang = lang;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch { /* language is still selected for this visit */ }
    requestScan();
    if (lang === "en") { setPhase("ready"); if (fromClick) setOpen(false); return; }
    const api = (window as unknown as { Translator?: TranslatorAPI }).Translator;
    if (!api) { setPhase("limited"); if (fromClick) setOpen(false); return; }
    setProgress(0);
    setPhase("loading");
    try {
      // Creation is initiated directly inside the language button's user gesture.
      const engine = await api.create({ sourceLanguage: "en", targetLanguage: lang, monitor(target) {
        target.addEventListener("downloadprogress", event => {
          if (version !== epoch.current || !mounted.current) return;
          const loaded = (event as ProgressEvent).loaded;
          setProgress(Math.max(0, Math.min(100, Math.round(loaded <= 1 ? loaded * 100 : loaded))));
        });
      } });
      if (version !== epoch.current || !mounted.current) { engine.destroy?.(); return; }
      translator.current = engine;
      setPhase("ready");
      requestScan();
      if (fromClick) setOpen(false);
    } catch {
      if (version === epoch.current && mounted.current) { setPhase("limited"); if (fromClick) setOpen(false); }
    }
  }
  useEffect(() => {
    mounted.current = true;
    const main = root.current;
    if (!main) return;
    const observer = new MutationObserver(requestScan);
    observer.observe(main, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: translatedAttrs });
    window.addEventListener("hashchange", requestScan);
    try {
      const previous = localStorage.getItem(STORAGE_KEY) ?? "en";
      if (previous !== "en" && languageCodes.has(previous)) void activate(previous, false);
    } catch { /* use English */ }
    requestScan();
    return () => {
      mounted.current = false;
      epoch.current++;
      observer.disconnect();
      window.removeEventListener("hashchange", requestScan);
      if (frame.current !== null) { window.cancelAnimationFrame(frame.current); frame.current = null; }
      try { translator.current?.destroy?.(); } catch { /* cleanup */ }
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);
  return { root, code, open, setOpen, phase, progress, choose: (lang: string) => void activate(lang, true) };
}

type LanguageController = ReturnType<typeof useGameLanguage>;
export function LanguageButton({ language }: { language: LanguageController }) {
  return <div className="language-button-wrap">
    <button type="button" className="language-menu-button" onClick={() => language.setOpen(true)} aria-haspopup="dialog">
      <span aria-hidden="true">🌐</span> Languages
    </button>
    {language.phase === "loading" && <small role="status">Loading language… {language.progress}%</small>}
    {language.phase === "working" && <small role="status">Translating…</small>}
    {language.phase === "limited" && language.code !== "en" && <small role="status">Some translations need a browser language pack.</small>}
  </div>;
}
export function LanguageDialog({ language }: { language: LanguageController }) {
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (language.open) { setQuery(""); searchRef.current?.focus(); }
  }, [language.open]);
  if (!language.open) return null;
  const label = (source: string) => bundledTranslation(source, language.code) ?? source;
  const q = query.trim().toLowerCase();
  const matches = gameLanguages.filter(([code, native]) => (native + " " + englishLanguageName(code) + " " + code).toLowerCase().includes(q));
  return <div className="language-shade" data-no-translate onClick={() => language.setOpen(false)}>
    <div className="language-dialog" role="dialog" aria-modal="true" aria-label={label("Choose a language")} onClick={event => event.stopPropagation()}>
      <div className="language-dialog-header"><h2>{label("Choose a language")}</h2><button type="button" className="language-close" aria-label={label("Close")} onClick={() => language.setOpen(false)}>×</button></div>
      <input ref={searchRef} className="language-search" value={query} onChange={event => setQuery(event.target.value)} placeholder={label("Search languages")} aria-label={label("Search languages")} />
      {language.phase === "loading" && <div className="language-status" role="status">{label("Loading language…")} {language.progress}%</div>}
      {language.phase === "limited" && <div className="language-status" role="status">{label("Some translations need a browser language pack.")}</div>}
      <div className="language-list">
        {matches.map(([code, native]) => <button key={code} type="button" className={"language-option" + (code === language.code ? " selected-language" : "")} aria-pressed={code === language.code} onClick={() => language.choose(code)}>
          <strong lang={code}>{native}</strong>{code === language.code && <span aria-hidden="true">✓</span>}
        </button>)}
      </div>
    </div>
  </div>;
}
