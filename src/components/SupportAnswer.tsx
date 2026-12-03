'use client';

import type { ReactNode } from 'react';

// A support answer as the agent writes it: short Markdown (paragraphs, lists, **bold**, links)
// with citations `[n] doc:<id> "Title"` (doctiling-web citation format). Citations become a link
// to the guide in the support wiki — or the bare title when there is no wiki — and the raw id
// never shows. Built from React elements, never from HTML strings.

/**
 * The agent closes an answer with suggested next questions: `<followups> → ¿…? → ¿…? </followups>`
 * (or one per line). They come out of the text as a list; while the block is still streaming
 * (no closing tag yet) it is hidden, never shown raw.
 */
export function splitFollowups(text: string): { text: string; followups: string[] } {
  const open = text.search(/<followups>/i);
  if (open < 0) return { text, followups: [] };
  const rest = text.slice(open + '<followups>'.length);
  const close = rest.search(/<\/followups>/i);
  const body = close < 0 ? '' : rest.slice(0, close);
  const after = close < 0 ? '' : rest.slice(close + '</followups>'.length);
  const followups = body
    .split(/→|\n/)
    .map((q) => q.replace(/^\s*(?:[-*•]|\d{1,2}[.)])\s+/, '').trim())
    .filter((q) => q.length > 2)
    .slice(0, 4);
  return { text: `${text.slice(0, open)}${after}`.trim(), followups };
}

const CITATION = /(?:\[\d{1,3}\]\s*)?\[{0,2}doc:([A-Za-z0-9_-]+)\]{0,2}(?:#[^\s"\]]+)?(?:\s+"([^"\n]+)")?/g;

export type CitationHref = (docId: string) => string | null;

/** Citations rewritten as Markdown links (or the bare title); the footnote numbers go. */
export function linkCitations(text: string, hrefFor: CitationHref, fallback: string): string {
  return text.replace(CITATION, (_m, id: string, title?: string) => {
    const label = (title ?? fallback).replace(/[[\]]/g, '');
    const href = hrefFor(id);
    return href ? `[${label}](${href})` : label;
  });
}

const INLINE = /\*\*([^*]+)\*\*|\[([^\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g;

function inline(text: string, key: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${key}-b${i}`}>{m[1]}</strong>);
    else
      out.push(
        <a
          key={`${key}-a${i}`}
          href={m[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-accent underline underline-offset-2 hover:no-underline"
        >
          {m[2]}
        </a>,
      );
    last = m.index! + m[0].length;
    i += 1;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const BULLET = /^\s*(?:[-*•]|\d{1,2}[.)])\s+/;

export function SupportAnswer({ text, hrefFor, fallback }: { text: string; hrefFor: CitationHref; fallback: string }) {
  const blocks = linkCitations(text, hrefFor, fallback)
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className="flex flex-col gap-3">
      {blocks.map((block, b) => {
        const lines = block.split('\n').filter((l) => l.trim());
        if (lines.every((l) => BULLET.test(l))) {
          const ordered = /^\s*\d/.test(lines[0]);
          const List = ordered ? 'ol' : 'ul';
          return (
            <List key={b} className={ordered ? 'list-decimal space-y-1 pl-5' : 'list-disc space-y-1 pl-5'}>
              {lines.map((l, i) => (
                <li key={i}>{inline(l.replace(BULLET, ''), `${b}-${i}`)}</li>
              ))}
            </List>
          );
        }
        const heading = /^#{1,4}\s+(.*)$/.exec(block);
        if (heading) return <p key={b} className="font-semibold">{inline(heading[1], `${b}`)}</p>;
        return <p key={b}>{inline(lines.join(' '), `${b}`)}</p>;
      })}
    </div>
  );
}
