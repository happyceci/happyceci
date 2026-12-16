import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

const animals = [
  "Cat", "Dog", "Rabbit", "Bear",
  "Fox", "Penguin", "Cow", "Pig",
  "Chicken", "Horse", "Lion", "Elephant",
  "Giraffe", "Tiger", "Dragon", "Sheep",
] as const;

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
        <div className="animal-frame">
          {animals.map((animal, index) => (
            <div
              key={animal}
              className="animal-picture"
              role="img"
              aria-label={animal}
              style={{
                gridArea: `a${index + 1}`,
                backgroundPosition: `${(index % 4) * 100 / 3}% ${Math.floor(index / 4) * 100 / 3}%`,
              }}
            />
          ))}
          <div className="hero-copy">
            <h1>Animal<br />games</h1>
            <a className="start-button" href="#game-selection">
              Start <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
