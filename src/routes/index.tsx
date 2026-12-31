import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
  headers: () => ({ "Cache-Control": "no-store" }),
});

function Home() {
  return (
    <main className="home-page">
      <section id="game-selection" className="game-selection" aria-label="Game selection">
        <a className="back-button" href="#home" aria-label="Go back to Games">
          <span aria-hidden="true">←</span> Go back
        </a>
        <div className="game-buttons" aria-label="Game choices">
          {Array.from({ length: 4 }, (_, index) => (
            <button
              key={index}
              type="button"
              className="game-choice"
              aria-label={index === 0 ? "Plants vs Zombies" : `Game choice ${index + 1}`}
            >
              {index === 0 ? "Plants vs Zombies" : null}
            </button>
          ))}
        </div>
      </section>
      <section id="home" className="hero-stage">
        <a className="wordmark" href="/" aria-label="Happy home">Happy<span>✳</span></a>
        <div className="hero-copy">
          <h1>Games</h1>
          <a className="start-button" href="#game-selection">
            Start <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </main>
  );
}
