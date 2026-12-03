'use client';

import { useCallback, useRef, useState } from 'react';
import { useRecaptchaV3 } from '@doctiling/ui/hooks/use-recaptcha-v3';
import type { TranslateFn } from '../i18n';
import { splitFollowups } from './SupportAnswer';

// The home's Soporte in place (doctiling-web#544): one question at a time to the support base's
// public chat (doctiling-web spec 074). The browser keeps the history and a visitor id; the
// chat applies its own captcha, per-visitor limits and the owner's budget.

export interface SupportTurn {
  role: 'user' | 'agent';
  text: string;
  failed?: boolean;
}

/** What the public chat streams (a subset of the agent's events). */
interface ChatEvent {
  status?: string;
  analysisChunk?: string;
  rewindBy?: number;
}

const VISITOR_KEY = 'doctiling.support.visitor';
/** The turns sent back as context; the chat trims further on its side. */
const HISTORY_TURNS = 6;

function visitorId(): string {
  const fresh = () =>
    (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9]/g, '').slice(0, 32);
  try {
    const kept = window.localStorage.getItem(VISITOR_KEY);
    if (kept && /^[A-Za-z0-9_-]{8,64}$/.test(kept)) return kept;
    const id = fresh();
    window.localStorage.setItem(VISITOR_KEY, id);
    return id;
  } catch {
    return fresh();
  }
}

/** Applies one streamed event to the answer so far. */
export function applyEvent(text: string, event: ChatEvent): string {
  if (event.status === 'Streaming' && event.analysisChunk) return text + event.analysisChunk;
  if (event.status === 'Rewind' && event.rewindBy) return text.slice(0, Math.max(0, text.length - event.rewindBy));
  return text;
}

export function useSupportChat({
  endpoint,
  siteKey,
  locale,
  t,
}: {
  endpoint: string;
  siteKey: string | undefined;
  locale: string;
  t: TranslateFn;
}) {
  const [thread, setThread] = useState<SupportTurn[]>([]);
  const [waiting, setWaiting] = useState(false);
  const threadRef = useRef<SupportTurn[]>([]);
  const { execute } = useRecaptchaV3(siteKey);

  const update = useCallback((turns: SupportTurn[]) => {
    threadRef.current = turns;
    setThread(turns);
  }, []);

  const ask = useCallback(
    async (question: string) => {
      const before = threadRef.current.filter((turn) => !turn.failed);
      const history = before
        .slice(-HISTORY_TURNS)
        .map((turn) => ({ role: turn.role, content: turn.role === 'agent' ? splitFollowups(turn.text).text : turn.text }));
      const asked: SupportTurn[] = [...threadRef.current, { role: 'user', text: question }];
      update([...asked, { role: 'agent', text: '' }]);
      setWaiting(true);
      const fail = (key: string, partial = '') =>
        update([...asked, { role: 'agent', text: partial || t(`landing.home.support.${key}`), failed: !partial }]);
      try {
        const recaptchaToken = (await execute('public_chat')) ?? undefined;
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ query: question, history, visitorId: visitorId(), recaptchaToken, locale }),
        });
        if (!res.ok || !res.body) {
          fail(res.status === 429 ? 'rateLimited' : res.status === 403 ? 'humanCheck' : 'failed');
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let answer = '';
        let errored = false;
        for (;;) {
          const { value, done } = await reader.read();
          if (value) buffer += decoder.decode(value, { stream: !done });
          const lines = buffer.split('\n');
          buffer = done ? '' : (lines.pop() ?? '');
          for (const line of lines) {
            if (!line.trim()) continue;
            let event: ChatEvent;
            try {
              event = JSON.parse(line) as ChatEvent;
            } catch {
              continue;
            }
            if (event.status === 'Error') errored = true;
            answer = applyEvent(answer, event);
            update([...asked, { role: 'agent', text: answer }]);
          }
          if (done) break;
        }
        if (!answer.trim()) fail('failed');
        else if (errored) update([...asked, { role: 'agent', text: answer }]);
      } catch {
        fail('failed');
      } finally {
        setWaiting(false);
      }
    },
    [endpoint, execute, locale, t, update],
  );

  return { thread, waiting, ask, clear: () => update([]) };
}
