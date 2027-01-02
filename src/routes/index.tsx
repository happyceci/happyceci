import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { accountStorageKey, gameStorageKey } from "../components/accountStorage";
import { PetStudio } from "../components/PetStudio";
import { LanguageButton, LanguageDialog, useGameLanguage } from "../components/LanguageMenu";
import { AnimalGames, PrizeChest, usePrizeProgress } from "../components/AnimalGames";
import { CoinBalance, ExchangeControls, ShopScene, GardenScene, GardenFollower } from "../components/GardenShop";
import { hasGarden, availableFood } from "../components/shopEconomy";
import { upgradePetImage } from "../components/petImage";

const petStorageKey = "happyceci.saved-pet.v2";
const legacyPetStorageKey = "happyceci.saved-pet.v1";
const petHelpSteps = [
  "Tap Create now to open your drawing desk.",
  "Pick up a pencil, marker, or colored pencil. Draw your pet on the paper with your mouse or finger.",
  "If you have won a shape mold, select it, pick a color, and tap the paper to draw a perfect shape.",
  "Use the eraser, Undo, or Clear paper if you make a mistake.",
  "When your pet is ready, tap Save my pet. Your pet will follow you around the website, and sometimes it will move.",
  "Grow strawberries in your garden. Tap your pet and choose Feed pet to use one strawberry. A green plus one will appear above its head for three seconds.",
  "If you want to remove your pet, tap it and choose Delete pet."
];

export const Route = createFileRoute("/")({
  component: Home,
  headers: () => ({ "Cache-Control": "no-store" }),
});

function Home() {
  const language = useGameLanguage();
  const prizes = usePrizeProgress();
  const economy = prizes.progress.economy;
  const [ownerSignedIn, setOwnerSignedIn] = useState(false);
  const [playerAccount, setPlayerAccount] = useState<{enabled:boolean;required:boolean;signedIn:boolean}>({enabled:false,required:false,signedIn:false});
  useEffect(()=>{
    let active=true;
    async function checkAccount(){
      try{
        const res=await fetch("/api/account/config",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}",credentials:"same-origin",cache:"no-store"});
        if(!res.ok||!active)return;
        const data=await res.json();
        setPlayerAccount(data);
        const saved=localStorage.getItem(accountStorageKey);
        if(data.signedIn&&data.accountId&&saved!==data.accountId){localStorage.setItem(accountStorageKey,data.accountId);location.reload();}
        if(!data.signedIn&&saved){localStorage.removeItem(accountStorageKey);location.reload();}
        if(data.required&&!data.signedIn&&!ownerSignedIn){
          const owner=await fetch("/api/owner/status",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}",credentials:"same-origin",cache:"no-store"});
          if(!owner.ok&&active)location.replace("/login");
        }
      }catch{/* The game remains playable when optional account services are offline. */}
    }
    void checkAccount();
    const timer=window.setInterval(checkAccount,30000);
    window.addEventListener("pageshow",checkAccount);
    return()=>{active=false;window.clearInterval(timer);window.removeEventListener("pageshow",checkAccount);};
  },[]);
  useEffect(() => {
    let active = true;
    let version = 0;
    async function checkOwner() {
      const check = ++version;
      try {
        const res = await fetch("/api/owner/status", {method:"POST",headers:{"Content-Type":"application/json"},body:"{}",credentials:"same-origin",cache:"no-store"});
        if(active && version === check) setOwnerSignedIn(res.ok);
      } catch { if(active && version === check) setOwnerSignedIn(false); }
    }
    void checkOwner();
    window.addEventListener("pageshow",checkOwner);
    window.addEventListener("hashchange",checkOwner);
    return () => {active=false;window.removeEventListener("pageshow",checkOwner);window.removeEventListener("hashchange",checkOwner);};
  }, []);

  const [savedPet, setSavedPet] = useState<string | null>(null);
  const [petMenuOpen, setPetMenuOpen] = useState(false);
  const [feedFlash, setFeedFlash] = useState(0);
  const [feedError, setFeedError] = useState("");
  const [readingHelp, setReadingHelp] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const helpSpeech = useRef<SpeechSynthesisUtterance | null>(null);
  const petMenu = useRef<HTMLElement>(null);
  const petRevision = useRef(0);

  useEffect(() => {
    let active = true;
    const revision = petRevision.current;
    try {
      const pet = localStorage.getItem(gameStorageKey(petStorageKey));
      const legacy = localStorage.getItem(gameStorageKey(legacyPetStorageKey));
      if (pet?.startsWith("data:image/png;base64,")) {
        setSavedPet(pet);
      } else if (legacy?.startsWith("data:image/png;base64,")) {
        setSavedPet(legacy);
        void upgradePetImage(legacy).then((upgraded) => {
          if (!active || petRevision.current !== revision) return;
          setSavedPet(upgraded);
          try {
            localStorage.setItem(gameStorageKey(petStorageKey), upgraded);
            localStorage.removeItem(gameStorageKey(legacyPetStorageKey));
          } catch {
            // Keep showing the upgraded drawing even if storage is full.
          }
        }).catch(() => { /* Keep the original pet if conversion fails. */ });
      }
    } catch {
      // The app still works if the browser blocks local storage.
    }
    function onStorage(event: StorageEvent) {
      if (event.key !== gameStorageKey(petStorageKey) && event.key !== null) return;
      petRevision.current++;
      setSavedPet(event.newValue?.startsWith("data:image/png;base64,") ? event.newValue : null);
      setPetMenuOpen(false);
      setFeedFlash(0);
    }
    window.addEventListener("storage", onStorage);
    return () => {
      active = false;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  useEffect(() => {
    if (!petMenuOpen) return;
    function closeOnOutside(event: PointerEvent) {
      if (event.target instanceof Node && !petMenu.current?.contains(event.target)) setPetMenuOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setPetMenuOpen(false);
    }
    function closeOnNavigation() { setPetMenuOpen(false); }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    window.addEventListener("hashchange", closeOnNavigation);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("hashchange", closeOnNavigation);
    };
  }, [petMenuOpen]);

  useEffect(() => {
    if (!feedFlash) return;
    const timeout = window.setTimeout(() => setFeedFlash(0), 3000);
    return () => window.clearTimeout(timeout);
  }, [feedFlash]);

  function stopPetHelp() {
    helpSpeech.current = null;
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setReadingHelp(false);
  }

  function readPetHelp() {
    setSpeechError("");
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setSpeechError("Reading aloud is not supported on this browser. You can still read the instructions.");
      return;
    }
    stopPetHelp();
    const visibleHelp = Array.from(document.querySelectorAll<HTMLElement>("#pet-help .pet-help-steps li")).map(item => item.textContent ?? "").join(" ");
    const voice = new SpeechSynthesisUtterance(visibleHelp || petHelpSteps.join(" "));
    voice.lang = language.code === "en" ? "en-US" : language.code;
    voice.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const chosenVoice = voices.find(item => item.lang === voice.lang && item.default) ??
      voices.find(item => item.lang === voice.lang) ??
      voices.find(item => item.lang.split("-")[0] === voice.lang.split("-")[0]);
    if (chosenVoice) voice.voice = chosenVoice;
    helpSpeech.current = voice;
    setReadingHelp(true);
    voice.onend = () => {
      if (helpSpeech.current !== voice) return;
      helpSpeech.current = null;
      setReadingHelp(false);
    };
    voice.onerror = (event) => {
      if (helpSpeech.current !== voice) return;
      helpSpeech.current = null;
      setReadingHelp(false);
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setSpeechError("The voice couldn't start. Try Listen again, or read the steps below.");
      }
    };
    try {
      window.speechSynthesis.speak(voice);
    } catch {
      helpSpeech.current = null;
      setReadingHelp(false);
      setSpeechError("The voice couldn't start. Try Listen again, or read the steps below.");
    }
  }

  useEffect(() => {
    function stopWhenLeaving() {
      if (window.location.hash !== "#pet-help") stopPetHelp();
    }
    window.addEventListener("hashchange", stopWhenLeaving);
    return () => {
      window.removeEventListener("hashchange", stopWhenLeaving);
      helpSpeech.current = null;
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  function feedPet() {
    const result = prizes.feedDrawnPet();
    if (!result.ok) { setFeedError(result.message); return; }
    setFeedError("");
    setPetMenuOpen(false);
    setFeedFlash((flash) => flash + 1);
  }

  function savePet(pet: string) {
    if (economy.companionPet || economy.drawnPetHidden) prizes.chooseDrawnPet();
    petRevision.current++;
    setSavedPet(pet);
    setPetMenuOpen(false);
    setFeedFlash(0);
    try {
      localStorage.setItem(gameStorageKey(petStorageKey), pet);
      localStorage.removeItem(gameStorageKey(legacyPetStorageKey));
      return true;
    } catch {
      return false;
    }
  }

  function deletePet() {
    petRevision.current++;
    setSavedPet(null);
    setPetMenuOpen(false);
    setFeedFlash(0);
    try {
      localStorage.removeItem(gameStorageKey(legacyPetStorageKey));
      localStorage.removeItem(gameStorageKey(petStorageKey));
    } catch {
      // The companion is still removed from the current session.
    }
  }

  const giftCheck = <div style={{display:"flex",alignItems:"center",justifyContent:"center",flexWrap:"wrap",gap:6,maxWidth:"min(420px,90vw)"}}>
    <button className="language-menu-button" type="button" disabled={prizes.giftChecking} onClick={prizes.checkGifts}>🎁 Check for coins</button>
    {prizes.pendingGiftCoins>0&&<small style={{padding:"5px 9px",borderRadius:10,background:"#fff9"}}>{prizes.pendingGiftCoins} coins waiting</small>}
    {prizes.giftStatus&&<small role="status" style={{textAlign:"center",padding:"5px 9px",borderRadius:10,background:"#fff9",flexBasis:"100%"}}>{prizes.giftStatus}</small>}
  </div>;
  return (
    <main ref={language.root} className="home-page">
      <section id="garden" className="garden-stage" aria-label="Graveyard with a gravestone">
        <a className="back-button" href="#game-selection" aria-label="Go back to game choices">
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="garden-picture" aria-label="Graveyard scene">
          <div className="garden-stone-panel">
            <img className="garden-stone" src="/garden-stone.webp" alt="A gray gravestone" />
            <div className="gravestone-buttons" aria-label="Gravestone choices">
              {["ADVENTURE", "SURVIVAL", "PUZZLE", "MINI GAMES"].map((name) => (
                <button key={name} className="gravestone-choice" type="button">{name}</button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section id="draw-a-pet" className="pet-stage" aria-label="Draw a Pet">
        <a className="back-button" href="#game-selection" aria-label="Go back to game choices">
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="pet-buttons" aria-label="Draw a Pet choices">
          <a className="pet-choice" href="#pet-help" onClick={() => readPetHelp()}>Help</a>
          <a className="pet-choice" href="#pet-studio">Create now</a>
        </div>
      </section>
      <section id="pet-help" className="pet-help-stage" aria-label="Draw a Pet help">
        <a className="back-button" href="#draw-a-pet" aria-label="Go back to Draw a Pet" onClick={stopPetHelp}>
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="pet-help-paper">
          <h1>How to play</h1>
          <div className="pet-help-audio">
            <button className="pet-help-listen" type="button" onClick={readPetHelp}>Listen again</button>
            {readingHelp && (
              <button className="pet-help-stop" type="button" onClick={stopPetHelp}>Stop reading</button>
            )}
          </div>
          {speechError && <p className="pet-help-error" role="status">{speechError}</p>}
          <ol className="pet-help-steps">
            {petHelpSteps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <a className="pet-help-create" href="#pet-studio" onClick={stopPetHelp}>Create now</a>
        </div>
      </section>
      <PetStudio onSave={savePet} hasSavedPet={savedPet !== null} claimedPrizes={prizes.progress.claimed} />
      <section id="animal-games" className="animals-stage" aria-label="Animal Games">
        <a className="back-button" href="#game-selection" aria-label="Go back to game choices">
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="animals-shop-balance"><CoinBalance amount={economy.coins} /></div>
        <div className="animals-menu">
          <img className="animals-picture" src="/animal-games-meadow.webp" alt="A cheerful group of wild animals, farm animals and pets in a sunny meadow" />
          <div className="animals-buttons" aria-label="Animal Games choices">
            <a className="animals-choice" href="#animal-help">Help</a>
            <a className="animals-choice animals-start" href="#animal-play">Start</a>
            <a className="animals-choice animals-shop-choice" href="#animal-shop">Shop</a>
          </div>
        </div>
      </section>
      <section id="animal-help" className="animal-play-stage animal-guide-stage" aria-label="Animal Games help">
        <a className="back-button animal-back" href="#animal-games">← Go back</a>
        <div className="animal-play-panel animal-guide">
          <h1>How to play Animal Games</h1>
          <p className="guide-intro">Tap <strong>Start</strong> and choose a game. Win either game to earn a prize!</p>
          <div className="guide-games">
            <article className="guide-game">
              <h2><span aria-hidden="true">🐘</span> Guess the animal</h2>
              <div className="guide-example">
                <strong>Which animal says moo?</strong>
                <div className="guide-animals" aria-hidden="true"><span>🐶</span><span className="guide-correct">🐄✓</span><span>🐱</span></div>
              </div>
              <ol>
                <li>Read the clue.</li>
                <li>Tap the animal that matches it.</li>
                <li>If you get it wrong, try again!</li>
                <li>Answer all four questions to win.</li>
              </ol>
              <p>The questions change each time you play.</p>
            </article>
            <article className="guide-game guide-match">
              <h2><span aria-hidden="true">🐰</span> Match the animals</h2>
              <div className="guide-example">
                <strong>Find two of the same animal!</strong>
                <div className="guide-animals" aria-hidden="true"><span className="guide-correct">🐰</span><span className="guide-hidden">?</span><span className="guide-hidden">?</span><span className="guide-correct">🐰</span></div>
              </div>
              <ol>
                <li>Tap two cards to turn them over.</li>
                <li>If they match, they stay open.</li>
                <li>If they are different, remember where they were.</li>
                <li>Find all the pairs to win.</li>
              </ol>
              <p>Each win adds another pair, up to 12 pairs.</p>
            </article>
          </div>
          <div className="guide-rewards">
            <h2>Collect your prizes</h2>
            <div className="guide-gifts">
              <div className="guide-red-gift"><span aria-hidden="true">🎁</span><strong>Red gift</strong><span>1 ⭐</span></div>
              <div className="guide-gold-gift"><span aria-hidden="true">✨🎁</span><strong>Golden gift</strong><span>3 ⭐</span></div>
            </div>
            <p>When a golden gift is next, wrong matches lower your chance of getting it: 100%, 80%, 60% and so on. You will still win a red gift if you don't get the golden one.</p>
            <p>After winning, return to the game menu and tap <strong>Get prize</strong>. Your prizes can include drawing tools, molds and stars.</p>
            <p><strong>1 ⭐ = 100 🪙</strong> Tap Exchange stars on the game menu to turn stars into coins. Use coins in Duck's Shop to buy pets, a garden and gardening tools.</p>
            <p><strong>Protect your garden:</strong> A wolf can visit while you play. Spend 500 coins on Make garden stronger to build a fence. Check it for holes daily and after every wolf visit, and repair any holes for free. Tap a dirty spot, then tap Clean to tidy the garden.</p>
          </div>
          <a className="prize-action" href="#animal-play">Start</a>
        </div>
      </section>
      <AnimalGames onWin={prizes.win} matchWins={prizes.progress.matchWins} nextSpecial={prizes.progress.won % 2 === 1} />
      <ShopScene economy={economy} buy={prizes.buy} use={prizes.use} manage={prizes.manage} />
      <GardenScene helpDragon={prizes.helpDragon} economy={economy} use={prizes.use} water={prizes.water} fortify={prizes.fortify} inspect={prizes.inspect} repair={prizes.repair} wolf={prizes.wolf} clean={prizes.clean} manage={prizes.manage} restore={prizes.restore} adoptBird={prizes.adoptBird} releaseBird={prizes.releaseBird} harvest={prizes.harvest} feed={prizes.feedAnimal} choose={prizes.chooseCompanion} snack={prizes.feedSnack} clear={prizes.clearCompanion} />
      <section id="game-selection" className="game-selection" aria-label="Game selection">
        <a className="back-button" href="#home" aria-label="Go back to HAPPY CECI">
          <span aria-hidden="true">←</span> Go back
        </a>
        <PrizeChest progress={prizes.progress} claim={prizes.claim} />
        <ExchangeControls economy={economy} stars={prizes.stars} exchange={prizes.exchange} />
        <div className="game-buttons" aria-label="Game choices">
          <a className="game-choice" href="#garden">Plants vs Zombies</a>
          <a className="game-choice" href="#animal-games">Animal Games</a>
          <a className="game-choice" href="#draw-a-pet">Draw a Pet</a>
          {hasGarden(economy) && <a className="game-choice" href="#my-garden">Garden</a>}
        </div>
        <LanguageButton language={language} />
        {giftCheck}
        {playerAccount.enabled && (playerAccount.signedIn ? <a className="language-menu-button" href="/account">My account</a> : <a className="language-menu-button" href="/login">Sign in</a>)}
        {ownerSignedIn && <a href="/owner" className="language-menu-button" style={{position:"absolute",top:80,right:16,fontSize:"0.9rem",padding:"10px 14px",zIndex:20,whiteSpace:"nowrap",textDecoration:"none"}}>Owner dashboard</a>}
        {prizes.playerId && <small className="player-gift-info" style={{position:"absolute",bottom:12,left:"50%",transform:"translateX(-50%)",textAlign:"center",maxWidth:"90%",background:"#ffffffdc",padding:"6px 12px",borderRadius:12}}>Player ID: <span data-no-translate>{prizes.playerId.slice(0,8).toUpperCase()}</span> · The owner can send you game coins.</small>}
      </section>
      <section id="home" className="hero-stage">
        <div className="hero-copy">
          <h1 translate="no" data-no-translate>HAPPY CECI</h1>
          <a className="start-button" href="#game-selection">
            Start <span aria-hidden="true">→</span>
          </a>
          <LanguageButton language={language} />
          <CoinBalance amount={economy.coins} />
          {giftCheck}
          {playerAccount.enabled && (playerAccount.signedIn ? <a className="language-menu-button" href="/account">My account</a> : <a className="language-menu-button" href="/login">Sign in</a>)}
          <small style={{display:"block",marginTop:12,maxWidth:380,lineHeight:1.4}}>{playerAccount.enabled ? "Your email is private to you and the game owner. Other players cannot see it." : "An anonymous player ID and recent activity let the owner send you game coins. No real names are collected."}</small>
        </div>
      </section>
      {prizes.giftNotice > 0 && <div role="status" style={{position:"fixed",top:82,left:"50%",transform:"translateX(-50%)",zIndex:1000,background:"#258245",color:"white",borderRadius:20,padding:"12px 20px",fontWeight:800,boxShadow:"0 4px 16px #0003"}}>You received {prizes.giftNotice} game coins! 🪙</div>}
      <GardenFollower manage={prizes.manage} economy={economy} clear={prizes.clearCompanion} snack={prizes.feedSnack} release={prizes.releaseBird} />
      {savedPet && !economy.companionPet && !economy.drawnPetHidden && (
        <aside ref={petMenu} className="saved-pet" aria-label="Your pet companion">
          <button
            className="saved-pet-toggle"
            type="button"
            aria-label="My pet"
            aria-expanded={petMenuOpen}
            aria-controls={petMenuOpen ? "pet-actions" : undefined}
            onClick={() => { setFeedError(""); setPetMenuOpen((open) => !open); }}
          >
            <img src={savedPet} alt="Your saved pet drawing" />
          </button>
          {feedFlash > 0 && (
            <span key={feedFlash} className="pet-feed-feedback" role="status" aria-label="Pet fed, plus one">+1</span>
          )}
          {petMenuOpen && (
            <div id="pet-actions" className="saved-pet-actions">
              <button className="feed-pet-button" type="button" onClick={feedPet}>🍓 Feed pet ({availableFood(economy, "strawberry")})</button>
              {feedError && <span className="pet-full-label" role="status">{feedError}</span>}
              <button className="delete-pet-button" type="button" onClick={deletePet}>Delete pet</button>
            </div>
          )}
        </aside>
      )}
      <LanguageDialog language={language} />
    </main>
  );
}

