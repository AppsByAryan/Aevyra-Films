import { FilmCard } from '../components/FilmCard';
import { Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import { usePageMeta, useRouter } from '../components/RouterContext';
import { siteContent, type GenreSlug } from '../data/siteContent';
import { filterFilmsByGenre } from '../utils/contentHelpers';

interface FilmsPageProps {
  selectedGenre: GenreSlug | 'all';
}

export function FilmsPage({ selectedGenre }: FilmsPageProps) {
  const { navigate } = useRouter();

  usePageMeta({
    title: 'Films — Aevyra Films',
    description:
      'Explore original films and upcoming releases from Aevyra Films across romance, emotional drama, mystery, thriller, and horror.',
  });

  const filteredFilms = filterFilmsByGenre(siteContent.films, selectedGenre);
  const activeGenreMeta =
    selectedGenre === 'all'
      ? null
      : siteContent.genres.find((g) => g.slug === selectedGenre) ?? null;

  const handleSelectGenre = (nextGenre: GenreSlug | 'all') => {
    if (nextGenre === 'all') {
      navigate('/films', { replace: true });
    } else {
      navigate(`/films?genre=${nextGenre}`, { replace: true });
    }
  };

  return (
    <div>
      <section className="border-b border-white/[0.08] bg-[#0B0B0D] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              Filmography &amp; Slate
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#F2EEE6] sm:text-5xl">
              Films
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A7A19A]">
              Original stories developed with stillness, emotional honesty, and atmosphere. Each
              title is shared here as it enters our slate.
            </p>
          </Reveal>

          {/* Interactive Genre Filters */}
          <div
            role="group"
            aria-label="Filter films by genre"
            className="mt-10 flex flex-wrap gap-2"
          >
            <button
              type="button"
              onClick={() => handleSelectGenre('all')}
              aria-pressed={selectedGenre === 'all'}
              className={`min-h-[40px] whitespace-nowrap rounded-sm border px-4 py-2 text-sm transition-all duration-200 active:scale-[0.98] ${
                selectedGenre === 'all'
                  ? 'border-[#B99A62] bg-[#B99A62] font-medium text-[#0B0B0D]'
                  : 'border-white/10 bg-[#151519] text-[#A7A19A] hover:border-[#B99A62]/50 hover:text-[#F2EEE6]'
              }`}
            >
              All Genres
            </button>

            {siteContent.genres.map((genre) => {
              const active = selectedGenre === genre.slug;
              return (
                <button
                  key={genre.slug}
                  type="button"
                  onClick={() => handleSelectGenre(genre.slug)}
                  aria-pressed={active}
                  className={`min-h-[40px] whitespace-nowrap rounded-sm border px-4 py-2 text-sm transition-all duration-200 active:scale-[0.98] ${
                    active
                      ? 'border-[#B99A62] bg-[#B99A62] font-medium text-[#0B0B0D]'
                      : 'border-white/10 bg-[#151519] text-[#A7A19A] hover:border-[#B99A62]/50 hover:text-[#F2EEE6]'
                  }`}
                >
                  {genre.name}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {filteredFilms.length > 0 ? (
            <StaggerGroup
              key={selectedGenre}
              trigger="mount"
              staggerDelay={0.09}
              className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3"
            >
              {filteredFilms.map((film) => (
                <StaggerItem key={film.slug} className="flex">
                  <FilmCard film={film} />
                </StaggerItem>
              ))}

              {/* Honest upcoming slate card — zero invented titles */}
              <StaggerItem className="flex">
                <div className="flex w-full flex-col justify-center rounded-sm border border-dashed border-white/[0.12] bg-[#151519]/60 p-8 text-center">
                  <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                    Upcoming Slate
                  </p>
                  <h2 className="mt-3 font-serif text-2xl font-normal text-[#F2EEE6]">
                    More stories coming soon
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                    New original films across romance, emotional drama, mystery, thriller, and
                    horror will appear here once announced.
                  </p>
                </div>
              </StaggerItem>
            </StaggerGroup>
          ) : (
            <Reveal key={selectedGenre}>
              <div className="rounded-sm border border-white/[0.08] bg-[#151519] px-6 py-16 text-center sm:px-12">
                <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                  {activeGenreMeta?.name ?? 'Selected Genre'}
                </p>
                <h2 className="mt-3 font-serif text-3xl font-normal text-[#F2EEE6]">
                  More stories coming soon
                </h2>
                <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#A7A19A]">
                  We do not have an announced title in{' '}
                  <span className="text-[#F2EEE6]">{activeGenreMeta?.name}</span> yet. Future works
                  will be added here as soon as they are ready to share.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectGenre('all')}
                  className="mt-8 inline-flex min-h-[44px] items-center justify-center rounded-sm border border-[#B99A62]/70 bg-[#1D1D22] px-6 py-2.5 text-sm font-medium text-[#F2EEE6] transition-all duration-200 hover:bg-[#B99A62] hover:text-[#0B0B0D] active:scale-[0.98]"
                >
                  View All Films
                </button>
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
