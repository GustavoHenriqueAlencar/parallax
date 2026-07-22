import React from 'react';
import { EyeIcon } from './icons/EyeIcon';

export const InsanityLoadingAnimation: React.FC = () => {
    return (
        <div className="text-center p-8 bg-chaos-surface rounded-md w-full max-w-xl shadow-lg mt-4 border border-chaos-accent/50 animate-pulse-insane">
            <h2 className="text-2xl font-bold text-chaos-accent mb-6 font-mono glitch-text" data-text="CORROMPENDO A REALIDADE...">CORROMPENDO A REALIDADE...</h2>
            <div className="flex justify-center items-center h-16">
                <EyeIcon className="w-16 h-16 text-chaos-accent animate-spin" />
            </div>
            <p className="mt-4 text-chaos-subtext italic">// Aguarde enquanto o sistema é reescrito...</p>
        </div>
    );
};