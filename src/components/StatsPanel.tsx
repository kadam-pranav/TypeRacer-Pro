"use client";
import React from "react";
import { cn } from "@/lib/utils";
import { Zap, Target, Type, Clock } from "lucide-react";

interface StatsPanelProps {
  wpm: number;
  accuracy: number;
  charsTyped: number;
  timeLeft: number;
  totalTime: number;
}

const StatCard = ({
  icon,
  label,
  value,
  unit,
  colorClass,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  unit?: string;
  colorClass: string;
}) => (
  <div className="flex flex-col items-center justify-center gap-1 p-4 rounded-xl bg-card border border-border/50 shadow-sm min-w-[100px]">
    <div className={cn("p-2 rounded-lg mb-1", colorClass + "/10")}>
      <div className={cn(colorClass)}>{icon}</div>
    </div>
    <div className="flex items-end gap-1">
      <span className={cn("text-2xl md:text-3xl font-bold tabular-nums", colorClass)}>
        {value}
      </span>
      {unit && <span className="text-xs text-muted-foreground mb-1">{unit}</span>}
    </div>
    <span className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
      {label}
    </span>
  </div>
);

export const StatsPanel: React.FC<StatsPanelProps> = ({
  wpm,
  accuracy,
  charsTyped,
  timeLeft,
  totalTime,
}) => {
  const progressPct = Math.round(((totalTime - timeLeft) / totalTime) * 100);

  return (
    <div className="w-full flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          icon={<Zap size={18} />}
          label="WPM"
          value={wpm}
          colorClass="text-violet-500"
        />
        <StatCard
          icon={<Target size={18} />}
          label="Accuracy"
          value={accuracy}
          unit="%"
          colorClass="text-emerald-500"
        />
        <StatCard
          icon={<Type size={18} />}
          label="Characters"
          value={charsTyped}
          colorClass="text-sky-500"
        />
        <StatCard
          icon={<Clock size={18} />}
          label="Time Left"
          value={timeLeft}
          unit="s"
          colorClass={timeLeft <= 10 ? "text-rose-500" : "text-amber-500"}
        />
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-500 transition-all duration-1000 ease-linear"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
};
