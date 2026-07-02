import { useState, useRef, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  ArrowLeft,
  Download,
  Wand2,
  RotateCcw,
  CheckCircle,
  Loader2,
  Plus,
  Trash2,
  MessageSquare,
  AlertCircle,
  Sparkles,
  X,
  Send,
  Zap,
  Save,
  FolderOpen,
  BookmarkPlus,
  Clock,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import type { ParsedResume, ResumeRole, ResumeBullet, ResumeEducation } from "@shared/schema";
import { RESUME_TEMPLATES } from "@shared/resume-templates";

type View = "home" | "flow";
type Step = 1 | 2 | 3;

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

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  action?: ChatAction | null;
}

interface ChatAction {
  type: "update_bullet" | "update_summary" | "update_skills" | "update_role_bullets";
  roleId?: string;
  bulletId?: string;
  newText?: string;
  newSkills?: string[];
  bullets?: Array<{ id: string; text: string }>;
}

function generateId(prefix: string) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}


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
        <div className="p-4 space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Contact</p>
          <p className="font-semibold text-base">{parsed.contact?.name || "—"}</p>
          <p className="text-sm text-muted-foreground">
            {[parsed.contact?.email, parsed.contact?.phone, parsed.contact?.location].filter(Boolean).join(" · ")}
          </p>
        </div>

        {parsed.summary && (
          <div className="p-4 space-y-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Summary</p>
            <p className="text-sm line-clamp-3">{parsed.summary}</p>
          </div>
        )}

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
      <text x="60" y="16" fontSize="9" fontWeight="bold" fill="#1A202C" textAnchor="middle">John Smith</text>
      <text x="60" y="23" fontSize="5" fill="#718096" textAnchor="middle">john@email.com | 555-1234</text>
      <line x1="8" y1="27" x2="112" y2="27" stroke="#CBD5E0" strokeWidth="0.6" />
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
      <line x1="42" y1="30" x2="42" y2="152" stroke="#CBD5E0" strokeWidth="0.5" />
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


function ResumePreview({ data, templateId }: { data: ParsedResume; templateId: string }) {
  const tpl = RESUME_TEMPLATES[templateId] ?? RESUME_TEMPLATES["classic"];

  const sectionHeaderClassMap: Record<string, string> = {
    underline: "border-b-2 pb-1",
    "accent-bar": "pl-3 border-l-4",
    "thin-rule": "border-b pb-1 border-gray-200",
  };
  const sectionHeaderClass = sectionHeaderClassMap[tpl.sectionHeaderStyle] ?? "";

  const sectionStyleMap: Record<string, React.CSSProperties> = {
    underline: { borderColor: tpl.accentColor },
    "accent-bar": { borderColor: tpl.accentColor },
    "thin-rule": {},
  };
  const sectionStyle = sectionStyleMap[tpl.sectionHeaderStyle] ?? {};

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
        <div className="text-center px-6 pt-5 pb-3" style={{ borderBottom: "1px solid #CBD5E0" }}>
          <div style={nameStyle}>{data.contact?.name || "Your Name"}</div>
          <div style={{ fontSize: tpl.fontSize.small, color: "#718096" }} className="mt-1">
            {[data.contact?.email, data.contact?.phone].filter(Boolean).join("   |   ")}
          </div>
        </div>

        <div className="flex" style={{ minHeight: 780 }}>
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

  return (
    <div
      className="bg-white shadow-lg rounded p-8 leading-relaxed"
      style={{ fontFamily: tpl.fontFamily, color: tpl.textColor, minHeight: 840, fontSize: 10 }}
      data-testid="resume-preview"
    >
      <div className="mb-3">
        <div style={nameStyle}>{data.contact?.name || "Your Name"}</div>
        <div style={{ fontSize: tpl.fontSize.small, color: "#666" }} className="mt-1">
          {[data.contact?.email, data.contact?.phone, data.contact?.location, data.contact?.linkedin]
            .filter(Boolean)
            .join(" | ")}
        </div>
      </div>

      {data.summary && (
        <div className="mb-3">
          <div className={`mb-1 ${sectionHeaderClass}`} style={{ ...sectionTitleStyle, ...sectionStyle }}>Summary</div>
          <p style={bodyStyle}>{data.summary}</p>
        </div>
      )}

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

      {data.skills?.length > 0 && (
        <div className="mb-3">
          <div className={`mb-1 ${sectionHeaderClass}`} style={{ ...sectionTitleStyle, ...sectionStyle }}>Skills</div>
          <p style={bodyStyle}>{data.skills.join(" • ")}</p>
        </div>
      )}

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


const BULLET_AI_ACTIONS = [
  "Make more impactful",
  "Add metrics",
  "Make concise",
  "Rewrite for ATS",
  "Improve wording",
] as const;


function BulletEditor({
  bullet,
  roleId,
  bi,
  changedBullets,
  onTextChange,
  onRemove,
  onRevert,
  onAIAction,
  aiPendingId,
}: {
  bullet: ResumeBullet;
  roleId: string;
  bi: number;
  changedBullets: Set<string>;
  onTextChange: (roleId: string, bulletId: string, text: string) => void;
  onRemove: (roleId: string, bulletId: string) => void;
  onRevert: (roleId: string, bulletId: string) => void;
  onAIAction: (roleId: string, bulletId: string, action: string) => void;
  aiPendingId: string | null;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const showToolbar = hovered || focused;
  const isPending = aiPendingId === bullet.id;

  return (
    <div
      className="relative group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid={`bullet-container-${bi}`}
    >
      {/* Floating toolbar above textarea */}
      <div
        className={`flex items-center gap-0.5 mb-0.5 transition-opacity duration-150 ${showToolbar ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        data-testid={`bullet-toolbar-${bi}`}
      >
        {/* AI Actions dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 text-primary/70 hover:text-primary hover:bg-primary/10"
              disabled={isPending}
              title="AI actions"
              data-testid={`button-bullet-ai-${bi}`}
            >
              {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {BULLET_AI_ACTIONS.map((action) => (
              <DropdownMenuItem
                key={action}
                onClick={() => onAIAction(roleId, bullet.id, action)}
                data-testid={`bullet-ai-action-${action.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Zap className="h-3 w-3 mr-2 text-primary" />
                {action}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Revert */}
        {bullet.modified && changedBullets.has(bullet.id) && (
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
            onClick={() => onRevert(roleId, bullet.id)}
            title="Revert to original"
            data-testid={`button-revert-bullet-${bi}`}
          >
            <RotateCcw className="h-3 w-3" />
          </Button>
        )}

        {/* Delete */}
        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6 text-destructive/60 hover:text-destructive hover:bg-destructive/10"
          onClick={() => onRemove(roleId, bullet.id)}
          title="Delete bullet"
          data-testid={`button-remove-bullet-${bi}`}
        >
          <Trash2 className="h-3 w-3" />
        </Button>

        {bullet.modified && (
          <Badge variant="outline" className="text-[9px] h-5 border-yellow-400 text-yellow-700 bg-yellow-50 ml-1">modified</Badge>
        )}
      </div>

      {/* Full-width textarea */}
      <Textarea
        value={bullet.text}
        onChange={(e) => onTextChange(roleId, bullet.id, e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        rows={2}
        className={`text-xs w-full resize-none ${bullet.modified ? "bg-yellow-50 border-yellow-300" : ""} ${isPending ? "opacity-60" : ""}`}
        data-testid={`textarea-bullet-${bi}`}
        disabled={isPending}
      />
    </div>
  );
}

function SummaryEditor({
  value,
  onChange,
  onAIAction,
  onRevert,
  onDelete,
  aiPending,
  hasOriginal,
}: {
  value: string;
  onChange: (text: string) => void;
  onAIAction: (action: string) => void;
  onRevert: () => void;
  onDelete: () => void;
  aiPending: boolean;
  hasOriginal: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const showToolbar = hovered || focused;

  const SUMMARY_AI_ACTIONS = [
    "Make more impactful",
    "Make concise",
    "Improve wording",
    "Rewrite for ATS",
  ];

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      data-testid="summary-editor"
    >
      <div className={`flex items-center gap-0.5 mb-0.5 transition-opacity duration-150 ${showToolbar ? "opacity-100" : "opacity-0 pointer-events-none"}`}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 text-primary/70 hover:text-primary hover:bg-primary/10"
              disabled={aiPending}
              title="AI improve summary"
              data-testid="button-summary-ai"
            >
              {aiPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Sparkles className="h-3 w-3" />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {SUMMARY_AI_ACTIONS.map((action) => (
              <DropdownMenuItem
                key={action}
                onClick={() => onAIAction(action)}
                data-testid={`summary-ai-action-${action.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <Zap className="h-3 w-3 mr-2 text-primary" />
                {action}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {hasOriginal && (
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
            onClick={onRevert}
            title="Revert summary to original"
            data-testid="button-revert-summary"
          >
            <RotateCcw className="h-3 w-3" />
          </Button>
        )}

        <Button
          size="icon"
          variant="ghost"
          className="h-6 w-6 text-destructive/60 hover:text-destructive hover:bg-destructive/10"
          onClick={onDelete}
          title="Clear summary"
          data-testid="button-delete-summary"
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>

      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder="Professional summary…"
        rows={3}
        className={`text-xs resize-none w-full ${aiPending ? "opacity-60" : ""}`}
        data-testid="textarea-summary"
        disabled={aiPending}
      />
    </div>
  );
}

function ChatDiffPreview({ action, resumeData }: { action: ChatAction; resumeData: ParsedResume }) {
  if (action.type === "update_summary" && action.newText) {
    return (
      <div className="mt-2 space-y-1.5 text-xs border rounded-md overflow-hidden">
        <div className="bg-red-50 px-2 py-1 text-red-700 line-through opacity-70">{resumeData.summary?.slice(0, 120)}{(resumeData.summary?.length ?? 0) > 120 ? "…" : ""}</div>
        <div className="bg-green-50 px-2 py-1 text-green-800">{action.newText.slice(0, 120)}{action.newText.length > 120 ? "…" : ""}</div>
      </div>
    );
  }
  if (action.type === "update_bullet" && action.roleId && action.bulletId && action.newText) {
    const role = resumeData.experience.find((r) => r.id === action.roleId);
    const bullet = role?.bullets.find((b) => b.id === action.bulletId);
    if (!bullet) return null;
    return (
      <div className="mt-2 space-y-1.5 text-xs border rounded-md overflow-hidden">
        <div className="bg-red-50 px-2 py-1 text-red-700 line-through opacity-70">{bullet.text.slice(0, 120)}{bullet.text.length > 120 ? "…" : ""}</div>
        <div className="bg-green-50 px-2 py-1 text-green-800">{action.newText.slice(0, 120)}{action.newText.length > 120 ? "…" : ""}</div>
      </div>
    );
  }
  if (action.type === "update_role_bullets" && action.roleId && action.bullets) {
    const role = resumeData.experience.find((r) => r.id === action.roleId);
    if (!role) return null;
    const changed = action.bullets.filter((nb) => {
      const orig = role.bullets.find((b) => b.id === nb.id);
      return orig && orig.text !== nb.text;
    });
    return (
      <div className="mt-2 space-y-1 text-xs">
        <p className="text-muted-foreground">{changed.length} bullet{changed.length !== 1 ? "s" : ""} will be updated in <strong>{role.title}</strong></p>
        {changed.slice(0, 2).map((nb) => {
          const orig = role.bullets.find((b) => b.id === nb.id);
          return (
            <div key={nb.id} className="border rounded overflow-hidden">
              <div className="bg-red-50 px-2 py-0.5 text-red-700 line-through opacity-70 truncate">{orig?.text}</div>
              <div className="bg-green-50 px-2 py-0.5 text-green-800 truncate">{nb.text}</div>
            </div>
          );
        })}
        {changed.length > 2 && <p className="text-muted-foreground">+{changed.length - 2} more…</p>}
      </div>
    );
  }
  if (action.type === "update_skills" && action.newSkills) {
    return (
      <div className="mt-2 text-xs text-muted-foreground">
        Skills will be updated to: {action.newSkills.slice(0, 5).join(", ")}{action.newSkills.length > 5 ? ` +${action.newSkills.length - 5} more` : ""}
      </div>
    );
  }
  return null;
}

function FloatingChat({
  resumeData,
  onApplyAction,
}: {
  resumeData: ParsedResume;
  onApplyAction: (action: ChatAction) => void;
}) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const QUICK_REPLIES = [
    "Help me improve my summary",
    "Optimize for a job description",
    "Make my bullets more impactful",
    "Suggest missing achievements",
  ];

  useEffect(() => {
    if (open && messages.length === 0) {
      const roleNames = resumeData.experience?.slice(0, 2).map((r) => `${r.title} at ${r.company}`).join(", ") || "your experience";
      setMessages([{
        role: "assistant",
        content: `Hi! I'm your resume coach. I can see your resume with ${resumeData.experience?.length || 0} experience roles (${roleNames}).\n\nI can help you:\n- Tailor your summary or skills\n- Improve bullets for a specific role\n- Optimize for a job description\n- Suggest missing achievements\n\nWhat would you like to work on?`,
        action: null,
      }]);
    }
  }, [open]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || pending) return;
    const userMsg: ChatMessage = { role: "user", content: text };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setPending(true);

    try {
      const res = await apiRequest("POST", "/api/resume/chat", {
        messages: next.map((m) => ({ role: m.role, content: m.content })),
        resumeData,
      });
      const data = await res.json() as { text: string; action: ChatAction | null };
      setMessages((prev) => [...prev, { role: "assistant", content: data.text, action: data.action }]);
    } catch {
      toast({ title: "Chat error", description: "Failed to get response", variant: "destructive" });
    } finally {
      setPending(false);
    }
  };

  const applyAction = (action: ChatAction, msgIdx: number) => {
    onApplyAction(action);
    setMessages((prev) => prev.map((m, i) => i === msgIdx ? { ...m, action: null } : m).concat([{
      role: "assistant",
      content: "Done! Changes applied to your resume. You can see them in the editor and preview.",
      action: null,
    }]));
    toast({ title: "Changes applied!", description: "Resume updated successfully." });
  };

  const dismissAction = (msgIdx: number) => {
    setMessages((prev) => prev.map((m, i) => i === msgIdx ? { ...m, action: null } : m));
  };

  return (
    <>
      <button
        onClick={() => setOpen((p) => !p)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:scale-105 transition-transform"
        data-testid="button-floating-chat"
        title="AI Resume Assistant"
      >
        {open ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>

      {open && (
        <div
          className="fixed bottom-24 right-6 z-50 w-96 max-h-[70vh] bg-background border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          data-testid="panel-floating-chat"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b bg-primary/5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="font-semibold text-sm">AI Resume Coach</span>
            </div>
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setOpen(false)} data-testid="button-close-chat">
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3 min-h-0">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[90%] rounded-2xl px-3 py-2 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm"
                  }`}
                  data-testid={`chat-message-${idx}`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.action && (
                    <>
                      <ChatDiffPreview action={msg.action} resumeData={resumeData} />
                      <div className="mt-2 pt-2 border-t border-border/30 flex gap-2">
                        <Button
                          size="sm"
                          className="h-6 text-xs"
                          onClick={() => applyAction(msg.action!, idx)}
                          data-testid="button-apply-chat-action"
                        >
                          Apply changes
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 text-xs"
                          onClick={() => dismissAction(idx)}
                          data-testid="button-skip-chat-action"
                        >
                          Skip
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
            {pending && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-2xl rounded-bl-sm px-3 py-2 flex items-center gap-1" data-testid="status-chat-pending">
                  <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 1 && !pending && (
            <div className="px-3 pb-2 flex flex-wrap gap-1.5">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  onClick={() => sendMessage(qr)}
                  className="text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1 hover:bg-primary/20 transition-colors"
                  data-testid={`quick-reply-${qr.toLowerCase().replace(/\s+/g, "-")}`}
                >
                  {qr}
                </button>
              ))}
            </div>
          )}

          <div className="p-3 border-t flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(input);
                }
              }}
              placeholder="Ask me anything about your resume…"
              rows={1}
              className="text-xs resize-none flex-1 min-h-0"
              disabled={pending}
              data-testid="input-chat-message"
            />
            <Button
              size="icon"
              className="h-8 w-8 flex-shrink-0 self-end"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || pending}
              data-testid="button-send-chat"
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}


function EditorStep({ resumeData, setResumeData, templateId, onSaveNamed, focusSection }: {
  resumeData: ParsedResume;
  setResumeData: (d: ParsedResume) => void;
  templateId: string;
  onSaveNamed: (name: string) => Promise<void>;
  focusSection?: string | null;
}) {
  const [openSections, setOpenSections] = useState({
    contact: true,
    experience: true,
    skills: true,
    education: false,
  });

  useEffect(() => {
    if (!focusSection) return;
    const key = focusSection as keyof typeof openSections;
    if (key in openSections) {
      setOpenSections((p) => ({ ...p, [key]: true }));
      setTimeout(() => {
        const el = document.querySelector(`[data-testid="toggle-section-${key}"]`);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }, [focusSection]);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInstruction, setChatInstruction] = useState("");
  const [tailorPending, setTailorPending] = useState(false);
  const [tailorStatus, setTailorStatus] = useState<"idle" | "calling-ai" | "applying" | "done">("idle");
  const [lastExplanation, setLastExplanation] = useState<string>("");
  const [changedBullets, setChangedBullets] = useState<Set<string>>(new Set());
  const [originalBullets, setOriginalBullets] = useState<Map<string, string>>(new Map());
  const [originalSummary, setOriginalSummary] = useState<string | null>(null);
  const [bulletAIPendingId, setBulletAIPendingId] = useState<string | null>(null);
  const [summaryAIPending, setSummaryAIPending] = useState(false);
  const [roleAIPendingId, setRoleAIPendingId] = useState<string | null>(null);
  const [roleJDInputId, setRoleJDInputId] = useState<string | null>(null);
  const [roleJDText, setRoleJDText] = useState("");
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saveNamePending, setSaveNamePending] = useState(false);
  const [pdfPending, setPdfPending] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const toggleSection = (key: keyof typeof openSections) =>
    setOpenSections((p) => ({ ...p, [key]: !p[key] }));

  const handleDownloadPdf = async () => {
    const el = previewRef.current?.querySelector('[data-testid="resume-preview"]') as HTMLElement | null;
    if (!el) return;
    setPdfPending(true);
    try {
      await saveMutation.mutateAsync();
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(el, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: el.scrollWidth,
        windowHeight: el.scrollHeight,
      });

      const PDF_W = 210; // A4 width in mm
      const PDF_H = 297; // A4 height in mm
      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

      // Canvas is scale:2, so real pixel dims are canvas.width/2 x canvas.height/2
      const realW = canvas.width / 2;
      const realH = canvas.height / 2;
      const pxPerMm = realW / PDF_W;
      const pageHeightPx = PDF_H * pxPerMm;

      let offsetPx = 0;
      let firstPage = true;
      while (offsetPx < realH) {
        if (!firstPage) pdf.addPage();
        firstPage = false;

        const sliceH = Math.min(pageHeightPx, realH - offsetPx);
        const sliceCanvas = document.createElement('canvas');
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = Math.ceil(sliceH * 2);
        const ctx = sliceCanvas.getContext('2d')!;
        ctx.drawImage(canvas, 0, offsetPx * 2, canvas.width, sliceCanvas.height, 0, 0, canvas.width, sliceCanvas.height);

        const imgData = sliceCanvas.toDataURL('image/jpeg', 0.95);
        pdf.addImage(imgData, 'JPEG', 0, 0, PDF_W, sliceH / pxPerMm);
        offsetPx += pageHeightPx;
      }

      const filename = (resumeData.contact?.name || 'resume')
        .replace(/[^a-zA-Z0-9\s]/g, '').trim().replace(/\s+/g, '_') || 'resume';
      pdf.save(`${filename}.pdf`);
    } catch (err) {
      console.error('Client-side PDF failed, falling back:', err);
      window.location.href = '/api/resume/export/pdf';
    } finally {
      setPdfPending(false);
    }
  };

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

  // Per-bullet AI action
  const handleBulletAIAction = async (roleId: string, bulletId: string, action: string) => {
    const role = resumeData.experience.find((r) => r.id === roleId);
    const bullet = role?.bullets.find((b) => b.id === bulletId);
    if (!bullet) return;

    setBulletAIPendingId(bulletId);
    try {
      const res = await apiRequest("POST", "/api/resume/ai-action", {
        scope: "bullet",
        action,
        content: bullet.text,
      });
      const data = await res.json() as { result: string };
      const newOriginals = new Map(originalBullets);
      if (!newOriginals.has(bulletId)) newOriginals.set(bulletId, bullet.text);
      setOriginalBullets(newOriginals);
      setChangedBullets((prev) => { const s = new Set(prev); s.add(bulletId); return s; });
      setResumeData({
        ...resumeData,
        experience: resumeData.experience.map((r) =>
          r.id === roleId
            ? { ...r, bullets: r.bullets.map((b) => b.id === bulletId ? { ...b, text: data.result, modified: true } : b) }
            : r
        ),
      });
      toast({ title: "Bullet improved!", description: `Action: ${action}` });
    } catch (err) {
      toast({ title: "AI action failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setBulletAIPendingId(null);
    }
  };

  const handleSummaryAIAction = async (action: string) => {
    if (!resumeData.summary) return;
    setSummaryAIPending(true);
    try {
      const res = await apiRequest("POST", "/api/resume/ai-action", {
        scope: "summary",
        action,
        content: resumeData.summary,
      });
      const data = await res.json() as { result: string };
      if (originalSummary === null) setOriginalSummary(resumeData.summary);
      setResumeData({ ...resumeData, summary: data.result });
      toast({ title: "Summary improved!", description: `Action: ${action}` });
    } catch (err) {
      toast({ title: "AI action failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setSummaryAIPending(false);
    }
  };

  const handleRevertSummary = () => {
    if (originalSummary !== null) {
      setResumeData({ ...resumeData, summary: originalSummary });
      setOriginalSummary(null);
    }
  };

  // Per-role AI action
  const ROLE_AI_ACTIONS = ["Improve all bullets", "Tailor to job description", "Suggest missing achievements"];

  const handleRoleAIAction = async (roleId: string, action: string, jd?: string) => {
    const role = resumeData.experience.find((r) => r.id === roleId);
    if (!role) return;

    if (action === "Tailor to job description" && !jd) {
      setRoleJDInputId(roleId);
      return;
    }

    setRoleAIPendingId(roleId);
    setRoleJDInputId(null);
    try {
      const res = await apiRequest("POST", "/api/resume/ai-action", {
        scope: "role",
        action,
        content: JSON.stringify(role),
        context: jd,
        roleData: {
          title: role.title,
          company: role.company,
          bullets: role.bullets.map((b) => ({ id: b.id, text: b.text })),
        },
      });
      const data = await res.json() as { result: Array<{ id: string; text: string }> };

      const newOriginals = new Map(originalBullets);
      const newChanged = new Set(changedBullets);

      const bulletMap = new Map(data.result.map((b) => [b.id, b.text]));
      const updatedBullets = role.bullets.map((b) => {
        const newText = bulletMap.get(b.id);
        if (newText && newText !== b.text) {
          if (!newOriginals.has(b.id)) newOriginals.set(b.id, b.text);
          newChanged.add(b.id);
          return { ...b, text: newText, modified: true };
        }
        return b;
      });

      // Handle suggested new bullets (ids like new_1, new_2)
      const newBullets = data.result
        .filter((b) => b.id.startsWith("new_"))
        .map((b) => ({ id: generateId("bullet"), text: b.text, modified: true }));

      setOriginalBullets(newOriginals);
      setChangedBullets(newChanged);
      setResumeData({
        ...resumeData,
        experience: resumeData.experience.map((r) =>
          r.id === roleId ? { ...r, bullets: [...updatedBullets, ...newBullets] } : r
        ),
      });
      toast({ title: "Role updated!", description: `${action} applied to ${role.title} at ${role.company}` });
    } catch (err) {
      toast({ title: "AI action failed", description: err instanceof Error ? err.message : "Unknown error", variant: "destructive" });
    } finally {
      setRoleAIPendingId(null);
      setRoleJDText("");
    }
  };

  // Apply action from chat assistant
  const handleChatAction = (action: ChatAction) => {
    if (action.type === "update_bullet" && action.roleId && action.bulletId && action.newText) {
      const role = resumeData.experience.find((r) => r.id === action.roleId);
      const bullet = role?.bullets.find((b) => b.id === action.bulletId);
      if (bullet) {
        const newOriginals = new Map(originalBullets);
        if (!newOriginals.has(action.bulletId)) newOriginals.set(action.bulletId, bullet.text);
        setOriginalBullets(newOriginals);
        setChangedBullets((prev) => { const s = new Set(prev); s.add(action.bulletId!); return s; });
      }
      setResumeData({
        ...resumeData,
        experience: resumeData.experience.map((r) =>
          r.id === action.roleId
            ? { ...r, bullets: r.bullets.map((b) => b.id === action.bulletId ? { ...b, text: action.newText!, modified: true } : b) }
            : r
        ),
      });
    } else if (action.type === "update_summary" && action.newText) {
      setResumeData({ ...resumeData, summary: action.newText });
    } else if (action.type === "update_skills" && action.newSkills) {
      setResumeData({ ...resumeData, skills: action.newSkills });
    } else if (action.type === "update_role_bullets" && action.roleId && action.bullets) {
      const role = resumeData.experience.find((r) => r.id === action.roleId);
      if (!role) return;
      const newOriginals = new Map(originalBullets);
      const newChanged = new Set(changedBullets);
      const bulletMap = new Map(action.bullets.map((b) => [b.id, b.text]));
      const updatedBullets = role.bullets.map((b) => {
        const newText = bulletMap.get(b.id);
        if (newText) {
          if (!newOriginals.has(b.id)) newOriginals.set(b.id, b.text);
          newChanged.add(b.id);
          return { ...b, text: newText, modified: true };
        }
        return b;
      });
      setOriginalBullets(newOriginals);
      setChangedBullets(newChanged);
      setResumeData({
        ...resumeData,
        experience: resumeData.experience.map((r) =>
          r.id === action.roleId ? { ...r, bullets: updatedBullets } : r
        ),
      });
    }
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
            <SummaryEditor
              value={resumeData.summary ?? ""}
              onChange={updateSummary}
              onAIAction={handleSummaryAIAction}
              onRevert={handleRevertSummary}
              onDelete={() => { if (originalSummary === null) setOriginalSummary(resumeData.summary); setResumeData({ ...resumeData, summary: "" }); }}
              aiPending={summaryAIPending}
              hasOriginal={originalSummary !== null}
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
                {/* Role header with AI actions button */}
                <div className="flex items-center gap-2 justify-between">
                  <div className="grid grid-cols-2 gap-2 flex-1">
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
                  {/* Per-role AI actions */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8 flex-shrink-0 self-start mt-0"
                        disabled={roleAIPendingId === role.id}
                        title="AI actions for this role"
                        data-testid={`button-role-ai-${ri}`}
                      >
                        {roleAIPendingId === role.id
                          ? <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          : <Sparkles className="h-3.5 w-3.5" />}
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                      {ROLE_AI_ACTIONS.map((action) => (
                        <DropdownMenuItem
                          key={action}
                          onClick={() => handleRoleAIAction(role.id, action)}
                          data-testid={`role-ai-action-${action.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          <Zap className="h-3 w-3 mr-2 text-primary" />
                          {action}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {/* Inline JD input for "Tailor to job description" */}
                {roleJDInputId === role.id && (
                  <div className="space-y-1.5 border rounded-md p-2 bg-primary/5">
                    <p className="text-xs font-medium text-primary">Paste the job description to tailor this role:</p>
                    <Textarea
                      value={roleJDText}
                      onChange={(e) => setRoleJDText(e.target.value)}
                      placeholder="Paste job description here…"
                      rows={3}
                      className="text-xs resize-none"
                      data-testid={`textarea-role-jd-${ri}`}
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        className="h-6 text-xs"
                        onClick={() => handleRoleAIAction(role.id, "Tailor to job description", roleJDText)}
                        disabled={!roleJDText.trim()}
                        data-testid={`button-role-jd-submit-${ri}`}
                      >
                        <Wand2 className="h-3 w-3 mr-1" /> Tailor
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 text-xs"
                        onClick={() => { setRoleJDInputId(null); setRoleJDText(""); }}
                        data-testid={`button-role-jd-cancel-${ri}`}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {/* Bullets */}
                <div className="space-y-2">
                  {role.bullets?.map((bullet, bi) => (
                    <BulletEditor
                      key={bullet.id}
                      bullet={bullet}
                      roleId={role.id}
                      bi={bi}
                      changedBullets={changedBullets}
                      onTextChange={updateBulletText}
                      onRemove={removeBullet}
                      onRevert={revertBullet}
                      onAIAction={handleBulletAIAction}
                      aiPendingId={bulletAIPendingId}
                    />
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

        {/* AI Tailor Drawer (existing bottom-drawer kept as-is) */}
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
              disabled={pdfPending || saveMutation.isPending}
              onClick={handleDownloadPdf}
            >
              {pdfPending
                ? <><Loader2 className="h-3 w-3 mr-1 animate-spin" /> Generating…</>
                : <><Download className="h-3 w-3 mr-1" /> PDF</>}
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
            <Button
              size="sm"
              variant="default"
              data-testid="button-save-named"
              onClick={() => {
                setSaveName(resumeData.contact?.name ? `${resumeData.contact.name}'s Resume` : 'My Resume');
                setSaveDialogOpen(true);
              }}
            >
              <BookmarkPlus className="h-3 w-3 mr-1" /> Save
            </Button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto rounded-lg border bg-gray-100 p-3">
          <div ref={previewRef} className="max-w-[680px] mx-auto">
            <ResumePreview data={resumeData} templateId={templateId} />
          </div>
        </div>
      </div>

      {/* Floating AI Chat Assistant */}
      <FloatingChat resumeData={resumeData} onApplyAction={handleChatAction} />

      {/* Save Resume Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="sm:max-w-md" data-testid="dialog-save-resume">
          <DialogHeader>
            <DialogTitle>Save Resume</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="resume-name">Resume name</Label>
              <Input
                id="resume-name"
                data-testid="input-resume-name"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="e.g. Software Engineer Resume"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && saveName.trim()) {
                    e.preventDefault();
                    (async () => {
                      setSaveNamePending(true);
                      await onSaveNamed(saveName.trim());
                      setSaveNamePending(false);
                      setSaveDialogOpen(false);
                    })();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
            <Button
              data-testid="button-confirm-save"
              disabled={!saveName.trim() || saveNamePending}
              onClick={async () => {
                setSaveNamePending(true);
                await onSaveNamed(saveName.trim());
                setSaveNamePending(false);
                setSaveDialogOpen(false);
              }}
            >
              {saveNamePending ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Save className="h-4 w-4 mr-1" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}


export default function ResumeBuilder() {
  const search = useSearch();
  const [view, setView] = useState<View>("home");
  const [step, setStep] = useState<Step>(1);
  const [resumeData, setResumeData] = useState<ParsedResume | null>(null);
  const [templateId, setTemplateId] = useState("classic");
  const [originalText, setOriginalText] = useState<string | undefined>();
  const queryClient = useQueryClient();

  const { toast } = useToast();

  const { data: existingResume, isLoading } = useQuery<Record<string, unknown>>({
    queryKey: ["/api/resume"],
    retry: false,
  });

  const { data: savedResumes = [], isLoading: savedLoading } = useQuery<Array<{
    id: string; name: string; selectedTemplate: string; updatedAt: string; parsedData: ParsedResume;
  }>>({
    queryKey: ["/api/resumes"],
    retry: false,
  });

  const saveNamedMutation = useMutation({
    mutationFn: (name: string) =>
      apiRequest("POST", "/api/resumes", {
        name,
        parsedData: resumeData,
        selectedTemplate: templateId,
        originalText: originalText ?? null,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/resumes"] });
      toast({ title: "Resume saved!", description: "Your resume has been saved to My Resumes." });
    },
    onError: () => {
      toast({ title: "Save failed", description: "Could not save the resume. Please try again.", variant: "destructive" });
    },
  });

  const deleteResumeMutation = useMutation({
    mutationFn: (id: string) => apiRequest("DELETE", `/api/resumes/${id}`),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["/api/resumes"] }); },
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
      // Non-fatal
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
      setView("flow");
    }
  };

  const handleLoadSaved = (r: { id: string; name: string; selectedTemplate: string; parsedData: ParsedResume }) => {
    setResumeData(r.parsedData);
    setTemplateId(r.selectedTemplate ?? "classic");
    setStep(3);
    setView("flow");
  };

  const handleCreateNew = () => {
    setStep(1);
    setView("flow");
  };

  const handleBackToHome = () => {
    setView("home");
  };

  const steps: Array<{ n: number; label: string }> = [
    { n: 1, label: "Upload" },
    { n: 2, label: "Template" },
    { n: 3, label: "Edit & Export" },
  ];

  if (view === "home") {
    return (
      <div className="flex flex-col h-full min-h-0 gap-6 max-w-2xl mx-auto w-full pt-2">
        {/* Page title */}
        <div>
          <h1 className="text-2xl font-bold">Resume Builder</h1>
          <p className="text-muted-foreground text-sm mt-1">Create, edit, and export tailored resumes with AI assistance.</p>
        </div>

        {/* Continue where you left off */}
        {!isLoading && Boolean(existingResume?.parsedData) && (
          <div className="border rounded-xl p-4 bg-primary/5 border-primary/20 flex items-center justify-between gap-3" data-testid="banner-existing-resume">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <FolderOpen className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold">Continue where you left off</p>
                <p className="text-xs text-muted-foreground">Resume your last editing session</p>
              </div>
            </div>
            <Button size="sm" variant="outline" onClick={handleLoadExisting} data-testid="button-load-existing">
              Open
            </Button>
          </div>
        )}

        {/* My Saved Resumes */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">My Saved Resumes</h2>
            {savedResumes.length > 0 && (
              <span className="text-xs text-muted-foreground">{savedResumes.length} saved</span>
            )}
          </div>

          {savedLoading ? (
            <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground" data-testid="status-saved-loading">
              <Loader2 className="h-4 w-4 animate-spin" /> Loading your resumes…
            </div>
          ) : savedResumes.length === 0 ? (
            <div className="border-2 border-dashed rounded-xl p-8 text-center space-y-3" data-testid="empty-state-resumes">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto">
                <FileText className="h-5 w-5 text-muted-foreground" />
              </div>
              <div>
                <p className="font-medium text-sm">No saved resumes yet</p>
                <p className="text-xs text-muted-foreground mt-1">Create your first resume to get started.</p>
              </div>
              <Button onClick={handleCreateNew} data-testid="button-create-resume-empty">
                <Plus className="h-4 w-4 mr-2" /> Create New Resume
              </Button>
            </div>
          ) : (
            <div className="space-y-2" data-testid="section-saved-resumes">
              {savedResumes.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-2 rounded-xl border px-4 py-3 bg-background hover:bg-muted/30 transition-colors"
                  data-testid={`saved-resume-${r.id}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{r.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(r.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          {" "}
                          {new Date(r.updatedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                        </span>
                        <Badge variant="secondary" className="text-[10px] h-4 capitalize px-1.5">
                          {r.selectedTemplate}
                        </Badge>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      data-testid={`button-load-resume-${r.id}`}
                      onClick={() => handleLoadSaved(r)}
                    >
                      <FolderOpen className="h-3 w-3 mr-1" /> Open
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      data-testid={`button-delete-resume-${r.id}`}
                      disabled={deleteResumeMutation.isPending}
                      onClick={() => {
                        if (confirm(`Delete "${r.name}"?`)) deleteResumeMutation.mutate(r.id);
                      }}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Create New Resume CTA — shown when there are resumes (empty state has its own CTA) */}
        {!savedLoading && savedResumes.length > 0 && (
          <div>
            <Button size="lg" onClick={handleCreateNew} className="w-full" data-testid="button-create-resume">
              <Plus className="h-5 w-5 mr-2" /> Create New Resume
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0 gap-4">
      {/* Back to home link */}
      <div className="max-w-3xl mx-auto w-full">
        <button
          onClick={handleBackToHome}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          data-testid="button-back-to-home"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Resumes
        </button>
      </div>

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
            onSaveNamed={async (name) => { await saveNamedMutation.mutateAsync(name); }}
            focusSection={new URLSearchParams(search).get("section")}
          />
        )}
      </div>
    </div>
  );
}
