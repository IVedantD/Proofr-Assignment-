import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { fetchFounders, matchFounders, type RankedResult } from "@/lib/api";
import {
  draftEmail as localDraft,
  findFounder as localFind,
  founders as localFounders,
  rankFounders as localRank,
  scoreMatch as localScore,
  type Draft,
  type Founder,
  type Match,
  type UserProfile,
} from "@/lib/data";

interface FoundersContextValue {
  founders: Array<Founder>;
  apiOnline: boolean;
  matchMethod: string | null;
  loaded: boolean;
  findFounder: (id: string) => Founder | undefined;
  rank: (profile: UserProfile) => Promise<Array<RankedResult>>;
  score: (profile: UserProfile, founder: Founder) => Match;
  draft: (profile: UserProfile, founder: Founder, match: Match) => Draft;
  refresh: () => Promise<void>;
}

const FoundersContext = createContext<FoundersContextValue | null>(null);

export function FoundersProvider({ children }: { children: ReactNode }): ReactNode {
  const [founders, setFounders] = useState<Array<Founder>>(localFounders);
  const [apiOnline, setApiOnline] = useState(false);
  const [matchMethod, setMatchMethod] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async (): Promise<void> => {
    const remote = await fetchFounders();
    if (remote !== null && remote.length > 0) {
      setFounders(remote);
      setApiOnline(true);
    } else {
      setFounders(localFounders);
      setApiOnline(false);
      setMatchMethod("local-rules");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const findFounder = useCallback(
    (id: string): Founder | undefined => founders.find((f) => f.id === id) ?? localFind(id),
    [founders],
  );

  const rank = useCallback(
    async (profile: UserProfile): Promise<Array<RankedResult>> => {
      const remote = await matchFounders(profile);
      if (remote !== null) {
        setApiOnline(true);
        setMatchMethod(remote.method);
        return remote.results;
      }
      setMatchMethod("local-rules");
      return localRank(profile);
    },
    [],
  );

  const score = useCallback((profile: UserProfile, founder: Founder): Match => {
    return localScore(profile, founder);
  }, []);

  const draft = useCallback((profile: UserProfile, founder: Founder, match: Match): Draft => {
    return localDraft(profile, founder, match);
  }, []);

  const value = useMemo(
    () => ({
      founders,
      apiOnline,
      matchMethod,
      loaded,
      findFounder,
      rank,
      score,
      draft,
      refresh,
    }),
    [founders, apiOnline, matchMethod, loaded, findFounder, rank, score, draft, refresh],
  );

  return <FoundersContext.Provider value={value}>{children}</FoundersContext.Provider>;
}

export function useFounders(): FoundersContextValue {
  const ctx = useContext(FoundersContext);
  if (ctx === null) {
    throw new Error("useFounders must be used inside FoundersProvider");
  }
  return ctx;
}
