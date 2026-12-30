import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <main className="home-page">
      <section id="game-selection" className="game-selection" aria-label="Game selection">
        <div className="game-buttons" aria-label="Game choices">
          {Array.from({ length: 4 }, (_, index) => (
            <button key={index} type="button" className="game-choice" aria-label={`Game choice ${index + 1}`} />
          ))}
        </div>
      </section>
      <section className="hero-stage">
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
