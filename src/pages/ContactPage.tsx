import { useState } from 'react';
import { ArrowRightIcon, CheckIcon, CopyIcon, MailIcon } from '../components/Icons';
import { Link, usePageMeta } from '../components/RouterContext';
import { siteContent } from '../data/siteContent';
import { getConfiguredSocialLinks, isValidContactEmail } from '../utils/contentHelpers';

export function ContactPage() {
  usePageMeta({
    title: 'Contact — Aevyra Films',
    description:
      'Collaborations, storytelling correspondence, and general studio enquiries for Aevyra Films.',
  });

  const [copied, setCopied] = useState(false);

  const hasValidEmail = isValidContactEmail(siteContent.contact.email);
  const configuredSocials = getConfiguredSocialLinks(siteContent.socialLinks);

  const handleCopyEmail = async () => {
    if (!hasValidEmail || typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(siteContent.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard API unavailable; mailto link remains directly usable
    }
  };

  return (
    <div className="cinema-fade-in">
      <section className="border-b border-white/[0.08] bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
            Contact
          </p>
          <h1 className="mt-3 font-serif text-4xl font-normal text-[#F2EEE6] sm:text-5xl">
            {siteContent.contact.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A7A19A] sm:text-lg">
            {siteContent.contact.intro}
          </p>

          {/* Direct Contact Card — uses real mailto: ONLY when a valid email is configured */}
          <div className="mt-10 rounded-sm border border-white/[0.08] bg-[#151519] p-7 sm:p-10">
            {hasValidEmail ? (
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                  Direct Email
                </p>
                <p className="mt-3 font-serif text-2xl text-[#F2EEE6] sm:text-3xl">
                  <a
                    href={`mailto:${siteContent.contact.email}`}
                    className="underline-offset-8 transition-colors hover:text-[#B99A62] hover:underline"
                  >
                    {siteContent.contact.email}
                  </a>
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <a
                    href={`mailto:${siteContent.contact.email}`}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-2.5 text-sm font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D]"
                  >
                    <MailIcon className="h-4 w-4" aria-hidden="true" />
                    <span>Write to Aevyra Films</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-white/15 px-5 py-2.5 text-sm text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
                  >
                    {copied ? (
                      <>
                        <CheckIcon className="h-4 w-4 text-[#B99A62]" aria-hidden="true" />
                        <span>Email Copied</span>
                      </>
                    ) : (
                      <>
                        <CopyIcon className="h-4 w-4" aria-hidden="true" />
                        <span>Copy Address</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                  Studio Correspondence
                </p>
                <h2 className="mt-3 font-serif text-2xl font-normal text-[#F2EEE6] sm:text-3xl">
                  Direct contact channel coming soon
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#A7A19A] sm:text-base">
                  {siteContent.contact.pendingNotice}
                </p>
                <div className="mt-7 flex flex-wrap gap-4">
                  <Link
                    to="/films"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-2.5 text-sm font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D]"
                  >
                    <span>Explore Our Films</span>
                    <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/stories"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-white/15 px-6 py-2.5 text-sm font-medium text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
                  >
                    Read Behind the Stories
                  </Link>
                </div>
              </div>
            )}

            {configuredSocials.length > 0 && (
              <div className="mt-8 border-t border-white/[0.08] pt-6">
                <p className="text-xs font-medium tracking-[0.16em] text-[#A7A19A]">
                  Official Channels
                </p>
                <div className="mt-3 flex flex-wrap gap-5 text-sm">
                  {configuredSocials.map((social) => (
                    <a
                      key={social.platform}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#F2EEE6] underline-offset-4 transition-colors hover:text-[#B99A62] hover:underline"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Areas of Correspondence */}
      <section className="bg-[#0B0B0D] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
            Enquiries We Welcome
          </p>
          <h2 className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6]">
            Ways to Connect
          </h2>

          <div className="mt-9 grid gap-6 md:grid-cols-3">
            {siteContent.contact.enquiryTopics.map((topic) => (
              <div
                key={topic.title}
                className="rounded-sm border border-white/[0.08] bg-[#151519] p-7"
              >
                <h3 className="font-serif text-2xl font-normal text-[#F2EEE6]">
                  {topic.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                  {topic.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
