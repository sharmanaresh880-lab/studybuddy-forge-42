import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, type ReactNode } from "react";
import {
  BookOpen,
  FileText,
  Brain,
  ClipboardCheck,
  BarChart3,
  Upload,
  Plus,
  Star,
  Lock,
  User,
  Timer,
  Trophy,
  Highlighter,
  Eye,
  Search,
  Layers,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Tayari Jeet Ki — Student Knowledge-Check Portal" },
      {
        name: "description",
        content:
          "Bookshelf, question bank, flash cards, mock tests and reports for industrial training students.",
      },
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

const defaultPassword = "student@123";

type Book = {
  id: string;
  subject: string;
  type: string;
  title: string;
  author: string;
  pages: number;
  tags: string[];
  content: string;
};

const preloadedBooks: Book[] = [
  {
    id: "pdf-001",
    subject: "Industrial Automation Basics",
    type: "PDF",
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
    type: "PDF",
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
    type: "PDF",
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
  const [loggedIn, setLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [active, setActive] = useState("Bookshelf");
  const [selectedBook, setSelectedBook] = useState<Book>(preloadedBooks[0]);
  const [highlight, setHighlight] = useState(
    "PLC scan cycle and robot TCP are important revision topics.",
  );
  const [topic, setTopic] = useState("Robotics in Manufacturing");
  const [language, setLanguage] = useState("English");
  const [count, setCount] = useState<number | string>(5);
  const [mode, setMode] = useState("MCQ");
  const [mockType, setMockType] = useState("MCQ");
  const [generated, setGenerated] = useState<GenItem[]>(
    buildGeneratedItems({ topic, language, count, mode }),
  );
  const [answers, setAnswers] = useState<Record<number, boolean>>({});

  const selectedQuestions = useMemo(
    () => questionBank.filter((q) => q.bookId === selectedBook.id),
    [selectedBook],
  );
  const score = Object.values(answers).filter(Boolean).length;

  if (!loggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#070b18] via-[#0b1020] to-[#0a0f25] flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-[#0b1020] border border-cyan-400/20 text-white rounded-2xl shadow-[0_0_60px_rgba(0,255,255,0.12)]">
          <CardContent className="p-8">
            <div className="text-center mb-6">
              <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-cyan-400 mb-3">
                <Lock className="text-white" />
              </div>
              <h1 className="text-2xl font-bold">Tayari Jeet Ki</h1>
              <p className="text-sm text-slate-400">Student knowledge-check portal</p>
            </div>
            <label className="block mb-3">
              <span className="text-sm text-slate-400 flex items-center gap-2">
                <User size={14} /> Student ID
              </span>
              <input className="mt-1 w-full bg-black/30 border border-cyan-400/20 rounded-xl p-3 outline-none" placeholder="student01" />
            </label>
            <label className="block mb-2">
              <span className="text-sm text-slate-400">Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter default password"
                className="mt-1 w-full bg-black/30 border border-cyan-400/20 rounded-xl p-3 outline-none"
              />
            </label>
            <p className="text-xs text-slate-500 mb-5">Default password: {defaultPassword}</p>
            <Button
              className="w-full bg-orange-500 hover:bg-orange-600"
              onClick={() => setLoggedIn(password === defaultPassword)}
            >
              Sign in
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
            <Search size={16} /> <span className="hidden sm:inline">student01</span>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-6 grid md:grid-cols-[240px_1fr] gap-6">
        <aside className="bg-[#0b1020] border border-cyan-400/10 rounded-2xl p-3 h-fit sticky top-24">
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

        <main className="space-y-5">
          {active === "Bookshelf" && (
            <section className="grid md:grid-cols-2 gap-5">
              <Panel title="Upload Material" icon={<Upload />}>
                <div className="border-2 border-dashed border-cyan-400/40 rounded-2xl p-8 text-center bg-black/20">
                  <Upload className="mx-auto text-cyan-300 mb-3" />
                  <p className="font-semibold">Upload learning material</p>
                  <p className="text-sm text-slate-400 mt-1">
                    Repository format: Subject → Book / Paper / Report / Notes → File
                  </p>
                  <Button className="mt-4 bg-orange-500 hover:bg-orange-600">
                    <Plus size={16} className="mr-1" /> Add Material
                  </Button>
                </div>
              </Panel>
              <Panel title="Subjects" icon={<Layers />}>
                <div className="grid grid-cols-2 gap-2 max-h-96 overflow-auto pr-1">
                  {subjects.map((s) => (
                    <div
                      key={s}
                      className="text-sm px-3 py-2 rounded-lg bg-[#11182b] border border-cyan-400/10"
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </Panel>
            </section>
          )}

          {active === "View Books" && (
            <section className="grid md:grid-cols-[300px_1fr] gap-5">
              <Panel title="Books" icon={<BookOpen />}>
                <div className="space-y-2">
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
                        {book.subject} • {book.pages} pages • {book.type}
                      </p>
                    </button>
                  ))}
                </div>
              </Panel>
              <Panel title={selectedBook.title} icon={<Eye />}>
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
                <pre className="whitespace-pre-wrap text-sm text-slate-200 bg-black/30 p-4 rounded-xl border border-cyan-400/10 font-sans">
                  {selectedBook.content}
                </pre>
                <div className="mt-5">
                  <p className="text-sm text-orange-300 flex items-center gap-2 mb-2">
                    <Highlighter size={14} /> My Highlight Note
                  </p>
                  <textarea
                    value={highlight}
                    onChange={(e) => setHighlight(e.target.value)}
                    className="w-full min-h-24 bg-black/30 rounded-xl p-3 outline-none border border-orange-400/20"
                  />
                </div>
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

          {active === "Appear Mock Test" && (
            <Panel title="Appear for Mock Test" icon={<Timer />}>
              <div className="flex items-center gap-3 mb-4 text-sm text-slate-300">
                <Timer size={18} /> Time: 20 minutes <span>•</span> Topic: {topic}
              </div>
              <div className="space-y-4">
                {generated.slice(0, 5).map((g, i) => (
                  <div
                    key={i}
                    className="p-4 bg-[#11182b] rounded-2xl border border-cyan-400/10"
                  >
                    <p className="font-semibold mb-3">
                      Q{i + 1}. {g.q || g.front}
                    </p>
                    <input
                      className="w-full bg-black/30 border border-cyan-400/20 rounded-xl p-3 outline-none"
                      placeholder="Type answer here"
                      onChange={(e) =>
                        setAnswers({ ...answers, [i]: e.target.value.length > 3 })
                      }
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4 p-4 rounded-2xl bg-orange-500/10 border border-orange-400/30">
                Current attempted score indicator: {score} / {generated.slice(0, 5).length}
              </div>
            </Panel>
          )}

          {active === "My Dashboard" && (
            <section className="space-y-5">
              <div className="grid md:grid-cols-4 gap-4">
                <Stat icon={<BookOpen />} label="Books in Bookshelf" value="3" />
                <Stat icon={<Brain />} label="Questions Bank" value={String(questionBank.length)} />
                <Stat icon={<ClipboardCheck />} label="Mock Tests Created" value="4" />
                <Stat icon={<Trophy />} label="Best Score" value="82%" />
              </div>
              <Panel title="Performance Trends" icon={<BarChart3 />}>
                <div className="grid grid-cols-5 gap-3 items-end h-56">
                  {[35, 55, 48, 72, 82].map((v, i) => (
                    <div key={i} className="flex flex-col justify-end h-full">
                      <div
                        className="rounded-t-xl bg-gradient-to-t from-orange-500 to-cyan-400"
                        style={{ height: `${v}%` }}
                      ></div>
                      <p className="text-xs text-center mt-2 text-slate-400">Test {i + 1}</p>
                    </div>
                  ))}
                </div>
              </Panel>
              <Panel title="Report Table" icon={<FileText />}>
                <table className="w-full text-sm">
                  <thead className="text-left text-cyan-300">
                    <tr>
                      <th className="p-3">Area</th>
                      <th className="p-3">Count</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Books read", 3, "Active"],
                      ["Flash cards", 3, "Ready"],
                      ["Mock tests appeared", 2, "In progress"],
                      ["Revision notes", 1, "Saved"],
                    ].map((r, i) => (
                      <tr key={i} className="border-t border-cyan-400/10">
                        <td className="p-3">{r[0]}</td>
                        <td className="p-3">{r[1]}</td>
                        <td className="p-3 text-orange-300">{r[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
            </section>
          )}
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
