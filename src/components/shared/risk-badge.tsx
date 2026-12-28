import type { RiskLabel } from '@/types';
import { Badge } from '@/components/ui/badge';

const riskVariantMap: Record<RiskLabel, 'safe' | 'low' | 'medium' | 'high' | 'critical'> = {
  SAFE: 'safe',
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
};

export function RiskBadge({ risk, className }: { risk: RiskLabel; className?: string }) {
  return (
    <Badge variant={riskVariantMap[risk]} className={className}>
      {risk}
    </Badge>
  );
}
