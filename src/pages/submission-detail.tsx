import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSubmissionDetail } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { RiskBadge } from '@/components/shared/risk-badge';
import { SignalList } from '@/components/shared/signal-list';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn, RISK_TEXT_COLORS, formatDateTime } from '@/lib/utils';

export default function SubmissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: submission, isLoading, isError } = useSubmissionDetail(id ?? '');

  if (isLoading) return <LoadingSpinner text="Loading submission..." />;

  if (isError || !submission) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Submission not found.</p>
        <Button variant="link" onClick={() => navigate('/history')}>Go back to history</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" onClick={() => navigate('/history')} className="gap-2">
        <ArrowLeft className="h-4 w-4" /> Back to History
      </Button>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">Submission Detail</CardTitle>
            <RiskBadge risk={submission.riskLabel} />
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">URL Analyzed</p>
              <p className="mt-0.5 break-all font-mono text-sm">{submission.inputUrl ?? 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Scanned At</p>
              <p className="mt-0.5 text-sm">{formatDateTime(submission.createdAt)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Risk Score</p>
              <p className={cn('mt-0.5 text-2xl font-bold', RISK_TEXT_COLORS[submission.riskLabel])}>
                {submission.riskScore}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Type</p>
              <p className="mt-0.5 text-sm">{submission.type}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold">
              Signals Detected ({submission.signals.length})
            </h3>
            <SignalList signals={submission.signals} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
