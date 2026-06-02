import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Phone, MessageSquare, Users, Clock, TrendingUp, CalendarDays } from 'lucide-react';

interface DashboardStats {
  yesterday_minutes: number;
  this_week_minutes: number;
  this_month_minutes: number;
  total_calls_this_month: number;
  total_sms_this_month: number;
  new_leads_this_month: number;
  daily_minutes_14d: { date: string; minutes: number }[];
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: string | number; icon: React.ElementType; color: string }) {
  return (
    <div className="rounded-lg border bg-card p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold text-card-foreground">{value}</p>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return <div className="rounded-lg border bg-card p-5 shadow-sm"><div className="h-14 skeleton-shimmer" /></div>;
}

export default function DashboardPage() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [businessName, setBusinessName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');

      const [statsRes, clientRes] = await Promise.all([
        supabase.rpc('get_dashboard_stats'),
        supabase.from('clients').select('business_name').eq('id', profile!.client_id).single(),
      ]);

      if (statsRes.error) {
        setError('Failed to load dashboard stats.');
        setLoading(false);
        return;
      }
      if (clientRes.data) setBusinessName(clientRes.data.business_name);
      setStats(statsRes.data as unknown as DashboardStats);
      setLoading(false);
    };

    if (profile?.client_id) fetchData();
  }, [profile]);

  if (error) {
    return (
      <div className="rounded-md border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive flex items-center justify-between">
        <span>{error}</span>
        <button onClick={() => window.location.reload()} className="text-primary hover:underline text-sm font-medium">Retry</button>
      </div>
    );
  }

  const statCards = stats ? [
    { label: 'Yesterday Minutes', value: stats.yesterday_minutes, icon: Clock, color: 'bg-stat-blue/10 text-stat-blue' },
    { label: 'This Week Minutes', value: stats.this_week_minutes, icon: TrendingUp, color: 'bg-stat-green/10 text-stat-green' },
    { label: 'This Month Minutes', value: stats.this_month_minutes, icon: CalendarDays, color: 'bg-stat-purple/10 text-stat-purple' },
    { label: 'Total Calls', value: stats.total_calls_this_month, icon: Phone, color: 'bg-stat-amber/10 text-stat-amber' },
    { label: 'Total SMS', value: stats.total_sms_this_month, icon: MessageSquare, color: 'bg-stat-teal/10 text-stat-teal' },
    { label: 'New Leads', value: stats.new_leads_this_month, icon: Users, color: 'bg-stat-rose/10 text-stat-rose' },
  ] : [];

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold text-foreground">
        {loading ? <span className="skeleton-shimmer inline-block h-7 w-64" /> : `Welcome back, ${businessName}`}
      </h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : statCards.map((s) => <StatCard key={s.label} {...s} />)
        }
      </div>

      <div className="rounded-lg border bg-card p-5 shadow-sm">
        <h2 className="mb-4 text-sm font-medium text-muted-foreground">Daily Call Minutes — Last 14 Days</h2>
        {loading ? (
          <div className="skeleton-shimmer h-64 w-full rounded" />
        ) : stats?.daily_minutes_14d?.length ? (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.daily_minutes_14d}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 92%)" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: 'hsl(215, 16%, 47%)' }}
                tickFormatter={(v: string) => new Date(v + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis tick={{ fontSize: 12, fill: 'hsl(215, 16%, 47%)' }} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: '1px solid hsl(214, 20%, 92%)', fontSize: '13px' }}
                labelFormatter={(v: string) => new Date(v + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              />
              <Bar dataKey="minutes" fill="hsl(217, 91%, 60%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-64 items-center justify-center text-muted-foreground text-sm">
            No call data available yet.
          </div>
        )}
      </div>
    </div>
  );
}
