import React from 'react';
import type { GenerationStep } from '../types';
import { DiceRollAnimation } from './DiceRollAnimation';

interface LoadingAnimationProps {
    progress: GenerationStep[];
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

const ProgressStep: React.FC<{ step: GenerationStep, isLast: boolean }> = ({ step, isLast }) => {
    return (
        <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 text-lg">
            <p className="font-mono text-chaos-subtext text-left">{step.step}</p>
            <div className="text-right">
                {isLast ? (
                    <DiceRollAnimation finalResult={step.result} />
                ) : (
                    // Static result box for completed steps for consistent styling
                    <div className="text-chaos-text font-semibold inline-block px-2 py-1 bg-chaos-muted/40 rounded-md">
                        <BoldedText text={step.result} />
                    </div>
                )}
            </div>
        </div>
    )
}

export const LoadingAnimation: React.FC<LoadingAnimationProps> = ({ progress }) => {
    return (
        <div className="text-center p-6 bg-chaos-surface rounded-md w-full max-w-xl shadow-lg mt-4 border border-chaos-muted/50">
            <h2 className="text-2xl font-bold text-chaos-accent mb-6 font-mono">&gt; FORJANDO_CRIAÇÃO...</h2>
            <div className="space-y-4">
                {progress.map((p, index) => (
                    <ProgressStep key={index} step={p} isLast={index === progress.length - 1} />
                ))}
            </div>
        </div>
    );
};