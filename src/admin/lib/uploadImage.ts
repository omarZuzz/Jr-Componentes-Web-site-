// Redimensiona la imagen en el navegador (max 1920 px, WebP, calidad 0.82)
// y la entrega lista para persistir:
//   - mock: guarda el data URL embebido en product_photos.path
//   - rest: la sube al endpoint /api/uploads/{bucket} y devuelve el path
//           relativo del storage ("products/<uuid>.webp")
//
// Ambos caminos devuelven la misma shape `ProcessedImage.path`: la UI que
// la consume no necesita saber en que modo esta.

import { DATA_SOURCE } from '../../lib/dataSource';
import { http } from '../../lib/http';

const MAX_SIDE = 1920;
const QUALITY = 0.82;
const MAX_INPUT_BYTES = 5 * 1024 * 1024; // 5 MB

export type Bucket = 'products' | 'brands' | 'allies' | 'videos' | 'site';

export type ProcessedImage = {
  path: string;      // ruta persistida: data URL (mock) o "bucket/uuid.webp" (rest)
  width: number;
  height: number;
  approxBytes: number;
};

type UploadResponse = {
  path: string;
  url: string;
  width: number;
  height: number;
  bytes: number;
};

export async function processImageFile(file: File, bucket: Bucket = 'products'): Promise<ProcessedImage> {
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

    if (DATA_SOURCE === 'rest') {
      // El backend re-codifica a WebP con GD; igual le mandamos el webp
      // ya redimensionado para no recocinarlo demasiado.
      const form = new FormData();
      form.append('file', blob, (file.name.replace(/\.[^/.]+$/, '') || 'imagen') + '.webp');
      const res = await http<UploadResponse>(`/api/uploads/${bucket}`, {
        method: 'POST',
        formData: form,
      });
      return { path: res.path, width: res.width, height: res.height, approxBytes: res.bytes };
    }

    // mock / supabase: devolvemos data URL para persistir embebido.
    const dataUrl = await blobToDataUrl(blob);
    return { path: dataUrl, width: w, height: h, approxBytes: blob.size };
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
