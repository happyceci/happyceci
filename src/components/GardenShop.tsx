import { useEffect, useRef, useState, type CSSProperties } from "react";
import { catalog, hasGarden, hasBloom, shopItem, purchaseBlock, repeatable, MAX_COINS, STAR_VALUE, MATURE, PET_MATURE, DRAGON_HELP_INTERVAL, gardenDragons, petInfo, availableFood, cravingInfo, cravings, isHungry, decorationsPlaced, managedItem, GARDEN_PROTECTION_PRICE, WOLF_WARNING_MS, WOLF_MIN_WAIT_MS, WOLF_MAX_WAIT_MS, messInfo, localGardenDay, type ManageAction, type ManageTarget, type ShopItem, type Economy, type ActionResult, type DragonWork } from "./shopEconomy";

type Buy = (id: string) => ActionResult;
type Use = (id: string, target?: number) => ActionResult;
type Manage = (target: ManageTarget, action: ManageAction) => ActionResult;
type Restore = (target: ManageTarget) => ActionResult;
const TAP_WINDOW = 420;
type PendingTap = { key: string; time: number; timer?: number; single?: () => void };
function useDoubleTap() {
  const pending = useRef<PendingTap | null>(null);
  useEffect(() => {
    const cancel = () => { if (pending.current?.timer) window.clearTimeout(pending.current.timer); pending.current = null; };
    window.addEventListener("hashchange", cancel);
    return () => { cancel(); window.removeEventListener("hashchange", cancel); };
  }, []);
  return (key: string, single: () => void, double: () => void, defer = false) => {
    const prev = pending.current;
    const time = Date.now();
    if (prev?.key === key && time - prev.time <= TAP_WINDOW) {
      if (prev.timer) window.clearTimeout(prev.timer);
      pending.current = null;
      double();
      return;
    }
    if (prev?.timer) { window.clearTimeout(prev.timer); prev.single?.(); }
    const next: PendingTap = { key, time };
    pending.current = next;
    if (!defer) single();
    else {
      next.single = single;
      next.timer = window.setTimeout(() => {
        if (pending.current === next) { pending.current = null; single(); }
      }, TAP_WINDOW);
    }
  };
}
function useManageMenu(economy: Economy, manage: Manage) {
  const [target, setTarget] = useState<ManageTarget | null>(null);
  const [error, setError] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const info = target && managedItem(economy, target);
  function open(value: ManageTarget) { setError(""); setTarget(value); }
  function close() { setTarget(null); setError(""); }
  useEffect(() => {
    if (!target) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialogRef.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus();
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "Tab") {
        const controls = dialogRef.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
        if (!controls?.length) { event.preventDefault(); return; }
        if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls[controls.length - 1].focus(); }
        else if (!event.shiftKey && document.activeElement === controls[controls.length - 1]) { event.preventDefault(); controls[0].focus(); }
      }
    };
    document.addEventListener("keydown", key);
    window.addEventListener("hashchange", close);
    return () => { document.removeEventListener("keydown", key); window.removeEventListener("hashchange", close); if (previous?.isConnected) previous.focus(); };
  }, [target]);
  function act(action: ManageAction) {
    if (!target) return;
    const result = manage(target, action);
    if (result.ok) close(); else setError(result.message);
  }
  const dialog = info && <div className="manage-shade" onClick={close}>
    <div ref={dialogRef} className="manage-dialog" role="dialog" aria-modal="true" aria-label={"Manage " + info.name} onClick={event => event.stopPropagation()}>
      <h2>{info.name}</h2>
      {target?.kind === "item" && target.id === "birdhouse" && !info.stored && <p>All birds will fly away.</p>}
      {target?.kind === "item" && target.id === "garden" && <p>Your plants, animals and tools will stay safe.</p>}
      <div className="manage-actions">
        <button type="button" className="care-follow" disabled={info.stored} onClick={() => act("take")}>Take away</button>
        <button type="button" className="plant-sale" disabled={!!info.saleBlocked || economy.coins + info.price > MAX_COINS} onClick={() => act("sale")}>Sale <span>{coin} {info.price}</span></button>
      </div>
      {info.stored && <p>Already put away in your bag.</p>}
      {info.saleBlocked && <p>{info.saleBlocked}</p>}
      {economy.coins + info.price > MAX_COINS && <p>Your wallet is full.</p>}
      {error && <p role="status">{error}</p>}
    </div>
  </div>;
  return { open, dialog };
}
const coin = "🪙";
export function CoinBalance({ amount }: { amount: number }) {
  return <div className="coin-wallet" aria-label={amount + " coins out of " + MAX_COINS}>
    <div className="coin-amount"><span aria-hidden="true">{coin}</span> {amount}</div>
    <div className="coin-track" aria-hidden="true"><div style={{ width: amount / MAX_COINS * 100 + "%" }} /></div>
  </div>;
}
export function ExchangeControls({ economy, stars, exchange }: { economy: Economy; stars: number; exchange: () => ActionResult }) {
  const [message, setMessage] = useState("");
  return <div className="game-economy-controls">
    <CoinBalance amount={economy.coins} />
    <button type="button" className="exchange-button" onClick={() => setMessage(exchange().message)} title={"1 prize star = " + STAR_VALUE + " coins"}>
      <span>⭐ {stars}</span><span>Exchange stars</span>
    </button>
    {message && <div className="exchange-message" role="status">{message}</div>}
  </div>;
}
// Full-body artwork is shared by the shop, garden, and every following pet.
function PetArt({ kind, grown = false, name = "", flying = false }: { kind: string; grown?: boolean; name?: string; flying?: boolean }) {
  const src = "/pets/" + kind + (grown ? "-adult" : "-baby") + ".webp";
  if (kind === "bird" && flying) return <span className={"pet-art animated-bird-art" + (grown ? " adult-bird-art" : "")}>
    <img className="bird-base" src={src} alt={name} draggable={false} />
    <img className="bird-flapping-wing" src={src} alt="" aria-hidden="true" draggable={false} />
  </span>;
  return <img className="pet-art" src={src} alt={name} draggable={false} />;
}
export function ShopPet({ economy }: { economy: Economy }) {
  const pet = petInfo(economy, economy.activePet);
  return pet && !economy.companionPet ? <span className="shop-pet-companion" role="img" aria-label={pet.name}><PetArt kind={pet.animalKind} grown={pet.grown} /></span> : null;
}
function useHungerClock(enabled: boolean) {
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [enabled]);
  return now;
}
function petLabel(e: Economy, pet: NonNullable<ReturnType<typeof petInfo>>) {
  const siblings = e.animals.filter(a => a.kind === pet.animalKind);
  return siblings.length > 1 ? pet.name + " #" + (siblings.findIndex(a => a.id === pet.id) + 1) : pet.name;
}
export function GardenFollower({ economy, clear, snack, release, manage }: { economy: Economy; clear: () => ActionResult; snack: (id: string) => ActionResult; release: (id: string) => ActionResult; manage: Manage }) {
  const tap = useDoubleTap();
  const management = useManageMenu(economy, manage);
  const pet = petInfo(economy, economy.companionPet);
  const [open, setOpen] = useState(false);
  const [flash, setFlash] = useState(0);
  const [snackError, setSnackError] = useState("");
  const [departing, setDeparting] = useState<{ grown: boolean } | null>(null);
  const petMenu = useRef<HTMLElement>(null);
  const now = useHungerClock(!!pet);
  useEffect(() => {
    if (!flash) return;
    const timer = window.setTimeout(() => setFlash(0), 3000);
    return () => window.clearTimeout(timer);
  }, [flash]);
  useEffect(() => {
    setOpen(false);
    setSnackError("");
    setFlash(0);
  }, [pet?.id]);
  useEffect(() => {
    if (!open) return;
    function close() { setOpen(false); setSnackError(""); }
    function onOutside(event: PointerEvent) {
      const menu = petMenu.current;
      if (menu && !event.composedPath().includes(menu)) close();
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("pointerdown", onOutside, true);
    document.addEventListener("keydown", onEscape);
    window.addEventListener("hashchange", close);
    return () => {
      document.removeEventListener("pointerdown", onOutside, true);
      document.removeEventListener("keydown", onEscape);
      window.removeEventListener("hashchange", close);
    };
  }, [open]);
  useEffect(() => {
    if (!departing) return;
    const timer = window.setTimeout(() => setDeparting(null), 1500);
    return () => window.clearTimeout(timer);
  }, [departing]);
  const departingBird = departing && <div className="departing-companion-bird" role="status" aria-label="Your bird flew away"><PetArt kind="bird" grown={departing.grown} flying /></div>;
  if (!pet) return departingBird;
  const hungry = isHungry(pet, now);
  const wanted = cravingInfo(pet.craving);
  const foodCount = availableFood(economy, wanted.id);
  function feedNow() {
    if (!pet) return;
    const result = snack(pet.id);
    if (result.ok) { setSnackError(""); setFlash(n => n + 1); setOpen(false); }
    else { setSnackError(result.message); setOpen(true); }
  }
  return <><aside ref={petMenu} className={"saved-pet garden-following-pet" + (pet.animalKind === "bird" ? " flying-companion" : "")} aria-label="Your animal companion">
    {hungry && !open && <button type="button" className="pet-hunger-bubble" aria-label={"Feed " + pet.name + " " + wanted.article} onClick={feedNow}>{wanted.icon}</button>}
    {flash > 0 && <span key={flash} className="pet-feed-feedback" role="status" aria-label="Pet fed, plus one">+1</span>}
    <button type="button" className="saved-pet-toggle garden-following-toggle" aria-label={"My pet: " + pet.name} aria-expanded={open} aria-controls={open ? "garden-follower-actions" : undefined} onClick={() => tap(pet.id, () => { setSnackError(""); setOpen(value => !value); }, () => { setOpen(false); management.open({ kind: "pet", id: pet.id, following: true }); })} title="Double tap to manage">
      <PetArt kind={pet.animalKind} grown={pet.grown} name={pet.name} flying />
    </button>
    {open && <div id="garden-follower-actions" className="saved-pet-actions garden-following-actions">
      {hungry ? <button type="button" className="care-feed-button" onClick={feedNow}>{wanted.icon} Feed pet ({foodCount})</button> : <span className="pet-full-label">Pet is full!</span>}
      {snackError && <span className="pet-full-label" role="status">{snackError}</span>}
      <button className="return-pet-button" type="button" onClick={() => {
        const result = clear();
        if (result.ok) {
          setOpen(false);
          setFlash(0);
          window.location.hash = hasGarden(economy) ? "#my-garden" : "#animal-shop";
        }
      }}>Return to garden</button>
      {pet.animalKind === "bird" && <button type="button" className="release-bird-button" onClick={() => {
        const result = release(pet.id);
        if (result.ok) { setDeparting({ grown: pet.grown }); setOpen(false); setFlash(0); }
        else setSnackError(result.message);
      }}>Let bird fly away</button>}
    </div>}
  </aside>{departingBird}{management.dialog}</>;
}
const tabs = [
  { id: "all", name: "All" }, { id: "garden", name: "Garden" }, { id: "pet", name: "Pets" },
  { id: "plant", name: "Plants" }, { id: "pot", name: "Pots" }, { id: "tools", name: "Tools" }, { id: "decor", name: "Decorations" },
];
function inTab(item: ShopItem, tab: string) {
  return tab === "all" || tab === item.kind || (tab === "tools" && ["can", "supply", "tool"].includes(item.kind));
}
function activeItem(e: Economy, item: ShopItem) {
  return [e.activePet, e.activeCan, ...decorationsPlaced(e)].includes(item.id);
}
function ShopIcon({ item }: { item: ShopItem }) {
  if (item.kind === "pet") return <span className="shop-item-icon"><PetArt kind={item.id} /></span>;
  if (item.id === "birdhouse") return <span className="shop-item-icon"><img className="birdhouse-shop-art" src="/pets/birdhouse.webp" alt="" draggable={false} /></span>;
  if (item.kind === "pot") return <span aria-hidden="true" className="shop-pot-sample" style={{ "--pot-color": item.color } as CSSProperties} />;
  return <span className="shop-item-icon" aria-hidden="true">{item.icon}</span>;
}
export function ShopScene({ economy, buy, use, manage }: { economy: Economy; buy: Buy; use: Use; manage: Manage }) {
  const tap = useDoubleTap();
  const management = useManageMenu(economy, (target, action) => { const result = manage(target, action); show(result); return result; });
  const [tab, setTab] = useState("all");
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  function show(result: ActionResult) { setMessage(result.message); setMessageOk(result.ok); }
  return <section id="animal-shop" className="shop-stage" aria-label="Animal shop">
    <div className="shop-top">
      <a className="back-button" href="#animal-games">← Go back</a>
      <CoinBalance amount={economy.coins} />
    </div>
    <div className="shop-welcome">
      <img src="/shop-duck.webp" alt="A friendly yellow duck shopkeeper wearing a green apron" />
      <div className="shop-bubble"><h1>Duck's Shop</h1><p>Quack! Welcome to my shop!</p>
        {(!hasGarden(economy) && economy.owned.garden) ? <p>Restore your garden whenever you like.</p> : !hasGarden(economy) ? <p>Buy a garden to start growing plants.</p> : !hasBloom(economy) ? <p>Water your first flower until it glows to unlock garden goodies!</p> : <p>Your garden is blooming! Look at my new goodies.</p>}
      </div>
      {hasGarden(economy) && <a className="shop-visit" href="#my-garden">🏡 My garden</a>}
    </div>
    <div className="shop-tabs" aria-label="Shop categories">
      {tabs.map(t => <button type="button" key={t.id} aria-pressed={tab === t.id} className={tab === t.id ? "shop-tab active" : "shop-tab"} onClick={() => setTab(t.id)}>{t.name}</button>)}
    </div>
    {message && <div className={"shop-message" + (messageOk ? "" : " shop-message-error")} role="status">{message}</div>}
    <div className="shop-grid">
      {catalog.filter(i => inTab(i, tab)).map(item => {
        const owned = economy.owned[item.id] || 0;
        const blocked = purchaseBlock(economy, item);
        const newest = item.kind === "pet" ? economy.animals.filter(p => p.kind === item.id).at(-1) : undefined;
        const active = item.kind === "pet" ? !!newest && economy.companionPet === newest.id : activeItem(economy, item);
        const unaffordable = economy.coins < item.price;
        const manageOwned = () => management.open(item.kind === "pet" && newest ? { kind: "pet", id: newest.id } : { kind: "item", id: item.id });
        return <article key={item.id} onClick={event => { if (owned && event.target instanceof Element && !event.target.closest("button, a")) tap(item.id, () => {}, manageOwned); }} className={"shop-card rarity-" + item.rarity.toLowerCase() + (unaffordable && (!owned || repeatable(item)) ? " shop-card-unaffordable" : "")}>
          <span className="rarity-tag">{item.rarity}</span>
          {owned > 0 ? <button type="button" className="shop-owned-icon" title="Double tap to manage" aria-label={"Manage owned " + item.name + " (double tap)"} onClick={() => tap(item.id, () => {}, manageOwned)}><ShopIcon item={item} /></button> : <ShopIcon item={item} />}
          <h2>{item.name}</h2>
          <p>{item.description}</p>
          <div className="shop-price"><span aria-hidden="true">{coin}</span> {item.price}</div>
          {owned > 0 && repeatable(item) && <span className="shop-stock">{item.kind === "pet" ? "Owned: " : "In bag: "}{owned}</span>}
          {(!owned || repeatable(item)) && <button className="shop-buy" type="button" disabled={!!blocked} onClick={() => show(buy(item.id))} aria-label={"Buy " + item.name + " for " + item.price + " coins"}>{blocked || "Buy"}</button>}
          {owned > 0 && item.kind === "garden" && (hasGarden(economy) ? <a className="shop-use" href="#my-garden">Visit garden</a> : <button className="shop-use" type="button" onClick={() => show(use("garden"))}>Restore garden</button>)}
          {owned > 0 && ["pet", "can", "decor"].includes(item.kind) && <button type="button" className="shop-use" disabled={active} onClick={() => show(use(item.id))}>{active ? (item.kind === "pet" ? "Following you" : "Using") : item.kind === "pet" ? "Use as pet" : "Use"}</button>}
          {owned > 0 && item.kind === "pet" && hasGarden(economy) && <a className="shop-use" href="#my-garden">Visit animals</a>}
          {owned > 0 && ["plant", "pot", "supply", "tool"].includes(item.kind) && <a className="shop-use" href="#my-garden">Use in garden</a>}
        </article>;
      })}
    </div>
    {management.dialog}
  </section>;
}
function BirdhouseHabitat({ adopt, openManage, show }: { adopt: () => ActionResult; openManage: () => void; show: (result: ActionResult) => void }) {
  const tap = useDoubleTap();
  const [selected, setSelected] = useState<number | null>(null);
  const [visiting, setVisiting] = useState<number | null>(null);
  useEffect(() => {
    if (visiting === null) return;
    const timer = window.setTimeout(() => setVisiting(null), 5000);
    return () => window.clearTimeout(timer);
  }, [visiting]);
  return <div className="birdhouse-habitat" aria-label="Wooden birdhouse with visiting birds">
    <div className="birdhouse-sky" aria-label="Birds flying and landing near the birdhouse">
      {[0, 1, 2].map(i => visiting !== i && <button key={i} className={"bird-visitor bird-visitor-" + i} type="button" aria-label={"Select visiting bird " + (i + 1)} aria-pressed={selected === i} onClick={() => setSelected(value => value === i ? null : i)}>
        <PetArt kind="bird" grown={i === 1} flying />
      </button>)}
    </div>
    <div className="birdhouse-structure">
      <button className="birdhouse-tap" type="button" aria-label="Wooden birdhouse (double tap to manage)" title="Double tap to manage"
        onClick={() => tap("birdhouse", () => setSelected(null), openManage)}>
        <img className="wooden-birdhouse" src="/pets/birdhouse.webp" alt="" draggable={false} />
      </button>
      <div className="birdhouse-controls">
        {selected === null ? <span>Tap a bird to make it your pet</span> : <button type="button" className="care-follow" onClick={() => {
          const result = adopt(); show(result);
          if (result.ok) { setVisiting(selected); setSelected(null); }
        }}>Take as pet</button>}
      </div>
    </div>
  </div>;
}
// Only time spent on the visible garden page can trigger a visit. Leaving the
// page, hiding the tab or strengthening the fence cancels the pending visit.
function useWolfWarning(enabled: boolean, resolve: () => void) {
  const [inGarden, setInGarden] = useState(false);
  const [warning, setWarning] = useState(false);
  const latest = useRef(resolve);
  latest.current = resolve;
  useEffect(() => {
    function sync() { setInGarden(window.location.hash === "#my-garden" && !document.hidden); }
    sync();
    window.addEventListener("hashchange", sync);
    document.addEventListener("visibilitychange", sync);
    return () => { window.removeEventListener("hashchange", sync); document.removeEventListener("visibilitychange", sync); };
  }, []);
  useEffect(() => {
    if (!enabled || !inGarden) { setWarning(false); return; }
    let timer: number | undefined;
    let cancelled = false;
    const stillHere = () => !cancelled && window.location.hash === "#my-garden" && !document.hidden;
    function schedule() {
      const delay = WOLF_MIN_WAIT_MS + Math.random() * (WOLF_MAX_WAIT_MS - WOLF_MIN_WAIT_MS);
      timer = window.setTimeout(() => {
        if (!stillHere()) return;
        setWarning(true);
        timer = window.setTimeout(() => {
          if (!stillHere()) return;
          setWarning(false);
          latest.current();
          schedule();
        }, WOLF_WARNING_MS);
      }, delay);
    }
    schedule();
    return () => { cancelled = true; if (timer !== undefined) window.clearTimeout(timer); };
  }, [enabled, inGarden]);
  return enabled && inGarden && warning;
}
// Garden scenes stay mounted on other game pages, so both the timer and
// action double-check that the player is actually in the visible garden.
function useDragonHelper(enabled: boolean, help: (previousDragonId?: string, previousPlantId?: number) => DragonWork | null) {
  const [work, setWork] = useState<DragonWork | null>(null);
  const latest = useRef(help);
  const previous = useRef<{ dragonId?: string; plantId?: number }>({});
  latest.current = help;
  useEffect(() => {
    let timer: number | undefined;
    let clearWork: number | undefined;
    const here = () => enabled && window.location.hash === "#my-garden" && !document.hidden;
    function stop() {
      if (timer !== undefined) window.clearInterval(timer);
      if (clearWork !== undefined) window.clearTimeout(clearWork);
      timer = undefined;
      clearWork = undefined;
    }
    function tick() {
      if (!here()) { stop(); setWork(null); return; }
      const next = latest.current(previous.current.dragonId, previous.current.plantId);
      if (!next) return;
      previous.current = { dragonId: next.dragonId, plantId: next.plantId };
      setWork(next);
      if (clearWork !== undefined) window.clearTimeout(clearWork);
      clearWork = window.setTimeout(() => setWork(null), 3000);
    }
    function sync() {
      stop();
      setWork(null);
      if (here()) timer = window.setInterval(tick, DRAGON_HELP_INTERVAL);
    }
    sync();
    window.addEventListener("hashchange", sync);
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", sync);
    return () => {
      stop();
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", sync);
    };
  }, [enabled]);
  return work;
}
type GardenActions = {
  economy: Economy; use: Use; manage: Manage; restore: Restore; water: (id: number) => ActionResult; fortify: () => ActionResult; inspect: () => ActionResult; repair: () => ActionResult; wolf: () => ActionResult; clean: (id: number) => ActionResult;
  helpDragon: (previousDragonId?: string, previousPlantId?: number) => DragonWork | null;
  adoptBird: () => ActionResult; releaseBird: (id: string) => ActionResult; harvest: (id: number) => ActionResult;
  feed: (id: string, food: string) => ActionResult; choose: (id: string) => ActionResult; snack: (id: string) => ActionResult; clear: () => ActionResult;
};
export function GardenScene({ economy, use, manage, restore, water, fortify, inspect, repair, wolf, clean, adoptBird, releaseBird, harvest, feed, choose, snack, clear, helpDragon }: GardenActions) {
  const tap = useDoubleTap();
  const management = useManageMenu(economy, (target, action) => {
    const change = () => manage(target, action);
    const result = target.kind === "item" && target.id === "birdhouse" ? sendFlockAway(change) : change();
    show(result);
    if (result.ok) { setSelected(null); setSelectedAnimal(null); setFedAnimal(null); }
    return result;
  });
  const [selected, setSelected] = useState<number | null>(null);
  const [selectedAnimal, setSelectedAnimal] = useState<string | null>(null);
  const [selectedMess, setSelectedMess] = useState<number | null>(null);
  const dirtySpots = economy.gardenMess ?? [];
  const hasGrownDragon = gardenDragons(economy).length > 0;
  const dragonWork = useDragonHelper(hasGrownDragon, helpDragon);
  const [today, setToday] = useState("");
  useEffect(() => {
    const updateDay = () => setToday(localGardenDay());
    updateDay();
    const id = window.setInterval(updateDay, 30_000);
    return () => window.clearInterval(id);
  }, []);
  const fenceChecked = !!today && economy.fenceCheckedDay === today && !economy.fenceNeedsCheck;
  const visibleHoles = fenceChecked ? economy.fenceHoles ?? 0 : 0;
  const wolfWarning = useWolfWarning(hasGarden(economy), () => {
    const result = wolf();
    show(result);
    if (result.ok) { setSelectedAnimal(null); setFedAnimal(null); setFeedFlash(0); setSelectedMess(null); }
  });
  const [feedFlash, setFeedFlash] = useState(0);
  const [fedAnimal, setFedAnimal] = useState<string | null>(null);
  const [releasedBird, setReleasedBird] = useState<{ grown: boolean } | null>(null);
  const [departingFlock, setDepartingFlock] = useState<boolean[]>([]);
  const now = useHungerClock(economy.animals.length > 0);
  useEffect(() => {
    if (!feedFlash) return;
    const timeout = window.setTimeout(() => setFeedFlash(0), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedFlash]);
  useEffect(() => {
    if (!releasedBird) return;
    const timer = window.setTimeout(() => setReleasedBird(null), 1500);
    return () => window.clearTimeout(timer);
  }, [releasedBird]);
  useEffect(() => {
    if (!departingFlock.length) return;
    const timer = window.setTimeout(() => setDepartingFlock([]), 2300);
    return () => window.clearTimeout(timer);
  }, [departingFlock]);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const [watered, setWatered] = useState<number | null>(null);
  const [waterCount, setWaterCount] = useState(0);
  const visiblePlants = economy.plants.filter(p => !p.stored);
  const storedPlants = economy.plants.filter(p => p.stored);
  const storedPets = economy.animals.filter(p => p.stored);
  const current = visiblePlants.find(p => p.id === selected) ?? visiblePlants[0];
  const decors = decorationsPlaced(economy).map(id => shopItem(id)!);
  const hasBirdhouse = decors.some(item => item.id === "birdhouse");
  const pets = economy.animals.filter(p => !p.stored).map(p => petInfo(economy, p.id)!);
  const birds = pets.filter(pet => pet.animalKind === "bird");
  const walkingPets = pets.filter(pet => pet.animalKind !== "bird");
  const visitorLanes = hasBirdhouse ? 1 : 0;
  const birdLanes = Math.ceil(birds.length / 3);
  const skyLanes = Math.max(1, visitorLanes + birdLanes);
  const hasSkyBirds = visitorLanes > 0 || birdLanes > 0 || !!releasedBird || departingFlock.length > 0;
  const animal = petInfo(economy, selectedAnimal);
  const wanted = animal ? cravingInfo(animal.craving) : null;
  const foods = catalog.filter(item => item.food && availableFood(economy, item.id) > 0);
  const bag = catalog.filter(item => economy.owned[item.id] && ["plant", "pot", "supply", "tool", "can", "decor"].includes(item.kind));
  function show(result: ActionResult) { setMessage(result.message); setMessageOk(result.ok); }
  function sendFlockAway(action: () => ActionResult) {
    const result = action();
    if (result.ok && hasBirdhouse) {
      setDepartingFlock([false, true, false, ...birds.map(bird => bird.grown)]);
      if (animal?.animalKind === "bird") setSelectedAnimal(null);
      setFedAnimal(null);
      setFeedFlash(0);
    }
    return result;
  }
  function useGardenItem(id: string, target?: number) {
    return use(id, target);
  }
  function feedSnackNow(id: string) {
    const result = snack(id); show(result);
    if (result.ok) { setFedAnimal(id); setFeedFlash(i => i + 1); }
  }
  function renderPet(pet: NonNullable<ReturnType<typeof petInfo>>, index: number, flying = false) {
    const craving = cravingInfo(pet.craving);
    return <div key={pet.id}
      className={"garden-pet-walker garden-animal-walker" + (flying ? " garden-flying-bird" : "") + (selectedAnimal === pet.id ? " animal-selected" : "")}
      style={{ "--lane": Math.floor(index / 3), "--delay": "-" + index * 5.6 + "s", "--grown-scale": pet.grown ? (flying ? 1.05 : 1.35) : 0.84 + pet.growth * (flying ? 0.10 : 0.14) } as CSSProperties}>
      <button className="garden-animal-tap" type="button" aria-label={"Select " + petLabel(economy, pet)} aria-pressed={selectedAnimal === pet.id}
        title="Double tap to manage" onClick={() => tap("pet:" + pet.id, () => { setSelectedAnimal(selectedAnimal === pet.id ? null : pet.id); setSelected(null); }, () => { setSelectedAnimal(pet.id); management.open({ kind: "pet", id: pet.id }); })}>
        {!flying && <span className="garden-pet-shadow" aria-hidden="true" />}
        <span className="garden-pet-steps" aria-hidden="true"><span className="garden-animal-body"><PetArt kind={pet.animalKind} grown={pet.grown} flying={flying} /></span></span>
      </button>
      {isHungry(pet, now) && <button className="garden-hunger-bubble" type="button" aria-label={"Feed " + petLabel(economy, pet) + " " + craving.article} onClick={() => feedSnackNow(pet.id)}>{craving.icon}</button>}
      {dragonWork?.dragonId === pet.id && <span className="garden-animal-plus" style={{ color: "#096c86", textShadow: "0 1px 3px white", pointerEvents: "none" }} aria-hidden="true">{dragonWork.icon}</span>}
      {fedAnimal === pet.id && feedFlash > 0 && <span key={feedFlash} className="garden-animal-plus" aria-hidden="true">+1</span>}
    </div>;
  }
  return <section id="my-garden" className="my-garden-stage" aria-label="My garden">
    <div className="shop-top">
      <a className="back-button" href="#game-selection">← Go back</a>
      <CoinBalance amount={economy.coins} />
    </div>
    <div className="my-garden-heading"><div><h1>My garden</h1>
      <p>{!hasGarden(economy) ? "Your garden is waiting for you!" : hasBloom(economy) ? "Double tap plants, pots, animals or items to take away or sell them." : "Water your first plant three times until it glows."}</p></div>
      <a className="shop-visit" href="#animal-shop">🦆 Shop</a>
    </div>
    {hasGarden(economy) && <div className={"garden-protection-bar" + (wolfWarning ? " wolf-warning-bar" : "")}>
      <div className="garden-protection-status" role={wolfWarning ? "alert" : "status"}>
        {wolfWarning ? <><strong>🐺 A wolf is coming!</strong><span>{economy.gardenFortified ? "The wolf can enter through a hole! Check and repair your fence." : "Strengthen your garden to keep it out."}</span></> :
          economy.gardenFortified ? <><strong>{fenceChecked ? visibleHoles ? "Fence has holes" : "🛡️ Fence is strong" : "🛡️ Check your fence"}</strong><span>{fenceChecked ? visibleHoles ? "A wolf can get in through a hole. Repair every hole!" : "Checked today. Check again after a wolf visit." : "Check for holes every day and after each wolf visit."}</span></> :
          <><strong>Protect your animals</strong><span>A wolf sometimes visits an unprotected garden.</span></>}
      </div>
      {economy.gardenFortified ? <div className="fence-care-actions">
        <button className="strengthen-garden" type="button" onClick={() => show(inspect())}>Check for holes</button>
        {visibleHoles > 0 && <button className="repair-fence" type="button" onClick={() => show(repair())}>Repair hole ({visibleHoles})</button>}
      </div> : <button className="strengthen-garden" type="button" disabled={economy.coins < GARDEN_PROTECTION_PRICE} onClick={() => show(fortify())}>
        <span>Make garden stronger</span><span>{coin} {GARDEN_PROTECTION_PRICE}</span>
      </button>}
    </div>}
    {!hasGarden(economy) ? <div className="garden-locked"><span>🏡</span><h2>{economy.owned.garden ? "Your garden is put away" : "Buy your garden for " + coin + " 300"}</h2>{economy.owned.garden ? <button className="shop-use" type="button" onClick={() => show(use("garden"))}>Restore garden</button> : <a className="shop-use" href="#animal-shop">Go to shop</a>}</div> : <>
      {hasGrownDragon && <div role="status" style={{ margin: "10px 0", padding: "8px 12px", borderRadius: 14, background: "#e8f8d9", color: "#275d32", fontWeight: 700, textAlign: "center" }}>{dragonWork ? dragonWork.icon + " " + dragonWork.message : "🐉 Your grown dragon is helping in the garden!"}</div>}
      <div className={"garden-landscape" + (economy.gardenFortified ? " fortified-garden" : "") + (hasSkyBirds ? " has-sky-birds" : "") + (visitorLanes ? " with-birdhouse" : "")} style={{ "--sky-lanes": skyLanes, "--visitor-lanes": visitorLanes, "--owned-bird-lanes": birdLanes } as CSSProperties}>
        <div className="garden-sky" aria-hidden="true"><span>☁️</span><span>☀️</span><span>☁️</span></div>
        <div className="garden-fence" aria-hidden="true">{Array.from({ length: visibleHoles }, (_, i) => <span className="fence-hole" key={i} style={{ left: (18 + i * 28) + "%" }} />)}</div>
        {wolfWarning && <div className="wolf-visit" role="img" aria-label="A gray wolf is approaching the garden">
          <img src="/pets/wolf.webp" className="wolf-sprite" alt="" draggable={false} />
        </div>}
        {birds.length > 0 && <div className="owned-bird-sky" aria-label={visitorLanes ? "Your birds flying and landing near the birdhouse" : "Your birds flying in the sky"}>{birds.map((pet, index) => renderPet(pet, index, true))}</div>}
        {releasedBird && <div className="garden-departing-bird" role="status" aria-label="Your bird flew away"><PetArt kind="bird" grown={releasedBird.grown} flying /></div>}
        {departingFlock.length > 0 && <div className="departing-flock" role="status" aria-label="All the birds are flying away">{departingFlock.map((grown, i) => <span key={i} className="flock-bird" style={{ "--flock-x": (12 + (i * 23) % 68) + "%", "--flock-delay": Math.min(i * 0.12, 0.65) + "s", "--flock-y": (25 + (i * 13) % 45) + "px" } as CSSProperties}><PetArt kind="bird" grown={grown} flying /></span>)}</div>}
        {hasBirdhouse && <BirdhouseHabitat adopt={adoptBird} openManage={() => management.open({ kind: "item", id: "birdhouse" })} show={show} />}
        {decors.some(item => item.id !== "birdhouse") && <div className="placed-garden-decorations">
          {decors.filter(item => item.id !== "birdhouse").map(decor => <button key={decor.id} type="button" className="garden-decoration manage-decoration" aria-label={decor.name + " (double tap to manage)"} onClick={() => tap("decor:" + decor.id, () => {}, () => management.open({ kind: "item", id: decor.id }))}>{decor.icon}</button>)}
        </div>}
        <div className="garden-plants">
          {visiblePlants.map(plant => {
            const item = shopItem(plant.kind);
            const grown = plant.growth >= MATURE;
            return <article key={plant.id} className={"garden-plant" + (current?.id === plant.id ? " selected" : "") + (grown ? " plant-grown" : "")}>
              <button type="button" className="plant-select" aria-pressed={selected === plant.id} aria-label={"Select " + item?.name + " " + plant.id} title="Double tap to manage" onClick={event => {
                const isPot = !!plant.pot && event.target instanceof Element && !!event.target.closest(".garden-pot");
                tap((isPot ? "pot:" : "plant:") + plant.id, () => { setSelected(selected === plant.id ? null : plant.id); setSelectedAnimal(null); }, () => {
                  setSelected(plant.id); management.open({ kind: isPot ? "pot" : "plant", id: plant.id });
                });
              }}>
                <span className="plant-display">
                  {grown && <span className="plant-sparkles" aria-hidden="true">✦ <span>✧</span> ✦</span>}
                  {dragonWork?.plantId === plant.id && (dragonWork.action === "water" ? <span className="water-drops" aria-hidden="true">💧 💧 💧</span> : <span className="water-drops" aria-hidden="true">{dragonWork.icon} +1</span>)}
                  {watered === plant.id && dragonWork?.plantId !== plant.id && <span className="water-drops" key={waterCount} aria-hidden="true">💧 💧 💧</span>}
                  <span className={"plant-emoji plant-growth-" + plant.growth} aria-hidden="true">{plant.growth === 0 ? "🌱" : plant.growth === 1 ? "🌿" : item?.icon}</span>
                  <span className="garden-pot" style={{ "--pot-color": shopItem(plant.pot)?.color ?? "#b87950" } as CSSProperties} aria-hidden="true"/>
                </span>
                <strong>{item?.name}</strong>
                <span className="growth-dots" aria-label={plant.growth + " of " + MATURE + " growth steps"}>{[1, 2, 3].map(i => <span key={i} className={plant.growth >= i ? "filled" : ""} />)}</span>
              </button>
              <button type="button" className="water-button" disabled={grown} aria-label={"Water " + item?.name + " " + plant.id} onClick={() => { setSelected(plant.id); setSelectedAnimal(null); const r = water(plant.id); show(r); if (r.ok) { setWatered(plant.id); setWaterCount(i => i + 1); } }}>{grown ? "✨ Grown!" : "💧 Water"}</button>
              {selected === plant.id && <div className="garden-plant-actions">
                {item?.food && <button type="button" className="plant-harvest" disabled={!grown} onClick={() => show(harvest(plant.id))}>Harvest {item.icon}</button>}
                {!grown && <small>Grow first</small>}

              </div>}
            </article>;
          })}
        </div>
        {visiblePlants.length === 0 && <p className="garden-empty">Your garden has room for new plants!</p>}
        {dirtySpots.length > 0 && <div className="garden-mess-area" aria-label="Dirty spots in the garden">
          {dirtySpots.map(mess => <div key={mess.id} className={"garden-mess-spot mess-" + mess.kind + (selectedMess === mess.id ? " mess-selected" : "")}>
            <button type="button" className="mess-tap" aria-label={messInfo[mess.kind].name + " " + mess.id} aria-expanded={selectedMess === mess.id} onClick={() => { setSelectedMess(mess.id); setSelected(null); setSelectedAnimal(null); }}>
              {mess.kind === "mud" ? <span className="mud-pawprints" aria-hidden="true">🐾</span> : <span aria-hidden="true">{messInfo[mess.kind].icon}</span>}
            </button>
            {selectedMess === mess.id && <button type="button" className="clean-mess" onClick={() => {
              const result = clean(mess.id); show(result); if (result.ok) setSelectedMess(null);
            }}>Clean</button>}
          </div>)}
        </div>}
        {walkingPets.length > 0 && <div className="garden-pet-path garden-animal-path" style={{ "--lanes": Math.ceil(walkingPets.length / 3) } as CSSProperties} aria-label="Animals in your garden">
          {walkingPets.map((pet, index) => renderPet(pet, index))}
        </div>}
        {animal && <div className="garden-animal-care">
          <div className="garden-care-header"><span className="care-animal-icon" aria-hidden="true"><PetArt kind={animal.animalKind} grown={animal.grown} /></span><div>
            <h2>{petLabel(economy, animal)}</h2>
            <div className="care-growth">{animal.grown ? "✨ Fully grown!" : "Growth: " + animal.growth + " / " + PET_MATURE}</div>
          </div><button className="care-close" type="button" aria-label="Close animal controls" onClick={() => setSelectedAnimal(null)}>×</button></div>
          {animal.animalKind === "dragon" && animal.grown && <p>Helps water plants and harvest food while you are in the garden.</p>}
          <div className="care-feed">
            {isHungry(animal, now) && wanted && <button className="care-feed-button" type="button" onClick={() => feedSnackNow(animal.id)}>{wanted.icon} Feed hungry pet ({availableFood(economy, wanted.id)})</button>}
            {!animal.grown && (foods.length ? foods.filter(food => !isHungry(animal, now) || food.id !== animal.craving).map(food => <button key={food.id} className="care-feed-button" type="button" onClick={() => { const result = feed(animal.id, food.id); show(result); if (result.ok) { setFedAnimal(animal.id); setFeedFlash(i => i + 1); } }}>Grow with {food.icon} {food.name} <span>×{availableFood(economy, food.id)}</span></button>) :
              <p>Grow strawberries, carrots, corn or apples to help your animal grow bigger.</p>)}
          </div>
          <div className="care-actions">
            {economy.companionPet === animal.id ? <button type="button" className="care-follow" onClick={() => show(clear())}>Return to garden</button> : <button type="button" className="care-follow" onClick={() => show(choose(animal.id))}>Use as pet</button>}
            {animal.animalKind === "bird" && <button type="button" className="release-bird-button" onClick={() => {
              const result = releaseBird(animal.id); show(result);
              if (result.ok) { setReleasedBird({ grown: animal.grown }); setSelectedAnimal(null); setFedAnimal(null); setFeedFlash(0); }
            }}>Let bird fly away</button>}
          </div>

        </div>}
      </div>
      {message && <div role="status" className={"shop-message" + (messageOk ? "" : " shop-message-error")}>{message}</div>}
      <div className="garden-bag">
        <div className="garden-bag-header"><h2>My garden bag</h2>{economy.activeCan ? <button type="button" className="garden-can-manage" title="Double tap to manage" onClick={() => tap("can:" + economy.activeCan, () => {}, () => management.open({ kind: "item", id: economy.activeCan! }))}>💧 {shopItem(economy.activeCan)?.name}</button> : <span>💧 Basic watering can</span>}</div>
        <p>Tap to use or restore. Double tap to manage or sell.</p>
        <p>{current ? "Selected plant: " + shopItem(current.kind)?.name + " #" + current.id : "Select a plant to use your tools."}</p>
        <div className="garden-food-stock" aria-label="Food available to feed animals">{cravings.map(id => { const food = cravingInfo(id); return <span key={id}>{food.icon} {food.name} ×{availableFood(economy, id)}</span>; })}</div>
        {bag.length === 0 && storedPlants.length === 0 && storedPets.length === 0 ? <p>{hasBloom(economy) ? "Your bag is empty. Visit the shop for more plants, pots and tools!" : "Once your first flower glows, buy plants, pots and tools in the shop!"}</p> :
          <div className="bag-items">
            {storedPlants.map(p => {
              const item = shopItem(p.kind)!;
              const target: ManageTarget = { kind: "plant", id: p.id };
              return <button key={"stored-plant:" + p.id} className="bag-item" type="button" onClick={() => tap("stored-plant:" + p.id, () => show(restore(target)), () => management.open(target), true)}><span>{item.icon}</span><strong>{item.name} · {p.growth}/{MATURE}</strong><small>Put back</small></button>;
            })}
            {storedPets.map(p => {
              const pet = petInfo(economy, p.id)!;
              const target: ManageTarget = { kind: "pet", id: p.id };
              return <button key={"stored-pet:" + p.id} className="bag-item" type="button" onClick={() => tap("stored-pet:" + p.id, () => show(restore(target)), () => management.open(target), true)}><PetArt kind={pet.animalKind} grown={pet.grown} /><strong>{pet.name}</strong><small>Put back</small></button>;
            })}
            {bag.map(item => {
              const active = activeItem(economy, item);
              const needsPlant = ["pot", "tool", "supply"].includes(item.kind);
              const done = item.kind === "tool" && current?.tilled;
              const mature = ["tool", "supply"].includes(item.kind) && (current?.growth ?? 0) >= MATURE;
              const unavailable = active || done || mature || (needsPlant && !current);
              const target: ManageTarget = { kind: "item", id: item.id };
              return <button key={item.id} className={"bag-item" + (unavailable ? " bag-item-inactive" : "")} type="button" title="Double tap to manage" onClick={() => tap("bag:" + item.id, () => {
                if (!unavailable) show(useGardenItem(item.id, current?.id));
              }, () => management.open(target), true)}>
                {item.id === "birdhouse" ? <img className="birdhouse-bag-art" src="/pets/birdhouse.webp" alt="" draggable={false} /> : <span aria-hidden="true">{item.icon}</span>}
                <strong>{item.name}{repeatable(item) ? " ×" + economy.owned[item.id] : ""}</strong>
                <small>{active ? "Using" : done ? "Soil loosened" : mature ? "Already grown" : item.kind === "plant" ? "Plant" : item.kind === "pot" ? "Change pot" : "Use"}</small>
              </button>;
            })}
          </div>}
        <a className="shop-use" href="#animal-shop">Shop for more</a>
      </div>
    </>}
    {management.dialog}
  </section>;
}


