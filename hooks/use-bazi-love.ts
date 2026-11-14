'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { del, get, set } from 'idb-keyval';
import { generateUUID } from '@/lib/uuid';
import type {
  BaziLoveLocale,
  BaziLovePersonInput,
  BaziLovePhase,
  BaziLoveSession
} from '@/lib/bazi-love/types';
import { evaluateBaziCompatibility } from '@/lib/bazi-love/engine';

const BAZI_LOVE_STORE_KEY = 'numina-bazi-love-sessions-v1';
const BAZI_LOVE_ACTIVE_KEY = 'numina-bazi-love-active-v1';
const MAX_SESSIONS = 50;

export interface UseBaziLoveReturn {
  sessions: BaziLoveSession[];
  currentSession: BaziLoveSession | null;
  activeSessionId: string | null;
  phase: BaziLovePhase;
  error: string | null;
  isRunning: boolean;
  isHydrated: boolean;
  startReading: (people: [BaziLovePersonInput, BaziLovePersonInput], question?: string) => void;
  newReading: () => void;
  switchSession: (id: string) => void;
  deleteSession: (id: string) => void;
  clearHistory: () => void;
}

export function useBaziLove(locale: BaziLoveLocale): UseBaziLoveReturn {
  const [sessions, setSessions] = useState<BaziLoveSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [phase, setPhase] = useState<BaziLovePhase>('idle');
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);

  const sessionsRef = useRef<BaziLoveSession[]>([]);
  sessionsRef.current = sessions;

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [savedSessions, savedActiveId] = await Promise.all([
          get<BaziLoveSession[]>(BAZI_LOVE_STORE_KEY),
          get<string>(BAZI_LOVE_ACTIVE_KEY)
        ]);
        if (!active) return;
        const list = Array.isArray(savedSessions) ? savedSessions : [];
        setSessions(list);
        if (savedActiveId && list.some((s) => s.id === savedActiveId)) {
          setActiveSessionId(savedActiveId);
        } else if (list.length > 0) {
          setActiveSessionId(list[0].id);
        }
      } catch (err) {
        console.warn('[useBaziLove] Failed to load sessions from IndexedDB:', err);
      } finally {
        if (active) setIsHydrated(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistSessions = useCallback(async (updated: BaziLoveSession[], activeId: string | null) => {
    setSessions(updated);
    setActiveSessionId(activeId);
    try {
      await Promise.all([
        set(BAZI_LOVE_STORE_KEY, updated.slice(0, MAX_SESSIONS)),
        activeId ? set(BAZI_LOVE_ACTIVE_KEY, activeId) : del(BAZI_LOVE_ACTIVE_KEY)
      ]);
    } catch (err) {
      console.warn('[useBaziLove] Failed to persist to IndexedDB:', err);
    }
  }, []);

  const currentSession = useMemo(() => {
    if (!activeSessionId) return null;
    return sessions.find((s) => s.id === activeSessionId) || null;
  }, [sessions, activeSessionId]);

  const startReading = useCallback(
    (people: [BaziLovePersonInput, BaziLovePersonInput], question?: string) => {
      setError(null);
      setPhase('calculating');

      try {
        const compatibility = evaluateBaziCompatibility(people[0], people[1]);
        const sessionId = generateUUID();
        const now = new Date().toISOString();
        const newSession: BaziLoveSession = {
          id: sessionId,
          title: `${people[0].name} & ${people[1].name}`,
          people,
          originalQuestion: question?.trim() || '',
          compatibility,
          locale,
          createdAt: now,
          updatedAt: now
        };
        const updated = [newSession, ...sessionsRef.current.filter((s) => s.id !== sessionId)];
        void persistSessions(updated, sessionId);
        setPhase('ready');
      } catch (err) {
        setPhase('error');
        const msg = err instanceof Error ? err.message : 'Analysis failed';
        setError(msg);
      }
    },
    [locale, persistSessions]
  );

  const newReading = useCallback(() => {
    setError(null);
    setPhase('idle');
    setActiveSessionId(null);
  }, []);

  const switchSession = useCallback((id: string) => {
    setError(null);
    setPhase('ready');
    setActiveSessionId(id);
    set(BAZI_LOVE_ACTIVE_KEY, id).catch(() => {});
  }, []);

  const deleteSession = useCallback(
    async (id: string) => {
      const remaining = sessionsRef.current.filter((s) => s.id !== id);
      const nextActiveId = activeSessionId === id ? (remaining[0]?.id ?? null) : activeSessionId;
      await persistSessions(remaining, nextActiveId);
      if (!nextActiveId) {
        setPhase('idle');
      }
    },
    [activeSessionId, persistSessions]
  );

  const clearHistory = useCallback(async () => {
    await Promise.all([del(BAZI_LOVE_STORE_KEY), del(BAZI_LOVE_ACTIVE_KEY)]);
    setSessions([]);
    setActiveSessionId(null);
    setPhase('idle');
    setError(null);
  }, []);

  const isRunning = phase === 'calculating';

  return {
    sessions,
    currentSession,
    activeSessionId,
    phase,
    error,
    isRunning,
    isHydrated,
    startReading,
    newReading,
    switchSession,
    deleteSession,
    clearHistory
  };
}
