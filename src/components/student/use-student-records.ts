import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
export function useStudentRecords(userId: string) {
  const client = useQueryClient();
  const key = ['student-records', userId];
  const query = useQuery({ queryKey: key, queryFn: async () => {
    const [materials, attempts, profile] = await Promise.all([
      supabase.from('student_materials').select().eq('user_id', userId).order('updated_at', { ascending: false }).limit(500),
      supabase.from('quiz_attempts').select().eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
      supabase.from('profiles').select().eq('id', userId).maybeSingle(),
    ]);
    if (materials.error || attempts.error || profile.error) throw new Error('Unable to load your saved records.');
    return { materials: materials.data ?? [], attempts: attempts.data ?? [], profile: profile.data };
  }});
  return { ...query, refresh: () => client.invalidateQueries({ queryKey: key }) };
}
