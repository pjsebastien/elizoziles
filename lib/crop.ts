import type { Area } from "react-easy-crop";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Recadre l'image (zone en pixels fournie par react-easy-crop) et renvoie un JPEG. */
export async function getCroppedBlob(src: string, pixels: Area, targetWidth: number): Promise<Blob> {
  const image = await loadImage(src);
  const scale = Math.min(1, targetWidth / pixels.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(pixels.width * scale);
  canvas.height = Math.round(pixels.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas indisponible");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(
    image,
    pixels.x, pixels.y, pixels.width, pixels.height,
    0, 0, canvas.width, canvas.height
  );
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Échec du recadrage"))), "image/jpeg", 0.9)
  );
}
