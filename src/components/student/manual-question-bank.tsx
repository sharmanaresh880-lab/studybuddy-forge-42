import { usePortalLanguage } from './portal-language';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { Sparkles, BookOpen, RefreshCw, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { generateManualQuestions } from '@/lib/manual-questions.functions';
import { practiceQuestionSchema, minimumSourcePages, maximumSourcePages, minimumQuestions, maximumQuestions, generationInput } from '@/lib/manual-questions';
import type { StudyMaterial } from '@/lib/study-materials';
import { studyLanguages, languageLabels, isStudyLanguage, languageDirection, languageCodes, type StudyLanguage } from '@/lib/study-languages';
import { mockTestTopics } from '@/lib/student-quiz';
import { matchesMockTopic } from '@/lib/mock-test-materials';
import {ReadAloud} from './study-audio';

type Props = { userId: string; manuals: StudyMaterial[]; view: 'generate' | 'bank' | 'create-test'; onBank: () => void; onRead: (material: StudyMaterial, page?: number) => void };
export function ManualQuestionBank({ userId, manuals, view, onBank, onRead }: Props) {
  const {t} = usePortalLanguage();
  const available = manuals.filter(m => ['PDF','PPTX'].includes(m.type) && m.sections?.length);
  const [topic,setTopic] = useState<string>(mockTestTopics[0]);
  const eligible = available.filter(m => (m.sections?.length ?? 0) >= minimumSourcePages && (view !== 'create-test' || matchesMockTopic(m,topic)));
  const [manualId, setManualId] = useState(eligible[0]?.id ?? '');
  const [start, setStart] = useState(1); const [end, setEnd] = useState(minimumSourcePages);
  const [count, setCount] = useState(minimumQuestions); const [format, setFormat] = useState<'MCQ'|'Q&A'|'Flash Card'>('MCQ');
  const [language, setLanguage] = useState<StudyLanguage>('English');
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  const [requestId, setRequestId] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [languageFilter,setLanguageFilter] = useState('all');
  const client = useQueryClient(); const generate = useServerFn(generateManualQuestions);
  const key = ['student-records', userId, 'manual-questions'];
  const sets = useQuery({ queryKey: key, queryFn: async ({ signal }) => {
    const { data, error } = await supabase.from('manual_question_sets').select().eq('user_id', userId).order('created_at', { ascending: false }).limit(100).abortSignal(signal);
    if (error) throw new Error('Unable to load your question bank.'); return data;
  }, refetchInterval: query => query.state.data?.some(s => s.status === 'generating') ? 5000 : false });
  const material = available.find(m => m.id === manualId);
  const maxPage = material?.sections?.length ?? 1;
  const running = sets.data?.some(s => s.status === 'generating') ?? false;
  const valid = eligible.some(m=>m.id===manualId) && end <= maxPage && generationInput.safeParse({ id: requestId ?? '00000000-0000-4000-8000-000000000000', materialId: manualId, startPage: start, endPage: end, count, format, language }).success;
  const inputClass = 'mt-2 w-full rounded-md border border-input bg-card p-3 text-foreground';
  async function submit() {
    if (!valid || !material) return;
    setBusy(true); setMessage('Reading manual pages and generating questions…');
    const id = requestId ?? crypto.randomUUID(); setRequestId(id);
    try {
      const result = await generate({ data: { id, materialId: manualId, startPage: start, endPage: end, count, format, language } });
      await client.invalidateQueries({ queryKey: key });
      if (result.status === 'completed') { setMessage('Questions saved to your question bank.'); setRequestId(null); onBank(); }
      else setMessage(result.error_message || 'Generation is still running. Check the question bank before starting another request.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to confirm generation. Check the question bank.'); }
    finally { setBusy(false); }
  }
  return <section className="study-library space-y-5 text-foreground">
    <h2 className="flex items-center gap-2 text-xl font-bold">{view === 'bank' ? <><BookOpen />{t('Manual practice questions')}</> : <><Sparkles />{view === 'create-test' ? t('Create Mock Test') : t('Generate from a manual')}</>}</h2>
    {sets.isError && <div role="alert">Unable to load your question bank. <Button variant="outline" onClick={() => void sets.refetch()}><RefreshCw />{t('Retry')}</Button></div>}
    {view !== 'bank' && <form className="space-y-4" onSubmit={e => { e.preventDefault(); void submit(); }}>
      <fieldset disabled={busy || running || sets.isPending || sets.isError} className="space-y-4">
        {view === 'create-test' && <label className="block text-sm">{t('Mock Test Topic')}<select className={inputClass} value={topic} onChange={e=>{const next=e.target.value; setTopic(next); setManualId(available.find(m=>(m.sections?.length??0)>=minimumSourcePages && matchesMockTopic(m,next))?.id??''); setStart(1); setEnd(minimumSourcePages); setRequestId(null);}}>{mockTestTopics.map(item=><option key={item} value={item}>{t(item)}</option>)}</select></label>}
        <label className="block text-sm">{t('Uploaded manual')}<select className={inputClass} value={manualId} onChange={e => { setManualId(e.target.value); setStart(1); setEnd(minimumSourcePages); setRequestId(null); }}>{eligible.length===0 && <option value="">{t('No qualifying manual')}</option>}{eligible.map(m => <option key={m.id} value={m.id}>{t(m.title)}</option>)}</select></label>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <label className="text-sm">{t('From page / slide')}<input type="number" required min={1} max={maxPage} value={start} onChange={e => { setStart(Number(e.target.value)); setRequestId(null); }} className={inputClass} /></label>
          <label className="text-sm">{t('To page / slide')}<input type="number" required min={start + minimumSourcePages - 1} max={Math.min(maxPage,start + maximumSourcePages - 1)} value={end} onChange={e => { setEnd(Number(e.target.value)); setRequestId(null); }} className={inputClass} /></label>
          <label className="text-sm">{t('Questions')}<input type="number" required min={minimumQuestions} max={maximumQuestions} value={count} onChange={e => { setCount(Number(e.target.value)); setRequestId(null); }} className={inputClass} /></label>
          <label className="text-sm">{t('Format')}<select className={inputClass} value={format} onChange={e => { const v=e.target.value; if(v==='MCQ'||v==='Q&A'||v==='Flash Card') setFormat(v); setRequestId(null); }}>{['MCQ','Q&A','Flash Card'].map(v => <option key={v}>{v}</option>)}</select></label>
          <label className="text-sm">{t('Language')}<select className={inputClass} value={language} onChange={e => { const v=e.target.value; if(isStudyLanguage(v)) setLanguage(v); setRequestId(null); }}>{studyLanguages.map(v => <option key={v} value={v}>{languageLabels[v]}</option>)}</select></label>
        </div>
        <p className="text-sm text-muted-foreground">Free source-based practice · No credits required. Prompts use your selected language; excerpts and answers stay in the manual’s original language.</p>
        <p className="text-sm text-muted-foreground">{maxPage} pages / slides · {t('Minimum 100 source pages and 100 questions')}</p>
        {eligible.length === 0 && <p role="alert">Add a {view==='create-test' ? topic : ''} manual with at least 100 pages to generate a practice set.</p>}
        <Button disabled={!valid}><Sparkles />{busy ? t('Generating…') : requestId ? t('Check generation') : view==='create-test' ? t('Create Mock Test') : t('Generate practice questions')}</Button>
      </fieldset>
    </form>}
    <p role="status" className="text-sm text-muted-foreground">{t(message || (running ? 'Generation in progress. Your saved set will appear here when it finishes.' : ''))}</p>
    <Button variant="outline" onClick={view !== 'bank' ? onBank : () => void sets.refetch()}><BookOpen />{view !== 'bank' ? t('View question bank') : t('Refresh question bank')}</Button>
    {view === 'bank' && <>
      <label className="block text-sm">{t('Filter by manual')}<select className={inputClass} value={filter} onChange={e => setFilter(e.target.value)}><option value="all">{t('All manuals')}</option>{available.map(m => <option key={m.id} value={m.id}>{t(m.title)}</option>)}</select></label>
      <label className="block text-sm">{t('Filter by language')}<select className={inputClass} value={languageFilter} onChange={e=>setLanguageFilter(e.target.value)}><option value="all">{t('All languages')}</option>{studyLanguages.map(v=><option key={v} value={v}>{languageLabels[v]}</option>)}</select></label>
      {sets.isPending && <p role="status">{t('Loading saved questions…')}</p>}
      {sets.data?.length === 0 && <p className="text-muted-foreground">{t('No generated practice questions yet.')}</p>}
      {sets.data?.filter(s => (filter === 'all' || s.material_id === filter) && (languageFilter==='all'||s.language===languageFilter)).map(s => {
        const source = available.find(m => m.id === s.material_id);
        const parsed = practiceQuestionSchema.array().safeParse(s.questions);
        return <section key={s.id} className="space-y-4 border-t border-border pt-5">
          <h3 className="break-words font-semibold">{t(s.material_title)}</h3><p className="text-sm text-muted-foreground">{s.format} · {s.language} · Pages {s.start_page}–{s.end_page} · {s.requested_count} questions</p>
          {s.status==='completed' && parsed.success && <Button variant="outline" onClick={()=>{const text=[s.material_title,s.language,...parsed.data.map((q,i)=>`${i+1}. ${q.question}\n${q.options.map((o,j)=>`${String.fromCharCode(65+j)}. ${o}`).join('\n')}`)].join('\n\n');const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`mock-test-${s.language}-${s.id}.txt`;document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);}}><Download />{t('Download test paper')}</Button>}
          {s.status !== 'completed' ? <p role="status">{s.status === 'generating' ? t('Generating…') : s.error_message}</p> : parsed.success ? parsed.data.map((q, i) => <article key={i} dir={languageDirection(s.language)} lang={isStudyLanguage(s.language)?languageCodes[s.language]:'en'} className="break-words rounded-lg border border-border bg-card p-4">
            <p className="font-semibold">{i + 1}. {q.question}</p>
            <ReadAloud text={[q.question,...q.options].join('. ')} languageCode={isStudyLanguage(s.language)?languageCodes[s.language]:'en'}/>
            {q.options.length > 0 && <ul className="mt-3 list-inside list-disc space-y-1 text-sm">{q.options.map(o => <li key={o}>{o}</li>)}</ul>}
            <details className="mt-4 text-sm"><summary className="cursor-pointer text-primary">{t('Show answer and explanation')}</summary><p className="mt-3 font-medium">{q.answer}</p><p className="mt-2">{q.explanation}</p><blockquote className="mt-3 border-l-2 border-border pl-3 text-muted-foreground">{q.sourceQuote}</blockquote></details>
            <div className="mt-3"><Button variant="ghost" size="sm" disabled={!source} onClick={() => { if(source) onRead(source, q.sourcePage); }}>{t('Source page / slide')} {q.sourcePage}</Button></div>
          </article>) : <p role="alert">This saved set could not be read.</p>}
        </section>;
      })}
      {sets.data?.length === 100 && <p className="text-muted-foreground">Showing the latest 100 sets.</p>}
    </>}
  </section>;
}
