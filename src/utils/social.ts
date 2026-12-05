// Social card (og:image / twitter:image) helpers. Absolute URLs, based on `site` in astro.config.mjs.

/** Site-wide default social image: the home hero. */
export const DEFAULT_SOCIAL_IMAGE = '/images/laptop-buddha.png';

/** Absolute social image URL. SVG covers are not supported by social cards: fall back to the default. */
export function socialImageUrl(site: URL | string | undefined, image?: string): string {
  const path = image && !/\.svg$/i.test(image) ? image : DEFAULT_SOCIAL_IMAGE;
  return new URL(path, site ?? 'https://www.zenwave360.io').href;
}
