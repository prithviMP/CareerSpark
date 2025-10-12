import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PersonaCard } from "@/components/persona-card";
import { PersonaCreationWizard } from "@/components/persona-creation-wizard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Persona } from "@shared/schema";

export default function Personas() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const { toast } = useToast();

  // Fetch personas
  const { data: personas = [], isLoading } = useQuery<Persona[]>({
    queryKey: ["/api/personas"],
  });

  // Delete persona mutation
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

  // Filter personas based on search
  const filteredPersonas = personas.filter(persona =>
    persona.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUsePersona = (id: string) => {
    // Navigate to generate page with persona pre-selected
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
          <h1 className="text-3xl font-bold" data-testid="text-personas-title">Persona Library</h1>
          <p className="text-muted-foreground">Manage your AI writing personas</p>
        </div>
        
        <Button onClick={() => setIsWizardOpen(true)} data-testid="button-create-persona">
          <Plus className="h-4 w-4 mr-2" />
          Create Persona
        </Button>
      </div>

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

      {isLoading ? (
        <div className="text-center py-16">
          <p className="text-muted-foreground">Loading personas...</p>
        </div>
      ) : filteredPersonas.length === 0 ? (
        <div className="text-center py-16">
          <img 
            src="/attached_assets/stock_images/minimalist_line_art__6c6f94c4.jpg" 
            alt="Get started" 
            className="h-48 w-48 mx-auto mb-6 object-contain opacity-70"
          />
          <h3 className="text-lg font-semibold mb-2">
            {searchQuery ? 'No personas found' : 'No personas yet'}
          </h3>
          <p className="text-muted-foreground mb-6">
            {searchQuery 
              ? 'Try adjusting your search terms' 
              : 'Create your first AI persona to start generating content'}
          </p>
          {!searchQuery && (
            <Button onClick={() => setIsWizardOpen(true)} data-testid="button-get-started">
              <Plus className="h-4 w-4 mr-2" />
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
              description={persona.linkedinProfileUrl || 'Manual persona'}
              postsAnalyzed={Array.isArray(persona.samplePosts) ? persona.samplePosts.length : 0}
              status={persona.status as 'ready' | 'analyzing' | 'failed'}
              sampleText={
                typeof persona.writingStyle === 'object' && persona.writingStyle !== null
                  ? JSON.stringify(persona.writingStyle).substring(0, 150) + '...'
                  : 'AI writing style analysis'
              }
              onUse={handleUsePersona}
              onDelete={handleDeletePersona}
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
