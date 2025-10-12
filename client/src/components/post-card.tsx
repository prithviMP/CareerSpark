import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Edit, Trash2, Send, Eye, EyeOff } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScheduleDialog } from "@/components/schedule-dialog";
import { LinkedInPreview } from "@/components/linkedin-preview";

interface PostCardProps {
  id: string;
  content: string;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  personaName?: string;
  scheduledFor?: string;
  publishedAt?: string;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onPublish?: (id: string) => void;
  onSchedule?: (id: string, date: Date, time: string) => void;
}

const statusConfig = {
  draft: { label: 'Draft', className: 'bg-muted text-muted-foreground' },
  scheduled: { label: 'Scheduled', className: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20' },
  published: { label: 'Published', className: 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20' },
  failed: { label: 'Failed', className: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20' },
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
  onSchedule
}: PostCardProps) {
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const statusInfo = statusConfig[status];
  const initials = personaName?.split(' ').map(n => n[0]).join('').toUpperCase() || 'ME';

  return (
    <Card className="hover-elevate" data-testid={`card-post-${id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-3">
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
          {personaName && (
            <span className="text-sm text-muted-foreground">{personaName} style</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowPreview(!showPreview)}
            data-testid={`button-preview-${id}`}
          >
            {showPreview ? (
              <>
                <EyeOff className="h-4 w-4 mr-2" />
                Hide Preview
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-2" />
                LinkedIn Preview
              </>
            )}
          </Button>
          <Badge variant="outline" className={statusInfo.className}>
            {statusInfo.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {showPreview ? (
          <LinkedInPreview content={content} />
        ) : (
          <>
            <p className="text-sm line-clamp-4 whitespace-pre-wrap" data-testid={`text-post-content-${id}`}>
              {content}
            </p>
            {scheduledFor && (
              <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>Scheduled for {scheduledFor}</span>
              </div>
            )}
            {publishedAt && (
              <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>Published {publishedAt}</span>
              </div>
            )}
          </>
        )}
      </CardContent>
      <CardFooter className="flex gap-2 pt-3">
        {status === 'draft' && (
          <>
            <Button 
              size="sm" 
              onClick={() => onPublish?.(id)}
              data-testid={`button-publish-${id}`}
            >
              <Send className="h-4 w-4 mr-2" />
              Publish
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => setShowScheduleDialog(true)}
              data-testid={`button-schedule-${id}`}
            >
              <Calendar className="h-4 w-4 mr-2" />
              Schedule
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => onEdit?.(id)}
              data-testid={`button-edit-${id}`}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          </>
        )}
        {status === 'scheduled' && (
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => setShowScheduleDialog(true)}
            data-testid={`button-edit-${id}`}
          >
            <Edit className="h-4 w-4 mr-2" />
            Reschedule
          </Button>
        )}
        <Button 
          size="sm" 
          variant="ghost"
          onClick={() => onDelete?.(id)}
          data-testid={`button-delete-${id}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>

      <ScheduleDialog
        open={showScheduleDialog}
        onOpenChange={setShowScheduleDialog}
        onSchedule={(date, time) => {
          onSchedule?.(id, date, time);
          console.log('Scheduled for', date, time);
        }}
      />
    </Card>
  );
}
