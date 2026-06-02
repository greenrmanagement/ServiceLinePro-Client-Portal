import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session, loading, profile, profileError } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (profileError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="rounded-lg border bg-card p-8 text-center shadow-sm max-w-md">
          <h2 className="text-lg font-semibold text-foreground mb-2">Account Not Configured</h2>
          <p className="text-muted-foreground text-sm">
            Your account has not been set up yet. Please contact{' '}
            <a href="mailto:sales@servicelinepro.ca" className="text-primary hover:underline">
sales@servicelinepro.ca
            </a>{' '}
            for assistance.
          </p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
