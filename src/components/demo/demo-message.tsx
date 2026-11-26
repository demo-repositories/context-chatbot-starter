import { isTextUIPart, type UIMessage } from 'ai';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

const NAVY = '#003057';

const assistantComponents: Components = {
  h1: ({ children }) => <h3 className="mt-3 mb-1.5 text-[13px] font-semibold text-[#003057] first:mt-0">{children}</h3>,
  h2: ({ children }) => <h3 className="mt-3 mb-1.5 text-[13px] font-semibold text-[#003057] first:mt-0">{children}</h3>,
  h3: ({ children }) => <h4 className="mt-3 mb-1 text-xs font-semibold uppercase tracking-wide text-[#003057]/80 first:mt-0">{children}</h4>,
  h4: ({ children }) => <h4 className="mt-3 mb-1 text-xs font-semibold uppercase tracking-wide text-[#003057]/80 first:mt-0">{children}</h4>,
  p: ({ children }) => <p className="mb-2 leading-relaxed last:mb-0">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-neutral-900">{children}</strong>,
  em: ({ children }) => <em className="text-neutral-500">{children}</em>,
  ul: ({ children }) => <ul className="mb-2 space-y-1 pl-4 last:mb-0 [&>li]:list-disc [&>li]:marker:text-[#003057]/50">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  hr: () => <hr className="my-3 border-[#003057]/10" />,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="font-medium text-[#0067b9] underline decoration-[#0067b9]/30 underline-offset-2 hover:decoration-[#0067b9]">
      {children}
    </a>
  ),
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto rounded-lg border border-[#003057]/15 bg-white">
      <table className="w-full border-collapse text-xs tabular-nums">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-[#003057] text-white">{children}</thead>,
  tbody: ({ children }) => <tbody className="divide-y divide-[#003057]/10">{children}</tbody>,
  tr: ({ children }) => <tr className="even:bg-[#003057]/[0.03]">{children}</tr>,
  th: ({ children }) => <th className="px-2.5 py-1.5 text-left font-semibold whitespace-nowrap first:pl-3">{children}</th>,
  td: ({ children }) => <td className="px-2.5 py-1.5 whitespace-nowrap text-neutral-700 first:pl-3 first:font-medium first:text-neutral-900">{children}</td>,
  code: ({ children }) => <code className="rounded bg-neutral-100 px-1 py-0.5 text-[11px]">{children}</code>,
};

/** Branded chat message: GFM tables, brand headings, compact spacing. */
export function DemoMessage({ message }: { message: UIMessage }) {
  const isUser = message.role === 'user';
  const parts = (message.parts ?? []).filter(isTextUIPart).filter((p) => p.text.trim());
  if (parts.length === 0) return null;

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm px-3.5 py-2 text-sm text-white" style={{ background: NAVY }}>
          {parts.map((p) => p.text).join('\n')}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div className="w-full max-w-[92%] rounded-2xl rounded-bl-sm border border-[#003057]/10 bg-white px-3.5 py-3 text-[13px] text-neutral-700 shadow-sm">
        {parts.map((part, i) => (
          <ReactMarkdown key={i} remarkPlugins={[remarkGfm]} components={assistantComponents}>
            {part.text}
          </ReactMarkdown>
        ))}
      </div>
    </div>
  );
}
