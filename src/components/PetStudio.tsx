import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

import { removeOutsidePaper } from "./petImage";
import { bucketFill } from "./bucketFill";
import { createDrawingSound } from "./drawingSound";
import { fitRuler, nearbyEdge, alongEdge, rulerLength, rulerThickness, type Point, type PlacedRuler, type RulerEdge } from "./rulerGeometry";
import { drawingPrizes, drawingPrize, isMoldTool, moldPath, type PrizeTool } from "./prizeCatalog";

type Tool = "pencil" | "marker" | "eraser" | "fill" | PrizeTool;
type Brush = { tool: Tool; color: string };
type Gesture = { pointerId: number; brush: Brush; started: boolean; last: Point | null; distance: number; edge?: RulerEdge | null };
type RulerDrag = { pointerId: number; mode: "place" | "move" | "rotate"; start: Point; original: PlacedRuler; moved: boolean };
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
const isStampTool = (tool: Tool) => tool === "fill" || isMoldTool(tool);

function ToolShape({ brush }: { brush: Brush }) {
  if (brush.tool === "fill") return <span aria-hidden="true" className="drawing-tool-shape tool-fill" style={{ "--ink": brush.color } as CSSProperties}>
    <span className="fill-bucket-handle" /><span className="fill-bucket-body" /><span className="fill-bucket-drop" />
  </span>;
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
  const [ruler, setRuler] = useState<PlacedRuler | null>(null);
  const rulerRef = useRef<PlacedRuler | null>(null);
  const rulerDrag = useRef<RulerDrag | null>(null);
  const lastRulerTap = useRef<{ time: number; x: number; y: number } | null>(null);
  function updateRuler(next: PlacedRuler | null) { rulerRef.current = next; setRuler(next); }
  function removeRuler() { rulerDrag.current = null; lastRulerTap.current = null; updateRuler(null); }

  const sound = useRef<ReturnType<typeof createDrawingSound> | null>(null);
  if (!sound.current) sound.current = createDrawingSound();

  useEffect(() => {
    const feedback = sound.current!;
    void feedback.prepare();
    function cancel() {
      feedback.stop();
      gesture.current = null;
      setGhost(null);
      rulerDrag.current = null;
      lastRulerTap.current = null;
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
    if (!drawingPrizes.slice(0, claimedPrizes).some(prize => prize.tool === "ruler")) {
      removeRuler();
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

  // Unclipped paper coordinates let us move/rotate even if the finger goes
  // a little past the edge of the paper. fitRuler keeps the ruler on the sheet.
  function paperCoordinates(x: number, y: number): Point | null {
    const rect = canvas.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return null;
    return { x: (x - rect.left) * width / rect.width, y: (y - rect.top) * height / rect.height };
  }
  function defaultRuler() {
    return fitRuler({ x: width / 2, y: height / 2 }, 0, width, height);
  }
  function placeRuler() {
    if (!rulerRef.current) {
      updateRuler(defaultRuler());
      selectBrush({ tool: "pencil", color: brushRef.current.color });
    }
  }
  function beginRulerDrag(event: ReactPointerEvent<HTMLButtonElement>, mode: RulerDrag["mode"]) {
    if (gesture.current || rulerDrag.current || event.button !== 0) return;
    const start = paperCoordinates(event.clientX, event.clientY);
    if (!start) return;
    if (mode === "place") placeRuler();
    const original = rulerRef.current;
    if (!original) return;
    event.stopPropagation();
    sound.current?.stop();
    setGhost(null);
    rulerDrag.current = { pointerId: event.pointerId, mode, start, original, moved: false };
    if (mode !== "place") event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveRuler(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = rulerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const point = paperCoordinates(event.clientX, event.clientY);
    if (!point) return;
    const dx = point.x - drag.start.x, dy = point.y - drag.start.y;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    drag.moved = true;
    lastRulerTap.current = null;
    const { center, angle } = drag.original;
    if (drag.mode === "place") {
      if (pointOnPaper(event.clientX, event.clientY)) updateRuler(fitRuler(point, angle, width, height));
    } else if (drag.mode === "move") {
      updateRuler(fitRuler({ x: center.x + dx, y: center.y + dy }, angle, width, height));
    } else {
      const startAngle = Math.atan2(drag.start.y - center.y, drag.start.x - center.x);
      const endAngle = Math.atan2(point.y - center.y, point.x - center.x);
      updateRuler(fitRuler(center, angle + endAngle - startAngle, width, height));
    }
  }
  function endRulerDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = rulerDrag.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.type === "pointerup") {
      moveRuler(event);
      if (drag.mode === "move" && !drag.moved) {
        const now = Date.now(), previous = lastRulerTap.current;
        if (previous && now - previous.time < 420 && Math.hypot(previous.x - event.clientX, previous.y - event.clientY) < 26) {
          removeRuler();
          return;
        }
        lastRulerTap.current = { time: now, x: event.clientX, y: event.clientY };
      }
    }
    rulerDrag.current = null;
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
    const raw = pointOnPaper(x, y);
    if (!raw) {
      g.last = null;
      sound.current?.stop();
      return;
    }
    if (g.brush.tool === "fill") {
      if (g.started) return;
      g.started = true;
      const ctx = canvas.current?.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      const image = ctx.getImageData(0, 0, width, height);
      const result = bucketFill(image, Math.min(width - 1, raw.x), Math.min(height - 1, raw.y), g.brush.color);
      if (result === "filled") {
        remember(ctx);
        ctx.putImageData(image, 0, 0);
        setStatus("");
        if (playSound) sound.current?.stroke("fill", 8);
      } else if (result === "open") setStatus("Close the shape, then tap inside to fill it!");
      return;
    }
    // Pick one edge at the beginning of the stroke. Project every subsequent
    // point onto that same edge, even if the hand wobbles while drawing.
    if (g.edge === undefined) {
      const placed = rulerRef.current;
      const lineTool = !isMoldTool(g.brush.tool) && g.brush.tool !== "confetti" && g.brush.tool !== "eraser";
      const strokeWidth = g.brush.tool === "marker" ? 18 : g.brush.tool === "glow" ? 11 : g.brush.tool === "rainbow" ? 8 : 5;
      g.edge = placed && lineTool ? nearbyEdge(placed, raw, strokeWidth) : null;
    }
    const point = g.edge ? alongEdge(g.edge, raw) : raw;
    const movement = g.last ? Math.hypot(point.x - g.last.x, point.y - g.last.y) : 8;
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
    if (gesture.current || rulerDrag.current || event.button !== 0) return;
    event.preventDefault();
    sound.current?.unlock();
    const selected = brushRef.current;
    const g: Gesture = { pointerId: event.pointerId, brush: selected, started: false, last: null, distance: rainbowDistance.current };
    gesture.current = g;
    event.currentTarget.setPointerCapture(event.pointerId);
    setGhost({ x: event.clientX, y: event.clientY, brush: selected });
    if (!isStampTool(selected.tool)) extend(event.clientX, event.clientY, g);
  }

  function onToolDown(event: ReactPointerEvent<HTMLButtonElement>, next: Brush) {
    if (gesture.current || rulerDrag.current || event.button !== 0) return;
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
      if (!isStampTool(g.brush.tool)) extend(event.clientX, event.clientY, g);
    } else if (!g && event.currentTarget === canvas.current && event.pointerType !== "touch") {
      setGhost({ x: event.clientX, y: event.clientY, brush: brushRef.current });
    }
  }

  function onEnd(event: ReactPointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (!g || event.pointerId !== g.pointerId) return;
    if (event.type === "pointerup") {
      sound.current?.unlock();
      const stamp = isStampTool(g.brush.tool);
      extend(event.clientX, event.clientY, g, stamp);
      if (!stamp) sound.current?.stop();
    } else sound.current?.stop();
    gesture.current = null;
    setGhost(null);
  }

  function undo() {
    if (gesture.current || rulerDrag.current) return;
    const ctx = canvas.current?.getContext("2d");
    const previous = history.current.pop();
    if (!ctx || !previous) return;
    ctx.putImageData(previous, 0, 0);
    setUndoCount(history.current.length);
    setStatus("");
  }

  function clearPaper() {
    if (gesture.current || rulerDrag.current) return;
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    remember(ctx);
    ctx.clearRect(0, 0, width, height);
    setStatus("");
  }

  function savePet() {
    const paper = canvas.current;
    const ctx = paper?.getContext("2d");
    if (!paper || !ctx || gesture.current || rulerDrag.current) return;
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
    return { tool: isMoldTool(brushRef.current.tool) || brushRef.current.tool === "glow" || brushRef.current.tool === "fill" ? brushRef.current.tool : "pencil", color };
  }

  function toolButton(label: string, next: Brush) {
    if (next.tool === "ruler") return (
      <button key={label} className="studio-tool" type="button" title="Place ruler on the paper"
        aria-label="Ruler" aria-pressed={!!ruler}
        onClick={event => { if (event.detail === 0) placeRuler(); }}
        onPointerDown={event => beginRulerDrag(event, "place")}
        onPointerMove={moveRuler} onPointerUp={endRulerDrag}
        onPointerCancel={endRulerDrag} onLostPointerCapture={endRulerDrag}>
        <ToolShape brush={next} /><span>{label}</span>
      </button>
    );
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
            {toolButton("Fill", { tool: "fill", color: brush.color })}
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
                aria-pressed={(brush.tool === "pencil" || brush.tool === "glow" || brush.tool === "fill" || isMoldTool(brush.tool)) && brush.color === color}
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
          <p className="studio-hint">{brush.tool === "fill" ? "Pick a color, then tap inside a closed shape to fill it." : ruler ? "Move the ruler, use the round handle to turn it, and draw along an edge. Double-tap the ruler to remove it." : isMoldTool(brush.tool) ? "Pick a color, then tap the paper or drag the mold to draw the shape. Choose Pencil to draw freely." : "Pick a tool or drag it onto the paper."}</p>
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
            {ruler && <div className="studio-placed-ruler" style={{
              left: (ruler.center.x / width * 100) + "%",
              top: (ruler.center.y / height * 100) + "%",
              width: (rulerLength / width * 100) + "%",
              height: (rulerThickness / height * 100) + "%",
              transform: "translate(-50%, -50%) rotate(" + ruler.angle + "rad)",
            }}>
              <div className="studio-ruler-ticks" aria-hidden="true">
                {Array.from({ length: 11 }, (_, i) => <span key={i}>{i}</span>)}
              </div>
              <button type="button" className="studio-ruler-grip" aria-label="Ruler on paper. Drag to move, double-tap to remove."
                title="Drag to move. Double-tap to remove."
                onPointerDown={event => beginRulerDrag(event, "move")}
                onPointerMove={moveRuler} onPointerUp={endRulerDrag}
                onPointerCancel={endRulerDrag} onLostPointerCapture={endRulerDrag}
                onKeyDown={event => { if (event.key === "Delete" || event.key === "Backspace" || event.key === "Enter" || event.key === " ") { event.preventDefault(); removeRuler(); } }}
              />
              <button type="button" className="studio-ruler-turn" aria-label="Rotate ruler. Drag to turn."
                title="Drag to turn" onPointerDown={event => beginRulerDrag(event, "rotate")}
                onPointerMove={moveRuler} onPointerUp={endRulerDrag}
                onPointerCancel={endRulerDrag} onLostPointerCapture={endRulerDrag}
                onKeyDown={event => {
                  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                    event.preventDefault();
                    updateRuler(fitRuler(ruler.center, ruler.angle + (event.key === "ArrowLeft" ? -1 : 1) * Math.PI / 12, width, height));
                  }
                }}>↻</button>
            </div>}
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



