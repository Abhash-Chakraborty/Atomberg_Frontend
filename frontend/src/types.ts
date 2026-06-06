export interface FiltersResponse {
  categories: string[];
  regions: string[];
  channels: string[];
  signalKinds: string[];
  ownerTeams: string[];
}

export interface SignalRecord {
  id: number;
  source_type: string;
  source_name: string;
  external_id: string;
  record_date: string;
  category: string;
  product_name: string;
  sku: string | null;
  brand: string | null;
  region: string | null;
  channel: string;
  title: string | null;
  raw_text: string;
  normalized_text: string;
  rating: number | null;
  sentiment: 'positive' | 'mixed' | 'negative';
  sentiment_score: number;
  signal_kind: 'issue' | 'opportunity' | 'competitor';
  theme: string;
  cluster_key: string;
  severity: number;
  revenue_impact: number;
  confidence: number;
  competitor_name: string | null;
  owner_team: string;
  recommended_action: string;
  opportunity_area: string | null;
  strategic_tag: string | null;
  priority_index: number;
  metadata: Record<string, string | number>;
}

export interface ClusterEvidence {
  id: number;
  source: string;
  channel: string;
  region: string | null;
  record_date: string;
  excerpt: string;
  product_name: string;
}

export interface ClusterRecord {
  id: number;
  cluster_key: string;
  category: string;
  signal_kind: 'issue' | 'opportunity' | 'competitor';
  theme: string;
  priority_score: number;
  severity_score: number;
  frequency_score: number;
  recency_score: number;
  spread_score: number;
  business_score: number;
  owner_team: string;
  recommended_action: string;
  headline: string;
  summary: string;
  created_at: string;
  updated_at: string;
  evidence: ClusterEvidence[];
}

export interface ClusterDetail extends ClusterRecord {
  signals: SignalRecord[];
}

export interface BriefingMove {
  headline: string;
  priority_score: number;
  owner_team: string;
  recommended_action: string;
}

export interface BriefingResponse {
  id?: number;
  title: string;
  created_at: string;
  summary: string;
  key_moves: BriefingMove[];
  top_issues: ClusterRecord[];
  top_opportunities: ClusterRecord[];
  competitor_moves: ClusterRecord[];
  markdown: string;
}

export interface OverviewResponse {
  kpis: {
    signals: number;
    clusters: number;
    issues: number;
    opportunities: number;
    competitorSignals: number;
  };
  categorySummary: Array<{
    category: string;
    signals: number;
    avg_severity: number;
  }>;
  channelMix: Array<{
    channel: string;
    signals: number;
  }>;
  topClusters: ClusterRecord[];
  briefing: BriefingResponse | null;
  executiveActions: Array<{
    title: string;
    owner: string;
    priority: number;
    action: string;
  }>;
}

export interface CompetitorPressureRecord {
  competitor_name: string;
  category: string;
  mentions: number;
  avg_impact: number;
  latest_signal: string;
  regions: string[];
}

export interface PipelineStatusResponse {
  databasePath: string;
  artifactsPath: string;
  run: {
    id: number;
    started_at: string;
    completed_at: string;
    source_count: number;
    signal_count: number;
    cluster_count: number;
    status: string;
    notes: string;
  } | null;
  sources: Array<{
    file: string;
    rows: number;
  }>;
}
