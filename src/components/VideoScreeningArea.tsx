import type { FilmRecord } from '../data/siteContent';
import { parseVideoEmbedUrl } from '../utils/contentHelpers';

interface VideoScreeningAreaProps {
  film: FilmRecord;
}

export function VideoScreeningArea({ film }: VideoScreeningAreaProps) {
  const embed = parseVideoEmbedUrl(film.videoUrl);

  if (embed) {
    return (
      <div className="overflow-hidden rounded-sm border border-white/[0.1] bg-[#151519]">
        <div className="aspect-video w-full bg-[#0B0B0D]">
          <iframe
            src={embed.embedUrl}
            title={`Watch ${film.title}`}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] px-6 py-4 text-xs text-[#A7A19A]">
          <span>
            Now screening · {film.title}
          </span>
          <a
            href={embed.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#B99A62] underline-offset-4 hover:underline"
          >
            Watch on {embed.provider === 'youtube' ? 'YouTube' : 'Facebook'}
          </a>
        </div>
      </div>
    );
  }

  // Honest Coming Soon screening notice — never renders a fake video player or fake play controls
  return (
    <div className="rounded-sm border border-white/[0.08] bg-[#151519] px-6 py-12 text-center sm:px-10 sm:py-16">
      <p className="text-xs font-medium tracking-[0.16em] text-[#B99A62]">
        Screening Status · {film.status}
      </p>
      <h3 className="mt-3 font-serif text-2xl font-medium text-[#F2EEE6] sm:text-3xl">
        This film has not been released yet.
      </h3>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#A7A19A]">
        When <span className="text-[#F2EEE6]">{film.title}</span> becomes available to watch, the
        official stream will appear directly in this screening space.
      </p>
    </div>
  );
}
