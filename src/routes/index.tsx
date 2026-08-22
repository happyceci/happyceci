import { createFileRoute } from "@tanstack/react-router";
import { SpongeBob } from "../components/SpongeBob";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white p-6 flex flex-col items-center justify-start">
      {/* Header Banner */}
      <header className="w-full max-w-4xl flex flex-col items-center text-center my-6 space-y-3">
        <div className="inline-flex items-center gap-2 bg-yellow-400/20 text-yellow-300 border border-yellow-400/40 px-4 py-1.5 rounded-full text-sm font-semibold tracking-wide backdrop-blur-md">
          🍍 Welcome to Bikini Bottom 🍍
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 drop-shadow-md">
          happyceci
        </h1>
        <p className="text-slate-300 text-base md:text-lg max-w-xl">
          An interactive, animated world made with love. Meet SpongeBob below! Move him around, make him dance, or let him explore.
        </p>
      </header>

      {/* SpongeBob Interactive Stage */}
      <main className="w-full max-w-4xl my-4">
        <SpongeBob />
      </main>

      {/* Footer Info */}
      <footer className="mt-8 text-center text-slate-400 text-xs">
        Crafted for happyceci &bull; Press keys, tap controls, or click SpongeBob to interact!
      </footer>
    </div>
  );
}
