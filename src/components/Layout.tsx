import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { siteContent } from '../data/siteContent';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  getConfiguredSocialLinks,
} from '../utils/contentHelpers';
import { BrandMark } from './BrandMark';
import { CloseIcon, ConciergeIcon, MailIcon, MenuIcon, MessageCircleIcon } from './Icons';
import { CINEMA_EASE } from './MotionPrimitives';
import { Link, useRouter } from './RouterContext';

export function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();

  const configuredSocials = getConfiguredSocialLinks(siteContent.socialLinks);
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

  // Subtle header elevation and blur transition on scroll
  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 16);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-300 ${
          isScrolled
            ? 'border-white/[0.12] bg-[#0B0B0D]/95 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.78)]'
            : 'border-white/[0.06] bg-[#0B0B0D]/80'
        }`}
      >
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
                    className={`absolute right-0 -bottom-0.5 left-0 h-px transition-all duration-200 ${
                      active ? 'bg-[#B99A62] opacity-100 scale-x-100' : 'bg-[#B99A62] opacity-0 scale-x-75'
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
              className="hidden md:inline-flex items-center justify-center whitespace-nowrap shrink-0 rounded-sm border border-[#B99A62]/70 bg-[#B99A62] px-3.5 py-2 text-xs font-medium text-[#0B0B0D] transition-all duration-200 hover:bg-[#CEB37D] active:scale-[0.98] lg:px-5 lg:text-sm"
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
              className="inline-flex h-11 w-11 items-center justify-center rounded-sm border border-white/10 text-[#F2EEE6] transition-colors duration-200 hover:border-[#B99A62]/60 hover:text-[#B99A62] active:scale-[0.96] md:hidden"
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
        <AnimatePresence>
          {mobileMenuOpen && (
            <>
              <motion.div
                key="mobile-backdrop"
                aria-hidden="true"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-x-0 top-[68px] bottom-0 z-30 bg-[#0B0B0D]/75 backdrop-blur-xs md:hidden"
              />
              <motion.div
                key="mobile-drawer"
                id="mobile-navigation-drawer"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: CINEMA_EASE }}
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
                  <Link
                    to="/ai"
                    aria-current={pathname === '/ai' ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center gap-2.5 rounded-sm px-3 text-base transition-colors ${
                      pathname === '/ai'
                        ? 'bg-[#1D1D22] text-[#B99A62]'
                        : 'text-[#B99A62] hover:bg-[#1D1D22]'
                    }`}
                  >
                    <ConciergeIcon className="h-4 w-4" aria-hidden="true" />
                    <span>{siteContent.aiConcierge.name}</span>
                  </Link>
                </nav>

                <div className="mt-5 space-y-3 border-t border-white/[0.08] pt-5">
                  <Link
                    to={siteContent.headerCta.path}
                    className="flex min-h-[44px] w-full items-center justify-center rounded-sm bg-[#B99A62] px-5 py-2.5 text-sm font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D]"
                  >
                    {siteContent.headerCta.label}
                  </Link>

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-sm border border-white/10 bg-[#0B0B0D] px-3 text-xs font-medium text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
                    >
                      <MessageCircleIcon className="h-3.5 w-3.5 text-[#B99A62]" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </a>
                    <a
                      href={mailtoUrl}
                      className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-sm border border-white/10 bg-[#0B0B0D] px-3 text-xs font-medium text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
                    >
                      <MailIcon className="h-3.5 w-3.5 text-[#B99A62]" aria-hidden="true" />
                      <span>Email Studio</span>
                    </a>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      {/* Complete Studio Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0B0B0D]">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-16">
          <div className="grid gap-10 md:grid-cols-12 md:items-start">
            <div className="md:col-span-4">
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

            <div className="md:col-span-3">
              <p className="text-xs font-medium tracking-[0.14em] text-[#A7A19A]">
                Studio Navigation
              </p>
              <nav
                aria-label="Footer navigation"
                className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm"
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
                <Link
                  to="/ai"
                  className="text-[#B99A62] transition-colors hover:text-[#CEB37D]"
                >
                  {siteContent.aiConcierge.name}
                </Link>
              </nav>
            </div>

            <div className="md:col-span-2">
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
                    <span className="mt-0.5 block text-xs text-[#A7A19A]">
                      {film.status}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="text-xs font-medium tracking-[0.14em] text-[#A7A19A]">
                Contact the Studio
              </p>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[#F2EEE6]/85 transition-colors hover:text-[#B99A62]"
                  >
                    <MessageCircleIcon className="h-4 w-4 shrink-0 text-[#B99A62]" aria-hidden="true" />
                    <span>{siteContent.contact.whatsappDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={mailtoUrl}
                    className="inline-flex items-center gap-2 break-all text-[#F2EEE6]/85 transition-colors hover:text-[#B99A62]"
                  >
                    <MailIcon className="h-4 w-4 shrink-0 text-[#B99A62]" aria-hidden="true" />
                    <span>{siteContent.contact.email}</span>
                  </a>
                </li>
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
