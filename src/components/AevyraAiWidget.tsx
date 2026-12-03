import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { siteContent } from '../data/siteContent';
import { buildMailtoUrl, buildWhatsAppUrl } from '../utils/contentHelpers';
import { useAevyraAi } from './AevyraAiContext';
import {
  ArrowRightIcon,
  CloseIcon,
  ConciergeIcon,
  MaximizeIcon,
  RotateCcwIcon,
  SendIcon,
} from './Icons';
import { CINEMA_EASE } from './MotionPrimitives';
import { Link, useRouter } from './RouterContext';

export function AevyraAiWidget() {
  const { pathname } = useRouter();
  const {
    messages,
    isLoading,
    error,
    serviceUnavailable,
    userMessageCount,
    sessionLimit,
    isWidgetOpen,
    closeWidget,
    toggleWidget,
    sendMessage,
    retryLastMessage,
    resetConversation,
  } = useAevyraAi();

  const [input, setInput] = useState('');
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);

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
    if (!isWidgetOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeWidget();
        triggerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isWidgetOpen, closeWidget]);

  useEffect(() => {
    if (isWidgetOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'auto', block: 'end' });
    }
  }, [messages, isLoading, isWidgetOpen]);

  useEffect(() => {
    if (isWidgetOpen) {
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [isWidgetOpen]);

  // Hide floating widget on the dedicated /ai full-page experience
  if (pathname === '/ai') {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput('');
    await sendMessage(trimmed);
  };

  const showStarters = messages.length <= 1 && !serviceUnavailable;

  return (
    <div className="fixed right-4 bottom-4 z-50 sm:right-6 sm:bottom-6">
      <AnimatePresence>
        {isWidgetOpen && (
          <motion.section
            key="aevyra-ai-panel"
            role="dialog"
            aria-label="Aevyra AI Studio Concierge"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: CINEMA_EASE }}
            className="mb-3 flex max-h-[min(76vh,36rem)] w-[min(calc(100vw-2rem),24rem)] flex-col overflow-hidden rounded-sm border border-[#B99A62]/30 bg-[#121216] shadow-2xl shadow-black/70"
          >
            {/* Panel Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#151519] px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-[#B99A62]/45 bg-[#0B0B0D] text-[#B99A62]">
                  <ConciergeIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-serif text-lg leading-tight text-[#F2EEE6]">
                    {siteContent.aiConcierge.name}
                  </p>
                  <p className="truncate text-[11px] text-[#A7A19A]">Studio Concierge</p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Link
                  to="/ai"
                  onClick={closeWidget}
                  aria-label="Open full Aevyra AI Concierge page"
                  title="Open full concierge"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#A7A19A] transition-colors hover:bg-white/[0.06] hover:text-[#B99A62]"
                >
                  <MaximizeIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={resetConversation}
                  aria-label="Start new conversation"
                  title="New conversation"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#A7A19A] transition-colors hover:bg-white/[0.06] hover:text-[#F2EEE6]"
                >
                  <RotateCcwIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeWidget();
                    triggerRef.current?.focus();
                  }}
                  aria-label="Minimize Aevyra AI panel"
                  title="Minimize"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-[#A7A19A] transition-colors hover:bg-white/[0.06] hover:text-[#F2EEE6]"
                >
                  <CloseIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Thread Area */}
            <div className="flex-1 space-y-3.5 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-sm px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#B99A62] text-[#0B0B0D]'
                        : 'border border-white/[0.08] bg-[#19191F] text-[#F2EEE6]/92'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.role === 'model' && msg.links && msg.links.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2">
                      {msg.links.map((item) => (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={closeWidget}
                          className="inline-flex items-center gap-1 rounded-sm border border-[#B99A62]/30 bg-[#151519] px-2.5 py-1 text-xs text-[#B99A62] transition-colors hover:border-[#B99A62] hover:text-[#F2EEE6]"
                        >
                          <span>{item.label}</span>
                          <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {/* Starter Questions */}
              {showStarters && (
                <div className="pt-1">
                  <p className="mb-2 text-[11px] tracking-[0.14em] text-[#A7A19A]">
                    Suggested prompts
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {siteContent.aiConcierge.starterQuestions.slice(0, 4).map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="rounded-sm border border-white/10 bg-[#151519] px-2.5 py-1.5 text-left text-xs text-[#F2EEE6]/85 transition-colors hover:border-[#B99A62]/60 hover:text-[#B99A62]"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Loading / Typing Feedback */}
              {isLoading && (
                <div
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-2 rounded-sm border border-white/[0.08] bg-[#19191F] px-3.5 py-2.5 text-xs text-[#A7A19A]"
                >
                  <span>Aevyra AI is writing</span>
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="h-1 w-1 animate-pulse rounded-full bg-[#B99A62]" />
                    <span className="h-1 w-1 animate-pulse rounded-full bg-[#B99A62] [animation-delay:150ms]" />
                    <span className="h-1 w-1 animate-pulse rounded-full bg-[#B99A62] [animation-delay:300ms]" />
                  </span>
                </div>
              )}

              {/* Friendly Unavailable State (missing server API key) */}
              {serviceUnavailable && (
                <div
                  role="status"
                  className="rounded-sm border border-[#B99A62]/30 bg-[#19191F] p-3.5 text-xs leading-relaxed text-[#A7A19A]"
                >
                  <p className="font-medium text-[#F2EEE6]">
                    Aevyra AI is currently offline
                  </p>
                  <p className="mt-1.5">
                    The studio AI service key is not configured on this environment yet. You can
                    still explore all pages or reach the studio directly:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-sm bg-[#B99A62] px-2.5 py-1.5 font-medium text-[#0B0B0D] transition-colors hover:bg-[#CEB37D]"
                      >
                        Message us on WhatsApp
                      </a>
                    )}
                    {mailtoUrl && (
                      <a
                        href={mailtoUrl}
                        className="rounded-sm border border-white/15 px-2.5 py-1.5 text-[#F2EEE6] transition-colors hover:border-[#B99A62]/60"
                      >
                        Email us
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Recoverable Error + Retry */}
              {error && !serviceUnavailable && (
                <div
                  role="alert"
                  className="rounded-sm border border-[#B99A62]/35 bg-[#1D1D22] p-3 text-xs text-[#F2EEE6]/90"
                >
                  <p>{error.message}</p>
                  {error.retryable && (
                    <button
                      type="button"
                      onClick={() => void retryLastMessage()}
                      className="mt-2 font-medium text-[#B99A62] underline-offset-4 hover:underline"
                    >
                      Try again
                    </button>
                  )}
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Footer Link + Composer */}
            <div className="border-t border-white/[0.08] bg-[#151519] p-3">
              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <label htmlFor="aevyra-widget-input" className="sr-only">
                  Ask Aevyra AI
                </label>
                <input
                  ref={inputRef}
                  id="aevyra-widget-input"
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={600}
                  disabled={isLoading || userMessageCount >= sessionLimit}
                  placeholder="Ask about our films or studio..."
                  className="min-h-[40px] flex-1 rounded-sm border border-white/10 bg-[#0B0B0D] px-3 py-2 text-sm text-[#F2EEE6] placeholder:text-[#A7A19A]/70 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim() || userMessageCount >= sessionLimit}
                  aria-label="Send message to Aevyra AI"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-[#B99A62] text-[#0B0B0D] transition-colors hover:bg-[#CEB37D] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <SendIcon className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#A7A19A]">
                <span>Session-only concierge</span>
                <Link
                  to="/ai"
                  onClick={closeWidget}
                  className="inline-flex items-center gap-1 text-[#B99A62] transition-colors hover:text-[#CEB37D]"
                >
                  <span>Full AI Concierge</span>
                  <ArrowRightIcon className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Floating Concierge Trigger */}
      <motion.button
        ref={triggerRef}
        type="button"
        onClick={toggleWidget}
        aria-expanded={isWidgetOpen}
        aria-label={isWidgetOpen ? 'Close Aevyra AI Concierge' : 'Open Aevyra AI Studio Concierge'}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ duration: 0.16, ease: CINEMA_EASE }}
        className="ml-auto flex h-12 items-center gap-2.5 rounded-sm border border-[#B99A62]/70 bg-[#B99A62] px-4 text-sm font-medium text-[#0B0B0D] shadow-lg shadow-black/50 transition-colors hover:bg-[#CEB37D]"
      >
        {isWidgetOpen ? (
          <>
            <CloseIcon className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Close Concierge</span>
          </>
        ) : (
          <>
            <ConciergeIcon className="h-4 w-4" aria-hidden="true" />
            <span>Aevyra AI</span>
          </>
        )}
      </motion.button>
    </div>
  );
}
