import { useEffect, useRef, useState, type CSSProperties } from "react";
import { drawingPrizes, drawingPrize, isMoldTool, type PrizeTool } from "./prizeCatalog";

const prizeKey = "happyceci.animal-prizes.v1";
type PrizeProgress = { won: number; claimed: number };
type Prize = { name: string; icon: string; special: boolean; drawingTool?: PrizeTool };

function prizeFor(index: number): Prize {
  const special = index % 2 === 1;
  const drawing = drawingPrizes[index];
  if (drawing) return { name: drawing.name, icon: drawing.icon, special, drawingTool: drawing.tool };
  return { name: special ? "3 prize stars" : "1 prize star", icon: special ? "🌟🌟🌟" : "⭐", special };
}
function readProgress(): PrizeProgress {
  try {
    const data = JSON.parse(localStorage.getItem(prizeKey) ?? "{}");
    const won = Number.isSafeInteger(data.won) && data.won >= 0 ? data.won : 0;
    const claimed = Number.isSafeInteger(data.claimed) ? Math.max(0, Math.min(won, data.claimed)) : 0;
    return { won, claimed };
  } catch { return { won: 0, claimed: 0 }; }
}
export function usePrizeProgress() {
  const [progress, setProgress] = useState<PrizeProgress>({ won: 0, claimed: 0 });
  const current = useRef(progress);
  useEffect(() => {
    function load() {
      current.current = readProgress();
      setProgress(current.current);
    }
    load();
    function onStorage(event: StorageEvent) {
      if (event.key === prizeKey || event.key === null) load();
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  function update(next: PrizeProgress) {
    current.current = next;
    setProgress(next);
    try { localStorage.setItem(prizeKey, JSON.stringify(next)); } catch { /* Keep progress for this visit. */ }
  }
  function win() {
    const latest = current.current;
    update({ ...latest, won: latest.won + 1 });
  }
  function claim(): Prize | null {
    const latest = current.current;
    if (latest.claimed >= latest.won) return null;
    const prize = prizeFor(latest.claimed);
    update({ ...latest, claimed: latest.claimed + 1 });
    return prize;
  }
  return { progress, win, claim };
}
export function PrizeChest({ progress, claim }: { progress: PrizeProgress; claim: () => Prize | null }) {
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState<Prize | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const pending = progress.won - progress.claimed;
  const gift = revealed ?? (pending > 0 ? prizeFor(progress.claimed) : null);
  const stars = Math.max(0, progress.claimed - 2) + 2 * Math.floor(Math.max(0, progress.claimed - 2) / 2);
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
  { name: "Cow", icon: "🐄" }, { name: "Lion", icon: "🦁" },
  { name: "Duck", icon: "🦆" }, { name: "Rabbit", icon: "🐰" },
  { name: "Elephant", icon: "🐘" }, { name: "Frog", icon: "🐸" },
  { name: "Dog", icon: "🐶" }, { name: "Cat", icon: "🐱" },
];
const questions = [
  { clue: "Which animal says moo?", answer: 0, options: [1, 0, 2] },
  { clue: "Which animal has a long trunk?", answer: 4, options: [4, 3, 6] },
  { clue: "Which animal loves to hop and has long ears?", answer: 3, options: [5, 7, 3] },
  { clue: "Which animal says quack?", answer: 2, options: [2, 6, 0] },
];
function GuessAnimal({ onWin }: { onWin: () => void }) {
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
function shuffleCards() {
  const cards = [0, 1, 2, 3, 0, 1, 2, 3];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards;
}
function MatchAnimals({ cards, onWin }: { cards: number[]; onWin: () => void }) {
  const [first, setFirst] = useState<number | null>(null);
  const [second, setSecond] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  useEffect(() => {
    if (second === null) return;
    const timer = window.setTimeout(() => { setFirst(null); setSecond(null); }, 850);
    return () => window.clearTimeout(timer);
  }, [second]);
  function flip(i: number) {
    if (matched.includes(i) || first === i || second !== null) return;
    if (first === null) { setFirst(i); return; }
    if (cards[first] === cards[i]) {
      const next = [...matched, first, i];
      setMatched(next);
      setFirst(null);
      if (next.length === cards.length) onWin();
    } else setSecond(i);
  }
  return <div className="animal-game-content">
    <div className="animal-progress">Pairs found: {matched.length / 2} / 4</div>
    <h2>Find the matching animals!</h2>
    <div className="animal-memory">{cards.map((id, i) => {
      const found = matched.includes(i), visible = found || i === first || i === second;
      return <button key={i} type="button" className={`animal-card ${visible ? "animal-card-up" : ""} ${found ? "animal-card-matched" : ""}`}
        disabled={found || second !== null || i === first} aria-label={visible ? `${animals[id].name}, card ${i + 1}${found ? ", matched" : ""}` : `Turn over card ${i + 1}`}
        onClick={() => flip(i)}>{visible ? animals[id].icon : "?"}</button>;
    })}</div>
  </div>;
}
type Game = "guess" | "match" | "won" | null;
export function AnimalGames({ onWin }: { onWin: () => void }) {
  const [game, setGame] = useState<Game>(null);
  const [cards, setCards] = useState<number[]>([]);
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
    if (next === "match") setCards(shuffleCards());
    setGame(next);
  }
  function won() {
    if (awarded.current) return;
    awarded.current = true;
    onWin();
    setGame("won");
  }
  return <section id="animal-play" className="animal-play-stage" aria-label="Play Animal Games">
    {game && game !== "won" ? <button className="back-button animal-back" type="button" onClick={() => setGame(null)}>← Go back</button> :
      <a className="back-button animal-back" href="#animal-games" aria-label="Go back to Animal Games">← Go back</a>}
    <div className="animal-play-panel">
      <h1>Animal Games</h1>
      {game === null && <div className="animal-game-choices">
        <button type="button" className="animal-game-option" onClick={() => start("guess")}><span aria-hidden="true">🐘 🦁</span><strong>Guess the animal</strong></button>
        <button type="button" className="animal-game-option" onClick={() => start("match")}><span aria-hidden="true">🐰 🐰</span><strong>Match the animals</strong></button>
      </div>}
      {game === "guess" && <GuessAnimal onWin={won} />}
      {game === "match" && <MatchAnimals cards={cards} onWin={won} />}
      {game === "won" && <div className="animal-win" role="status">
        <span aria-hidden="true">🏆</span><h2>You won!</h2><p>A prize is waiting on the game menu.</p>
        <a className="prize-action" href="#game-selection">Go get your prize</a>
        <button className="prize-action secondary-prize-action" type="button" onClick={() => setGame(null)}>Play another game</button>
      </div>}
    </div>
  </section>;
}
