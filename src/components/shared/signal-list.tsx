import type { Signal } from '@/types';
import { RiskBadge } from './risk-badge';
import { AlertTriangle, Info, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { RiskLabel } from '@/types';

const severityIcon: Record<RiskLabel, React.ReactNode> = {
  SAFE: <ShieldCheck className="h-4 w-4 text-safe" />,
  LOW: <Info className="h-4 w-4 text-low" />,
  MEDIUM: <AlertTriangle className="h-4 w-4 text-medium" />,
  HIGH: <ShieldAlert className="h-4 w-4 text-high" />,
  CRITICAL: <ShieldAlert className="h-4 w-4 text-critical" />,
};

export function SignalList({ signals }: { signals: Signal[] }) {
  if (signals.length === 0) {
    return <p className="text-sm text-muted-foreground">No signals detected.</p>;
  }

  return (
    <ul className="space-y-2">
      {signals.map((signal, i) => (
        <li key={i} className="flex items-start gap-3 rounded-md border p-3">
          <div className="mt-0.5">{severityIcon[signal.severity]}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">{signal.type}</span>
              <RiskBadge risk={signal.severity} />
              <span className="ml-auto text-xs text-muted-foreground font-mono">+{signal.score}</span>
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">{signal.description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
