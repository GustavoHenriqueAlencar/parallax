import React, { useState } from 'react';
import { CATEGORIES, TooltipCategory } from '../types';
import { Sparkles, Trash2, X, AlertCircle } from 'lucide-react';

interface TooltipModalProps {
  isOpen: boolean;
  selectedText: string;
  onSave: (payload: { tooltip: string; category: TooltipCategory }) => void;
  onClose: () => void;
}

export default function TooltipModal({ isOpen, selectedText, onSave, onClose }: TooltipModalProps) {
  const [tooltipText, setTooltipText] = useState('');
  const [category, setCategory] = useState<TooltipCategory>('rule');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tooltipText.trim()) return;
    onSave({
      tooltip: tooltipText.trim(),
      category,
    });
    setTooltipText('');
    setCategory('rule');
  };

  return (
    <div id="tooltip-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-xs">
      <div 
        id="tooltip-modal-content"
        className="relative w-full max-w-lg overflow-hidden border border-amber-500/30 rounded-xl bg-stone-900 shadow-2xl animate-in fade-in zoom-in duration-200"
      >
        {/* Decorative RPG Header Accent */}
        <div className="h-1.5 w-full bg-linear-to-r from-amber-600 via-amber-400 to-amber-600" />

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2 font-display text-xl font-bold text-amber-100 italic tracking-wide">
              <Sparkles className="w-5 h-5 text-amber-400" />
              Adicionar Tooltip RPG
            </h3>
            <button 
              id="close-modal-btn"
              onClick={onClose}
              className="p-1 rounded-md text-stone-400 hover:text-amber-100 hover:bg-stone-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Selected Text Preview */}
            <div>
              <label className="block mb-1 text-xs font-semibold uppercase tracking-wider text-amber-500/80">
                Texto Selecionado do Livro
              </label>
              <div className="max-h-24 overflow-y-auto px-3.5 py-2.5 rounded-lg border border-stone-800 bg-stone-950 font-serif text-sm text-stone-300 italic leading-relaxed">
                "{selectedText}"
              </div>
            </div>

            {/* Category Selector */}
            <div>
              <label className="block mb-1.5 text-xs font-semibold uppercase tracking-wider text-amber-500/80">
                Categoria / Tipo de Buff
              </label>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                {CATEGORIES.map((cat) => {
                  const isSelected = category === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setCategory(cat.value)}
                      className={`flex items-center gap-2 px-3 py-2 text-left text-xs rounded-lg border transition-all ${
                        isSelected 
                          ? `${cat.borderClass} ${cat.bgClass} text-stone-100 font-medium ring-1 ring-amber-500/30` 
                          : 'border-stone-800 bg-stone-955 text-stone-400 hover:border-stone-700 hover:text-stone-300'
                      }`}
                    >
                      <span 
                        className="w-2.5 h-2.5 rounded-full" 
                        style={{ backgroundColor: cat.color }} 
                      />
                      {cat.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tooltip Description */}
            <div>
              <label className="block mb-1 text-xs font-semibold uppercase tracking-wider text-amber-500/80">
                Conteúdo do Tooltip (Balão de Info)
              </label>
              <textarea
                value={tooltipText}
                onChange={(e) => setTooltipText(e.target.value)}
                placeholder="Exemplo: Fornece +2 em testes de Força e Vantagem contra medo por 1 rodada."
                rows={4}
                className="w-full px-4 py-2 text-sm text-stone-100 placeholder-stone-500 bg-stone-950 border border-stone-800 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-amber-500/50 focus:border-amber-500/50 resize-none leading-relaxed"
                required
              />
              <p className="mt-1 text-xs text-stone-500">
                Este bloco de informação surgirá ao passar o mouse sobre a palavra selecionada.
              </p>
            </div>

            {/* Footnote */}
            <div className="flex gap-2 p-2.5 rounded-md bg-amber-500/5 border border-amber-500/10 text-xs text-amber-200/85">
              <AlertCircle className="w-4.5 h-4.5 text-amber-400 shrink-0 mt-0.5" />
              <span>
                O tooltip ficará ancorado exatamente onde selecionou, adaptando-se a futuras pesquisas ou zoom.
              </span>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm text-stone-400 font-medium hover:text-stone-200 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!tooltipText.trim()}
                className="px-5 py-2 text-sm font-semibold rounded-lg bg-linear-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-stone-950 shadow-md shadow-amber-900/25 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirmar Tooltip
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
