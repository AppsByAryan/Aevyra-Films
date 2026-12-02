import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { siteContent } from '../data/siteContent';
import type { ContextualLink } from '../lib/aevyraAiServer';

export interface UiChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  links?: ContextualLink[];
  isWelcome?: boolean;
}

export interface ChatErrorState {
  code: string;
  message: string;
  retryable: boolean;
}

interface AevyraAiContextValue {
  messages: UiChatMessage[];
  isLoading: boolean;
  error: ChatErrorState | null;
  serviceUnavailable: boolean;
  userMessageCount: number;
  sessionLimit: number;
  isWidgetOpen: boolean;
  openWidget: () => void;
  closeWidget: () => void;
  toggleWidget: () => void;
  sendMessage: (rawText: string) => Promise<void>;
  retryLastMessage: () => Promise<void>;
  resetConversation: () => void;
}

const AevyraAiContext = createContext<AevyraAiContextValue | null>(null);

function createWelcomeMessage(): UiChatMessage {
  return {
    id: 'welcome-aevyra-ai',
    role: 'model',
    text: siteContent.aiConcierge.welcomeMessage,
    isWelcome: true,
    links: [
      { label: 'Explore Films', path: '/films' },
      { label: 'The Unsent Letters', path: '/films/the-unsent-letters' },
    ],
  };
}

export function AevyraAiProvider({ children }: { children: React.ReactNode }) {
  const [messages, setMessages] = useState<UiChatMessage[]>(() => [createWelcomeMessage()]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<ChatErrorState | null>(null);
  const [serviceUnavailable, setServiceUnavailable] = useState(false);
  const [isWidgetOpen, setIsWidgetOpen] = useState(false);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const sessionLimit = siteContent.aiConcierge.sessionMessageLimit;
  const userMessageCount = useMemo(
    () => messages.filter((m) => m.role === 'user').length,
    [messages]
  );

  // Lightweight availability check once per session so missing-key state appears immediately when opened
  const checkHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/chat', { method: 'GET' });
      if (res.ok) {
        const data = (await res.json()) as { configured?: boolean };
        if (data.configured === false) {
          setServiceUnavailable(true);
        } else if (data.configured === true) {
          setServiceUnavailable(false);
        }
      }
    } catch {
      // Ignore transient health check network errors; POST /api/chat handles errors directly
    }
  }, []);

  useEffect(() => {
    if (isWidgetOpen) {
      void checkHealth();
    }
  }, [isWidgetOpen, checkHealth]);

  const sendMessage = useCallback(
    async (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || isLoading) return;

      if (trimmed.length > 600) {
        setError({
          code: 'MESSAGE_TOO_LONG',
          message: 'Please keep your message under 600 characters.',
          retryable: false,
        });
        return;
      }

      if (userMessageCount >= sessionLimit) {
        setError({
          code: 'SESSION_LIMIT',
          message:
            'You have reached the message limit for this browser session. Start a new conversation or reach Aevyra Films directly via WhatsApp or email.',
          retryable: false,
        });
        return;
      }

      setError(null);
      setLastFailedPrompt(null);

      const userTurn: UiChatMessage = {
        id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        role: 'user',
        text: trimmed,
      };

      const nextMessages = [...messages, userTurn];
      setMessages(nextMessages);
      setIsLoading(true);

      // Exclude the static welcome message from API context and keep last 10 turns
      const apiHistory = nextMessages
        .filter((m) => !m.isWelcome)
        .slice(-10)
        .map((m) => ({ role: m.role, text: m.text }));

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: apiHistory }),
        });

        const data = (await res.json().catch(() => ({}))) as {
          reply?: string;
          links?: ContextualLink[];
          code?: string;
          error?: string;
        };

        if (!res.ok || !data.reply) {
          const code = data.code ?? 'UPSTREAM_ERROR';
          const isMissingKey = code === 'API_KEY_MISSING';
          if (isMissingKey) {
            setServiceUnavailable(true);
          }

          setLastFailedPrompt(trimmed);
          setError({
            code,
            message:
              data.error ??
              'Aevyra AI could not respond right now. Please try again or reach the studio directly.',
            retryable: !isMissingKey && code !== 'MESSAGE_TOO_LONG',
          });
          return;
        }

        setServiceUnavailable(false);
        const assistantTurn: UiChatMessage = {
          id: `model-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'model',
          text: data.reply,
          links: Array.isArray(data.links) ? data.links : [],
        };
        setMessages((prev) => [...prev, assistantTurn]);
      } catch {
        setLastFailedPrompt(trimmed);
        setError({
          code: 'NETWORK_ERROR',
          message:
            'Could not reach Aevyra AI. Check your connection and try again, or contact the studio via WhatsApp or email.',
          retryable: true,
        });
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, messages, sessionLimit, userMessageCount]
  );

  const retryLastMessage = useCallback(async () => {
    if (!lastFailedPrompt || isLoading) return;
    // Remove the failed trailing user message before resending so it does not duplicate
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === 'user' && last.text === lastFailedPrompt) {
        return prev.slice(0, -1);
      }
      return prev;
    });
    const promptToRetry = lastFailedPrompt;
    setLastFailedPrompt(null);
    // Defer one microtask so state aligns cleanly
    await Promise.resolve();
    await sendMessage(promptToRetry);
  }, [isLoading, lastFailedPrompt, sendMessage]);

  const resetConversation = useCallback(() => {
    setMessages([createWelcomeMessage()]);
    setError(null);
    setLastFailedPrompt(null);
    setIsLoading(false);
  }, []);

  const openWidget = useCallback(() => setIsWidgetOpen(true), []);
  const closeWidget = useCallback(() => setIsWidgetOpen(false), []);
  const toggleWidget = useCallback(() => setIsWidgetOpen((prev) => !prev), []);

  const value = useMemo(
    () => ({
      messages,
      isLoading,
      error,
      serviceUnavailable,
      userMessageCount,
      sessionLimit,
      isWidgetOpen,
      openWidget,
      closeWidget,
      toggleWidget,
      sendMessage,
      retryLastMessage,
      resetConversation,
    }),
    [
      messages,
      isLoading,
      error,
      serviceUnavailable,
      userMessageCount,
      sessionLimit,
      isWidgetOpen,
      openWidget,
      closeWidget,
      toggleWidget,
      sendMessage,
      retryLastMessage,
      resetConversation,
    ]
  );

  return <AevyraAiContext.Provider value={value}>{children}</AevyraAiContext.Provider>;
}

export function useAevyraAi(): AevyraAiContextValue {
  const ctx = useContext(AevyraAiContext);
  if (!ctx) {
    throw new Error('useAevyraAi must be used inside AevyraAiProvider');
  }
  return ctx;
}
