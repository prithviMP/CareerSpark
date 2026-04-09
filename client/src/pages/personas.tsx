import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PersonaCard } from "@/components/persona-card";
import { PersonaCreationWizard } from "@/components/persona-creation-wizard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search, Users } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Persona } from "@shared/schema";

const POLL_INTERVAL = 3000;

function PersonaCardSkeleton() {
  return (
    <Card>
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-11 w-11 rounded-full" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-16 w-full rounded-md" />
        <Skeleton className="h-8 w-full rounded-md" />
      </div>
    </Card>
  );
}

export default function Personas() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [retryingIds, setRetryingIds] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const { data: personas = [], isLoading } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
    refetchInterval: (query) => {
      const data = query.state.data as Persona[] | undefined;
      const hasAnalyzing = data?.some((p) => p.status === "analyzing");
      return hasAnalyzing ? POLL_INTERVAL : false;
    },
  });

  const retryMutation = useMutation({
    mutationFn: async (id: string) => {
      setRetryingIds((prev) => new Set(prev).add(id));
      await apiRequest("POST", `/api/personas/${id}/retry`);
    },
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ["/api/personas"] });
      toast({ title: "Retry started", description: "Re-analyzing writing style…" });
      // Keep showing spinner until status flips from analyzing
      const poll = setInterval(async () => {
        await queryClient.invalidateQueries({ queryKey: ["/api/personas"] });
        const fresh = queryClient.getQueryData<Persona[]>(["/api/personas"]);
        const p = fresh?.find((x) => x.id === id);
        if (p && p.status !== "analyzing") {
          clearInterval(poll);
          setRetryingIds((prev) => {
            const next = new Set(prev);
            next.delete(id);
            return next;
          });
          if (p.status === "ready") {
            toast({ title: "Persona ready!", description: `${p.name} has been analyzed successfully.` });
          } else {
            toast({ title: "Analysis failed again", description: "Check your API key or try again later.", variant: "destructive" });
          }
        }
      }, POLL_INTERVAL);
    },
    onError: (error: any, id) => {
      setRetryingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      toast({
        title: "Error",
        description: error.message || "Failed to retry",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/personas/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/personas"] });
      toast({
        title: "Persona deleted",
        description: "The persona has been removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete persona",
        variant: "destructive",
      });
    },
  });

  const filteredPersonas = personas.filter((persona) =>
    persona.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUsePersona = (id: string) => {
    window.location.href = `/generate?persona=${id}`;
  };

  const handleDeletePersona = (id: string) => {
    if (confirm("Are you sure you want to delete this persona?")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-personas-title">
            Persona Library
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            AI writing personas trained on real LinkedIn creators
          </p>
        </div>

        <Button
          onClick={() => setIsWizardOpen(true)}
          data-testid="button-create-persona"
          className="gap-2"
        >
          <Plus className="h-4 w-4" />
          Create Persona
        </Button>
      </div>

      {!isLoading && personas.length > 0 && (
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search personas..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-personas"
          />
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <PersonaCardSkeleton />
          <PersonaCardSkeleton />
          <PersonaCardSkeleton />
        </div>
      ) : filteredPersonas.length === 0 ? (
        <div className="text-center py-20">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto mb-4">
            <Users className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <h3 className="text-base font-semibold mb-2">
            {searchQuery ? "No personas found" : "No personas yet"}
          </h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
            {searchQuery
              ? "Try adjusting your search terms"
              : "Create your first AI persona to start generating authentic LinkedIn content"}
          </p>
          {!searchQuery && (
            <Button
              onClick={() => setIsWizardOpen(true)}
              data-testid="button-get-started"
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              Create Your First Persona
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPersonas.map((persona) => (
            <PersonaCard
              key={persona.id}
              id={persona.id}
              name={persona.name}
              description={persona.linkedinProfileUrl || "Manual persona"}
              postsAnalyzed={
                Array.isArray(persona.samplePosts) ? persona.samplePosts.length : 0
              }
              status={persona.status as "ready" | "analyzing" | "failed"}
              createdAt={persona.createdAt}
              isRetrying={retryingIds.has(persona.id)}
              sampleText={
                typeof persona.writingStyle === "object" &&
                persona.writingStyle !== null
                  ? JSON.stringify(persona.writingStyle).substring(0, 150) + "..."
                  : undefined
              }
              onUse={handleUsePersona}
              onDelete={handleDeletePersona}
              onRetry={(id) => retryMutation.mutate(id)}
            />
          ))}
        </div>
      )}

      <PersonaCreationWizard
        open={isWizardOpen}
        onOpenChange={setIsWizardOpen}
        onComplete={() => {
          queryClient.invalidateQueries({ queryKey: ["/api/personas"] });
        }}
      />
    </div>
  );
}
