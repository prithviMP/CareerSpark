import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Upload,
  FileText,
  ChevronDown,
  ChevronRight,
  Download,
  Wand2,
  RotateCcw,
  CheckCircle,
  Loader2,
  Plus,
  Trash2,
  MessageSquare,
  AlertCircle,
} from "lucide-react";
import type { ParsedResume, ResumeRole, ResumeBullet, ResumeEducation } from "@shared/schema";
import { RESUME_TEMPLATES } from "@shared/resume-templates";

type Step = 1 | 2 | 3;

// Tailor response type (mirrors server Zod schema)
interface TailoredBullet {
  id: string;
  text: string;
  modified: boolean;
}
interface TailoredRole {
  id: string;
  bullets: TailoredBullet[];
}
interface TailorResponse {
  tailoredSummary: string | null;
  tailoredExperience: TailoredRole[] | null;
  tailoredSkills: string[] | null;
  changedBulletIds: string[];
  explanation: string;
}

function generateId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

// Parsed Resume Confirmation View
function ParsedPreview({ parsed, onConfirm, onBack }: {
  parsed: ParsedResume;
  onConfirm: () => void;
  onBack: () => void;
}) {
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="text-center">
        <CheckCircle className="h-10 w-10 text-green-500 mx-auto mb-2" />
        <h2 className="text-2xl font-semibold">Resume Parsed</h2>
        <p className="text-muted-foreground mt-1">Review the extracted data before continuing.</p>
      </div>

      <div className="border rounded-xl divide-y bg-card" data-testid="parsed-preview">
        {/* Contact */}
        <div className="p-4 space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contact</p>
          <p className="font-semibold text-base">{parsed.contact?.name || "—"}</p>
          <p className="text-sm text-muted-foreground">
            {[parsed.contact?.email, parsed.contact?.phone, parsed.contact?.location].filter(Boolean).join(" · ")}
          </p>
        </div>

        {/* Summary */}
        {parsed.summary && (
          <div className="p-4 space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Summary</p>
            <p className="text-sm line-clamp-3">{parsed.summary}</p>
          </div>
        )}

        {/* Experience */}
        {parsed.experience?.length > 0 && (
          <div className="p-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Experience ({parsed.experience.length} roles)</p>
            {parsed.experience.map((role) => (
              <div key={role.id} className="text-sm">
                <span className="font-medium">{role.title}</span>
                <span className="text-muted-foreground"> at {role.company}</span>
                <span className="text-muted-foreground text-xs ml-1">({role.startDate} – {role.endDate})</span>
                <p className="text-xs text-muted-foreground mt-0.5">{role.bullets?.length ?? 0} bullet{role.bullets?.length !== 1 ? "s" : ""}</p>
              </div>
            ))}
          </div>
        )}

        {/* Skills */}
        {parsed.skills?.length > 0 && (
          <div className="p-4 space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Skills ({parsed.skills.length})</p>
            <div className="flex flex-wrap gap-1">
              {parsed.skills.slice(0, 12).map((skill) => (
                <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
              ))}
              {parsed.skills.length > 12 && <Badge variant="outline" className="text-xs">+{parsed.skills.length - 12} more</Badge>}
            </div>
          </div>
        )}

        {/* Education */}
        {parsed.education?.length > 0 && (
          <div className="p-4 space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Education</p>
            {parsed.education.map((edu) => (
              <div key={edu.id} className="text-sm">
                <span className="font-medium">{edu.degree}</span>
                <span className="text-muted-foreground"> · {edu.school}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-3 justify-center">
        <Button variant="outline" onClick={onBack} data-testid="button-back-to-upload">
          Back — Re-upload
        </Button>
        <Button onClick={onConfirm} data-testid="button-confirm-parsed">
          Looks Good — Choose Template →
        </Button>
      </div>
    </div>
  );
}

// Step 1: Upload
function UploadStep({ onComplete }: { onComplete: (parsed: ParsedResume, original?: string) => void }) {
  const [mode, setMode] = useState<"upload" | "paste">("upload");
  const [pasteText, setPasteText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [parsedPreview, setParsedPreview] = useState<{ parsed: ParsedResume; original?: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const parseMutation = useMutation({
    mutationFn: async (payload: { type: "text"; text: string } | { type: "file"; file: File }) => {
      if (payload.type === "text") {
        const res = await apiRequest("POST", "/api/resume/parse-text", { text: payload.text });
        const data = await res.json() as { parsed: ParsedResume };
        return { parsed: data.parsed, originalText: undefined };
      } else {
        const fd = new FormData();
        fd.append("resume", payload.file);
        const res = await fetch("/api/resume/upload", { method: "POST", body: fd });
        if (!res.ok) {
          const err = await res.json() as { error: string };
          throw new Error(err.error || "Upload failed");
        }
        const data = await res.json() as { parsed: ParsedResume; originalText: string };
        return { parsed: data.parsed, originalText: data.originalText };
      }
    },
    onSuccess: (data) => {
      setParsedPreview({ parsed: data.parsed, original: data.originalText });
    },
    onError: (err: Error) => {
      toast({ title: "Parse failed", description: err.message, variant: "destructive" });
    },
  });

  const handleFile = (file: File) => {
    if (!file.name.endsWith(".pdf") && file.type !== "application/pdf") {
      toast({ title: "Invalid file type", description: "Please upload a PDF file", variant: "destructive" });
      return;
    }
    parseMutation.mutate({ type: "file", file });
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  // Show confirmation if we have a parsed preview
  if (parsedPreview) {
    return (
      <ParsedPreview
        parsed={parsedPreview.parsed}
        onConfirm={() => onComplete(parsedPreview.parsed, parsedPreview.original)}
        onBack={() => setParsedPreview(null)}
      />
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">Upload Your Resume</h2>
        <p className="text-muted-foreground">Upload a PDF or paste your resume text. Our AI will parse it into structured sections.</p>
      </div>

      <div className="flex gap-2 justify-center">
        <Button variant={mode === "upload" ? "default" : "outline"} onClick={() => setMode("upload")} data-testid="button-mode-upload">
          <Upload className="h-4 w-4 mr-2" /> Upload PDF
        </Button>
        <Button variant={mode === "paste" ? "default" : "outline"} onClick={() => setMode("paste")} data-testid="button-mode-paste">
          <FileText className="h-4 w-4 mr-2" /> Paste Text
        </Button>
      </div>

      {mode === "upload" ? (
        <div
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          data-testid="dropzone-pdf"
        >
          <Upload className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
          <p className="font-medium">Drop your PDF here or click to browse</p>
          <p className="text-sm text-muted-foreground mt-1">PDF files up to 10MB</p>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            data-testid="input-file-pdf"
          />
        </div>
      ) : (
        <Textarea
          placeholder="Paste your full resume text here..."
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          rows={12}
          className="resize-none font-mono text-sm"
          data-testid="textarea-resume-text"
        />
      )}

      {parseMutation.isPending && (
        <div className="flex items-center justify-center gap-2 text-muted-foreground" data-testid="status-parsing">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Parsing your resume with AI…</span>
        </div>
      )}

      {mode === "paste" && (
        <Button
          className="w-full"
          onClick={() => pasteText.trim() && parseMutation.mutate({ type: "text", text: pasteText })}
          disabled={!pasteText.trim() || parseMutation.isPending}
          data-testid="button-parse-text"
        >
          {parseMutation.isPending
            ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Parsing…</>
            : <><Wand2 className="h-4 w-4 mr-2" />Parse Resume</>}
        </Button>
      )}
    </div>
  );
}

// Step 2: Template Picker
function templateThumbnail(id: string) {
  if (id === "classic") return (
    <svg viewBox="0 0 120 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <rect width="120" height="160" fill="#fafaf9" />
      <text x="10" y="22" fontSize="10" fontWeight="bold" fill="#1a1a2e">John Smith</text>
      <line x1="10" y1="26" x2="110" y2="26" stroke="#1a1a2e" strokeWidth="0.5" />
      <rect x="10" y="30" width="60" height="2" rx="1" fill="#888" />
      <rect x="10" y="36" width="100" height="1.5" rx="1" fill="#aaa" />
      <rect x="10" y="39" width="90" height="1.5" rx="1" fill="#aaa" />
      <text x="10" y="54" fontSize="6" fontWeight="bold" fill="#1a1a2e" textDecoration="underline">EXPERIENCE</text>
      <line x1="10" y1="56" x2="110" y2="56" stroke="#1a1a2e" strokeWidth="0.5" />
      <rect x="10" y="60" width="70" height="2" rx="1" fill="#555" />
      <rect x="14" y="64" width="80" height="1.5" rx="1" fill="#bbb" />
      <rect x="14" y="68" width="75" height="1.5" rx="1" fill="#bbb" />
    </svg>
  );
  if (id === "modern") return (
    <svg viewBox="0 0 120 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <rect width="120" height="160" fill="#f8faff" />
      <rect x="0" y="0" width="120" height="36" fill="#2563eb" opacity="0.08" />
      <text x="10" y="18" fontSize="11" fontWeight="bold" fill="#2563eb">John Smith</text>
      <rect x="10" y="22" width="50" height="1.5" rx="1" fill="#555" />
      <rect x="3" y="42" width="3" height="12" fill="#2563eb" />
      <text x="10" y="52" fontSize="6" fontWeight="bold" fill="#2563eb">EXPERIENCE</text>
      <rect x="10" y="56" width="70" height="2" rx="1" fill="#555" />
      <rect x="14" y="60" width="80" height="1.5" rx="1" fill="#bbb" />
      <rect x="14" y="64" width="75" height="1.5" rx="1" fill="#bbb" />
    </svg>
  );
  if (id === "executive") return (
    <svg viewBox="0 0 120 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <rect width="120" height="160" fill="#fafafa" />
      {/* Centered header */}
      <text x="60" y="16" fontSize="9" fontWeight="bold" fill="#1A202C" textAnchor="middle">John Smith</text>
      <text x="60" y="23" fontSize="5" fill="#718096" textAnchor="middle">john@email.com | 555-1234</text>
      <line x1="8" y1="27" x2="112" y2="27" stroke="#CBD5E0" strokeWidth="0.6" />
      {/* Left sidebar */}
      <text x="8" y="36" fontSize="5" fontWeight="bold" fill="#1A202C">LINKS</text>
      <line x1="8" y1="37.5" x2="38" y2="37.5" stroke="#CBD5E0" strokeWidth="0.4" />
      <rect x="8" y="40" width="28" height="1.5" rx="0.5" fill="#999" />
      <rect x="8" y="43.5" width="22" height="1.5" rx="0.5" fill="#bbb" />
      <text x="8" y="54" fontSize="5" fontWeight="bold" fill="#1A202C">SKILLS</text>
      <line x1="8" y1="55.5" x2="38" y2="55.5" stroke="#CBD5E0" strokeWidth="0.4" />
      <rect x="8" y="58" width="30" height="1.5" rx="0.5" fill="#999" />
      <rect x="8" y="61.5" width="26" height="1.5" rx="0.5" fill="#bbb" />
      <rect x="8" y="65" width="20" height="1.5" rx="0.5" fill="#bbb" />
      <text x="8" y="76" fontSize="5" fontWeight="bold" fill="#1A202C">EDUCATION</text>
      <line x1="8" y1="77.5" x2="38" y2="77.5" stroke="#CBD5E0" strokeWidth="0.4" />
      <rect x="8" y="80" width="26" height="1.5" rx="0.5" fill="#555" />
      <rect x="8" y="83.5" width="20" height="1.5" rx="0.5" fill="#bbb" />
      {/* Vertical divider */}
      <line x1="42" y1="30" x2="42" y2="152" stroke="#CBD5E0" strokeWidth="0.5" />
      {/* Right column */}
      <text x="46" y="36" fontSize="5" fontWeight="bold" fill="#1A202C">PROFILE</text>
      <line x1="46" y1="37.5" x2="112" y2="37.5" stroke="#CBD5E0" strokeWidth="0.4" />
      <rect x="46" y="40" width="64" height="1.5" rx="0.5" fill="#999" />
      <rect x="46" y="43.5" width="58" height="1.5" rx="0.5" fill="#bbb" />
      <rect x="46" y="47" width="50" height="1.5" rx="0.5" fill="#bbb" />
      <text x="46" y="58" fontSize="5" fontWeight="bold" fill="#1A202C">EXPERIENCE</text>
      <line x1="46" y1="59.5" x2="112" y2="59.5" stroke="#CBD5E0" strokeWidth="0.4" />
      <rect x="46" y="62" width="44" height="2" rx="0.5" fill="#444" />
      <rect x="46" y="66.5" width="54" height="1.5" rx="0.5" fill="#bbb" />
      <rect x="46" y="70" width="50" height="1.5" rx="0.5" fill="#bbb" />
      <rect x="46" y="76" width="42" height="2" rx="0.5" fill="#444" />
      <rect x="46" y="80.5" width="54" height="1.5" rx="0.5" fill="#bbb" />
    </svg>
  );
  return (
    <svg viewBox="0 0 120 160" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <rect width="120" height="160" fill="#ffffff" />
      <text x="10" y="20" fontSize="10" fontWeight="bold" fill="#1f2937">John Smith</text>
      <rect x="10" y="26" width="40" height="1.5" rx="1" fill="#999" />
      <line x1="10" y1="32" x2="110" y2="32" stroke="#e5e7eb" strokeWidth="0.8" />
      <text x="10" y="42" fontSize="6" fill="#374151">Experience</text>
      <line x1="10" y1="44" x2="110" y2="44" stroke="#e5e7eb" strokeWidth="0.8" />
      <rect x="10" y="48" width="70" height="1.5" rx="1" fill="#555" />
      <rect x="14" y="52" width="80" height="1.5" rx="1" fill="#ccc" />
    </svg>
  );
}

function TemplateStep({ selectedTemplate, onSelect, onNext }: {
  selectedTemplate: string;
  onSelect: (id: string) => void;
  onNext: () => void;
}) {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-semibold mb-2">Choose a Template</h2>
        <p className="text-muted-foreground">Pick a layout that matches your style. You can change this later.</p>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {Object.values(RESUME_TEMPLATES).map((tpl) => (
          <div
            key={tpl.id}
            onClick={() => onSelect(tpl.id)}
            className={`cursor-pointer rounded-xl border-2 p-3 transition-all ${selectedTemplate === tpl.id ? "border-primary shadow-md" : "border-border hover:border-primary/40"}`}
            data-testid={`card-template-${tpl.id}`}
          >
            <div className="aspect-[3/4] bg-white rounded overflow-hidden mb-3 shadow-sm border border-border">
              {templateThumbnail(tpl.id)}
            </div>
            <div className="flex items-center gap-2">
              {selectedTemplate === tpl.id && <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />}
              <span className="font-medium">{tpl.name}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{tpl.description}</p>
          </div>
        ))}
      </div>
      <div className="flex justify-center">
        <Button onClick={onNext} size="lg" data-testid="button-use-template">
          Use {RESUME_TEMPLATES[selectedTemplate]?.name} Template →
        </Button>
      </div>
    </div>
  );
}

// Resume Preview
function ResumePreview({ data, templateId }: { data: ParsedResume; templateId: string }) {
  const tpl = RESUME_TEMPLATES[templateId] ?? RESUME_TEMPLATES["classic"];

  const sectionHeaderClass = {
    underline: "border-b-2 pb-1",
    "accent-bar": "pl-3 border-l-4",
    "thin-rule": "border-b pb-1 border-gray-200",
  }[tpl.sectionHeaderStyle];

  const sectionStyle = ({
    underline: { borderColor: tpl.accentColor },
    "accent-bar": { borderColor: tpl.accentColor },
    "thin-rule": {},
  } as Record<string, React.CSSProperties>)[tpl.sectionHeaderStyle];

  const nameStyle: React.CSSProperties = {
    fontSize: tpl.fontSize.name,
    fontFamily: tpl.fontFamily,
    color: tpl.accentColor,
    fontWeight: "bold",
    lineHeight: 1.2,
  };
  const bodyStyle: React.CSSProperties = { fontFamily: tpl.fontFamily, fontSize: tpl.fontSize.body, color: tpl.textColor };
  const sectionTitleStyle: React.CSSProperties = {
    fontSize: tpl.fontSize.heading,
    fontFamily: tpl.headingFont,
    color: tpl.accentColor,
    fontWeight: "bold",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  };

  // ── Sidebar (Executive) layout ───────────────────────────────────────────
  if (tpl.layout === "sidebar") {
    const sidebarSectionTitle: React.CSSProperties = {
      fontSize: tpl.fontSize.heading,
      fontFamily: tpl.headingFont,
      fontWeight: "bold",
      textTransform: "uppercase",
      letterSpacing: "0.06em",
      color: tpl.accentColor,
      borderBottom: "1px solid #CBD5E0",
      paddingBottom: 2,
      marginBottom: 4,
    };
    const links: { label: string; value: string }[] = [];
    if (data.contact?.linkedin) links.push({ label: "LinkedIn", value: data.contact.linkedin });
    if (data.contact?.website)  links.push({ label: "Website",  value: data.contact.website });

    return (
      <div
        className="bg-white shadow-lg rounded leading-snug"
        style={{ fontFamily: tpl.fontFamily, color: tpl.textColor, minHeight: 840, fontSize: 9 }}
        data-testid="resume-preview"
      >
        {/* Centered header */}
        <div className="text-center px-6 pt-5 pb-3" style={{ borderBottom: "1px solid #CBD5E0" }}>
          <div style={nameStyle}>{data.contact?.name || "Your Name"}</div>
          <div style={{ fontSize: tpl.fontSize.small, color: "#718096" }} className="mt-1">
            {[data.contact?.email, data.contact?.phone].filter(Boolean).join("   |   ")}
          </div>
        </div>

        {/* Two-column body */}
        <div className="flex" style={{ minHeight: 780 }}>
          {/* Left sidebar */}
          <div className="flex-none px-4 pt-4 space-y-4" style={{ width: "30%", borderRight: "1px solid #CBD5E0" }}>
            {links.length > 0 && (
              <div>
                <div style={sidebarSectionTitle}>Links</div>
                {links.map((lk) => (
                  <div key={lk.label} className="mb-2">
                    <div style={{ fontSize: tpl.fontSize.small, fontWeight: "bold", color: tpl.accentColor }}>{lk.label}</div>
                    <div style={{ fontSize: tpl.fontSize.small - 0.5, color: "#555", wordBreak: "break-all" }}>{lk.value}</div>
                  </div>
                ))}
              </div>
            )}

            {data.skills?.length > 0 && (
              <div>
                <div style={sidebarSectionTitle}>Skills</div>
                <p style={{ fontSize: tpl.fontSize.small, color: tpl.textColor }}>{data.skills.join(" • ")}</p>
              </div>
            )}

            {data.education?.length > 0 && (
              <div>
                <div style={sidebarSectionTitle}>Education</div>
                {data.education.map((edu) => (
                  <div key={edu.id} className="mb-3">
                    <div style={{ fontSize: tpl.fontSize.small, fontWeight: "bold", color: tpl.accentColor }}>{edu.degree}</div>
                    <div style={{ fontSize: tpl.fontSize.small, color: tpl.textColor }}>{edu.school}</div>
                    <div style={{ fontSize: tpl.fontSize.small - 0.5, color: "#718096" }}>{edu.startDate} – {edu.endDate}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right main */}
          <div className="flex-1 px-4 pt-4 space-y-4">
            {data.summary && (
              <div>
                <div style={sidebarSectionTitle}>Profile</div>
                <p style={bodyStyle}>{data.summary}</p>
              </div>
            )}

            {data.experience?.length > 0 && (
              <div>
                <div style={sidebarSectionTitle}>Experience</div>
                {data.experience.map((role) => (
                  <div key={role.id} className="mb-3">
                    <div className="flex justify-between items-baseline">
                      <span style={{ fontSize: tpl.fontSize.subheading, fontWeight: "bold", color: tpl.accentColor, textTransform: "uppercase" as const }}>
                        {role.company}
                      </span>
                      <span style={{ fontSize: tpl.fontSize.small, color: "#718096" }}>{role.startDate} – {role.endDate}</span>
                    </div>
                    <div style={{ fontSize: tpl.fontSize.subheading, fontWeight: "bold", color: tpl.textColor }} className="mb-1">
                      {role.title}
                    </div>
                    <ul className="space-y-0.5 list-none">
                      {role.bullets?.map((b) => (
                        <li key={b.id} style={bodyStyle} className="flex gap-1">
                          <span>•</span>
                          <span className={b.modified ? "bg-yellow-100 rounded px-0.5" : ""}>{b.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Standard (single-column / two-column-header) layouts ─────────────────
  return (
    <div
      className="bg-white shadow-lg rounded p-8 leading-relaxed"
      style={{ fontFamily: tpl.fontFamily, color: tpl.textColor, minHeight: 840, fontSize: 10 }}
      data-testid="resume-preview"
    >
      {/* Header */}
      <div className="mb-3">
        <div style={nameStyle}>{data.contact?.name || "Your Name"}</div>
        <div style={{ fontSize: tpl.fontSize.small, color: "#666" }} className="mt-1">
          {[data.contact?.email, data.contact?.phone, data.contact?.location, data.contact?.linkedin]
            .filter(Boolean)
            .join(" | ")}
        </div>
      </div>

      {/* Summary */}
      {data.summary && (
        <div className="mb-3">
          <div className={`mb-1 ${sectionHeaderClass}`} style={{ ...sectionTitleStyle, ...sectionStyle }}>Summary</div>
          <p style={bodyStyle}>{data.summary}</p>
        </div>
      )}

      {/* Experience */}
      {data.experience?.length > 0 && (
        <div className="mb-3">
          <div className={`mb-2 ${sectionHeaderClass}`} style={{ ...sectionTitleStyle, ...sectionStyle }}>Experience</div>
          {data.experience.map((role) => (
            <div key={role.id} className="mb-2">
              <div className="flex justify-between items-baseline">
                <span style={{ fontSize: tpl.fontSize.subheading, fontWeight: "bold", color: tpl.textColor }}>
                  {role.title} — {role.company}
                </span>
                <span style={{ fontSize: tpl.fontSize.small, color: "#666" }}>
                  {role.startDate} – {role.endDate}
                </span>
              </div>
              <ul className="mt-1 space-y-0.5 list-none">
                {role.bullets?.map((b) => (
                  <li key={b.id} style={bodyStyle} className="flex gap-1">
                    <span>•</span>
                    <span className={b.modified ? "bg-yellow-100 rounded px-0.5" : ""}>{b.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {/* Skills */}
      {data.skills?.length > 0 && (
        <div className="mb-3">
          <div className={`mb-1 ${sectionHeaderClass}`} style={{ ...sectionTitleStyle, ...sectionStyle }}>Skills</div>
          <p style={bodyStyle}>{data.skills.join(" • ")}</p>
        </div>
      )}

      {/* Education */}
      {data.education?.length > 0 && (
        <div className="mb-3">
          <div className={`mb-1 ${sectionHeaderClass}`} style={{ ...sectionTitleStyle, ...sectionStyle }}>Education</div>
          {data.education.map((edu) => (
            <div key={edu.id} className="mb-1">
              <div className="flex justify-between items-baseline">
                <span style={{ fontSize: tpl.fontSize.subheading, fontWeight: "bold" }}>{edu.degree}</span>
                <span style={{ fontSize: tpl.fontSize.small, color: "#666" }}>{edu.startDate} – {edu.endDate}</span>
              </div>
              <div style={{ ...bodyStyle, color: "#555" }}>{edu.school}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Step 3: Editor
function EditorStep({ resumeData, setResumeData, templateId }: {
  resumeData: ParsedResume;
  setResumeData: (d: ParsedResume) => void;
  templateId: string;
}) {
  const [openSections, setOpenSections] = useState({
    contact: true,
    experience: true,
    skills: true,
    education: false,
  });
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInstruction, setChatInstruction] = useState("");
  const [tailorPending, setTailorPending] = useState(false);
  const [tailorStatus, setTailorStatus] = useState<"idle" | "calling-ai" | "applying" | "done">("idle");
  const [lastExplanation, setLastExplanation] = useState<string>("");
  const [changedBullets, setChangedBullets] = useState<Set<string>>(new Set());
  const [originalBullets, setOriginalBullets] = useState<Map<string, string>>(new Map());
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const toggleSection = (key: keyof typeof openSections) =>
    setOpenSections((p) => ({ ...p, [key]: !p[key] }));

  const updateContact = (field: string, value: string) =>
    setResumeData({ ...resumeData, contact: { ...resumeData.contact, [field]: value } });

  const updateSummary = (text: string) => setResumeData({ ...resumeData, summary: text });

  const updateBulletText = (roleId: string, bulletId: string, text: string) => {
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.map((r) =>
        r.id === roleId
          ? { ...r, bullets: r.bullets.map((b) => (b.id === bulletId ? { ...b, text } : b)) }
          : r
      ),
    });
  };

  const addBullet = (roleId: string) => {
    const newId = generateId("bullet");
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.map((r) =>
        r.id === roleId
          ? { ...r, bullets: [...r.bullets, { id: newId, text: "", modified: false }] }
          : r
      ),
    });
  };

  const removeBullet = (roleId: string, bulletId: string) => {
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.map((r) =>
        r.id === roleId ? { ...r, bullets: r.bullets.filter((b) => b.id !== bulletId) } : r
      ),
    });
  };

  const updateSkills = (text: string) =>
    setResumeData({ ...resumeData, skills: text.split(",").map((s) => s.trim()).filter(Boolean) });

  const revertBullet = (roleId: string, bulletId: string) => {
    const orig = originalBullets.get(bulletId);
    if (!orig) return;
    setChangedBullets((prev) => { const s = new Set(prev); s.delete(bulletId); return s; });
    setResumeData({
      ...resumeData,
      experience: resumeData.experience.map((r) =>
        r.id === roleId
          ? { ...r, bullets: r.bullets.map((b) => (b.id === bulletId ? { ...b, text: orig, modified: false } : b)) }
          : r
      ),
    });
  };

  const handleTailor = async () => {
    if (!chatInstruction.trim()) return;
    setTailorPending(true);
    setTailorStatus("calling-ai");
    setLastExplanation("");
    try {
      const res = await apiRequest("POST", "/api/resume/tailor", { resumeData, instruction: chatInstruction });
      setTailorStatus("applying");
      const tailored = await res.json() as TailorResponse;

      const newOriginals = new Map(originalBullets);
      const newChanged = new Set(changedBullets);

      let updated: ParsedResume = { ...resumeData };

      if (tailored.tailoredSummary != null) {
        updated = { ...updated, summary: tailored.tailoredSummary };
      }
      if (tailored.tailoredSkills != null) {
        updated = { ...updated, skills: tailored.tailoredSkills };
      }
      if (tailored.tailoredExperience != null) {
        const roleMap = new Map<string, TailoredRole>(tailored.tailoredExperience.map((r) => [r.id, r]));
        updated = {
          ...updated,
          experience: updated.experience.map((role) => {
            const tailoredRole = roleMap.get(role.id);
            if (!tailoredRole) return role;
            const bulletMap = new Map<string, TailoredBullet>(tailoredRole.bullets.map((b) => [b.id, b]));
            return {
              ...role,
              bullets: role.bullets.map((b) => {
                const tb = bulletMap.get(b.id);
                if (!tb) return b;
                if (!newOriginals.has(b.id)) newOriginals.set(b.id, b.text);
                newChanged.add(b.id);
                return { ...b, text: tb.text, modified: true };
              }),
            };
          }),
        };
      }

      setOriginalBullets(newOriginals);
      setChangedBullets(newChanged);
      setResumeData(updated);
      setLastExplanation(tailored.explanation);
      setChatInstruction("");
      setTailorStatus("done");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Tailor failed";
      toast({ title: "Tailor failed", description: message, variant: "destructive" });
      setTailorStatus("idle");
    } finally {
      setTailorPending(false);
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("PUT", "/api/resume", { parsedData: resumeData, selectedTemplate: templateId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resume"] });
      toast({ title: "Saved!", description: "Your resume has been saved." });
    },
    onError: (err: Error) => toast({ title: "Save failed", description: err.message, variant: "destructive" }),
  });

  const tailorStatusLabel: Record<string, string> = {
    idle: "",
    "calling-ai": "Calling AI…",
    applying: "Applying changes…",
    done: "Done!",
  };

  return (
    <div className="flex gap-4 min-h-0" style={{ height: "calc(100vh - 220px)" }}>
      {/* Left: Structured Editor */}
      <div className="w-1/2 flex flex-col gap-3 overflow-y-auto pr-2">
        <div className="flex items-center justify-between mb-1">
          <h3 className="font-semibold text-sm">Edit Resume Sections</h3>
          <Button size="sm" variant="outline" onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} data-testid="button-save-resume">
            {saveMutation.isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : "Save"}
          </Button>
        </div>

        {/* Contact & Summary */}
        <Collapsible open={openSections.contact} onOpenChange={() => toggleSection("contact")}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between font-medium text-sm h-8 px-2" data-testid="toggle-section-contact">
              Contact & Summary {openSections.contact ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="px-2 space-y-2 mt-2">
            <div className="grid grid-cols-2 gap-2">
              {(["name", "email", "phone", "location", "linkedin", "website"] as const).map((f) => (
                <Input
                  key={f}
                  placeholder={f.charAt(0).toUpperCase() + f.slice(1)}
                  value={resumeData.contact[f] ?? ""}
                  onChange={(e) => updateContact(f, e.target.value)}
                  className="h-7 text-xs"
                  data-testid={`input-contact-${f}`}
                />
              ))}
            </div>
            <Textarea
              value={resumeData.summary ?? ""}
              onChange={(e) => updateSummary(e.target.value)}
              placeholder="Professional summary…"
              rows={3}
              className="text-xs resize-none"
              data-testid="textarea-summary"
            />
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Experience */}
        <Collapsible open={openSections.experience} onOpenChange={() => toggleSection("experience")}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between font-medium text-sm h-8 px-2" data-testid="toggle-section-experience">
              Experience ({resumeData.experience?.length ?? 0} roles)
              {openSections.experience ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="px-2 space-y-4 mt-2">
            {resumeData.experience?.map((role, ri) => (
              <div key={role.id} className="border rounded-lg p-3 space-y-2 bg-muted/20">
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    value={role.title}
                    onChange={(e) => setResumeData({ ...resumeData, experience: resumeData.experience.map((r, i) => i === ri ? { ...r, title: e.target.value } : r) })}
                    placeholder="Job Title"
                    className="h-7 text-xs"
                    data-testid={`input-role-title-${ri}`}
                  />
                  <Input
                    value={role.company}
                    onChange={(e) => setResumeData({ ...resumeData, experience: resumeData.experience.map((r, i) => i === ri ? { ...r, company: e.target.value } : r) })}
                    placeholder="Company"
                    className="h-7 text-xs"
                    data-testid={`input-role-company-${ri}`}
                  />
                  <Input
                    value={role.startDate}
                    onChange={(e) => setResumeData({ ...resumeData, experience: resumeData.experience.map((r, i) => i === ri ? { ...r, startDate: e.target.value } : r) })}
                    placeholder="Start Date"
                    className="h-7 text-xs"
                    data-testid={`input-role-start-${ri}`}
                  />
                  <Input
                    value={role.endDate}
                    onChange={(e) => setResumeData({ ...resumeData, experience: resumeData.experience.map((r, i) => i === ri ? { ...r, endDate: e.target.value } : r) })}
                    placeholder="End Date"
                    className="h-7 text-xs"
                    data-testid={`input-role-end-${ri}`}
                  />
                </div>
                <div className="space-y-1">
                  {role.bullets?.map((bullet, bi) => (
                    <div key={bullet.id} className="flex gap-1 items-start">
                      <Textarea
                        value={bullet.text}
                        onChange={(e) => updateBulletText(role.id, bullet.id, e.target.value)}
                        rows={2}
                        className={`text-xs flex-1 resize-none ${bullet.modified ? "bg-yellow-50 border-yellow-300" : ""}`}
                        data-testid={`textarea-bullet-${bi}`}
                      />
                      <div className="flex flex-col gap-1">
                        {bullet.modified && changedBullets.has(bullet.id) && (
                          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => revertBullet(role.id, bullet.id)} data-testid={`button-revert-bullet-${bi}`} title="Revert to original">
                            <RotateCcw className="h-3 w-3" />
                          </Button>
                        )}
                        <Button size="icon" variant="ghost" className="h-6 w-6 text-destructive/60" onClick={() => removeBullet(role.id, bullet.id)} data-testid={`button-remove-bullet-${bi}`}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      {bullet.modified && (
                        <Badge variant="outline" className="text-[9px] h-5 self-start border-yellow-400 text-yellow-700 bg-yellow-50">modified</Badge>
                      )}
                    </div>
                  ))}
                  <Button size="sm" variant="outline" className="h-6 text-xs w-full" onClick={() => addBullet(role.id)} data-testid={`button-add-bullet-${ri}`}>
                    <Plus className="h-3 w-3 mr-1" /> Add bullet
                  </Button>
                </div>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Skills */}
        <Collapsible open={openSections.skills} onOpenChange={() => toggleSection("skills")}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between font-medium text-sm h-8 px-2" data-testid="toggle-section-skills">
              Skills {openSections.skills ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="px-2 mt-2">
            <Textarea
              value={resumeData.skills?.join(", ") ?? ""}
              onChange={(e) => updateSkills(e.target.value)}
              placeholder="Skill 1, Skill 2, Skill 3…"
              rows={3}
              className="text-xs resize-none"
              data-testid="textarea-skills"
            />
            <p className="text-xs text-muted-foreground mt-1">Comma-separated list of skills</p>
          </CollapsibleContent>
        </Collapsible>

        <Separator />

        {/* Education */}
        <Collapsible open={openSections.education} onOpenChange={() => toggleSection("education")}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between font-medium text-sm h-8 px-2" data-testid="toggle-section-education">
              Education ({resumeData.education?.length ?? 0})
              {openSections.education ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="px-2 space-y-3 mt-2">
            {resumeData.education?.map((edu, ei) => (
              <div key={edu.id} className="border rounded-lg p-3 space-y-2 bg-muted/20">
                <div className="grid grid-cols-2 gap-2">
                  <Input value={edu.degree} onChange={(e) => setResumeData({ ...resumeData, education: resumeData.education.map((d, i) => i === ei ? { ...d, degree: e.target.value } : d) })} placeholder="Degree" className="h-7 text-xs" data-testid={`input-edu-degree-${ei}`} />
                  <Input value={edu.school} onChange={(e) => setResumeData({ ...resumeData, education: resumeData.education.map((d, i) => i === ei ? { ...d, school: e.target.value } : d) })} placeholder="School" className="h-7 text-xs" data-testid={`input-edu-school-${ei}`} />
                  <Input value={edu.startDate} onChange={(e) => setResumeData({ ...resumeData, education: resumeData.education.map((d, i) => i === ei ? { ...d, startDate: e.target.value } : d) })} placeholder="Start" className="h-7 text-xs" data-testid={`input-edu-start-${ei}`} />
                  <Input value={edu.endDate} onChange={(e) => setResumeData({ ...resumeData, education: resumeData.education.map((d, i) => i === ei ? { ...d, endDate: e.target.value } : d) })} placeholder="End" className="h-7 text-xs" data-testid={`input-edu-end-${ei}`} />
                </div>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        {/* AI Chat Drawer */}
        <div className="mt-auto pt-2">
          <Button variant="outline" className="w-full justify-between" onClick={() => setChatOpen((p) => !p)} data-testid="button-toggle-ai-chat">
            <span className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" /> AI Tailor Assistant
            </span>
            {chatOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
          {chatOpen && (
            <div className="border rounded-lg p-3 mt-2 space-y-2 bg-muted/10" data-testid="panel-ai-chat">
              <p className="text-xs text-muted-foreground">
                Paste a job description or type an instruction to tailor your resume.
              </p>
              <Textarea
                value={chatInstruction}
                onChange={(e) => setChatInstruction(e.target.value)}
                placeholder={"Example: Tailor my experience for this job description: [paste JD here]\nOr: Make my summary more concise"}
                rows={5}
                className="text-xs resize-none"
                data-testid="textarea-ai-instruction"
                disabled={tailorPending}
              />

              {/* Status feedback */}
              {tailorPending && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground" data-testid="status-tailor-progress">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>{tailorStatusLabel[tailorStatus]}</span>
                </div>
              )}
              {tailorStatus === "done" && lastExplanation && !tailorPending && (
                <div className="flex items-start gap-2 text-xs text-green-700 bg-green-50 border border-green-200 rounded px-2 py-1.5" data-testid="status-tailor-explanation">
                  <CheckCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                  <span>{lastExplanation}</span>
                </div>
              )}

              <Button
                className="w-full"
                onClick={handleTailor}
                disabled={!chatInstruction.trim() || tailorPending}
                data-testid="button-tailor"
              >
                {tailorPending
                  ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />{tailorStatusLabel[tailorStatus]}</>
                  : <><Wand2 className="h-4 w-4 mr-2" />Tailor Resume</>}
              </Button>

              {changedBullets.size > 0 && (
                <p className="text-xs text-yellow-700 bg-yellow-50 rounded px-2 py-1" data-testid="status-modified-count">
                  {changedBullets.size} bullet{changedBullets.size > 1 ? "s" : ""} modified — click ↩ on a bullet to revert
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Live Preview */}
      <div className="w-1/2 flex flex-col gap-2 overflow-hidden">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm">Live Preview</h3>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              data-testid="button-download-pdf"
              disabled={saveMutation.isPending}
              onClick={async () => {
                await saveMutation.mutateAsync();
                window.location.href = '/api/resume/export/pdf';
              }}
            >
              <Download className="h-3 w-3 mr-1" /> PDF
            </Button>
            <Button
              size="sm"
              variant="outline"
              data-testid="button-download-docx"
              disabled={saveMutation.isPending}
              onClick={async () => {
                await saveMutation.mutateAsync();
                window.location.href = '/api/resume/export/docx';
              }}
            >
              <Download className="h-3 w-3 mr-1" /> DOCX
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto rounded-lg border bg-gray-100 p-3">
          <div className="max-w-[680px] mx-auto">
            <ResumePreview data={resumeData} templateId={templateId} />
          </div>
        </div>
      </div>
    </div>
  );
}

// Main Page
export default function ResumeBuilder() {
  const [step, setStep] = useState<Step>(1);
  const [resumeData, setResumeData] = useState<ParsedResume | null>(null);
  const [templateId, setTemplateId] = useState("classic");
  const [originalText, setOriginalText] = useState<string | undefined>();
  const queryClient = useQueryClient();

  const { data: existingResume, isLoading } = useQuery<Record<string, unknown>>({
    queryKey: ["/api/resume"],
    retry: false,
  });

  const handleParsed = async (parsed: ParsedResume, original?: string) => {
    setResumeData(parsed);
    setOriginalText(original);
    try {
      await apiRequest("PUT", "/api/resume", {
        parsedData: parsed,
        selectedTemplate: templateId,
        originalText: original ?? null,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/resume"] });
    } catch (_) {
      // Non-fatal — user can still continue
    }
    setStep(2);
  };

  const handleTemplateNext = async () => {
    if (resumeData) {
      try {
        await apiRequest("PUT", "/api/resume", {
          parsedData: resumeData,
          selectedTemplate: templateId,
          originalText: originalText ?? null,
        });
        queryClient.invalidateQueries({ queryKey: ["/api/resume"] });
      } catch (_) {
        // Non-fatal
      }
    }
    setStep(3);
  };

  const handleLoadExisting = () => {
    const r = existingResume;
    if (r?.parsedData) {
      setResumeData(r.parsedData as ParsedResume);
      setTemplateId((r.selectedTemplate as string) ?? "classic");
      setOriginalText((r.originalText as string | undefined) ?? undefined);
      setStep(3);
    }
  };

  const steps: Array<{ n: number; label: string }> = [
    { n: 1, label: "Upload" },
    { n: 2, label: "Template" },
    { n: 3, label: "Edit & Export" },
  ];

  return (
    <div className="flex flex-col h-full min-h-0 gap-4">
      {/* Progress Indicator */}
      <div className="flex items-center gap-0 max-w-md mx-auto w-full" data-testid="progress-steps">
        {steps.map((s, i) => (
          <div key={s.n} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors ${
                  step === s.n
                    ? "bg-primary text-primary-foreground border-primary"
                    : step > s.n
                    ? "bg-primary/20 text-primary border-primary/30 cursor-pointer"
                    : "bg-muted text-muted-foreground border-border"
                }`}
                onClick={() => { if (step > s.n && resumeData) setStep(s.n as Step); }}
                data-testid={`step-indicator-${s.n}`}
              >
                {step > s.n ? <CheckCircle className="h-4 w-4" /> : s.n}
              </div>
              <span className="text-xs mt-1 text-muted-foreground whitespace-nowrap">{s.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mb-4 mx-1 ${step > s.n ? "bg-primary/30" : "bg-border"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Existing resume banner */}
      {step === 1 && !isLoading && Boolean(existingResume?.parsedData) && (
        <div className="max-w-2xl mx-auto w-full">
          <div className="border rounded-lg p-3 bg-muted/30 flex items-center justify-between gap-3" data-testid="banner-existing-resume">
            <div>
              <p className="text-sm font-medium">You have a saved resume</p>
              <p className="text-xs text-muted-foreground">Continue editing where you left off</p>
            </div>
            <Button size="sm" variant="outline" onClick={handleLoadExisting} data-testid="button-load-existing">
              Load Saved Resume
            </Button>
          </div>
        </div>
      )}

      {/* Step content */}
      <div className="flex-1 min-h-0 overflow-auto">
        {step === 1 && <UploadStep onComplete={handleParsed} />}
        {step === 2 && (
          <TemplateStep
            selectedTemplate={templateId}
            onSelect={setTemplateId}
            onNext={handleTemplateNext}
          />
        )}
        {step === 3 && resumeData && (
          <EditorStep
            resumeData={resumeData}
            setResumeData={setResumeData}
            templateId={templateId}
          />
        )}
      </div>
    </div>
  );
}
