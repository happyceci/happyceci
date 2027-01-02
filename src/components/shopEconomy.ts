export const MAX_COINS = 9000;
export const STARTING_COINS = 900;
export const STAR_VALUE = 100;
export const MATURE = 3;
export const PET_MATURE = 3;
export const DRAGON_HELP_INTERVAL = 8000;
export const HUNGER_INTERVAL = 60_000;
export const GARDEN_PROTECTION_PRICE = 500;
export const WOLF_WARNING_MS = 12_000;
export const WOLF_MIN_WAIT_MS = 65_000;
export const WOLF_MAX_WAIT_MS = 125_000;
export const messKinds = ["mud", "leaves", "trash"] as const;
export type GardenMess = { id: number; kind: typeof messKinds[number] };
export const messInfo = {
  mud: { icon: "🟤", name: "Muddy paw prints" },
  leaves: { icon: "🍂", name: "Scattered leaves" },
  trash: { icon: "🧻", name: "Scattered rubbish" },
} as const;

type Kind = "garden" | "pet" | "plant" | "pot" | "can" | "supply" | "tool" | "decor";
export type ShopItem = {
  id: string; name: string; icon: string; kind: Kind; price: number;
  rarity: "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary";
  description: string; boost?: number; color?: string; food?: boolean;
};
export const catalog: ShopItem[] = [
  { id: "garden", name: "My garden", icon: "🏡", kind: "garden", price: 300, rarity: "Uncommon", description: "Your own garden with a starter flower." },
  { id: "chick", name: "Baby chick", icon: "🐥", kind: "pet", price: 50, rarity: "Common", description: "A tiny fluffy friend." },
  { id: "rabbit", name: "Bunny", icon: "🐰", kind: "pet", price: 100, rarity: "Common", description: "A little hopping companion." },
  { id: "kitten", name: "Kitten", icon: "🐱", kind: "pet", price: 200, rarity: "Uncommon", description: "A playful little cat." },
  { id: "puppy", name: "Puppy", icon: "🐶", kind: "pet", price: 250, rarity: "Uncommon", description: "A happy wagging friend." },
  { id: "fox", name: "Red fox", icon: "🦊", kind: "pet", price: 450, rarity: "Rare", description: "A woodland companion." },
  { id: "dragon", name: "Baby dragon", icon: "🐲", kind: "pet", price: 1800, rarity: "Legendary", description: "A magical little dragon. When fully grown, it waters plants and harvests food while you visit your garden." },
  { id: "bird", name: "Baby bird", icon: "🐦", kind: "pet", price: 100, rarity: "Common", description: "A cheerful little blue songbird." },
  { id: "daisy", name: "Daisy", icon: "🌼", kind: "plant", price: 50, rarity: "Common", description: "A sunny little flower." },
  { id: "sunflower", name: "Sunflower", icon: "🌻", kind: "plant", price: 80, rarity: "Common", description: "Grow a bright golden bloom." },
  { id: "tulip", name: "Tulip", icon: "🌷", kind: "plant", price: 120, rarity: "Uncommon", description: "A pretty pink flower." },
  { id: "carrot", name: "Carrot", icon: "🥕", kind: "plant", price: 70, rarity: "Common", description: "Grow food for your garden animals.", food: true },
  { id: "corn", name: "Corn", icon: "🌽", kind: "plant", price: 90, rarity: "Common", description: "Harvest a golden snack for your animals.", food: true },
  { id: "strawberry", name: "Strawberry", icon: "🍓", kind: "plant", price: 180, rarity: "Uncommon", description: "Grow sweet berries to feed your animals.", food: true },
  { id: "apple", name: "Apple", icon: "🍎", kind: "plant", price: 200, rarity: "Uncommon", description: "Grow apples for your garden animals.", food: true },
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
  { id: "birdhouse", name: "Birdhouse", icon: "🐦", kind: "decor", price: 250, rarity: "Uncommon", description: "Welcome birds to your wooden birdhouse and adopt a little bird for free." },
  { id: "gnome", name: "Garden gnome", icon: "🧙", kind: "decor", price: 450, rarity: "Rare", description: "A friendly garden decoration." },
];
export function shopItem(id: string | null) { return catalog.find(item => item.id === id); }
export type GardenPlant = { id: number; kind: string; growth: number; pot: string; tilled: boolean; stored?: boolean };
export const cravings = ["strawberry", "apple", "carrot", "corn"] as const;
export type Craving = typeof cravings[number];
export type GardenAnimal = { id: string; kind: string; growth: number; lastFed: number; paidPrice?: number; craving?: Craving; stored?: boolean };
const initialCraving = (id: string): Craving => cravings[[...id].reduce((total, char) => total + char.charCodeAt(0), 0) % cravings.length];
const nextCraving = (food: Craving): Craving => cravings[(cravings.indexOf(food) + 1) % cravings.length];
function isCraving(value: unknown): value is Craving {
  return typeof value === "string" && cravings.some(food => food === value);
}
const cravingDetails = {
  strawberry: { id: "strawberry", name: "Strawberry", icon: "🍓", article: "a strawberry", plural: "strawberries" },
  apple: { id: "apple", name: "Apple", icon: "🍎", article: "an apple", plural: "apples" },
  carrot: { id: "carrot", name: "Carrot", icon: "🥕", article: "a carrot", plural: "carrots" },
  corn: { id: "corn", name: "Corn", icon: "🌽", article: "an ear of corn", plural: "corn" },
} as const;
export function cravingInfo(food: Craving) { return cravingDetails[food]; }
export type Economy = {
  coins: number; spentStars: number; owned: Record<string, number>; plants: GardenPlant[];
  activePet: string | null; activeCan: string | null; activeDecor: string | null; placedDecor?: string[]; nextPlantId: number;
  gardenReady: boolean; gardenStored?: boolean; gardenFortified?: boolean; fenceHoles?: number; fenceCheckedDay?: string; fenceNeedsCheck?: boolean; gardenMess?: GardenMess[]; nextMessId?: number; food: Record<string, number>; animals: GardenAnimal[]; companionPet: string | null; drawnPetHidden: boolean;
};
export type ActionResult = { ok: boolean; message: string };
type Change = ActionResult & { next: Economy };
export const emptyEconomy: Economy = { coins: STARTING_COINS, spentStars: 0, owned: {}, plants: [], activePet: null, activeCan: null, activeDecor: null, nextPlantId: 1, gardenReady: false, gardenFortified: false, fenceHoles: 0, fenceNeedsCheck: false, gardenMess: [], nextMessId: 1, food: {}, animals: [], companionPet: null, drawnPetHidden: false };
const starter = (): GardenPlant => ({ id: 1, kind: "daisy", growth: 0, pot: "", tilled: false });
const clampInt = (value: unknown, max: number) => typeof value === "number" && Number.isSafeInteger(value) ? Math.max(0, Math.min(value, max)) : 0;
export function decorationsPlaced(e: Economy): string[] {
  const list = e.placedDecor ?? (e.activeDecor ? [e.activeDecor] : []);
  return [...new Set(list)].filter(id => shopItem(id)?.kind === "decor" && !!e.owned[id]);
}
function withDecorations(e: Economy, ids: string[]): Economy {
  return { ...e, placedDecor: ids, activeDecor: ids.at(-1) ?? null };
}
export function hasGarden(e: Economy) { return !!e.owned.garden && !e.gardenStored; }
export function hasBloom(e: Economy) { return hasGarden(e) && (e.gardenReady || e.plants.some(plant => plant.growth >= MATURE)); }
export function repeatable(item: ShopItem) { return ["pet", "plant", "pot", "supply"].includes(item.kind); }
export function readEconomy(value: unknown, earnedStars: number): Economy {
  if (!value || typeof value !== "object") return emptyEconomy;
  const data = value as Partial<Economy> & { petGrowth?: Record<string, number> };
  const owned: Record<string, number> = {};
  for (const item of catalog) {
    const count = clampInt(data.owned?.[item.id], repeatable(item) ? Number.MAX_SAFE_INTEGER : 1);
    if (count) owned[item.id] = count;
  }
  const plants: GardenPlant[] = [];
  if (Array.isArray(data.plants)) {
    const ids = new Set<number>();
    for (const p of data.plants) {
      if (!p || !Number.isSafeInteger(p.id) || p.id < 1 || ids.has(p.id) || shopItem(p.kind)?.kind !== "plant") continue;
      ids.add(p.id);
      plants.push({ id: p.id, kind: p.kind, growth: clampInt(p.growth, MATURE), pot: shopItem(p.pot)?.kind === "pot" ? p.pot : "", tilled: p.tilled === true, stored: p.stored === true || !owned.garden });
    }
  }
  if (owned.garden && !plants.length && !Array.isArray(data.plants)) plants.push(starter());
  const active = (id: unknown, kind: Kind) => typeof id === "string" && shopItem(id)?.kind === kind && owned[id] ? id : null;
  const food: Record<string, number> = {};
  const animals: GardenAnimal[] = [];
  if (Array.isArray(data.animals)) {
    const seen = new Set<string>();
    for (const pet of data.animals) {
      if (!pet || typeof pet.id !== "string" || !pet.id || seen.has(pet.id) || shopItem(pet.kind)?.kind !== "pet") continue;
      seen.add(pet.id);
      const price = shopItem(pet.kind)?.price ?? 0;
      const paidPrice = typeof pet.paidPrice === "number" && Number.isSafeInteger(pet.paidPrice) ? clampInt(pet.paidPrice, price) : price;
      animals.push({ id: pet.id, kind: pet.kind, growth: clampInt(pet.growth, PET_MATURE), lastFed: clampInt(pet.lastFed, Date.now()), paidPrice, craving: isCraving(pet.craving) ? pet.craving : initialCraving(pet.id), stored: pet.stored === true });
    }
  } else {
    // Older saves had only one animal of each kind. Keep its original ID and growth.
    for (const item of catalog) if (item.kind === "pet" && owned[item.id]) {
      animals.push({ id: item.id, kind: item.id, growth: clampInt(data.petGrowth?.[item.id], PET_MATURE), lastFed: 0, craving: initialCraving(item.id) });
    }
  }
  for (const item of catalog) {
    if (item.food) food[item.id] = clampInt(data.food?.[item.id], Number.MAX_SAFE_INTEGER);
    if (item.kind === "pet") {
      const count = animals.filter(pet => pet.kind === item.id).length;
      if (count) owned[item.id] = count;
      else delete owned[item.id];
    }
  }
  const placedDecor = Array.isArray(data.placedDecor) ? [...new Set(data.placedDecor.filter(id => typeof id === "string" && active(id, "decor")))] : data.activeDecor && active(data.activeDecor, "decor") ? [data.activeDecor] : [];
  const petId = (id: unknown) => typeof id === "string" && animals.some(pet => pet.id === id && !pet.stored) ? id : null;
  const gardenMess: GardenMess[] = [];
  const messIds = new Set<number>();
  if (Array.isArray(data.gardenMess)) for (const mess of data.gardenMess) {
    if (!mess || !Number.isSafeInteger(mess.id) || mess.id < 1 || messIds.has(mess.id) || !messKinds.some(kind => kind === mess.kind)) continue;
    messIds.add(mess.id); gardenMess.push({ id: mess.id, kind: mess.kind });
    if (gardenMess.length >= 36) break;
  }
  const retiredLightsRefund = clampInt(data.owned?.lights, 1) * 700;
  return { gardenFortified: data.gardenFortified === true, gardenMess,
    fenceHoles: clampInt(data.fenceHoles, 3),
    fenceCheckedDay: typeof data.fenceCheckedDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(data.fenceCheckedDay) ? data.fenceCheckedDay : undefined,
    fenceNeedsCheck: data.fenceNeedsCheck === true,
    nextMessId: gardenMess.reduce((max, mess) => Math.max(max, mess.id + 1), Math.max(1, clampInt(data.nextMessId, Number.MAX_SAFE_INTEGER - 1))),
    gardenReady: data.gardenReady === true || plants.some(p => p.growth >= MATURE), gardenStored: !!owned.garden && data.gardenStored === true,
    food, animals, companionPet: petId(data.companionPet), drawnPetHidden: !!petId(data.companionPet),
    coins: Math.min(MAX_COINS, clampInt(data.coins, MAX_COINS) + retiredLightsRefund), spentStars: clampInt(data.spentStars, earnedStars), owned, plants,
    activePet: petId(data.activePet), activeCan: active(data.activeCan, "can"), activeDecor: placedDecor.at(-1) ?? null, placedDecor,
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
  if (item.kind === "garden") {
    next.gardenStored = false;
    if (!e.plants.length && !e.gardenReady) { next.plants = [{ ...starter(), id: e.nextPlantId }]; next.nextPlantId = e.nextPlantId + 1; }
  }
  if (item.kind === "pet") {
    let serial = next.owned[id];
    let petId = serial === 1 ? id : id + "-" + serial;
    while (e.animals.some(pet => pet.id === petId)) petId = id + "-" + (++serial);
    next.animals = [...e.animals, { id: petId, kind: id, growth: 0, lastFed: 0, paidPrice: item.price, craving: initialCraving(petId) }];
    if (!next.activePet) next.activePet = petId;
  }
  return success(next, item.name + " is yours!");
}
export function adoptBird(e: Economy): Change {
  if (!hasGarden(e) || !decorationsPlaced(e).includes("birdhouse") || !e.owned.birdhouse) return fail(e, "Place your birdhouse in the garden first!");
  let serial = (e.owned.bird || 0) + 1;
  let id = serial === 1 ? "bird" : "bird-" + serial;
  while (e.animals.some(animal => animal.id === id)) id = "bird-" + (++serial);
  const animals = [...e.animals, { id, kind: "bird", growth: 0, lastFed: 0, paidPrice: 0, craving: initialCraving(id) }];
  return success({ ...e, animals, owned: { ...e.owned, bird: (e.owned.bird || 0) + 1 }, companionPet: id, activePet: id, drawnPetHidden: true },
    "Your new bird is your pet and will follow you around the games!");
}
export function waterPlant(e: Economy, target: number): Change {
  const plant = e.plants.find(p => p.id === target);
  if (!plant || plant.stored || !hasGarden(e)) return fail(e, "Choose a plant first!");
  if (plant.growth >= MATURE) return fail(e, "This plant is fully grown!");
  const growth = Math.min(MATURE, plant.growth + (shopItem(e.activeCan)?.boost ?? 1));
  return success({ ...e, gardenReady: hasBloom(e) || growth === MATURE, plants: e.plants.map(p => p.id === target ? { ...p, growth } : p) }, growth === MATURE ? "Your plant is glowing! New garden items are unlocked." : "Your plant grew!");
}
export function useItem(e: Economy, id: string, target?: number): Change {
  const item = shopItem(id);
  if (!item || !e.owned[id]) return fail(e, "Buy this item first!");
  if (item.kind === "garden") return success({ ...e, gardenStored: false }, "Your garden is ready!");
  if (item.kind === "pet") {
    const pet = e.animals.filter(p => p.kind === id).at(-1);
    return pet ? chooseCompanion(e, pet.id) : fail(e, "Buy this animal first!");
  }
  if (!hasGarden(e)) return fail(e, "Buy a garden first!");
  if (item.kind === "can") return success({ ...e, activeCan: id }, item.name + " is ready to water!");
  if (item.kind === "decor") {
    const ids = decorationsPlaced(e);
    return success(withDecorations(e, ids.includes(id) ? ids : [...ids, id]), item.name + " is in your garden!");
  }
  const consume = () => ({ ...e.owned, [id]: e.owned[id] - 1 });
  if (item.kind === "plant") return success({ ...e, owned: consume(), plants: [...e.plants, { id: e.nextPlantId, kind: id, growth: 0, pot: "", tilled: false }], nextPlantId: e.nextPlantId + 1 }, item.name + " planted!");
  const plant = e.plants.find(p => p.id === target);
  if (!plant || plant.stored) return fail(e, "Select a plant first!");
  if (item.kind === "pot") {
    const owned = consume();
    if (plant.pot) owned[plant.pot] = (owned[plant.pot] || 0) + 1;
    return success({ ...e, owned, plants: e.plants.map(p => p.id === target ? { ...p, pot: id } : p) }, item.name + " is on your plant!");
  }
  if (item.kind === "supply" || item.kind === "tool") {
    if (plant.growth >= MATURE) return fail(e, "This plant is already fully grown.");
    if (item.kind === "tool" && plant.tilled) return fail(e, "You already loosened this plant's soil.");
    const growth = Math.min(MATURE, plant.growth + (item.boost ?? 1));
    return success({ ...e, gardenReady: hasBloom(e) || growth >= MATURE, owned: item.kind === "supply" ? consume() : e.owned, plants: e.plants.map(p => p.id === target ? { ...p, growth, tilled: p.tilled || item.kind === "tool" } : p) }, growth >= MATURE ? "Your plant is glowing!" : "Your plant grew!");
  }
  return fail(e, "Visit your garden to use it.");
}

const adultPets: Record<string, { name: string; icon: string }> = {
  chick: { name: "Chicken", icon: "🐓" }, rabbit: { name: "Rabbit", icon: "🐇" },
  kitten: { name: "Cat", icon: "🐈" }, puppy: { name: "Dog", icon: "🐕" },
  fox: { name: "Fox", icon: "🦊" }, dragon: { name: "Dragon", icon: "🐉" }, bird: { name: "Songbird", icon: "🐦" },
};
export function petInfo(e: Economy, id: string | null) {
  const animal = e.animals.find(pet => pet.id === id);
  const item = animal && shopItem(animal.kind);
  if (!animal || !item || item.kind !== "pet") return null;
  const grown = animal.growth >= PET_MATURE;
  return { ...item, ...(grown ? adultPets[item.id] : {}), id: animal.id, animalKind: animal.kind, growth: animal.growth, lastFed: animal.lastFed, paidPrice: animal.paidPrice ?? item.price, craving: animal.craving ?? initialCraving(animal.id), stored: !!animal.stored, grown };
}
function removeAnimal(e: Economy, id: string, kind: string): Economy {
  const animals = e.animals.filter(animal => animal.id !== id);
  const owned = { ...e.owned };
  const remaining = animals.filter(animal => animal.kind === kind).length;
  if (remaining) owned[kind] = remaining;
  else delete owned[kind];
  const companionPet = e.companionPet === id ? null : e.companionPet;
  const activePet = e.activePet === id ? companionPet : e.activePet;
  return { ...e, animals, owned, companionPet, activePet, drawnPetHidden: !!companionPet };
}
export function sellPet(e: Economy, id: string): Change {
  const pet = petInfo(e, id);
  if (!pet) return fail(e, "Choose an animal first.");
  const price = pet.paidPrice;
  if (e.coins + price > MAX_COINS) return fail(e, "Spend some coins first so your wallet has room.");
  return success({ ...removeAnimal(e, id, pet.animalKind), coins: e.coins + price },
    pet.name + " returned to the shop." + (price > 0 ? " You got " + price + " coins back!" : " This bird was adopted for free."));
}
function releaseAllBirds(e: Economy): Economy {
  return e.animals.filter(animal => animal.kind === "bird").reduce((next, bird) => removeAnimal(next, bird.id, "bird"), e);
}
export function removeBirdhouse(e: Economy): Change {
  if (!e.owned.birdhouse || !decorationsPlaced(e).includes("birdhouse")) return fail(e, "Your birdhouse is not in the garden.");
  return success(withDecorations(releaseAllBirds(e), decorationsPlaced(e).filter(id => id !== "birdhouse")), "Birdhouse is back in your garden bag. All the birds flew away!");
}
export function sellBirdhouse(e: Economy): Change {
  if (!e.owned.birdhouse) return fail(e, "You do not own a birdhouse.");
  const price = shopItem("birdhouse")!.price;
  if (e.coins + price > MAX_COINS) return fail(e, "Spend some coins first so your wallet has room.");
  const removingHouse = decorationsPlaced(e).includes("birdhouse");
  const next = removingHouse ? releaseAllBirds(e) : e;
  const owned = { ...next.owned };
  delete owned.birdhouse;
  return success({ ...withDecorations(next, decorationsPlaced(e).filter(id => id !== "birdhouse")), owned, coins: e.coins + price },
    "Birdhouse returned to the shop. You got " + price + " coins back!" + (removingHouse ? " All the birds flew away!" : ""));
}
export function releaseBird(e: Economy, id: string): Change {
  const pet = petInfo(e, id);
  if (!pet || pet.animalKind !== "bird") return fail(e, "Choose a bird first.");
  return success(removeAnimal(e, id, pet.animalKind), pet.name + " flew away into the sky!");
}
export function salePrice(plant: GardenPlant) {
  return Math.round((shopItem(plant.kind)?.price ?? 0) * (plant.growth >= MATURE ? 1.5 : 1));
}
export function sellPlant(e: Economy, target: number): Change {
  const plant = e.plants.find(p => p.id === target);
  if (!plant) return fail(e, "Select a plant first.");
  if (!e.gardenReady && plant.growth < MATURE && e.plants.length === 1) return fail(e, "Grow your first flower before selling it.");
  const price = salePrice(plant);
  if (e.coins + price > MAX_COINS) return fail(e, "Spend some coins first so your wallet has room.");
  const owned = { ...e.owned };
  if (plant.pot) owned[plant.pot] = (owned[plant.pot] || 0) + 1;
  return success({ ...e, gardenReady: e.gardenReady || plant.growth >= MATURE, coins: e.coins + price, owned, plants: e.plants.filter(p => p.id !== target) },
    "Sold " + shopItem(plant.kind)?.name + " for " + price + " coins!");
}
export function harvestPlant(e: Economy, target: number): Change {
  const plant = e.plants.find(p => p.id === target);
  const item = plant && shopItem(plant.kind);
  if (!plant || plant.stored || !item?.food || plant.growth < MATURE) return fail(e, "Grow a food plant until it glows first!");
  return success({ ...e, gardenReady: true, food: { ...e.food, [item.id]: (e.food[item.id] || 0) + 1 }, plants: e.plants.map(p => p.id === target ? { ...p, growth: 0 } : p) },
    "Harvested " + item.name + "! Tap a garden animal to feed it.");
}
export type DragonWork = { dragonId: string; plantId: number; action: "water" | "harvest"; icon: string; message: string };
export function gardenDragons(e: Economy) {
  return hasGarden(e) ? e.animals.filter(p => !p.stored && p.kind === "dragon" && p.growth >= PET_MATURE) : [];
}
// One real garden action per turn. A ripe crop is harvested before watering;
// neither stored plants nor baby/stored dragons can participate.
export function dragonGardenTurn(e: Economy, inGarden: boolean, previousDragonId?: string, previousPlantId?: number): { next: Economy; work: DragonWork | null } {
  if (!inGarden) return { next: e, work: null };
  const dragons = gardenDragons(e);
  if (!dragons.length) return { next: e, work: null };
  const dragon = dragons[(dragons.findIndex(p => p.id === previousDragonId) + 1) % dragons.length];
  const plants = e.plants.filter(p => !p.stored).sort((a, b) => a.id - b.id);
  const start = plants.findIndex(p => p.id > (previousPlantId ?? 0));
  const ordered = start < 0 ? plants : [...plants.slice(start), ...plants.slice(0, start)];
  const ripe = ordered.find(p => p.growth >= MATURE && shopItem(p.kind)?.food);
  const plant = ripe ?? ordered.find(p => p.growth < MATURE);
  if (!plant) return { next: e, work: null };
  const item = shopItem(plant.kind);
  const result = ripe ? harvestPlant(e, plant.id) : waterPlant(e, plant.id);
  if (!result.ok) return { next: e, work: null };
  return {
    next: result.next,
    work: { dragonId: dragon.id, plantId: plant.id, action: ripe ? "harvest" : "water", icon: ripe ? item?.icon ?? "🌾" : "💧",
      message: ripe ? "Your dragon harvested " + item?.name + "!" : "Your dragon watered " + item?.name + "!" }
  };
}
export function availableFood(e: Economy, id: string) {
  return (e.food[id] || 0) + (hasGarden(e) ? e.plants.filter(p => !p.stored && p.kind === id && p.growth >= MATURE).length : 0);
}
export function feedAnimal(e: Economy, id: string, foodId: string): Change {
  const pet = petInfo(e, id);
  const food = shopItem(foodId);
  if (!hasGarden(e) || !pet || pet.stored) return fail(e, "Choose an animal in your garden!");
  if (!food?.food || availableFood(e, foodId) < 1) return fail(e, "Grow some food in your garden first.");
  const nextFood = { ...e.food };
  let plants = e.plants;
  if (nextFood[foodId] > 0) nextFood[foodId] -= 1;
  else {
    const ripe = plants.find(p => !p.stored && p.kind === foodId && p.growth >= MATURE);
    if (!ripe) return fail(e, "This food is not ripe yet.");
    plants = plants.map(p => p.id === ripe.id ? { ...p, growth: 0 } : p);
  }
  const growth = Math.min(PET_MATURE, pet.growth + 1);
  const satisfiesCraving = foodId === pet.craving;
  const next = { ...e, gardenReady: hasBloom(e), food: nextFood, plants, animals: e.animals.map(animal => animal.id === id ? {
    ...animal, growth, lastFed: satisfiesCraving ? Date.now() : animal.lastFed,
    craving: satisfiesCraving ? nextCraving(pet.craving) : pet.craving,
  } : animal) };
  const name = petInfo(next, id)?.name ?? pet.name;
  return success(next, growth >= PET_MATURE && !pet.grown ? name + " is fully grown!" : pet.grown ? name + " enjoyed the food!" : pet.name + " grew a little bigger!");
}
export function chooseCompanion(e: Economy, id: string): Change {
  const pet = petInfo(e, id);
  if (!pet) return fail(e, "Choose an animal first!");
  return success({ ...e, animals: e.animals.map(a => a.id === id ? { ...a, stored: false } : a), companionPet: id, activePet: id, drawnPetHidden: true }, pet.name + " will follow you around the games!");
}
export function clearCompanion(e: Economy): Change {
  return success({ ...e, companionPet: null, activePet: null, drawnPetHidden: false }, "Your animal has stopped following you and is back in the garden.");
}

export function chooseDrawnPet(e: Economy): Change {
  return success({ ...e, companionPet: null, activePet: null, drawnPetHidden: false }, "Your drawn pet will follow you now.");
}

export function isHungry(pet: { lastFed: number }, now: number = Date.now()) {
  return !pet.lastFed || now - pet.lastFed >= HUNGER_INTERVAL;
}
// Consume the particular food requested, from a harvested supply or a ripe plant.
export function takeFruit(e: Economy, foodId: Craving): Change {
  const food = cravingInfo(foodId);
  const missing = "No " + food.plural + "! Grow and harvest " + food.plural + " in your garden first.";
  if (availableFood(e, foodId) < 1) return fail(e, missing);
  if ((e.food[foodId] || 0) > 0) {
    return success({ ...e, food: { ...e.food, [foodId]: e.food[foodId] - 1 } }, "Your pet enjoyed " + food.article + "!");
  }
  const ripe = e.plants.find(p => !p.stored && p.kind === foodId && p.growth >= MATURE);
  if (!ripe) return fail(e, missing);
  return success({ ...e, gardenReady: hasBloom(e), plants: e.plants.map(p => p.id === ripe.id ? { ...p, growth: 0 } : p) }, "Your pet enjoyed " + food.article + "!");
}
export function takeStrawberry(e: Economy): Change { return takeFruit(e, "strawberry"); }
export function feedSnack(e: Economy, id: string, now: number = Date.now()): Change {
  const pet = petInfo(e, id);
  if (!pet) return fail(e, "Choose a pet first.");
  if (!isHungry(pet, now)) return fail(e, pet.name + " is not hungry yet.");
  const snack = takeFruit(e, pet.craving);
  if (!snack.ok) return snack;
  const growth = Math.min(PET_MATURE, pet.growth + 1);
  return success({ ...snack.next, animals: snack.next.animals.map(animal => animal.id === pet.id ? { ...animal, growth, lastFed: now, craving: nextCraving(pet.craving) } : animal) }, pet.name + " enjoyed " + cravingInfo(pet.craving).article + "!");
}
export function feedCompanion(e: Economy, now: number = Date.now()): Change {
  return e.companionPet ? feedSnack(e, e.companionPet, now) : fail(e, "Choose a pet first.");
}



// One management menu for displayed items, stored items, and the garden itself.
export type ManageTarget = { kind: "plant" | "pot"; id: number } | { kind: "item"; id: string } | { kind: "pet"; id: string; following?: boolean };
export type ManageAction = "take" | "sale";
export function managedItem(e: Economy, target: ManageTarget): { name: string; price: number; stored: boolean; saleBlocked?: string } | null {
  if (target.kind === "pet") {
    const p = petInfo(e, target.id);
    return p ? { name: p.name, price: p.paidPrice, stored: p.stored } : null;
  }
  if (target.kind === "plant" || target.kind === "pot") {
    const p = e.plants.find(p => p.id === target.id);
    if (!p) return null;
    const item = shopItem(target.kind === "pot" ? p.pot : p.kind);
    return item ? { name: item.name, price: target.kind === "pot" ? item.price : salePrice(p), stored: target.kind === "plant" && !!p.stored, saleBlocked: target.kind === "plant" && !e.gardenReady && p.growth < MATURE && e.plants.length === 1 ? "Grow your first flower before selling it." : undefined } : null;
  }
  const item = shopItem(target.id as string);
  if (!item || !e.owned[item.id] || item.kind === "pet") return null;
  const active = item.kind === "garden" ? hasGarden(e) : e.activeCan === item.id || decorationsPlaced(e).includes(item.id);
  return { name: item.name, price: item.price, stored: !active };
}
export function restoreStored(e: Economy, target: ManageTarget): Change {
  if (!hasGarden(e)) return fail(e, "Put your garden back first!");
  if (target.kind === "plant") {
    const p = e.plants.find(p => p.id === target.id && p.stored);
    return p ? success({ ...e, plants: e.plants.map(x => x.id === p.id ? { ...x, stored: false } : x) }, shopItem(p.kind)?.name + " is back in your garden!") : fail(e, "This plant is already in the garden.");
  }
  if (target.kind === "pet") {
    const p = petInfo(e, target.id);
    return p?.stored ? success({ ...e, animals: e.animals.map(x => x.id === p.id ? { ...x, stored: false } : x) }, p.name + " is back in your garden!") : fail(e, "This animal is already in the garden.");
  }
  return fail(e, "Choose a stored plant or animal.");
}
export function managePurchase(e: Economy, target: ManageTarget, action: ManageAction): Change {
  const info = managedItem(e, target);
  if (!info) return fail(e, "This item is no longer available.");
  if (action === "sale" && info.saleBlocked) return fail(e, info.saleBlocked);
  if (action === "sale" && e.coins + info.price > MAX_COINS) return fail(e, "Spend some coins first so your wallet has room.");
  if (action === "take" && info.stored) return fail(e, "This item is already in your bag.");
  if (target.kind === "plant") {
    if (action === "sale") return sellPlant(e, target.id);
    return success({ ...e, plants: e.plants.map(p => p.id === target.id ? { ...p, stored: true } : p) }, info.name + " is safe in your bag.");
  }
  if (target.kind === "pet") {
    if (action === "sale") return sellPet(e, target.id);
    const wasCompanion = e.companionPet === target.id;
    const returnToGarden = wasCompanion && target.following === true;
    // A following animal goes back to the garden first; a garden animal goes into storage.
    return success({ ...e, animals: e.animals.map(p => p.id === target.id ? { ...p, stored: !returnToGarden } : p),
      companionPet: wasCompanion ? null : e.companionPet, activePet: e.activePet === target.id ? null : e.activePet,
      drawnPetHidden: wasCompanion ? false : e.drawnPetHidden }, returnToGarden ? info.name + " is back in your garden." : info.name + " is safe in your bag.");
  }
  if (target.kind === "pot") {
    const p = e.plants.find(p => p.id === target.id)!;
    const owned = { ...e.owned };
    if (action === "take") owned[p.pot] = (owned[p.pot] || 0) + 1;
    return success({ ...e, owned, plants: e.plants.map(x => x.id === p.id ? { ...x, pot: "" } : x), coins: e.coins + (action === "sale" ? info.price : 0) },
      action === "sale" ? info.name + " sold for " + info.price + " coins!" : info.name + " is back in your bag.");
  }
  const id = target.id as string;
  if (id === "birdhouse") return action === "take" ? removeBirdhouse(e) : sellBirdhouse(e);
  if (id === "garden") {
    if (action === "take") return success({ ...e, gardenStored: true }, "Your garden is put away. Restore it from the shop whenever you like.");
    const owned = { ...e.owned }; delete owned.garden;
    return success({ ...e, owned, coins: e.coins + info.price, gardenStored: false,
      activeCan: null, activeDecor: null, placedDecor: [], plants: e.plants.map(p => ({ ...p, stored: true })),
      animals: e.animals.map(p => ({ ...p, stored: true })), companionPet: null, activePet: null, drawnPetHidden: false },
      "Garden sold for " + info.price + " coins. Your plants, animals and tools are safe in storage.");
  }
  const next = { ...withDecorations(e, decorationsPlaced(e).filter(x => x !== id)), activeCan: e.activeCan === id ? null : e.activeCan };
  if (action === "take") return success(next, info.name + " is back in your bag.");
  const owned = { ...e.owned };
  if (owned[id] > 1) owned[id]--; else delete owned[id];
  return success({ ...next, owned, coins: e.coins + info.price }, info.name + " sold for " + info.price + " coins!");
}

// The upgrade is permanent, but repeated wolf hits can damage its fence.
export function fortifyGarden(e: Economy): Change {
  if (!hasGarden(e)) return fail(e, "Buy or restore your garden first.");
  if (e.gardenFortified) return fail(e, "Your garden is already protected!");
  if (e.coins < GARDEN_PROTECTION_PRICE) return fail(e, "You need " + GARDEN_PROTECTION_PRICE + " coins.");
  return success({ ...e, coins: e.coins - GARDEN_PROTECTION_PRICE, gardenFortified: true, fenceHoles: 0, fenceNeedsCheck: false, fenceCheckedDay: localGardenDay() },
    "Your garden is stronger! Check the fence for holes every day.");
}
export function wolfVisit(e: Economy, roll: number, choice: number): Change {
  if (!hasGarden(e)) return fail(e, "The garden is closed.");
  const holes = e.fenceHoles ?? 0;
  if (e.gardenFortified && holes === 0) {
    const damage = roll < .35;
    return success({ ...e, fenceHoles: Math.min(3, holes + (damage ? 1 : 0)), fenceNeedsCheck: true },
      "The wolf hit your fence, but stayed outside! Check for holes.");
  }
  // An unrepaired hole can let a wolf in; the next inspection is due after any hit.
  if (e.gardenFortified) e = { ...e, fenceNeedsCheck: true };
  const animals = e.animals.filter(p => !p.stored && p.id !== e.companionPet && p.kind !== "bird");
  const planted = e.plants.filter(p => !p.stored);
  // Protect the only unbloomed tutorial flower, so a new player cannot get stuck.
  const plants = planted.filter(() => e.gardenReady || e.plants.length > 1);
  const eatAnimal = animals.length > 0 && (roll < .30 || (!plants.length && roll < .40));
  const eatPlant = plants.length > 0 && (roll < .15 || (roll >= .30 && roll < .50) || (!animals.length && roll < .50));
  if (eatAnimal || eatPlant) {
    let next = e;
    const eaten: string[] = [];
    if (eatAnimal) {
      const victim = animals[Math.min(animals.length - 1, Math.max(0, Math.floor(choice * animals.length)))];
      eaten.push(petInfo(e, victim.id)?.name ?? "animal");
      next = removeAnimal(next, victim.id, victim.kind);
    }
    if (eatPlant) {
      const victim = plants[Math.min(plants.length - 1, Math.max(0, Math.floor(choice * plants.length)))];
      eaten.push(shopItem(victim.kind)?.name ?? "plant");
      const owned = { ...next.owned };
      if (victim.pot) owned[victim.pot] = (owned[victim.pot] || 0) + 1;
      next = { ...next, owned, plants: next.plants.filter(p => p.id !== victim.id) };
    }
    return success(next, "The wolf got into the garden and ate your " + eaten.join(" and ") + "! Check your fence for holes.");
  }
  const dirty = e.gardenMess ?? [];
  const nextMessId = Math.max(1, e.nextMessId ?? 1, ...dirty.map(mess => mess.id + 1));
  const count = Math.min(36 - dirty.length, choice < .5 ? 2 : 3);
  const newMess: GardenMess[] = Array.from({ length: Math.max(0, count) }, (_, i) => ({
    id: nextMessId + i, kind: messKinds[(Math.floor(roll * 10) + i) % messKinds.length],
  }));
  return success({ ...e, gardenMess: [...dirty, ...newMess], nextMessId: nextMessId + newMess.length },
    "The wolf made a mess! Tap the dirty spots, then tap Clean.");
}
export function cleanGardenMess(e: Economy, id: number): Change {
  if (!hasGarden(e) || !(e.gardenMess ?? []).some(mess => mess.id === id)) return fail(e, "That spot is already clean.");
  return success({ ...e, gardenMess: (e.gardenMess ?? []).filter(mess => mess.id !== id) }, "Your garden is a little cleaner!");
}

export function localGardenDay(date = new Date()) {
  return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
}
export function inspectFence(e: Economy, day = localGardenDay()): Change {
  if (!hasGarden(e) || !e.gardenFortified) return fail(e, "Make your garden stronger first.");
  const holes = e.fenceHoles ?? 0;
  return success({ ...e, fenceCheckedDay: day, fenceNeedsCheck: false }, holes ? "You found " + holes + (holes === 1 ? " hole!" : " holes!") + " Repair the fence to keep wolves out." : "No holes! Your fence is strong.");
}
export function repairFence(e: Economy): Change {
  if (!hasGarden(e) || !e.gardenFortified) return fail(e, "Make your garden stronger first.");
  if (e.fenceNeedsCheck || e.fenceCheckedDay !== localGardenDay()) return fail(e, "Check the fence for holes first.");
  const holes = e.fenceHoles ?? 0;
  if (!holes) return fail(e, "There are no holes to repair.");
  return success({ ...e, fenceHoles: holes - 1 }, holes === 1 ? "All holes repaired! Your fence is strong again." : "One hole repaired!");
}
