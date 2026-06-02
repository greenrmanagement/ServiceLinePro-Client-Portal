import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import logo from '@/assets/logo.png';
import {
  LayoutDashboard,
  Users,
  Phone,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/leads', label: 'Leads', icon: Users },
  { to: '/calls', label: 'Call Log', icon: Phone },
  { to: '/sms', label: 'SMS Log', icon: MessageSquare },
];

export function AppLayout() {
  const { profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const isAdmin = profile?.role === 'admin';

  useEffect(() => {
    if (!profile?.client_id) return;
    supabase
      .from('clients')
      .select('business_name')
      .eq('id', profile.client_id)
      .single()
      .then(({ data }) => {
        if (data) setBusinessName(data.business_name);
      });
  }, [profile?.client_id]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const allItems = isAdmin
    ? [...navItems, { to: '/settings', label: 'Settings', icon: Settings }]
    : navItems;

  return (
    <div className="flex min-h-screen w-full">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/20 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-60 flex flex-col bg-navy text-navy-foreground transition-transform lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-sidebar-border">
          <span className="text-sm font-semibold text-navy-foreground truncate">
            {businessName || 'Loading...'}
          </span>
          <button onClick={() => setMobileOpen(false)} className="lg:hidden text-navy-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4">
          {allItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-navy-light text-primary-foreground border-l-2 border-primary'
                    : 'text-navy-foreground hover:bg-navy-light hover:text-primary-foreground'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top bar */}
        <header className="flex h-16 items-center justify-between border-b bg-card px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden text-foreground"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-foreground hidden sm:block">
              {profile?.full_name}
            </span>
          </div>

          <img src={logo} alt="ServiceLine Pro" className="h-7" />

          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </header>

        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
