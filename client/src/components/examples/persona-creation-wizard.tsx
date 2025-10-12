import { useState } from 'react';
import { PersonaCreationWizard } from '../persona-creation-wizard';
import { Button } from '@/components/ui/button';

export default function PersonaCreationWizardExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="p-6 bg-background">
      <Button onClick={() => setOpen(true)}>Open Persona Wizard</Button>
      <PersonaCreationWizard
        open={open}
        onOpenChange={setOpen}
        onComplete={() => console.log('Persona created')}
      />
    </div>
  );
}
