"use client";
import React from "react";
import { Trophy } from "lucide-react";

interface LeaderboardEntry {
  wpm: number;
  accuracy: number;
  date: string;
}

interface LeaderboardProps {
  entries: LeaderboardEntry[];
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ entries }) => {
  if (entries.length === 0) return null;

  const medals = ["🥇", "🥈", "🥉", "4th", "5th"];

  return (
    <div className="w-full bg-card border border-border/50 rounded-xl shadow-sm overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border/50 bg-muted/30">
        <Trophy size={16} className="text-amber-500" />
        <h3 className="text-sm font-semibold text-foreground">Top Scores</h3>
        <span className="ml-auto text-xs text-muted-foreground">Local Best</span>
      </div>
      <div className="divide-y divide-border/30">
        {entries.map((entry, i) => (
          <div
            key={i}
            className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/20 transition-colors"
          >
            <span className="text-base w-6 text-center">{medals[i]}</span>
            <div className="flex-1">
              <span className="text-lg font-bold text-foreground">{entry.wpm}</span>
              <span className="text-xs text-muted-foreground ml-1">WPM</span>
            </div>
            <div className="text-right">
              <div className="text-xs font-medium text-emerald-500">{entry.accuracy}%</div>
              <div className="text-xs text-muted-foreground">{entry.date}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
