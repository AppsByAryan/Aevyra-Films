import { ArrowLeftIcon, ArrowRightIcon } from '../components/Icons';
import { Link, usePageMeta } from '../components/RouterContext';

export function NotFoundPage() {
  usePageMeta({
    title: 'Page Not Found — Aevyra Films',
    description: 'The requested page could not be found on Aevyra Films.',
  });

  return (
    <section className="cinema-fade-in flex min-h-[68vh] items-center justify-center bg-[#0B0B0D] px-5 py-24 sm:px-8">
      <div className="mx-auto max-w-xl text-center">
        <p className="text-xs font-medium tracking-[0.24em] text-[#B99A62]">
          404 · Frame Not Found
        </p>
        <h1 className="mt-4 font-serif text-4xl font-normal text-[#F2EEE6] sm:text-5xl">
          This scene isn&apos;t in our reel.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#A7A19A]">
          The page you were looking for may have moved or does not exist. Return to the studio home
          or browse our current film slate.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-2.5 text-sm font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D]"
          >
            <ArrowLeftIcon className="h-4 w-4" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
          <Link
            to="/films"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-white/15 px-6 py-2.5 text-sm font-medium text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
          >
            <span>Explore Films</span>
            <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
