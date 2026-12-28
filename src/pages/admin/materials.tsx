import { FileText, Download } from 'lucide-react';
import { useTrainingMaterials } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';

export default function TrainingMaterialsPage() {
  const { data: materials, isLoading } = useTrainingMaterials();

  if (isLoading) return <LoadingSpinner text="Loading materials..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Training Materials</h1>
        <p className="text-muted-foreground">Phishing awareness educational resources</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Materials ({materials?.length ?? 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {!materials || materials.length === 0 ? (
            <EmptyState
              icon={<FileText className="h-12 w-12" />}
              title="No materials uploaded"
              description="Training materials will appear here once uploaded."
            />
          ) : (
            <div className="space-y-3">
              {materials.map((m) => (
                <div key={m.id} className="flex items-center justify-between rounded-md border p-4">
                  <div className="flex items-center gap-3">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{m.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Uploaded by {m.uploadedBy} &middot; {formatDate(m.createdAt)}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" className="gap-2">
                    <Download className="h-4 w-4" /> Download
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
