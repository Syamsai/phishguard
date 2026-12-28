import { useAuditLog } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClipboardList } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';

export default function AuditLogPage() {
  const { data: logs, isLoading } = useAuditLog();

  if (isLoading) return <LoadingSpinner text="Loading audit log..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Audit Log</h1>
        <p className="text-muted-foreground">System activity and security events</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="h-5 w-5" /> Events ({logs?.length ?? 0})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="p-3">Time</th>
                  <th className="p-3">User</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">Detail</th>
                  <th className="p-3">IP</th>
                </tr>
              </thead>
              <tbody>
                {logs?.map((log) => (
                  <tr key={log.id} className="border-b hover:bg-accent/50">
                    <td className="whitespace-nowrap p-3 text-xs text-muted-foreground">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="p-3">{log.userName ?? '—'}</td>
                    <td className="p-3 font-mono text-xs">{log.action}</td>
                    <td className="max-w-xs truncate p-3 text-muted-foreground">{log.detail}</td>
                    <td className="p-3 font-mono text-xs">{log.ipAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
