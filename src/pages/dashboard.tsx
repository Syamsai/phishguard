import { useDashboard } from '@/hooks/queries';
import { StatCard } from '@/components/shared/stat-card';
import { RiskBadge } from '@/components/shared/risk-badge';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, FileSearch, GraduationCap, CheckCircle } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
  const { data, isLoading } = useDashboard();
  const navigate = useNavigate();

  if (isLoading || !data) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Your phishing awareness overview</p>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Scans"
          value={data.totalSubmissions}
          icon={<FileSearch className="h-5 w-5" />}
        />
        <StatCard
          title="Avg Risk Score"
          value={data.avgRiskScore.toFixed(1)}
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <StatCard
          title="Quizzes Completed"
          value={data.quizzesCompleted}
          icon={<GraduationCap className="h-5 w-5" />}
        />
        <StatCard
          title="Quizzes Passed"
          value={data.quizzesPassed}
          icon={<CheckCircle className="h-5 w-5" />}
        />
      </div>

      {/* Chart */}
      {data.riskOverTime.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Risk Score Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.riskOverTime}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" className="text-xs" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '0.5rem',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent submissions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent Scans</CardTitle>
        </CardHeader>
        <CardContent>
          {data.recentSubmissions.length === 0 ? (
            <p className="text-sm text-muted-foreground">No scans yet. Try analyzing a URL!</p>
          ) : (
            <div className="space-y-3">
              {data.recentSubmissions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => navigate(`/history/${s.id}`)}
                  className="flex w-full items-center gap-3 rounded-md border p-3 text-left transition-colors hover:bg-accent"
                >
                  <RiskBadge risk={s.riskLabel} />
                  <span className="min-w-0 flex-1 truncate text-sm font-mono">
                    {s.inputUrl ?? 'Screenshot'}
                  </span>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatDateTime(s.createdAt)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
