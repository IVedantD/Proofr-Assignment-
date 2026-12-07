import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { blankProfile } from "./data";
import type { Draft, OutreachStatus, UserProfile } from "./data";

interface OutreachState {
  profile: UserProfile;
  shortlist: Array<string>;
  drafts: Record<string, Draft>;
  statuses: Record<string, OutreachStatus>;
  sentAt: Record<string, string>;
}

interface OutreachContextValue extends OutreachState {
  loaded: boolean;
  setProfile: (p: UserProfile) => void;
  toggleShortlist: (id: string) => void;
  saveDraft: (id: string, d: Draft) => void;
  setStatus: (id: string, s: OutreachStatus) => void;
  resetProfile: () => void;
}

const initialState: OutreachState = {
  profile: blankProfile,
  shortlist: [],
  drafts: {},
  statuses: {},
  sentAt: {},
};

const OutreachContext = createContext<OutreachContextValue | null>(null);

export function OutreachProvider({ children }: { children: ReactNode }): ReactNode {
  const [state, setState] = useState<OutreachState>(initialState);

  useEffect(() => {
    window.localStorage.removeItem("foundry-mail-state-v1");
    window.localStorage.removeItem("foundry-mail-state-v2");
    window.localStorage.removeItem("foundry-mail-state:guest");
    for (const key of Object.keys(window.localStorage)) {
      if (key.startsWith("foundry-mail-state:")) {
        window.localStorage.removeItem(key);
      }
    }
  }, []);

  const setProfile = useCallback((profile: UserProfile) => {
    setState((s) => ({ ...s, profile }));
  }, []);
  const resetProfile = useCallback(() => {
    setState((s) => ({ ...s, profile: blankProfile }));
  }, []);
  const toggleShortlist = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      shortlist: s.shortlist.includes(id)
        ? s.shortlist.filter((x) => x !== id)
        : [...s.shortlist, id],
    }));
  }, []);
  const saveDraft = useCallback((id: string, d: Draft) => {
    setState((s) => ({ ...s, drafts: { ...s.drafts, [id]: d } }));
  }, []);
  const setStatus = useCallback((id: string, status: OutreachStatus) => {
    setState((s) => ({
      ...s,
      statuses: { ...s.statuses, [id]: status },
      sentAt: status === "sent" ? { ...s.sentAt, [id]: "Today" } : s.sentAt,
    }));
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      loaded: true,
      setProfile,
      resetProfile,
      toggleShortlist,
      saveDraft,
      setStatus,
    }),
    [state, setProfile, resetProfile, toggleShortlist, saveDraft, setStatus],
  );
  return <OutreachContext.Provider value={value}>{children}</OutreachContext.Provider>;
}

export function useOutreach(): OutreachContextValue {
  const ctx = useContext(OutreachContext);
  if (ctx === null) {
    throw new Error("useOutreach must be used inside OutreachProvider");
  }
  return ctx;
}
