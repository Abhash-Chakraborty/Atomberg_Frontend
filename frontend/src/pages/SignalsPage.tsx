import { ArrowUpRight, Copy, MoreHorizontal, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';

import { fetchJSON } from '../api';
import { LoadingState } from '../components/LoadingState';
import { PageHeader } from '../components/PageHeader';
import { PriorityScore, SignalBadge } from '../components/SignalBadge';
import { Button } from '../components/ui/button';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '../components/ui/context-menu';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { useMarketData } from '../lib/data';
import { formatDate } from '../lib/utils';
import type { SignalRecord } from '../types';

export function SignalsPage() {
  const { filters, loading } = useMarketData();
  const [signals, setSignals] = useState<SignalRecord[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [kind, setKind] = useState('');
  const [sort, setSort] = useState('priority');
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(async () => {
      setFetching(true);
      const params = new URLSearchParams({ sort });
      if (search) params.set('search', search);
      if (category) params.set('category', category);
      if (kind) params.set('signalKind', kind);
      try {
        const response = await fetchJSON<{ items: SignalRecord[] }>(`/api/signals?${params}`);
        setSignals(response.items);
      } finally {
        setFetching(false);
      }
    }, 180);
    return () => window.clearTimeout(timeout);
  }, [search, category, kind, sort]);

  if (loading) return <LoadingState />;

  return (
    <div>
      <PageHeader
        eyebrow="Evidence library"
        title="Every signal, without the noise."
        description="Search the normalized evidence layer across reviews, field notes, retailers, service records, and competitor watch."
        actions={
          <Button variant="outline">
            <SlidersHorizontal /> Saved views
          </Button>
        }
      />

      <div className="sticky top-18 z-20 mb-6 grid gap-3 border-y border-border bg-background/95 py-4 backdrop-blur md:grid-cols-[1fr_repeat(3,180px)]">
        <label className="flex h-11 items-center gap-2 rounded-md border border-border bg-white px-3 focus-within:border-form-focus">
          <Search className="size-4 text-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search evidence, theme, or product"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          />
        </label>
        <Select
          value={category}
          onChange={setCategory}
          options={filters?.categories ?? []}
          placeholder="All categories"
        />
        <Select value={kind} onChange={setKind} options={filters?.signalKinds ?? []} placeholder="All signal types" />
        <Select value={sort} onChange={setSort} options={['priority', 'recent', 'severity']} placeholder="Sort" />
      </div>

      <div className="mb-3 flex items-center justify-between text-xs text-muted">
        <span>{fetching ? 'Updating results...' : `${signals.length} signals found`}</span>
        <span>Right-click a row for actions</span>
      </div>

      <div className="overflow-hidden border-y border-border bg-white">
        {signals.map((signal) => (
          <ContextMenu key={signal.id}>
            <ContextMenuTrigger asChild>
              <article className="group grid gap-4 border-b border-border px-4 py-5 transition-colors last:border-0 hover:bg-stone/45 sm:grid-cols-[70px_1fr_180px_40px] sm:px-6">
                <PriorityScore value={signal.priority_index} />
                <div>
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <SignalBadge kind={signal.signal_kind} />
                    <span className="text-xs text-muted">
                      {signal.category} · {signal.region ?? 'National'}
                    </span>
                  </div>
                  <h2 className="text-lg font-normal">{signal.theme}</h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-body-muted">{signal.raw_text}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
                    <span>{signal.product_name}</span>
                    <span>{signal.channel}</span>
                    <span>{formatDate(signal.record_date)}</span>
                  </div>
                </div>
                <div className="text-sm">
                  <span className="block font-mono text-[10px] uppercase tracking-widest text-muted">
                    Recommended owner
                  </span>
                  <strong className="mt-2 block font-normal">{signal.owner_team}</strong>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Signal actions">
                      <MoreHorizontal />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <SignalActions signal={signal} />
                  </DropdownMenuContent>
                </DropdownMenu>
              </article>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem onSelect={() => void navigator.clipboard.writeText(signal.raw_text)}>
                <Copy /> Copy evidence
              </ContextMenuItem>
              <ContextMenuItem>
                <ArrowUpRight /> Open source record
              </ContextMenuItem>
              <ContextMenuSeparator />
              <ContextMenuItem>Assign to {signal.owner_team}</ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
        ))}
      </div>
    </div>
  );
}

function SignalActions({ signal }: { signal: SignalRecord }) {
  return (
    <>
      <DropdownMenuItem onSelect={() => void navigator.clipboard.writeText(signal.raw_text)}>
        <Copy /> Copy evidence
      </DropdownMenuItem>
      <DropdownMenuItem>
        <ArrowUpRight /> Open source record
      </DropdownMenuItem>
    </>
  );
}

function Select({
  value,
  onChange,
  options,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder: string;
}) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="h-11 rounded-md border border-border bg-white px-3 text-sm outline-none focus:border-form-focus"
    >
      <option value="">{placeholder}</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option[0].toUpperCase() + option.slice(1)}
        </option>
      ))}
    </select>
  );
}
