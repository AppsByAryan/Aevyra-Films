import { ArrowLeftIcon, ArrowRightIcon } from '../components/Icons';
import { Reveal } from '../components/MotionPrimitives';
import { ResilientImage } from '../components/ResilientImage';
import { Link, usePageMeta } from '../components/RouterContext';
import { VideoScreeningArea } from '../components/VideoScreeningArea';
import { siteContent } from '../data/siteContent';
import { getFilmBySlug } from '../utils/contentHelpers';
import { NotFoundPage } from './NotFoundPage';

interface FilmDetailPageProps {
  slug: string;
}

export function FilmDetailPage({ slug }: FilmDetailPageProps) {
  const film = getFilmBySlug(siteContent.films, slug);

  usePageMeta({
    title: film ? `${film.title} — Aevyra Films` : 'Film Not Found — Aevyra Films',
    description: film
      ? `${film.title} (${film.genre}). ${film.shortSynopsis}`
      : 'The requested film could not be found on Aevyra Films.',
    image: film?.poster.src,
  });

  if (!film) {
    return <NotFoundPage />;
  }

  const relatedStories = siteContent.stories.filter(
    (story) => story.relatedFilmSlug === film.slug
  );

  return (
    <div>
      {/* Top Breadcrumb Bar */}
      <div className="border-b border-white/[0.08] bg-[#0B0B0D]">
        <div className="mx-auto max-w-6xl px-5 py-5 sm:px-8">
          <Link
            to="/films"
            className="inline-flex items-center gap-2 text-sm text-[#A7A19A] transition-colors hover:text-[#B99A62]"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
            <span>Back to Films</span>
          </Link>
        </div>
      </div>

      {/* Main Film Overview */}
      <section className="border-b border-white/[0.08] bg-[#0B0B0D] py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Replaceable Poster Column */}
            <Reveal className="lg:col-span-5">
              <div className="group overflow-hidden rounded-sm border border-white/[0.08] bg-[#151519]">
                <ResilientImage
                  src={film.poster.src}
                  alt={film.poster.alt}
                  fallbackTitle={film.title}
                  fallbackSubtitle={film.poster.caption}
                  aspectClassName="aspect-[3/4]"
                  priority
                  width={896}
                  height={1200}
                />
              </div>
              <p className="mt-3 text-xs italic text-[#A7A19A]">
                {film.poster.caption}
              </p>
            </Reveal>

            {/* Film Information Column */}
            <Reveal delay={0.08} className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#B99A62]">
                <span>{film.genre}</span>
                <span aria-hidden="true" className="text-[#A7A19A]/50">
                  ·
                </span>
                <span className="text-[#A7A19A]">{film.status}</span>
              </div>

              <h1 className="mt-3 font-serif text-4xl font-normal text-[#F2EEE6] sm:text-5xl lg:text-6xl">
                {film.title}
              </h1>

              <div className="mt-8 border-t border-white/[0.08] pt-8">
                <h2 className="font-sans text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                  Story Summary
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#F2EEE6]/90 sm:text-lg sm:leading-relaxed">
                  {film.synopsis}
                </p>
              </div>

              {/* Strictly factual metadata only — zero invented runtime, cast, release date, or credits */}
              <dl className="mt-10 grid gap-6 border-t border-white/[0.08] pt-8 sm:grid-cols-3">
                <div>
                  <dt className="text-xs tracking-[0.14em] text-[#A7A19A]">Genre</dt>
                  <dd className="mt-1.5 text-sm text-[#F2EEE6]">{film.genre}</dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.14em] text-[#A7A19A]">Mood</dt>
                  <dd className="mt-1.5 text-sm text-[#F2EEE6]">{film.mood}</dd>
                </div>
                <div>
                  <dt className="text-xs tracking-[0.14em] text-[#A7A19A]">Status</dt>
                  <dd className="mt-1.5 text-sm text-[#F2EEE6]">{film.status}</dd>
                </div>
              </dl>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Screening / Video Area */}
      <section
        aria-labelledby="film-screening-heading"
        className="border-b border-white/[0.08] bg-[#0B0B0D] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <Reveal>
            <div className="mb-8">
              <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
                Screening
              </p>
              <h2
                id="film-screening-heading"
                className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6]"
              >
                Watch {film.title}
              </h2>
            </div>

            <VideoScreeningArea film={film} />
          </Reveal>
        </div>
      </section>

      {/* Related Editorial Notes */}
      {relatedStories.length > 0 && (
        <section className="bg-[#151519] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Reveal>
              <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
                Behind the Stories
              </p>
              <h2 className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6]">
                Related Notes
              </h2>
            </Reveal>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {relatedStories.map((story) => (
                <Reveal key={story.slug}>
                  <article className="flex h-full flex-col justify-between rounded-sm border border-white/[0.08] bg-[#0B0B0D] p-6 transition-colors duration-200 hover:border-[#B99A62]/45 sm:p-7">
                    <div>
                      <p className="text-xs text-[#B99A62]">{story.category}</p>
                      <h3 className="mt-2 font-serif text-2xl font-normal text-[#F2EEE6]">
                        {story.title}
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                        {story.excerpt}
                      </p>
                    </div>
                    <div className="mt-6">
                      <Link
                        to={`/stories?entry=${story.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-medium text-[#F2EEE6] transition-colors hover:text-[#B99A62]"
                      >
                        <span>Read in Stories</span>
                        <ArrowRightIcon className="h-4 w-4 text-[#B99A62]" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
