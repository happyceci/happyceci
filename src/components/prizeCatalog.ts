// One new drawing prize for each of the first fifteen victories claimed.
export const drawingPrizes = [
  { tool: "rainbow", name: "Rainbow pencil", icon: "🌈", tint: "#f5d9fa" },
  { tool: "star", name: "Star mold", icon: "☆", tint: "#d2b2ef" },
  { tool: "heart", name: "Heart mold", icon: "♡", tint: "#f5b3c8" },
  { tool: "flower", name: "Flower mold", icon: "❀", tint: "#f9c3dd" },
  { tool: "circle", name: "Circle mold", icon: "○", tint: "#a9def5" },
  { tool: "moon", name: "Moon mold", icon: "☾", tint: "#b6b9f1" },
  { tool: "diamond", name: "Diamond mold", icon: "◇", tint: "#a2ded1" },
  { tool: "cloud", name: "Cloud mold", icon: "☁", tint: "#bfdaf7" },
  { tool: "triangle", name: "Triangle mold", icon: "△", tint: "#f9ce9c" },
  { tool: "butterfly", name: "Butterfly mold", icon: "🦋", tint: "#eab3ee" },
  { tool: "square", name: "Square mold", icon: "□", tint: "#bdebaf" },
  { tool: "sparkle", name: "Sparkle mold", icon: "✧", tint: "#ffe39a" },
  { tool: "confetti", name: "Confetti pen", icon: "🎉", tint: "#ffd4e6" },
  { tool: "glow", name: "Glow marker", icon: "✨", tint: "#c2efbd" },
  { tool: "ruler", name: "Ruler", icon: "📏", tint: "#f7d27e" },
] as const;

export type PrizeTool = typeof drawingPrizes[number]["tool"];
export type MoldTool = Exclude<PrizeTool, "rainbow" | "confetti" | "glow" | "ruler">;

// Closed, normalized outlines for a perfect, repeatable single stamp.
const moldPaths: Record<MoldTool, string> = {
  star: "M50 0 L61.23 34.55 L97.55 34.55 L68.17 55.9 L79.39 90.45 L50 69.1 L20.61 90.45 L31.83 55.9 L2.45 34.55 L38.77 34.55 Z",
  heart: "M50 91 C40 81 6 57 6 33 C6 9 34 3 50 25 C66 3 94 9 94 33 C94 57 60 81 50 91 Z",
  flower: "M50 24 C37 1 16 8 19 33 C-6 36 0 62 23 65 C12 88 37 99 50 77 C63 99 88 88 77 65 C100 62 106 36 81 33 C84 8 63 1 50 24 Z",
  circle: "M50 4 A46 46 0 1 1 50 96 A46 46 0 1 1 50 4 Z",
  moon: "M71 7 C33 0 4 21 4 52 C4 81 31 98 58 94 C75 91 88 80 94 63 C76 77 52 68 43 49 C35 30 48 13 71 7 Z",
  diamond: "M50 4 L96 50 L50 96 L4 50 Z",
  cloud: "M21 81 C3 81 -1 62 10 52 C14 48 20 46 25 47 C20 21 53 9 66 31 C83 20 99 37 93 52 C111 63 98 81 83 81 Z",
  triangle: "M50 5 L96 91 H4 Z",
  butterfly: "M50 30 C36 10 7 1 5 28 C3 45 20 55 34 55 C15 53 8 70 21 85 C32 97 44 79 50 63 C56 79 68 97 79 85 C92 70 85 53 66 55 C80 55 97 45 95 28 C93 1 64 10 50 30 Z",
  square: "M7 7 H93 V93 H7 Z",
  sparkle: "M50 2 Q59 39 98 50 Q59 61 50 98 Q41 61 2 50 Q41 39 50 2 Z",
};

export function isMoldTool(tool: string): tool is MoldTool {
  return Object.prototype.hasOwnProperty.call(moldPaths, tool);
}
export function moldPath(tool: MoldTool) { return moldPaths[tool]; }
export function drawingPrize(tool: PrizeTool) {
  return drawingPrizes.find((item) => item.tool === tool)!;
}

