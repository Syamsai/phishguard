import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSearch } from 'lucide-react';
import { useSubmissionHistory } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Pagination } from '@/components/shared/pagination';
import { RiskBadge } from '@/components/shared/risk-badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/utils';

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useSubmissionHistory(page, 10);
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Scan History</h1>
          <p className="text-muted-foreground">Your past URL analysis results</p>
        </div>
        <Button onClick={() => navigate('/analyze')}>New Scan</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            All Scans {data && `(${data.total})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSpinner />
          ) : !data || data.data.length === 0 ? (
            <EmptyState
              icon={<FileSearch className="h-12 w-12" />}
              title="No scans yet"
              description="Analyze a URL to see your scan history here."
              action={<Button onClick={() => navigate('/analyze')}>Analyze URL</Button>}
            />
          ) : (
            <div className="space-y-2">
              {/* Table header */}
              <div className="hidden grid-cols-12 gap-4 border-b pb-2 text-xs font-medium text-muted-foreground sm:grid">
                <div className="col-span-5">URL</div>
                <div className="col-span-2 text-center">Risk</div>
                <div className="col-span-2 text-center">Score</div>
                <div className="col-span-3 text-right">Date</div>
              </div>

              {data.data.map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate(`/history/${s.id}`)}
                  className="grid w-full grid-cols-12 items-center gap-4 rounded-md border p-3 text-left transition-colors hover:bg-accent"
                >
                  <div className="col-span-12 truncate font-mono text-sm sm:col-span-5">
                    {s.inputUrl ?? 'Screenshot'}
                  </div>
                  <div className="col-span-4 sm:col-span-2 sm:text-center">
                    <RiskBadge risk={s.riskLabel} />
                  </div>
                  <div className="col-span-4 text-center font-bold sm:col-span-2">
                    {s.riskScore}
                  </div>
                  <div className="col-span-4 text-right text-xs text-muted-foreground sm:col-span-3">
                    {formatDateTime(s.createdAt)}
                  </div>
                </button>
              ))}
            </div>
          )}

          {data && data.totalPages > 1 && (
            <div className="mt-4">
              <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
