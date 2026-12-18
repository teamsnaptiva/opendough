import type { CatalogRecipe } from '../domain/types';
import { useLang } from '../app/AppContext';

export function illustrationUrl(code: string): string {
  return `${import.meta.env.BASE_URL}illustrations/${code}.webp`;
}

export function Illustration({ recipe, className, decorative }: { recipe: CatalogRecipe; className?: string; decorative?: boolean }) {
  const lang = useLang();
  return (
    <img
      className={className}
      src={illustrationUrl(recipe.code)}
      alt={decorative ? '' : recipe.name[lang]}
      width={800}
      height={600}
      loading="lazy"
      decoding="async"
    />
  );
}
