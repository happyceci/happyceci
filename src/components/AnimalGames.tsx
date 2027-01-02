import { calculateGift } from "./giftDelivery";
import { accountStorageKey, gameAccountId, gameStorageKey } from "./accountStorage";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { drawingPrizes, drawingPrize, isMoldTool, type PrizeTool } from "./prizeCatalog";

import { MAX_COINS, emptyEconomy, readEconomy, exchangeStars, buyItem, useItem, waterPlant, dragonGardenTurn, sellPlant, sellPet, adoptBird, releaseBird, removeBirdhouse, sellBirdhouse, harvestPlant, feedAnimal, chooseCompanion, clearCompanion, chooseDrawnPet, feedSnack, takeStrawberry, managePurchase, restoreStored, fortifyGarden, inspectFence, repairFence, wolfVisit, cleanGardenMess, type ManageTarget, type ManageAction, type Economy, type ActionResult } from "./shopEconomy";

const prizeKey = "happyceci.animal-prizes.v1";
type PrizeProgress = { won: number; claimed: number; matchWins: number; downgraded: number[]; economy: Economy; ownerGift?: { playerId: string; credited: number; discarded?: number } };
type WinOutcome = { special: boolean; downgraded: boolean };
const emptyProgress: PrizeProgress = { won: 0, claimed: 0, matchWins: 0, downgraded: [], economy: emptyEconomy };
function goldenLuck(mistakes: number) { return Math.max(0, 100 - mistakes * 20); }
function pairCount(matchWins: number) { return Math.min(12, 4 + matchWins); }
type Prize = { name: string; icon: string; special: boolean; drawingTool?: PrizeTool };

function prizeFor(index: number, downgraded = false): Prize {
  const special = index % 2 === 1 && !downgraded;
  const drawing = drawingPrizes[index];
  if (drawing) return { name: drawing.name, icon: drawing.icon, special, drawingTool: drawing.tool };
  return { name: special ? "3 prize stars" : "1 prize star", icon: special ? "🌟🌟🌟" : "⭐", special };
}
function earnedStars(progress: Pick<PrizeProgress, "claimed" | "downgraded">) {
  return progress.claimed + 2 * Math.floor(progress.claimed / 2) - 2 * progress.downgraded.filter(index => index < progress.claimed).length;
}
function readProgress(): PrizeProgress {
  try {
    const stored = localStorage.getItem(gameStorageKey(prizeKey));
    if (stored === null) {
      // Record the starting balance once, before the player spends anything.
      localStorage.setItem(gameStorageKey(prizeKey), JSON.stringify(emptyProgress));
      return emptyProgress;
    }
    const data = JSON.parse(stored);
    const won = Number.isSafeInteger(data.won) && data.won >= 0 ? data.won : 0;
    const claimed = Number.isSafeInteger(data.claimed) ? Math.max(0, Math.min(won, data.claimed)) : 0;
    const matchWins = Number.isSafeInteger(data.matchWins) ? Math.max(0, Math.min(won, data.matchWins)) : 0;
    const downgraded: number[] = Array.isArray(data.downgraded) ?
      [...new Set<number>(data.downgraded.filter((index: unknown): index is number =>
        typeof index === "number" && Number.isSafeInteger(index) && index >= 0 && index < won && index % 2 === 1))] : [];
    const gift = data.ownerGift;
    const ownerGift = typeof gift?.playerId === "string" && Number.isSafeInteger(gift.credited) && gift.credited >= 0 ? {playerId: gift.playerId, credited: gift.credited, discarded: Number.isSafeInteger(gift.discarded) ? Math.max(0, Math.min(gift.credited, gift.discarded)) : 0} : undefined;
    return { won, claimed, matchWins, downgraded, ownerGift, economy: readEconomy(data.economy, earnedStars({ claimed, downgraded })) };
  } catch { return emptyProgress; }
}
export function usePrizeProgress() {
  const [progress, setProgress] = useState<PrizeProgress>(emptyProgress);
  const current = useRef(progress);
  useEffect(() => {
    function load() {
      current.current = readProgress();
      setProgress(current.current);
    }
    load();
    function onStorage(event: StorageEvent) {
      if (event.key === gameStorageKey(prizeKey) || event.key === null) load();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  const [playerId, setPlayerId] = useState("");
  const [giftNotice, setGiftNotice] = useState(0);
  const [giftStatus, setGiftStatus] = useState("");
  const [pendingGiftCoins, setPendingGiftCoins] = useState(0);
  const [giftChecking, setGiftChecking] = useState(false);
  const checkGiftRef = useRef<() => void>(() => {});
  const reportBalanceRef = useRef<() => void>(() => {});
  useEffect(() => {
    let live = true, busy = false, manualRequested = false;
    let noticeTimer: number | undefined;
    const pulse = async (manual = false) => {
      if (!live || document.hidden) return;
      if(manual){manualRequested=true;setGiftChecking(true);setGiftStatus("Checking for gifts…");}
      if (busy) return;
      busy = true;
      let resultMessage = "";
      const sync = async () => {
        if (!live) return;
        const saved = readProgress();
        const expectedAccountId=gameAccountId();
        const post=(data:object)=>fetch("/api/player/pulse", {
          method: "POST", headers: {"Content-Type": "application/json"},
          credentials: "same-origin", cache: "no-store",
          body: JSON.stringify({...data,expectedAccountId}),
          signal:typeof AbortSignal.timeout==="function"?AbortSignal.timeout(10000):undefined,
        });
        const response = await post({id:saved.ownerGift?.playerId,ack:saved.ownerGift?.credited,discarded:saved.ownerGift?.discarded,balance:saved.economy.coins});
        if(!live)return;
        if(response.status===409){
          // Don't credit anything into another account's browser save.
          const changed=await response.json();
          if(typeof changed.accountId==="string"&&/^[0-9a-f-]{36}$/i.test(changed.accountId)){
            localStorage.setItem(accountStorageKey,changed.accountId);
            window.location.reload();
          }else if(changed.accountId===null){
            localStorage.removeItem(accountStorageKey);
            window.location.reload();
          }
          resultMessage="Your account changed. Refresh and try again.";
          return;
        }
        if(!response.ok){
          resultMessage=response.status===401?"Sign in again to receive your coins.":"Could not check for gifts. Try again.";
          return;
        }
        const gift = await response.json();
        if (typeof gift.id !== "string" || !Number.isSafeInteger(gift.totalSent) || !Number.isSafeInteger(gift.credited) || gift.totalSent<gift.credited || gift.credited<0) {
          resultMessage="Could not check for gifts. Try again.";
          return;
        }
        if(gift.registered&&gift.id!==expectedAccountId){resultMessage="Your account changed. Refresh and try again.";return;}
        setPlayerId(gift.id);
        const latest = readProgress();
        const localCredited=latest.ownerGift?.playerId === gift.id ? latest.ownerGift.credited : 0;
        const localDiscarded=latest.ownerGift?.playerId === gift.id ? latest.ownerGift.discarded ?? 0 : 0;
        const serverDiscarded=Number.isSafeInteger(gift.discarded) ? Math.max(0,Math.min(gift.credited,gift.discarded)) : 0;
        const {amount,credited,pending,discarded,overflow}=calculateGift(Math.max(saved.economy.coins,latest.economy.coins),localCredited,gift.credited,gift.totalSent,MAX_COINS,localDiscarded,serverDiscarded);
        const notFit = Math.max(0, serverDiscarded - localDiscarded) + overflow;
        if (amount || latest.ownerGift?.playerId !== gift.id || latest.ownerGift.credited !== credited || (latest.ownerGift.discarded ?? 0) !== discarded) {
          const next = {...latest, ownerGift:{playerId:gift.id,credited,discarded}, economy:{...latest.economy,coins:latest.economy.coins+amount}};
          // The receipt and balance are stored together before acknowledgement.
          try{localStorage.setItem(gameStorageKey(prizeKey), JSON.stringify(next));}
          catch{resultMessage="Your browser could not save the coins. Free some storage and check again.";setPendingGiftCoins(Math.max(0,gift.totalSent-gift.credited));return;}
          current.current = next;
          setProgress(next);
          if(amount) {
            resultMessage="You received "+amount+" game coins!"+(notFit ? " "+notFit+" extra coins did not fit." : "");
            setGiftStatus(resultMessage);
            setGiftNotice(amount);
            window.clearTimeout(noticeTimer);
            noticeTimer = window.setTimeout(() => setGiftNotice(0), 7000);
          }
        }
        setPendingGiftCoins(pending);
        if(notFit && !amount) {
          resultMessage=latest.economy.coins===MAX_COINS?"Your wallet is full. Extra gift coins did not fit.":"Extra gift coins did not fit.";
          setGiftStatus(resultMessage);
        }
        if(!resultMessage)resultMessage="No new coins waiting.";
        if (credited > gift.credited) {
          // Send the new balance alongside the receipt, even when a prior
          // acknowledgement was interrupted after the local save succeeded.
          const ack = await post({id:gift.id,ack:credited,discarded,balance:current.current.economy.coins});
          if(!ack.ok&&ack.status!==409&&!amount)resultMessage="Coins saved. Checking delivery again soon.";
        }
      };
      try {
        let acquired=false;
        if (navigator.locks?.request) {
          try{await navigator.locks.request("happyceci-owner-gift",async()=>{acquired=true;await sync();});}
          catch(error){if(acquired)throw error;await sync();}
        } else await sync();
      } catch { resultMessage="Could not check for coins. Check your connection and try again."; }
      finally {
        busy = false;
        if(live){
          if(manualRequested){setGiftStatus(resultMessage || "Checking again soon.");setGiftChecking(false);}
          else if(resultMessage.startsWith("Could not")||resultMessage.startsWith("Sign in")||resultMessage.startsWith("Your browser"))setGiftStatus(resultMessage);
          else if(resultMessage==="No new coins waiting.")setGiftStatus(old=>old.startsWith("Could not")||old.startsWith("Sign in")||old.startsWith("Your browser")||old.includes("Coins are waiting until you spend some")?"":old);
        }
        manualRequested=false;
      }
    };
    checkGiftRef.current=()=>void pulse(true);
    const check=()=>void pulse();
    reportBalanceRef.current=check;
    void pulse();
    const timer = window.setInterval(check, 10000);
    window.addEventListener("hashchange", check);
    window.addEventListener("focus", check);
    window.addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      live = false;
      checkGiftRef.current=()=>{};
      reportBalanceRef.current=()=>{};
      window.clearInterval(timer);
      window.clearTimeout(noticeTimer);
      window.removeEventListener("hashchange", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("pageshow", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  // Quickly report purchases/sales to the owner instead of waiting for the
  // next periodic check. No balance update can re-open a settled receipt.
  useEffect(() => {
    if (progress.economy.coins < MAX_COINS) {
      setGiftStatus(old => old.startsWith("Your wallet is full") ? "" : old);
    }
    const timer = window.setTimeout(() => reportBalanceRef.current(), 400);
    return () => window.clearTimeout(timer);
  }, [progress.economy.coins]);
  function update(next: PrizeProgress) {
    current.current = next;
    setProgress(next);
    try { localStorage.setItem(gameStorageKey(prizeKey), JSON.stringify(next)); } catch { /* Keep progress for this visit. */ }
  }
  function win(game: "guess" | "match", mistakes: number): WinOutcome {
    const latest = current.current;
    const plannedGold = latest.won % 2 === 1;
    const downgraded = plannedGold && game === "match" && Math.random() * 100 >= goldenLuck(mistakes);
    update({
      ...latest, won: latest.won + 1,
      matchWins: latest.matchWins + (game === "match" ? 1 : 0),
      downgraded: downgraded ? [...latest.downgraded, latest.won] : latest.downgraded,
    });
    return { special: plannedGold && !downgraded, downgraded };
  }
  function claim(): Prize | null {
    const latest = current.current;
    if (latest.claimed >= latest.won) return null;
    const prize = prizeFor(latest.claimed, latest.downgraded.includes(latest.claimed));
    update({ ...latest, claimed: latest.claimed + 1 });
    return prize;
  }
  function apply(change: (e: Economy, stars: number) => ActionResult & { next: Economy }): ActionResult {
    const latest = current.current;
    const result = change(latest.economy, earnedStars(latest) - latest.economy.spentStars);
    if (result.ok) update({ ...latest, economy: result.next });
    return { ok: result.ok, message: result.message };
  }
  return { progress, playerId, giftNotice, giftStatus, pendingGiftCoins, giftChecking, checkGifts:()=>checkGiftRef.current(), win, claim, stars: earnedStars(progress) - progress.economy.spentStars,
    exchange: () => apply(exchangeStars),
    buy: (id: string) => apply(e => buyItem(e, id)),
    use: (id: string, target?: number) => apply(e => useItem(e, id, target)),
    water: (target: number) => apply(e => waterPlant(e, target)),
    helpDragon: (previousDragonId?: string, previousPlantId?: number) => {
      const latest = current.current;
      const inGarden = typeof window !== "undefined" && window.location.hash === "#my-garden" && !document.hidden;
      const result = dragonGardenTurn(latest.economy, inGarden, previousDragonId, previousPlantId);
      if (result.work) update({ ...latest, economy: result.next });
      return result.work;
    },
    manage: (target: ManageTarget, action: ManageAction) => apply(e => managePurchase(e, target, action)),
    restore: (target: ManageTarget) => apply(e => restoreStored(e, target)),
    fortify: () => apply(fortifyGarden),
    inspect: () => apply(e => inspectFence(e)),
    repair: (slot?: number) => apply(e => repairFence(e, slot)),
    wolf: () => apply(e => wolfVisit(e, Math.random(), Math.random())),
    clean: (id: number) => apply(e => cleanGardenMess(e, id)),
    sell: (target: number) => apply(e => sellPlant(e, target)),
    sellPet: (id: string) => apply(e => sellPet(e, id)),
    adoptBird: () => apply(adoptBird),
    releaseBird: (id: string) => apply(e => releaseBird(e, id)),
    removeBirdhouse: () => apply(removeBirdhouse),
    sellBirdhouse: () => apply(sellBirdhouse),
    harvest: (target: number) => apply(e => harvestPlant(e, target)),
    feedAnimal: (id: string, food: string) => apply(e => feedAnimal(e, id, food)),
    chooseCompanion: (id: string) => apply(e => chooseCompanion(e, id)),
    clearCompanion: () => apply(clearCompanion),
    chooseDrawnPet: () => apply(chooseDrawnPet),
    feedSnack: (id: string) => apply(e => feedSnack(e, id)),
    feedDrawnPet: () => apply(takeStrawberry),
  };
}
export function PrizeChest({ progress, claim }: { progress: PrizeProgress; claim: () => Prize | null }) {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState<Prize | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const pending = progress.won - progress.claimed;
  const gift = revealed ?? (pending > 0 ? prizeFor(progress.claimed, progress.downgraded.includes(progress.claimed)) : null);
  const stars = earnedStars(progress) - progress.economy.spentStars;
  useEffect(() => {
    if (!open) return;
    close.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
      if (event.key === "Tab") {
        const controls = dialog.current?.querySelectorAll<HTMLElement>("button:not(:disabled), a[href]");
        if (!controls?.length) return;
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialog.current?.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && (document.activeElement === last || !dialog.current?.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
      }
    }
    function onHash() { setOpen(false); }
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, [open]);
  function dismiss() { setOpen(false); trigger.current?.focus(); }
  return <>
    <button ref={trigger} type="button" className="get-prize-button" onClick={() => { setRevealed(null); setOpen(true); }}>
      <span aria-hidden="true">🎁</span> Get prize
      {pending > 0 && <span className="prize-count" aria-label={`${pending} ${pending === 1 ? "prize" : "prizes"} waiting`}>{pending}</span>}
    </button>
    {open && <div className="prize-shade" onClick={dismiss}>
      <div ref={dialog} className="prize-dialog" role="dialog" aria-modal="true" aria-labelledby="prize-title" onClick={(event) => event.stopPropagation()}>
        <button ref={close} className="prize-close" type="button" aria-label="Close prizes" onClick={dismiss}>×</button>
        <h1 id="prize-title">{revealed ? "Your prize!" : gift ? gift.special ? "Special prize!" : "You won a prize!" : "Prizes"}</h1>
        {gift ? <>
          <button type="button" className={`gift-button ${gift.special ? "gift-gold" : "gift-red"} ${revealed ? "gift-open" : ""}`}
            disabled={!!revealed} aria-label={revealed ? "Opened gift" : gift.special ? "Open golden prize box" : "Open red prize box"}
            onClick={() => { const item = claim(); if (item) { setRevealed(item); close.current?.focus(); } }}>
            <span className="gift-sparkles" aria-hidden="true">✦<span>✧</span>✦</span>
            <span className="gift-bow" aria-hidden="true" />
            <span className="gift-lid" aria-hidden="true" />
            <span className="gift-body" aria-hidden="true" />
            {revealed && <span className="gift-reveal" aria-hidden="true">{revealed.drawingTool === "star" ? <span className="star-mold-icon gift-star-mold" /> : revealed.drawingTool && isMoldTool(revealed.drawingTool) ?
                <span className="round-mold gift-round-mold" style={{ "--mold-color": drawingPrize(revealed.drawingTool).tint } as CSSProperties}>{revealed.icon}</span> : revealed.icon}</span>}
          </button>
          {revealed ? <div className="prize-result" role="status">
            <strong>{revealed.name}!</strong>
            {revealed.drawingTool && <span className="prize-bonus">+{revealed.special ? 3 : 1} prize {revealed.special ? "stars" : "star"}</span>}
            {revealed.drawingTool && <a className="prize-action" href="#pet-studio" onClick={() => setOpen(false)}>{isMoldTool(revealed.drawingTool) ? "Use my new mold" : "Use my new drawing tool"}</a>}
            {pending > 0 && <button className="prize-action" type="button" onClick={() => setRevealed(null)}>Open next prize</button>}
          </div> : <p className="prize-instruction">Tap the box to open it!</p>}
        </> : <div className="prize-empty"><span aria-hidden="true">🎁</span><p>Win an Animal Game to earn a prize!</p><a className="prize-action" href="#animal-games" onClick={() => setOpen(false)}>Play Animal Games</a></div>}
        {progress.claimed > 0 && <div className="prize-collection" aria-label="Prizes collected">
          <strong className="prize-collection-heading">My prizes · {Math.min(progress.claimed, drawingPrizes.length)} / {drawingPrizes.length} drawing tools</strong>
          {drawingPrizes.slice(0, progress.claimed).map((item) => <span key={item.tool}>{item.icon} {item.name}</span>)}
          {stars > 0 && <span>🌟 {stars} prize {stars === 1 ? "star" : "stars"}</span>}
        </div>}
      </div>
    </div>}
  </>;
}

const animals = [
  { name: "Cow", icon: "🐄", clue: "Which animal says moo?" },
  { name: "Lion", icon: "🦁", clue: "Which big cat is famous for its thick mane and loud roar?" },
  { name: "Duck", icon: "🦆", clue: "Which animal says quack and has a flat bill?" },
  { name: "Rabbit", icon: "🐰", clue: "Which animal loves to hop and has long ears?" },
  { name: "Elephant", icon: "🐘", clue: "Which animal has a long trunk?" },
  { name: "Frog", icon: "🐸", clue: "Which little animal croaks and jumps into ponds?" },
  { name: "Dog", icon: "🐶", clue: "Which pet barks and wags its tail?" },
  { name: "Cat", icon: "🐱", clue: "Which pet purrs and says meow?" },
  { name: "Horse", icon: "🐴", clue: "Which farm animal neighs and can gallop?" },
  { name: "Pig", icon: "🐷", clue: "Which farm animal oinks and has a round snout?" },
  { name: "Sheep", icon: "🐑", clue: "Which farm animal says baa and grows soft wool?" },
  { name: "Goat", icon: "🐐", clue: "Which farm animal often has a little beard and climbs rocky hills?" },
  { name: "Hen", icon: "🐔", clue: "Which farm bird clucks and lays eggs?" },
  { name: "Rooster", icon: "🐓", clue: "Which farm bird crows cock-a-doodle-doo?" },
  { name: "Turkey", icon: "🦃", clue: "Which bird gobbles and spreads a fan-shaped tail?" },
  { name: "Dolphin", icon: "🐬", clue: "Which ocean mammal has a curved smile and often leaps beside boats?" },
  { name: "Whale", icon: "🐳", clue: "Which enormous ocean mammal is famous for its underwater songs?" },
  { name: "Shark", icon: "🦈", clue: "Which ocean fish has a pointed fin and many rows of sharp teeth?" },
  { name: "Octopus", icon: "🐙", clue: "Which sea animal has eight arms?" },
  { name: "Crab", icon: "🦀", clue: "Which sea animal has two claws and often walks sideways?" },
  { name: "Turtle", icon: "🐢", clue: "Which reptile carries a hard shell on its back?" },
  { name: "Penguin", icon: "🐧", clue: "Which black-and-white bird waddles and swims instead of flying?" },
  { name: "Polar bear", icon: "🐻‍❄️", clue: "Which large white bear lives in the Arctic?" },
  { name: "Panda", icon: "🐼", clue: "Which black-and-white bear loves to eat bamboo?" },
  { name: "Koala", icon: "🐨", clue: "Which animal from Australia spends much of its day in eucalyptus trees?" },
  { name: "Kangaroo", icon: "🦘", clue: "Which animal hops on two large feet and carries its baby in a pouch?" },
  { name: "Zebra", icon: "🦓", clue: "Which horse-like animal has black and white stripes?" },
  { name: "Giraffe", icon: "🦒", clue: "Which animal has the longest neck and eats leaves high in trees?" },
  { name: "Monkey", icon: "🐒", clue: "Which playful primate often swings through trees using its long tail?" },
  { name: "Gorilla", icon: "🦍", clue: "Which large ape walks on its knuckles and sometimes beats its chest?" },
  { name: "Fox", icon: "🦊", clue: "Which clever woodland animal often has reddish fur and a bushy tail?" },
  { name: "Owl", icon: "🦉", clue: "Which bird hoots at night and has big round eyes?" },
  { name: "Eagle", icon: "🦅", clue: "Which bird of prey soars high and catches food with powerful talons?" },
  { name: "Butterfly", icon: "🦋", clue: "Which colorful insect grows from a caterpillar?" },
  { name: "Bee", icon: "🐝", clue: "Which buzzing insect makes honey?" },
  { name: "Ladybug", icon: "🐞", clue: "Which tiny beetle usually has a red back with black spots?" },
  { name: "Snail", icon: "🐌", clue: "Which slow-moving creature carries a spiral shell?" },
  { name: "Crocodile", icon: "🐊", clue: "Which large reptile has a long snout full of teeth and swims in rivers?" },
  { name: "Hippo", icon: "🦛", clue: "Which enormous animal spends much of its day in water and has a very wide mouth?" },
  { name: "Rhino", icon: "🦏", clue: "Which large animal has one or two horns on its nose?" },
  { name: "Tiger", icon: "🐅", clue: "Which big cat usually has orange fur with black stripes?" },
  { name: "Leopard", icon: "🐆", clue: "Which big cat has a golden coat with dark rosette-shaped spots?" },
  { name: "Snake", icon: "🐍", clue: "Which long reptile has no legs and slithers?" },
  { name: "Bat", icon: "🦇", clue: "Which flying mammal often sleeps upside down?" },
  { name: "Mouse", icon: "🐭", clue: "Which tiny rodent has little round ears and squeaks?" },
  { name: "Squirrel", icon: "🐿️", clue: "Which woodland rodent has a bushy tail and collects nuts?" },
  { name: "Camel", icon: "🐪", clue: "Which desert animal carries a hump on its back?" },
  { name: "Flamingo", icon: "🦩", clue: "Which tall pink bird often stands on one leg?" },
  { name: "Peacock", icon: "🦚", clue: "Which male bird displays colorful tail feathers with eye-shaped patterns?" },
  { name: "Sloth", icon: "🦥", clue: "Which slow-moving forest animal often hangs upside down in trees?" },
  { name: "Otter", icon: "🦦", clue: "Which playful river or sea mammal often floats on its back?" },
  { name: "Skunk", icon: "🦨", clue: "Which striped animal protects itself with a very smelly spray?" },
  { name: "Hedgehog", icon: "🦔", clue: "Which little animal curls up into a ball of prickly spines?" },
  { name: "Raccoon", icon: "🦝", clue: "Which animal has a black mask around its eyes and a ringed tail?" },
  { name: "Parrot", icon: "🦜", clue: "Which colorful bird is famous for copying human speech?" },
  { name: "Seal", icon: "🦭", clue: "Which ocean mammal has flippers and rests on rocks or ice?" },
];
type GuessQuestion = { clue: string; answer: number; options: number[] };
type GuessHistory = { remaining: number[]; last: number[] };
const guessHistoryKey = "happyceci.animal-guess-history.v1";
const roundSize = 4;
const animalIds = animals.map((_, index) => index);
let sessionHistory: GuessHistory | null = null;

function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function validIds(value: unknown): number[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id): id is number => Number.isInteger(id) && id >= 0 && id < animals.length))];
}
function nextGuessRound(): GuessQuestion[] {
  let history = sessionHistory;
  try {
    const saved = localStorage.getItem(gameStorageKey(guessHistoryKey));
    if (saved) {
      const value = JSON.parse(saved);
      if (Array.isArray(value.remaining) && Array.isArray(value.last)) {
        history = { remaining: validIds(value.remaining), last: validIds(value.last) };
      }
    }
  } catch { /* The session still avoids repeating rounds without local storage. */ }
  if (!history) history = { remaining: shuffle(animalIds), last: [] };
  let remaining = history.remaining.filter((id) => !history.last.includes(id));
  const selected = remaining.splice(0, roundSize);
  if (selected.length < roundSize) {
    // Exhaust the question deck before reshuffling. Never repeat the immediately prior round.
    const deck = shuffle(animalIds);
    const previous = new Set([...history.last, ...selected]);
    const first = deck.filter((id) => !previous.has(id));
    const later = deck.filter((id) => history!.last.includes(id) && !selected.includes(id));
    selected.push(...first.splice(0, roundSize - selected.length));
    remaining = [...first, ...later];
  }
  sessionHistory = { remaining, last: selected };
  try { localStorage.setItem(gameStorageKey(guessHistoryKey), JSON.stringify(sessionHistory)); } catch { /* Session fallback. */ }
  return selected.map((answer) => ({
    clue: animals[answer].clue,
    answer,
    options: shuffle([answer, ...shuffle(animalIds.filter((id) => id !== answer)).slice(0, 2)]),
  }));
}
function GuessAnimal({ questions, onWin }: { questions: GuessQuestion[]; onWin: () => void }) {
  const [step, setStep] = useState(0);
  const [feedback, setFeedback] = useState("");
  const q = questions[step];
  function answer(index: number) {
    if (index !== q.answer) { setFeedback("Try again!"); return; }
    if (step === questions.length - 1) onWin();
    else { setStep(step + 1); setFeedback("Great job!"); }
  }
  return <div className="animal-game-content">
    <div className="animal-progress">Question {step + 1} of {questions.length}</div>
    <h2>{q.clue}</h2>
    <div className="animal-answers">{q.options.map((id) => <button key={id} type="button" className="animal-answer" onClick={() => answer(id)}>
      <span aria-hidden="true">{animals[id].icon}</span>{animals[id].name}
    </button>)}</div>
    <p className="animal-feedback" role="status">{feedback}</p>
  </div>;
}
function shuffleCards(pairs: number) {
  const chosen = shuffle(animalIds).slice(0, pairs);
  return shuffle([...chosen, ...chosen]);
}
function MatchAnimals({ cards, plannedGold, onWin }: { cards: number[]; plannedGold: boolean; onWin: (mistakes: number) => void }) {
  const [first, setFirst] = useState<number | null>(null);
  const [second, setSecond] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState("");
  const pairs = cards.length / 2;
  const luck = goldenLuck(mistakes);
  const columns = pairs <= 6 ? pairs : pairs <= 8 ? 4 : pairs <= 10 ? 5 : 6;
  useEffect(() => {
    if (second === null) return;
    const timer = window.setTimeout(() => { setFirst(null); setSecond(null); }, 850);
    return () => window.clearTimeout(timer);
  }, [second]);
  function flip(i: number) {
    if (matched.includes(i) || first === i || second !== null) return;
    if (first === null) { setFirst(i); setFeedback(""); return; }
    if (cards[first] === cards[i]) {
      const next = [...matched, first, i];
      setMatched(next);
      setFirst(null);
      setFeedback("Great match!");
      if (next.length === cards.length) onWin(mistakes);
    } else {
      setSecond(i);
      setMistakes(mistakes + 1);
      setFeedback(plannedGold ? `Oops! Golden gift luck fell to ${goldenLuck(mistakes + 1)}%.` : "Not a match. Try again!");
    }
  }
  return <div className="animal-game-content">
    <div className="animal-progress">Pairs found: {matched.length / 2} / {pairs}</div>
    <h2>Find the matching animals!</h2>
    {plannedGold ? <div className="match-luck">
      <span className="match-luck-label"><span aria-hidden="true">✨</span> Golden gift luck: <strong>{luck}%</strong></span>
      <progress aria-label="Golden gift luck" value={luck} max={100} />
    </div> : <div className="match-luck match-red-next"><span aria-hidden="true">🎁</span> Next prize: Red gift</div>}
    <div className="animal-memory animal-memory-growing" style={{ "--match-columns": columns } as CSSProperties}>{cards.map((id, i) => {
      const found = matched.includes(i), visible = found || i === first || i === second;
      return <button key={i} type="button" className={`animal-card ${visible ? "animal-card-up" : ""} ${found ? "animal-card-matched" : ""}`}
        disabled={found || second !== null || i === first} aria-label={visible ? `${animals[id].name}, card ${i + 1}${found ? ", matched" : ""}` : `Turn over card ${i + 1}`}
        onClick={() => flip(i)}>{visible ? animals[id].icon : "?"}</button>;
    })}</div>
    <p className="match-feedback" role="status">{feedback}</p>
  </div>;
}
type Game = "guess" | "match" | "won" | null;
export function AnimalGames({ onWin, matchWins, nextSpecial }: { onWin: (game: "guess" | "match", mistakes: number) => WinOutcome; matchWins: number; nextSpecial: boolean }) {
  const [game, setGame] = useState<Game>(null);
  const [cards, setCards] = useState<number[]>([]);
  const [questions, setQuestions] = useState<GuessQuestion[]>([]);
  const [outcome, setOutcome] = useState<WinOutcome | null>(null);
  const [plannedGold, setPlannedGold] = useState(false);
  const awarded = useRef(false);
  useEffect(() => {
    function onHash() {
      if (window.location.hash === "#animal-play") { setGame(null); awarded.current = false; }
    }
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  function start(next: "guess" | "match") {
    awarded.current = false;
    setOutcome(null);
    setPlannedGold(nextSpecial);
    if (next === "match") setCards(shuffleCards(pairCount(matchWins)));
    else setQuestions(nextGuessRound());
    setGame(next);
  }
  function won(kind: "guess" | "match", mistakes = 0) {
    if (awarded.current) return;
    awarded.current = true;
    setOutcome(onWin(kind, mistakes));
    setGame("won");
  }
  return <section id="animal-play" className="animal-play-stage" aria-label="Play Animal Games">
    {game && game !== "won" ? <button className="back-button animal-back" type="button" onClick={() => setGame(null)}>← Go back</button> :
      <a className="back-button animal-back" href="#animal-games" aria-label="Go back to Animal Games">← Go back</a>}
    <div className="animal-play-panel">
      <h1>Animal Games</h1>
      {game === null && <div className="animal-game-choices">
        <button type="button" className="animal-game-option" onClick={() => start("guess")}><span aria-hidden="true">🐘 🦁</span><strong>Guess the animal</strong></button>
        <button type="button" className="animal-game-option" onClick={() => start("match")}><span aria-hidden="true">🐰 🐰</span><strong>Match the animals</strong><span className="match-level">{pairCount(matchWins)} animal pairs</span></button>
      </div>}
      {game === "guess" && <GuessAnimal questions={questions} onWin={() => won("guess")} />}
      {game === "match" && <MatchAnimals cards={cards} plannedGold={plannedGold} onWin={(mistakes) => won("match", mistakes)} />}
      {game === "won" && <div className="animal-win" role="status">
        <span aria-hidden="true">🏆</span><h2>You won!</h2>
        {outcome?.downgraded ? <p className="match-prize-result match-prize-red">Your golden gift turned into a red gift. You still won a prize!</p> : outcome?.special ? <p className="match-prize-result match-prize-gold">✨ A shining golden gift is waiting for you!</p> : <p className="match-prize-result match-prize-red">A red gift is waiting on the game menu.</p>}
        <a className="prize-action" href="#game-selection">Go get your prize</a>
        <button className="prize-action secondary-prize-action" type="button" onClick={() => setGame(null)}>Play another game</button>
      </div>}
    </div>
  </section>;
}


