import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PetStudio } from "../components/PetStudio";

const petStorageKey = "happyceci.saved-pet.v1";

export const Route = createFileRoute("/")({
  component: Home,
  headers: () => ({ "Cache-Control": "no-store" }),
});

function Home() {
  const [savedPet, setSavedPet] = useState<string | null>(null);

  useEffect(() => {
    try {
      const pet = localStorage.getItem(petStorageKey);
      if (pet?.startsWith("data:image/png;base64,")) setSavedPet(pet);
    } catch {
      // The app still works if the browser blocks local storage.
    }
  }, []);

  function savePet(pet: string) {
    setSavedPet(pet);
    try {
      localStorage.setItem(petStorageKey, pet);
      return true;
    } catch {
      return false;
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
      <PetStudio onSave={savePet} />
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
        <aside className="saved-pet" aria-label="Your pet companion">
          <img src={savedPet} alt="Your saved pet drawing" />
          <span>My pet</span>
        </aside>
      )}
    </main>
  );
}
