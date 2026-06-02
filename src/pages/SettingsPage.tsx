import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Settings, Users } from 'lucide-react';

interface Client {
  business_name: string;
  plan_type: string;
  status: string;
}

interface ProfileUser {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

export default function SettingsPage() {
  const { profile } = useAuth();
  const [client, setClient] = useState<Client | null>(null);
  const [users, setUsers] = useState<ProfileUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      const [clientRes, usersRes] = await Promise.all([
        supabase.from('clients').select('business_name, plan_type, status').eq('id', profile!.client_id).single(),
        supabase.from('profiles').select('id, full_name, email, role').eq('client_id', profile!.client_id),
      ]);
      if (clientRes.data) setClient(clientRes.data);
      if (usersRes.data) setUsers(usersRes.data);
      setLoading(false);
    };
    if (profile?.client_id) fetch();
  }, [profile]);

  if (loading) {
    return <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton-shimmer h-16 w-full rounded-lg" />)}</div>;
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-xl font-semibold text-foreground">Settings</h1>

      <div className="rounded-lg border bg-card p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-foreground font-medium">
          <Settings className="h-4 w-4" />
          Organization
        </div>
        <div className="grid grid-cols-2 gap-y-2 text-sm">
          <span className="text-muted-foreground">Business Name</span>
          <span className="text-foreground">{client?.business_name || '—'}</span>
          <span className="text-muted-foreground">Plan</span>
          <span className="text-foreground capitalize">{client?.plan_type || '—'}</span>
          <span className="text-muted-foreground">Status</span>
          <span className="text-foreground capitalize">{client?.status || '—'}</span>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-5 shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-foreground font-medium">
          <Users className="h-4 w-4" />
          Portal Users
        </div>
        <div className="divide-y">
          {users.map(u => (
            <div key={u.id} className="flex items-center justify-between py-2 text-sm">
              <div>
                <p className="text-foreground font-medium">{u.full_name}</p>
                <p className="text-muted-foreground text-xs">{u.email}</p>
              </div>
              <span className="text-xs text-muted-foreground capitalize">{u.role}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Need to make changes? Contact{' '}
        <a href="mailto:sales@servicelinepro.ca" className="text-primary hover:underline">sales@servicelinepro.ca</a>
      </p>
    </div>
  );
}
