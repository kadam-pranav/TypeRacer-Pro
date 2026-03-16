"use client";
import React from "react";
import { cn } from "@/lib/utils";

interface TimerSelectorProps {
  selectedTime: number;
  onSelect: (time: number) => void;
  disabled?: boolean;
}

const TIME_OPTIONS = [30, 60, 120];

export const TimerSelector: React.FC<TimerSelectorProps> = ({
  selectedTime,
  onSelect,
  disabled,
}) => {
  return (
    <div className="flex items-center gap-2 bg-muted/50 rounded-xl p-1.5 border border-border/50">
      {TIME_OPTIONS.map((time) => (
        <button
          key={time}
          onClick={() => !disabled && onSelect(time)}
          disabled={disabled}
          className={cn(
            "px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 select-none",
            selectedTime === time
              ? "bg-primary text-primary-foreground shadow-md scale-105"
              : "text-muted-foreground hover:text-foreground hover:bg-background/70",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          {time}s
        </button>
      ))}
    </div>
  );
};
