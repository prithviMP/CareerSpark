import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Clock, CalendarIcon } from "lucide-react";

interface ScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSchedule?: (date: Date, time: string) => void;
}

export function ScheduleDialog({ open, onOpenChange, onSchedule }: ScheduleDialogProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [time, setTime] = useState("09:00");

  const handleSchedule = () => {
    if (date) {
      onSchedule?.(date, time);
      onOpenChange(false);
    }
  };

  const optimalTimes = [
    { time: "07:00", label: "7:00 AM", reason: "Early engagement" },
    { time: "09:00", label: "9:00 AM", reason: "Peak morning" },
    { time: "12:00", label: "12:00 PM", reason: "Lunch break" },
    { time: "17:00", label: "5:00 PM", reason: "End of workday" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Schedule Post</DialogTitle>
          <DialogDescription>
            Choose when to publish your post for maximum engagement
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-3">
            <Label>Recommended Times</Label>
            <div className="grid grid-cols-2 gap-2">
              {optimalTimes.map((slot) => (
                <Button
                  key={slot.time}
                  variant={time === slot.time ? "default" : "outline"}
                  className="justify-start"
                  onClick={() => setTime(slot.time)}
                  data-testid={`button-time-${slot.time}`}
                >
                  <Clock className="h-4 w-4 mr-2" />
                  <div className="flex flex-col items-start">
                    <span className="font-medium">{slot.label}</span>
                    <span className="text-xs opacity-70">{slot.reason}</span>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <Label>Select Date</Label>
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              disabled={(date) => date < new Date()}
              className="rounded-md border"
            />
          </div>

          <div className="space-y-3">
            <Label htmlFor="custom-time">Custom Time</Label>
            <Select value={time} onValueChange={setTime}>
              <SelectTrigger id="custom-time" data-testid="select-custom-time">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 24 }, (_, i) => {
                  const hour = i.toString().padStart(2, '0');
                  return (
                    <SelectItem key={hour} value={`${hour}:00`}>
                      {hour}:00
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSchedule} data-testid="button-confirm-schedule">
            <CalendarIcon className="h-4 w-4 mr-2" />
            Schedule Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
