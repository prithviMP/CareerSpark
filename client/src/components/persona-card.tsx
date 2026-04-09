import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Trash2, FileText, CalendarDays, Loader2, RefreshCw } from "lucide-react";

interface PersonaCardProps {
  id: string;
  name: string;
  description: string;
  avatarUrl?: string;
  postsAnalyzed: number;
  status: "ready" | "analyzing" | "pending" | "failed";
  sampleText?: string;
  createdAt?: string | Date;
  isRetrying?: boolean;
  onUse?: (id: string) => void;
  onDelete?: (id: string) => void;
  onRetry?: (id: string) => void;
}

const statusConfig = {
  ready: {
    label: "Ready",
    className:
      "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  },
  analyzing: {
    label: "Analyzing",
    className:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  },
  pending: {
    label: "Pending",
    className:
      "bg-gray-500/10 text-gray-700 dark:text-gray-400 border-gray-500/20",
  },
  failed: {
    label: "Failed",
    className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  },
};

function formatRelativeDate(date: string | Date | undefined) {
  if (!date) return null;
  const d = new Date(date);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function PersonaCard({
  id,
  name,
  description,
  avatarUrl,
  postsAnalyzed,
  status,
  sampleText,
  createdAt,
  isRetrying,
  onUse,
  onDelete,
  onRetry,
}: PersonaCardProps) {
  const statusInfo = statusConfig[status];
  const initials = name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card className="hover-elevate flex flex-col" data-testid={`card-persona-${id}`}>
      <CardHeader className="space-y-3 pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-11 w-11">
              <AvatarImage src={avatarUrl} alt={name} />
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3
                className="font-semibold truncate text-sm"
                data-testid={`text-persona-name-${id}`}
              >
                {name}
              </h3>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <FileText className="h-3 w-3" />
                  {postsAnalyzed} posts
                </span>
                {createdAt && (
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <CalendarDays className="h-3 w-3" />
                    {formatRelativeDate(createdAt)}
                  </span>
                )}
              </div>
            </div>
          </div>
          <Badge variant="outline" className={`shrink-0 ${statusInfo.className}`}>
            {status === "analyzing" && (
              <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            )}
            {statusInfo.label}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3 pt-0">
        {description && description !== "Manual persona" && (
          <p className="text-xs text-muted-foreground truncate">{description}</p>
        )}
        {sampleText && (
          <div className="bg-muted/50 rounded-md p-3 border border-border/50">
            <p className="text-xs text-muted-foreground italic line-clamp-3 leading-relaxed">
              "{sampleText}"
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-2 pt-3">
        {status === "failed" ? (
          <Button
            className="flex-1 gap-2"
            variant="outline"
            onClick={() => onRetry?.(id)}
            disabled={isRetrying}
            data-testid={`button-retry-persona-${id}`}
            size="sm"
          >
            {isRetrying ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <RefreshCw className="h-3.5 w-3.5" />
            )}
            {isRetrying ? "Retrying…" : "Retry Analysis"}
          </Button>
        ) : (
          <Button
            className="flex-1 gap-2"
            onClick={() => onUse?.(id)}
            disabled={status !== "ready"}
            data-testid={`button-use-persona-${id}`}
            size="sm"
          >
            {status === "analyzing" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {status === "analyzing" ? "Analyzing…" : "Use Persona"}
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete?.(id)}
          data-testid={`button-delete-persona-${id}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
