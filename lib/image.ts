const MAX_DIMENSION = 1600;
const TARGET_QUALITY = 0.82;
const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Image could not be decoded"));
    };
    image.src = objectUrl;
  });
}

function renderToBlob(
  image: HTMLImageElement,
  scale: number,
  quality: number,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available");
  }

  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Image could not be encoded"));
        }
      },
      "image/jpeg",
      quality,
    );
  });
}

export async function compressImage(file: Blob): Promise<Blob> {
  const image = await loadImage(file);
  const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
  let scale = Math.min(1, MAX_DIMENSION / longestSide);
  let quality = TARGET_QUALITY;
  let blob = await renderToBlob(image, scale, quality);

  let attempts = 0;
  while (blob.size > MAX_UPLOAD_BYTES * 0.9 && attempts < 4) {
    scale *= 0.85;
    quality = Math.max(0.55, quality - 0.08);
    blob = await renderToBlob(image, scale, quality);
    attempts += 1;
  }

  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image is still too large");
  }

  return blob;
}
