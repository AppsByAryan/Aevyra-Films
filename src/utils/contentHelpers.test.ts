import test from 'node:test';
import assert from 'node:assert/strict';
import { siteContent } from '../data/siteContent';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  estimateReadingMinutes,
  filterFilmsByGenre,
  filterStoriesByCategory,
  getConfiguredSocialLinks,
  getFilmBySlug,
  getWatchableFilms,
  isValidContactEmail,
  matchRoute,
  normalizePathname,
  parseVideoEmbedUrl,
} from './contentHelpers';

test('normalizePathname cleans trailing slashes and query fragments', () => {
  assert.equal(normalizePathname('/'), '/');
  assert.equal(normalizePathname('/films/'), '/films');
  assert.equal(normalizePathname('/films/the-unsent-letters/'), '/films/the-unsent-letters');
  assert.equal(normalizePathname('/films?genre=romance'), '/films');
});

test('matchRoute resolves all required routes and custom 404', () => {
  assert.deepEqual(matchRoute('/'), { name: 'home' });
  assert.deepEqual(matchRoute('/films'), { name: 'films', genre: 'all' });
  assert.deepEqual(matchRoute('/films', '?genre=romance'), { name: 'films', genre: 'romance' });
  assert.deepEqual(matchRoute('/films', '?genre=invalid'), { name: 'films', genre: 'all' });
  assert.deepEqual(matchRoute('/films/the-unsent-letters'), {
    name: 'film-detail',
    slug: 'the-unsent-letters',
  });
  assert.deepEqual(matchRoute('/watch'), { name: 'watch' });
  assert.deepEqual(matchRoute('/stories'), { name: 'stories', entrySlug: null });
  assert.deepEqual(matchRoute('/stories', '?entry=every-frame-has-a-feeling'), {
    name: 'stories',
    entrySlug: 'every-frame-has-a-feeling',
  });
  assert.deepEqual(matchRoute('/about'), { name: 'about' });
  assert.deepEqual(matchRoute('/contact'), { name: 'contact' });
  assert.deepEqual(matchRoute('/ai'), { name: 'ai' });
  assert.deepEqual(matchRoute('/does-not-exist'), {
    name: 'not-found',
    path: '/does-not-exist',
  });
  assert.deepEqual(matchRoute('/films/a/b'), {
    name: 'not-found',
    path: '/films/a/b',
  });
});

test('siteContent contains only The Unsent Letters with approved initial state', () => {
  assert.equal(siteContent.films.length, 1);
  const film = getFilmBySlug(siteContent.films, 'the-unsent-letters');
  assert.ok(film);
  assert.equal(film.title, 'The Unsent Letters');
  assert.equal(film.genre, 'Romantic Short Drama');
  assert.equal(film.status, 'Coming Soon');
  assert.equal(film.videoUrl, '');
  assert.equal(film.poster.isPlaceholder, true);
});

test('filterFilmsByGenre filters accurately across all studio genres', () => {
  assert.equal(filterFilmsByGenre(siteContent.films, 'all').length, 1);
  assert.equal(filterFilmsByGenre(siteContent.films, 'romance').length, 1);
  assert.equal(filterFilmsByGenre(siteContent.films, 'emotional-drama').length, 1);
  assert.equal(filterFilmsByGenre(siteContent.films, 'horror').length, 0);
  assert.equal(filterFilmsByGenre(siteContent.films, 'thriller').length, 0);
  assert.equal(filterFilmsByGenre(siteContent.films, 'mystery').length, 0);
});

test('parseVideoEmbedUrl accepts valid YouTube and Facebook URLs and rejects empty or unsafe values', () => {
  assert.equal(parseVideoEmbedUrl(''), null);
  assert.equal(parseVideoEmbedUrl('javascript:alert(1)'), null);
  assert.equal(parseVideoEmbedUrl('https://example.com/video'), null);

  const ytWatch = parseVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.equal(ytWatch?.provider, 'youtube');
  assert.equal(
    ytWatch?.embedUrl,
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'
  );

  const ytShort = parseVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ');
  assert.equal(ytShort?.provider, 'youtube');
  assert.equal(
    ytShort?.embedUrl,
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'
  );

  const ytLive = parseVideoEmbedUrl('https://www.youtube.com/live/dQw4w9WgXcQ?si=abc');
  assert.equal(ytLive?.provider, 'youtube');
  assert.equal(
    ytLive?.embedUrl,
    'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0'
  );

  const fb = parseVideoEmbedUrl('https://www.facebook.com/aevyrafilms/videos/1234567890');
  assert.equal(fb?.provider, 'facebook');
  assert.ok(fb?.embedUrl.startsWith('https://www.facebook.com/plugins/video.php?href='));

  const fbWatch = parseVideoEmbedUrl('https://www.facebook.com/watch/?v=987654321');
  assert.equal(fbWatch?.provider, 'facebook');

  const fbReel = parseVideoEmbedUrl('https://www.facebook.com/reel/555444333');
  assert.equal(fbReel?.provider, 'facebook');

  const fbShort = parseVideoEmbedUrl('https://fb.watch/abc123XYZ/');
  assert.equal(fbShort?.provider, 'facebook');

  // Non-video Facebook profile URLs must be rejected so broken embeds are never rendered
  assert.equal(parseVideoEmbedUrl('https://www.facebook.com/aevyrafilms'), null);
  assert.equal(parseVideoEmbedUrl('https://www.facebook.com/'), null);
});

test('getWatchableFilms returns empty initially and includes configured films once a real URL is supplied', () => {
  assert.equal(getWatchableFilms(siteContent.films).length, 0);

  const withVideo = [
    {
      ...siteContent.films[0],
      status: 'Now Streaming' as const,
      videoUrl: 'https://youtu.be/abc123XYZ09',
    },
  ];
  const watchable = getWatchableFilms(withVideo);
  assert.equal(watchable.length, 1);
  assert.equal(watchable[0].embed.provider, 'youtube');
});

test('social links stay hidden until configured while official contact email and WhatsApp are active', () => {
  assert.equal(getConfiguredSocialLinks(siteContent.socialLinks).length, 0);
  assert.equal(siteContent.contact.email, 'getveltrixai@gmail.com');
  assert.equal(isValidContactEmail(siteContent.contact.email), true);

  assert.equal('whatsappDisplay' in siteContent.contact, false);
  const waUrl = buildWhatsAppUrl(
    siteContent.contact.whatsappDigits,
    siteContent.contact.whatsappMessage
  );
  assert.ok(waUrl?.startsWith('https://wa.me/919817112409?text='));

  const mailUrl = buildMailtoUrl(
    siteContent.contact.email,
    siteContent.contact.emailSubject,
    siteContent.contact.emailBody
  );
  assert.ok(
    mailUrl?.startsWith(
      'mailto:getveltrixai@gmail.com?subject=Enquiry%20for%20Aevyra%20Films&body='
    )
  );

  const configured = getConfiguredSocialLinks([
    { platform: 'youtube', label: 'YouTube', url: 'https://youtube.com/@aevyrafilms' },
    { platform: 'bad', label: 'Bad', url: 'javascript:void(0)' },
    { platform: 'empty', label: 'Empty', url: '' },
  ]);
  assert.equal(configured.length, 1);
  assert.equal(configured[0].platform, 'youtube');
  assert.equal(isValidContactEmail(''), false);
});

test('filterStoriesByCategory filters editorial entries properly', () => {
  assert.equal(filterStoriesByCategory(siteContent.stories, 'All').length, siteContent.stories.length);
  assert.equal(filterStoriesByCategory(siteContent.stories, 'Story Notes').length, 1);
  assert.equal(filterStoriesByCategory(siteContent.stories, 'Announcements').length, 1);
});

test('estimateReadingMinutes calculates accurate minimum 1-minute reading times', () => {
  assert.equal(estimateReadingMinutes(['Short note.']), 1);
  assert.equal(estimateReadingMinutes([Array(420).fill('word').join(' ')]), 2);
});
