import { useState } from 'react';
import { ArrowRightIcon } from '../components/Icons';
import { ResilientImage } from '../components/ResilientImage';
import { Link, usePageMeta } from '../components/RouterContext';
import { siteContent } from '../data/siteContent';
import { filterFilmsByGenre } from '../utils/contentHelpers';

export function HomePage() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  usePageMeta({
    title: 'Aevyra Films — Every Frame Has a Feeling',
    description:
      'Aevyra Films is an independent film production and storytelling studio crafting original stories across romance, drama, mystery, thriller, and horror.',
    image: siteContent.brand.heroImage.src,
  });

  const featuredFilm =
    siteContent.films.find((film) => film.featured) ?? siteContent.films[0];
  const latestStories = siteContent.stories.slice(0, 3);
  const leadStory = latestStories[0];
  const secondaryStories = latestStories.slice(1);

  return (
    <div className="cinema-fade-in">
      {/* 1. Cinematic Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#0B0B0D]">
        <div className="absolute inset-0">
          {!heroImgFailed ? (
            <img
              src={siteContent.brand.heroImage.src}
              alt={siteContent.brand.heroImage.alt}
              width={1376}
              height={768}
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover object-center opacity-85"
            />
          ) : (
            <div
              aria-hidden="true"
              className="h-full w-full bg-[radial-gradient(ellipse_at_75%_45%,rgba(185,154,98,0.14),rgba(21,21,25,0.85)_50%,#0B0B0D_100%)]"
            />
          )}
          {/* Measured contrast scrim for 4.5:1+ legibility across all screen sizes */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B0B0D] via-[#0B0B0D]/78 to-[#0B0B0D]/20"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-[#0B0B0D]/55"
          />
        </div>

        <div className="relative mx-auto flex min-h-[76vh] max-w-6xl flex-col justify-center px-5 py-24 sm:px-8 lg:min-h-[82vh] lg:py-32">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.28em] text-[#B99A62]">
              {siteContent.brand.wordmark}
            </p>
            <h1 className="mt-5 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#F2EEE6] sm:text-6xl lg:text-[4.25rem]">
              {siteContent.brand.tagline}
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F2EEE6]/80 sm:text-lg">
              {siteContent.brand.heroLead}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-6">
              <Link
                to="/films"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-3 text-sm font-medium text-[#0B0B0D] transition-colors duration-200 hover:bg-[#CEB37D]"
              >
                <span>Explore Films</span>
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>

              {featuredFilm && (
                <Link
                  to={`/films/${featuredFilm.slug}`}
                  className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap text-sm font-medium text-[#F2EEE6] underline-offset-8 transition-colors duration-200 hover:text-[#B99A62] hover:underline"
                >
                  <span>Discover {featuredFilm.title}</span>
                  <ArrowRightIcon className="h-4 w-4 text-[#B99A62]" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Film: The Unsent Letters */}
      {featuredFilm && (
        <section
          aria-labelledby="featured-film-heading"
          className="border-b border-white/[0.08] bg-[#0B0B0D] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
                  Featured Film
                </p>
                <h2
                  id="featured-film-heading"
                  className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6] sm:text-4xl"
                >
                  {featuredFilm.title}
                </h2>
              </div>
              <Link
                to="/films"
                className="inline-flex items-center gap-1.5 text-sm text-[#A7A19A] transition-colors hover:text-[#B99A62]"
              >
                <span>All Films</span>
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <Link
                  to={`/films/${featuredFilm.slug}`}
                  aria-label={`View film details for ${featuredFilm.title}`}
                  className="group block overflow-hidden rounded-sm border border-white/[0.08] bg-[#151519]"
                >
                  <ResilientImage
                    src={featuredFilm.poster.src}
                    alt={featuredFilm.poster.alt}
                    fallbackTitle={featuredFilm.title}
                    fallbackSubtitle={featuredFilm.poster.caption}
                    aspectClassName="aspect-[3/4]"
                    width={896}
                    height={1200}
                  />
                </Link>
                {featuredFilm.poster.isPlaceholder && (
                  <p className="mt-3 text-xs italic text-[#A7A19A]">
                    {featuredFilm.poster.caption}
                  </p>
                )}
              </div>

              <div className="flex flex-col justify-center lg:col-span-7">
                {/* Unboxed metadata with typographic separators */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#B99A62]">
                  <span>{featuredFilm.genre}</span>
                  <span aria-hidden="true" className="text-[#A7A19A]/50">
                    ·
                  </span>
                  <span className="text-[#A7A19A]">{featuredFilm.status}</span>
                </div>

                <p className="mt-6 font-serif text-2xl leading-snug text-[#F2EEE6] sm:text-[1.75rem]">
                  “I never told you I loved you enough.”
                </p>

                <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A7A19A]">
                  {featuredFilm.synopsis}
                </p>

                <dl className="mt-8 grid gap-6 border-t border-white/[0.08] pt-6 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs tracking-[0.14em] text-[#A7A19A]">Mood</dt>
                    <dd className="mt-1.5 text-sm text-[#F2EEE6]">{featuredFilm.mood}</dd>
                  </div>
                  <div>
                    <dt className="text-xs tracking-[0.14em] text-[#A7A19A]">Release Status</dt>
                    <dd className="mt-1.5 text-sm text-[#F2EEE6]">{featuredFilm.status}</dd>
                  </div>
                </dl>

                <div className="mt-9 flex flex-wrap items-center gap-5">
                  <Link
                    to={`/films/${featuredFilm.slug}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-[#B99A62]/70 bg-[#1D1D22] px-6 py-2.5 text-sm font-medium text-[#F2EEE6] transition-colors duration-200 hover:border-[#B99A62] hover:bg-[#B99A62] hover:text-[#0B0B0D]"
                  >
                    <span>View Film Details</span>
                    <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/watch"
                    className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap text-sm text-[#A7A19A] transition-colors hover:text-[#F2EEE6]"
                  >
                    <span>Visit Screening Room</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Film Discovery by Genre */}
      <section
        aria-labelledby="genre-discovery-heading"
        className="border-b border-white/[0.08] bg-[#151519] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              Explore by Genre
            </p>
            <h2
              id="genre-discovery-heading"
              className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6] sm:text-4xl"
            >
              Stories Across Five Emotional Worlds
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A7A19A] sm:text-base">
              Browse the genres that define Aevyra Films—from tender romantic drama to slow-burn
              mystery, thriller, and atmospheric horror.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {siteContent.genres.map((genre) => {
              const count = filterFilmsByGenre(siteContent.films, genre.slug).length;
              return (
                <Link
                  key={genre.slug}
                  to={`/films?genre=${genre.slug}`}
                  className="group flex flex-col justify-between rounded-sm border border-white/[0.08] bg-[#0B0B0D] p-5 transition-colors duration-200 hover:border-[#B99A62]/55"
                >
                  <div>
                    <h3 className="font-serif text-2xl font-normal text-[#F2EEE6] transition-colors group-hover:text-[#B99A62]">
                      {genre.name}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-[#A7A19A]">
                      {genre.description}
                    </p>
                  </div>
                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-3.5 text-xs">
                    <span className={count > 0 ? 'text-[#B99A62]' : 'text-[#A7A19A]'}>
                      {count > 0
                        ? `${count} ${count === 1 ? 'film' : 'films'} announced`
                        : 'Coming soon'}
                    </span>
                    <ArrowRightIcon
                      className="h-3.5 w-3.5 text-[#A7A19A] transition-transform duration-200 group-hover:translate-x-1 group-hover:text-[#B99A62]"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Latest Stories Area */}
      <section
        aria-labelledby="latest-stories-heading"
        className="border-b border-white/[0.08] bg-[#0B0B0D] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
                Behind the Stories
              </p>
              <h2
                id="latest-stories-heading"
                className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6] sm:text-4xl"
              >
                Notes, Inspiration &amp; Announcements
              </h2>
            </div>
            <Link
              to="/stories"
              className="inline-flex items-center gap-1.5 text-sm text-[#A7A19A] transition-colors hover:text-[#B99A62]"
            >
              <span>Read all stories</span>
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {leadStory && (
              <article className="group flex flex-col overflow-hidden rounded-sm border border-white/[0.08] bg-[#151519] lg:col-span-7">
                {leadStory.image && (
                  <ResilientImage
                    src={leadStory.image.src}
                    alt={leadStory.image.alt}
                    fallbackTitle={leadStory.title}
                    aspectClassName="aspect-[16/9]"
                    width={1376}
                    height={768}
                  />
                )}
                <div className="flex flex-1 flex-col p-6 sm:p-8">
                  <p className="text-xs text-[#B99A62]">{leadStory.category}</p>
                  <h3 className="mt-2 font-serif text-2xl font-normal text-[#F2EEE6] sm:text-3xl">
                    {leadStory.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#A7A19A] sm:text-base">
                    {leadStory.excerpt}
                  </p>
                  <div className="mt-6">
                    <Link
                      to={`/stories?entry=${leadStory.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#F2EEE6] transition-colors hover:text-[#B99A62]"
                    >
                      <span>Read story note</span>
                      <ArrowRightIcon className="h-4 w-4 text-[#B99A62]" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            )}

            <div className="flex flex-col gap-6 lg:col-span-5">
              {secondaryStories.map((story) => (
                <article
                  key={story.slug}
                  className="flex flex-1 flex-col justify-between rounded-sm border border-white/[0.08] bg-[#151519] p-6 sm:p-7"
                >
                  <div>
                    <p className="text-xs text-[#B99A62]">{story.category}</p>
                    <h3 className="mt-2 font-serif text-2xl font-normal text-[#F2EEE6]">
                      {story.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                      {story.excerpt}
                    </p>
                  </div>
                  <div className="mt-6 pt-2">
                    <Link
                      to={`/stories?entry=${story.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#F2EEE6] transition-colors hover:text-[#B99A62]"
                    >
                      <span>Continue reading</span>
                      <ArrowRightIcon className="h-4 w-4 text-[#B99A62]" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Short Studio Introduction */}
      <section
        aria-labelledby="studio-intro-heading"
        className="border-b border-white/[0.08] bg-[#151519] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="text-xs font-medium tracking-[0.22em] text-[#B99A62]">
            The Studio
          </p>
          <h2
            id="studio-intro-heading"
            className="mt-4 font-serif text-3xl font-normal leading-snug text-[#F2EEE6] sm:text-4xl"
          >
            Independent Cinema Built on Emotion and Restraint
          </h2>
          <p className="mx-auto mt-6 max-w-3xl text-base leading-relaxed text-[#A7A19A] sm:text-lg">
            {siteContent.about.statement}
          </p>
          <div className="mt-8">
            <Link
              to="/about"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#B99A62] underline-offset-8 transition-colors hover:text-[#CEB37D] hover:underline"
            >
              <span>About Aevyra Films</span>
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Contact / Collaboration Call to Action */}
      <section
        aria-labelledby="home-cta-heading"
        className="bg-[#0B0B0D] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-sm border border-[#B99A62]/25 bg-[#151519] p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
                Collaborate
              </p>
              <h2
                id="home-cta-heading"
                className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6] sm:text-4xl"
              >
                Conversations Around Original Storytelling
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A7A19A] sm:text-base">
                {siteContent.contact.intro}
              </p>
            </div>

            <Link
              to="/contact"
              className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-3 text-sm font-medium text-[#0B0B0D] transition-colors duration-200 hover:bg-[#CEB37D]"
            >
              <span>Contact Studio</span>
              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
