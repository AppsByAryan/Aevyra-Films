import { useState } from 'react';
import {
  ArrowRightIcon,
  CheckIcon,
  ConciergeIcon,
  CopyIcon,
  MailIcon,
  MessageCircleIcon,
} from '../components/Icons';
import { Reveal, StaggerGroup, StaggerItem } from '../components/MotionPrimitives';
import { Link, usePageMeta } from '../components/RouterContext';
import { siteContent } from '../data/siteContent';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  getConfiguredSocialLinks,
  isValidContactEmail,
} from '../utils/contentHelpers';

export function ContactPage() {
  usePageMeta({
    title: 'Contact — Aevyra Films',
    description:
      'Collaborations, storytelling correspondence, and general studio enquiries for Aevyra Films via WhatsApp and email.',
  });

  const [copied, setCopied] = useState(false);

  const hasValidEmail = isValidContactEmail(siteContent.contact.email);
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
    <div>
      <section className="border-b border-white/[0.08] bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              Contact
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#F2EEE6] sm:text-5xl">
              {siteContent.contact.headline}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A7A19A] sm:text-lg">
              {siteContent.contact.intro}
            </p>
          </Reveal>

          {/* Direct Studio Contact Channels — Official WhatsApp & Email */}
          <StaggerGroup
            trigger="mount"
            staggerDelay={0.09}
            className="mt-10 grid gap-6 md:grid-cols-2"
          >
            {/* WhatsApp Channel */}
            <StaggerItem className="flex">
              <div className="flex w-full flex-col justify-between rounded-sm border border-[#B99A62]/30 bg-[#151519] p-7 sm:p-9">
                <div>
                  <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                    WhatsApp
                  </p>
                  <p className="mt-3 font-serif text-2xl text-[#F2EEE6] sm:text-3xl">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline-offset-8 transition-colors hover:text-[#B99A62] hover:underline"
                    >
                      {siteContent.contact.whatsappDisplay}
                    </a>
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                    Reach the studio directly on WhatsApp for collaborations, film enquiries, or
                    quick introductions.
                  </p>
                </div>

                <div className="mt-7">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-2.5 text-sm font-medium text-[#0B0B0D] transition-all duration-200 hover:bg-[#CEB37D] active:scale-[0.98]"
                  >
                    <MessageCircleIcon className="h-4 w-4" aria-hidden="true" />
                    <span>Message on WhatsApp</span>
                  </a>
                </div>
              </div>
            </StaggerItem>

            {/* Email Channel */}
            <StaggerItem className="flex">
              <div className="flex w-full flex-col justify-between rounded-sm border border-white/[0.08] bg-[#151519] p-7 sm:p-9">
                {hasValidEmail ? (
                  <>
                    <div>
                      <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                        Direct Email
                      </p>
                      <p className="mt-3 break-all font-serif text-2xl text-[#F2EEE6] sm:text-3xl">
                        <a
                          href={mailtoUrl}
                          className="underline-offset-8 transition-colors hover:text-[#B99A62] hover:underline"
                        >
                          {siteContent.contact.email}
                        </a>
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                        Send project proposals, screening correspondence, or detailed creative notes
                        directly to our inbox.
                      </p>
                    </div>

                    <div className="mt-7 flex flex-wrap items-center gap-3">
                      <a
                        href={mailtoUrl}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-[#B99A62]/70 bg-[#1D1D22] px-5 py-2.5 text-sm font-medium text-[#F2EEE6] transition-all duration-200 hover:border-[#B99A62] hover:bg-[#B99A62] hover:text-[#0B0B0D] active:scale-[0.98]"
                      >
                        <MailIcon className="h-4 w-4" aria-hidden="true" />
                        <span>Write via Email</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-white/15 px-4 py-2.5 text-sm text-[#F2EEE6] transition-all duration-200 hover:border-[#B99A62]/60 hover:text-[#B99A62] active:scale-[0.98]"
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
                  </>
                ) : (
                  <div>
                    <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                      Studio Correspondence
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                      {siteContent.contact.pendingNotice}
                    </p>
                  </div>
                )}
              </div>
            </StaggerItem>
          </StaggerGroup>

          {/* Aevyra AI Concierge Secondary Entry */}
          <Reveal delay={0.08}>
            <div className="mt-6 flex flex-col items-start justify-between gap-4 rounded-sm border border-white/[0.08] bg-[#151519]/70 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
              <div className="flex items-start gap-3.5">
                <ConciergeIcon
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#B99A62]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-medium text-[#F2EEE6]">
                    Have a question before reaching out?
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#A7A19A]">
                    Ask {siteContent.aiConcierge.name}, our Studio Concierge, about our films,
                    genres, or creative vision.
                  </p>
                </div>
              </div>
              <Link
                to="/ai"
                className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium text-[#B99A62] transition-colors hover:text-[#CEB37D]"
              >
                <span>Open {siteContent.aiConcierge.name}</span>
                <ArrowRightIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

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
      </section>

      {/* Areas of Correspondence */}
      <section className="bg-[#0B0B0D] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <p className="text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              Enquiries We Welcome
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#F2EEE6]">
              Ways to Connect
            </h2>
          </Reveal>

          <StaggerGroup trigger="view" className="mt-9 grid gap-6 md:grid-cols-3">
            {siteContent.contact.enquiryTopics.map((topic) => (
              <StaggerItem key={topic.title} className="flex">
                <div className="w-full rounded-sm border border-white/[0.08] bg-[#151519] p-7">
                  <h3 className="font-serif text-2xl font-normal text-[#F2EEE6]">
                    {topic.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#A7A19A]">
                    {topic.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>
      </section>
    </div>
  );
}
