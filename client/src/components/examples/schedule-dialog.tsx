import { useState } from 'react';
import { ScheduleDialog } from '../schedule-dialog';
import { Button } from '@/components/ui/button';

export default function ScheduleDialogExample() {
  const [open, setOpen] = useState(true);

  return (
    <div className="p-6 bg-background">
      <Button onClick={() => setOpen(true)}>Open Schedule Dialog</Button>
      <ScheduleDialog
        open={open}
        onOpenChange={setOpen}
        onSchedule={(date, time) => console.log('Schedule for', date, time)}
      />
    </div>
  );
}
