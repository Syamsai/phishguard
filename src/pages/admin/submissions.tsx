import { useState } from 'react';
import { useAdminSubmissions } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { RiskBadge } from '@/components/shared/risk-badge';
import { Pagination } from '@/components/shared/pagination';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDateTime } from '@/lib/utils';

export default function AdminSubmissionsPage() {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useAdminSubmissions(page, 15);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">All Submissions</h1>
        <p className="text-muted-foreground">System-wide URL analysis submissions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Submissions {data && `(${data.total})`}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <LoadingSpinner />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-xs text-muted-foreground">
                      <th className="p-3">URL</th>
                      <th className="p-3">Risk</th>
                      <th className="p-3 text-center">Score</th>
                      <th className="p-3">Signals</th>
                      <th className="p-3">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.data.map((s) => (
                      <tr key={s.id} className="border-b hover:bg-accent/50">
                        <td className="max-w-xs truncate p-3 font-mono text-xs">{s.inputUrl ?? 'Screenshot'}</td>
                        <td className="p-3"><RiskBadge risk={s.riskLabel} /></td>
                        <td className="p-3 text-center font-bold">{s.riskScore}</td>
                        <td className="p-3 text-muted-foreground">{s.signals.length}</td>
                        <td className="p-3 text-xs text-muted-foreground whitespace-nowrap">{formatDateTime(s.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {data && data.totalPages > 1 && (
                <div className="mt-4">
                  <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
