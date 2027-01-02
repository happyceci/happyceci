import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

import { removeOutsidePaper } from "./petImage";
import { createDrawingSound } from "./drawingSound";
import { drawingPrizes, drawingPrize, isMoldTool, moldPath, type PrizeTool } from "./prizeCatalog";

type Tool = "pencil" | "marker" | "eraser" | PrizeTool;
type Brush = { tool: Tool; color: string };
type Point = { x: number; y: number };
type Gesture = { pointerId: number; brush: Brush; started: boolean; last: Point | null; distance: number; lineStart?: Point };
type RulerPreview = { start: Point; end: Point; color: string };
type Ghost = { x: number; y: number; brush: Brush };
const colors = [
  ["Black", "#26232c"], ["Red", "#e63d43"], ["Orange", "#f58a26"],
  ["Yellow", "#e9be24"], ["Green", "#48a750"], ["Blue", "#3689e9"],
  ["Purple", "#9555c9"], ["Pink", "#f065a6"], ["Brown", "#855337"],
  ["Light blue", "#78cbef"], ["Light green", "#a6ce53"], ["Gray", "#8f939e"],
] as const;
const width = 1000;
const height = 700;
const historyLimit = 16;

function ToolShape({ brush }: { brush: Brush }) {
  if (isMoldTool(brush.tool) && brush.tool !== "star") {
    const prize = drawingPrize(brush.tool);
    return <span aria-hidden="true" className="round-mold drawing-tool-shape" style={{ "--ink": brush.color, "--mold-color": prize.tint } as CSSProperties}>{prize.icon}</span>;
  }
  return <span aria-hidden="true" className={`drawing-tool-shape tool-${brush.tool}`} style={{ "--ink": brush.color } as CSSProperties} />;
}

export function PetStudio({ onSave, hasSavedPet, claimedPrizes }: { onSave: (pet: string) => boolean; hasSavedPet: boolean; claimedPrizes: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const initialBrush: Brush = { tool: "pencil", color: colors[0][1] };
  const [brush, setBrush] = useState<Brush>(initialBrush);
  const brushRef = useRef<Brush>(initialBrush);
  const gesture = useRef<Gesture | null>(null);
  const rainbowDistance = useRef(0);
  const history = useRef<ImageData[]>([]);
  const [undoCount, setUndoCount] = useState(0);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [status, setStatus] = useState("");
  const [rulerPreview, setRulerPreview] = useState<RulerPreview | null>(null);
  const sound = useRef<ReturnType<typeof createDrawingSound> | null>(null);
  if (!sound.current) sound.current = createDrawingSound();

  useEffect(() => {
    const feedback = sound.current!;
    void feedback.prepare();
    function cancel() {
      feedback.stop();
      gesture.current = null;
      setGhost(null);
      setRulerPreview(null);
    }
    function onVisibility() { if (document.hidden) cancel(); }
    window.addEventListener("blur", cancel);
    window.addEventListener("hashchange", cancel);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("hashchange", cancel);
      document.removeEventListener("visibilitychange", onVisibility);
      feedback.dispose();
    };
  }, []);

  useEffect(() => {
    if (!hasSavedPet) setStatus((message) => message.startsWith("Your pet") ? "" : message);
  }, [hasSavedPet]);

  useEffect(() => {
    if (drawingPrizes.some((prize) => prize.tool === brushRef.current.tool) && !drawingPrizes.slice(0, claimedPrizes).some((prize) => prize.tool === brushRef.current.tool)) {
      const next: Brush = { tool: "pencil", color: colors[0][1] };
      brushRef.current = next;
      setBrush(next);
    }
  }, [claimedPrizes]);

  function selectBrush(next: Brush) {
    brushRef.current = next;
    setBrush(next);
  }

  function pointOnPaper(x: number, y: number): Point | null {
    const rect = canvas.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height || x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return null;
    return { x: (x - rect.left) * width / rect.width, y: (y - rect.top) * height / rect.height };
  }

  function remember(ctx: CanvasRenderingContext2D) {
    history.current.push(ctx.getImageData(0, 0, width, height));
    if (history.current.length > historyLimit) history.current.shift();
    setUndoCount(history.current.length);
  }

  function paint(ctx: CanvasRenderingContext2D, b: Brush, from: Point | null, to: Point, distance: number) {
    if (isMoldTool(b.tool)) {
      const radius = 54;
      const x = Math.min(width - radius - 3, Math.max(radius + 3, to.x));
      const y = Math.min(height - radius - 3, Math.max(radius + 3, to.y));
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 5;
      ctx.lineJoin = "round";
      ctx.translate(x - radius, y - radius);
      ctx.scale(radius / 50, radius / 50);
      ctx.stroke(new Path2D(moldPath(b.tool)));
      ctx.restore();
      return distance;
    }
    if (b.tool === "confetti") {
      const start = from ?? to;
      const length = from ? Math.hypot(to.x - from.x, to.y - from.y) : 0;
      const palette = ["#f05b82", "#e7a827", "#4fc0c4", "#7752cc", "#65ae4a", "#ed7938"];
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      const gap = 13;
      const first = from ? Math.ceil(distance / gap) * gap - distance : 0;
      for (let offset = first; offset <= length; offset += gap) {
        const t = length ? offset / length : 0;
        const n = Math.floor((distance + offset) / gap);
        const x = start.x + (to.x - start.x) * t + Math.sin(n * 2.4) * 7;
        const y = start.y + (to.y - start.y) * t + Math.cos(n * 2.4) * 7;
        ctx.fillStyle = palette[n % palette.length];
        ctx.beginPath();
        if (n % 2 === 0) { ctx.arc(x, y, 4.2, 0, Math.PI * 2); }
        else { ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 5, y); ctx.closePath(); }
        ctx.fill();
      }
      ctx.restore();
      return distance + (from ? length : gap);
    }
    const size = b.tool === "eraser" ? 42 : b.tool === "marker" ? 18 : b.tool === "glow" ? 11 : b.tool === "rainbow" ? 8 : 5;
    ctx.save();
    ctx.globalCompositeOperation = b.tool === "eraser" ? "destination-out" : "source-over";
    const length = from ? Math.hypot(to.x - from.x, to.y - from.y) : 12;
    let ink: string | CanvasGradient = b.color;
    if (b.tool === "rainbow") {
      const hue = (d: number) => `hsl(${(d * 1.6) % 360} 90% 47%)`;
      if (from && length > 0.01) {
        const gradient = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
        const stops = Math.max(1, Math.ceil(length / 15));
        for (let i = 0; i <= stops; i++) gradient.addColorStop(i / stops, hue(distance + length * i / stops));
        ink = gradient;
      } else ink = hue(distance);
    }
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    if (b.tool === "glow") { ctx.shadowColor = b.color; ctx.shadowBlur = 16; }
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (from) {
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    } else {
      ctx.arc(to.x, to.y, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return distance + length;
  }

  function extend(x: number, y: number, g: Gesture, playSound = true) {
    const point = pointOnPaper(x, y);
    if (!point) {
      if (g.brush.tool !== "ruler") g.last = null;
      sound.current?.stop();
      return;
    }
    const movement = g.last ? Math.hypot(point.x - g.last.x, point.y - g.last.y) : 8;
    if (g.brush.tool === "ruler") {
      g.lineStart ??= point;
      g.last = point;
      setRulerPreview({ start: g.lineStart, end: point, color: g.brush.color });
      if (playSound && movement > .3) sound.current?.stroke("ruler", movement);
      return;
    }
    const ctx = canvas.current?.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    if (!g.started) {
      remember(ctx);
      g.started = true;
      setStatus("");
    }
    g.distance = paint(ctx, g.brush, g.last, point, g.distance);
    if (playSound && movement > .3) sound.current?.stroke(g.brush.tool, movement);
    if (g.brush.tool === "rainbow" || g.brush.tool === "confetti") rainbowDistance.current = g.distance;
    g.last = point;
  }

  function onPaperDown(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (gesture.current || event.button !== 0) return;
    event.preventDefault();
    sound.current?.unlock();
    const selected = brushRef.current;
    const g: Gesture = { pointerId: event.pointerId, brush: selected, started: false, last: null, distance: rainbowDistance.current };
    gesture.current = g;
    event.currentTarget.setPointerCapture(event.pointerId);
    setGhost({ x: event.clientX, y: event.clientY, brush: selected });
    if (!isMoldTool(selected.tool)) extend(event.clientX, event.clientY, g);
  }

  function onToolDown(event: ReactPointerEvent<HTMLButtonElement>, next: Brush) {
    if (gesture.current || event.button !== 0) return;
    sound.current?.unlock();
    selectBrush(next);
    gesture.current = { pointerId: event.pointerId, brush: next, started: false, last: null, distance: rainbowDistance.current };
    event.currentTarget.setPointerCapture(event.pointerId);
    setGhost({ x: event.clientX, y: event.clientY, brush: next });
  }

  function onMove(event: ReactPointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (g && event.pointerId === g.pointerId) {
      setGhost({ x: event.clientX, y: event.clientY, brush: g.brush });
      if (!isMoldTool(g.brush.tool)) extend(event.clientX, event.clientY, g);
    } else if (!g && event.currentTarget === canvas.current && event.pointerType !== "touch") {
      setGhost({ x: event.clientX, y: event.clientY, brush: brushRef.current });
    }
  }

  function onEnd(event: ReactPointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (!g || event.pointerId !== g.pointerId) return;
    if (g.brush.tool === "ruler") {
      if (event.type === "pointerup") {
        sound.current?.unlock();
        const end = pointOnPaper(event.clientX, event.clientY) ?? g.last;
        const start = g.lineStart;
        const ctx = canvas.current?.getContext("2d", { willReadFrequently: true });
        if (ctx && start && end && Math.hypot(end.x - start.x, end.y - start.y) > .3) {
          remember(ctx);
          paint(ctx, g.brush, start, end, 0);
          setStatus("");
        }
      }
      setRulerPreview(null);
      sound.current?.stop();
    } else if (event.type === "pointerup") {
      sound.current?.unlock();
      const stamp = isMoldTool(g.brush.tool);
      extend(event.clientX, event.clientY, g, stamp);
      if (!stamp) sound.current?.stop();
    } else sound.current?.stop();
    gesture.current = null;
    setGhost(null);
  }

  function undo() {
    if (gesture.current) return;
    const ctx = canvas.current?.getContext("2d");
    const previous = history.current.pop();
    if (!ctx || !previous) return;
    ctx.putImageData(previous, 0, 0);
    setUndoCount(history.current.length);
    setStatus("");
  }

  function clearPaper() {
    if (gesture.current) return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    remember(ctx);
    ctx.clearRect(0, 0, width, height);
    setStatus("");
  }

  function savePet() {
    const paper = canvas.current;
    const ctx = paper?.getContext("2d");
    if (!paper || !ctx || gesture.current) return;
    const { data } = ctx.getImageData(0, 0, width, height);
    let left = width, right = -1, top = height, bottom = -1;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (data[(y * width + x) * 4 + 3] > 8) {
          left = Math.min(left, x); right = Math.max(right, x);
          top = Math.min(top, y); bottom = Math.max(bottom, y);
        }
      }
    }
    if (right < left) {
      setStatus("Draw your pet first!");
      return;
    }
    left = Math.max(0, left - 16); top = Math.max(0, top - 16);
    right = Math.min(width - 1, right + 16); bottom = Math.min(height - 1, bottom + 16);
    const cropWidth = right - left + 1, cropHeight = bottom - top + 1;
    // Remove only outside paper before resizing, so closed white areas survive.
    const cropped = document.createElement("canvas");
    cropped.width = cropWidth;
    cropped.height = cropHeight;
    const croppedContext = cropped.getContext("2d", { willReadFrequently: true });
    if (!croppedContext) return;
    const pixels = ctx.getImageData(left, top, cropWidth, cropHeight);
    croppedContext.putImageData(removeOutsidePaper(pixels), 0, 0);
    const scale = Math.min(1, 400 / Math.max(cropWidth, cropHeight));
    const pet = document.createElement("canvas");
    pet.width = Math.max(1, Math.round(cropWidth * scale));
    pet.height = Math.max(1, Math.round(cropHeight * scale));
    const petContext = pet.getContext("2d");
    if (!petContext) return;
    petContext.drawImage(cropped, 0, 0, pet.width, pet.height);
    const saved = onSave(pet.toDataURL("image/png"));
    setStatus(saved ? "Your pet is saved! Look for it on every page." : "Your pet is here, but this browser could not save it for next time.");
  }

  function colorBrush(color: string): Brush {
    return { tool: isMoldTool(brushRef.current.tool) || brushRef.current.tool === "glow" || brushRef.current.tool === "ruler" ? brushRef.current.tool : "pencil", color };
  }

  function toolButton(label: string, next: Brush) {
    const selected = brush.tool === next.tool && (next.tool === "eraser" || brush.color === next.color);
    return (
      <button
        key={label}
        className="studio-tool"
        title={label}
        aria-label={label}
        aria-pressed={selected}
        type="button"
        onClick={() => selectBrush(next)}
        onPointerDown={(event) => onToolDown(event, next)}
        onPointerMove={onMove}
        onPointerUp={onEnd}
        onPointerCancel={onEnd}
        onLostPointerCapture={onEnd}
      >
        <ToolShape brush={next} />
        <span>{label}</span>
      </button>
    );
  }

  return (
    <section id="pet-studio" className="studio-stage" aria-label="Draw your own pet">
      <header className="studio-header">
        <a className="back-button" href="#draw-a-pet" aria-label="Go back to Draw a Pet">
          <span aria-hidden="true">←</span> Go back
        </a>
        <h1>Draw your pet</h1>
      </header>
      <div className="studio-desk">
        <div className="studio-supplies" aria-label="Drawing tools">
          <div className="studio-tools">
            {toolButton("Pencil", { tool: "pencil", color: colors[0][1] })}
            {toolButton("Marker", { tool: "marker", color: brush.color })}
            {toolButton("Eraser", { tool: "eraser", color: colors[0][1] })}
          </div>
          <h2>Color pencils</h2>
          <div className="studio-colors">
            {colors.map(([name, color]) => (
              <button
                key={name}
                className="studio-color"
                type="button"
                aria-label={`${name} pencil`}
                title={`${name} pencil`}
                aria-pressed={(brush.tool === "pencil" || brush.tool === "glow" || brush.tool === "ruler" || isMoldTool(brush.tool)) && brush.color === color}
                onClick={() => selectBrush(colorBrush(color))}
                onPointerDown={(event) => onToolDown(event, colorBrush(color))}
                onPointerMove={onMove}
                onPointerUp={onEnd}
                onPointerCancel={onEnd}
                onLostPointerCapture={onEnd}
              >
                <ToolShape brush={{ tool: "pencil", color }} />
              </button>
            ))}
          </div>
          {claimedPrizes > 0 && <div className="studio-reward-tools" aria-label="Prize tools">
            {drawingPrizes.slice(0, claimedPrizes).map((item) => toolButton(item.name, { tool: item.tool, color: item.tool === "rainbow" ? "#e63d43" : item.tool === "confetti" ? "#ed5792" : brush.color }))}
          </div>}
          <p className="studio-hint">{brush.tool === "ruler" ? "Pick a color. Drag across the paper, then lift to draw a straight line." : isMoldTool(brush.tool) ? "Pick a color, then tap the paper or drag the mold to draw the shape. Choose Pencil to draw freely." : "Pick a tool or drag it onto the paper."}</p>
        </div>
        <div className="studio-workspace">
          <div className="studio-paper">
            <canvas
              ref={canvas}
              width={width}
              height={height}
              aria-label="Blank drawing paper"
              onPointerDown={onPaperDown}
              onPointerMove={onMove}
              onPointerUp={onEnd}
              onPointerCancel={onEnd}
              onLostPointerCapture={onEnd}
              onPointerLeave={() => { if (!gesture.current) setGhost(null); }}
              onContextMenu={(event) => event.preventDefault()}
            />
            {rulerPreview && <span aria-hidden="true" className="studio-ruler-preview" style={{
              left: (rulerPreview.start.x / width * 100) + "%",
              top: (rulerPreview.start.y / height * 100) + "%",
              width: (Math.hypot(rulerPreview.end.x - rulerPreview.start.x, rulerPreview.end.y - rulerPreview.start.y) / width * 100) + "%",
              backgroundColor: rulerPreview.color,
              transform: "rotate(" + Math.atan2(rulerPreview.end.y - rulerPreview.start.y, rulerPreview.end.x - rulerPreview.start.x) + "rad) translateY(-50%)",
            }} />}
          </div>
          <div className="studio-actions">
            <button className="studio-action" type="button" onClick={undo} disabled={!undoCount}>Undo</button>
            <button className="studio-action" type="button" onClick={clearPaper}>Clear paper</button>
            <button className="studio-action studio-save" type="button" onClick={savePet}>Save my pet</button>
          </div>
          <p className="studio-status" role="status" aria-live="polite">{status}</p>
        </div>
      </div>
      {ghost && (
        <div className="studio-moving-tool" aria-hidden="true" style={{ left: ghost.x, top: ghost.y, "--mold-preview-size": `${(canvas.current?.getBoundingClientRect().width ?? width) * 0.126}px` } as CSSProperties}>
          <ToolShape brush={ghost.brush} />
        </div>
      )}
    </section>
  );
}

