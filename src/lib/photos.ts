import { useEffect, useState } from 'react';
import { newId } from './id';
import type { StoredPhoto } from '../storage/db';
import { getPhoto } from '../storage/repo';

export const MAX_PHOTO_EDGE = 1600;

async function decode(file: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      // apply the EXIF orientation so portrait phone photos stay upright
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
    } catch {
      /* fall back to an <img>, which also honours EXIF orientation in current browsers */
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    await img.decode();
    return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

/** Resizes and re-encodes a photo on the device (WebP when the browser can encode it, else JPEG). */
export async function compressPhoto(file: Blob): Promise<StoredPhoto> {
  const img = await decode(file);
  try {
    const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(img.width, img.height));
    const w = Math.max(1, Math.round(img.width * scale));
    const h = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('canvas');
    ctx.drawImage(img.source, 0, 0, w, h);
    let blob = await toBlob(canvas, 'image/webp', 0.82);
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', 0.85);
    if (!blob) throw new Error('encode');
    const mime = blob.type === 'image/webp' ? 'image/webp' : 'image/jpeg';
    return { id: newId(), mime, width: w, height: h, createdAt: Date.now(), bytes: await blob.arrayBuffer() };
  } finally {
    img.close();
  }
}

/** Object URL for a stored photo (or an in-memory one that is not saved yet). */
export function usePhotoUrl(id: string, pending?: StoredPhoto): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let revoked = false;
    let u: string | null = null;
    const make = (p: StoredPhoto) => {
      u = URL.createObjectURL(new Blob([p.bytes], { type: p.mime }));
      if (!revoked) setUrl(u);
    };
    if (pending) make(pending);
    else
      void getPhoto(id).then((p) => {
        if (p && !revoked) make(p);
      });
    return () => {
      revoked = true;
      if (u) URL.revokeObjectURL(u);
    };
  }, [id, pending]);
  return url;
}
