import React from "react";
import { cn } from "@/lib/utils";

interface TypingBoxProps {
  paragraph: string;
  userInput: string;
  isActive: boolean;
}

export const TypingBox: React.FC<TypingBoxProps> = ({
  paragraph,
  userInput,
  isActive
}) => {
  const characters = paragraph.split("");

  return (
    <div className="w-full text-2xl md:text-3xl leading-relaxed font-mono relative min-h-[150px]">
      {!isActive && userInput.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-[1px] z-10 rounded-lg cursor-pointer">
          <span className="text-muted-foreground animate-pulse flex items-center gap-2">
            Start typing to begin
          </span>
        </div>
      )}
      
      <div 
        className={cn(
          "tracking-wide select-none p-6 rounded-xl border bg-card shadow-sm transition-all duration-300",
          isActive ? "border-primary/50 shadow-md ring-1 ring-primary/20" : "border-border/50 text-muted-foreground opacity-80"
        )}
      >
        {characters.map((char, index) => {
          let state = "untyped"; // untyped, correct, incorrect, current
          
          if (index < userInput.length) {
            state = userInput[index] === char ? "correct" : "incorrect";
          } else if (index === userInput.length) {
            state = "current";
          }

          return (
            <span
              key={index}
              className={cn(
                "transition-colors duration-100",
                state === "correct" && "text-emerald-500 font-medium",
                state === "incorrect" && "text-rose-500 bg-rose-500/10 rounded-sm font-medium",
                state === "untyped" && "text-muted-foreground/60",
                state === "current" && isActive && "bg-primary/20 text-foreground border-l-2 border-primary -ml-[2px] animate-pulse rounded-r-sm"
              )}
            >
              {char}
            </span>
          );
        })}
      </div>
    </div>
  );
};
