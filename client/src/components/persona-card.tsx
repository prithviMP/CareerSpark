import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Trash2 } from "lucide-react";

interface PersonaCardProps {
  id: string;
  name: string;
  description: string;
  avatarUrl?: string;
  postsAnalyzed: number;
  status: 'ready' | 'analyzing' | 'pending' | 'failed';
  sampleText?: string;
  onUse?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const statusConfig = {
  ready: { label: 'Ready', className: 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20' },
  analyzing: { label: 'Analyzing', className: 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20' },
  pending: { label: 'Pending', className: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20' },
  failed: { label: 'Failed', className: 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20' },
};

export function PersonaCard({ 
  id, 
  name, 
  description, 
  avatarUrl, 
  postsAnalyzed, 
  status,
  sampleText,
  onUse,
  onDelete
}: PersonaCardProps) {
  const statusInfo = statusConfig[status];
  const initials = name.split(' ').map(n => n[0]).join('').toUpperCase();

  return (
    <Card className="hover-elevate" data-testid={`card-persona-${id}`}>
      <CardHeader className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={avatarUrl} alt={name} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold truncate" data-testid={`text-persona-name-${id}`}>{name}</h3>
              <p className="text-sm text-muted-foreground">{postsAnalyzed} posts analyzed</p>
            </div>
          </div>
          <Badge variant="outline" className={statusInfo.className}>
            {statusInfo.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{description}</p>
        {sampleText && (
          <div className="bg-muted/50 rounded-md p-3 text-xs text-muted-foreground italic line-clamp-3">
            "{sampleText}"
          </div>
        )}
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button 
          className="flex-1" 
          onClick={() => onUse?.(id)}
          disabled={status !== 'ready'}
          data-testid={`button-use-persona-${id}`}
        >
          <Sparkles className="h-4 w-4 mr-2" />
          Use Persona
        </Button>
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => onDelete?.(id)}
          data-testid={`button-delete-persona-${id}`}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
}
