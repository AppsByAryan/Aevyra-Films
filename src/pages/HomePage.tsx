import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useAevyraAi } from '../components/AevyraAiContext';
import {
  ArrowRightIcon,
  ConciergeIcon,
  MailIcon,
  MessageCircleIcon,
} from '../components/Icons';
import {
  BrandMarquee,
  CINEMA_EASE,
  HeroParallaxBackdrop,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from '../components/MotionPrimitives';
import { ResilientImage } from '../components/ResilientImage';
import { Link, usePageMeta } from '../components/RouterContext';
import { siteContent } from '../data/siteContent';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  filterFilmsByGenre,
} from '../utils/contentHelpers';

export function HomePage() {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const prefersReduced = useReducedMotion();
  const { openWidget, sendMessage } = useAevyraAi();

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
  const heroStarters = siteContent.aiConcierge.starterQuestions.slice(0, 3);

  const whatsappUrl =
    buildWhatsAppUrl(
      siteContent.contact.whatsappDigits,
      siteContent.contact.whatsappMessage
    ) ?? undefined;
  const mailtoUrl =
    buildMailtoUrl(
      siteContent.contact.email,
      siteContent.contact.emailSubject,
      siteContent.contact.emailBody
    ) ?? undefined;

  const handleConciergePrompt = (prompt: string) => {
    openWidget();
    void sendMessage(prompt);
  };

  return (
    <div>
      {/* 1. Cinematic Hero with Subtle Desktop Parallax & Restrained Entrance */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#0B0B0D]">
        <HeroParallaxBackdrop>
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
        </HeroParallaxBackdrop>

        {/* Measured contrast scrim for 4.5:1+ legibility across all screen sizes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0B0D] via-[#0B0B0D]/78 to-[#0B0B0D]/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0D] via-transparent to-[#0B0B0D]/55"
        />

        <div className="relative mx-auto flex min-h-[76vh] max-w-6xl flex-col justify-center px-5 py-24 sm:px-8 lg:min-h-[82vh] lg:py-32">
          <div className="max-w-2xl">
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: CINEMA_EASE }}
              className="text-xs font-medium tracking-[0.28em] text-[#B99A62]"
            >
              {siteContent.brand.wordmark}
            </motion.p>
            <motion.h1
              initial={prefersReduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.08, ease: CINEMA_EASE }}
              className="mt-5 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#F2EEE6] sm:text-6xl lg:text-[4.25rem]"
            >
              {siteContent.brand.tagline}
            </motion.h1>
            <motion.p
              initial={prefersReduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16, ease: CINEMA_EASE }}
              className="mt-6 max-w-xl text-base leading-relaxed text-[#F2EEE6]/80 sm:text-lg"
            >
              {siteContent.brand.heroLead}
            </motion.p>

            <motion.div
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: CINEMA_EASE }}
              className="mt-10 flex flex-wrap items-center gap-6"
            >
              <Link
                to="/films"
                className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-3 text-sm font-medium text-[#0B0B0D] transition-all duration-200 hover:bg-[#CEB37D] active:scale-[0.98]"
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
            </motion.div>
          </div>
        </div>
      </section>

      {/* Continuous Studio Brand Marquee */}
      <BrandMarquee items={siteContent.marqueeItems} />

      {/* 2. Featured Film: The Unsent Letters */}
      {featuredFilm && (
        <section
          aria-labelledby="featured-film-heading"
          className="border-b border-white/[0.08] bg-[#0B0B0D] py-20 lg:py-28"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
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
            </Reveal>

            <div className="mt-10 grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
              <Reveal className="lg:col-span-5">
                <Link
                  to={`/films/${featuredFilm.slug}`}
                  aria-label={`View film details for ${featuredFilm.title}`}
                  className="group block overflow-hidden rounded-sm border border-white/[0.08] bg-[#151519] transition-colors duration-300 hover:border-[#B99A62]/45"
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
              </Reveal>

              <Reveal delay={0.1} className="flex flex-col justify-center lg:col-span-7">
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
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-[#B99A62]/70 bg-[#1D1D22] px-6 py-2.5 text-sm font-medium text-[#F2EEE6] transition-all duration-200 hover:border-[#B99A62] hover:bg-[#B99A62] hover:text-[#0B0B0D] active:scale-[0.98]"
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
              </Reveal>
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
          <Reveal>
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
          </Reveal>

          <StaggerGroup
            trigger="view"
            staggerDelay={0.07}
            className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
          >
            {siteContent.genres.map((genre) => {
              const count = filterFilmsByGenre(siteContent.films, genre.slug).length;
              return (
                <StaggerItem key={genre.slug} className="flex">
                  <Link
                    to={`/films?genre=${genre.slug}`}
                    className="group flex w-full flex-col justify-between rounded-sm border border-white/[0.08] bg-[#0B0B0D] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#B99A62]/55 active:scale-[0.99]"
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
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </section>

      {/* 4. Latest Stories Area */}
      <section
        aria-labelledby="latest-stories-heading"
        className="border-b border-white/[0.08] bg-[#0B0B0D] py-20 lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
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
          </Reveal>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            {leadStory && (
              <Reveal className="flex lg:col-span-7">
                <article className="group flex w-full flex-col overflow-hidden rounded-sm border border-white/[0.08] bg-[#151519] transition-colors duration-200 hover:border-[#B99A62]/40">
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
              </Reveal>
            )}

            <StaggerGroup
              trigger="view"
              className="flex flex-col gap-6 lg:col-span-5"
            >
              {secondaryStories.map((story) => (
                <StaggerItem key={story.slug} className="flex flex-1">
                  <article className="flex w-full flex-col justify-between rounded-sm border border-white/[0.08] bg-[#151519] p-6 transition-colors duration-200 hover:border-[#B99A62]/40 sm:p-7">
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
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* 5. Short Studio Introduction */}
      <section
        aria-labelledby="studio-intro-heading"
        className="border-b border-white/[0.08] bg-[#151519] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <Reveal>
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
          </Reveal>
        </div>
      </section>

      {/* 6. Aevyra AI — Studio Concierge Discovery */}
      <section
        aria-labelledby="aevyra-ai-home-heading"
        className="border-b border-white/[0.08] bg-[#0B0B0D] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="grid gap-8 rounded-sm border border-white/[0.08] bg-[#151519] p-8 sm:p-11 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.2em] text-[#B99A62]">
                  <ConciergeIcon className="h-4 w-4" aria-hidden="true" />
                  <span>Studio Concierge</span>
                </div>
                <h2
                  id="aevyra-ai-home-heading"
                  className="mt-3 font-serif text-3xl font-normal text-[#F2EEE6] sm:text-4xl"
                >
                  Meet {siteContent.aiConcierge.name}
                </h2>
                <p className="mt-2 font-serif text-lg italic text-[#B99A62]">
                  {siteContent.aiConcierge.subtitle}
                </p>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#A7A19A] sm:text-base">
                  Ask about our upcoming slate, explore genres and story notes, or get guided
                  toward the right channel for creative collaborations.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    to="/ai"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-2.5 text-sm font-medium text-[#0B0B0D] transition-all duration-200 hover:bg-[#CEB37D] active:scale-[0.98]"
                  >
                    <span>Open {siteContent.aiConcierge.name}</span>
                    <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={openWidget}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-white/15 px-5 py-2.5 text-sm font-medium text-[#F2EEE6] transition-all duration-200 hover:border-[#B99A62]/60 hover:text-[#B99A62] active:scale-[0.98]"
                  >
                    Chat in Concierge Window
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 border-t border-white/[0.08] pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <p className="text-xs font-medium tracking-[0.16em] text-[#A7A19A]">
                  Begin a Conversation
                </p>
                <div className="space-y-2.5 pt-1">
                  {heroStarters.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleConciergePrompt(prompt)}
                      className="group flex w-full items-center justify-between gap-3 rounded-sm border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 text-left text-sm text-[#F2EEE6]/90 transition-all duration-200 hover:border-[#B99A62]/55 hover:text-[#B99A62] active:scale-[0.99]"
                    >
                      <span>{prompt}</span>
                      <ArrowRightIcon
                        className="h-3.5 w-3.5 shrink-0 text-[#A7A19A] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#B99A62]"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Contact / Collaboration Call to Action */}
      <section
        aria-labelledby="home-cta-heading"
        className="bg-[#0B0B0D] py-20 lg:py-24"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col items-start justify-between gap-8 rounded-sm border border-[#B99A62]/25 bg-[#151519] p-8 sm:p-12 lg:flex-row lg:items-center">
              <div className="max-w-xl">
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

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-5 py-3 text-sm font-medium text-[#0B0B0D] transition-all duration-200 hover:bg-[#CEB37D] active:scale-[0.98]"
                >
                  <MessageCircleIcon className="h-4 w-4" aria-hidden="true" />
                  <span>Message us on WhatsApp</span>
                </a>
                <a
                  href={mailtoUrl}
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-white/15 bg-[#1D1D22] px-5 py-3 text-sm font-medium text-[#F2EEE6] transition-all duration-200 hover:border-[#B99A62]/60 hover:text-[#B99A62] active:scale-[0.98]"
                >
                  <MailIcon className="h-4 w-4" aria-hidden="true" />
                  <span>Email us</span>
                </a>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[46px] shrink-0 items-center gap-1.5 whitespace-nowrap px-2 text-sm text-[#A7A19A] transition-colors hover:text-[#F2EEE6]"
                >
                  <span>Contact Page</span>
                  <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
