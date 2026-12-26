'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeftRight,
  ArrowUp,
  BookOpen,
  Briefcase,
  Building2,
  CircleHelp,
  Code,
  CornerDownLeft,
  FileText,
  GraduationCap,
  Landmark,
  LifeBuoy,
  MessageCircleQuestion,
  Microscope,
  Plus,
  RotateCcw,
  Scale,
  Search,
  Server,
  Smartphone,
  Stethoscope,
  Tag,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@doctiling/ui/cn';
import { useLandingHost } from '../host';
import { buildSearchIndex, highlight, searchEntries, snippet, tokens, type SearchEntry, type SearchKind, type TextPart } from '../search';
import { MOBILE_APP_ID } from '../apps';
import { LANDING_EVENTS } from '../analytics';
import { useCasePath } from '../routes';
import type { UseCaseSlug } from '../use-cases';
import { SELF_HOST_HASH } from './TiersSection';
import { useSupportChat } from './use-support-chat';
import { SupportAnswer, splitFollowups } from './SupportAnswer';

// The home is one prompt bar (doctiling-landing#43). "Nueva base" and "Soporte" hand the
// text over to the studio (`?new=` / `?help=`, through sign-in or sign-up when needed); the
// studio does the work and pays for it. "Buscar" never leaves the page: a lexical search
// over the landing's own copy. With a host `supportChat` (doctiling-web#544), Soporte answers
// in place through the support base's public chat.

export type ComposerMode = 'new' | 'search' | 'support';

const MODES: { key: ComposerMode; Icon: typeof Search }[] = [
  { key: 'search', Icon: Search },
  { key: 'support', Icon: MessageCircleQuestion },
];

const KIND_ICONS: Record<SearchKind, LucideIcon> = {
  page: FileText,
  guide: BookOpen,
  useCase: Briefcase,
  compare: ArrowLeftRight,
  faq: CircleHelp,
  app: Smartphone,
  academy: GraduationCap,
};

const USE_CASE_ICONS: Record<UseCaseSlug, LucideIcon> = {
  legal: Scale,
  consulting: Briefcase,
  healthcare: Stethoscope,
  finance: Landmark,
  research: Microscope,
  'engineering-teams': Code,
};
const ICON_BY_PATH = new Map<string, LucideIcon>(
  Object.entries(USE_CASE_ICONS).map(([slug, Icon]) => [useCasePath(slug as UseCaseSlug), Icon]),
);
const iconFor = (entry: SearchEntry): LucideIcon => ICON_BY_PATH.get(entry.path) ?? KIND_ICONS[entry.kind];

/** Matched words in bold; `mark` would bring the browser's yellow. */
function Marked({ parts }: { parts: TextPart[] }) {
  return (
    <>
      {parts.map((p, i) => (p.hit ? <strong key={i} className="font-semibold text-accent">{p.text}</strong> : p.text))}
    </>
  );
}

const NAME_MAX = 120;
const QUESTION_MAX = 500;

/** `base` plus one query parameter, whether `base` already has a query or not. */
export function withQuery(base: string, key: string, value: string): string {
  return `${base}${base.includes('?') ? '&' : '?'}${key}=${encodeURIComponent(value)}`;
}

/** `onChattingChange`: the page hides its hero while a support conversation is open. */
export function HomeComposer({ onChattingChange }: { onChattingChange?: (chatting: boolean) => void } = {}) {
  const { t, locale, href, supportChat, recaptchaSiteKey, monthPrices, academyUrl, track } = useLandingHost();
  // The captcha script loads only where Soporte can answer in place.
  const chat = useSupportChat({
    endpoint: supportChat?.endpoint ?? '',
    siteKey: supportChat ? recaptchaSiteKey : undefined,
    locale,
    t,
  });
  const [mode, setMode] = useState<ComposerMode>('search');
  const [text, setText] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const index = useMemo(() => buildSearchIndex(locale, monthPrices, { academyUrl }), [locale, monthPrices, academyUrl]);
  const query = text.trim();
  const hits = useMemo(() => (mode === 'search' ? searchEntries(index, query) : []), [index, mode, query]);
  const entryHref = (e: SearchEntry) => e.url ?? (e.route ? href(e.route) : `/${locale}/${e.path}`);
  const openAcademy = (e: SearchEntry) => {
    if (e.kind === 'academy') track(LANDING_EVENTS.academyClick, { placement: 'search' });
  };
  // Before anything is typed, search offers the use cases: the questions most visitors come with.
  const suggested = useMemo(() => index.filter((e) => e.kind === 'useCase'), [index]);

  // ⌘K / Ctrl+K: back to search from anywhere on the page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMode('search');
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const pick = (next: ComposerMode) => {
    setMode(next);
    setActive(0);
    inputRef.current?.focus();
  };

  const target = (): string | null => {
    if (mode === 'search') return hits[active] ? entryHref(hits[active]) : null;
    if (!query) return null;
    if (mode === 'new') return withQuery(href('app'), 'new', query.slice(0, NAME_MAX));
    // `send=1`: the person already asked here, so the studio sends it on arrival (doctiling-web#542).
    return `${withQuery(href('app'), 'help', query.slice(0, QUESTION_MAX))}&send=1`;
  };
  const inPlace = mode === 'support' && Boolean(supportChat);
  const destination = inPlace ? null : target();
  const canSubmit = inPlace ? query.length > 0 && !chat.waiting : Boolean(destination);
  const lastQuestion = [...chat.thread].reverse().find((turn) => turn.role === 'user')?.text ?? '';

  const submit = () => {
    if (inPlace) {
      if (!canSubmit) return;
      setText('');
      void chat.ask(query.slice(0, QUESTION_MAX));
      return;
    }
    if (!destination) return;
    if (mode === 'search') openAcademy(hits[active]);
    window.location.assign(destination);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (mode === 'search' && step && hits.length > 0) {
      e.preventDefault();
      setActive((i) => (i + step + hits.length) % hits.length);
    } else if (mode === 'search' && e.key === 'Escape' && text) {
      e.preventDefault();
      setText('');
      setActive(0);
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  // Arrow keys can move past the fold of the list: keep the active result in sight.
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView?.({ block: 'nearest' });
  }, [active]);

  const showEmpty = mode === 'search' && tokens(query).length > 0 && hits.length === 0;
  const RunIcon = mode === 'search' ? CornerDownLeft : ArrowUp;

  const chatting = mode === 'support' && chat.thread.length > 0;
  useEffect(() => onChattingChange?.(chatting), [chatting, onChattingChange]);
  const docHref = (id: string) => (supportChat?.docsUrl ? withQuery(supportChat.docsUrl, 'doc', id) : null);
  const studioHelp = (q: string) => `${withQuery(href('app'), 'help', q.slice(0, QUESTION_MAX))}&send=1`;

  // The conversation follows the newest answer, unless the visitor scrolled up to read.
  const endRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);
  const turns = chat.thread.length;
  const lastText = chat.thread[turns - 1]?.text.length ?? 0;
  // Scrolling up to read stops the follow; reaching the bottom again resumes it.
  useEffect(() => {
    if (!chatting) return;
    const onScroll = () => {
      const end = endRef.current?.getBoundingClientRect().bottom ?? 0;
      followRef.current = end - window.innerHeight < 240;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [chatting]);
  // A new question always brings the bottom into view; streamed text keeps it there while following.
  useEffect(() => {
    followRef.current = true;
  }, [turns]);
  useEffect(() => {
    if (!chatting || !followRef.current) return;
    const end = endRef.current?.getBoundingClientRect().bottom;
    if (end !== undefined) window.scrollTo({ top: Math.max(0, window.scrollY + end - window.innerHeight) });
  }, [chatting, turns, lastText, chat.waiting]);

  const composer = (
    <form
      className="landing-card p-3 sm:p-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <textarea
        ref={inputRef}
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        rows={chatting ? 1 : 2}
        maxLength={mode === 'new' ? NAME_MAX : QUESTION_MAX}
        aria-label={t('landing.home.inputLabel')}
        placeholder={t(`landing.home.placeholder.${mode}`)}
        className="w-full resize-none bg-transparent px-2 py-1.5 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground sm:text-lg"
      />
      {/* One row at every width: "Nueva base" is the + alone (its name stays for screen readers and the tooltip). */}
      <div className="mt-2 flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => pick('new')}
          aria-pressed={mode === 'new'}
          aria-label={t('landing.home.modes.new')}
          title={t('landing.home.modes.new')}
          className={cn(
            'inline-flex size-10 shrink-0 items-center justify-center rounded-full border transition-colors',
            mode === 'new' ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-foreground/30',
          )}
        >
          <Plus className="size-5" aria-hidden="true" />
        </button>
        <div role="group" aria-label={t('landing.home.modesLabel')} className="inline-flex gap-0.5 rounded-full border border-border p-0.5">
          {MODES.map(({ key, Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => pick(key)}
              aria-pressed={mode === key}
              className={cn(
                'inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-sm font-medium transition-colors min-[400px]:px-3 sm:gap-2 sm:px-3.5',
                mode === key ? 'bg-primary text-primary-foreground' : 'text-foreground/75 hover:text-foreground',
              )}
            >
              <Icon className="hidden size-4 min-[400px]:block" aria-hidden="true" />
              {t(`landing.home.modes.${key}`)}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={!canSubmit}
          aria-label={t(`landing.home.run.${mode}`)}
          title={t(`landing.home.run.${mode}`)}
          className="ml-auto inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground transition-opacity disabled:opacity-40 sm:size-11"
        >
          <RunIcon className="size-5" aria-hidden="true" />
        </button>
      </div>
    </form>
  );

  if (chatting) {
    return (
      <div className="w-full" data-testid="home-support-thread">
        <div className="mb-6 flex items-center justify-between gap-3 border-b border-border pb-3">
          <span className="inline-flex items-center gap-2 whitespace-nowrap font-display text-base sm:text-lg">
            <LifeBuoy className="size-5 text-primary" aria-hidden="true" />
            {t('landing.home.support.title')}
          </span>
          <button
            type="button"
            onClick={chat.clear}
            aria-label={t('landing.home.support.newChat')}
            className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t('landing.home.support.newChat')}</span>
          </button>
        </div>
        <ol className="mb-6 flex flex-col gap-6" aria-live="polite">
          {chat.thread.map((turn, i) => {
            const last = i === chat.thread.length - 1;
            if (turn.role === 'user') {
              return (
                <li key={i} className="flex justify-end">
                  <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[15px] leading-relaxed text-accent-foreground">
                    {turn.text}
                  </p>
                </li>
              );
            }
            return (
              <li key={i} className="flex gap-3">
                <span className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <LifeBuoy className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 text-[15px] leading-relaxed text-foreground">
                  {turn.text ? (
                    turn.failed ? (
                      <p className="text-muted-foreground">{turn.text}</p>
                    ) : (
                      <SupportAnswer
                        text={splitFollowups(turn.text).text.replace(/<\/?[a-z]*$/i, '')}
                        hrefFor={docHref}
                        fallback={t('landing.home.support.source')}
                      />
                    )
                  ) : (
                    <p className="inline-flex items-center gap-2 text-muted-foreground">
                      <span className="flex gap-1" aria-hidden="true">
                        <span className="size-1.5 animate-pulse rounded-full bg-primary" />
                        <span className="size-1.5 animate-pulse rounded-full bg-primary [animation-delay:150ms]" />
                        <span className="size-1.5 animate-pulse rounded-full bg-primary [animation-delay:300ms]" />
                      </span>
                      {t('landing.home.support.waiting')}
                    </p>
                  )}
                  {last && !chat.waiting && !turn.failed && splitFollowups(turn.text).followups.length > 0 && (
                    <div className="mt-4 flex flex-col items-start gap-2" data-testid="home-support-followups">
                      <span className="text-xs font-medium text-muted-foreground">{t('landing.home.support.followups')}</span>
                      {splitFollowups(turn.text).followups.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void chat.ask(q)}
                          className="inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-left text-sm text-foreground transition-colors hover:border-primary hover:bg-primary/5"
                        >
                          <CornerDownLeft className="size-3.5 shrink-0 rotate-180 text-primary" aria-hidden="true" />
                          <span className="min-w-0">{q}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {last && !chat.waiting && lastQuestion && (
                    <a
                      href={studioHelp(lastQuestion)}
                      className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
                    >
                      {t('landing.home.support.continue')} →
                    </a>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <div ref={endRef} className="h-[calc(12rem+env(safe-area-inset-bottom,0px))] sm:h-44" aria-hidden="true" />
        {/* The bar stays at the bottom of the window while the conversation scrolls behind it. */}
        {/* The phone's home bar and rounded corners stay clear: the safe area pads the bottom. */}
        <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-background via-background/95 to-transparent px-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-8 sm:px-6">
          <div className="mx-auto max-w-4xl">{composer}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {composer}
      <p role="status" className="sr-only">
        {hits.length > 0 ? t('landing.home.results', { n: hits.length }) : ''}
      </p>
      {hits.length > 0 ? (
        <ul
          ref={listRef}
          className="landing-card mt-2 flex max-h-[22rem] flex-col gap-0.5 overflow-y-auto p-1.5"
          data-testid="home-search-results"
        >
          {hits.map((hit, i) => {
            const Icon = iconFor(hit);
            return (
              <li key={hit.path}>
                <Link
                  href={entryHref(hit)}
                  onClick={() => openAcademy(hit)}
                  onMouseEnter={() => setActive(i)}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                    i === active ? 'bg-primary/10' : 'hover:bg-primary/5',
                  )}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-accent">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-foreground">
                      <Marked parts={highlight(hit.title, query)} />
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      <Marked parts={snippet(hit.body, query)} />
                    </span>
                  </span>
                  <span className="hidden shrink-0 text-[11px] text-muted-foreground sm:inline">
                    {t(`landing.home.kinds.${hit.kind}`)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : mode === 'search' && !query ? (
        <div className="landing-card mt-2 p-1.5" data-testid="home-search-suggested">
          <p className="px-3 pb-1 pt-2 text-xs font-medium text-muted-foreground">{t('landing.home.suggested')}</p>
          <ul className="grid grid-cols-1 gap-0.5 sm:grid-cols-2">
            {suggested.map((entry) => {
              const Icon = iconFor(entry);
              return (
                <li key={entry.path} className="min-w-0">
                  <Link
                    href={entryHref(entry)}
                    className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-primary/5"
                  >
                    <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">{entry.title}</span>
                      <span className="block truncate text-xs text-muted-foreground">{entry.body}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <p className="mt-3 text-center text-sm text-muted-foreground">{t(`landing.home.hint.${mode}`)}</p>
      )}
      {showEmpty && (
        <p className="mt-3 text-center text-sm text-muted-foreground">
          <button type="button" onClick={() => pick('support')} className="underline-offset-4 hover:text-foreground hover:underline">
            {t('landing.home.empty', { q: query })}
          </button>
        </p>
      )}
    </div>
  );
}

/** The doors under the composer: the pages a company or a buyer looks for first. */
export function HomeDoors() {
  const { t, locale } = useLandingHost();
  const doors = [
    { href: `/${locale}/enterprise`, Icon: Building2, label: t('landing.home.pills.enterprise') },
    { href: `/${locale}/pricing`, Icon: Tag, label: t('landing.home.pills.pricing') },
    { href: `/${locale}/pricing${SELF_HOST_HASH}`, Icon: Server, label: t('landing.home.pills.selfHost') },
    { href: `/${locale}/verticals`, Icon: BookOpen, label: t('landing.home.pills.guides') },
    { href: `/${locale}/landing#${MOBILE_APP_ID}`, Icon: Smartphone, label: t('landing.home.pills.app') },
  ];
  return (
    <nav aria-label={t('landing.home.pills.enterprise')} className="flex flex-wrap justify-center gap-3">
      {doors.map(({ href, Icon, label }) => (
        <Link
          key={href}
          href={href}
          className="inline-flex h-12 items-center gap-2.5 rounded-full border border-border bg-card px-5 text-sm font-medium transition-colors hover:border-primary sm:h-[3.25rem] sm:px-6 sm:text-base"
        >
          <Icon className="size-[1.1rem] text-primary" aria-hidden="true" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
