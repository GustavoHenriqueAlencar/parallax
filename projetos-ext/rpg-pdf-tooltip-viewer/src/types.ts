export interface TooltipRect {
  left: number;   // Relative coordinate (0 to 1)
  top: number;    // Relative coordinate (0 to 1)
  width: number;  // Relative coordinate (0 to 1)
  height: number; // Relative coordinate (0 to 1)
}

export type TooltipCategory = 'buff' | 'nerf' | 'lore' | 'rule' | 'lore_monster' | 'lore_item' | 'other';

export interface TooltipItem {
  id: string;
  page: number; // 1-based index
  text: string; // The exact selected text
  tooltip: string; // The tooltip description content
  rects: TooltipRect[];
  category: TooltipCategory;
  color: string; // Tailwind glow/underline color
  createdAt: string;
}

export const CATEGORIES: { value: TooltipCategory; label: string; color: string; borderClass: string; bgClass: string; textClass: string }[] = [
  {
    value: 'rule',
    label: 'Regra / Mecânica',
    color: '#0ea5e9', // Sky Blue
    borderClass: 'border-sky-500',
    bgClass: 'bg-sky-500/20',
    textClass: 'text-sky-400'
  },
  {
    value: 'buff',
    label: 'Buff / Bônus',
    color: '#22c55e', // Green
    borderClass: 'border-green-500',
    bgClass: 'bg-green-500/20',
    textClass: 'text-green-400'
  },
  {
    value: 'nerf',
    label: 'Debuff / Penalidade',
    color: '#ef4444', // Red
    borderClass: 'border-red-500',
    bgClass: 'bg-red-500/20',
    textClass: 'text-red-400'
  },
  {
    value: 'lore_monster',
    label: 'Ameaça / Monstro',
    color: '#a855f7', // Purple
    borderClass: 'border-purple-500',
    bgClass: 'bg-purple-500/20',
    textClass: 'text-purple-400'
  },
  {
    value: 'lore_item',
    label: 'Item Mágico / Equipamento',
    color: '#eab308', // Yellow
    borderClass: 'border-yellow-500',
    bgClass: 'bg-yellow-500/20',
    textClass: 'text-yellow-400'
  },
  {
    value: 'lore',
    label: 'Lore / História',
    color: '#f97316', // Orange
    borderClass: 'border-orange-500',
    bgClass: 'bg-orange-500/20',
    textClass: 'text-orange-400'
  },
  {
    value: 'other',
    label: 'Outro',
    color: '#64748b', // Slate
    borderClass: 'border-slate-500',
    bgClass: 'bg-slate-500/20',
    textClass: 'text-slate-400'
  }
];
