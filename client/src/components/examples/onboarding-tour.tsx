import { useState } from 'react';
import { OnboardingTour } from '../onboarding-tour';
import { Button } from '@/components/ui/button';

export default function OnboardingTourExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="p-6 bg-background">
      <Button onClick={() => setOpen(true)}>Open Onboarding</Button>
      <OnboardingTour
        open={open}
        onOpenChange={setOpen}
        onComplete={() => console.log('Onboarding complete')}
      />
    </div>
  );
}
