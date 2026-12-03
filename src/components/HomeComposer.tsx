'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUp, BookOpen, Building2, CornerDownLeft, LifeBuoy, Plus, Search, Server, Tag } from 'lucide-react';
import { cn } from '@doctiling/ui/cn';
import { useLandingHost } from '../host';
import { buildSearchIndex, searchEntries, tokens } from '../search';
import { SELF_HOST_HASH } from './TiersSection';
import { useSupportChat } from './use-support-chat';

// The home is one prompt bar (doctiling-landing#43). "Nueva base" and "Soporte" hand the
// text over to the studio (`?new=` / `?help=`, through sign-in or sign-up when needed); the
// studio does the work and pays for it. "Buscar" never leaves the page: a lexical search
// over the landing's own copy. With a host `supportChat` (doctiling-web#544), Soporte answers
// in place through the support base's public chat.

export type ComposerMode = 'new' | 'search' | 'support';

const MODES: { key: ComposerMode; Icon: typeof Search }[] = [
  { key: 'search', Icon: Search },
  { key: 'support', Icon: LifeBuoy },
];

const NAME_MAX = 120;
const QUESTION_MAX = 500;

/** `base` plus one query parameter, whether `base` already has a query or not. */
export function withQuery(base: string, key: string, value: string): string {
  return `${base}${base.includes('?') ? '&' : '?'}${key}=${encodeURIComponent(value)}`;
}

export function HomeComposer() {
  const { t, locale, href, supportChat, recaptchaSiteKey } = useLandingHost();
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

  const index = useMemo(() => buildSearchIndex(locale), [locale]);
  const query = text.trim();
  const hits = useMemo(() => (mode === 'search' ? searchEntries(index, query) : []), [index, mode, query]);
  const pageHref = (path: string) => `/${locale}/${path}`;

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
    if (mode === 'search') return hits[active] ? pageHref(hits[active].path) : null;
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
    if (destination) window.location.assign(destination);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (mode === 'search' && step && hits.length > 0) {
      e.preventDefault();
      setActive((i) => (i + step + hits.length) % hits.length);
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const showEmpty = mode === 'search' && tokens(query).length > 0 && hits.length === 0;
  const RunIcon = mode === 'search' ? CornerDownLeft : ArrowUp;

  return (
    <div className="w-full">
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
          rows={2}
          maxLength={mode === 'new' ? NAME_MAX : QUESTION_MAX}
          aria-label={t('landing.home.inputLabel')}
          placeholder={t(`landing.home.placeholder.${mode}`)}
          className="w-full resize-none bg-transparent px-2 py-1.5 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground sm:text-lg"
        />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => pick('new')}
            aria-pressed={mode === 'new'}
            className={cn(
              'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors',
              mode === 'new' ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card hover:border-foreground/30',
            )}
          >
            <Plus className="size-4" aria-hidden="true" />
            {t('landing.home.modes.new')}
          </button>
          <div role="group" aria-label={t('landing.home.modesLabel')} className="inline-flex gap-0.5 rounded-full border border-border p-0.5">
            {MODES.map(({ key, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => pick(key)}
                aria-pressed={mode === key}
                className={cn(
                  'inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm font-medium transition-colors',
                  mode === key ? 'bg-primary text-primary-foreground' : 'text-foreground/75 hover:text-foreground',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {t(`landing.home.modes.${key}`)}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={!canSubmit}
            aria-label={t(`landing.home.run.${mode}`)}
            title={t(`landing.home.run.${mode}`)}
            className="ml-auto inline-flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground transition-opacity disabled:opacity-40"
          >
            <RunIcon className="size-5" aria-hidden="true" />
          </button>
        </div>
      </form>

      <p className="mt-3 text-center text-sm text-muted-foreground">{t(`landing.home.hint.${mode}`)}</p>

      {mode === 'support' && chat.thread.length > 0 && (
        <div className="mt-5 flex flex-col gap-3" data-testid="home-support-thread" aria-live="polite">
          {chat.thread.map((turn, i) => (
            <div
              key={i}
              className={cn(
                'max-w-[92%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed',
                turn.role === 'user'
                  ? 'self-end bg-primary/10 text-foreground'
                  : cn('self-start border border-border bg-card text-foreground', turn.failed && 'text-muted-foreground'),
              )}
            >
              {turn.text || (chat.waiting && i === chat.thread.length - 1 ? t('landing.home.support.waiting') : '')}
            </div>
          ))}
          {!chat.waiting && lastQuestion && (
            <a
              href={`${withQuery(href('app'), 'help', lastQuestion.slice(0, QUESTION_MAX))}&send=1`}
              className="self-start text-sm font-medium text-accent underline-offset-4 hover:underline"
            >
              {t('landing.home.support.continue')} →
            </a>
          )}
        </div>
      )}

      {hits.length > 0 && (
        <ul className="mt-4 flex flex-col gap-1" data-testid="home-search-results">
          {hits.map((hit, i) => (
            <li key={hit.path}>
              <Link
                href={pageHref(hit.path)}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  'block rounded-xl border px-4 py-3 transition-colors',
                  i === active ? 'border-border bg-card' : 'border-transparent hover:bg-card',
                )}
              >
                <span className="text-xs font-medium text-accent">{t(`landing.home.kinds.${hit.kind}`)}</span>
                <span className="mt-0.5 block font-medium text-foreground">{hit.title}</span>
                <span className="mt-0.5 line-clamp-2 block text-sm text-muted-foreground">{hit.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {showEmpty && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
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
