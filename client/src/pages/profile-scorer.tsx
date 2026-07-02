import { useState, useRef, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Upload,
  FileText,
  Loader2,
  Target,
  CheckCircle2,
  AlertCircle,
  Info,
  ChevronDown,
  ChevronUp,
  History,
  ArrowRight,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import type {
  ProfileScore,
  ResumeBreakdown,
  LinkedInBreakdown,
  AlignmentFlag,
  Recommendation,
} from "@shared/schema";

type View = "input" | "results" | "history";

function CircleDial({ score, label, color }: { score: number; label: string; color: string }) {
  const r = 54;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const grade = score >= 80 ? "Excellent" : score >= 65 ? "Good" : score >= 50 ? "Fair" : "Needs Work";

  return (
    <div className="flex flex-col items-center gap-2" data-testid={`dial-${label.toLowerCase().replace(/\s/g, "-")}`}>
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 128 128">
          <circle cx="64" cy="64" r={r} fill="none" stroke="currentColor" strokeWidth="10" className="text-muted/20" />
          <circle
            cx="64"
            cy="64"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1s ease-in-out" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold" style={{ color }}>{score}</span>
          <span className="text-[10px] text-muted-foreground font-medium">/ 100</span>
        </div>
      </div>
      <div className="text-center">
        <p className="font-semibold text-sm">{label}</p>
        <Badge
          variant="secondary"
          className="text-xs mt-1"
          style={{ backgroundColor: `${color}18`, color }}
        >
          {grade}
        </Badge>
      </div>
    </div>
  );
}

function DimensionBar({
  label,
  score,
  max,
  note,
  color,
}: {
  label: string;
  score: number;
  max: number;
  note?: string;
  color: string;
}) {
  const [open, setOpen] = useState(false);
  const pct = Math.round((score / max) * 100);

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <button
          className="flex items-center gap-1 font-medium hover:text-foreground/80 transition-colors text-left"
          onClick={() => setOpen((o) => !o)}
        >
          {note && (open ? <ChevronUp className="h-3 w-3 text-muted-foreground" /> : <ChevronDown className="h-3 w-3 text-muted-foreground" />)}
          {label}
        </button>
        <span className="text-muted-foreground font-mono text-xs">
          {score} / {max}
        </span>
      </div>
      <div className="h-2 bg-muted/30 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
      {open && note && (
        <p className="text-xs text-muted-foreground bg-muted/20 rounded px-2 py-1.5">{note}</p>
      )}
    </div>
  );
}

function AlignmentBadge({ flag }: { flag: AlignmentFlag }) {
  const cfg = {
    consistent: { color: "text-green-700 bg-green-50 border-green-200", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
    inconsistent: { color: "text-amber-700 bg-amber-50 border-amber-200", icon: <AlertCircle className="h-3.5 w-3.5" /> },
    missing: { color: "text-red-700 bg-red-50 border-red-200", icon: <AlertCircle className="h-3.5 w-3.5" /> },
  }[flag.status];

  return (
    <div className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-xs ${cfg.color}`}>
      <span className="mt-0.5 shrink-0">{cfg.icon}</span>
      <div>
        <span className="font-semibold">{flag.type}:</span> {flag.detail}
      </div>
    </div>
  );
}

function dimensionToSection(dimension: string): string | null {
  const d = dimension.toLowerCase();
  if (d.includes("experience") || d.includes("ats") || d.includes("content") || d.includes("impact")) return "experience";
  if (d.includes("summary") || d.includes("contact") || d.includes("completeness") || d.includes("formatting")) return "contact";
  if (d.includes("skill")) return "skills";
  if (d.includes("education")) return "education";
  return "experience";
}

function RecommendationCard({ rec, index }: { rec: Recommendation; index: number }) {
  const [, setLocation] = useLocation();
  const priorityCfg = {
    high: { color: "text-red-600 bg-red-50 border-red-200", dot: "bg-red-500", label: "High" },
    medium: { color: "text-amber-600 bg-amber-50 border-amber-200", dot: "bg-amber-500", label: "Medium" },
    low: { color: "text-green-700 bg-green-50 border-green-200", dot: "bg-green-500", label: "Low" },
  }[rec.priority];

  const assetLabel = rec.asset === "resume" ? "Resume" : rec.asset === "linkedin" ? "LinkedIn" : "Both";
  const assetColor = rec.asset === "resume" ? "bg-blue-100 text-blue-700" : rec.asset === "linkedin" ? "bg-sky-100 text-sky-700" : "bg-purple-100 text-purple-700";

  const handleApplyToResume = () => {
    const section = dimensionToSection(rec.dimension);
    setLocation(section ? `/resume?section=${section}` : "/resume");
  };

  return (
    <div
      className="border rounded-xl p-4 space-y-2.5 bg-card hover:shadow-sm transition-shadow"
      data-testid={`card-recommendation-${index}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border ${priorityCfg.color}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${priorityCfg.dot}`} />
            {priorityCfg.label}
          </span>
          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${assetColor}`}>{assetLabel}</span>
          <span className="text-xs text-muted-foreground">{rec.dimension}</span>
        </div>
        {(rec.asset === "resume" || rec.asset === "both") && (
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs shrink-0"
            onClick={handleApplyToResume}
            data-testid={`button-apply-resume-${index}`}
          >
            <ExternalLink className="h-3 w-3 mr-1" />
            Apply to Resume
          </Button>
        )}
      </div>
      <p className="text-sm text-foreground leading-relaxed">{rec.action}</p>
    </div>
  );
}

function ResultsDashboard({
  result,
  onRescore,
}: {
  result: ProfileScore;
  onRescore: () => void;
}) {
  const rb = result.resumeBreakdown as ResumeBreakdown;
  const lb = result.linkedinBreakdown as LinkedInBreakdown;
  const flags = result.alignmentFlags as AlignmentFlag[];
  const recs = result.recommendations as Recommendation[];

  const resumeColor = "#2563eb";
  const linkedinColor = "#0077b5";

  return (
    <div className="max-w-4xl mx-auto space-y-8" data-testid="results-dashboard">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Profile Analysis Results</h2>
          <p className="text-muted-foreground text-sm mt-1">
            {new Date(result.createdAt).toLocaleDateString("en-US", {
              month: "long", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit"
            })}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onRescore} data-testid="button-rescore">
          <RefreshCw className="h-4 w-4 mr-2" />
          Analyze Again
        </Button>
      </div>

      {/* Score Dials */}
      <div className="bg-card border rounded-2xl p-8">
        <div className="flex items-center justify-center gap-16 flex-wrap">
          <CircleDial score={result.resumeScore} label="Resume Score" color={resumeColor} />
          <div className="hidden sm:block h-24 w-px bg-border" />
          <CircleDial score={result.linkedinScore} label="LinkedIn Score" color={linkedinColor} />
        </div>
      </div>

      {/* Breakdown bars */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Resume breakdown */}
        <div className="bg-card border rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Resume Breakdown
          </h3>
          <div className="space-y-4">
            <DimensionBar label="ATS Compatibility" score={rb.atsCompatibility} max={25} note={rb.notes?.atsCompatibility} color={resumeColor} />
            <DimensionBar label="Content Quality" score={rb.contentQuality} max={25} note={rb.notes?.contentQuality} color={resumeColor} />
            <DimensionBar label="Completeness" score={rb.completeness} max={20} note={rb.notes?.completeness} color={resumeColor} />
            <DimensionBar label="Formatting & Clarity" score={rb.formattingClarity} max={15} note={rb.notes?.formattingClarity} color={resumeColor} />
            <DimensionBar label="Impact & Relevance" score={rb.impactRelevance} max={15} note={rb.notes?.impactRelevance} color={resumeColor} />
          </div>
        </div>

        {/* LinkedIn breakdown */}
        <div className="bg-card border rounded-2xl p-6 space-y-5">
          <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <Target className="h-4 w-4" />
            LinkedIn Breakdown
          </h3>
          <div className="space-y-4">
            <DimensionBar label="Profile Completeness" score={lb.profileCompleteness} max={25} note={lb.notes?.profileCompleteness} color={linkedinColor} />
            <DimensionBar label="Headline Strength" score={lb.headlineStrength} max={20} note={lb.notes?.headlineStrength} color={linkedinColor} />
            <DimensionBar label="About / Summary" score={lb.aboutSummary} max={20} note={lb.notes?.aboutSummary} color={linkedinColor} />
            <DimensionBar label="Experience Quality" score={lb.experienceQuality} max={20} note={lb.notes?.experienceQuality} color={linkedinColor} />
            <DimensionBar label="Social Proof & Activity" score={lb.socialProof} max={15} note={lb.notes?.socialProof} color={linkedinColor} />
          </div>
        </div>
      </div>

      {/* Cross-profile alignment */}
      {flags?.length > 0 && (
        <div className="bg-card border rounded-2xl p-6 space-y-4">
          <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <Info className="h-4 w-4" />
            Cross-Profile Alignment
          </h3>
          <div className="grid sm:grid-cols-2 gap-2">
            {flags.map((flag, i) => (
              <AlignmentBadge key={i} flag={flag} />
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recs?.length > 0 && (
        <div className="space-y-4">
          <h3 className="font-semibold text-sm uppercase tracking-wide text-muted-foreground flex items-center gap-2">
            <ArrowRight className="h-4 w-4" />
            Improvement Recommendations
            <Badge variant="secondary" className="normal-case text-xs font-normal">{recs.length} actions</Badge>
          </h3>
          <div className="space-y-3">
            {recs.map((rec, i) => (
              <RecommendationCard key={i} rec={rec} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function HistoryView({ onSelect }: { onSelect: (score: ProfileScore) => void }) {
  const { data: history, isLoading } = useQuery<ProfileScore[]>({
    queryKey: ["/api/score-profile/history"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin mr-2" />
        Loading history…
      </div>
    );
  }

  if (!history?.length) {
    return (
      <div className="text-center py-16 text-muted-foreground">
        <History className="h-10 w-10 mx-auto mb-3 opacity-30" />
        <p>No past analyses yet.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-3">
      {history.map((item) => {
        const avgScore = Math.round((item.resumeScore + item.linkedinScore) / 2);
        return (
          <button
            key={item.id}
            className="w-full text-left border rounded-xl p-4 hover:shadow-sm transition-shadow bg-card flex items-center justify-between gap-4"
            onClick={() => onSelect(item)}
            data-testid={`card-history-${item.id}`}
          >
            <div>
              <p className="font-medium text-sm">
                {new Date(item.createdAt).toLocaleDateString("en-US", {
                  month: "long", day: "numeric", year: "numeric",
                })}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Resume: {item.resumeScore} · LinkedIn: {item.linkedinScore}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-2xl font-bold text-primary">{avgScore}</p>
                <p className="text-[10px] text-muted-foreground">avg score</p>
              </div>
              <ArrowRight className="h-4 w-4 text-muted-foreground" />
            </div>
          </button>
        );
      })}
    </div>
  );
}

export default function ProfileScorer() {
  const [view, setView] = useState<View>("input");
  const [result, setResult] = useState<ProfileScore | null>(null);
  const [resumeText, setResumeText] = useState("");
  const [linkedinText, setLinkedinText] = useState("");
  const [resumeMode, setResumeMode] = useState<"paste" | "upload">("paste");
  const [isDragging, setIsDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const fd = new FormData();
      fd.append("resume", file);
      const res = await fetch("/api/resume/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const err = await res.json() as { error: string };
        throw new Error(err.error || "Upload failed");
      }
      const data = await res.json() as { originalText: string };
      return data.originalText;
    },
    onSuccess: (text) => {
      setResumeText(text);
      toast({ title: "Resume uploaded", description: "Text extracted successfully." });
    },
    onError: (err: Error) => {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    },
  });

  const scoreMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/score-profile", { resumeText, linkedinText });
      return await res.json() as ProfileScore;
    },
    onSuccess: (data) => {
      setResult(data);
      setView("results");
    },
    onError: (err: Error) => {
      toast({ title: "Analysis failed", description: err.message, variant: "destructive" });
    },
  });

  const handleFile = (file: File) => {
    if (!file.name.endsWith(".pdf") && file.type !== "application/pdf") {
      toast({ title: "Invalid file type", description: "Please upload a PDF file", variant: "destructive" });
      return;
    }
    uploadMutation.mutate(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }, []);

  const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  const canAnalyze = wordCount(resumeText) >= 50 && wordCount(linkedinText) >= 50;

  if (view === "results" && result) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
            onClick={() => setView("input")}
            data-testid="button-back-to-input"
          >
            ← Back
          </button>
          <button
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
            onClick={() => setView("history")}
            data-testid="button-view-history"
          >
            <History className="h-3.5 w-3.5" />
            View History
          </button>
        </div>
        <ResultsDashboard result={result} onRescore={() => setView("input")} />
      </div>
    );
  }

  if (view === "history") {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors"
            onClick={() => setView("input")}
            data-testid="button-back-from-history"
          >
            ← Back
          </button>
          <h2 className="font-semibold">Past Analyses</h2>
        </div>
        <HistoryView
          onSelect={(score) => {
            setResult(score);
            setView("results");
          }}
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Target className="h-6 w-6 text-primary" />
            Profile Scorer
          </h1>
          <p className="text-muted-foreground mt-1">
            Upload your resume and LinkedIn profile to get an AI-powered score and personalised improvement roadmap.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setView("history")}
          data-testid="button-history"
        >
          <History className="h-4 w-4 mr-2" />
          History
        </Button>
      </div>

      {/* Evaluation matrix info */}
      <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 text-sm">
        <p className="font-semibold text-primary mb-2">Research-backed Evaluation Matrix</p>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-1 text-muted-foreground text-xs">
          <div>
            <p className="font-medium text-foreground/80 mb-1">Resume (100 pts)</p>
            <p>ATS Compatibility (25) · Content Quality (25)</p>
            <p>Completeness (20) · Formatting (15) · Impact (15)</p>
          </div>
          <div>
            <p className="font-medium text-foreground/80 mb-1">LinkedIn (100 pts)</p>
            <p>Profile Completeness (25) · Headline Strength (20)</p>
            <p>About/Summary (20) · Experience Quality (20) · Social Proof (15)</p>
          </div>
        </div>
      </div>

      {/* Two-panel input */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Resume panel */}
        <div className="bg-card border rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold flex items-center gap-2">
              <FileText className="h-4 w-4 text-blue-600" />
              Your Resume
            </h3>
            <div className="flex gap-1">
              <Button
                variant={resumeMode === "paste" ? "default" : "outline"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => setResumeMode("paste")}
                data-testid="button-resume-mode-paste"
              >
                Paste
              </Button>
              <Button
                variant={resumeMode === "upload" ? "default" : "outline"}
                size="sm"
                className="h-7 text-xs"
                onClick={() => setResumeMode("upload")}
                data-testid="button-resume-mode-upload"
              >
                PDF
              </Button>
            </div>
          </div>

          {resumeMode === "paste" ? (
            <Textarea
              placeholder="Paste your full resume text here…"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={14}
              className="resize-none text-sm font-mono"
              data-testid="textarea-resume"
            />
          ) : (
            <div className="space-y-3">
              <div
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                data-testid="dropzone-resume-pdf"
              >
                {uploadMutation.isPending ? (
                  <><Loader2 className="h-8 w-8 mx-auto mb-2 animate-spin text-muted-foreground" /><p className="text-sm text-muted-foreground">Extracting text…</p></>
                ) : resumeText ? (
                  <><CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-green-500" /><p className="text-sm font-medium">PDF uploaded — text extracted</p><p className="text-xs text-muted-foreground mt-1">Click to replace</p></>
                ) : (
                  <><Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" /><p className="text-sm font-medium">Drop PDF here or click to browse</p><p className="text-xs text-muted-foreground mt-1">Up to 10MB</p></>
                )}
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                  data-testid="input-file-resume"
                />
              </div>
              {resumeText && (
                <Textarea
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  rows={6}
                  className="resize-none text-xs font-mono text-muted-foreground"
                  placeholder="Extracted text…"
                  data-testid="textarea-resume-extracted"
                />
              )}
            </div>
          )}

          {resumeText && (
            <p className="text-xs text-muted-foreground">
              {resumeText.trim().split(/\s+/).length} words captured
            </p>
          )}
        </div>

        {/* LinkedIn panel */}
        <div className="bg-card border rounded-2xl p-5 space-y-4">
          <h3 className="font-semibold flex items-center gap-2">
            <Target className="h-4 w-4 text-sky-600" />
            Your LinkedIn Profile
          </h3>

          <div className="bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 rounded-lg p-3 text-xs text-sky-700 dark:text-sky-300 space-y-1">
            <p className="font-medium">How to get your LinkedIn text:</p>
            <ol className="list-decimal list-inside space-y-0.5 text-sky-600 dark:text-sky-400">
              <li>Open your LinkedIn profile in a browser tab</li>
              <li>Select All (Ctrl+A / ⌘+A) then Copy</li>
              <li>Paste below — or export via <span className="font-medium">Me → Settings & Privacy → Data Privacy → Get a copy of your data</span></li>
            </ol>
          </div>

          <Textarea
            placeholder="Paste your LinkedIn profile text here — headline, about section, experience, skills, recommendations…"
            value={linkedinText}
            onChange={(e) => setLinkedinText(e.target.value)}
            rows={14}
            className="resize-none text-sm"
            data-testid="textarea-linkedin"
          />

          {linkedinText && (
            <p className="text-xs text-muted-foreground">
              {linkedinText.trim().split(/\s+/).length} words captured
            </p>
          )}
        </div>
      </div>

      {/* CTA */}
      <div className="flex justify-center">
        <Button
          size="lg"
          className="px-10 gap-2"
          disabled={!canAnalyze || scoreMutation.isPending}
          onClick={() => scoreMutation.mutate()}
          data-testid="button-analyze"
        >
          {scoreMutation.isPending ? (
            <><Loader2 className="h-4 w-4 animate-spin" />Analyzing with AI…</>
          ) : (
            <><Target className="h-4 w-4" />Analyze My Profile</>
          )}
        </Button>
      </div>

      {!canAnalyze && (resumeText.length > 0 || linkedinText.length > 0) && (
        <p className="text-center text-xs text-muted-foreground">
          Please add more content to both panels before analyzing (minimum 50 words each).
        </p>
      )}

      {scoreMutation.isPending && (
        <div className="text-center space-y-2 py-4">
          <div className="flex justify-center gap-1">
            {["Parsing resume…", "Scoring LinkedIn profile…", "Generating recommendations…"].map((step, i) => (
              <Badge key={i} variant="secondary" className="animate-pulse text-xs" style={{ animationDelay: `${i * 0.4}s` }}>
                {step}
              </Badge>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">This takes 10–20 seconds</p>
        </div>
      )}
    </div>
  );
}
