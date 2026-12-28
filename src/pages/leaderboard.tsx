import { Trophy, Medal } from 'lucide-react';
import { useLeaderboard } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { EmptyState } from '@/components/shared/empty-state';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const rankColors = ['text-yellow-500', 'text-slate-400', 'text-amber-600'];

export default function LeaderboardPage() {
  const { data, isLoading } = useLeaderboard();

  if (isLoading) return <LoadingSpinner text="Loading leaderboard..." />;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Leaderboard</h1>
        <p className="text-muted-foreground">Top phishing awareness champions</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Trophy className="h-5 w-5 text-yellow-500" /> Rankings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!data || data.length === 0 ? (
            <EmptyState
              icon={<Medal className="h-12 w-12" />}
              title="No scores yet"
              description="Complete quizzes to appear on the leaderboard!"
            />
          ) : (
            <div className="space-y-2">
              {/* Header */}
              <div className="grid grid-cols-12 gap-2 border-b pb-2 text-xs font-medium text-muted-foreground">
                <div className="col-span-1">#</div>
                <div className="col-span-5">Name</div>
                <div className="col-span-3 text-center">Score</div>
                <div className="col-span-3 text-right">Quizzes</div>
              </div>

              {data.map((entry) => (
                <div
                  key={entry.userId}
                  className={cn(
                    'grid grid-cols-12 items-center gap-2 rounded-md p-3 transition-colors',
                    entry.rank <= 3 ? 'bg-accent/50' : 'hover:bg-accent/30',
                  )}
                >
                  <div className={cn('col-span-1 text-lg font-bold', rankColors[entry.rank - 1] ?? 'text-muted-foreground')}>
                    {entry.rank}
                  </div>
                  <div className="col-span-5 font-medium">{entry.userName}</div>
                  <div className="col-span-3 text-center font-bold text-primary">{entry.totalScore}</div>
                  <div className="col-span-3 text-right text-sm text-muted-foreground">
                    {entry.quizzesCompleted} completed
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
