/**
 * Flood-fill only paper connected to the outside edge. White or transparent
 * areas enclosed by colored ink become opaque white, so a pet keeps its
 * original white fur, eyes, and other enclosed details.
 */
export function removeOutsidePaper(image: ImageData): ImageData {
  const { data, width, height } = image;
  if (!width || !height) return image;
  const count = width * height;
  const outside = new Uint8Array(count);
  const queue = new Int32Array(count);
  let tail = 0;

  function isPaper(pixel: number) {
    const i = pixel * 4;
    return data[i + 3] <= 16 || (data[i] >= 248 && data[i + 1] >= 248 && data[i + 2] >= 248);
  }

  function visit(pixel: number) {
    if (outside[pixel] || !isPaper(pixel)) return;
    outside[pixel] = 1;
    queue[tail++] = pixel;
  }

  for (let x = 0; x < width; x++) {
    visit(x);
    visit((height - 1) * width + x);
  }
  for (let y = 0; y < height; y++) {
    visit(y * width);
    visit(y * width + width - 1);
  }
  for (let head = 0; head < tail; head++) {
    const pixel = queue[head];
    const x = pixel % width;
    if (x > 0) visit(pixel - 1);
    if (x < width - 1) visit(pixel + 1);
    if (pixel >= width) visit(pixel - width);
    if (pixel < count - width) visit(pixel + width);
  }

  for (let pixel = 0; pixel < count; pixel++) {
    if (!isPaper(pixel)) continue;
    const i = pixel * 4;
    if (outside[pixel]) {
      data[i + 3] = 0;
    } else {
      data[i] = data[i + 1] = data[i + 2] = data[i + 3] = 255;
    }
  }
  return image;
}

export function upgradePetImage(src: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error("Could not open pet drawing"));
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) throw new Error("Could not read pet drawing");
        ctx.drawImage(image, 0, 0);
        ctx.putImageData(removeOutsidePaper(ctx.getImageData(0, 0, canvas.width, canvas.height)), 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch (error) {
        reject(error);
      }
    };
    image.src = src;
  });
}
