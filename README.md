# Learning Companion

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, BookOpen, FileText, Brain, ClipboardCheck, BarChart3, Upload, Plus, Star, Layers, Lock, User, CheckCircle2, Download, Eye, Highlighter, Timer, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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

const preloadedBooks = [
  {
    id: "pdf-001",
    subject: "Industrial Automation Basics",
    type: "PDF",
    title: "Book 1: Industrial Automation Basics",
    author: "Tayari Jeet Ki Repository",
    pages: 42,
    tags: ["Sensors", "Actuators", "PLC", "Control Logic"],
    content: `Industrial Automation Basics\n\nAutomation means using control systems, sensors, actuators, drives, PLCs, HMIs and industrial networks to operate machines with minimum manual intervention. A typical automated system has input devices, a controller, output devices and safety devices.\n\nImportant topics:\n1. Sensor selection based on object type, range and environment.\n2. Actuator selection based on force, speed and motion requirement.\n3. PLC scan cycle: read inputs, execute logic, update outputs.\n4. Safety interlocks for emergency stop, guard door and overload protection.\n5. Basic troubleshooting using signal tracing and sequence verification.`,
  },
  {
    id: "pdf-002",
    subject: "Robotics in Manufacturing",
    type: "PDF",
    title: "Book 2: Robotics in Manufacturing",
    author: "Tayari Jeet Ki Repository",
    pages: 55,
    tags: ["Robot", "Cobot", "TCP", "Safety", "Applications"],
    content: `Robotics in Manufacturing\n\nIndustrial robots are programmable machines used for welding, material handling, machine tending, palletizing, painting and inspection. Cobots are collaborative robots designed to work near humans when the application risk assessment permits it.\n\nImportant topics:\n1. Robot axes, payload, reach and repeatability.\n2. Tool Center Point setup for accurate teaching.\n3. Work envelope and restricted zones.\n4. Common applications: pick and place, palletizing, welding and gluing.\n5. Safety: risk assessment, speed limits, emergency stop and protective devices.`,
  },
  {
    id: "pdf-003",
    subject: "Lean Manufacturing",
    type: "PDF",
    title: "Book 3: Lean Manufacturing Quick Guide",
    author: "Tayari Jeet Ki Repository",
    pages: 36,
    tags: ["5S", "Kaizen", "Waste", "Value Stream"],
    content: `Lean Manufacturing Quick Guide\n\nLean manufacturing focuses on improving value and reducing waste. The main aim is to deliver the right product, at the right time, with minimum waste and stable quality.\n\nImportant topics:\n1. Seven wastes: overproduction, waiting, transport, over-processing, inventory, motion and defects.\n2. 5S: sort, set in order, shine, standardize and sustain.\n3. Kaizen means continuous improvement.\n4. Value stream mapping helps identify value-added and non-value-added steps.\n5. Standard work improves consistency and training quality.`,
  },
];

const questionBank = [
  {
    bookId: "pdf-001",
    type: "MCQ",
    q: "Which device reads field conditions in an automation system?",
    options: ["Sensor", "Actuator", "Relay output", "Motor"],
    answer: "Sensor",
  },
  {
    bookId: "pdf-001",
    type: "Q&A",
    q: "What is a PLC scan cycle?",
    answer: "A PLC scan cycle reads inputs, executes the program logic, and updates outputs repeatedly.",
  },
  {
    bookId: "pdf-001",
    type: "Flash Card",
    q: "PLC",
    answer: "Programmable Logic Controller used to control machines and automation sequences.",
  },
  {
    bookId: "pdf-002",
    type: "MCQ",
    q: "What is TCP in robot programming?",
    options: ["Tool Center Point", "Total Control Program", "Torque Control Path", "Tool Current Position"],
    answer: "Tool Center Point",
  },
  {
    bookId: "pdf-002",
    type: "Q&A",
    q: "Why is robot risk assessment required?",
    answer: "It identifies hazards, estimates risk, and defines control measures before operating the robot cell.",
  },
  {
    bookId: "pdf-002",
    type: "Flash Card",
    q: "Repeatability",
    answer: "The robot's ability to return to the same position again and again.",
  },
  {
    bookId: "pdf-003",
    type: "MCQ",
    q: "Which Lean method focuses on workplace organization?",
    options: ["5S", "TCP", "SCADA", "PID"],
    answer: "5S",
  },
  {
    bookId: "pdf-003",
    type: "Q&A",
    q: "What is Kaizen?",
    answer: "Kaizen is continuous improvement through small, regular improvements in process and work methods.",
  },
  {
    bookId: "pdf-003",
    type: "Flash Card",
    q: "Seven Wastes",
    answer: "Overproduction, waiting, transport, over-processing, inventory, motion and defects.",
  },
];

function buildGeneratedItems({ topic, language, count, mode }) {
  const baseTopic = topic || "Industrial Automation";
  return Array.from({ length: Number(count || 5) }, (_, i) => {
    const n = i + 1;
    if (mode === "Flash Card") return { front: `${baseTopic} Key Term ${n}`, back: `${language}: Short revision point for ${baseTopic} concept ${n}.` };
    if (mode === "MCQ") return { q: `${language}: Which statement is correct for ${baseTopic} concept ${n}?`, answer: `Correct principle of ${baseTopic} concept ${n}`, options: ["Correct principle", "Wrong sequence", "Unsafe method", "Unrelated tool"] };
    return { q: `${language}: Explain ${baseTopic} concept ${n}.`, answer: `This answer explains ${baseTopic} concept ${n} using basic definition, application and industrial example.` };
  });
}

export default function TayariJeetKi() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [active, setActive] = useState("Bookshelf");
  const [selectedBook, setSelectedBook] = useState(preloadedBooks[0]);
  const [highlight, setHighlight] = useState("PLC scan cycle and robot TCP are important revision topics.");
  const [topic, setTopic] = useState("Robotics in Manufacturing");
  const [language, setLanguage] = useState("English");
  const [count, setCount] = useState(5);
  const [mode, setMode] = useState("MCQ");
  const [mockType, setMockType] = useState("MCQ");
  const [generated, setGenerated] = useState(buildGeneratedItems({ topic, language, count, mode }));
  const [answers, setAnswers] = useState({});

  const selectedQuestions = useMemo(() => questionBank.filter((q) => q.bookId === selectedBook.id), [selectedBook]);
  const score = Object.values(answers).filter(Boolean).length;

  if (!loggedIn) {
    return (
      


        
          
            
              


                


                

Tayari Jeet Ki


                

Student knowledge-check portal


              


              


                Student ID
                


                Password
                

setPassword(e.target.value)} placeholder="Enter default password" />


                

Default password: {defaultPassword}


              


               setLoggedIn(password === defaultPassword)}>Sign in
            
          
        
      


    );
  }

  const nav = ["Bookshelf", "View Books", "Build Question Bank", "Question Bank", "Create Mock Test", "Appear Mock Test", "My Dashboard"];

  return (
    


      


        


          


            

Tayari Jeet Ki


            

Bookshelf • Question Bank • Flash Cards • Mock Test • Reports


          


          


        


      



      


        


          {nav.map((item) => (
             setActive(item)} className={`w-full text-left px-4 py-3 rounded-xl mb-1 ${active === item ? "bg-orange-500 text-white" : "hover:bg-cyan-400/10 text-slate-300"}`}>{item}
          ))}
        



        
          {active === "Bookshelf" && (
            


              }>
                


                  
                  
                  
                


                


                  
                  

Upload learning material


                  

Repository format: Subject → Book / Paper / Report / Notes → File


                   Add Material
                


              
              }>
                

{subjects.map(s => 

{s}

)}


              
            


          )}

          {active === "View Books" && (
            


              }>
                

{preloadedBooks.map(book => setSelectedBook(book)} className={`w-full text-left p-4 rounded-xl border ${selectedBook.id===book.id ? "border-orange-400 bg-orange-500/10" : "border-cyan-400/10 bg-[#11182b]"}`}>

{book.title}

{book.subject} • {book.pages} pages • {book.type}

)}


              
              }>
                

{selectedBook.tags.map(t => {t})}


                

{selectedBook.content}


                


                  

 My Highlight Note


                  setHighlight(e.target.value)} className="w-full min-h-24 bg-black/30 rounded-xl p-3 outline-none border border-orange-400/20" />
                </div>
              </Panel>
            </section>
          )}

          {active === "Build Question Bank" && (
            <Panel title="Generate Questions, Answers and Flash Cards" icon={<Brain />}>
              <div className="grid md:grid-cols-4 gap-4">
                <Field label="Topic / Book Section" value={topic} onChange={setTopic}/>
                <Select label="Language" value={language} onChange={setLanguage} options={["English", "Hindi", "Marathi"]}/>
                <Select label="Format" value={mode} onChange={setMode} options={["MCQ", "Q&A", "Flash Card"]}/>
                <Field label="Number" value={count} onChange={setCount}/>
              </div>
              <Button className="mt-4 bg-orange-500 hover:bg-orange-600" onClick={()=>setGenerated(buildGeneratedItems({ topic, language, count, mode }))}>Generate Bank</Button>
              <GeneratedList generated={generated} mode={mode}/>
            </Panel>
          )}

          {active === "Question Bank" && (
            <Panel title="Read Question Bank" icon={<FileText />}>
              <div className="grid md:grid-cols-3 gap-4">{questionBank.map((q, i) => <Card key={i} className="bg-[#11182b] border border-cyan-400/10 text-white rounded-2xl"><CardContent className="p-4"><p className="text-xs text-orange-300 mb-2">{q.type}</p><p className="font-semibold mb-2">{q.q}</p><p className="text-sm text-slate-300">{q.answer}</p></CardContent></Card>)}</div>
            </Panel>
          )}

          {active === "Create Mock Test" && (
            <Panel title="Create Mock Test On The Spot" icon={<ClipboardCheck />}>
              <div className="grid md:grid-cols-3 gap-4"><Field label="Mock Test Topic" value={topic} onChange={setTopic}/><Select label="Mock Test Style" value={mockType} onChange={setMockType} options={["MCQ", "Short Question Answer", "Long Question Answer"]}/><Field label="Number of Questions" value={count} onChange={setCount}/></div>
              <div className="mt-4 border border-dashed border-cyan-400/40 rounded-2xl p-6 text-center bg-black/20"><Upload className="mx-auto text-cyan-300 mb-2"/><p>Upload previous question paper: PDF / Word</p></div>
              <Button className="mt-4 bg-cyan-500 hover:bg-cyan-600" onClick={()=>setGenerated(buildGeneratedItems({ topic, language, count, mode: mockType.includes("MCQ") ? "MCQ" : "Q&A" }))}>Create Mock Test</Button>
            </Panel>
          )}

          {active === "Appear Mock Test" && (
            <Panel title="Appear for Mock Test" icon={<Timer />}>
              <div className="flex items-center gap-3 mb-4 text-sm text-slate-300"><Timer size={18}/> Time: 20 minutes <span>•</span> Topic: {topic}</div>
              <div className="space-y-4">{generated.slice(0,5).map((g, i)=><div key={i} className="p-4 bg-[#11182b] rounded-2xl border border-cyan-400/10"><p className="font-semibold mb-3">Q{i+1}. {g.q || g.front}</p><input className="w-full bg-black/30 border border-cyan-400/20 rounded-xl p-3 outline-none" placeholder="Type answer here" onChange={(e)=>setAnswers({...answers, [i]: e.target.value.length > 3})}/></div>)}</div>
              <div className="mt-4 p-4 rounded-2xl bg-orange-500/10 border border-orange-400/30">Current attempted score indicator: {score} / {generated.slice(0,5).length}</div>
            </Panel>
          )}

          {active === "My Dashboard" && (
            <section className="space-y-5">
              <div className="grid md:grid-cols-4 gap-4">
                <Stat icon={<BookOpen/>} label="Books in Bookshelf" value="3" />
                <Stat icon={<Brain/>} label="Questions Bank" value={questionBank.length} />
                <Stat icon={<ClipboardCheck/>} label="Mock Tests Created" value="4" />
                <Stat icon={<Trophy/>} label="Best Score" value="82%" />
              </div>
              <Panel title="Performance Trends" icon={<BarChart3 />}>
                <div className="grid md:grid-cols-5 gap-3 items-end h-56">{[35,55,48,72,82].map((v,i)=><div key={i} className="flex flex-col justify-end h-full"><div className="rounded-t-xl bg-gradient-to-t from-orange-500 to-cyan-400" style={{height:`${v}%`}}></div><p className="text-xs text-center mt-2 text-slate-400">Test {i+1}</p></div>)}</div>
              </Panel>
              <Panel title="Report Table" icon={<FileText />}>
                <table className="w-full text-sm"><thead className="text-left text-cyan-300"><tr><th className="p-3">Area</th><th className="p-3">Count</th><th className="p-3">Status</th></tr></thead><tbody>{[["Books read",3,"Active"],["Flash cards",3,"Ready"],["Mock tests appeared",2,"In progress"],["Revision notes",1,"Saved"]].map((r,i)=><tr key={i} className="border-t border-cyan-400/10"><td className="p-3">{r[0]}</td><td className="p-3">{r[1]}</td><td className="p-3 text-orange-300">{r[2]}</td></tr>)}</tbody></table>
              </Panel>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function Panel({ title, icon, children }) {
  return <Card className="bg-[#0b1020] border border-cyan-400/20 text-white rounded-2xl shadow-[0_0_30px_rgba(0,255,255,0.06)]"><CardContent className="p-5"><div className="flex items-center gap-2 mb-4 text-xl font-bold text-cyan-200">{icon}{title}</div>{children}</CardContent></Card>;
}
function Field({ label, value, onChange }) { return <label className="block"><span className="text-sm text-slate-400">{label}</span><input value={value} onChange={(e)=>onChange?.(e.target.value)} readOnly={!onChange} className="mt-1 w-full bg-black/30 border border-cyan-400/20 rounded-xl p-3 outline-none text-white" /></label>; }
function Select({ label, value, onChange, options }) { return <label className="block"><span className="text-sm text-slate-400">{label}</span><select value={value} onChange={(e)=>onChange(e.target.value)} className="mt-1 w-full bg-black/30 border border-cyan-400/20 rounded-xl p-3 outline-none text-white">{options.map(o=><option className="bg-[#0b1020]" key={o}>{o}</option>)}</select></label>; }
function GeneratedList({ generated, mode }) { return <div className="grid md:grid-cols-2 gap-4 mt-5">{generated.map((g,i)=><div key={i} className="p-4 rounded-2xl bg-[#11182b] border border-cyan-400/10"><div className="flex gap-2 items-center text-orange-300 text-sm mb-2"><Star size={15}/>{mode} {i+1}</div><p className="font-semibold">{g.q || g.front}</p><p className="text-sm text-slate-300 mt-2">{g.answer || g.back}</p>{g.options && <div className="mt-3 grid grid-cols-2 gap-2">{g.options.map(o=><span key={o} className="text-xs bg-black/30 rounded-lg p-2">{o}</span>)}</div>}</div>)}</div>; }
function Stat({ icon, label, value }) { return <Card className="bg-[#0b1020] border border-cyan-400/20 text-white rounded-2xl"><CardContent className="p-5"><div className="text-cyan-300 mb-3">{icon}</div><p className="text-3xl font-bold text-orange-300">{value}</p><p className="text-sm text-slate-400">{label}</p></CardContent></Card>; }
</body>

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://studybuddy-forge-42.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6cdd67fd-78d9-4f52-8878-48d5305d6920).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
