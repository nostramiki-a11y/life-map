import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const WelcomeDialog = ({ open, onClose }) => {
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        className="bg-[#FFFDFB] border border-[#E5E0D8] rounded-3xl sm:max-w-[520px] p-10"
        data-testid="welcome-dialog"
      >
        <DialogHeader className="text-left">
          <p className="text-xs uppercase tracking-[0.22em] text-[#A3B28F] mb-2">
            Welcome to Lifeline
          </p>
          <DialogTitle className="font-serif text-4xl text-[#4A4B4D] font-medium leading-tight">
            Draw the map of your life — one moment at a time.
          </DialogTitle>
          <DialogDescription className="text-[#7D7E80] text-[15px] leading-relaxed pt-3">
            <span className="block mb-3">
              Birth sits in the center. To the <strong className="text-[#D9A778]">right</strong> lives your <strong>External</strong> world — places, people, events.
              To the <strong className="text-[#A3B28F]">left</strong> lives your <strong>Internal</strong> world — feelings, beliefs, shifts inside.
            </span>
            <span className="block">
              Drag to move the canvas. Add milestones and connect the threads of your story. Everything stays private on your device.
            </span>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="pt-4">
          <Button
            onClick={onClose}
            className="rounded-full bg-[#D9A778] hover:bg-[#C99668] text-white px-6 h-11 font-medium"
            data-testid="welcome-begin-button"
          >
            Begin
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
