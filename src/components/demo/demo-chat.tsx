'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, isTextUIPart, type UIMessage } from 'ai';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DemoMessage } from '@/components/demo/demo-message';

const DEMO_REQUEST_URL = '[LINK TO SITE HERE]';

const SUGGESTED_PROMPTS = ['Give me a TLDR', 'How does Europe compare to North America?'];

function isWaitingForText(messages: UIMessage[]): boolean {
  const last = messages[messages.length - 1];
  if (!last || last.role !== 'assistant') return true;
  const parts = last.parts ?? [];
  const lastPart = parts[parts.length - 1];
  return !(lastPart && lastPart.type === 'text' && lastPart.text.trim().length > 0);
}

function lastUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role === 'user') {
      return (messages[i].parts ?? []).filter(isTextUIPart).map((p) => p.text).join(' ');
    }
  }
  return '';
}

/** Pick a demo nudge that matches what the visitor just asked about. */
function tailoredCta(question: string): { line: string; button: string } {
  const q = question.toLowerCase();
  const story = /(customer|case stud|story|help)/;
  if (story.test(q))
    return { line: 'Want results like this for your organisation?', button: 'See how [COMPANY NAME] could help you' };
  if (/(europe|north america|apac|asia|south america|region|compare|vs|versus|country)/.test(q))
    return { line: 'Curious how your programme compares to your region?', button: 'Benchmark your speak-up data' };
  if (/(anonym|retaliat|hotline|web|intake|channel|report)/.test(q))
    return { line: 'Want to make speaking up easier and safer for your people?', button: 'See [COMPANY NAME] speak-up tools' };
  if (/(clos|days|investigat|case|substantiat|outcome)/.test(q))
    return { line: 'Want to close cases faster with clearer outcomes?', button: 'See [COMPANY NAME] case management' };
  if (/(tldr|summary|summar|key finding|overview)/.test(q))
    return { line: 'Want to see these benchmarks against your own data?', button: 'Book a benchmark walkthrough' };
  return { line: 'Want to see how this applies to your organisation?', button: 'Request a demo' };
}

function Composer({
  input,
  setInput,
  onSubmit,
  disabled,
  autoFocus,
}: {
  input: string;
  setInput: (v: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (autoFocus) ref.current?.focus({ preventScroll: true });
  }, [autoFocus]);
  return (
    <form onSubmit={onSubmit} className="relative">
      <textarea
        ref={ref}
        rows={3}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }
        }}
        placeholder="Ask a question..."
        aria-label="Ask a question"
        className="w-full resize-none rounded-lg border border-[#003057]/30 bg-white px-3 py-2.5 pr-12 text-sm text-neutral-800 caret-[#003057] placeholder:text-neutral-400 focus:border-[#003057] focus:outline-none focus:ring-2 focus:ring-[#003057]/20"
      />
      <button
        type="submit"
        disabled={disabled || !input.trim()}
        aria-label="Send"
        className="absolute right-2.5 bottom-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#003057] text-white transition-opacity hover:bg-[#004578] disabled:opacity-25"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </button>
    </form>
  );
}

export function DemoChat() {
  const [input, setInput] = useState('');
  const [isMinimised, setIsMinimised] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const transport = useMemo(() => new DefaultChatTransport({ api: '/api/chat/demo' }), []);
  const { messages, sendMessage, status, error } = useChat({ transport });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, status]);

  const send = (text: string) => {
    if (!text.trim()) return;
    sendMessage({ text });
    setInput('');
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    send(input);
  };

  const isLoading = status === 'submitted' || status === 'streaming';
  const showLoader = isLoading && isWaitingForText(messages);
  const hasChat = messages.length > 0;
  const showDemoCTA = status === 'ready' && messages.length >= 2 && messages[messages.length - 1]?.role === 'assistant';
  const cta = tailoredCta(lastUserText(messages));

  return (
    <div className="relative flex flex-col items-end">
      {/* Launcher (shown when minimised) */}
      <button
        type="button"
        onClick={() => setIsMinimised(false)}
        aria-label="Open [COMPANY NAME] Assistant"
        className={`absolute right-0 bottom-0 flex h-14 w-14 items-center justify-center rounded-full bg-[#003057] text-white shadow-2xl transition-all duration-300 ease-out hover:scale-105 ${
          isMinimised ? 'scale-100 opacity-100' : 'pointer-events-none scale-50 opacity-0'
        }`}
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M8 10h8M8 14h5m-9 6l2.6-2.6A2 2 0 018 17h9a3 3 0 003-3V7a3 3 0 00-3-3H7a3 3 0 00-3 3v13z"
          />
        </svg>
      </button>

      {/* Card */}
      <div
        className={`flex w-[600px] max-w-[calc(100vw-3rem)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-[#003057]/20 bg-white shadow-2xl transition-all duration-300 ease-out ${
          isMinimised ? 'pointer-events-none translate-y-4 scale-90 opacity-0' : 'translate-y-0 scale-100 opacity-100'
        }`}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between bg-[#003057] px-4 py-3">
          <div>
            <h3 className="text-sm font-semibold text-white">[COMPANY NAME] Assistant</h3>
            <p className="text-xs text-white/80">Powered by Sanity Context</p>
          </div>
          <button
            type="button"
            onClick={() => setIsMinimised(true)}
            aria-label="Minimise chat"
            className="rounded-full p-1.5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>

        {/* Intro (always visible, so nothing jumps) */}
        <p className="shrink-0 px-4 pt-4 pb-3 text-sm text-neutral-700">
          Hi, want help understanding this report? Ask me anything about [COMPANY NAME]'s data.
        </p>

        {/* Messages: grows smoothly from 0 once the chat starts */}
        <div
          className={`overflow-y-auto border-[#003057]/10 bg-[#003057]/[0.02] transition-[height] duration-500 ease-out ${
            hasChat ? 'h-[min(480px,calc(100vh-20rem))] border-y' : 'h-0'
          }`}
        >
          <div className="space-y-3 p-4">
            {messages.map((m) => (
              <DemoMessage key={m.id} message={m} />
            ))}
            {showLoader && (
              <div className="flex items-center gap-1.5 px-1 py-2">
                {[0, 0.2, 0.4].map((delay) => (
                  <div
                    key={delay}
                    className="h-2 w-2 animate-pulse rounded-full bg-[#003057]/70"
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </div>
            )}
            {error && (
              <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">Something went wrong. Please try again.</div>
            )}
            {showDemoCTA && (
              <div className="flex items-center justify-between gap-3 rounded-lg border border-[#003057]/15 bg-white px-3 py-2">
                <p className="text-xs text-neutral-600">{cta.line}</p>
                <a
                  href={DEMO_REQUEST_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block shrink-0 rounded-md bg-[#003057] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#004578]"
                >
                  {cta.button}
                </a>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Composer: same element throughout, never remounts */}
        <div className={`shrink-0 px-4 ${hasChat ? 'pt-3' : 'pt-0'} pb-3 transition-[padding] duration-500`}>
          <Composer input={input} setInput={setInput} onSubmit={handleSubmit} disabled={isLoading} autoFocus />
        </div>

        {/* Prompts: fold away smoothly once the chat starts */}
        <div
          className={`grid transition-all duration-500 ease-out ${
            hasChat ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
          }`}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-2 gap-2 px-4 pb-4">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  tabIndex={hasChat ? -1 : 0}
                  onClick={() => send(prompt)}
                  className="flex items-center justify-center rounded-lg border border-[#003057]/20 bg-[#003057]/5 px-3 py-1.5 text-center text-xs leading-snug text-[#003057] transition-colors hover:bg-[#003057]/10"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </div>
        {hasChat && <div className="h-1 shrink-0" />}
      </div>
    </div>
  );
}
