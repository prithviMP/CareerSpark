import { ContentGenerator } from '../content-generator';

export default function ContentGeneratorExample() {
  const mockPersonas = [
    { id: '1', name: 'Dan Cook' },
    { id: '2', name: 'Sarah Chen' },
    { id: '3', name: 'Marcus Johnson' },
  ];

  return (
    <div className="p-6 bg-background">
      <ContentGenerator 
        personas={mockPersonas}
        onGenerate={(topic, personaId) => console.log('Generate', topic, personaId)}
      />
    </div>
  );
}
