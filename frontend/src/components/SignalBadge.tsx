import type { ClusterRecord, SignalRecord } from '../types';
import { Badge } from './ui/badge';

export function SignalBadge({ kind }: { kind: ClusterRecord['signal_kind'] | SignalRecord['signal_kind'] }) {
  return <Badge variant={kind}>{kind}</Badge>;
}

export function PriorityScore({ value, dark = false }: { value: number; dark?: boolean }) {
  return (
    <span className={dark ? 'font-mono text-xs text-coral' : 'font-mono text-xs text-slate'}>
      P{Math.round(value).toString().padStart(2, '0')}
    </span>
  );
}
