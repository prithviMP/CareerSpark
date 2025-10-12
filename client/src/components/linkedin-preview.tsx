import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Globe, ThumbsUp, MessageSquare, Share2, Send } from "lucide-react";

interface LinkedInPreviewProps {
  content: string;
}

interface UserProfile {
  name: string;
  headline: string;
  picture: string | null;
  email: string | null;
}

export function LinkedInPreview({ content }: LinkedInPreviewProps) {
  const { data: profile } = useQuery<UserProfile>({
    queryKey: ["/api/user/profile"],
  });

  const formatPostContent = (text: string) => {
    // Split by newlines and render each paragraph
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {line}
        {i < text.split('\n').length - 1 && <br />}
      </span>
    ));
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Card className="max-w-2xl overflow-hidden" data-testid="linkedin-preview">
      {/* LinkedIn-style header */}
      <div className="p-4 bg-card">
        <div className="flex items-start gap-3">
          <Avatar className="h-12 w-12">
            {profile?.picture && <AvatarImage src={profile.picture} alt={profile.name} />}
            <AvatarFallback className="bg-primary/10 text-primary">
              {profile?.name ? getInitials(profile.name) : 'YN'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm" data-testid="preview-user-name">
                {profile?.name || 'Your Name'}
              </h3>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {profile?.headline || 'Professional Title'}
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-xs text-muted-foreground">Just now</span>
              <span className="text-xs text-muted-foreground">•</span>
              <Globe className="h-3 w-3 text-muted-foreground" />
            </div>
          </div>
        </div>
      </div>

      {/* Post content */}
      <div className="px-4 pb-3">
        <p className="text-sm whitespace-pre-wrap leading-relaxed" data-testid="preview-post-content">
          {formatPostContent(content)}
        </p>
      </div>

      {/* LinkedIn-style engagement bar */}
      <div className="px-4 py-2 border-t border-border/50">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <div className="flex -space-x-1">
              <div className="h-4 w-4 rounded-full bg-blue-500 flex items-center justify-center border border-background">
                <ThumbsUp className="h-2.5 w-2.5 text-white fill-white" />
              </div>
            </div>
            <span>0</span>
          </div>
          <div className="flex items-center gap-3">
            <span>0 comments</span>
          </div>
        </div>
      </div>

      {/* LinkedIn-style action buttons */}
      <div className="px-4 py-2 border-t border-border/50">
        <div className="flex items-center justify-around">
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-muted/50 transition-colors"
            data-testid="preview-button-like"
          >
            <ThumbsUp className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Like</span>
          </button>
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-muted/50 transition-colors"
            data-testid="preview-button-comment"
          >
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Comment</span>
          </button>
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-muted/50 transition-colors"
            data-testid="preview-button-repost"
          >
            <Share2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Repost</span>
          </button>
          <button 
            className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-muted/50 transition-colors"
            data-testid="preview-button-send"
          >
            <Send className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Send</span>
          </button>
        </div>
      </div>
    </Card>
  );
}
