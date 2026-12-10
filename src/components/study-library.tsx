import { useMemo, useState } from "react";
import { BookOpen, Download, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadStudyMaterial, filterStudyMaterials, type StudyMaterial } from "@/lib/study-materials";

export function StudyLibrary({ materials, subjects, onRead }: { materials: StudyMaterial[]; subjects: string[]; onRead: (material: StudyMaterial) => void }) {
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All subjects");
  const filtered = useMemo(() => filterStudyMaterials(materials, search, subject), [materials, search, subject]);
  return (
    <section className="study-library space-y-5 text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-bold"><BookOpen className="text-primary" /> Study Materials</h2>
          <p className="mt-1 text-sm text-muted-foreground">{materials.length} revision guides • {subjects.length} subjects</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex items-center gap-2 rounded-md border border-input bg-card px-3">
          <Search size={18} className="shrink-0 text-muted-foreground" />
          <input aria-label="Search study materials" placeholder="Search topics or keywords" value={search} onChange={(event) => setSearch(event.target.value)} className="h-11 w-full min-w-0 bg-transparent text-sm outline-none" />
        </label>
        <select aria-label="Filter by subject" value={subject} onChange={(event) => setSubject(event.target.value)} className="h-11 w-full min-w-0 rounded-md border border-input bg-card px-3 text-sm">
          {["All subjects", ...subjects].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <p aria-live="polite" className="text-sm text-muted-foreground">{filtered.length} {filtered.length === 1 ? "material" : "materials"}</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((material) => (
          <article key={material.id} className="flex min-w-0 flex-col rounded-lg border border-border bg-card p-5">
            <div className="mb-3 flex items-center gap-2 text-xs font-medium text-primary"><BookOpen size={16} /> REVISION NOTES</div>
            <h3 className="break-words text-base font-semibold">{material.subject}</h3>
            <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{material.content.split("\n\n")[1]?.replace("OVERVIEW\n", "")}</p>
            <div className="my-4 flex flex-wrap gap-2">{material.tags.map((tag) => <span key={tag} className="text-xs text-muted-foreground">#{tag}</span>)}</div>
            <div className="mt-auto flex flex-wrap gap-2">
              <Button onClick={() => onRead(material)}><BookOpen /> Read notes</Button>
              <Button variant="outline" onClick={() => downloadStudyMaterial(material)} aria-label={`Download ${material.subject} notes`} title="Download text notes"><Download /> Download</Button>
            </div>
          </article>
        ))}
      </div>
      {filtered.length === 0 && <div className="py-10 text-center"><p className="font-medium">No matching materials</p><Button variant="link" onClick={() => { setSearch(""); setSubject("All subjects"); }}>Clear filters</Button></div>}
    </section>
  );
}