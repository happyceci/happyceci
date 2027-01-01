import { useState, type CSSProperties } from "react";
import { catalog, hasGarden, hasBloom, shopItem, purchaseBlock, repeatable, MAX_COINS, STAR_VALUE, MATURE, type ShopItem, type Economy, type ActionResult } from "./shopEconomy";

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
export function ShopPet({ economy, inGarden = false }: { economy: Economy; inGarden?: boolean }) {
  const pet = shopItem(economy.activePet);
  if (!pet) return null;
  if (inGarden) {
    return <div className="garden-pet-path">
      <span className="garden-pet-walker" role="img" aria-label={pet.name + " walking around the garden"}>
        <span className="garden-pet-shadow" aria-hidden="true" />
        <span className="garden-pet-steps" aria-hidden="true">{pet.icon}</span>
      </span>
    </div>;
  }
  return <span className="shop-pet-companion" role="img" aria-label={pet.name}>{pet.icon}</span>;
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
        const active = activeItem(economy, item);
        return <article key={item.id} className={"shop-card rarity-" + item.rarity.toLowerCase()}>
          <span className="rarity-tag">{item.rarity}</span>
          <ShopIcon item={item} />
          <h2>{item.name}</h2>
          <p>{item.description}</p>
          <div className="shop-price"><span aria-hidden="true">{coin}</span> {item.price}</div>
          {owned > 0 && repeatable(item) && <span className="shop-stock">In bag: {owned}</span>}
          {(!owned || repeatable(item)) && <button className="shop-buy" type="button" disabled={!!blocked} onClick={() => show(buy(item.id))} aria-label={"Buy " + item.name + " for " + item.price + " coins"}>{blocked || "Buy"}</button>}
          {owned > 0 && item.kind === "garden" && <a className="shop-use" href="#my-garden">Visit garden</a>}
          {owned > 0 && ["pet", "can", "decor"].includes(item.kind) && <button type="button" className="shop-use" disabled={active} onClick={() => show(use(item.id))}>{active ? "Using" : item.kind === "pet" ? "Choose pet" : "Use"}</button>}
          {owned > 0 && ["plant", "pot", "supply", "tool"].includes(item.kind) && <a className="shop-use" href="#my-garden">Use in garden</a>}
        </article>;
      })}
    </div>
  </section>;
}
export function GardenScene({ economy, use, water }: { economy: Economy; use: Use; water: (id: number) => ActionResult }) {
  const [selected, setSelected] = useState(1);
  const [message, setMessage] = useState("");
  const [messageOk, setMessageOk] = useState(true);
  const [watered, setWatered] = useState<number | null>(null);
  const [waterCount, setWaterCount] = useState(0);
  const current = economy.plants.find(p => p.id === selected) ?? economy.plants[0];
  const decor = shopItem(economy.activeDecor);
  const bag = catalog.filter(item => economy.owned[item.id] && ["plant", "pot", "supply", "tool", "can", "decor"].includes(item.kind));
  function show(result: ActionResult) { setMessage(result.message); setMessageOk(result.ok); }
  return <section id="my-garden" className="my-garden-stage" aria-label="My garden">
    <div className="shop-top">
      <a className="back-button" href="#game-selection">← Go back</a>
      <CoinBalance amount={economy.coins} />
    </div>
    <div className="my-garden-heading"><div><h1>My garden</h1>
      <p>{!hasGarden(economy) ? "Your garden is waiting for you!" : hasBloom(economy) ? "Your flowers are glowing! Visit the shop for more plants." : "Water your first plant three times until it glows."}</p></div>
      <a className="shop-visit" href="#animal-shop">🦆 Shop</a>
    </div>
    {!hasGarden(economy) ? <div className="garden-locked"><span>🏡</span><h2>Buy your garden for {coin} 300</h2><a className="shop-use" href="#animal-shop">Go to shop</a></div> : <>
      <div className="garden-landscape">
        <div className="garden-sky" aria-hidden="true"><span>☁️</span><span>☀️</span><span>☁️</span></div>
        <div className="garden-fence" aria-hidden="true" />
        {decor && <div className={"garden-decoration" + (decor.id === "lights" ? " garden-fairy-lights" : "")} role="img" aria-label={decor.name}>{decor.icon}</div>}
        <div className="garden-plants">
          {economy.plants.map(plant => {
            const item = shopItem(plant.kind);
            const grown = plant.growth >= MATURE;
            return <article key={plant.id} className={"garden-plant" + (current?.id === plant.id ? " selected" : "") + (grown ? " plant-grown" : "")}>
              <button type="button" className="plant-select" aria-pressed={current?.id === plant.id} aria-label={"Select " + item?.name + " " + plant.id} onClick={() => setSelected(plant.id)}>
                <span className="plant-display">
                  {grown && <span className="plant-sparkles" aria-hidden="true">✦ <span>✧</span> ✦</span>}
                  {watered === plant.id && <span className="water-drops" key={waterCount} aria-hidden="true">💧 💧 💧</span>}
                  <span className={"plant-emoji plant-growth-" + plant.growth} aria-hidden="true">{plant.growth === 0 ? "🌱" : plant.growth === 1 ? "🌿" : item?.icon}</span>
                  <span className="garden-pot" style={{ "--pot-color": shopItem(plant.pot)?.color ?? "#b87950" } as CSSProperties} aria-hidden="true"/>
                </span>
                <strong>{item?.name}</strong>
                <span className="growth-dots" aria-label={plant.growth + " of " + MATURE + " growth steps"}>{[1, 2, 3].map(i => <span key={i} className={plant.growth >= i ? "filled" : ""} />)}</span>
              </button>
              <button type="button" className="water-button" disabled={grown} aria-label={"Water " + item?.name + " " + plant.id} onClick={() => { setSelected(plant.id); const r = water(plant.id); show(r); if (r.ok) { setWatered(plant.id); setWaterCount(i => i + 1); } }}>{grown ? "✨ Grown!" : "💧 Water"}</button>
            </article>;
          })}
        </div>
        <ShopPet economy={economy} inGarden />
      </div>
      {message && <div role="status" className={"shop-message" + (messageOk ? "" : " shop-message-error")}>{message}</div>}
      <div className="garden-bag">
        <div className="garden-bag-header"><h2>My garden bag</h2><span>💧 {shopItem(economy.activeCan)?.name ?? "Basic watering can"}</span></div>
        <p>{current ? "Selected plant: " + shopItem(current.kind)?.name + " #" + current.id : "Select a plant to use your tools."}</p>
        {bag.length === 0 ? <p>{hasBloom(economy) ? "Your bag is empty. Visit the shop for more plants, pots and tools!" : "Once your first flower glows, buy plants, pots and tools in the shop!"}</p> :
          <div className="bag-items">{bag.map(item => {
            const active = activeItem(economy, item);
            const needsPlant = ["pot", "tool", "supply"].includes(item.kind);
            const done = item.kind === "tool" && current?.tilled;
            const mature = ["tool", "supply"].includes(item.kind) && (current?.growth ?? 0) >= MATURE;
            return <button key={item.id} className="bag-item" type="button" disabled={active || done || mature || (needsPlant && !current)} onClick={() => show(use(item.id, current?.id))}>
              <span aria-hidden="true">{item.icon}</span><strong>{item.name}{repeatable(item) ? " ×" + economy.owned[item.id] : ""}</strong>
              <small>{active ? "Using" : done ? "Soil loosened" : mature ? "Already grown" : item.kind === "plant" ? "Plant" : item.kind === "pot" ? "Change pot" : "Use"}</small>
            </button>;
          })}</div>}
        <a className="shop-use" href="#animal-shop">Shop for more</a>
      </div>
    </>}
  </section>;
}
