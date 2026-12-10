import { usePortalLanguage } from '@/components/student/portal-language';
import { useState } from 'react';
import { Save, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
export function StudentProfile({ userId, initialName, initialId, refresh }: { userId: string; initialName: string; initialId: string; refresh: () => Promise<void> }) {
  const {t} = usePortalLanguage();
  const [name, setName] = useState(initialName);
  const [studentId, setStudentId] = useState(initialId);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save() {
    setBusy(true); setMessage(t('Saving…'));
    try {
      const { error } = await supabase.from('profiles').upsert({ id: userId, display_name: name.trim(), student_id: studentId.trim(), updated_at: new Date().toISOString() });
      if (error) throw error;
      await refresh(); setMessage('Student profile saved');
    } catch { setMessage('Profile not saved. Please retry.'); } finally { setBusy(false); }
  }
  return <section className="study-library space-y-4 border-b border-border pb-6 text-foreground">
    <h2 className="flex items-center gap-2 text-xl font-bold"><User />{t('Student profile')}</h2>
    <form onSubmit={e => { e.preventDefault(); void save(); }} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2"><label className="text-sm">{t('Display name')}<input maxLength={100} value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-card p-3" /></label><label className="text-sm">{t('Student ID')}<input maxLength={100} value={studentId} onChange={e => setStudentId(e.target.value)} className="mt-2 w-full rounded-md border border-input bg-card p-3" /></label></div>
      <Button disabled={busy}><Save />{busy ? t('Saving…') : t('Save profile')}</Button><p role="status" className="text-sm text-muted-foreground">{t(message)}</p>
    </form>
  </section>;
}
