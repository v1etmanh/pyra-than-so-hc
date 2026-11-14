'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { del, get, set } from 'idb-keyval';
import { generateUUID } from '@/lib/uuid';
import type {
  DrawnTarotCard,
  TarotLocale,
  TarotPhase,
  TarotSession
} from '@/lib/tarot/types';
import { drawCardsForSpread } from '@/lib/tarot/draw';
import { getTarotSpread } from '@/lib/tarot/spreads';
import { getTarotCardRevealKey, normalizeTarotRevealKeys } from '@/lib/tarot/presentation';

const TAROT_STORE_KEY = 'numina-tarot-readings-v1';
const TAROT_ACTIVE_KEY = 'numina-tarot-active-v1';
const MAX_SESSIONS = 50;

interface UseTarotReadingReturn {
  sessions: TarotSession[];
  currentSession: TarotSession | null;
  activeSessionId: string | null;
  phase: TarotPhase;
  error: string | null;
  isRunning: boolean;
  isHydrated: boolean;
  startReading: (question: string, spreadId: string) => void;
  revealCard: (card: DrawnTarotCard) => void;
  newReading: () => void;
  switchSession: (id: string) => void;
  deleteSession: (id: string) => void;
  clearHistory: () => void;
}

function normalizeStoredSession(session: TarotSession): TarotSession {
  const stored = session as TarotSession & { revealedCardKeys?: unknown };
  const drawnCards = Array.isArray(stored.drawnCards) ? stored.drawnCards : [];

  return {
    ...stored,
    drawnCards,
    revealedCardKeys: normalizeTarotRevealKeys(drawnCards, stored.revealedCardKeys, true)
  };
}

export function useTarotReading(locale: TarotLocale): UseTarotReadingReturn {
  const [sessions, setSessions] = useState<TarotSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [phase, setPhase] = useState<TarotPhase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const currentSession = useMemo(
    () => sessions.find((session) => session.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );
  const isRunning = phase === 'drawing' || phase === 'revealing';

  const persist = useCallback((next: TarotSession[]) => {
    void set(TAROT_STORE_KEY, next).catch((persistError) => {
      console.error('[Tarot] Could not save reading history', persistError);
    });
  }, []);

  const patchSession = useCallback((
    id: string,
    updater: (session: TarotSession) => TarotSession
  ) => {
    setSessions((previous) => {
      let changed = false;
      const next = previous.map((session) => {
        if (session.id !== id) return session;
        const updated = updater(session);
        if (updated === session) return session;
        changed = true;
        return { ...updated, updatedAt: new Date().toISOString() };
      });
      if (!changed) return previous;
      persist(next);
      return next;
    });
  }, [persist]);

  useEffect(() => {
    let mounted = true;
    Promise.all([get<TarotSession[]>(TAROT_STORE_KEY), get<string>(TAROT_ACTIVE_KEY)])
      .then(([storedSessions, storedActive]) => {
        if (!mounted) return;
        const validSessions = Array.isArray(storedSessions)
          ? storedSessions
            .filter((session) => session && typeof session.id === 'string')
            .slice(0, MAX_SESSIONS)
            .map(normalizeStoredSession)
          : [];
        setSessions(validSessions);
        if (validSessions.length > 0) void set(TAROT_STORE_KEY, validSessions).catch(console.error);
        const nextActive = storedActive && validSessions.some((session) => session.id === storedActive)
          ? storedActive
          : validSessions[0]?.id ?? null;
        setActiveSessionId(nextActive);
        setPhase(nextActive ? 'ready' : 'idle');
      })
      .catch((loadError) => console.error('[Tarot] Could not load reading history', loadError))
      .finally(() => {
        if (mounted) setIsHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (activeSessionId) void set(TAROT_ACTIVE_KEY, activeSessionId).catch(console.error);
  }, [activeSessionId]);

  const startReading = useCallback((question: string, spreadId: string) => {
    const trimmed = question.trim();
    if (isRunning) return;
    const spread = getTarotSpread(spreadId);
    if (!spread) {
      setError(locale === 'vi' ? 'Không tìm thấy kiểu trải bài.' : 'Unknown spread.');
      setPhase('error');
      return;
    }

    setError(null);
    setPhase('drawing');

    let drawnCards: DrawnTarotCard[];
    try {
      drawnCards = drawCardsForSpread(spread);
    } catch (drawError) {
      const message = drawError instanceof Error ? drawError.message : (locale === 'vi' ? 'Không thể rút bài.' : 'Could not draw cards.');
      setError(message);
      setPhase('error');
      return;
    }

    const id = generateUUID();
    const now = new Date().toISOString();
    const session: TarotSession = {
      id,
      title: trimmed.length > 48 ? `${trimmed.slice(0, 48)}…` : trimmed,
      question: trimmed,
      spreadId,
      spread,
      drawnCards,
      revealedCardKeys: [],
      locale,
      createdAt: now,
      updatedAt: now
    };
    setSessions((previous) => {
      const next = [session, ...previous].slice(0, MAX_SESSIONS);
      persist(next);
      return next;
    });
    setActiveSessionId(id);
    setPhase('revealing');
  }, [isRunning, locale, persist]);

  const revealCard = useCallback((card: DrawnTarotCard) => {
    const session = currentSession;
    if (!session) return;
    const key = getTarotCardRevealKey(card);
    patchSession(session.id, (current) => {
      if (!current.drawnCards.some((drawn) => getTarotCardRevealKey(drawn) === key)) return current;
      const revealedCardKeys = current.revealedCardKeys ?? [];
      if (revealedCardKeys.includes(key)) return current;
      const nextRevealed = [...revealedCardKeys, key];
      if (nextRevealed.length === current.drawnCards.length) setPhase('ready');
      return { ...current, revealedCardKeys: nextRevealed };
    });
  }, [currentSession, patchSession]);

  const newReading = useCallback(() => {
    setActiveSessionId(null);
    setError(null);
    setPhase('idle');
    void del(TAROT_ACTIVE_KEY).catch(console.error);
  }, []);

  const switchSession = useCallback((id: string) => {
    if (!sessions.some((session) => session.id === id)) return;
    setActiveSessionId(id);
    setError(null);
    setPhase('ready');
  }, [sessions]);

  const deleteSession = useCallback((id: string) => {
    setSessions((previous) => {
      const next = previous.filter((session) => session.id !== id);
      persist(next);
      if (activeSessionId === id) {
        const nextId = next[0]?.id ?? null;
        setActiveSessionId(nextId);
        setPhase(nextId ? 'ready' : 'idle');
      }
      return next;
    });
  }, [activeSessionId, persist]);

  const clearHistory = useCallback(() => {
    setSessions([]);
    setActiveSessionId(null);
    setError(null);
    setPhase('idle');
    void Promise.all([del(TAROT_STORE_KEY), del(TAROT_ACTIVE_KEY)]).catch(console.error);
  }, []);

  return {
    sessions,
    currentSession,
    activeSessionId,
    phase,
    error,
    isRunning,
    isHydrated,
    startReading,
    revealCard,
    newReading,
    switchSession,
    deleteSession,
    clearHistory
  };
}
