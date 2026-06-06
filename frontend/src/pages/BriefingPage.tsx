import { Check, Clipboard, Download, RefreshCw } from 'lucide-react';
import { useState } from 'react';

import { LoadingState } from '../components/LoadingState';
import { PageHeader } from '../components/PageHeader';
import { PriorityScore } from '../components/SignalBadge';
import { Button } from '../components/ui/button';
import { useMarketData } from '../lib/data';
import { formatDate } from '../lib/utils';

export function BriefingPage() {
  const { briefing, pipeline, loading, refreshing, refreshBriefing } = useMarketData();
  const [copied, setCopied] = useState(false);
  if (loading) return <LoadingState />;

  async function copyMemo() {
    await navigator.clipboard.writeText(briefing?.markdown ?? '');
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Briefing studio"
        title="The weekly decision memo."
        description="An executive-ready narrative generated from the latest evidence graph, with every recommendation tied to an accountable owner."
        actions={
          <>
            <Button variant="outline" onClick={() => void copyMemo()}>
              {copied ? <Check /> : <Clipboard />}
              {copied ? 'Copied' : 'Copy memo'}
            </Button>
            <Button onClick={() => void refreshBriefing()} disabled={refreshing}>
              <RefreshCw className={refreshing ? 'animate-spin' : ''} /> Regenerate
            </Button>
          </>
        }
      />

      <section className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <article className="overflow-hidden rounded-[22px] border border-border bg-white">
          <div className="border-b border-border bg-stone px-7 py-6 sm:px-10">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              {formatDate(briefing?.created_at)} · Leadership confidential
            </p>
            <h2 className="mt-4 font-display text-4xl font-normal leading-tight">
              {briefing?.title ?? 'Weekly market briefing'}
            </h2>
          </div>
          <div className="prose-memo p-7 sm:p-10">
            {(briefing?.markdown ?? '').split('\n').map((line, index) => {
              if (line.startsWith('# ')) return <h1 key={index}>{line.slice(2)}</h1>;
              if (line.startsWith('## ')) return <h2 key={index}>{line.slice(3)}</h2>;
              if (line.startsWith('- '))
                return (
                  <p key={index} className="memo-bullet">
                    {line.slice(2)}
                  </p>
                );
              if (/^\d+\./.test(line))
                return (
                  <p key={index} className="memo-number">
                    {line}
                  </p>
                );
              return line ? <p key={index}>{line}</p> : <div key={index} className="h-3" />;
            })}
          </div>
        </article>

        <aside className="space-y-5">
          <div className="rounded-[22px] bg-ink p-6 text-white">
            <p className="font-mono text-xs uppercase tracking-widest text-white/45">Key moves</p>
            <div className="mt-6">
              {(briefing?.key_moves ?? []).map((move) => (
                <div key={move.headline} className="border-t border-white/12 py-5">
                  <PriorityScore value={move.priority_score} dark />
                  <h3 className="mt-3 text-lg font-normal">{move.headline}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/52">{move.owner_team}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[22px] border border-border p-6">
            <p className="font-mono text-xs uppercase tracking-widest text-muted">Artifact</p>
            <p className="mt-4 break-all text-sm leading-6 text-body-muted">
              {pipeline?.artifactsPath ?? 'Artifact path pending'}
            </p>
            <Button variant="outline" className="mt-6 w-full">
              <Download /> Export markdown
            </Button>
          </div>
        </aside>
      </section>
    </div>
  );
}
