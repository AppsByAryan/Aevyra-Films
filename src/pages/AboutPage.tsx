import { ArrowRightIcon } from '../components/Icons';
import { Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import { Link, usePageMeta } from '../components/RouterContext';
import { siteContent } from '../data/siteContent';

export function AboutPage() {
  usePageMeta({
    title: 'About — Aevyra Films',
    description:
      'Aevyra Films is an independent film production and storytelling brand built around original stories, memorable moments and the emotions that stay with us.',
  });

  return (
    <div>
      <section className="border-b border-white/[0.08] bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              About the Studio
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal leading-tight text-[#F2EEE6] sm:text-5xl lg:text-6xl">
              {siteContent.brand.tagline}
            </h1>

            {/* Exact approved honest copy from the brief */}
            <p className="mt-8 text-lg leading-relaxed text-[#F2EEE6]/90 sm:text-xl sm:leading-relaxed">
              {siteContent.about.statement}
            </p>

            <p className="mt-6 text-base leading-relaxed text-[#A7A19A]">
              {siteContent.about.extendedNote}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Guiding Sensibilities */}
      <section className="border-b border-white/[0.08] bg-[#151519] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              Storytelling Approach
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6] sm:text-4xl">
              What Guides Our Cinema
            </h2>
          </Reveal>

          <StaggerGroup trigger="view" className="mt-10 grid gap-6 md:grid-cols-3">
            {siteContent.about.sensibilities.map((item, idx) => (
              <StaggerItem key={item.title} className="flex">
                <div className="w-full rounded-sm border border-white/[0.08] bg-[#0B0B0D] p-7">
                  <p className="font-serif text-xl text-[#B99A62]">
                    0{idx + 1}.
                  </p>
                  <h3 className="mt-3 font-serif text-2xl font-normal text-[#F2EEE6]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                    {item.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>

      {/* Genres Explored */}
      <section className="bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
                  Genres
                </p>
                <h2 className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6] sm:text-4xl">
                  The Stories We Tell
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A7A19A] sm:text-base">
                  Every genre offers a different way of examining feeling—whether quiet devotion,
                  grief, intrigue, suspense, or dread.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/films"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-2.5 text-sm font-medium text-[#0B0B0D] transition-all duration-200 hover:bg-[#CEB37D] active:scale-[0.98]"
                >
                  <span>Explore Films</span>
                  <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-white/15 px-6 py-2.5 text-sm font-medium text-[#F2EEE6] transition-all duration-200 hover:border-[#B99A62]/60 hover:text-[#B99A62] active:scale-[0.98]"
                >
                  Get in Touch
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {siteContent.genres.map((genre) => (
                <Link
                  key={genre.slug}
                  to={`/films?genre=${genre.slug}`}
                  className="group flex flex-col gap-2 py-5 transition-colors sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="font-serif text-2xl text-[#F2EEE6] transition-colors group-hover:text-[#B99A62]">
                    {genre.name}
                  </span>
                  <span className="flex items-center gap-3 text-sm text-[#A7A19A]">
                    <span>{genre.description}</span>
                    <ArrowRightIcon
                      className="h-4 w-4 shrink-0 text-[#B99A62] transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
