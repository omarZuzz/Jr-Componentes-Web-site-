// Redimensiona en el navegador (max 1920 px, WebP, calidad 0.82) y valida
// tipo y tamano. En modo mock devuelve un data URL que se guarda directo en
// product_photos.path. En supabase, mas adelante, se subira al bucket y se
// devolvera la ruta "products/<product_id>/<uuid>.webp".

const MAX_SIDE = 1920;
const QUALITY = 0.82;
const MAX_INPUT_BYTES = 5 * 1024 * 1024; // 5 MB

export type ProcessedImage = {
  dataUrl: string;
  width: number;
  height: number;
  approxBytes: number;
};

export async function processImageFile(file: File): Promise<ProcessedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('El archivo debe ser una imagen (JPG, PNG o WebP).');
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new Error('La imagen supera los 5 MB.');
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No se pudo preparar el canvas.');
    ctx.drawImage(img, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/webp', QUALITY),
    );
    if (!blob) throw new Error('No se pudo convertir la imagen.');

    const dataUrl = await blobToDataUrl(blob);
    return { dataUrl, width: w, height: h, approxBytes: blob.size };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Imagen invalida.'));
    img.src = url;
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error('No se pudo leer el archivo.'));
    r.readAsDataURL(blob);
  });
}
