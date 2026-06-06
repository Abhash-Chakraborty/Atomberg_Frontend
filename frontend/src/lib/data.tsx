import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { fetchJSON, postJSON } from '../api';
import type {
  BriefingResponse,
  ClusterDetail,
  ClusterRecord,
  CompetitorPressureRecord,
  FiltersResponse,
  OverviewResponse,
  PipelineStatusResponse,
} from '../types';

interface DataContextValue {
  overview: OverviewResponse | null;
  filters: FiltersResponse | null;
  clusters: ClusterRecord[];
  competitors: CompetitorPressureRecord[];
  pipeline: PipelineStatusResponse | null;
  briefing: BriefingResponse | null;
  loading: boolean;
  error: string | null;
  refreshing: boolean;
  refreshBriefing: () => Promise<void>;
  getCluster: (id: number) => Promise<ClusterDetail>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [filters, setFilters] = useState<FiltersResponse | null>(null);
  const [clusters, setClusters] = useState<ClusterRecord[]>([]);
  const [competitors, setCompetitors] = useState<CompetitorPressureRecord[]>([]);
  const [pipeline, setPipeline] = useState<PipelineStatusResponse | null>(null);
  const [briefing, setBriefing] = useState<BriefingResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [nextOverview, nextFilters, nextClusters, nextCompetitors, nextPipeline] = await Promise.all([
        fetchJSON<OverviewResponse>('/api/overview'),
        fetchJSON<FiltersResponse>('/api/filters'),
        fetchJSON<{ items: ClusterRecord[] }>('/api/clusters'),
        fetchJSON<{ items: CompetitorPressureRecord[] }>('/api/competitor-pressure'),
        fetchJSON<PipelineStatusResponse>('/api/pipeline/status'),
      ]);
      setOverview(nextOverview);
      setBriefing(nextOverview.briefing);
      setFilters(nextFilters);
      setClusters(nextClusters.items);
      setCompetitors(nextCompetitors.items);
      setPipeline(nextPipeline);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load market intelligence.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const refreshBriefing = useCallback(async () => {
    try {
      setRefreshing(true);
      setError(null);
      const nextBriefing = await postJSON<BriefingResponse>('/api/briefings/generate');
      setBriefing(nextBriefing);
      await load();
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : 'Unable to generate briefing.');
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  const getCluster = useCallback(async (id: number) => {
    return fetchJSON<ClusterDetail>(`/api/clusters/${id}`);
  }, []);

  const value = useMemo(
    () => ({
      overview,
      filters,
      clusters,
      competitors,
      pipeline,
      briefing,
      loading,
      error,
      refreshing,
      refreshBriefing,
      getCluster,
    }),
    [
      overview,
      filters,
      clusters,
      competitors,
      pipeline,
      briefing,
      loading,
      error,
      refreshing,
      refreshBriefing,
      getCluster,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useMarketData() {
  const value = useContext(DataContext);
  if (!value) throw new Error('useMarketData must be used within DataProvider');
  return value;
}
