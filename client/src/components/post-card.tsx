import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Calendar, Edit, Trash2, Send, Clock } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScheduleDialog } from "@/components/schedule-dialog";
import { LinkedInPreview } from "@/components/linkedin-preview";

interface PostCardProps {
  id: string;
  content: string;
  status: "draft" | "scheduled" | "published" | "failed";
  personaName?: string;
  scheduledFor?: string;
  publishedAt?: string;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onPublish?: (id: string) => void;
  onSchedule?: (id: string, date: Date, time: string) => void;
}

const statusConfig = {
  draft: {
    label: "Draft",
    className: "bg-muted text-muted-foreground border-border",
  },
  scheduled: {
    label: "Scheduled",
    className: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
  },
  published: {
    label: "Published",
    className: "bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20",
  },
  failed: {
    label: "Failed",
    className: "bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20",
  },
};

export function PostCard({
  id,
  content,
  status,
  personaName,
  scheduledFor,
  publishedAt,
  onEdit,
  onDelete,
  onPublish,
  onSchedule,
}: PostCardProps) {
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const statusInfo = statusConfig[status];
  const initials = personaName
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "ME";

  return (
    <Card className="hover-elevate" data-testid={`card-post-${id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <div className="flex items-center gap-2 min-w-0">
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarFallback className="text-xs bg-primary/10 text-primary font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>
          {personaName && (
            <span className="text-sm text-muted-foreground truncate">{personaName}</span>
          )}
        </div>
        <Badge variant="outline" className={`shrink-0 ${statusInfo.className}`}>
          {statusInfo.label}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-3 pt-0">
        <LinkedInPreview content={content} />
        {scheduledFor && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3 w-3 shrink-0" />
            <span>Scheduled for {scheduledFor}</span>
          </div>
        )}
        {publishedAt && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3 shrink-0" />
            <span>Published {publishedAt}</span>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex gap-2 pt-3">
        {status === "draft" && (
          <>
            {/* Publish confirmation */}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" className="gap-1.5" data-testid={`button-publish-${id}`}>
                  <Send className="h-3.5 w-3.5" />
                  Publish
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Publish to LinkedIn?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will immediately post the content to your connected LinkedIn account. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => onPublish?.(id)}>
                    Publish Now
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowScheduleDialog(true)}
              data-testid={`button-schedule-${id}`}
              className="gap-1.5"
            >
              <Calendar className="h-3.5 w-3.5" />
              Schedule
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onEdit?.(id)}
              data-testid={`button-edit-${id}`}
              className="gap-1.5"
            >
              <Edit className="h-3.5 w-3.5" />
              Edit
            </Button>
          </>
        )}
        {status === "scheduled" && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowScheduleDialog(true)}
            data-testid={`button-edit-${id}`}
            className="gap-1.5"
          >
            <Edit className="h-3.5 w-3.5" />
            Reschedule
          </Button>
        )}

        {/* Delete confirmation */}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto text-muted-foreground hover:text-destructive gap-1.5"
              data-testid={`button-delete-${id}`}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete this post?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove the post and cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => onDelete?.(id)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>

      <ScheduleDialog
        open={showScheduleDialog}
        onOpenChange={setShowScheduleDialog}
        onSchedule={(date, time) => {
          onSchedule?.(id, date, time);
        }}
      />
    </Card>
  );
}
