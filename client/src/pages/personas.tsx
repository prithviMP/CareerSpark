import { useState } from "react";
import { PersonaCard } from "@/components/persona-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function Personas() {
  const [searchQuery, setSearchQuery] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [personaName, setPersonaName] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  //todo: remove mock functionality
  const mockPersonas = [
    {
      id: '1',
      name: 'Dan Cook',
      description: 'LinkedIn thought leader in AI and product management. Known for data-driven insights and engaging storytelling.',
      postsAnalyzed: 42,
      status: 'ready' as const,
      sampleText: 'The future of AI isn\'t just about technology—it\'s about how we integrate it into our daily workflows to create meaningful impact.'
    },
    {
      id: '2',
      name: 'Sarah Chen',
      description: 'Product leadership expert focusing on team building and innovation strategies.',
      postsAnalyzed: 35,
      status: 'ready' as const,
      sampleText: 'Building great products starts with building great teams. Here\'s what I learned leading product at three startups...'
    },
    {
      id: '3',
      name: 'Marcus Johnson',
      description: 'Business consultant specializing in digital transformation and growth strategies.',
      postsAnalyzed: 28,
      status: 'analyzing' as const,
      sampleText: 'Digital transformation isn\'t about technology alone—it\'s about changing mindsets and workflows.'
    },
  ];

  const handleCreatePersona = () => {
    console.log('Creating persona:', { linkedinUrl, personaName });
    setIsDialogOpen(false);
    setLinkedinUrl("");
    setPersonaName("");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold" data-testid="text-personas-title">Persona Library</h1>
          <p className="text-muted-foreground">Manage your AI writing personas</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-persona">
              <Plus className="h-4 w-4 mr-2" />
              Create Persona
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Persona</DialogTitle>
              <DialogDescription>
                Enter a LinkedIn profile URL to analyze their writing style
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="persona-name">Persona Name</Label>
                <Input
                  id="persona-name"
                  placeholder="e.g., Dan Cook"
                  value={personaName}
                  onChange={(e) => setPersonaName(e.target.value)}
                  data-testid="input-persona-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="linkedin-url">LinkedIn Profile URL</Label>
                <Input
                  id="linkedin-url"
                  placeholder="https://linkedin.com/in/..."
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  data-testid="input-linkedin-url"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={handleCreatePersona}
                disabled={!linkedinUrl || !personaName}
                data-testid="button-analyze"
              >
                Analyze Profile
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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

      {mockPersonas.length === 0 ? (
        <div className="text-center py-16">
          <img 
            src="/attached_assets/stock_images/minimalist_line_art__6c6f94c4.jpg" 
            alt="Get started" 
            className="h-48 w-48 mx-auto mb-6 object-contain opacity-70"
          />
          <h3 className="text-lg font-semibold mb-2">No personas yet</h3>
          <p className="text-muted-foreground mb-6">Create your first AI persona to start generating content</p>
          <Button onClick={() => setIsDialogOpen(true)} data-testid="button-get-started">
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Persona
          </Button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mockPersonas.map((persona) => (
            <PersonaCard
              key={persona.id}
              {...persona}
              onUse={(id) => console.log('Use persona', id)}
              onDelete={(id) => console.log('Delete persona', id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
