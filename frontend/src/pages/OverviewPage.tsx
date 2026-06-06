import { ArrowRight, CheckCircle2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { LoadingState } from '../components/LoadingState';
import { PriorityScore, SignalBadge } from '../components/SignalBadge';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';
import { useMarketData } from '../lib/data';
import { formatDate } from '../lib/utils';

export function OverviewPage() {
  const { overview, clusters, briefing, pipeline, loading, refreshing, refreshBriefing } = useMarketData();
  if (loading) return <LoadingState />;
  if (!overview) return <EmptyState />;

  return (
    <div>
      <section className="grid overflow-hidden rounded-[22px] bg-deep-green text-white lg:grid-cols-[1.02fr_.98fr]">
        <div className="flex min-h-[570px] flex-col p-7 sm:p-10 lg:p-14">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-coral">
            Weekly operating picture · {formatDate(briefing?.created_at)}
          </p>
          <h1 className="mt-7 max-w-3xl font-display text-5xl font-normal leading-[.93] tracking-[-.05em] sm:text-6xl xl:text-[76px]">
            Read the market before it becomes the roadmap.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-white/64">
            A decision layer for product, R&D, quality, and GTM teams, grounded in live evidence across channels.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="inverse" size="lg" className="text-[#17171c]" asChild>
              <Link to="/priorities">
                Review priorities <ArrowRight />
              </Link>
            </Button>
            <Button
              onClick={() => void refreshBriefing()}
              disabled={refreshing}
              className="border border-white/20 bg-transparent hover:bg-white/10"
            >
              <RefreshCw className={refreshing ? 'animate-spin' : ''} />{' '}
              {refreshing ? 'Generating' : 'Refresh briefing'}
            </Button>
          </div>
          <div className="mt-auto grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-white/12 sm:grid-cols-4">
            {[
              ['Signals', overview.kpis.signals],
              ['Priorities', overview.kpis.clusters],
              ['Issues', overview.kpis.issues],
              ['Competitor flags', overview.kpis.competitorSignals],
            ].map(([label, value]) => (
              <div key={label} className="bg-deep-green p-4">
                <strong className="block font-display text-3xl font-normal">{value}</strong>
                <span className="text-xs text-white/45">{label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative min-h-[380px] overflow-hidden lg:min-h-full">
          <img
            src="/images/market-intelligence-hero.png"
            alt="Abstract market intelligence signal network"
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-deep-green/55 via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-white/15 bg-black/38 p-5 backdrop-blur-md">
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-white/55">
              <span className="size-2 rounded-full bg-[#61d9a7]" /> Pipeline healthy
            </div>
            <p className="mt-3 max-w-lg text-sm leading-6 text-white/78">
              {briefing?.summary ?? 'The latest evidence graph is ready for leadership review.'}
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-10 py-16 lg:grid-cols-[.75fr_1.25fr]">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-muted">This week</p>
          <h2 className="mt-3 font-display text-4xl font-normal leading-tight tracking-tight">
            Where attention should move now.
          </h2>
          <p className="mt-4 text-body-muted">Ranked by severity, commercial impact, recency, and evidence spread.</p>
          <Button variant="link" className="mt-6" asChild>
            <Link to="/priorities">
              Open the priority board <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="border-t border-border">
          {clusters.slice(0, 4).map((cluster) => (
            <Link
              key={cluster.id}
              to={`/priorities/${cluster.id}`}
              className="group grid gap-4 border-b border-border py-6 sm:grid-cols-[72px_1fr_auto] sm:items-start"
            >
              <PriorityScore value={cluster.priority_score} />
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <SignalBadge kind={cluster.signal_kind} />
                  <span className="text-xs text-muted">{cluster.category}</span>
                </div>
                <h3 className="text-xl font-normal group-hover:underline group-hover:underline-offset-4">
                  {cluster.headline}
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-body-muted">{cluster.summary}</p>
              </div>
              <ArrowRight className="mt-1 size-5 transition-transform group-hover:translate-x-1" />
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-5 border-y border-border py-12 md:grid-cols-3">
        {overview.executiveActions.slice(0, 3).map((action, index) => (
          <div key={action.title} className="border-border px-1 md:border-r md:px-6 md:first:pl-0 md:last:border-r-0">
            <span className="font-mono text-xs text-coral">0{index + 1}</span>
            <h3 className="mt-8 text-2xl font-normal">{action.title}</h3>
            <p className="mt-4 text-sm leading-6 text-body-muted">{action.action}</p>
            <div className="mt-7 flex items-center gap-2 text-xs text-slate">
              <CheckCircle2 className="size-4" /> Owner · {action.owner}
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-6 py-16 lg:grid-cols-[1.2fr_.8fr]">
        <Card className="p-6 sm:p-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-muted">Category heat</p>
              <h2 className="mt-2 text-2xl">Signal volume by portfolio</h2>
            </div>
            <span className="text-xs text-muted">{pipeline?.sources.length ?? 0} sources</span>
          </div>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview.categorySummary} margin={{ left: -18 }}>
                <CartesianGrid stroke="#e5e7eb" vertical={false} />
                <XAxis dataKey="category" tick={{ fill: '#75758a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#93939f', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: '#eeece7' }}
                  contentStyle={{ border: '1px solid #d9d9dd', borderRadius: 10, boxShadow: 'none' }}
                />
                <Bar dataKey="signals" fill="#003c33" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <div className="rounded-[22px] bg-stone p-7 sm:p-8">
          <p className="font-mono text-xs uppercase tracking-widest text-muted">Channel mix</p>
          <h2 className="mt-2 text-2xl">How the market is speaking</h2>
          <div className="mt-8">
            {overview.channelMix.map((item) => {
              const share = Math.round((item.signals / overview.kpis.signals) * 100);
              return (
                <div key={item.channel} className="border-t border-ink/12 py-4">
                  <div className="flex justify-between gap-4 text-sm">
                    <span>{item.channel}</span>
                    <span className="font-mono text-xs text-slate">{share}%</span>
                  </div>
                  <div className="mt-3 h-1 bg-black/8">
                    <div className="h-full bg-coral" style={{ width: `${share}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-body-muted">The operating picture is not available.</div>
  );
}
