import { ArrowUpRight, Radar, TrendingUp } from 'lucide-react';

import { LoadingState } from '../components/LoadingState';
import { PageHeader } from '../components/PageHeader';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { useMarketData } from '../lib/data';
import { formatDate } from '../lib/utils';

export function CompetitorsPage() {
  const { competitors, loading } = useMarketData();
  if (loading) return <LoadingState />;

  const maxImpact = Math.max(...competitors.map((item) => item.avg_impact), 1);

  return (
    <div>
      <PageHeader
        eyebrow="Competitive intelligence"
        title="Pressure, mapped to the conversation."
        description="Track which competitors are shaping category expectations, where they are appearing, and what response the market requires."
        actions={
          <Button variant="outline">
            <Radar /> Configure watchlist
          </Button>
        }
      />

      <section className="mb-14 grid gap-5 md:grid-cols-3">
        <div className="rounded-[22px] bg-deep-green p-7 text-white md:col-span-2">
          <p className="font-mono text-xs uppercase tracking-widest text-coral">Pressure map</p>
          <h2 className="mt-3 max-w-xl font-display text-4xl font-normal leading-tight">
            A clear view of who is changing the category story.
          </h2>
          <div className="mt-10 grid gap-3">
            {competitors.map((item) => (
              <div
                key={`${item.competitor_name}-${item.category}`}
                className="grid grid-cols-[110px_1fr_42px] items-center gap-4"
              >
                <span className="text-sm">{item.competitor_name}</span>
                <div className="h-2 overflow-hidden rounded-full bg-white/12">
                  <div
                    className="h-full rounded-full bg-coral"
                    style={{ width: `${(item.avg_impact / maxImpact) * 100}%` }}
                  />
                </div>
                <span className="font-mono text-xs text-white/55">{item.avg_impact.toFixed(1)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[22px] bg-pale-blue p-7">
          <TrendingUp className="size-6 text-action-blue" />
          <strong className="mt-12 block font-display text-6xl font-normal">
            {competitors.reduce((sum, item) => sum + item.mentions, 0)}
          </strong>
          <p className="mt-2 text-body-muted">competitive mentions in the current evidence window.</p>
        </div>
      </section>

      <div className="border-t border-border">
        {competitors.map((competitor) => (
          <article
            key={`${competitor.competitor_name}-${competitor.category}`}
            className="grid gap-5 border-b border-border py-7 md:grid-cols-[1fr_1fr_180px_auto] md:items-center"
          >
            <div>
              <Badge variant="competitor">{competitor.category}</Badge>
              <h2 className="mt-3 text-3xl font-normal">{competitor.competitor_name}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {competitor.regions.map((region) => (
                <Badge key={region} variant="outline">
                  {region}
                </Badge>
              ))}
            </div>
            <div className="text-sm text-body-muted">
              <strong className="block text-xl font-normal text-ink">{competitor.mentions} mentions</strong>Latest{' '}
              {formatDate(competitor.latest_signal)}
            </div>
            <Button variant="ghost" size="icon" aria-label={`Open ${competitor.competitor_name}`}>
              <ArrowUpRight />
            </Button>
          </article>
        ))}
      </div>
    </div>
  );
}
