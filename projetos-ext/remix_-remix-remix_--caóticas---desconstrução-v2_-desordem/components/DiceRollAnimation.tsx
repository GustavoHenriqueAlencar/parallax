import React, { useState, useEffect, useRef } from 'react';

// This component is self-contained and will handle its own animation lifecycle.
// It animates on mount and settles on the finalResult.
interface DiceRollAnimationProps {
  finalResult: string;
}

const BoldedText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  const parts = text.split('**');
  return (
    <>
      {parts.map((part, index) =>
        index % 2 === 1 ? (
          <strong key={index} className="text-chaos-accent font-bold">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </>
  );
};

// Thematic characters for the scramble animation
const characters = '█▓▒░ สิงโต Krit 01';
const rollDuration = 700;
const frameRate = 50;

export const DiceRollAnimation: React.FC<DiceRollAnimationProps> = ({ finalResult }) => {
  const [currentText, setCurrentText] = useState('');
  // In a browser environment, setInterval returns a number.
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    // The length of the visible text, ignoring markdown characters for consistent scramble length
    const visibleLength = finalResult.replace(/\*\*/g, '').length;

    const scramble = () => {
      const scrambled = Array.from({ length: visibleLength })
        .map(() => characters[Math.floor(Math.random() * characters.length)])
        .join('');
      setCurrentText(scrambled);
    };

    scramble(); // Initial scramble
    intervalRef.current = window.setInterval(scramble, frameRate);

    const timeout = setTimeout(() => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setCurrentText(finalResult);
    }, rollDuration);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      clearTimeout(timeout);
    };
  }, [finalResult]); // Rerun animation if the result prop changes

  return (
    <div className="text-chaos-text font-semibold inline-block px-2 py-1 bg-chaos-muted/40 rounded-md min-w-[80px] text-center font-mono">
       <BoldedText text={currentText} />
    </div>
  );
};
