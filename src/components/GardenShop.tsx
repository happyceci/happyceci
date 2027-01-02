import { useEffect, useRef, useState, type CSSProperties } from "react";
import { catalog, hasGarden, hasBloom, shopItem, purchaseBlock, repeatable, MAX_COINS, STAR_VALUE, MATURE, PET_MATURE, petInfo, salePrice, availableFood, cravingInfo, isHungry, type ShopItem, type Economy, type ActionResult } from "./shopEconomy";

type Buy = (id: string) => ActionResult;
type Use = (id: string, target?: number) => ActionResult;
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
export function GardenFollower({ economy, clear, snack, release }: { economy: Economy; clear: () => ActionResult; snack: (id: string) => ActionResult; release: (id: string) => ActionResult }) {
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
  const fruitCount = availableFood(economy, wanted.id);
  function feedNow() {
    if (!pet) return;
    const result = snack(pet.id);
    if (result.ok) { setSnackError(""); setFlash(n => n + 1); setOpen(false); }
    else { setSnackError(result.message); setOpen(true); }
  }
  return <><aside ref={petMenu} className={"saved-pet garden-following-pet" + (pet.animalKind === "bird" ? " flying-companion" : "")} aria-label="Your animal companion">
    {hungry && !open && <button type="button" className="pet-hunger-bubble" aria-label={"Feed " + pet.name + " " + wanted.article} onClick={feedNow}>{wanted.icon}</button>}
    {flash > 0 && <span key={flash} className="pet-feed-feedback" role="status" aria-label="Pet fed, plus one">+1</span>}
    <button type="button" className="saved-pet-toggle garden-following-toggle" aria-label={"My pet: " + pet.name} aria-expanded={open} aria-controls={open ? "garden-follower-actions" : undefined} onClick={() => { setSnackError(""); setOpen(value => !value); }}>
      <PetArt kind={pet.animalKind} grown={pet.grown} name={pet.name} flying />
    </button>
    {open && <div id="garden-follower-actions" className="saved-pet-actions garden-following-actions">
      {hungry ? <button type="button" className="care-feed-button" onClick={feedNow}>{wanted.icon} Feed pet ({fruitCount})</button> : <span className="pet-full-label">Pet is full!</span>}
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
  </aside>{departingBird}</>;
}
const tabs = [
  { id: "all", name: "All" }, { id: "garden", name: "Garden" }, { id: "pet", name: "Pets" },
  { id: "plant", name: "Plants" }, { id: "pot", name: "Pots" }, { id: "tools", name: "Tools" }, { id: "decor", name: "Decorations" },
];
function inTab(item: ShopItem, tab: string) {
  return tab === "all" || tab === item.kind || (tab === "tools" && ["can", "supply", "tool"].includes(item.kind));
}
function activeItem(e: Economy, item: ShopItem) {
  return [e.activePet, e.activeCan, e.activeDecor].includes(item.id);
}
function ShopIcon({ item }: { item: ShopItem }) {
  if (item.kind === "pet") return <span className="shop-item-icon"><PetArt kind={item.id} /></span>;
  if (item.id === "birdhouse") return <span className="shop-item-icon"><img className="birdhouse-shop-art" src="/pets/birdhouse.webp" alt="" draggable={false} /></span>;
  if (item.kind === "pot") return <span aria-hidden="true" className="shop-pot-sample" style={{ "--pot-color": item.color } as CSSProperties} />;
  return <span className="shop-item-icon" aria-hidden="true">{item.icon}</span>;
}
export function ShopScene({ economy, buy, use }: { economy: Economy; buy: Buy; use: Use }) {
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
        {!hasGarden(economy) ? <p>Buy a garden to start growing plants.</p> : !hasBloom(economy) ? <p>Water your first flower until it glows to unlock garden goodies!</p> : <p>Your garden is blooming! Look at my new goodies.</p>}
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
        return <article key={item.id} className={"shop-card rarity-" + item.rarity.toLowerCase() + (unaffordable && (!owned || repeatable(item)) ? " shop-card-unaffordable" : "")}>
          <span className="rarity-tag">{item.rarity}</span>
          <ShopIcon item={item} />
          <h2>{item.name}</h2>
          <p>{item.description}</p>
          <div className="shop-price"><span aria-hidden="true">{coin}</span> {item.price}</div>
          {owned > 0 && repeatable(item) && <span className="shop-stock">{item.kind === "pet" ? "Owned: " : "In bag: "}{owned}</span>}
          {(!owned || repeatable(item)) && <button className="shop-buy" type="button" disabled={!!blocked} onClick={() => show(buy(item.id))} aria-label={"Buy " + item.name + " for " + item.price + " coins"}>{blocked || "Buy"}</button>}
          {owned > 0 && item.kind === "garden" && <a className="shop-use" href="#my-garden">Visit garden</a>}
          {owned > 0 && ["pet", "can", "decor"].includes(item.kind) && <button type="button" className="shop-use" disabled={active} onClick={() => show(use(item.id))}>{active ? (item.kind === "pet" ? "Following you" : "Using") : item.kind === "pet" ? "Use as pet" : "Use"}</button>}
          {owned > 0 && item.kind === "pet" && hasGarden(economy) && <a className="shop-use" href="#my-garden">Visit animals</a>}
          {owned > 0 && ["plant", "pot", "supply", "tool"].includes(item.kind) && <a className="shop-use" href="#my-garden">Use in garden</a>}
        </article>;
      })}
    </div>
  </section>;
}
function BirdhouseHabitat({ adopt, remove, sell, canSell, price, show }: { adopt: () => ActionResult; remove: () => ActionResult; sell: () => ActionResult; canSell: boolean; price: number; show: (result: ActionResult) => void }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [visiting, setVisiting] = useState<number | null>(null);
  const [houseOpen, setHouseOpen] = useState(false);
  useEffect(() => {
    if (visiting === null) return;
    const timer = window.setTimeout(() => setVisiting(null), 5000);
    return () => window.clearTimeout(timer);
  }, [visiting]);
  return <div className="birdhouse-habitat" aria-label="Wooden birdhouse with visiting birds">
    <div className="birdhouse-sky" aria-label="Birds flying and landing near the birdhouse">
      {[0, 1, 2].map(i => visiting !== i && <button key={i} className={"bird-visitor bird-visitor-" + i} type="button" aria-label={"Select visiting bird " + (i + 1)} aria-pressed={selected === i} onClick={() => { setHouseOpen(false); setSelected(value => value === i ? null : i); }}>
        <PetArt kind="bird" grown={i === 1} flying />
      </button>)}
    </div>
    <div className={"birdhouse-structure" + (houseOpen ? " house-menu-open" : "")}>
      <button className="birdhouse-tap" type="button" aria-label="Wooden birdhouse" aria-expanded={houseOpen} aria-controls={houseOpen ? "birdhouse-actions" : undefined}
        onClick={() => { setSelected(null); setHouseOpen(value => !value); }}>
        <img className="wooden-birdhouse" src="/pets/birdhouse.webp" alt="" draggable={false} />
      </button>
      <div className="birdhouse-controls">
      {houseOpen ? <div id="birdhouse-actions" className="birdhouse-action-buttons">
        <button type="button" className="care-follow" onClick={() => show(remove())}>Take away</button>
        <button type="button" className="plant-sale birdhouse-sale" disabled={!canSell} onClick={() => show(sell())} aria-label={"Sale birdhouse for " + price + " coins"}>Sale birdhouse {coin} {price}</button>
        {!canSell && <small>Wallet full</small>}
        <small className="birdhouse-release-note">All birds will fly away.</small>
      </div> : selected === null ? <span>Tap a bird to make it your pet</span> : <button type="button" className="care-follow" onClick={() => {
        const result = adopt(); show(result);
        if (result.ok) { setVisiting(selected); setSelected(null); }
      }}>Take as pet</button>}
      </div>
    </div>
  </div>;
}
type GardenActions = {
  economy: Economy; use: Use; water: (id: number) => ActionResult;
  sell: (id: number) => ActionResult; sellPet: (id: string) => ActionResult; adoptBird: () => ActionResult; releaseBird: (id: string) => ActionResult; removeBirdhouse: () => ActionResult; sellBirdhouse: () => ActionResult; harvest: (id: number) => ActionResult;
  feed: (id: string, food: string) => ActionResult; choose: (id: string) => ActionResult; snack: (id: string) => ActionResult; clear: () => ActionResult;
};
export function GardenScene({ economy, use, water, sell, sellPet, adoptBird, releaseBird, removeBirdhouse, sellBirdhouse, harvest, feed, choose, snack, clear }: GardenActions) {
  const [selected, setSelected] = useState<number | null>(null);
  const [selectedAnimal, setSelectedAnimal] = useState<string | null>(null);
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
  const current = economy.plants.find(p => p.id === selected) ?? economy.plants[0];
  const decor = shopItem(economy.activeDecor);
  const birdhousePrice = shopItem("birdhouse")!.price;
  const canSellBirdhouse = economy.coins + birdhousePrice <= MAX_COINS;
  const pets = economy.animals.map(p => petInfo(economy, p.id)!);
  const birds = pets.filter(pet => pet.animalKind === "bird");
  const walkingPets = pets.filter(pet => pet.animalKind !== "bird");
  const visitorLanes = decor?.id === "birdhouse" ? 1 : 0;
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
    if (result.ok && decor?.id === "birdhouse") {
      setDepartingFlock([false, true, false, ...birds.map(bird => bird.grown)]);
      if (animal?.animalKind === "bird") setSelectedAnimal(null);
      setFedAnimal(null);
      setFeedFlash(0);
    }
    return result;
  }
  function useGardenItem(id: string, target?: number) {
    return decor?.id === "birdhouse" && id !== "birdhouse" && shopItem(id)?.kind === "decor"
      ? sendFlockAway(() => use(id, target)) : use(id, target);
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
        onClick={() => { setSelectedAnimal(selectedAnimal === pet.id ? null : pet.id); setSelected(null); }}>
        {!flying && <span className="garden-pet-shadow" aria-hidden="true" />}
        <span className="garden-pet-steps" aria-hidden="true"><span className="garden-animal-body"><PetArt kind={pet.animalKind} grown={pet.grown} flying={flying} /></span></span>
      </button>
      {isHungry(pet, now) && <button className="garden-hunger-bubble" type="button" aria-label={"Feed " + petLabel(economy, pet) + " " + craving.article} onClick={() => feedSnackNow(pet.id)}>{craving.icon}</button>}
      {fedAnimal === pet.id && feedFlash > 0 && <span key={feedFlash} className="garden-animal-plus" aria-hidden="true">+1</span>}
    </div>;
  }
  return <section id="my-garden" className="my-garden-stage" aria-label="My garden">
    <div className="shop-top">
      <a className="back-button" href="#game-selection">← Go back</a>
      <CoinBalance amount={economy.coins} />
    </div>
    <div className="my-garden-heading"><div><h1>My garden</h1>
      <p>{!hasGarden(economy) ? "Your garden is waiting for you!" : hasBloom(economy) ? "Tap plants to sell or harvest them. Feed your animals with the food you grow!" : "Water your first plant three times until it glows."}</p></div>
      <a className="shop-visit" href="#animal-shop">🦆 Shop</a>
    </div>
    {!hasGarden(economy) ? <div className="garden-locked"><span>🏡</span><h2>Buy your garden for {coin} 300</h2><a className="shop-use" href="#animal-shop">Go to shop</a></div> : <>
      <div className={"garden-landscape" + (hasSkyBirds ? " has-sky-birds" : "") + (visitorLanes ? " with-birdhouse" : "")} style={{ "--sky-lanes": skyLanes, "--visitor-lanes": visitorLanes, "--owned-bird-lanes": birdLanes } as CSSProperties}>
        <div className="garden-sky" aria-hidden="true"><span>☁️</span><span>☀️</span><span>☁️</span></div>
        <div className="garden-fence" aria-hidden="true" />
        {birds.length > 0 && <div className="owned-bird-sky" aria-label={visitorLanes ? "Your birds flying and landing near the birdhouse" : "Your birds flying in the sky"}>{birds.map((pet, index) => renderPet(pet, index, true))}</div>}
        {releasedBird && <div className="garden-departing-bird" role="status" aria-label="Your bird flew away"><PetArt kind="bird" grown={releasedBird.grown} flying /></div>}
        {departingFlock.length > 0 && <div className="departing-flock" role="status" aria-label="All the birds are flying away">{departingFlock.map((grown, i) => <span key={i} className="flock-bird" style={{ "--flock-x": (12 + (i * 23) % 68) + "%", "--flock-delay": Math.min(i * 0.12, 0.65) + "s", "--flock-y": (25 + (i * 13) % 45) + "px" } as CSSProperties}><PetArt kind="bird" grown={grown} flying /></span>)}</div>}
        {decor?.id === "birdhouse" ? <BirdhouseHabitat adopt={adoptBird} remove={() => sendFlockAway(removeBirdhouse)} sell={() => sendFlockAway(sellBirdhouse)} canSell={canSellBirdhouse} price={birdhousePrice} show={show} /> : decor && <div className={"garden-decoration" + (decor.id === "lights" ? " garden-fairy-lights" : "")} role="img" aria-label={decor.name}>{decor.icon}</div>}
        <div className="garden-plants">
          {economy.plants.map(plant => {
            const item = shopItem(plant.kind);
            const grown = plant.growth >= MATURE;
            return <article key={plant.id} className={"garden-plant" + (current?.id === plant.id ? " selected" : "") + (grown ? " plant-grown" : "")}>
              <button type="button" className="plant-select" aria-pressed={selected === plant.id} aria-label={"Select " + item?.name + " " + plant.id} onClick={() => { setSelected(selected === plant.id ? null : plant.id); setSelectedAnimal(null); }}>
                <span className="plant-display">
                  {grown && <span className="plant-sparkles" aria-hidden="true">✦ <span>✧</span> ✦</span>}
                  {watered === plant.id && <span className="water-drops" key={waterCount} aria-hidden="true">💧 💧 💧</span>}
                  <span className={"plant-emoji plant-growth-" + plant.growth} aria-hidden="true">{plant.growth === 0 ? "🌱" : plant.growth === 1 ? "🌿" : item?.icon}</span>
                  <span className="garden-pot" style={{ "--pot-color": shopItem(plant.pot)?.color ?? "#b87950" } as CSSProperties} aria-hidden="true"/>
                </span>
                <strong>{item?.name}</strong>
                <span className="growth-dots" aria-label={plant.growth + " of " + MATURE + " growth steps"}>{[1, 2, 3].map(i => <span key={i} className={plant.growth >= i ? "filled" : ""} />)}</span>
              </button>
              <button type="button" className="water-button" disabled={grown} aria-label={"Water " + item?.name + " " + plant.id} onClick={() => { setSelected(plant.id); setSelectedAnimal(null); const r = water(plant.id); show(r); if (r.ok) { setWatered(plant.id); setWaterCount(i => i + 1); } }}>{grown ? "✨ Grown!" : "💧 Water"}</button>
              {selected === plant.id && <div className="garden-plant-actions">
                <button type="button" className="plant-sale" disabled={!grown || economy.coins + salePrice(plant) > MAX_COINS} aria-label={"Sale " + item?.name + " for " + salePrice(plant) + " coins"} onClick={() => { const result = sell(plant.id); show(result); if (result.ok) setSelected(null); }}>
                  Sale <span>{coin} {salePrice(plant)}</span>
                </button>
                {item?.food && <button type="button" className="plant-harvest" disabled={!grown} onClick={() => show(harvest(plant.id))}>Harvest {item.icon}</button>}
                {!grown && <small>Grow first</small>}
                {grown && economy.coins + salePrice(plant) > MAX_COINS && <small>Wallet full</small>}
              </div>}
            </article>;
          })}
        </div>
        {economy.plants.length === 0 && <p className="garden-empty">Your garden has room for new plants!</p>}
        {walkingPets.length > 0 && <div className="garden-pet-path garden-animal-path" style={{ "--lanes": Math.ceil(walkingPets.length / 3) } as CSSProperties} aria-label="Animals in your garden">
          {walkingPets.map((pet, index) => renderPet(pet, index))}
        </div>}
        {animal && <div className="garden-animal-care">
          <div className="garden-care-header"><span className="care-animal-icon" aria-hidden="true"><PetArt kind={animal.animalKind} grown={animal.grown} /></span><div>
            <h2>{petLabel(economy, animal)}</h2>
            <div className="care-growth">{animal.grown ? "✨ Fully grown!" : "Growth: " + animal.growth + " / " + PET_MATURE}</div>
          </div><button className="care-close" type="button" aria-label="Close animal controls" onClick={() => setSelectedAnimal(null)}>×</button></div>
          <div className="care-feed">
            {isHungry(animal, now) && wanted && <button className="care-feed-button" type="button" onClick={() => feedSnackNow(animal.id)}>{wanted.icon} Feed hungry pet ({availableFood(economy, wanted.id)})</button>}
            {!animal.grown && (foods.length ? foods.filter(food => !isHungry(animal, now) || food.id !== animal.craving).map(food => <button key={food.id} className="care-feed-button" type="button" onClick={() => { const result = feed(animal.id, food.id); show(result); if (result.ok) { setFedAnimal(animal.id); setFeedFlash(i => i + 1); } }}>Grow with {food.icon} {food.name} <span>×{availableFood(economy, food.id)}</span></button>) :
              <p>Grow strawberries, carrots, corn or apples to help your animal grow bigger.</p>)}
          </div>
          <div className="care-actions">
            {economy.companionPet === animal.id ? <button type="button" className="care-follow" onClick={() => show(clear())}>Return to garden</button> : <button type="button" className="care-follow" onClick={() => show(choose(animal.id))}>Use as pet</button>}
            <button type="button" className="plant-sale care-sell" disabled={economy.coins + animal.paidPrice > MAX_COINS} aria-label={"Sale pet for " + animal.paidPrice + " coins"} onClick={() => {
              const result = sellPet(animal.id);
              show(result);
              if (result.ok) { setSelectedAnimal(null); setFedAnimal(null); setFeedFlash(0); }
            }}>Sale pet <span>{coin} {animal.paidPrice}</span></button>
            {animal.animalKind === "bird" && <button type="button" className="release-bird-button" onClick={() => {
              const result = releaseBird(animal.id); show(result);
              if (result.ok) { setReleasedBird({ grown: animal.grown }); setSelectedAnimal(null); setFedAnimal(null); setFeedFlash(0); }
            }}>Let bird fly away</button>}
          </div>
          {economy.coins + animal.paidPrice > MAX_COINS && <p className="care-sale-note">Wallet full — spend some coins before selling your pet.</p>}
        </div>}
      </div>
      {message && <div role="status" className={"shop-message" + (messageOk ? "" : " shop-message-error")}>{message}</div>}
      <div className="garden-bag">
        <div className="garden-bag-header"><h2>My garden bag</h2><span>💧 {shopItem(economy.activeCan)?.name ?? "Basic watering can"}</span></div>
        <p>{current ? "Selected plant: " + shopItem(current.kind)?.name + " #" + current.id : "Select a plant to use your tools."}</p>
        <div className="garden-food-stock" aria-label="Food available to feed animals"><span>🍓 Strawberry ×{availableFood(economy, "strawberry")}</span><span>🍎 Apple ×{availableFood(economy, "apple")}</span>{foods.filter(food => food.id !== "strawberry" && food.id !== "apple").map(food => <span key={food.id}>{food.icon} {food.name} ×{availableFood(economy, food.id)}</span>)}</div>
        {bag.length === 0 ? <p>{hasBloom(economy) ? "Your bag is empty. Visit the shop for more plants, pots and tools!" : "Once your first flower glows, buy plants, pots and tools in the shop!"}</p> :
          <div className="bag-items">{bag.map(item => {
            const active = activeItem(economy, item);
            const needsPlant = ["pot", "tool", "supply"].includes(item.kind);
            const done = item.kind === "tool" && current?.tilled;
            const mature = ["tool", "supply"].includes(item.kind) && (current?.growth ?? 0) >= MATURE;
            if (item.id === "birdhouse") return <div key={item.id} className="bag-birdhouse-entry">
              <button className="bag-item" type="button" disabled={active} onClick={() => show(use(item.id))}>
                <img className="birdhouse-bag-art" src="/pets/birdhouse.webp" alt="" draggable={false} /><strong>Birdhouse</strong><small>{active ? "Using" : "Use"}</small>
              </button>
              {!active && <button className="plant-sale birdhouse-sale" type="button" disabled={!canSellBirdhouse} onClick={() => show(sellBirdhouse())} aria-label={"Sale stored birdhouse for " + birdhousePrice + " coins"}>Sale birdhouse {coin} {birdhousePrice}</button>}
              {!active && !canSellBirdhouse && <small>Wallet full</small>}
            </div>;
            return <button key={item.id} className="bag-item" type="button" disabled={active || done || mature || (needsPlant && !current)} onClick={() => show(useGardenItem(item.id, current?.id))}>
              <span aria-hidden="true">{item.icon}</span><strong>{item.name}{repeatable(item) ? " ×" + economy.owned[item.id] : ""}</strong>
              <small>{active ? "Using" : done ? "Soil loosened" : mature ? "Already grown" : item.kind === "plant" ? "Plant" : item.kind === "pot" ? "Change pot" : "Use"}</small>
            </button>;
          })}</div>}
        <a className="shop-use" href="#animal-shop">Shop for more</a>
      </div>
    </>}
  </section>;
}

