import React from 'react';
import { CATEGORIES, TARGET_TYPES, COST_TYPES, ATTRIBUTES, ACTIVATION_TYPES, CONDITIONS, WEAPON_TYPES } from '../constants';

interface ReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Section: React.FC<{ title: string; items: readonly string[] }> = ({ title, items }) => (
  <div>
    <h3 className="text-xl font-bold font-mono text-chaos-accent mb-2">&gt; {title}</h3>
    <ol className="list-decimal list-inside columns-2 md:columns-3 lg:columns-4 gap-x-8">
      {items.map(item => (
        <li key={item} className="text-chaos-subtext text-sm mb-1 break-inside-avoid">
          {item}
        </li>
      ))}
    </ol>
  </div>
);

const ReferenceModal: React.FC<ReferenceModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-mono"
      onClick={onClose}
    >
      <div 
        className="bg-chaos-surface border border-chaos-accent rounded-lg shadow-2xl shadow-chaos-accent/30 w-full max-w-5xl max-h-[90vh] overflow-y-auto p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-chaos-text">&gt; GLOSSÁRIO_DO_CAOS</h2>
          <button 
            onClick={onClose}
            className="text-chaos-subtext hover:text-white transition-colors text-2xl"
            aria-label="Fechar modal"
          >
            [X]
          </button>
        </div>
        
        <div className="space-y-6">
          <Section title="CATEGORIAS_ELEMENTAIS/CONCEITUAIS" items={CATEGORIES} />
          <Section title="TIPOS_DE_ALVO" items={TARGET_TYPES} />
          <Section title="ARMAS_E_FERRAMENTAS" items={WEAPON_TYPES} />
          <Section title="TIPOS_DE_CUSTO" items={COST_TYPES} />
          <Section title="TIPOS_DE_ATIVAÇÃO" items={ACTIVATION_TYPES} />
          <Section title="ATRIBUTOS_PARA_CD" items={ATTRIBUTES} />
          <Section title="CONDIÇÕES_APLICÁVEIS" items={CONDITIONS} />
        </div>
      </div>
    </div>
  );
};

export default ReferenceModal;