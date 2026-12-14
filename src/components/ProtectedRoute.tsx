import { useEffect, type ReactNode } from 'react';
import { Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  onUnauthenticated: () => void;
}

export function ProtectedRoute({
  children,
  onUnauthenticated,
}: ProtectedRouteProps) {
  const { user, authReady } = useAuth();

  useEffect(() => {
    if (authReady && !user) {
      onUnauthenticated();
    }
  }, [authReady, user, onUnauthenticated]);

  if (!authReady) {
    return (
      <main className="flex-1 bg-light-background py-16">
        <div className="max-w-md mx-auto px-4">
          <div className="bg-light-surface border border-light-outline-variant rounded-lg p-8 text-center flex flex-col items-center gap-3">
            <Shield className="w-7 h-7 text-light-secondary" aria-hidden="true" />
            <p className="font-headline text-[18px] font-semibold text-light-on-surface">
              Verifying your session...
            </p>
            <p className="text-[13px] text-light-on-surface-variant">
              Checking Firebase Authentication status.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (!user) {
    return null;
  }

  return <>{children}</>;
}
