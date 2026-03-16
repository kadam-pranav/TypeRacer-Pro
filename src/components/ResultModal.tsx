"use client";
import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Trophy, RefreshCw } from "lucide-react";

interface ResultModalProps {
  wpm: number;
  accuracy: number;
  mistakes: number;
  wpmHistory: { time: number; wpm: number }[];
  onRestart: () => void;
}

export const ResultModal: React.FC<ResultModalProps> = ({
  wpm,
  accuracy,
  mistakes,
  wpmHistory,
  onRestart,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md">
      <div className="w-full max-w-lg mx-4 bg-card border border-border/60 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-border/50 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-violet-500/10 mb-3">
            <Trophy className="text-violet-500" size={24} />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Test Complete!</h2>
          <p className="text-muted-foreground text-sm mt-1">Here are your results</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 px-6 py-4">
          <div className="flex flex-col items-center p-3 rounded-xl bg-violet-500/10 border border-violet-500/20">
            <span className="text-3xl font-bold text-violet-500">{wpm}</span>
            <span className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">WPM</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
            <span className="flex items-end gap-0.5">
              <span className="text-3xl font-bold text-emerald-500">{accuracy}</span>
              <span className="text-sm text-emerald-500 mb-1">%</span>
            </span>
            <span className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Accuracy</span>
          </div>
          <div className="flex flex-col items-center p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
            <span className="text-3xl font-bold text-rose-500">{mistakes}</span>
            <span className="text-xs text-muted-foreground mt-1 uppercase tracking-wider">Mistakes</span>
          </div>
        </div>

        {/* WPM Graph */}
        {wpmHistory.length > 1 && (
          <div className="px-6 pb-4">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2 font-medium">WPM Over Time</p>
            <div className="w-full h-36 bg-muted/30 rounded-xl p-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={wpmHistory} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border" opacity={0.3} />
                  <XAxis
                    dataKey="time"
                    tick={{ fontSize: 10, fill: "currentColor" }}
                    className="text-muted-foreground"
                    tickFormatter={(v) => `${v}s`}
                  />
                  <YAxis
                    tick={{ fontSize: 10, fill: "currentColor" }}
                    className="text-muted-foreground"
                  />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    labelFormatter={(v) => `${v}s elapsed`}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(v: any) => [`${v}`, "WPM"] as [string, string]}
                  />
                  <Line
                    type="monotone"
                    dataKey="wpm"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={{ r: 3, fill: "#8b5cf6" }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Restart */}
        <div className="px-6 pb-6">
          <button
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 active:scale-[0.98] transition-all duration-200 shadow-md"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    </div>
  );
};
