import { useQuery } from "@tanstack/react-query";
import { ContentGenerator } from "@/components/content-generator";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Sparkles } from "lucide-react";
import { useLocation } from "wouter";
import type { Persona } from "@shared/schema";

function GenerateSkeleton() {
  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <Card>
        <div className="p-6 space-y-4">
          <Skeleton className="h-5 w-36" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-full" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
      </Card>
      <Card className="lg:col-span-2">
        <div className="p-6 space-y-4">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-64 w-full" />
        </div>
      </Card>
    </div>
  );
}

export default function Generate() {
  const [, setLocation] = useLocation();

  const { data: personas = [], isLoading } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  const readyPersonas = personas.filter((p) => p.status === "ready");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-generate-title">
          Generate Content
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Create LinkedIn posts in your persona's writing style
        </p>
      </div>

      {isLoading ? (
        <GenerateSkeleton />
      ) : readyPersonas.length === 0 ? (
        <div className="text-center py-20">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted mx-auto mb-4">
            <Sparkles className="h-8 w-8 text-muted-foreground/60" />
          </div>
          <h3 className="text-base font-semibold mb-2">No personas ready</h3>
          <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto">
            Create a persona first — the AI will learn a creator's writing style so it can generate posts in their voice
          </p>
          <Button
            onClick={() => setLocation("/personas")}
            data-testid="button-create-first-persona"
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Create Your First Persona
          </Button>
        </div>
      ) : (
        <ContentGenerator
          personas={readyPersonas.map((p) => ({ id: p.id, name: p.name }))}
        />
      )}
    </div>
  );
}
