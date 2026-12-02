import { ArrowRightIcon } from '../components/Icons';
import { Reveal } from '../components/MotionPrimitives';
import { Link, usePageMeta } from '../components/RouterContext';
import { VideoScreeningArea } from '../components/VideoScreeningArea';
import { siteContent } from '../data/siteContent';
import { getWatchableFilms } from '../utils/contentHelpers';

export function WatchPage() {
  usePageMeta({
    title: 'Watch — Aevyra Films',
    description:
      'Watch official films from Aevyra Films as they are released. New independent short films and stories coming soon.',
  });

  const watchableFilms = getWatchableFilms(siteContent.films);
  const featuredUpcoming = siteContent.films[0];

  return (
    <div>
      <section className="border-b border-white/[0.08] bg-[#0B0B0D] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              Screening Room
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#F2EEE6] sm:text-5xl">
              Watch
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A7A19A]">
              Official Aevyra Films releases will stream here directly once published.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          {watchableFilms.length > 0 ? (
            <div className="space-y-14">
              {watchableFilms.map(({ film }) => (
                <Reveal key={film.slug}>
                  <article className="space-y-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#B99A62]">
                          {film.genre} · {film.status}
                        </p>
                        <h2 className="mt-1.5 font-serif text-3xl font-normal text-[#F2EEE6]">
                          {film.title}
                        </h2>
                      </div>
                      <Link
                        to={`/films/${film.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm text-[#A7A19A] transition-colors hover:text-[#B99A62]"
                      >
                        <span>Film details</span>
                        <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>

                    <VideoScreeningArea film={film} />
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            /* Polished Films Coming Soon empty state — explicitly no fake video player */
            <Reveal>
              <div className="rounded-sm border border-white/[0.08] bg-[#151519] px-6 py-16 text-center sm:px-14 sm:py-24">
                <div
                  aria-hidden="true"
                  className="mx-auto mb-6 h-px w-16 bg-[#B99A62]/70"
                />
                <p className="text-xs font-medium tracking-[0.22em] text-[#B99A62]">
                  Now Preparing
                </p>
                <h2 className="mt-3 font-serif text-3xl font-normal text-[#F2EEE6] sm:text-4xl">
                  Films coming soon
                </h2>
                <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#A7A19A] sm:text-base">
                  No public screenings are live yet. As soon as our first release is ready, official
                  streams will be embedded right here—without clutter or distractions.
                </p>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-5">
                  {featuredUpcoming && (
                    <Link
                      to={`/films/${featuredUpcoming.slug}`}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-2.5 text-sm font-medium text-[#0B0B0D] transition-all duration-200 hover:bg-[#CEB37D] active:scale-[0.98]"
                    >
                      <span>Explore {featuredUpcoming.title}</span>
                      <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  )}
                  <Link
                    to="/films"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-white/15 px-6 py-2.5 text-sm font-medium text-[#F2EEE6] transition-all duration-200 hover:border-[#B99A62]/60 hover:text-[#B99A62] active:scale-[0.98]"
                  >
                    Browse All Films
                  </Link>
                </div>
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
