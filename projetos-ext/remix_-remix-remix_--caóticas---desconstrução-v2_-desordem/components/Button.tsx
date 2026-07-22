import React from 'react';
import { LoadingSpinner } from './icons/LoadingSpinner';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ children, disabled, ...props }) => {
  return (
    <button
      className="w-full bg-chaos-surface hover:bg-chaos-accent hover:text-chaos-surface disabled:bg-chaos-muted/50 border border-chaos-accent text-chaos-accent font-bold py-3 px-4 rounded-md shadow-lg shadow-chaos-accent/20 transition-all duration-200 ease-in-out flex items-center justify-center gap-2 text-lg font-mono"
      disabled={disabled}
      {...props}
    >
      {disabled && <LoadingSpinner />}
      {children}
    </button>
  );
};

export default Button;