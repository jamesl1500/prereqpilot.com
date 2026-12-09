'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Sparkles, Square, Trash2, X } from 'lucide-react';
import MiniMarkdown from '@/components/shared/MiniMarkdown';
import styles from '@/styles/modules/components/ai-advisor-widget.module.scss';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const STORAGE_KEY = 'prereqpilot_advisor_chat';

const WELCOME =
  "Hi! I'm your AI Academic Advisor. Ask me about your GPA, program eligibility, or what to take next.";

const SUGGESTIONS = [
  'What should I take next term?',
  'Which programs am I closest to qualifying for?',
  'How can I raise my science GPA?',
];

function loadHistory(): ChatMessage[] {
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function AIAdvisorWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo?.({ top: scrollRef.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => () => abortRef.current?.abort(), []);

  function toggle() {
    // History is read on open, not during render, to keep server and client markup equal.
    if (!open && messages.length === 0) setMessages(loadHistory());
    setOpen((prev) => !prev);
  }

  function remember(next: ChatMessage[]) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next.slice(-20)));
    } catch {
      // Storage can be unavailable in private browsing; the chat still works.
    }
  }

  function clearChat() {
    abortRef.current?.abort();
    setMessages([]);
    setError(null);
    remember([]);
  }

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;

    const history: ChatMessage[] = [...messages, { role: 'user', content: question }];
    setMessages(history);
    setInput('');
    setError(null);
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;
    let reply = '';

    try {
      const response = await fetch('/api/ai/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Something went wrong');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: 'assistant', content: reply }]);
      }
      remember([...history, { role: 'assistant', content: reply }]);
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err instanceof Error ? err.message : 'Failed to get a response');
      }
    } finally {
      setLoading(false);
    }
  }

  const waiting = loading && messages[messages.length - 1]?.role === 'user';

  return (
    <div className={styles.widget}>
      {open && (
        <div className={styles.panel} role="dialog" aria-label="AI Academic Advisor">
          <div className={styles.panelHeader}>
            <span className={styles.panelTitle}>
              <Sparkles size={16} aria-hidden="true" />
              AI Academic Advisor
            </span>
            <span className={styles.headerActions}>
              {messages.length > 0 && (
                <button type="button" className={styles.closeButton} onClick={clearChat} aria-label="Clear chat">
                  <Trash2 size={16} />
                </button>
              )}
              <button type="button" className={styles.closeButton} onClick={() => setOpen(false)} aria-label="Close advisor chat">
                <X size={18} />
              </button>
            </span>
          </div>

          <div className={styles.messages} ref={scrollRef} aria-live="polite">
            <div className={styles.messageAssistant}>{WELCOME}</div>
            {messages.map((m, i) =>
              m.role === 'user' ? (
                <div key={i} className={styles.messageUser}>{m.content}</div>
              ) : (
                <div key={i} className={styles.messageAssistant}>
                  <MiniMarkdown text={m.content} />
                </div>
              )
            )}
            {waiting && <div className={styles.messageAssistant}>Thinking…</div>}
            {messages.length === 0 && (
              <div className={styles.suggestions}>
                {SUGGESTIONS.map((suggestion) => (
                  <button key={suggestion} type="button" className={styles.suggestion} onClick={() => send(suggestion)}>
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          {error && <div className={styles.errorBanner} role="alert">{error}</div>}

          <form
            className={styles.inputRow}
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              className={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about your GPA or eligibility…"
              aria-label="Your question"
              maxLength={1000}
            />
            {loading ? (
              <button type="button" className={styles.sendButton} onClick={() => abortRef.current?.abort()} aria-label="Stop">
                <Square size={16} />
              </button>
            ) : (
              <button type="submit" className={styles.sendButton} disabled={!input.trim()} aria-label="Send">
                <ArrowUp size={18} />
              </button>
            )}
          </form>
          <p className={styles.disclaimer}>AI can make mistakes. Confirm requirements with the program.</p>
        </div>
      )}

      <button
        type="button"
        className={styles.toggleButton}
        onClick={toggle}
        aria-label={open ? 'Close AI advisor' : 'Open AI advisor'}
        aria-expanded={open}
      >
        {open ? <X size={22} /> : <Sparkles size={22} />}
      </button>
    </div>
  );
}
