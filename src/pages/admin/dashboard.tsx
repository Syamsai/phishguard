import { useAdminDashboard } from '@/hooks/queries';
import { LoadingSpinner } from '@/components/shared/loading-spinner';
import { StatCard } from '@/components/shared/stat-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, FileSearch, BarChart3 } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const PIE_COLORS = ['#22c55e', '#3b82f6', '#eab308', '#f97316', '#ef4444'];

export default function AdminDashboardPage() {
  const { data, isLoading } = useAdminDashboard();

  if (isLoading || !data) return <LoadingSpinner text="Loading admin dashboard..." />;

  const riskData = Object.entries(data.riskDistribution).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground">System-wide overview</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard title="Total Users" value={data.totalUsers} icon={<Users className="h-5 w-5" />} />
        <StatCard title="Total Submissions" value={data.totalSubmissions} icon={<FileSearch className="h-5 w-5" />} />
        <StatCard title="Avg Risk Score" value={data.avgRiskScore.toFixed(1)} icon={<BarChart3 className="h-5 w-5" />} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Submissions per day */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Submissions / Day</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.submissionsByDay}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip contentStyle={{ backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '0.5rem' }} />
                  <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Risk distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={riskData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                    {riskData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Department scores */}
      {data.departmentScores.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Department Risk Scores</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.departmentScores.map((dept) => (
                <div key={dept.department} className="flex items-center gap-4">
                  <span className="w-28 text-sm font-medium truncate">{dept.department}</span>
                  <div className="flex-1 h-4 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${dept.avgScore}%` }}
                    />
                  </div>
                  <span className="w-12 text-right text-sm font-bold">{dept.avgScore.toFixed(0)}</span>
                  <span className="w-20 text-right text-xs text-muted-foreground">{dept.submissions} scans</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
