import type { StoredPhoto } from '../../storage/db';
import { usePhotoUrl } from '../../lib/photos';

export function Photo({ id, pending, alt }: { id: string; pending?: StoredPhoto; alt: string }) {
  const url = usePhotoUrl(id, pending);
  return url ? <img src={url} alt={alt} loading="lazy" decoding="async" /> : <span className="sr-only">{alt}</span>;
}
