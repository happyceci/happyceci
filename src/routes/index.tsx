import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <main className="home-page">
      <h1>Happy</h1>
    </main>
  );
}
