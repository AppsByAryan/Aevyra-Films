import React, { useEffect, useRef, useState } from 'react';
import { siteContent } from '../data/siteContent';
import { getConfiguredSocialLinks } from '../utils/contentHelpers';
import { BrandMark } from './BrandMark';
import { CloseIcon, MenuIcon } from './Icons';
import { Link, useRouter } from './RouterContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const configuredSocials = getConfiguredSocialLinks(siteContent.socialLinks);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape key and restore focus to menu trigger
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isActivePath = (itemPath: string) => {
    if (itemPath === '/films') {
      return pathname === '/films' || pathname.startsWith('/films/');
    }
    return pathname === itemPath;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0B0D] text-[#F2EEE6]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded-sm focus:bg-[#B99A62] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-[#0B0B0D]"
      >
        Skip to main content
      </a>

      {/* Strict 3-Zone Top Bar Contract (compact 68px height for <= 15% mobile sticky cap) */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0B0D]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            aria-label="Aevyra Films — Home"
            className="whitespace-nowrap shrink-0 py-1 transition-opacity duration-200 hover:opacity-90"
          >
            <BrandMark />
          </Link>

          {/* Zone 2: 5 concise single-line text navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-4 lg:gap-7"
          >
            {siteContent.navigation.map((item) => {
              const active = isActivePath(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={active ? 'page' : undefined}
                  className={`relative whitespace-nowrap shrink-0 py-1 text-sm transition-colors duration-200 ${
                    active
                      ? 'text-[#F2EEE6]'
                      : 'text-[#A7A19A] hover:text-[#F2EEE6]'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute right-0 -bottom-0.5 left-0 h-px transition-opacity duration-200 ${
                      active ? 'bg-[#B99A62] opacity-100' : 'bg-[#B99A62] opacity-0'
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action on desktop / menu trigger on mobile */}
          <div className="flex items-center shrink-0">
            <Link
              to={siteContent.headerCta.path}
              className="hidden md:inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-sm border border-[#B99A62]/70 bg-[#B99A62] px-3.5 py-2 text-xs font-medium text-[#0B0B0D] transition-colors duration-200 hover:bg-[#CEB37D] lg:px-5 lg:text-sm"
            >
              {siteContent.headerCta.label}
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/10 text-[#F2EEE6] transition-colors duration-200 hover:border-[#B99A62]/60 hover:text-[#B99A62] md:hidden"
            >
              {mobileMenuOpen ? (
                <CloseIcon className="h-5 w-5" aria-hidden="true" />
              ) : (
                <MenuIcon className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              aria-hidden="true"
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-x-0 top-[68px] bottom-0 z-30 bg-[#0B0B0D]/70 backdrop-blur-xs md:hidden"
            />
            <div
              id="mobile-navigation-drawer"
              className="relative z-40 border-t border-white/[0.08] bg-[#151519] px-5 py-6 md:hidden"
            >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              <Link
                to="/"
                aria-current={pathname === '/' ? 'page' : undefined}
                className={`flex min-h-[44px] items-center rounded-sm px-3 text-base transition-colors ${
                  pathname === '/'
                    ? 'bg-[#1D1D22] text-[#B99A62]'
                    : 'text-[#F2EEE6] hover:bg-[#1D1D22]'
                }`}
              >
                Home
              </Link>
              {siteContent.navigation.map((item) => {
                const active = isActivePath(item.path);
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center rounded-sm px-3 text-base transition-colors ${
                      active
                        ? 'bg-[#1D1D22] text-[#B99A62]'
                        : 'text-[#F2EEE6] hover:bg-[#1D1D22]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-5 border-t border-white/[0.08] pt-5">
              <Link
                to={siteContent.headerCta.path}
                className="flex min-h-[44px] w-full items-center justify-center rounded-sm bg-[#B99A62] px-5 py-2.5 text-sm font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D]"
              >
                {siteContent.headerCta.label}
              </Link>
            </div>
          </div>
          </>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Complete Studio Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0B0B0D]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-16">
          <div className="grid gap-10 md:grid-cols-12 md:items-start">
            <div className="md:col-span-5">
              <Link to="/" aria-label="Aevyra Films — Home" className="inline-block">
                <BrandMark size="sm" />
              </Link>
              <p className="mt-4 font-serif text-lg italic text-[#B99A62]">
                {siteContent.brand.tagline}
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#A7A19A]">
                {siteContent.brand.shortDescription}
              </p>
            </div>

            <div className="md:col-span-4">
              <p className="text-xs font-medium tracking-[0.14em] text-[#A7A19A]">
                Studio Navigation
              </p>
              <nav
                aria-label="Footer navigation"
                className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm"
              >
                <Link
                  to="/"
                  className="text-[#F2EEE6]/85 transition-colors hover:text-[#B99A62]"
                >
                  Home
                </Link>
                {siteContent.navigation.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="text-[#F2EEE6]/85 transition-colors hover:text-[#B99A62]"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-medium tracking-[0.14em] text-[#A7A19A]">
                Featured Slate
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {siteContent.films.map((film) => (
                  <li key={film.slug}>
                    <Link
                      to={`/films/${film.slug}`}
                      className="text-[#F2EEE6]/85 transition-colors hover:text-[#B99A62]"
                    >
                      {film.title}
                    </Link>
                    <span className="ml-2 text-xs text-[#A7A19A]">
                      · {film.status}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Social links are automatically hidden until real URLs are configured */}
              {configuredSocials.length > 0 && (
                <div className="mt-6">
                  <p className="text-xs font-medium tracking-[0.14em] text-[#A7A19A]">
                    Follow
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm">
                    {configuredSocials.map((social) => (
                      <a
                        key={social.platform}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#F2EEE6]/85 transition-colors hover:text-[#B99A62]"
                      >
                        {social.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-xs text-[#A7A19A] sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {new Date().getFullYear()} {siteContent.footer.copyrightHolder}. All rights
              reserved.
            </p>
            <p>Independent Film Production &amp; Storytelling</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
