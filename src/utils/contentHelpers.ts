import type { FilmRecord, GenreSlug, SocialLink, StoryCategory, StoryEntry } from '../data/siteContent';

export type AppRoute =
  | { name: 'home' }
  | { name: 'films'; genre: GenreSlug | 'all' }
  | { name: 'film-detail'; slug: string }
  | { name: 'watch' }
  | { name: 'stories'; entrySlug: string | null }
  | { name: 'about' }
  | { name: 'contact' }
  | { name: 'ai' }
  | { name: 'not-found'; path: string };

export interface ParsedVideoEmbed {
  provider: 'youtube' | 'facebook';
  embedUrl: string;
  originalUrl: string;
}

const VALID_GENRE_SLUGS: ReadonlySet<GenreSlug> = new Set([
  'romance',
  'emotional-drama',
  'mystery',
  'thriller',
  'horror',
]);

/**
 * Normalizes a pathname by trimming trailing slashes (except root "/").
 */
export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const cleaned = pathname.split('?')[0].split('#')[0];
  if (cleaned === '/') return '/';
  return cleaned.replace(/\/+$/, '') || '/';
}

/**
 * Matches a pathname + optional search string to an application route.
 */
export function matchRoute(pathname: string, search = ''): AppRoute {
  const path = normalizePathname(pathname);

  if (path === '/') {
    return { name: 'home' };
  }

  if (path === '/films') {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    const rawGenre = (params.get('genre') ?? '').trim().toLowerCase() as GenreSlug;
    const genre = VALID_GENRE_SLUGS.has(rawGenre) ? rawGenre : 'all';
    return { name: 'films', genre };
  }

  if (path.startsWith('/films/')) {
    const remainder = path.slice('/films/'.length);
    if (remainder && !remainder.includes('/')) {
      return { name: 'film-detail', slug: decodeURIComponent(remainder) };
    }
    return { name: 'not-found', path };
  }

  if (path === '/watch') return { name: 'watch' };
  if (path === '/stories') {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    const entrySlug = (params.get('entry') ?? '').trim() || null;
    return { name: 'stories', entrySlug };
  }
  if (path === '/about') return { name: 'about' };
  if (path === '/contact') return { name: 'contact' };
  if (path === '/ai') return { name: 'ai' };

  return { name: 'not-found', path };
}

/**
 * Filters films by a selected genre slug ("all" returns all films).
 */
export function filterFilmsByGenre(
  films: readonly FilmRecord[],
  genre: GenreSlug | 'all'
): FilmRecord[] {
  if (genre === 'all') {
    return [...films];
  }
  return films.filter((film) => film.genreSlugs.includes(genre));
}

/**
 * Finds a single film by its URL slug.
 */
export function getFilmBySlug(
  films: readonly FilmRecord[],
  slug: string
): FilmRecord | undefined {
  const normalized = slug.trim().toLowerCase();
  return films.find((film) => film.slug.toLowerCase() === normalized);
}

/**
 * Parses a YouTube or Facebook video URL into a safe iframe embed URL.
 * Returns null for empty, unsupported, or unsafe URLs so fake players are never rendered.
 */
export function parseVideoEmbedUrl(rawUrl: string): ParsedVideoEmbed | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

  // YouTube formats: youtube.com/watch?v=ID, youtu.be/ID, youtube.com/embed/ID, youtube.com/shorts/ID
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
    let videoId = '';
    if (parsed.pathname === '/watch') {
      videoId = parsed.searchParams.get('v') ?? '';
    } else if (parsed.pathname.startsWith('/embed/')) {
      videoId = parsed.pathname.slice('/embed/'.length).split('/')[0] ?? '';
    } else if (parsed.pathname.startsWith('/shorts/')) {
      videoId = parsed.pathname.slice('/shorts/'.length).split('/')[0] ?? '';
    } else if (parsed.pathname.startsWith('/live/')) {
      videoId = parsed.pathname.slice('/live/'.length).split('/')[0] ?? '';
    }

    if (/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        originalUrl: trimmed,
      };
    }
    return null;
  }

  if (host === 'youtu.be') {
    const videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
    if (/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) {
      return {
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
        originalUrl: trimmed,
      };
    }
    return null;
  }

  // Facebook video URLs: fb.watch/<id>, facebook.com/.../videos/<id>, facebook.com/watch/?v=<id>, facebook.com/reel/<id>
  if (host === 'fb.watch') {
    const slug = parsed.pathname.replace(/^\/+|\/+$/g, '');
    if (slug.length > 0) {
      return {
        provider: 'facebook',
        embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
          trimmed
        )}&show_text=false`,
        originalUrl: trimmed,
      };
    }
    return null;
  }

  if (host === 'facebook.com' || host === 'm.facebook.com') {
    const isVideoPath =
      /\/videos\/[^/]+/.test(parsed.pathname) ||
      /\/reel\/[^/]+/.test(parsed.pathname) ||
      (parsed.pathname.startsWith('/watch') && Boolean(parsed.searchParams.get('v')));

    if (isVideoPath) {
      return {
        provider: 'facebook',
        embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(
          trimmed
        )}&show_text=false`,
        originalUrl: trimmed,
      };
    }
    return null;
  }

  return null;
}

/**
 * Returns only films that have a valid, configured YouTube or Facebook video URL.
 */
export function getWatchableFilms(
  films: readonly FilmRecord[]
): Array<{ film: FilmRecord; embed: ParsedVideoEmbed }> {
  const results: Array<{ film: FilmRecord; embed: ParsedVideoEmbed }> = [];
  for (const film of films) {
    const embed = parseVideoEmbedUrl(film.videoUrl);
    if (embed) {
      results.push({ film, embed });
    }
  }
  return results;
}

/**
 * Filters social links so only configured https:// URLs are rendered.
 */
export function getConfiguredSocialLinks(links: readonly SocialLink[]): SocialLink[] {
  return links.filter((item) => {
    const trimmed = item.url.trim();
    if (!trimmed) return false;
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  });
}

/**
 * Validates whether a configured contact email is safe to render as a mailto: link.
 */
export function isValidContactEmail(email: string): boolean {
  const trimmed = email.trim();
  if (!trimmed) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

/**
 * Filters Behind the Stories entries by category.
 */
export function filterStoriesByCategory(
  stories: readonly StoryEntry[],
  category: StoryCategory | 'All'
): StoryEntry[] {
  if (category === 'All') return [...stories];
  return stories.filter((story) => story.category === category);
}

/**
 * Estimates reading time in minutes from prose paragraphs (minimum 1 min).
 */
export function estimateReadingMinutes(paragraphs: readonly string[]): number {
  const words = paragraphs
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

/**
 * Builds an official wa.me URL with a URL-encoded pre-filled message.
 * Returns null if digits are empty or invalid.
 */
export function buildWhatsAppUrl(digits: string, message?: string): string | null {
  const cleanDigits = digits.replace(/\D/g, '');
  if (cleanDigits.length < 7 || cleanDigits.length > 15) {
    return null;
  }
  const base = `https://wa.me/${cleanDigits}`;
  const trimmedMsg = (message ?? '').trim();
  if (!trimmedMsg) return base;
  return `${base}?text=${encodeURIComponent(trimmedMsg)}`;
}

/**
 * Builds a mailto: URL with encoded subject and body if the email address is valid.
 */
export function buildMailtoUrl(
  email: string,
  subject?: string,
  body?: string
): string | null {
  const trimmed = email.trim();
  if (!isValidContactEmail(trimmed)) return null;

  const params: string[] = [];
  if (subject && subject.trim()) {
    params.push(`subject=${encodeURIComponent(subject.trim())}`);
  }
  if (body && body.trim()) {
    params.push(`body=${encodeURIComponent(body.trim())}`);
  }
  return params.length > 0 ? `mailto:${trimmed}?${params.join('&')}` : `mailto:${trimmed}`;
}
