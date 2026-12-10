import { Button } from '@/components/ui/button';
import type { Database } from '@/integrations/supabase/types';
import type { StudyMaterial } from '@/lib/study-materials';
type MaterialRecord = Database['public']['Tables']['student_materials']['Row'];
type Attempt = Database['public']['Tables']['quiz_attempts']['Row'];
export function StudentDashboard({ materials, attempts, books, onRead }: { materials: MaterialRecord[]; attempts: Attempt[]; books: StudyMaterial[]; onRead: (book: StudyMaterial) => void }) {
  materials = materials.filter(record => books.some(book => book.id === record.material_id));
  const best = attempts.length ? Math.max(...attempts.map(a => Math.round(a.score / a.total * 100))) : 0;
  return <section className="study-library space-y-6 text-foreground">
    <h2 className="text-xl font-bold">My Dashboard</h2>
    <dl className="grid grid-cols-2 gap-4 border-y border-border py-5 md:grid-cols-4">{[['Materials started', materials.length], ['Completed', materials.filter(m => m.completed).length], ['Saved notes', materials.filter(m => m.note.trim()).length], ['Best quiz score', `${best}%`]].map(([label, value]) => <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="mt-2 text-2xl font-bold text-primary">{value}</dd></div>)}</dl>
    <h3 className="font-semibold">Continue studying</h3>
    {!materials.length && <p className="text-muted-foreground">No saved study progress yet.</p>}
    {materials.map(record => { const book = books.find(b => b.id === record.material_id); if (!book) return null; return <div key={record.material_id} className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3"><div className="min-w-0 flex-1"><p className="break-words font-medium">{book.title}</p><p className="text-sm text-muted-foreground">{record.completed ? 'Completed' : 'In progress'} · Page {record.page_index + 1}{record.note.trim() ? ' · Note saved' : ''}</p></div><Button variant="outline" onClick={() => onRead(book)}>Continue reading</Button></div>; })}
    <h3 className="font-semibold">Quiz history</h3>
    {!attempts.length && <p className="text-muted-foreground">No completed quizzes yet.</p>}
    <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="py-3 pr-4">Quiz</th><th className="py-3 pr-4">Score</th><th className="py-3">Date</th></tr></thead><tbody>{attempts.map(a => <tr key={a.id} className="border-t border-border"><td className="py-3 pr-4">{a.topic}</td><td className="py-3 pr-4 whitespace-nowrap">{a.score} / {a.total} ({Math.round(a.score / a.total * 100)}%)</td><td className="py-3 whitespace-nowrap">{new Date(a.created_at).toLocaleString()}</td></tr>)}</tbody></table></div>
    {attempts.length === 100 && <p className="text-sm text-muted-foreground">Showing your latest 100 attempts.</p>}
  </section>;
}
