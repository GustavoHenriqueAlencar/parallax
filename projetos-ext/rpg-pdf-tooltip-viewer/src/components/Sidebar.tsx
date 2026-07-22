import React, { useRef, useState } from 'react';
import { CATEGORIES, TooltipCategory, TooltipItem } from '../types';
import { 
  BookOpen, 
  Download, 
  Upload, 
  Search, 
  Trash2, 
  MapPin, 
  ShieldAlert, 
  Eye, 
  HelpCircle, 
  FileText,
  Filter,
  Check,
  RefreshCw,
  Plus
} from 'lucide-react';

interface SidebarProps {
  tooltips: TooltipItem[];
  bookName: string | null;
  totalPages: number;
  currentPage: number;
  onPageChange: (page: number) => void;
  onDeleteTooltip: (id: string) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onFileSelect: (file: File) => void;
}

export default function Sidebar({
  tooltips,
  bookName,
  totalPages,
  currentPage,
  onPageChange,
  onDeleteTooltip,
  onExport,
  onImport,
  onFileSelect,
}: SidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  // Filter tooltips
  const filteredTooltips = tooltips.filter((item) => {
    const matchesSearch = 
      item.text.toLowerCase().includes(searchQuery.toLowerCase()) || 
      item.tooltip.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const handleImportChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImport(e.target.files[0]);
      e.target.value = ''; // Reset input
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <aside className="w-full lg:w-96 bg-stone-920 border-r lg:border-r border-amber-950/20 text-stone-100 flex flex-col h-full shrink-0">
      {/* RPG Banner Header */}
      <div className="p-4 border-b border-amber-950/20 bg-stone-950/40">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-amber-950/50 border border-amber-500/20 text-amber-400">
            <BookOpen className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display font-black text-lg tracking-wide text-amber-100 leading-tight uppercase">
              RPG Tooltips
            </h1>
            <p className="text-xs text-amber-500 font-mono font-medium">Interactive PDF Annotator</p>
          </div>
        </div>
      </div>

      {/* PDF Load Panel */}
      <div className="p-4 border-b border-amber-950/10 bg-stone-900/50">
        {!bookName ? (
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-amber-500 mb-2">Carregar Manual do RPG</span>
            <button
              id="upload-pdf-btn"
              onClick={() => fileInputRef.current?.click()}
              className="w-full flex flex-col items-center justify-center p-6 border-2 border-dashed border-stone-800 hover:border-amber-500/30 rounded-xl bg-stone-950/40 hover:bg-stone-950/60 transition-all cursor-pointer group"
            >
              <Upload className="w-8 h-8 text-stone-500 group-hover:text-amber-400 transition-colors mb-2" />
              <span className="text-xs font-medium text-stone-300">Selecionar arquivo PDF</span>
              <span className="text-[10px] text-stone-500 mt-1">Livro de Regras, Guia ou Aventura</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">Documento Ativo</span>
              <button
                id="change-pdf-btn"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-1 text-[11px] text-stone-400 hover:text-amber-400 transition-colors"
                title="Carregar outro PDF"
              >
                <RefreshCw className="w-3 h-3" /> Substituir
              </button>
            </div>
            <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-stone-950 border border-stone-800">
              <FileText className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-stone-200 truncate" title={bookName}>
                  {bookName}
                </p>
                <p className="text-[10px] text-stone-500 font-mono mt-0.5">
                  Total: {totalPages} páginas • Atual: pág. {currentPage}
                </p>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        )}
      </div>

      {/* Backup and Share Section */}
      <div className="p-4 border-b border-amber-950/10 bg-stone-900/80">
        <span className="block text-xs font-semibold uppercase tracking-wider text-amber-500 mb-2">Importar / Exportar Notas</span>
        <div className="grid grid-cols-2 gap-2">
          {/* Export JSON */}
          <button
            id="export-json-btn"
            onClick={onExport}
            disabled={tooltips.length === 0}
            className="flex items-center justify-center gap-2 px-3 py-2 text-xs rounded-lg font-medium border border-amber-500/25 bg-amber-500/5 hover:bg-amber-500/15 text-amber-200 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            title="Fazer download dos tooltips como tooltips.json"
          >
            <Download className="w-4 h-4" />
            Salvar JSON
          </button>

          {/* Import JSON */}
          <button
            id="import-json-btn"
            onClick={() => importInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-3 py-2 text-xs rounded-lg font-medium border border-stone-800 bg-stone-900 hover:bg-stone-800 hover:border-stone-700 text-stone-200 transition-all cursor-pointer"
            title="Importar tooltips salvos de um arquivo JSON"
          >
            <Upload className="w-4 h-4" />
            Carregar JSON
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImportChange}
          />
        </div>
      </div>

      {/* Instructions Cards */}
      {tooltips.length === 0 && (
        <div className="p-4 mx-4 mt-4 rounded-lg bg-amber-500/5 border border-amber-500/10 space-y-2">
          <h4 className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 font-display">
            <HelpCircle className="w-4 h-4" /> Como funciona?
          </h4>
          <ul className="space-y-1.5 text-[11px] text-stone-300 list-decimal pl-4 leading-normal">
            <li>Faça o upload do livro de regras (.pdf).</li>
            <li>Navegue até a página com regras ou termos.</li>
            <li><strong>Selecione a palavra com o mouse</strong> (clique e arraste).</li>
            <li>Digite o buff ou explicação da regra no popup.</li>
            <li>Passe o mouse por cima do termo grifado para testar!</li>
          </ul>
        </div>
      )}

      {/* Database Search & List */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0">
        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-500">
              Tooltips Criados ({filteredTooltips.length})
            </span>
            {tooltips.length > 0 && selectedCategory !== 'all' && (
              <button 
                id="reset-filter-btn"
                onClick={() => setSelectedCategory('all')} 
                className="text-[10px] text-sky-400 font-medium hover:underline"
              >
                Limpar Filtro
              </button>
            )}
          </div>

          <div className="flex gap-2">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
              <input
                type="text"
                placeholder="Buscar termo..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs text-stone-100 placeholder-stone-500 bg-stone-950 border border-stone-850 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-amber-500/40"
              />
            </div>

            {/* Category Quick Filter */}
            <div className="relative shrink-0">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-2 py-1.5 text-xs text-stone-300 bg-stone-950 border border-stone-850 rounded-lg focus:outline-hidden cursor-pointer h-full"
                title="Filtrar por tipo"
              >
                <option value="all">Todas as categorias</option>
                {CATEGORIES.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Tooltips List */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-4 space-y-2.5 scrollbar-thin scrollbar-thumb-stone-800">
          {filteredTooltips.length === 0 ? (
            <div className="text-center py-8 px-4 rounded-lg border border-dashed border-stone-850 bg-stone-950/20">
              <p className="text-xs text-stone-400">
                {searchQuery || selectedCategory !== 'all' 
                  ? "Nenhum tooltip encontrado para este filtro." 
                  : "Nenhum tooltip cadastrado no momento. Grife termos no PDF!"}
              </p>
            </div>
          ) : (
            filteredTooltips.map((item) => {
              const catConfig = CATEGORIES.find(c => c.value === item.category) || CATEGORIES[CATEGORIES.length - 1];
              const isCurrentPage = item.page === currentPage;

              return (
                <div
                  key={item.id}
                  className={`group relative p-3 rounded-lg border transition-all ${
                    isCurrentPage 
                      ? 'bg-amber-950/10 border-amber-500/30 ring-1 ring-amber-500/20' 
                      : 'bg-stone-950/40 border-stone-850 hover:border-stone-750 hover:bg-stone-950/60'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    {/* Snippet / Text */}
                    <div className="min-w-0">
                      <h5 className="text-[13px] font-bold text-stone-200 font-serif whitespace-nowrap overflow-hidden text-ellipsis italic">
                        "{item.text}"
                      </h5>
                    </div>

                    {/* Page Badge */}
                    <button
                      id={`jump-btn-${item.id}`}
                      onClick={() => onPageChange(item.page)}
                      className={`shrink-0 flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono rounded-sm transition-colors ${
                        isCurrentPage 
                          ? 'bg-amber-500/25 text-amber-300 border border-amber-500/30' 
                          : 'bg-stone-800 text-stone-400 hover:bg-stone-700 hover:text-stone-300'
                      }`}
                      title="Ir para esta página"
                    >
                      <MapPin className="w-3 h-3" />
                      pág. {item.page}
                    </button>
                  </div>

                  {/* Tooltip Description Preview */}
                  <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed mb-2.5">
                    {item.tooltip}
                  </p>

                  <div className="flex items-center justify-between">
                    {/* Category pill */}
                    <span 
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-semibold tracking-wide uppercase rounded-sm ${catConfig.bgClass} ${catConfig.textClass}`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: catConfig.color }} />
                      {catConfig.label}
                    </span>

                    {/* Delete item */}
                    <button
                      id={`delete-tooltip-btn-${item.id}`}
                      onClick={() => onDeleteTooltip(item.id)}
                      className="text-stone-500 hover:text-red-400 p-1.5 rounded-md hover:bg-stone-850 transition-colors"
                      title="Excluir Tooltip"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
