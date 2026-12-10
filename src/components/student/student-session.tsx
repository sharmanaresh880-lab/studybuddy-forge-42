import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';

const StudentSession = createContext<{ user: User | null; loading: boolean; error: string }>({ user: null, loading: true, error: '' });
export function StudentSessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    let alive = true;
    let transitioned = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!['SIGNED_IN', 'SIGNED_OUT', 'USER_UPDATED'].includes(event)) return;
      transitioned = true;
      if (!alive) return;
      setUser(session?.user ?? null);
      setLoading(false);
      setError('');
      queryClient.removeQueries({ queryKey: ['student-records'] });
      void router.invalidate();
    });
    void supabase.auth.getUser().then(({ data, error: authError }) => {
      if (!alive || transitioned) return;
      setUser(data.user);
      if (authError && authError.name !== 'AuthSessionMissingError') setError('Unable to check your sign-in. Please refresh and try again.');
      setLoading(false);
    });
    return () => { alive = false; subscription.unsubscribe(); };
  }, [queryClient, router]);
  return <StudentSession.Provider value={{ user, loading, error }}>{children}</StudentSession.Provider>;
}
export const useStudentSession = () => useContext(StudentSession);
