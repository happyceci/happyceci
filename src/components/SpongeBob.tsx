import { useState, useEffect, useRef } from "react";

export function SpongeBob() {
  const [pos, setPos] = useState({ x: 120, y: 180 });
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [action, setAction] = useState<"idle" | "walking" | "jumping" | "dancing">("idle");
  const [autoWalk, setAutoWalk] = useState(true);
  const [quote, setQuote] = useState("I'm ready! I'm ready!");
  const [showQuote, setShowQuote] = useState(true);
  const [bubbles, setBubbles] = useState<Array<{ id: number; left: number; size: number; duration: number }>>([]);
  const [jellyfish, setJellyfish] = useState<Array<{ id: number; top: number; left: number }>>([
    { id: 1, top: 40, left: 30 },
    { id: 2, top: 100, left: 75 }
  ]);

  const quotes = [
    "I'm ready! I'm ready!",
    "Aye-aye, Captain!",
    "F is for friends who do stuff together!",
    "Best Day Ever!",
    "I'm ugly and I'm proud!",
    "Order up! 🍔",
    "Jellyfishing! Jellyfishing!"
  ];

  // Generate background bubbles
  useEffect(() => {
    const newBubbles = Array.from({ length: 15 }, (_, i) => ({
      id: i,
      left: Math.random() * 95,
      size: Math.random() * 24 + 10,
      duration: Math.random() * 4 + 3
    }));
    setBubbles(newBubbles);
  }, []);

  // Auto wander mode
  useEffect(() => {
    if (!autoWalk) return;
    const interval = setInterval(() => {
      setPos((prev) => {
        const dx = (Math.random() - 0.48) * 80;
        const dy = (Math.random() - 0.5) * 40;
        const newX = Math.max(20, Math.min(window.innerWidth - 180, prev.x + dx));
        const newY = Math.max(60, Math.min(380, prev.y + dy));
        if (dx > 0) setDirection("right");
        if (dx < 0) setDirection("left");
        setAction("walking");
        setTimeout(() => setAction("idle"), 800);
        return { x: newX, y: newY };
      });
    }, 2200);
    return () => clearInterval(interval);
  }, [autoWalk]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 25;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(e.key.toLowerCase())) {
        setAutoWalk(false);
      }
      setPos((prev) => {
        let { x, y } = prev;
        if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
          x = Math.max(10, x - step);
          setDirection("left");
          setAction("walking");
        } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
          x = Math.min(window.innerWidth - 180, x + step);
          setDirection("right");
          setAction("walking");
        } else if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") {
          y = Math.max(40, y - step);
          setAction("walking");
        } else if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") {
          y = Math.min(420, y + step);
          setAction("walking");
        } else if (e.key === " ") {
          setAction("jumping");
        }
        return { x, y };
      });
    };
    const handleKeyUp = () => {
      if (action !== "jumping" && action !== "dancing") {
        setAction("idle");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [action]);

  const triggerQuote = () => {
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    setQuote(randomQuote);
    setShowQuote(true);
    setAction("jumping");
    setTimeout(() => setAction("idle"), 1200);
  };

  const move = (dx: number, dy: number, dir?: "left" | "right") => {
    setAutoWalk(false);
    if (dir) setDirection(dir);
    setAction("walking");
    setPos((prev) => ({
      x: Math.max(10, Math.min(window.innerWidth - 180, prev.x + dx)),
      y: Math.max(40, Math.min(420, prev.y + dy))
    }));
    setTimeout(() => setAction("idle"), 400);
  };

  return (
    <div className="spongebob-container relative w-full h-[520px] overflow-hidden rounded-3xl bg-gradient-to-b from-cyan-400 via-sky-500 to-blue-700 shadow-2xl border-4 border-yellow-300 select-none p-4">
      {/* Floating Bubbles */}
      {bubbles.map((b) => (
        <div
          key={b.id}
          className="bubble absolute rounded-full bg-white/30 border border-white/50 pointer-events-none"
          style={{
            left: `${b.left}%`,
            width: `${b.size}px`,
            height: `${b.size}px`,
            bottom: "-30px",
            animation: `rise ${b.duration}s infinite linear`
          }}
        />
      ))}

      {/* Floating Jellyfish */}
      {jellyfish.map((jf) => (
        <div
          key={jf.id}
          className="jellyfish absolute pointer-events-none"
          style={{
            top: `${jf.top}px`,
            left: `${jf.left}%`,
            animation: `floatJelly 4s infinite ease-in-out`
          }}
        >
          <div className="w-12 h-10 bg-pink-400/80 rounded-t-full relative shadow-md">
            <div className="absolute -bottom-3 left-1 w-1.5 h-4 bg-pink-500/70 rounded-full" />
            <div className="absolute -bottom-4 left-3.5 w-1.5 h-5 bg-pink-500/70 rounded-full" />
            <div className="absolute -bottom-4 left-6 w-1.5 h-5 bg-pink-500/70 rounded-full" />
            <div className="absolute -bottom-3 left-8.5 w-1.5 h-4 bg-pink-500/70 rounded-full" />
          </div>
        </div>
      ))}

      {/* Sea Floor & Flora */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-amber-200 to-amber-100/90 rounded-b-2xl border-t-2 border-amber-300">
        <div className="absolute bottom-2 left-6 text-3xl">🪸</div>
        <div className="absolute bottom-2 left-24 text-2xl">🐚</div>
        <div className="absolute bottom-3 right-12 text-3xl">🍍</div>
        <div className="absolute bottom-2 right-36 text-2xl">🌸</div>
      </div>

      {/* SpongeBob Character */}
      <div
        className={`spongebob-character absolute cursor-pointer transition-transform duration-200 ${
          action === "jumping" ? "animate-bounce" : ""
        } ${action === "dancing" ? "animate-spin-slow" : ""}`}
        style={{
          transform: `translate(${pos.x}px, ${pos.y}px) scaleX(${direction === "left" ? -1 : 1})`,
          transition: "transform 0.25s ease-out"
        }}
        onClick={triggerQuote}
        title="Click me!"
      >
        {/* Speech Bubble */}
        {showQuote && (
          <div
            className="absolute -top-16 left-1/2 -translate-x-1/2 bg-yellow-100 text-blue-900 font-bold px-3 py-1.5 rounded-2xl shadow-lg border-2 border-yellow-400 text-xs whitespace-nowrap z-20"
            style={{ transform: `scaleX(${direction === "left" ? -1 : 1})` }}
          >
            {quote}
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 border-solid border-t-yellow-100 border-t-8 border-x-transparent border-x-8 border-b-0" />
          </div>
        )}

        {/* SpongeBob Body SVG Art */}
        <div className="relative w-36 h-48 drop-shadow-xl hover:scale-105 transition-transform">
          {/* Main Yellow Sponge Body */}
          <div className="absolute top-4 left-4 w-28 h-32 bg-yellow-400 rounded-lg border-4 border-yellow-600 shadow-inner overflow-hidden">
            {/* Sponge Pores */}
            <div className="absolute top-2 left-2 w-3 h-3 bg-yellow-500/60 rounded-full" />
            <div className="absolute top-8 right-2 w-4 h-4 bg-yellow-500/60 rounded-full" />
            <div className="absolute bottom-3 left-4 w-3.5 h-3.5 bg-yellow-500/60 rounded-full" />
            <div className="absolute top-12 left-10 w-2 h-2 bg-yellow-500/60 rounded-full" />

            {/* Eyes */}
            <div className="absolute top-4 left-3 flex gap-1 z-10">
              {/* Left Eye */}
              <div className="relative w-9 h-9 bg-white rounded-full border-2 border-black flex items-center justify-center">
                <div className="w-4 h-4 bg-sky-400 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-black rounded-full" />
                </div>
                {/* Lashes */}
                <div className="absolute -top-2 left-1 w-0.5 h-2 bg-black rotate-[-20deg]" />
                <div className="absolute -top-2 left-4 w-0.5 h-2 bg-black" />
                <div className="absolute -top-2 left-7 w-0.5 h-2 bg-black rotate-[20deg]" />
              </div>
              {/* Right Eye */}
              <div className="relative w-9 h-9 bg-white rounded-full border-2 border-black flex items-center justify-center">
                <div className="w-4 h-4 bg-sky-400 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-black rounded-full" />
                </div>
                {/* Lashes */}
                <div className="absolute -top-2 left-1 w-0.5 h-2 bg-black rotate-[-20deg]" />
                <div className="absolute -top-2 left-4 w-0.5 h-2 bg-black" />
                <div className="absolute -top-2 left-7 w-0.5 h-2 bg-black rotate-[20deg]" />
              </div>
            </div>

            {/* Nose */}
            <div className="absolute top-9 left-11 w-3 h-5 bg-yellow-400 border-2 border-yellow-600 rounded-full z-20" />

            {/* Cheeks with Freckles */}
            <div className="absolute top-10 left-1 w-4 h-3 bg-red-300/60 rounded-full" />
            <div className="absolute top-10 right-1 w-4 h-3 bg-red-300/60 rounded-full" />

            {/* Big Smile & Teeth */}
            <div className="absolute top-12 left-5 w-16 h-8 border-b-4 border-black rounded-b-full flex justify-center items-start pt-3">
              <div className="flex gap-1">
                <div className="w-2.5 h-3 bg-white border border-black rounded-b-sm" />
                <div className="w-2.5 h-3 bg-white border border-black rounded-b-sm" />
              </div>
            </div>
          </div>

          {/* White Shirt Collar & Red Tie */}
          <div className="absolute top-34 left-4 w-28 h-6 bg-white border-x-4 border-b-2 border-black flex justify-center items-center">
            {/* Red Tie */}
            <div className="w-3 h-5 bg-red-600 border border-black rotate-45 transform translate-y-1" />
          </div>

          {/* Brown SquarePants */}
          <div className="absolute top-40 left-4 w-28 h-7 bg-amber-900 border-x-4 border-b-4 border-black">
            {/* Belt dashes */}
            <div className="flex justify-around items-center h-2 bg-black/40 px-1">
              <div className="w-3 h-1 bg-black rounded-sm" />
              <div className="w-3 h-1 bg-black rounded-sm" />
              <div className="w-3 h-1 bg-black rounded-sm" />
            </div>
          </div>

          {/* Legs and Shoes */}
          <div className="absolute top-47 left-9 flex gap-6">
            {/* Left Leg */}
            <div className="flex flex-col items-center">
              <div className="w-1.5 h-4 bg-yellow-400 border-x border-black" />
              <div className="w-2 h-2 bg-white border border-black" />
              <div className="w-4 h-2.5 bg-black rounded-t-sm -ml-1" />
            </div>
            {/* Right Leg */}
            <div className="flex flex-col items-center">
              <div className="w-1.5 h-4 bg-yellow-400 border-x border-black" />
              <div className="w-2 h-2 bg-white border border-black" />
              <div className="w-4 h-2.5 bg-black rounded-t-sm -ml-1" />
            </div>
          </div>

          {/* Arms */}
          <div className={`absolute top-24 -left-1 w-5 h-2 bg-yellow-400 border border-black rounded-full origin-right ${action === 'walking' ? 'animate-wiggle' : ''}`} />
          <div className={`absolute top-24 right-3 w-5 h-2 bg-yellow-400 border border-black rounded-full origin-left ${action === 'walking' ? 'animate-wiggle' : ''}`} />
        </div>
      </div>

      {/* Interactive Controls Overlay */}
      <div className="absolute top-3 right-3 flex flex-col gap-2 bg-black/40 backdrop-blur-md p-3 rounded-2xl border border-white/20 text-white text-xs">
        <div className="font-bold text-yellow-300 text-center flex items-center justify-center gap-1">
          🎮 Controls
        </div>
        <div className="grid grid-cols-3 gap-1 w-24 mx-auto">
          <div />
          <button
            onClick={() => move(0, -30)}
            className="bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-black font-bold p-1.5 rounded-lg text-center"
          >
            ⬆️
          </button>
          <div />
          <button
            onClick={() => move(-30, 0, "left")}
            className="bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-black font-bold p-1.5 rounded-lg text-center"
          >
            ⬅️
          </button>
          <button
            onClick={() => {
              setAction("jumping");
              triggerQuote();
            }}
            className="bg-yellow-500 hover:bg-yellow-400 active:scale-95 text-black font-bold p-1.5 rounded-lg text-center text-[10px]"
          >
            ✨
          </button>
          <button
            onClick={() => move(30, 0, "right")}
            className="bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-black font-bold p-1.5 rounded-lg text-center"
          >
            ➡️
          </button>
          <div />
          <button
            onClick={() => move(0, 30)}
            className="bg-yellow-400 hover:bg-yellow-300 active:scale-95 text-black font-bold p-1.5 rounded-lg text-center"
          >
            ⬇️
          </button>
          <div />
        </div>
        <div className="flex gap-1 justify-center mt-1">
          <button
            onClick={() => setAutoWalk(!autoWalk)}
            className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition ${
              autoWalk ? "bg-emerald-500 text-white" : "bg-zinc-600 text-zinc-300"
            }`}
          >
            {autoWalk ? "Auto: ON" : "Auto: OFF"}
          </button>
          <button
            onClick={() => {
              setAction("dancing");
              setTimeout(() => setAction("idle"), 2000);
            }}
            className="bg-purple-500 hover:bg-purple-400 active:scale-95 text-white px-2 py-1 rounded-lg text-[10px] font-semibold"
          >
            💃 Dance
          </button>
        </div>
        <div className="text-[9px] text-zinc-300 text-center">Use WASD / Arrow Keys</div>
      </div>
    </div>
  );
}
