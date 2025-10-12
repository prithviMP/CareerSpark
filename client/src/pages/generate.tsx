import { useQuery } from "@tanstack/react-query";
import { ContentGenerator } from "@/components/content-generator";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useLocation } from "wouter";
import type { Persona } from "@shared/schema";

export default function Generate() {
  const [, setLocation] = useLocation();

  // Fetch personas
  const { data: personas = [], isLoading } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  // Filter only ready personas
  const readyPersonas = personas.filter(p => p.status === 'ready');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-generate-title">Generate Content</h1>
        <p className="text-muted-foreground">Create LinkedIn posts in your persona's style</p>
      </div>

      {isLoading ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">Loading personas...</p>
        </div>
      ) : readyPersonas.length === 0 ? (
        <div className="text-center py-16">
          <img 
            src="/attached_assets/stock_images/abstract_line_art_il_b0cb0caa.jpg" 
            alt="Get started" 
            className="h-48 w-48 mx-auto mb-6 object-contain opacity-70"
          />
          <h3 className="text-lg font-semibold mb-2">No personas ready</h3>
          <p className="text-muted-foreground mb-6">
            Create a persona first to start generating content
          </p>
          <Button onClick={() => setLocation('/personas')} data-testid="button-create-first-persona">
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Persona
          </Button>
        </div>
      ) : (
        <ContentGenerator 
          personas={readyPersonas.map(p => ({ id: p.id, name: p.name }))}
        />
      )}
    </div>
  );
}
