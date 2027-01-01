export const MAX_COINS = 9000;
export const STAR_VALUE = 100;
export const MATURE = 3;

type Kind = "garden" | "pet" | "plant" | "pot" | "can" | "supply" | "tool" | "decor";
export type ShopItem = {
  id: string; name: string; icon: string; kind: Kind; price: number;
  rarity: "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary";
  description: string; boost?: number; color?: string;
};
export const catalog: ShopItem[] = [
  { id: "garden", name: "My garden", icon: "🏡", kind: "garden", price: 300, rarity: "Uncommon", description: "Your own garden with a starter flower." },
  { id: "chick", name: "Baby chick", icon: "🐥", kind: "pet", price: 50, rarity: "Common", description: "A tiny fluffy friend." },
  { id: "rabbit", name: "Bunny", icon: "🐰", kind: "pet", price: 100, rarity: "Common", description: "A little hopping companion." },
  { id: "kitten", name: "Kitten", icon: "🐱", kind: "pet", price: 200, rarity: "Uncommon", description: "A playful little cat." },
  { id: "puppy", name: "Puppy", icon: "🐶", kind: "pet", price: 250, rarity: "Uncommon", description: "A happy wagging friend." },
  { id: "fox", name: "Red fox", icon: "🦊", kind: "pet", price: 450, rarity: "Rare", description: "A woodland companion." },
  { id: "dragon", name: "Baby dragon", icon: "🐲", kind: "pet", price: 1800, rarity: "Legendary", description: "A magical little dragon." },
  { id: "daisy", name: "Daisy", icon: "🌼", kind: "plant", price: 50, rarity: "Common", description: "A sunny little flower." },
  { id: "sunflower", name: "Sunflower", icon: "🌻", kind: "plant", price: 80, rarity: "Common", description: "Grow a bright golden bloom." },
  { id: "tulip", name: "Tulip", icon: "🌷", kind: "plant", price: 120, rarity: "Uncommon", description: "A pretty pink flower." },
  { id: "strawberry", name: "Strawberry", icon: "🍓", kind: "plant", price: 180, rarity: "Uncommon", description: "Grow a sweet red berry." },
  { id: "cactus", name: "Cactus", icon: "🌵", kind: "plant", price: 200, rarity: "Uncommon", description: "A little desert plant." },
  { id: "rose", name: "Rose", icon: "🌹", kind: "plant", price: 350, rarity: "Rare", description: "A beautiful red rose." },
  { id: "lotus", name: "Lotus", icon: "🪷", kind: "plant", price: 600, rarity: "Epic", description: "A magical-looking blossom." },
  { id: "moonflower", name: "Moon flower", icon: "💠", kind: "plant", price: 1200, rarity: "Legendary", description: "A rare sparkling blue bloom." },
  { id: "clay-pot", name: "Clay pot", icon: "🪴", kind: "pot", price: 50, rarity: "Common", description: "Terracotta for a plant.", color: "#ba704b" },
  { id: "pink-pot", name: "Pink pot", icon: "🪴", kind: "pot", price: 120, rarity: "Uncommon", description: "A rosy pink home for a plant.", color: "#f292b0" },
  { id: "blue-pot", name: "Ocean pot", icon: "🪴", kind: "pot", price: 150, rarity: "Uncommon", description: "A lovely blue pot.", color: "#50a7db" },
  { id: "gold-pot", name: "Golden pot", icon: "🏺", kind: "pot", price: 600, rarity: "Epic", description: "A shining golden pot.", color: "#eab83f" },
  { id: "rainbow-pot", name: "Rainbow pot", icon: "🌈", kind: "pot", price: 1200, rarity: "Legendary", description: "All the colors of the rainbow.", color: "linear-gradient(90deg,#f48787,#ffc878,#f7e68b,#92d99d,#8ecbf8,#bfa4eb)" },
  { id: "fertilizer", name: "Fertilizer", icon: "🌱", kind: "supply", price: 50, rarity: "Common", description: "Use once to grow a plant one step.", boost: 1 },
  { id: "trowel", name: "Garden shovel", icon: "🥄", kind: "tool", price: 150, rarity: "Uncommon", description: "Loosen the soil once for each plant to help it grow.", boost: 1 },
  { id: "plant-food", name: "Plant food", icon: "🧪", kind: "supply", price: 180, rarity: "Uncommon", description: "Use once to grow a plant two steps.", boost: 2 },
  { id: "big-can", name: "Big watering can", icon: "💧", kind: "can", price: 350, rarity: "Rare", description: "Grow two steps with each watering.", boost: 2 },
  { id: "gold-can", name: "Golden watering can", icon: "✨", kind: "can", price: 950, rarity: "Legendary", description: "Grow three steps with each watering.", boost: 3 },
  { id: "birdhouse", name: "Birdhouse", icon: "🐦", kind: "decor", price: 250, rarity: "Uncommon", description: "Welcome a little bird to your garden." },
  { id: "gnome", name: "Garden gnome", icon: "🧙", kind: "decor", price: 450, rarity: "Rare", description: "A friendly garden decoration." },
  { id: "lights", name: "Fairy lights", icon: "✨", kind: "decor", price: 700, rarity: "Epic", description: "Add a magical sparkle to your garden." },
];
export function shopItem(id: string | null) { return catalog.find(item => item.id === id); }
export type GardenPlant = { id: number; kind: string; growth: number; pot: string; tilled: boolean };
export type Economy = {
  coins: number; spentStars: number; owned: Record<string, number>; plants: GardenPlant[];
  activePet: string | null; activeCan: string | null; activeDecor: string | null; nextPlantId: number;
};
export type ActionResult = { ok: boolean; message: string };
type Change = ActionResult & { next: Economy };
export const emptyEconomy: Economy = { coins: 0, spentStars: 0, owned: {}, plants: [], activePet: null, activeCan: null, activeDecor: null, nextPlantId: 1 };
const starter = (): GardenPlant => ({ id: 1, kind: "daisy", growth: 0, pot: "", tilled: false });
const clampInt = (value: unknown, max: number) => typeof value === "number" && Number.isSafeInteger(value) ? Math.max(0, Math.min(value, max)) : 0;
export function hasGarden(e: Economy) { return !!e.owned.garden; }
export function hasBloom(e: Economy) { return e.plants.some(plant => plant.growth >= MATURE); }
export function repeatable(item: ShopItem) { return ["plant", "pot", "supply"].includes(item.kind); }
export function readEconomy(value: unknown, earnedStars: number): Economy {
  if (!value || typeof value !== "object") return emptyEconomy;
  const data = value as Partial<Economy>;
  const owned: Record<string, number> = {};
  for (const item of catalog) {
    const count = clampInt(data.owned?.[item.id], repeatable(item) ? 100000 : 1);
    if (count) owned[item.id] = count;
  }
  const plants: GardenPlant[] = [];
  if (owned.garden && Array.isArray(data.plants)) {
    const ids = new Set<number>();
    for (const p of data.plants) {
      if (!p || !Number.isSafeInteger(p.id) || p.id < 1 || ids.has(p.id) || shopItem(p.kind)?.kind !== "plant") continue;
      ids.add(p.id);
      plants.push({ id: p.id, kind: p.kind, growth: clampInt(p.growth, MATURE), pot: shopItem(p.pot)?.kind === "pot" ? p.pot : "", tilled: p.tilled === true });
    }
  }
  if (owned.garden && !plants.length) plants.push(starter());
  const active = (id: unknown, kind: Kind) => typeof id === "string" && shopItem(id)?.kind === kind && owned[id] ? id : null;
  return { coins: clampInt(data.coins, MAX_COINS), spentStars: clampInt(data.spentStars, earnedStars), owned, plants,
    activePet: active(data.activePet, "pet"), activeCan: active(data.activeCan, "can"), activeDecor: active(data.activeDecor, "decor"),
    nextPlantId: plants.reduce((max, p) => Math.max(max, p.id + 1), Math.max(1, clampInt(data.nextPlantId, Number.MAX_SAFE_INTEGER - 1))) };
}
const fail = (e: Economy, message: string): Change => ({ next: e, ok: false, message });
const success = (next: Economy, message: string): Change => ({ next, ok: true, message });
export function exchangeStars(e: Economy, stars: number): Change {
  const count = Math.min(Math.max(0, stars), Math.floor((MAX_COINS - e.coins) / STAR_VALUE));
  if (!stars) return fail(e, "Win and open a prize to collect stars first!");
  if (!count) return fail(e, "Your wallet is full. Spend some coins first!");
  return success({ ...e, coins: e.coins + count * STAR_VALUE, spentStars: e.spentStars + count }, "You got " + count * STAR_VALUE + " coins!");
}
export function purchaseBlock(e: Economy, item: ShopItem): string | null {
  if (!repeatable(item) && e.owned[item.id]) return "Already owned";
  if (item.kind !== "garden" && item.kind !== "pet" && !hasBloom(e)) return hasGarden(e) ? "Grow your first flower" : "Buy a garden first";
  if (e.coins < item.price) return "Not enough coins";
  return null;
}
export function buyItem(e: Economy, id: string): Change {
  const item = shopItem(id);
  if (!item) return fail(e, "That item isn't available.");
  const blocked = purchaseBlock(e, item);
  if (blocked) return fail(e, blocked);
  const next: Economy = { ...e, coins: e.coins - item.price, owned: { ...e.owned, [id]: (e.owned[id] || 0) + 1 } };
  if (item.kind === "garden") { next.plants = [starter()]; next.nextPlantId = 2; }
  return success(next, item.name + " is yours!");
}
export function waterPlant(e: Economy, target: number): Change {
  const plant = e.plants.find(p => p.id === target);
  if (!plant || !hasGarden(e)) return fail(e, "Choose a plant first!");
  if (plant.growth >= MATURE) return fail(e, "This plant is fully grown!");
  const growth = Math.min(MATURE, plant.growth + (shopItem(e.activeCan)?.boost ?? 1));
  return success({ ...e, plants: e.plants.map(p => p.id === target ? { ...p, growth } : p) }, growth === MATURE ? "Your plant is glowing! New garden items are unlocked." : "Your plant grew!");
}
export function useItem(e: Economy, id: string, target?: number): Change {
  const item = shopItem(id);
  if (!item || !e.owned[id]) return fail(e, "Buy this item first!");
  if (item.kind === "pet") return success({ ...e, activePet: id }, item.name + " is your companion!");
  if (!hasGarden(e)) return fail(e, "Buy a garden first!");
  if (item.kind === "can") return success({ ...e, activeCan: id }, item.name + " is ready to water!");
  if (item.kind === "decor") return success({ ...e, activeDecor: id }, "Your garden is decorated!");
  const consume = () => ({ ...e.owned, [id]: e.owned[id] - 1 });
  if (item.kind === "plant") return success({ ...e, owned: consume(), plants: [...e.plants, { id: e.nextPlantId, kind: id, growth: 0, pot: "", tilled: false }], nextPlantId: e.nextPlantId + 1 }, item.name + " planted!");
  const plant = e.plants.find(p => p.id === target);
  if (!plant) return fail(e, "Select a plant first!");
  if (item.kind === "pot") return success({ ...e, owned: consume(), plants: e.plants.map(p => p.id === target ? { ...p, pot: id } : p) }, item.name + " is on your plant!");
  if (item.kind === "supply" || item.kind === "tool") {
    if (plant.growth >= MATURE) return fail(e, "This plant is already fully grown.");
    if (item.kind === "tool" && plant.tilled) return fail(e, "You already loosened this plant's soil.");
    const growth = Math.min(MATURE, plant.growth + (item.boost ?? 1));
    return success({ ...e, owned: item.kind === "supply" ? consume() : e.owned, plants: e.plants.map(p => p.id === target ? { ...p, growth, tilled: p.tilled || item.kind === "tool" } : p) }, growth >= MATURE ? "Your plant is glowing!" : "Your plant grew!");
  }
  return fail(e, "Visit your garden to use it.");
}
