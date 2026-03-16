import { useState, useCallback, useEffect, useRef } from "react";
import { getTypingParagraph } from "@/lib/paragraphs";

export type TypingState = {
  paragraph: string;
  userInput: string;
  timeLeft: number;
  isActive: boolean;
  isFinished: boolean;
  mistakes: number;
  wpm: number;
  accuracy: number;
  wpmHistory: { time: number; wpm: number }[];
};

export const useTypingEngine = (initialTime: number) => {
  const [state, setState] = useState<TypingState>({
    paragraph: "",
    userInput: "",
    timeLeft: initialTime,
    isActive: false,
    isFinished: false,
    mistakes: 0,
    wpm: 0,
    accuracy: 100,
    wpmHistory: [],
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio only on client side
    audioRef.current = new Audio("/error.mp3"); // We'll add a simple error sound later or omit if not found
  }, []);

  const resetTest = useCallback((newTime?: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setState({
      paragraph: getTypingParagraph(),
      userInput: "",
      timeLeft: newTime || initialTime,
      isActive: false,
      isFinished: false,
      mistakes: 0,
      wpm: 0,
      accuracy: 100,
      wpmHistory: [],
    });
  }, [initialTime]);

  const calculateStats = useCallback((currentState: TypingState) => {
    const { userInput, paragraph, timeLeft, mistakes } = currentState;
    const timeElapsed = initialTime - timeLeft;
    
    // WPM: (characters typed / 5) / time in minutes
    const grossWpm = timeElapsed > 0 
      ? Math.round((userInput.length / 5) / (timeElapsed / 60)) 
      : 0;
      
    // Accuracy
    const totalKeystrokes = userInput.length + mistakes;
    const accuracy = totalKeystrokes > 0 
      ? Math.round(((totalKeystrokes - mistakes) / totalKeystrokes) * 100) 
      : 100;

    return { wpm: grossWpm, accuracy };
  }, [initialTime]);

  // Initialize first paragraph
  useEffect(() => {
    resetTest(initialTime);
  }, [initialTime, resetTest]);

  // Timer logic
  useEffect(() => {
    if (state.isActive && state.timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setState((prev) => {
          const newTimeLeft = prev.timeLeft - 1;
          const { wpm, accuracy } = calculateStats({ ...prev, timeLeft: newTimeLeft });
          
          const newHistory = prev.timeLeft % 2 === 0 // record every 2 seconds
            ? [...prev.wpmHistory, { time: initialTime - newTimeLeft, wpm }]
            : prev.wpmHistory;

          if (newTimeLeft === 0) {
            clearInterval(timerRef.current!);
            return {
              ...prev,
              timeLeft: 0,
              isActive: false,
              isFinished: true,
              wpm,
              accuracy,
              wpmHistory: newHistory
            };
          }

          return { ...prev, timeLeft: newTimeLeft, wpm, accuracy, wpmHistory: newHistory };
        });
      }, 1000);
    } else if (state.timeLeft === 0 && timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state.isActive, state.timeLeft, calculateStats, initialTime]);


  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (state.isFinished) return;

    // Ignore modifier keys
    if (
      e.key === "Shift" || e.key === "Control" || e.key === "Alt" || 
      e.key === "Meta" || e.key === "CapsLock" || e.key === "Tab"
    ) return;

    if (!state.isActive) {
      setState(prev => ({ ...prev, isActive: true }));
    }

    setState(prev => {
      const { userInput, paragraph, mistakes } = prev;
      const currentIndex = userInput.length;

      // Handle Backspace
      if (e.key === "Backspace") {
        return {
          ...prev,
          userInput: userInput.slice(0, -1),
        };
      }

      // Prevent typing beyond paragraph length
      if (currentIndex >= paragraph.length) return prev;

      const expectedChar = paragraph[currentIndex];
      const typedChar = e.key;

      if (typedChar === expectedChar) {
        // Correct character typed
        const newUserInput = userInput + typedChar;
        const isCompleted = newUserInput.length === paragraph.length;

        // Auto-finish if reached the end
        if (isCompleted) {
           setTimeout(() => {
               setState(s => ({...s, isFinished: true, isActive: false, timeLeft: 0}));
           }, 0);
        }

        return { ...prev, userInput: newUserInput };
      } else {
        // Incorrect character typed - enforce correcting it (don't advance cursor, just count mistake)
        // Play error sound
        if (audioRef.current) {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
        }
        return { ...prev, mistakes: mistakes + 1 };
      }
    });

  }, [state.isFinished, state.isActive]);

  return { state, resetTest, handleKeyDown, setTime: resetTest };
};
