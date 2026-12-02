import { useEffect, useState } from 'react';
import { ArrowRightIcon, ChevronDownIcon, ChevronUpIcon } from '../components/Icons';
import { Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import { ResilientImage } from '../components/ResilientImage';
import { Link, usePageMeta } from '../components/RouterContext';
import { siteContent, type StoryCategory } from '../data/siteContent';
import { estimateReadingMinutes, filterStoriesByCategory } from '../utils/contentHelpers';

const STORY_CATEGORIES: Array<StoryCategory | 'All'> = [
  'All',
  'Story Notes',
  'Studio Note',
  'Announcements',
];

interface StoriesPageProps {
  initialEntrySlug?: string | null;
}

export function StoriesPage({ initialEntrySlug = null }: StoriesPageProps) {
  usePageMeta({
    title: 'Behind the Stories — Aevyra Films',
    description:
      'Editorial notes, mood inspiration, and studio announcements from Aevyra Films.',
  });

  const [selectedCategory, setSelectedCategory] = useState<StoryCategory | 'All'>('All');
  const [expandedSlug, setExpandedSlug] = useState<string | null>(
    initialEntrySlug ?? siteContent.stories[0]?.slug ?? null
  );

  useEffect(() => {
    if (!initialEntrySlug) return;
    setSelectedCategory('All');
    setExpandedSlug(initialEntrySlug);

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(`story-${initialEntrySlug}`);
      if (target) {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({
          behavior: reduceMotion ? 'auto' : 'smooth',
          block: 'start',
        });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [initialEntrySlug]);

  const visibleStories = filterStoriesByCategory(siteContent.stories, selectedCategory);

  const handleSelectCategory = (category: StoryCategory | 'All') => {
    setSelectedCategory(category);
    const nextStories = filterStoriesByCategory(siteContent.stories, category);
    if (nextStories.length > 0 && !nextStories.some((s) => s.slug === expandedSlug)) {
      setExpandedSlug(nextStories[0].slug);
    }
  };

  const toggleStory = (slug: string) => {
    setExpandedSlug((current) => (current === slug ? null : slug));
  };

  return (
    <div>
      <section className="border-b border-white/[0.08] bg-[#0B0B0D] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              Editorial Journal
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#F2EEE6] sm:text-5xl">
              Behind the Stories
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A7A19A]">
              Inspiration, story notes, visual mood studies, and studio announcements shared as each
              project takes shape.
            </p>
          </Reveal>

          <div
            role="group"
            aria-label="Filter stories by category"
            className="mt-10 flex flex-wrap gap-2"
          >
            {STORY_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  aria-pressed={active}
                  className={`min-h-[40px] whitespace-nowrap rounded-sm border px-4 py-2 text-sm transition-all duration-200 active:scale-[0.98] ${
                    active
                      ? 'border-[#B99A62] bg-[#B99A62] font-medium text-[#0B0B0D]'
                      : 'border-white/10 bg-[#151519] text-[#A7A19A] hover:border-[#B99A62]/50 hover:text-[#F2EEE6]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          {visibleStories.length > 0 ? (
            <StaggerGroup
              key={selectedCategory}
              trigger="mount"
              staggerDelay={0.08}
              className="space-y-8"
            >
              {visibleStories.map((story) => {
                const isExpanded = expandedSlug === story.slug;
                const readMinutes = estimateReadingMinutes(story.body);
                return (
                  <StaggerItem key={story.slug}>
                    <article
                      id={`story-${story.slug}`}
                      className="group scroll-mt-24 overflow-hidden rounded-sm border border-white/[0.08] bg-[#151519] transition-colors duration-200 hover:border-white/[0.14]"
                    >
                      {story.image && (
                        <div>
                          <ResilientImage
                            src={story.image.src}
                            alt={story.image.alt}
                            fallbackTitle={story.title}
                            aspectClassName="aspect-[16/9]"
                            width={1376}
                            height={768}
                          />
                          <p className="border-b border-white/[0.06] bg-[#1D1D22]/60 px-6 py-2.5 text-xs italic text-[#A7A19A] sm:px-8">
                            {story.image.caption}
                          </p>
                        </div>
                      )}

                      <div className="p-6 sm:p-9">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#B99A62]">
                          <span>{story.category}</span>
                          <span aria-hidden="true" className="text-[#A7A19A]/50">
                            ·
                          </span>
                          <span className="text-[#A7A19A]">{readMinutes} min read</span>
                        </div>
                        <h2 className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6]">
                          {story.title}
                        </h2>
                        <p className="mt-3 text-base leading-relaxed text-[#A7A19A]">
                          {story.excerpt}
                        </p>

                        {isExpanded && (
                          <div className="mt-6 max-w-2xl space-y-4 border-t border-white/[0.08] pt-6 text-sm leading-relaxed text-[#F2EEE6]/88 sm:text-base sm:leading-relaxed">
                            {story.body.map((paragraph, index) => (
                              <p key={index}>{paragraph}</p>
                            ))}
                          </div>
                        )}

                        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-5">
                          <button
                            type="button"
                            onClick={() => toggleStory(story.slug)}
                            aria-expanded={isExpanded}
                            className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#B99A62] transition-colors hover:text-[#CEB37D]"
                          >
                            <span>{isExpanded ? 'Collapse note' : 'Read full note'}</span>
                            {isExpanded ? (
                              <ChevronUpIcon className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <ChevronDownIcon className="h-4 w-4" aria-hidden="true" />
                            )}
                          </button>

                          {story.relatedFilmSlug && (
                            <Link
                              to={`/films/${story.relatedFilmSlug}`}
                              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm text-[#A7A19A] transition-colors hover:text-[#F2EEE6]"
                            >
                              <span>View related film</span>
                              <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerGroup>
          ) : (
            <Reveal>
              <div className="rounded-sm border border-white/[0.08] bg-[#151519] px-6 py-16 text-center">
                <h2 className="font-serif text-2xl font-normal text-[#F2EEE6]">
                  No entries in this category yet
                </h2>
                <p className="mt-3 text-sm text-[#A7A19A]">
                  New notes and updates will be shared here as future films develop.
                </p>
                <button
                  type="button"
                  onClick={() => handleSelectCategory('All')}
                  className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-sm border border-[#B99A62]/70 px-5 py-2 text-sm font-medium text-[#F2EEE6] transition-colors hover:bg-[#B99A62] hover:text-[#0B0B0D]"
                >
                  Show All Stories
                </button>
              </div>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
