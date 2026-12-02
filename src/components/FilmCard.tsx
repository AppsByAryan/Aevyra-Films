import { motion, useReducedMotion } from 'motion/react';
import { ArrowRightIcon } from './Icons';
import { CINEMA_EASE } from './MotionPrimitives';
import type { FilmRecord } from '../data/siteContent';
import { ResilientImage } from './ResilientImage';
import { Link } from './RouterContext';

interface FilmCardProps {
  film: FilmRecord;
}

export function FilmCard({ film }: FilmCardProps) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.article
      whileHover={prefersReduced ? undefined : { y: -3 }}
      whileTap={prefersReduced ? undefined : { scale: 0.992 }}
      transition={{ duration: 0.25, ease: CINEMA_EASE }}
      className="group flex w-full flex-col overflow-hidden rounded-sm border border-white/[0.08] bg-[#151519] transition-[border-color,box-shadow] duration-300 hover:border-[#B99A62]/50 hover:shadow-[0_18px_40px_-24px_rgba(185,154,98,0.32)]"
    >
      <Link
        to={`/films/${film.slug}`}
        className="flex flex-1 flex-col focus-visible:outline-offset-[-2px]"
      >
        <div className="relative overflow-hidden">
          <ResilientImage
            src={film.poster.src}
            alt={film.poster.alt}
            fallbackTitle={film.title}
            fallbackSubtitle={film.poster.caption}
            aspectClassName="aspect-[3/4]"
            width={896}
            height={1200}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#151519] via-[#151519]/45 to-transparent"
          />
        </div>

        <div className="flex flex-1 flex-col p-6">
          {/* Zero-pill unboxed metadata with typographic separator */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#B99A62]">
            <span>{film.genre}</span>
            <span aria-hidden="true" className="text-[#A7A19A]/60">
              ·
            </span>
            <span className="text-[#A7A19A]">{film.status}</span>
          </div>

          <h3 className="mt-2.5 font-serif text-2xl font-medium text-[#F2EEE6] transition-colors duration-200 group-hover:text-[#B99A62]">
            {film.title}
          </h3>

          <p className="mt-3 flex-1 text-sm leading-relaxed text-[#A7A19A]">
            {film.shortSynopsis}
          </p>

          {film.poster.isPlaceholder && (
            <p className="mt-4 text-xs italic text-[#A7A19A]/80">
              {film.poster.caption}
            </p>
          )}

          <div className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#F2EEE6] transition-colors duration-200 group-hover:text-[#B99A62]">
            <span>View film details</span>
            <ArrowRightIcon
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
