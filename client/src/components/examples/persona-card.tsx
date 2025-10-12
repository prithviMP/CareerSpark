import { PersonaCard } from '../persona-card';

export default function PersonaCardExample() {
  return (
    <div className="p-6 bg-background max-w-sm">
      <PersonaCard
        id="1"
        name="Dan Cook"
        description="LinkedIn thought leader in AI and product management"
        postsAnalyzed={42}
        status="ready"
        sampleText="The future of AI isn't just about technology—it's about how we integrate it into our daily workflows to create meaningful impact."
        onUse={(id) => console.log('Use persona', id)}
        onDelete={(id) => console.log('Delete persona', id)}
      />
    </div>
  );
}
