import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PetStudio } from "../components/PetStudio";
import { upgradePetImage } from "../components/petImage";

const petStorageKey = "happyceci.saved-pet.v2";
const legacyPetStorageKey = "happyceci.saved-pet.v1";

export const Route = createFileRoute("/")({
  component: Home,
  headers: () => ({ "Cache-Control": "no-store" }),
});

function Home() {
  const [savedPet, setSavedPet] = useState<string | null>(null);
  const [petMenuOpen, setPetMenuOpen] = useState(false);
  const [feedFlash, setFeedFlash] = useState(0);
  const petMenu = useRef<HTMLElement>(null);
  const petRevision = useRef(0);

  useEffect(() => {
    let active = true;
    const revision = petRevision.current;
    try {
      const pet = localStorage.getItem(petStorageKey);
      const legacy = localStorage.getItem(legacyPetStorageKey);
      if (pet?.startsWith("data:image/png;base64,")) {
        setSavedPet(pet);
      } else if (legacy?.startsWith("data:image/png;base64,")) {
        setSavedPet(legacy);
        void upgradePetImage(legacy).then((upgraded) => {
          if (!active || petRevision.current !== revision) return;
          setSavedPet(upgraded);
          try {
            localStorage.setItem(petStorageKey, upgraded);
            localStorage.removeItem(legacyPetStorageKey);
          } catch {
            // Keep showing the upgraded drawing even if storage is full.
          }
        }).catch(() => { /* Keep the original pet if conversion fails. */ });
      }
    } catch {
      // The app still works if the browser blocks local storage.
    }
    function onStorage(event: StorageEvent) {
      if (event.key !== petStorageKey && event.key !== null) return;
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

  function feedPet() {
    setPetMenuOpen(false);
    setFeedFlash((flash) => flash + 1);
  }

  function savePet(pet: string) {
    petRevision.current++;
    setSavedPet(pet);
    setPetMenuOpen(false);
    setFeedFlash(0);
    try {
      localStorage.setItem(petStorageKey, pet);
      localStorage.removeItem(legacyPetStorageKey);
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
      localStorage.removeItem(legacyPetStorageKey);
      localStorage.removeItem(petStorageKey);
    } catch {
      // The companion is still removed from the current session.
    }
  }

  return (
    <main className="home-page">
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
      <section id="dressers" className="dressers-stage" aria-label="Dressers">
        <a className="back-button" href="#game-selection" aria-label="Go back to game choices">
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="dressers-buttons" aria-label="Dressers choices">
          <button className="dressers-choice" type="button">Help</button>
          <button className="dressers-choice" type="button">Make your own character</button>
        </div>
      </section>
      <section id="draw-a-pet" className="pet-stage" aria-label="Draw a Pet">
        <a className="back-button" href="#game-selection" aria-label="Go back to game choices">
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="pet-buttons" aria-label="Draw a Pet choices">
          <button className="pet-choice" type="button">Help</button>
          <a className="pet-choice" href="#pet-studio">Create now</a>
        </div>
      </section>
      <PetStudio onSave={savePet} hasSavedPet={savedPet !== null} />
      <section id="animal-games" className="animals-stage" aria-label="Animal Games">
        <a className="back-button" href="#game-selection" aria-label="Go back to game choices">
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="animals-menu">
          <img className="animals-picture" src="/animal-games-meadow.webp" alt="A cheerful group of wild animals, farm animals and pets in a sunny meadow" />
          <div className="animals-buttons" aria-label="Animal Games choices">
            <button className="animals-choice" type="button">Help</button>
            <button className="animals-choice animals-start" type="button">Start</button>
          </div>
        </div>
      </section>
      <section id="game-selection" className="game-selection" aria-label="Game selection">
        <a className="back-button" href="#home" aria-label="Go back to Games">
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="game-buttons" aria-label="Game choices">
          <a className="game-choice" href="#garden">Plants vs Zombies</a>
          <a className="game-choice" href="#animal-games">Animal Games</a>
          <a className="game-choice" href="#draw-a-pet">Draw a Pet</a>
          <a className="game-choice" href="#dressers">Dressers</a>
        </div>
      </section>
      <section id="home" className="hero-stage">
        <div className="hero-copy">
          <h1>Games</h1>
          <a className="start-button" href="#game-selection">
            Start <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
      {savedPet && (
        <aside ref={petMenu} className="saved-pet" aria-label="Your pet companion">
          <button
            className="saved-pet-toggle"
            type="button"
            aria-label="My pet"
            aria-expanded={petMenuOpen}
            aria-controls={petMenuOpen ? "pet-actions" : undefined}
            onClick={() => setPetMenuOpen((open) => !open)}
          >
            <img src={savedPet} alt="Your saved pet drawing" />
          </button>
          {feedFlash > 0 && (
            <span key={feedFlash} className="pet-feed-feedback" role="status" aria-label="Pet fed, plus one">+1</span>
          )}
          {petMenuOpen && (
            <div id="pet-actions" className="saved-pet-actions">
              <button className="feed-pet-button" type="button" onClick={feedPet}>Feed pet</button>
              <button className="delete-pet-button" type="button" onClick={deletePet}>Delete pet</button>
            </div>
          )}
        </aside>
      )}
    </main>
  );
}
