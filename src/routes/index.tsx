import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import {
  BookOpen,
  FileText,
  Brain,
  ClipboardCheck,
  BarChart3,
  Upload,
  Star,
  Lock,
  User,
  Timer,
  Trophy,
  Highlighter,
  Eye,
  Search,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StudyLibrary } from "@/components/study-library";
import type { User as StudentUser } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useStudentSession } from '@/components/student/student-session';
import { StudentLogin } from '@/components/student/student-login';
import { StudentMaterial } from '@/components/student/student-material';
import { StudentQuiz } from '@/components/student/student-quiz';
import { StudentDashboard } from '@/components/student/student-dashboard';
import { ManualQuestionBank } from '@/components/student/manual-question-bank';
import { StudentProfile } from '@/components/student/student-profile';
import { useStudentRecords } from '@/components/student/use-student-records';
import { roboticsMaterials, roboticsSubjects } from "@/lib/robotics-materials";
import { mockTestTopics } from '@/lib/student-quiz';
import { downloadStudyMaterial, type StudyMaterial as Book } from "@/lib/study-materials";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tayari Jeet Ki — Student Knowledge-Check Portal" },
      {
        name: "description",
        content:
          "Private student progress, robotics manuals and practice for industrial robots, cobots and autonomous robots.",
      },
      { property: "og:title", content: "Tayari Jeet Ki — Study Materials & Practice" },
      { property: "og:description", content: "Study industrial robotics, cobots and autonomous robots with uploaded manuals, private notes and saved quiz scores." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TayariJeetKi,
});

const subjects = roboticsSubjects;
const preloadedBooks: Book[] = roboticsMaterials;

type Question = {
  bookId: string;
  type: string;
  q: string;
  answer: string;
  options?: string[];
};

const questionBank: Question[] = [
  { bookId: 'uploaded-irc5', type: 'MCQ', q: 'What is TCP in robot programming?', options: ['Tool Center Point', 'Total Control Program', 'Torque Control Path', 'Tool Current Position'], answer: 'Tool Center Point' },
  { bookId: 'uploaded-cobot-handbook', type: 'Q&A', q: 'Why is a cobot application risk assessment required?', answer: 'It identifies application hazards and determines protective measures before collaborative operation.' },
  { bookId: 'uploaded-amr-assessment', type: 'Flash Card', q: 'AMR', answer: 'Autonomous Mobile Robot: a mobile robot that navigates its environment.' },
];

type GenItem = { q?: string; front?: string; answer?: string; back?: string; options?: string[] };

function buildGeneratedItems({
  topic,
  language,
  count,
  mode,
}: {
  topic: string;
  language: string;
  count: number | string;
  mode: string;
}): GenItem[] {
  const baseTopic = topic || "Industrial Robotics";
  return Array.from({ length: Number(count || 5) }, (_, i) => {
    const n = i + 1;
    if (mode === "Flash Card")
      return {
        front: `${baseTopic} Key Term ${n}`,
        back: `${language}: Short revision point for ${baseTopic} concept ${n}.`,
      };
    if (mode === "MCQ")
      return {
        q: `${language}: Which statement is correct for ${baseTopic} concept ${n}?`,
        answer: `Correct principle of ${baseTopic} concept ${n}`,
        options: ["Correct principle", "Wrong sequence", "Unsafe method", "Unrelated tool"],
      };
    return {
      q: `${language}: Explain ${baseTopic} concept ${n}.`,
      answer: `This answer explains ${baseTopic} concept ${n} using basic definition, application and industrial example.`,
    };
  });
}

function TayariJeetKi() {
  const { user, loading, error } = useStudentSession();
  if (loading) return <div className="study-library min-h-screen bg-background p-8 text-foreground" role="status">Checking sign-in…</div>;
  if (error) return <div className="study-library min-h-screen bg-background p-8 text-foreground"><p role="alert">{error}</p><Button onClick={() => window.location.reload()}>Retry</Button></div>;
  if (!user) return <StudentLogin />;
  return <StudentPortal key={user.id} user={user} />;
}

function StudentPortal({ user }: { user: StudentUser }) {
  const records = useStudentRecords(user.id);
  const { signOut } = useStudentSession();
  const [signoutError, setSignoutError] = useState('');
  const [active, setActive] = useState("Bookshelf");
  const [selectedBook, setSelectedBook] = useState<Book | undefined>(preloadedBooks[0]);
  const [sourcePage, setSourcePage] = useState<number | undefined>();
  const [topic, setTopic] = useState<string>(mockTestTopics[0]);
  const [language, setLanguage] = useState("English");
  const [count, setCount] = useState<number | string>(5);
  const [mode, setMode] = useState("MCQ");
  const [mockType, setMockType] = useState("MCQ");
  const [generated, setGenerated] = useState<GenItem[]>(
    buildGeneratedItems({ topic, language, count, mode }),
  );


  const selectedQuestions = useMemo(
    () => questionBank.filter((q) => q.bookId === selectedBook?.id),
    [selectedBook],
  );
  if (records.isPending) return <div className="study-library min-h-screen bg-background p-8 text-foreground" role="status">Loading your study records…</div>;
  if (records.isError || !records.data) return <div className="study-library min-h-screen bg-background p-8 text-foreground"><p role="alert">Unable to load your saved records.</p><Button onClick={() => void records.refetch()}>Retry</Button><Button variant="outline" onClick={() => void signOut()}>Sign out</Button></div>;
  const { materials, attempts, profile } = records.data;
  const selectedRecord = materials.find(m => m.material_id === selectedBook?.id);
  const readBook = (book: Book, page?: number) => { setSourcePage(page); setSelectedBook(book); setActive('View Books'); };

  const nav = [
    "Bookshelf",
    "View Books",
    "Build Question Bank",
    "Question Bank",
    "Create Mock Test",
    "Appear Mock Test",
    "My Dashboard",
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#070b18] via-[#0b1020] to-[#0a0f25] text-white">
      <header className="border-b border-cyan-400/10 bg-[#0b1020]/70 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-orange-400 to-cyan-300 bg-clip-text text-transparent">
              Tayari Jeet Ki
            </h1>
            <p className="text-xs text-slate-400">
              Bookshelf • Question Bank • Flash Cards • Mock Test • Reports
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <User size={16} /><span className="hidden max-w-48 truncate sm:inline">{profile?.display_name || user.email || 'Student'}{profile?.student_id ? ` · ${profile.student_id}` : ''}</span>
            <div className="study-library"><Button variant="outline" onClick={async () => { try { await signOut(); } catch { setSignoutError('Unable to sign out. Please retry.'); } }}>Sign out</Button></div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6 grid md:grid-cols-[240px_1fr] gap-6">
        <aside className="bg-[#0b1020] border border-cyan-400/10 rounded-2xl p-3 h-fit md:sticky md:top-24">
          {nav.map((item) => (
            <button
              key={item}
              onClick={() => setActive(item)}
              className={`w-full text-left px-4 py-3 rounded-xl mb-1 transition-colors ${
                active === item
                  ? "bg-orange-500 text-white"
                  : "hover:bg-cyan-400/10 text-slate-300"
              }`}
            >
              {item}
            </button>
          ))}
        </aside>

        <main className="min-w-0 space-y-5">
          {signoutError && <p role="alert">{signoutError}</p>}
          {active === "Bookshelf" && (
            <StudyLibrary materials={preloadedBooks} subjects={subjects} onRead={readBook} />
          )}

          {active === "View Books" && selectedBook && (
            <section className="grid xl:grid-cols-[260px_minmax(0,1fr)] gap-5">
              <Panel title="Books" icon={<BookOpen />}>
                <div className="max-h-96 space-y-2 overflow-y-auto">
                  {preloadedBooks.map((book) => (
                    <button
                      key={book.id}
                      onClick={() => { setSourcePage(undefined); setSelectedBook(book); }}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        selectedBook.id === book.id
                          ? "border-orange-400 bg-orange-500/10"
                          : "border-cyan-400/10 bg-[#11182b]"
                      }`}
                    >
                      <p className="font-semibold text-sm">{book.title}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {book.subject} • {book.type}
                      </p>
                    </button>
                  ))}
                </div>
              </Panel>
              <Panel title={selectedBook.title} icon={<Eye />}>
                <div className="study-library mb-4 flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => setActive("Bookshelf")}><BookOpen /> Back to materials</Button>
                  {!selectedBook.originalFile && <Button onClick={() => downloadStudyMaterial(selectedBook)}><Download /> Download notes</Button>}
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedBook.tags.map((t) => (
                    <span
                      key={t}
                      className="text-xs px-2 py-1 rounded-lg bg-cyan-400/10 text-cyan-200 border border-cyan-400/20"
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <StudentMaterial key={`${selectedBook.id}-${sourcePage ?? "saved"}`} material={selectedBook} {...(sourcePage ? { initialPage: sourcePage } : {})} userId={user.id} {...(selectedRecord ? { record: selectedRecord } : {})} refresh={records.refresh} />
                {selectedQuestions.length > 0 && (
                  <div className="mt-5">
                    <p className="text-sm text-cyan-300 mb-2">Related questions</p>
                    <ul className="text-sm space-y-1 text-slate-300 list-disc pl-5">
                      {selectedQuestions.map((q, i) => (
                        <li key={i}>{q.q}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </Panel>
            </section>
          )}

          {active === "Build Question Bank" && <ManualQuestionBank userId={user.id} manuals={roboticsMaterials} view="generate" onBank={() => setActive('Question Bank')} onRead={readBook} />}

          {active === "Question Bank" && <>
            <ManualQuestionBank userId={user.id} manuals={roboticsMaterials} view="bank" onBank={() => setActive('Question Bank')} onRead={readBook} />
            <Panel title="Read Question Bank" icon={<FileText />}>
              <div className="grid md:grid-cols-3 gap-4">
                {questionBank.map((q, i) => (
                  <Card
                    key={i}
                    className="bg-[#11182b] border border-cyan-400/10 text-white rounded-2xl"
                  >
                    <CardContent className="p-4">
                      <p className="text-xs text-orange-300 mb-2">{q.type}</p>
                      <p className="font-semibold mb-2">{q.q}</p>
                      <p className="text-sm text-slate-300">{q.answer}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </Panel>
          </>}

          {active === "Create Mock Test" && (
            <Panel title="Create Mock Test On The Spot" icon={<ClipboardCheck />}>
              <div className="grid md:grid-cols-3 gap-4">
                <SelectField label="Mock Test Topic" value={topic} onChange={setTopic} options={[...mockTestTopics]} />
                <SelectField
                  label="Mock Test Style"
                  value={mockType}
                  onChange={setMockType}
                  options={["MCQ", "Short Question Answer", "Long Question Answer"]}
                />
                <Field label="Number of Questions" value={String(count)} onChange={(v) => setCount(v)} />
              </div>
              <div className="mt-4 border border-dashed border-cyan-400/40 rounded-2xl p-6 text-center bg-black/20">
                <Upload className="mx-auto text-cyan-300 mb-2" />
                <p>Upload previous question paper: PDF / Word</p>
              </div>
              <Button
                className="mt-4 bg-cyan-500 hover:bg-cyan-600"
                onClick={() =>
                  setGenerated(
                    buildGeneratedItems({
                      topic,
                      language,
                      count,
                      mode: mockType.includes("MCQ") ? "MCQ" : "Q&A",
                    }),
                  )
                }
              >
                Create Mock Test
              </Button>
            </Panel>
          )}

          {active === "Appear Mock Test" && <StudentQuiz refresh={records.refresh} />}

          {active === "My Dashboard" && <>
            <StudentProfile userId={user.id} initialName={profile?.display_name ?? ''} initialId={profile?.student_id ?? ''} refresh={records.refresh} />
            <StudentDashboard materials={materials} attempts={attempts} books={preloadedBooks} onRead={readBook} />
          </>}

        </main>
      </div>
    </div>
  );
}

function Panel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Card className="bg-[#0b1020] border border-cyan-400/20 text-white rounded-2xl shadow-[0_0_30px_rgba(0,255,255,0.06)]">
      <CardContent className="p-5">
        <div className="flex items-center gap-2 mb-4 text-xl font-bold text-cyan-200">
          {icon}
          {title}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm text-slate-400">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={!onChange}
        className="mt-1 w-full bg-black/30 border border-cyan-400/20 rounded-xl p-3 outline-none text-white"
      />
    </label>
  );
}

function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="text-sm text-slate-400">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full bg-black/30 border border-cyan-400/20 rounded-xl p-3 outline-none text-white"
      >
        {options.map((o) => (
          <option className="bg-[#0b1020]" key={o}>
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}

function GeneratedList({ generated, mode }: { generated: GenItem[]; mode: string }) {
  return (
    <div className="grid md:grid-cols-2 gap-4 mt-5">
      {generated.map((g, i) => (
        <div key={i} className="p-4 rounded-2xl bg-[#11182b] border border-cyan-400/10">
          <div className="flex gap-2 items-center text-orange-300 text-sm mb-2">
            <Star size={15} />
            {mode} {i + 1}
          </div>
          <p className="font-semibold">{g.q || g.front}</p>
          <p className="text-sm text-slate-300 mt-2">{g.answer || g.back}</p>
          {g.options && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {g.options.map((o) => (
                <span key={o} className="text-xs bg-black/30 rounded-lg p-2">
                  {o}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <Card className="bg-[#0b1020] border border-cyan-400/20 text-white rounded-2xl">
      <CardContent className="p-5">
        <div className="text-cyan-300 mb-3">{icon}</div>
        <p className="text-3xl font-bold text-orange-300">{value}</p>
        <p className="text-sm text-slate-400">{label}</p>
      </CardContent>
    </Card>
  );
}
