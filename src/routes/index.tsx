import { createFileRoute } from "@tanstack/react-router";
import { SpongeBob } from "../components/SpongeBob";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="home-page">
      <header className="site-header">
        <p className="welcome-pill">🍍 Welcome to Bikini Bottom 🍍</p>
        <h1>happyceci</h1>
        <p className="site-intro">
          Meet SpongeBob in his underwater playground. Drag him around, use the controls,
          or turn on auto mode and let him explore.
        </p>
      </header>

      <main className="playground">
        <SpongeBob />
      </main>

      <footer className="site-footer">
        Made for happyceci · Click SpongeBob for a surprise.
      </footer>
    </div>
  );
}
