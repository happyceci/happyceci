import React, { useEffect, useId, useMemo, useRef, useState } from "react";

type Action =
  | "idle"
  | "walking"
  | "jumping"
  | "dancing"
  | "flip"
  | "karate"
  | "imagination"
  | "laugh"
  | "jellyfishing"
  | "bubble";

interface Bubble {
  id: number;
  left: number;
  bottom: number;
  size: number;
  speed: number;
  drift: number;
}

interface Jellyfish {
  id: number;
  left: number;
  top: number;
  color: string;
  delay: number;
}

const QUOTES: Record<string, string[]> = {
  general: [
    "I'm ready! I'm ready! I'm ready!",
    "Order up at the Krusty Krab!",
    "F is for friends who do stuff together!",
    "Best day ever!",
    "The secret formula is safe with me!",
    "Gary, where are you, buddy?",
  ],
  jumping: [
    "Wheeee! Look how high I can jump!",
    "Up, up, and away to Jellyfish Fields!",
  ],
  dancing: [
    "Do the Sponge! 🎵",
    "Bikini Bottom boogie!",
    "Shake it like kelp shake!",
  ],
  flip: [
    "Whoa! Somersault 360 flip!",
    "Acrobatic sponge incoming! YAAAY!",
  ],
  karate: [
    "HI-YAH! Karate chop!",
    "Sandy taught me this move! HI-KEEYAH!",
  ],
  imagination: [
    "✨ IMAGINATION! ✨",
    "Nobody can stop the power of imagination!",
  ],
  laugh: [
    "BAHAHAHAHA! *snort* AHAHAHA!",
    "Hahahahaha! Oh boy, that's hilarious!",
  ],
  jellyfishing: [
    "Firmly grasp it! Jellyfishing time!",
    "La-la-la-la, jellyfish hunting!",
  ],
  bubble: [
    "Spin around, stop on your right foot, and BLOW!",
    "Look at this glorious bubble art!",
  ],
};

function randomChoice(arr: string[]): string {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function SpongeBob() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const baseId = useId();
  const [coords, setCoords] = useState<{ x: number; y: number }>({ x: 260, y: 170 });
  const [facing, setFacing] = useState<"left" | "right">("right");
  const [action, setAction] = useState<Action>("idle");
  const [quote, setQuote] = useState<string>("I'm ready! Click or move me around!");
  const [autoWalk, setAutoWalk] = useState<boolean>(false);
  const [dragActive, setDragActive] = useState<boolean>(false);
  const dragOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const resetTimer = useRef<number | null>(null);

  const jellies: Jellyfish[] = useMemo(
    () => [
      { id: 1, left: 12, top: 18, color: "#ff82c8", delay: 0.2 },
      { id: 2, left: 78, top: 24, color: "#95d5b2", delay: 1.1 },
      { id: 3, left: 45, top: 10, color: "#ffd166", delay: 1.8 },
      { id: 4, left: 88, top: 62, color: "#c77dff", delay: 0.7 },
    ],
    []
  );

  const [bubbles, setBubbles] = useState<Bubble[]>(() =>
    Array.from({ length: 9 }, (_, i) => ({
      id: i,
      left: Math.random() * 92 + 4,
      bottom: -10 - Math.random() * 20,
      size: Math.random() * 18 + 10,
      speed: Math.random() * 3 + 4,
      drift: (Math.random() - 0.5) * 40,
    }))
  );

  const clampPosition = (x: number, y: number) => {
    const stage = stageRef.current;
    if (!stage) return { x, y };
    const rect = stage.getBoundingClientRect();
    const maxX = Math.max(0, rect.width - 150);
    const maxY = Math.max(0, rect.height - 210);
    return {
      x: Math.min(Math.max(12, x), maxX),
      y: Math.min(Math.max(12, y), maxY),
    };
  };

  const playAction = (nextAction: Action, duration = 1800, specificQuote?: string) => {
    setAction(nextAction);
    const quoteList = QUOTES[nextAction] || QUOTES.general;
    setQuote(specificQuote || randomChoice(quoteList));

    if (resetTimer.current) {
      window.clearTimeout(resetTimer.current);
    }
    resetTimer.current = window.setTimeout(() => {
      setAction("idle");
    }, duration);
  };

  const moveBy = (dx: number, dy: number) => {
    setCoords((prev) => {
      const next = clampPosition(prev.x + dx, prev.y + dy);
      if (dx < 0) setFacing("left");
      if (dx > 0) setFacing("right");
      return next;
    });
    if (action === "idle" || action === "walking") {
      playAction("walking", 400);
    }
  };

  // Keyboard navigation & hotkeys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;

      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          e.preventDefault();
          moveBy(0, -32);
          break;
        case "ArrowDown":
        case "s":
        case "S":
          e.preventDefault();
          moveBy(0, 32);
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          e.preventDefault();
          moveBy(-32, 0);
          break;
        case "ArrowRight":
        case "d":
        case "D":
          e.preventDefault();
          moveBy(32, 0);
          break;
        case " ":
          e.preventDefault();
          playAction("jumping", 1400);
          break;
        case "f":
        case "F":
          e.preventDefault();
          playAction("flip", 1600);
          break;
        case "k":
        case "K":
          e.preventDefault();
          playAction("karate", 2200);
          break;
        case "i":
        case "I":
          e.preventDefault();
          playAction("imagination", 2600);
          break;
        case "l":
        case "L":
          e.preventDefault();
          playAction("laugh", 2000);
          break;
        case "j":
        case "J":
          e.preventDefault();
          playAction("jellyfishing", 2400);
          break;
        case "b":
        case "B":
          e.preventDefault();
          playAction("bubble", 2400);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [action]);

  // Auto-wander loop
  useEffect(() => {
    if (!autoWalk) return;
    const interval = window.setInterval(() => {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * 45 + 20;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;
      moveBy(dx, dy);

      // Occasional random trick
      if (Math.random() < 0.22) {
        const funActions: Action[] = [
          "flip",
          "karate",
          "imagination",
          "laugh",
          "jellyfishing",
          "bubble",
          "jumping",
          "dancing",
        ];
        const picked = funActions[Math.floor(Math.random() * funActions.length)];
        playAction(picked, 2000);
      }
    }, 1200);

    return () => window.clearInterval(interval);
  }, [autoWalk]);

  // Bubble animation loop
  useEffect(() => {
    const timer = window.setInterval(() => {
      setBubbles((prev) =>
        prev.map((b) => {
          const nextBottom = b.bottom + 1.8;
          if (nextBottom > 115) {
            return {
              ...b,
              bottom: -15,
              left: Math.random() * 92 + 4,
              size: Math.random() * 18 + 10,
              drift: (Math.random() - 0.5) * 40,
            };
          }
          return { ...b, bottom: nextBottom };
        })
      );
    }, 50);

    return () => window.clearInterval(timer);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    const clickX = e.clientX - stageRect.left;
    const clickY = e.clientY - stageRect.top;

    setDragActive(true);
    dragOffsetRef.current = {
      x: clickX - coords.x,
      y: clickY - coords.y,
    };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActive) return;
    const stage = stageRef.current;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    const rawX = e.clientX - stageRect.left - dragOffsetRef.current.x;
    const rawY = e.clientY - stageRect.top - dragOffsetRef.current.y;
    const clamped = clampPosition(rawX, rawY);
    if (clamped.x > coords.x) setFacing("right");
    if (clamped.x < coords.x) setFacing("left");
    setCoords(clamped);
    if (action === "idle") {
      setAction("walking");
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragActive) return;
    setDragActive(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
    if (action === "walking") {
      setAction("idle");
    }
  };

  const reset = () => {
    setCoords({ x: 260, y: 170 });
    setFacing("right");
    setAction("idle");
    setQuote("Back to the start! Ready for more adventures!");
  };

  return (
    <section className="spongebob-card" aria-label="Interactive SpongeBob Playground">
      <div className="spongebob-header">
        <span className="spongebob-badge">Interactive Stage</span>
        <h3>Bikini Bottom Playground</h3>
        <p className="spongebob-sub">
          Control SpongeBob with animated actions, flips, karate chops, bubbles, and rainbow imagination!
        </p>
      </div>

      <div
        ref={stageRef}
        className="spongebob-stage"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <div className="sea-sky" />
        <div className="sea-ground" />
        <div className="pineapple-house" aria-hidden="true">
          <div className="pineapple-crown" />
          <div className="pineapple-body" />
          <div className="pineapple-door" />
          <div className="pineapple-window" />
        </div>
        <div className="krusty-sign" aria-hidden="true">
          <span>KRUSTY KRAB</span>
        </div>

        {jellies.map((j) => (
          <div
            key={`${baseId}-jelly-${j.id}`}
            className="stage-jellyfish"
            style={{
              left: `${j.left}%`,
              top: `${j.top}%`,
              backgroundColor: j.color,
              animationDelay: `${j.delay}s`,
            }}
          />
        ))}

        {bubbles.map((b) => (
          <span
            key={`${baseId}-bubble-${b.id}`}
            className="floating-bubble"
            style={{
              left: `${b.left}%`,
              bottom: `${b.bottom}%`,
              width: `${b.size}px`,
              height: `${b.size}px`,
              transform: `translateX(${b.drift}px)`,
            }}
          />
        ))}

        <div
          className="sponge-actor-wrapper"
          style={{
            transform: `translate(${coords.x}px, ${coords.y}px)`,
          }}
        >
          {quote && (
            <div className="speech-bubble" role="status" aria-live="polite">
              {quote}
            </div>
          )}

          <div
            className={[
              "sponge-actor",
              `facing-${facing}`,
              `action-${action}`,
              dragActive ? "is-dragged" : "",
            ].filter(Boolean).join(" ")}
          >
            <button
              type="button"
              className={`sponge-figure is-${action}`}
              onClick={(e) => {
                e.stopPropagation();
                playAction("jumping", 1400);
              }}
              aria-label="SpongeBob character"
            >
              {/* Extra visual effects for special animations */}
              {action === "imagination" && (
                <div className="fx-imagination" aria-hidden="true">
                  <div className="rainbow-arch" />
                  <span className="fx-star star-1">✨</span>
                  <span className="fx-star star-2">⭐</span>
                  <span className="fx-star star-3">✨</span>
                </div>
              )}

              {action === "karate" && (
                <div className="fx-karate" aria-hidden="true">
                  <div className="karate-slash slash-1" />
                  <div className="karate-slash slash-2" />
                  <div className="karate-band" />
                </div>
              )}

              {action === "laugh" && (
                <div className="fx-laugh" aria-hidden="true">
                  <span className="laugh-burst b1">HA!</span>
                  <span className="laugh-burst b2">BAHA!</span>
                  <span className="laugh-burst b3">AHA!</span>
                </div>
              )}

              {action === "jellyfishing" && (
                <div className="fx-jellyfishing" aria-hidden="true">
                  <div className="jelly-net" />
                  <div className="chase-jelly" />
                </div>
              )}

              {action === "bubble" && (
                <div className="fx-bubble" aria-hidden="true">
                  <div className="bubble-wand" />
                  <span className="blown-bubble bb-1" />
                  <span className="blown-bubble bb-2" />
                  <span className="blown-bubble bb-3" />
                </div>
              )}

              <span className="sponge-arm sponge-arm-left" />
              <span className="sponge-arm sponge-arm-right" />
              <span className="sponge-body">
                <span className="sponge-pore pore-one" />
                <span className="sponge-pore pore-two" />
                <span className="sponge-pore pore-three" />
                <span className="sponge-eyes">
                  <span className="sponge-eye"><i /></span>
                  <span className="sponge-eye"><i /></span>
                </span>
                <span className="sponge-nose" />
                <span className="sponge-cheek cheek-left" />
                <span className="sponge-cheek cheek-right" />
                <span className="sponge-smile"><i /><i /></span>
                <span className="sponge-shirt"><i /></span>
                <span className="sponge-pants"><i /><i /><i /></span>
              </span>
              <span className="sponge-leg sponge-leg-left"><i /></span>
              <span className="sponge-leg sponge-leg-right"><i /></span>
            </button>
          </div>
        </div>
      </div>

      <div className="game-controls" aria-label="Movement controls">
        <div className="controls-header">
          <strong>🎮 SpongeBob Action Playground</strong>
        </div>

        {/* Direction Pad & Core Nav */}
        <div className="direction-pad">
          <button type="button" aria-label="Move up" onClick={() => moveBy(0, -34)}>↑</button>
          <button type="button" aria-label="Move left" onClick={() => moveBy(-34, 0)}>←</button>
          <button type="button" aria-label="Jump" onClick={() => playAction("jumping", 1400)}>★</button>
          <button type="button" aria-label="Move right" onClick={() => moveBy(34, 0)}>→</button>
          <button type="button" aria-label="Move down" onClick={() => moveBy(0, 34)}>↓</button>
        </div>

        {/* Rich Animation Triggers */}
        <div className="action-buttons-grid">
          <button
            type="button"
            className={action === "flip" ? "is-active" : ""}
            onClick={() => playAction("flip", 1600)}
            title="Press F: Acrobatic Somersault Flip"
          >
            🤸 Flip (F)
          </button>
          <button
            type="button"
            className={action === "karate" ? "is-active" : ""}
            onClick={() => playAction("karate", 2200)}
            title="Press K: Karate Chop"
          >
            🥋 Karate (K)
          </button>
          <button
            type="button"
            className={action === "imagination" ? "is-active" : ""}
            onClick={() => playAction("imagination", 2600)}
            title="Press I: Rainbow Imagination"
          >
            🌈 Imagination (I)
          </button>
          <button
            type="button"
            className={action === "laugh" ? "is-active" : ""}
            onClick={() => playAction("laugh", 2000)}
            title="Press L: Bahaha Laugh"
          >
            😂 Laugh (L)
          </button>
          <button
            type="button"
            className={action === "jellyfishing" ? "is-active" : ""}
            onClick={() => playAction("jellyfishing", 2400)}
            title="Press J: Jellyfishing"
          >
            🪼 Jellyfish (J)
          </button>
          <button
            type="button"
            className={action === "bubble" ? "is-active" : ""}
            onClick={() => playAction("bubble", 2400)}
            title="Press B: Bubble Technique"
          >
            🫧 Bubble (B)
          </button>
          <button
            type="button"
            className={action === "dancing" ? "is-active" : ""}
            onClick={() => playAction("dancing", 2100)}
            title="Press D: Dance Party"
          >
            🎵 Dance (D)
          </button>
          <button
            type="button"
            className={action === "jumping" ? "is-active" : ""}
            onClick={() => playAction("jumping", 1400)}
            title="Press Space: Jump"
          >
            ⭐ Jump (Space)
          </button>
        </div>

        <div className="action-buttons utility-row">
          <button
            type="button"
            className={autoWalk ? "is-active" : ""}
            aria-pressed={autoWalk}
            onClick={() => setAutoWalk((current) => !current)}
          >
            Auto Wander: {autoWalk ? "ON" : "OFF"}
          </button>
          <button type="button" onClick={reset}>Reset Position</button>
        </div>

        <small className="controls-hint">
          Drag SpongeBob directly, use WASD / arrow keys, or press hotkeys (F, K, I, L, J, B, D, Space).
        </small>
      </div>
    </section>
  );
}
