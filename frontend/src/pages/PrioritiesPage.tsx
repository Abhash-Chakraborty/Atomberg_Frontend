import { ArrowLeft, ArrowRight, Check, Copy, MoreHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import { LoadingState } from '../components/LoadingState';
import { PageHeader } from '../components/PageHeader';
import { PriorityScore, SignalBadge } from '../components/SignalBadge';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { useMarketData } from '../lib/data';
import { formatDate } from '../lib/utils';
import type { ClusterDetail } from '../types';

export function PrioritiesPage() {
  const { clusterId } = useParams();
  const navigate = useNavigate();
  const { clusters, getCluster, loading } = useMarketData();
  const [detail, setDetail] = useState<ClusterDetail | null>(null);

  useEffect(() => {
    if (!clusterId) return;
    void getCluster(Number(clusterId)).then(setDetail);
  }, [clusterId, getCluster]);

  if (loading) return <LoadingState />;
  if (clusterId && detail) return <PriorityDetail detail={detail} onBack={() => navigate('/priorities')} />;

  return (
    <div>
      <PageHeader
        eyebrow="Decision queue"
        title="A ranked agenda, not another dashboard."
        description="Each priority combines market evidence, business impact, spread, and recency into an accountable next move."
        actions={<Button variant="outline">Scoring model</Button>}
      />
      <div className="border-t border-border">
        {clusters.map((cluster, index) => (
          <Link
            key={cluster.id}
            to={`/priorities/${cluster.id}`}
            className="group grid gap-5 border-b border-border py-7 md:grid-cols-[70px_1fr_220px_32px]"
          >
            <div>
              <span className="font-mono text-[10px] text-muted">#{String(index + 1).padStart(2, '0')}</span>
              <div className="mt-2">
                <PriorityScore value={cluster.priority_score} />
              </div>
            </div>
            <div>
              <div className="mb-3 flex flex-wrap gap-2">
                <SignalBadge kind={cluster.signal_kind} />
                <span className="text-xs text-muted">{cluster.category}</span>
              </div>
              <h2 className="max-w-3xl text-2xl font-normal leading-tight group-hover:underline group-hover:underline-offset-4">
                {cluster.headline}
              </h2>
              <p className="mt-3 max-w-3xl text-sm leading-6 text-body-muted">{cluster.summary}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-1">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">Owner</span>
                <strong className="mt-1 block font-normal">{cluster.owner_team}</strong>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">Evidence</span>
                <strong className="mt-1 block font-normal">{cluster.evidence.length} source records</strong>
              </div>
            </div>
            <ArrowRight className="size-5 transition group-hover:translate-x-1" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function PriorityDetail({ detail, onBack }: { detail: ClusterDetail; onBack: () => void }) {
  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft /> All priorities
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => void navigator.clipboard.writeText(detail.recommended_action)}>
              <Copy /> Copy recommendation
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Mark as reviewed</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <section className="grid overflow-hidden rounded-[22px] bg-ink text-white lg:grid-cols-[1.35fr_.65fr]">
        <div className="p-7 sm:p-10 lg:p-12">
          <div className="flex items-center gap-3">
            <SignalBadge kind={detail.signal_kind} />
            <PriorityScore value={detail.priority_score} dark />
          </div>
          <h1 className="mt-7 max-w-4xl font-display text-5xl font-normal leading-[.96] tracking-[-.04em] sm:text-6xl">
            {detail.headline}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/60">{detail.summary}</p>
        </div>
        <div className="grid grid-cols-2 border-l border-white/10 bg-deep-green/35">
          {[
            ['Severity', detail.severity_score],
            ['Frequency', detail.frequency_score],
            ['Spread', detail.spread_score],
            ['Business', detail.business_score],
          ].map(([label, value]) => (
            <div key={label} className="border-b border-r border-white/10 p-6">
              <strong className="font-display text-4xl font-normal">{Number(value).toFixed(1)}</strong>
              <span className="mt-2 block text-xs text-white/42">{label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-8 py-12 lg:grid-cols-[.7fr_1.3fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Recommended move</p>
          <h2 className="mt-3 text-3xl font-normal">Convert the signal into ownership.</h2>
        </div>
        <Card className="bg-stone p-7">
          <p className="text-xl leading-8">{detail.recommended_action}</p>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-5">
            <span className="text-sm text-slate">Accountable team · {detail.owner_team}</span>
            <Button>
              <Check /> Mark reviewed
            </Button>
          </div>
        </Card>
      </section>

      <section>
        <div className="mb-6 flex items-end justify-between border-b border-border pb-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Evidence trail</p>
            <h2 className="mt-2 text-3xl font-normal">Why this priority exists</h2>
          </div>
          <span className="text-xs text-muted">{detail.evidence.length} records</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {detail.evidence.map((evidence) => (
            <article key={evidence.id} className="rounded-xl border border-border p-6">
              <div className="flex justify-between gap-4 font-mono text-[10px] uppercase tracking-wider text-muted">
                <span>{evidence.channel}</span>
                <span>{formatDate(evidence.record_date)}</span>
              </div>
              <blockquote className="mt-7 text-xl leading-8">“{evidence.excerpt}”</blockquote>
              <div className="mt-7 border-t border-border pt-4 text-sm text-body-muted">
                {evidence.product_name} · {evidence.region ?? 'National'}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
