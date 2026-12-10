import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, FileText, Image, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadStudyMaterial, type StudyMaterial } from "@/lib/study-materials";

export function StudyMaterialReader({ material, pageIndex, onPageChange }: { material: StudyMaterial; pageIndex?: number; onPageChange?: (page: number) => void }) {
  const [localIndex, setLocalIndex] = useState(0);
  const index = pageIndex ?? localIndex;
  const setIndex = (next: number) => { setLocalIndex(next); onPageChange?.(next); };
  const [view, setView] = useState("page");
  const sections = material.sections ?? [];
  const section = sections[index];
  const total = sections.length;
  return (
    <div className="study-library min-w-0 space-y-4 text-foreground">
      <p className="text-sm text-muted-foreground">{material.description ?? material.author}</p>
      {material.originalFile && <div className="flex flex-wrap gap-2">
        <Button onClick={() => downloadStudyMaterial(material)}><Download /> Download {material.type}</Button>
        {material.type === "PDF" && <Button variant="outline" asChild><a href={material.originalFile.url} target="_blank" rel="noopener noreferrer"><ExternalLink /> Open PDF</a></Button>}
      </div>}
      {total > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Previous page" title="Previous page" disabled={index === 0} onClick={() => setIndex(index - 1)}><ChevronLeft /></Button>
          <label className="flex items-center gap-2 text-sm">
            {material.type === "PPTX" ? "Slide" : "Page"}
            <select aria-label="Select material page" className="h-9 rounded-md border border-input bg-card px-2" value={index} onChange={(event) => setIndex(Number(event.target.value))}>
              {sections.map((item, i) => <option key={i} value={i}>{i + 1}</option>)}
            </select>
            of {total}
          </label>
          <Button variant="outline" size="icon" aria-label="Next page" title="Next page" disabled={index === total - 1} onClick={() => setIndex(index + 1)}><ChevronRight /></Button>
          {section?.imageUrl && <div className="flex gap-1">
            <Button variant={view === "page" ? "secondary" : "outline"} size="sm" onClick={() => setView("page")}><Image /> Page</Button>
            <Button variant={view === "text" ? "secondary" : "outline"} size="sm" onClick={() => setView("text")}><FileText /> Text</Button>
          </div>}
        </div>
      )}
      {material.type === "PPTX" && <p className="text-xs text-muted-foreground">Slide text • Original diagrams and formatting are in the PPTX download.</p>}
      {section?.imageUrl && view === "page" ? <img className="h-auto w-full rounded-md border border-border" src={section.imageUrl} alt={`${material.title} — ${section.title}`} /> : <pre className="max-w-full whitespace-pre-wrap break-words rounded-md border border-border bg-card p-4 font-sans text-sm leading-relaxed">{section?.content ?? material.content}</pre>}
    </div>
  );
}