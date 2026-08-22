import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

type Action = "idle" | "walking" | "jumping" | "dancing";
type Direction = "left" | "right";
type Position = { x: number; y: number };

const CHARACTER_WIDTH = 138;
const CHARACTER_HEIGHT = 224;
const STAGE_PADDING = 12;
const STAGE_TOP_PADDING = 64;
const FLOOR_HEIGHT = 58;

const quotes = [
  "I'm ready!",
  "Best day ever!",
  "Let's go jellyfishing!",
  "Aye-aye, Captain!",
  "Order up! 🍔",
];

const bubbles = [
  { left: 7, size: 14, duration: 5.2, delay: -1.4 },
  { left: 18, size: 24, duration: 7.1, delay: -4.2 },
  { left: 34, size: 11, duration: 4.6, delay: -2.1 },
  { left: 53, size: 18, duration: 6.3, delay: -5.1 },
  { left: 68, size: 27, duration: 7.8, delay: -3.2 },
  { left: 82, size: 13, duration: 5.5, delay: -0.8 },
  { left: 93, size: 20, duration: 6.8, delay: -4.8 },
];

export function SpongeBob() {
  const stageRef = useRef<HTMLDivElement>(null);
  const actionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const draggedRef = useRef(false);
  const [position, setPosition] = useState<Position>({ x: 70, y: 238 });
  const [direction, setDirection] = useState<Direction>("right");
  const [action, setAction] = useState<Action>("idle");
  const [autoWalk, setAutoWalk] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [quote, setQuote] = useState(quotes[0]);

  const clampPosition = useCallback((next: Position): Position => {
    const stage = stageRef.current;
    if (!stage) return next;

    const maxX = Math.max(STAGE_PADDING, stage.clientWidth - CHARACTER_WIDTH - STAGE_PADDING);
    const maxY = Math.max(
      STAGE_PADDING,
      stage.clientHeight - CHARACTER_HEIGHT - FLOOR_HEIGHT,
    );

    return {
      x: Math.min(maxX, Math.max(STAGE_PADDING, next.x)),
      y: Math.min(maxY, Math.max(STAGE_TOP_PADDING, next.y)),
    };
  }, []);

  const playAction = useCallback((nextAction: Action, duration: number) => {
    if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    setAction(nextAction);
    actionTimerRef.current = setTimeout(() => setAction("idle"), duration);
  }, []);

  const moveBy = useCallback(
    (dx: number, dy: number) => {
      setAutoWalk(false);
      if (dx !== 0) setDirection(dx < 0 ? "left" : "right");
      setPosition((current) => clampPosition({ x: current.x + dx, y: current.y + dy }));
      playAction("walking", 420);
    },
    [clampPosition, playAction],
  );

  const surprise = useCallback(() => {
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    playAction("jumping", 760);
  }, [playAction]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const observer = new ResizeObserver(() => {
      setPosition((current) => clampPosition(current));
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [clampPosition]);

  useEffect(() => {
    if (!autoWalk || dragging) return;

    const interval = setInterval(() => {
      const dx = Math.round((Math.random() - 0.45) * 150);
      const dy = Math.round((Math.random() - 0.5) * 70);
      if (dx !== 0) setDirection(dx < 0 ? "left" : "right");
      setPosition((current) => clampPosition({ x: current.x + dx, y: current.y + dy }));
      playAction("walking", 650);
    }, 2100);

    return () => clearInterval(interval);
  }, [autoWalk, clampPosition, dragging, playAction]);

  useEffect(
    () => () => {
      if (actionTimerRef.current) clearTimeout(actionTimerRef.current);
    },
    [],
  );

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const stage = stageRef.current;
    if (!stage) return;

    const stageRect = stage.getBoundingClientRect();
    dragOffsetRef.current = {
      x: event.clientX - stageRect.left - position.x,
      y: event.clientY - stageRect.top - position.y,
    };
    draggedRef.current = false;
    setDragging(true);
    setAutoWalk(false);
    setAction("walking");
    event.currentTarget.setPointerCapture(event.pointerId);
    stage.focus();
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const stage = stageRef.current;
    if (!stage || !dragging) return;

    const stageRect = stage.getBoundingClientRect();
    const next = clampPosition({
      x: event.clientX - stageRect.left - dragOffsetRef.current.x,
      y: event.clientY - stageRect.top - dragOffsetRef.current.y,
    });

    if (Math.abs(next.x - position.x) > 2 || Math.abs(next.y - position.y) > 2) {
      draggedRef.current = true;
    }
    if (next.x !== position.x) setDirection(next.x < position.x ? "left" : "right");
    setPosition(next);
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    setDragging(false);
    setAction("idle");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleCharacterClick = () => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    surprise();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;

    const key = event.key.toLowerCase();
    const moves: Record<string, [number, number]> = {
      arrowup: [0, -28],
      w: [0, -28],
      arrowdown: [0, 28],
      s: [0, 28],
      arrowleft: [-28, 0],
      a: [-28, 0],
      arrowright: [28, 0],
      d: [28, 0],
    };

    if (moves[key]) {
      event.preventDefault();
      moveBy(...moves[key]);
    } else if (key === " ") {
      event.preventDefault();
      surprise();
    }
  };

  const reset = () => {
    setAutoWalk(false);
    setDirection("right");
    setPosition(clampPosition({ x: 70, y: 238 }));
    setQuote(quotes[0]);
    playAction("jumping", 760);
  };

  return (
    <section
      ref={stageRef}
      className="bikini-stage"
      aria-label="Interactive SpongeBob playground"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div className="water-glow water-glow-one" />
      <div className="water-glow water-glow-two" />

      {bubbles.map((bubble) => (
        <span
          key={bubble.left}
          className="ocean-bubble"
          style={{
            left: `${bubble.left}%`,
            width: bubble.size,
            height: bubble.size,
            animationDuration: `${bubble.duration}s`,
            animationDelay: `${bubble.delay}s`,
          }}
        />
      ))}

      <div className="jellyfish jellyfish-one"><span /><i /><i /><i /></div>
      <div className="jellyfish jellyfish-two"><span /><i /><i /><i /></div>

      <div className="sea-floor" aria-hidden="true">
        <span className="coral">♒</span>
        <span className="shell">◒</span>
        <span className="pineapple">🍍</span>
        <span className="flower">✿</span>
      </div>

      <div
        className={`character-position${dragging ? " is-dragging" : ""}`}
        style={{ left: position.x, top: position.y }}
      >
        <div className="speech-bubble" role="status">{quote}</div>
        <div className={`sponge-motion is-${action}`}>
          <div className="sponge-facing" style={{ transform: `scaleX(${direction === "left" ? -1 : 1})` }}>
            <button
              type="button"
              className="sponge-character"
              aria-label="Drag SpongeBob or click for a surprise"
              onClick={handleCharacterClick}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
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
        <strong>Move SpongeBob</strong>
        <div className="direction-pad">
          <button type="button" aria-label="Move up" onClick={() => moveBy(0, -34)}>↑</button>
          <button type="button" aria-label="Move left" onClick={() => moveBy(-34, 0)}>←</button>
          <button type="button" aria-label="Jump" onClick={surprise}>★</button>
          <button type="button" aria-label="Move right" onClick={() => moveBy(34, 0)}>→</button>
          <button type="button" aria-label="Move down" onClick={() => moveBy(0, 34)}>↓</button>
        </div>
        <div className="action-buttons">
          <button
            type="button"
            className={autoWalk ? "is-active" : ""}
            aria-pressed={autoWalk}
            onClick={() => setAutoWalk((current) => !current)}
          >
            Auto {autoWalk ? "on" : "off"}
          </button>
          <button type="button" onClick={() => playAction("dancing", 2100)}>Dance</button>
          <button type="button" onClick={reset}>Reset</button>
        </div>
        <small>Drag him, use WASD / arrows, or tap the controls.</small>
      </div>
    </section>
  );
}
