import React from 'react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  children: React.ReactNode;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, children }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-mono"
      onClick={onClose}
    >
      <div 
        className="bg-chaos-surface border border-chaos-accent rounded-lg shadow-2xl shadow-chaos-accent/30 w-full max-w-md p-6"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-chaos-text mb-4">&gt; {title}</h2>
        <div className="text-chaos-subtext mb-6">
          {children}
        </div>
        <div className="flex justify-end gap-4">
          <button 
            onClick={onClose}
            className="px-4 py-2 text-sm font-mono bg-chaos-muted/50 hover:bg-chaos-muted/80 text-chaos-text rounded-md transition-colors"
          >
            Cancelar
          </button>
          <button 
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-mono bg-red-800 hover:bg-red-700 text-white rounded-md transition-colors"
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;