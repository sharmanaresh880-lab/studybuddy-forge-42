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
import { StudentProfile } from '@/components/student/student-profile';
import { useStudentRecords } from '@/components/student/use-student-records';
import { importedStudyMaterials } from "@/lib/imported-study-materials";
import { additionalStudyMaterials, downloadStudyMaterial, type StudyMaterial as Book } from "@/lib/study-materials";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tayari Jeet Ki — Student Knowledge-Check Portal" },
      {
        name: "description",
        content:
          "Bookshelf, question bank, flash cards, mock tests and reports for industrial training students.",
      },
      { property: "og:title", content: "Tayari Jeet Ki — Study Materials & Practice" },
      { property: "og:description", content: "Read and download industrial training revision notes across 20 subjects, then practice with question banks and mock tests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TayariJeetKi,
});

const subjects = [
  "Industrial Automation Basics",
  "Advanced PLC Programming",
  "CNC Machine Operations",
  "Robotics in Manufacturing",
  "Lean Manufacturing",
  "Six Sigma Green Belt",
  "Industrial IoT",
  "Process Control Systems",
  "Hydraulics & Pneumatics",
  "Quality Control Tools",
  "Electrical Maintenance",
  "Mechanical Design Basics",
  "Advanced Welding Techniques",
  "Supply Chain in Manufacturing",
  "Production Planning",
  "Instrumentation Engineering",
  "Industrial Safety",
  "Maintenance Planning",
  "SCADA Systems",
  "Additive Manufacturing",
];



const preloadedBooks: Book[] = [
  ...importedStudyMaterials,
  {
    id: "pdf-001",
    subject: "Industrial Automation Basics",
    type: "Notes",
    title: "Book 1: Industrial Automation Basics",
    author: "Tayari Jeet Ki Repository",
    pages: 42,
    tags: ["Sensors", "Actuators", "PLC", "Control Logic"],
    content: `Industrial Automation Basics

Automation means using control systems, sensors, actuators, drives, PLCs, HMIs and industrial networks to operate machines with minimum manual intervention. A typical automated system has input devices, a controller, output devices and safety devices.

Important topics:
1. Sensor selection based on object type, range and environment.
2. Actuator selection based on force, speed and motion requirement.
3. PLC scan cycle: read inputs, execute logic, update outputs.
4. Safety interlocks for emergency stop, guard door and overload protection.
5. Basic troubleshooting using signal tracing and sequence verification.`,
  },
  {
    id: "pdf-002",
    subject: "Robotics in Manufacturing",
    type: "Notes",
    title: "Book 2: Robotics in Manufacturing",
    author: "Tayari Jeet Ki Repository",
    pages: 55,
    tags: ["Robot", "Cobot", "TCP", "Safety", "Applications"],
    content: `Robotics in Manufacturing

Industrial robots are programmable machines used for welding, material handling, machine tending, palletizing, painting and inspection. Cobots are collaborative robots designed to work near humans when the application risk assessment permits it.

Important topics:
1. Robot axes, payload, reach and repeatability.
2. Tool Center Point setup for accurate teaching.
3. Work envelope and restricted zones.
4. Common applications: pick and place, palletizing, welding and gluing.
5. Safety: risk assessment, speed limits, emergency stop and protective devices.`,
  },
  {
    id: "pdf-003",
    subject: "Lean Manufacturing",
    type: "Notes",
    title: "Book 3: Lean Manufacturing Quick Guide",
    author: "Tayari Jeet Ki Repository",
    pages: 36,
    tags: ["5S", "Kaizen", "Waste", "Value Stream"],
    content: `Lean Manufacturing Quick Guide

Lean manufacturing focuses on improving value and reducing waste. The main aim is to deliver the right product, at the right time, with minimum waste and stable quality.

Important topics:
1. Seven wastes: overproduction, waiting, transport, over-processing, inventory, motion and defects.
2. 5S: sort, set in order, shine, standardize and sustain.
3. Kaizen means continuous improvement.
4. Value stream mapping helps identify value-added and non-value-added steps.
5. Standard work improves consistency and training quality.`,
  },
  ...additionalStudyMaterials,
];

type Question = {
  bookId: string;
  type: string;
  q: string;
  answer: string;
  options?: string[];
};

const questionBank: Question[] = [
  { bookId: "pdf-001", type: "MCQ", q: "Which device reads field conditions in an automation system?", options: ["Sensor", "Actuator", "Relay output", "Motor"], answer: "Sensor" },
  { bookId: "pdf-001", type: "Q&A", q: "What is a PLC scan cycle?", answer: "A PLC scan cycle reads inputs, executes the program logic, and updates outputs repeatedly." },
  { bookId: "pdf-001", type: "Flash Card", q: "PLC", answer: "Programmable Logic Controller used to control machines and automation sequences." },
  { bookId: "pdf-002", type: "MCQ", q: "What is TCP in robot programming?", options: ["Tool Center Point", "Total Control Program", "Torque Control Path", "Tool Current Position"], answer: "Tool Center Point" },
  { bookId: "pdf-002", type: "Q&A", q: "Why is robot risk assessment required?", answer: "It identifies hazards, estimates risk, and defines control measures before operating the robot cell." },
  { bookId: "pdf-002", type: "Flash Card", q: "Repeatability", answer: "The robot's ability to return to the same position again and again." },
  { bookId: "pdf-003", type: "MCQ", q: "Which Lean method focuses on workplace organization?", options: ["5S", "TCP", "SCADA", "PID"], answer: "5S" },
  { bookId: "pdf-003", type: "Q&A", q: "What is Kaizen?", answer: "Kaizen is continuous improvement through small, regular improvements in process and work methods." },
  { bookId: "pdf-003", type: "Flash Card", q: "Seven Wastes", answer: "Overproduction, waiting, transport, over-processing, inventory, motion and defects." },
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
  const baseTopic = topic || "Industrial Automation";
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
  const [signoutError, setSignoutError] = useState('');
  const [active, setActive] = useState("Bookshelf");
  const [selectedBook, setSelectedBook] = useState<Book | undefined>(preloadedBooks[0]);
  const [topic, setTopic] = useState("Robotics in Manufacturing");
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
  if (records.isError || !records.data) return <div className="study-library min-h-screen bg-background p-8 text-foreground"><p role="alert">Unable to load your saved records.</p><Button onClick={() => void records.refetch()}>Retry</Button><Button variant="outline" onClick={() => void supabase.auth.signOut()}>Sign out</Button></div>;
  const { materials, attempts, profile } = records.data;
  const selectedRecord = materials.find(m => m.material_id === selectedBook?.id);
  const readBook = (book: Book) => { setSelectedBook(book); setActive('View Books'); };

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
            <div className="study-library"><Button variant="outline" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) setSignoutError('Unable to sign out. Please retry.'); }}>Sign out</Button></div>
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
                      onClick={() => setSelectedBook(book)}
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
                <StudentMaterial key={selectedBook.id} material={selectedBook} userId={user.id} {...(selectedRecord ? { record: selectedRecord } : {})} refresh={records.refresh} />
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

          {active === "Build Question Bank" && (
            <Panel title="Generate Questions, Answers and Flash Cards" icon={<Brain />}>
              <div className="grid md:grid-cols-4 gap-4">
                <Field label="Topic / Book Section" value={topic} onChange={setTopic} />
                <SelectField
                  label="Language"
                  value={language}
                  onChange={setLanguage}
                  options={["English", "Hindi", "Marathi"]}
                />
                <SelectField
                  label="Format"
                  value={mode}
                  onChange={setMode}
                  options={["MCQ", "Q&A", "Flash Card"]}
                />
                <Field label="Number" value={String(count)} onChange={(v) => setCount(v)} />
              </div>
              <Button
                className="mt-4 bg-orange-500 hover:bg-orange-600"
                onClick={() =>
                  setGenerated(buildGeneratedItems({ topic, language, count, mode }))
                }
              >
                Generate Bank
              </Button>
              <GeneratedList generated={generated} mode={mode} />
            </Panel>
          )}

          {active === "Question Bank" && (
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
          )}

          {active === "Create Mock Test" && (
            <Panel title="Create Mock Test On The Spot" icon={<ClipboardCheck />}>
              <div className="grid md:grid-cols-3 gap-4">
                <Field label="Mock Test Topic" value={topic} onChange={setTopic} />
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
