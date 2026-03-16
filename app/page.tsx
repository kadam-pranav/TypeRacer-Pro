"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { RefreshCw, Keyboard } from "lucide-react";
import { TypingBox } from "@/components/TypingBox";
import { StatsPanel } from "@/components/StatsPanel";
import { TimerSelector } from "@/components/TimerSelector";
import { ResultModal } from "@/components/ResultModal";
import { Leaderboard } from "@/components/Leaderboard";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getTypingParagraph } from "@/lib/paragraphs";

/* ── Types ──────────────────────────────────── */
interface LeaderboardEntry {
  wpm: number;
  accuracy: number;
  date: string;
}

/* ── Helpers ─────────────────────────────────── */
const LS_KEY = "typeracer_leaderboard";

function loadLeaderboard(): LeaderboardEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveLeaderboard(entries: LeaderboardEntry[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(entries));
}

function addToLeaderboard(wpm: number, accuracy: number): LeaderboardEntry[] {
  const current = loadLeaderboard();
  const entry: LeaderboardEntry = {
    wpm,
    accuracy,
    date: new Date().toLocaleDateString(),
  };
  const updated = [...current, entry]
    .sort((a, b) => b.wpm - a.wpm)
    .slice(0, 5);
  saveLeaderboard(updated);
  return updated;
}

/* ── Error sound via Web Audio API ─────────── */
let audioCtx: AudioContext | null = null;

function playErrorBeep() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(220, audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.12);
    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.12);
  } catch (_) {
    // ignore – audio unavailable
  }
}

/* ── Main Component ───────────────────────── */
export default function Home() {
  const [selectedTime, setSelectedTime] = useState(60);
  const [paragraph, setParagraph] = useState("");
  const [userInput, setUserInput] = useState("");
  const [timeLeft, setTimeLeft] = useState(60);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [wpmHistory, setWpmHistory] = useState<{ time: number; wpm: number }[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mistakesRef = useRef(0);
  const keystrokesRef = useRef(0);
  const initialTimeRef = useRef(selectedTime);

  /* ── Init / Reset ────── */
  const resetTest = useCallback((time?: number) => {
    const t = time ?? selectedTime;
    if (timerRef.current) clearInterval(timerRef.current);
    initialTimeRef.current = t;
    setParagraph(getTypingParagraph());
    setUserInput("");
    setTimeLeft(t);
    setIsActive(false);
    setIsFinished(false);
    setMistakes(0);
    setWpm(0);
    setAccuracy(100);
    setWpmHistory([]);
    mistakesRef.current = 0;
    keystrokesRef.current = 0;
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [selectedTime]);

  useEffect(() => {
    setParagraph(getTypingParagraph());
    setLeaderboard(loadLeaderboard());
  }, []);

  /* ── Timer ───────────── */
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const next = prev - 1;
          const elapsed = initialTimeRef.current - next;

          // Recalculate WPM
          const currentWpm = elapsed > 0
            ? Math.round((keystrokesRef.current / 5) / (elapsed / 60))
            : 0;

          setWpm(currentWpm);

          // WPM history every 2 seconds
          if (elapsed % 2 === 0) {
            setWpmHistory((h) => [...h, { time: elapsed, wpm: currentWpm }]);
          }

          if (next === 0) {
            clearInterval(timerRef.current!);
            setIsActive(false);
            setIsFinished(true);
          }

          return next;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [isActive]);

  /* ── Finish handler ── */
  useEffect(() => {
    if (isFinished && wpm > 0) {
      const updated = addToLeaderboard(wpm, accuracy);
      setLeaderboard(updated);
    }
  }, [isFinished]);

  /* ── Accuracy calc ─── */
  const recalcAccuracy = useCallback(() => {
    const total = keystrokesRef.current + mistakesRef.current;
    return total > 0 ? Math.round((keystrokesRef.current / total) * 100) : 100;
  }, []);

  /* ── Keyboard handler ─ */
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isFinished) return;

    const ignoredKeys = ["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
    if (ignoredKeys.includes(e.key)) return;

    // Start timer on first keypress
    if (!isActive) setIsActive(true);

    if (e.key === "Backspace") {
      setUserInput((prev) => prev.slice(0, -1));
      return;
    }

    // Prevent advancing beyond paragraph length
    if (userInput.length >= paragraph.length) return;

    const expected = paragraph[userInput.length];

    if (e.key === expected) {
      keystrokesRef.current += 1;
      const newInput = userInput + e.key;
      setUserInput(newInput);

      // Recalc accuracy
      setAccuracy(recalcAccuracy());

      // Auto finish if whole paragraph typed
      if (newInput.length === paragraph.length) {
        clearInterval(timerRef.current!);
        setIsActive(false);
        setIsFinished(true);
      }
    } else {
      // Wrong key – count mistake, don't advance
      mistakesRef.current += 1;
      setMistakes((m) => m + 1);
      setAccuracy(recalcAccuracy());
      playErrorBeep();
    }
  }, [isActive, isFinished, userInput, paragraph, recalcAccuracy]);

  /* ── Timer mode change ─ */
  const handleTimerChange = (t: number) => {
    setSelectedTime(t);
    resetTest(t);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* ── Navbar ── */}
      <header className="w-full border-b border-border/50 bg-card/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-sky-500 flex items-center justify-center">
              <Keyboard size={16} className="text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight">TypeRacer <span className="text-violet-500">Pro</span></span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      {/* ── Main ── */}
      <main className="flex-1 flex flex-col items-center justify-start max-w-4xl w-full mx-auto px-4 py-8 gap-6">
        {/* Hero text */}
        <div className="text-center mb-2">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-1">
            Improve Your{" "}
            <span className="bg-gradient-to-r from-violet-500 to-sky-500 bg-clip-text text-transparent">
              Typing Speed
            </span>
          </h1>
          <p className="text-muted-foreground text-sm">
            Choose a time, start typing, and track your progress in real time.
          </p>
        </div>

        {/* Timer selector */}
        <div className="flex items-center justify-center">
          <TimerSelector
            selectedTime={selectedTime}
            onSelect={handleTimerChange}
            disabled={isActive}
          />
        </div>

        {/* Stats */}
        <StatsPanel
          wpm={wpm}
          accuracy={accuracy}
          charsTyped={userInput.length}
          timeLeft={timeLeft}
          totalTime={selectedTime}
        />

        {/* Typing box + hidden input trick */}
        <div
          className="w-full relative cursor-text"
          onClick={() => inputRef.current?.focus()}
        >
          <TypingBox
            paragraph={paragraph}
            userInput={userInput}
            isActive={isActive}
          />
          {/* Hidden input captures real keystrokes */}
          <input
            ref={inputRef}
            className="absolute opacity-0 top-0 left-0 w-full h-full cursor-text"
            onKeyDown={handleKeyDown}
            readOnly
            tabIndex={0}
            aria-label="Type here"
          />
        </div>

        {/* Restart button */}
        <button
          onClick={() => resetTest()}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-border/60 bg-card text-sm font-semibold hover:bg-muted transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm"
        >
          <RefreshCw size={15} />
          Restart Test
        </button>

        {/* Leaderboard */}
        <div className="w-full">
          <Leaderboard entries={leaderboard} />
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="text-center text-xs text-muted-foreground py-4 border-t border-border/30">
        TypeRacer Pro · Built with Next.js &amp; Tailwind CSS
      </footer>

      {/* ── Result Modal ── */}
      {isFinished && (
        <ResultModal
          wpm={wpm}
          accuracy={accuracy}
          mistakes={mistakes}
          wpmHistory={wpmHistory}
          onRestart={() => resetTest()}
        />
      )}
    </div>
  );
}
