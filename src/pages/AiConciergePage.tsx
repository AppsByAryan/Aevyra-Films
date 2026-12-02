import React, { useEffect, useRef, useState } from 'react';
import { useAevyraAi } from '../components/AevyraAiContext';
import {
  ArrowRightIcon,
  ConciergeIcon,
  MailIcon,
  MessageCircleIcon,
  RotateCcwIcon,
  SendIcon,
} from '../components/Icons';
import { Reveal } from '../components/MotionPrimitives';
import { Link, usePageMeta } from '../components/RouterContext';
import { siteContent } from '../data/siteContent';
import { buildMailtoUrl, buildWhatsAppUrl } from '../utils/contentHelpers';

export function AiConciergePage() {
  usePageMeta({
    title: 'Aevyra AI — Studio Concierge · Aevyra Films',
    description:
      'Meet Aevyra AI, your Studio Concierge for discovering Aevyra Films, exploring genres and stories, and connecting for collaborations.',
  });

  const {
    messages,
    isLoading,
    error,
    serviceUnavailable,
    userMessageCount,
    sessionLimit,
    sendMessage,
    retryLastMessage,
    resetConversation,
  } = useAevyraAi();

  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  const whatsappUrl = buildWhatsAppUrl(
    siteContent.contact.whatsappDigits,
    siteContent.contact.whatsappMessage
  );
  const mailtoUrl = buildMailtoUrl(
    siteContent.contact.email,
    siteContent.contact.emailSubject,
    siteContent.contact.emailBody
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
  }, [messages, isLoading]);

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) return;
    setDraft('');
    await sendMessage(trimmed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void handleSubmit();
    }
  };

  return (
    <div>
      {/* Editorial Header */}
      <section className="border-b border-white/[0.08] bg-[#0B0B0D] py-12 sm:py-16">
        <div className="mx-auto flex max-w-4xl flex-col justify-between gap-6 px-5 sm:flex-row sm:items-end sm:px-8">
          <div>
            <div className="flex items-center gap-2.5 text-xs font-medium tracking-[0.2em] text-[#B99A62]">
              <ConciergeIcon className="h-4 w-4" aria-hidden="true" />
              <span>Studio Concierge</span>
            </div>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#F2EEE6] sm:text-5xl">
              {siteContent.aiConcierge.name}
            </h1>
            <p className="mt-3 max-w-xl text-base text-[#A7A19A]">
              {siteContent.aiConcierge.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="text-xs text-[#A7A19A] tabular-nums">
              {userMessageCount} / {sessionLimit} session messages
            </span>
            <button
              type="button"
              onClick={resetConversation}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-sm border border-white/15 bg-[#151519] px-4 py-2 text-xs font-medium text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
            >
              <RotateCcwIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Conversation</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Concierge Canvas */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="flex min-h-[540px] flex-col overflow-hidden rounded-sm border border-white/[0.08] bg-[#151519]">
            {/* Scrollable Conversation Thread */}
            <div
              aria-live="polite"
              aria-label="Conversation with Aevyra AI"
              className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-8"
            >
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <p className="mb-1.5 text-[11px] tracking-[0.14em] text-[#A7A19A]">
                    {msg.role === 'user' ? 'You' : siteContent.aiConcierge.name}
                  </p>
                  <div
                    className={`max-w-[90%] rounded-sm px-5 py-3.5 text-sm leading-relaxed whitespace-pre-wrap sm:max-w-[78%] sm:text-base sm:leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-[#B99A62] text-[#0B0B0D]'
                        : 'border border-white/[0.08] bg-[#0B0B0D] text-[#F2EEE6]/92'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.role === 'model' && msg.links && msg.links.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {msg.links.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-[#B99A62]/30 bg-[#0B0B0D] px-3 py-1.5 text-xs text-[#B99A62] transition-colors hover:border-[#B99A62] hover:text-[#F2EEE6]"
                        >
                          <span>{item.label}</span>
                          <ArrowRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Typing Indicator */}
              {isLoading && (
                <div
                  role="status"
                  className="inline-flex items-center gap-3 rounded-sm border border-white/[0.08] bg-[#0B0B0D] px-4 py-3 text-sm text-[#A7A19A]"
                >
                  <span>Aevyra AI is composing a response</span>
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B99A62]" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B99A62] [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#B99A62] [animation-delay:300ms]" />
                  </span>
                </div>
              )}

              {/* Friendly Unavailable State when Server Key is Missing */}
              {serviceUnavailable && (
                <div
                  role="status"
                  className="rounded-sm border border-[#B99A62]/35 bg-[#0B0B0D] p-6"
                >
                  <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                    Concierge Temporarily Offline
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-normal text-[#F2EEE6]">
                    Aevyra AI is awaiting studio service configuration
                  </h2>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A7A19A]">
                    Aevyra AI is currently unavailable while live concierge service configuration is
                    being completed. All studio pages remain available, and you can reach Aevyra
                    Films directly on WhatsApp or by email below.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-sm bg-[#B99A62] px-5 py-2 text-sm font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D]"
                      >
                        <MessageCircleIcon className="h-4 w-4" aria-hidden="true" />
                        <span>WhatsApp {siteContent.contact.whatsappDisplay}</span>
                      </a>
                    )}
                    {mailtoUrl && (
                      <a
                        href={mailtoUrl}
                        className="inline-flex min-h-[42px] items-center gap-2 rounded-sm border border-white/15 px-5 py-2 text-sm text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
                      >
                        <MailIcon className="h-4 w-4" aria-hidden="true" />
                        <span>{siteContent.contact.email}</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Error + Retry State */}
              {error && !serviceUnavailable && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-[#B99A62]/35 bg-[#1D1D22] p-4 text-sm text-[#F2EEE6]"
                >
                  <p className="max-w-2xl">{error.message}</p>
                  {error.retryable && (
                    <button
                      type="button"
                      onClick={() => void retryLastMessage()}
                      className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-sm bg-[#B99A62] px-4 py-1.5 text-xs font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D]"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Suggested Starter Questions */}
            <div className="border-t border-white/[0.06] bg-[#121216] px-5 py-4 sm:px-8">
              <p className="text-xs tracking-[0.14em] text-[#A7A19A]">
                Suggested Questions
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {siteContent.aiConcierge.starterQuestions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    disabled={isLoading || userMessageCount >= sessionLimit}
                    onClick={() => void sendMessage(question)}
                    className="min-h-[36px] rounded-sm border border-white/10 bg-[#151519] px-3 py-1.5 text-xs text-[#F2EEE6]/88 transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>

            {/* Message Composer */}
            <form
              onSubmit={handleSubmit}
              className="border-t border-white/[0.08] bg-[#151519] p-4 sm:px-8 sm:py-5"
            >
              <label htmlFor="aevyra-ai-composer" className="sr-only">
                Write a message to Aevyra AI
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <textarea
                  id="aevyra-ai-composer"
                  rows={2}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={handleKeyDown}
                  maxLength={600}
                  disabled={isLoading || userMessageCount >= sessionLimit}
                  placeholder="Ask Aevyra AI about our films, genres, stories, or collaborations..."
                  className="min-h-[56px] flex-1 resize-none rounded-sm border border-white/10 bg-[#0B0B0D] px-4 py-3 text-sm text-[#F2EEE6] placeholder:text-[#A7A19A]/70 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !draft.trim() || userMessageCount >= sessionLimit}
                  className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#B99A62] px-6 py-3 text-sm font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>{isLoading ? 'Sending...' : 'Send'}</span>
                  <SendIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2.5 text-xs text-[#A7A19A]">
                Conversation stays in this browser session only. Press Enter to send or Shift+Enter
                for a new line.
              </p>
            </form>
          </div>

          {/* Direct Studio Contact Strip below Concierge */}
          <Reveal className="mt-8">
            <div className="flex flex-col justify-between gap-5 rounded-sm border border-white/[0.08] bg-[#151519] p-6 sm:flex-row sm:items-center sm:px-8">
              <div>
                <p className="text-xs font-medium tracking-[0.18em] text-[#B99A62]">
                  Prefer Direct Contact?
                </p>
                <p className="mt-1.5 text-sm text-[#A7A19A]">
                  Speak directly with Aevyra Films for production or collaboration enquiries.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {whatsappUrl && (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-sm border border-[#B99A62]/60 bg-[#0B0B0D] px-4 py-2 text-xs font-medium text-[#F2EEE6] transition-colors hover:bg-[#B99A62] hover:text-[#0B0B0D]"
                  >
                    <MessageCircleIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                )}
                {mailtoUrl && (
                  <a
                    href={mailtoUrl}
                    className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-sm border border-white/15 bg-[#0B0B0D] px-4 py-2 text-xs font-medium text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
                  >
                    <MailIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Email Studio</span>
                  </a>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
