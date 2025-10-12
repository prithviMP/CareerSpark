import { ContentGenerator } from "@/components/content-generator";

export default function Generate() {
  //todo: remove mock functionality
  const mockPersonas = [
    { id: '1', name: 'Dan Cook' },
    { id: '2', name: 'Sarah Chen' },
    { id: '3', name: 'Marcus Johnson' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="text-generate-title">Generate Content</h1>
        <p className="text-muted-foreground">Create LinkedIn posts in your persona's style</p>
      </div>

      <ContentGenerator 
        personas={mockPersonas}
        onGenerate={(topic, personaId) => console.log('Generate', topic, personaId)}
      />
    </div>
  );
}
