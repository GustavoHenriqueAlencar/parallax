import React, { useState, useEffect } from 'react';
import { CATEGORIES, TooltipCategory, TooltipItem, TooltipRect } from './types';
import Sidebar from './components/Sidebar';
import PDFViewport from './components/PDFViewport';
import TooltipModal from './components/TooltipModal';
import { 
  BookOpen, 
  Sparkles, 
  HelpCircle, 
  FileText, 
  Layers, 
  ShieldAlert,
  AlertTriangle,
  Flame,
  X,
  Plus
} from 'lucide-react';

export default function App() {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [bookName, setBookName] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.25);
  
  // Active tooltips state
  const [tooltips, setTooltips] = useState<TooltipItem[]>([]);
  
  // Selection popup states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [selectedRects, setSelectedRects] = useState<TooltipRect[]>([]);

  // Toast notification state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);

  // Trigger temporary floating messages
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Load PDF.js global library check
  const pdfjsLib = (window as any).pdfjsLib;
  const isPdfjsAvailable = !!pdfjsLib;

  useEffect(() => {
    if (isPdfjsAvailable) {
      pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    }
  }, [isPdfjsAvailable]);

  // Load persistent book-specific tooltips from localStorage
  useEffect(() => {
    if (bookName) {
      const storageKey = `rpg_tooltips_${bookName.replace(/\s+/g, '_')}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          setTooltips(JSON.parse(saved));
          showToast(`Carregados ${JSON.parse(saved).length} marcadores salvos para este livro!`, 'info');
        } catch (e) {
          console.error(e);
          setTooltips([]);
        }
      } else {
        setTooltips([]);
      }
    }
  }, [bookName]);

  // Handle local PDF loading from user computer
  const handleFileSelect = (file: File) => {
    if (!isPdfjsAvailable) {
      showToast('O sistema PDF.js ainda está sendo carregado. Aguarde um instante.', 'error');
      return;
    }

    if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
      showToast('Por favor, carregue um arquivo PDF válido.', 'error');
      return;
    }

    showToast('Carregando livro...', 'info');
    const fileReader = new FileReader();
    
    fileReader.onload = async (e) => {
      try {
        const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
        const loadingTask = pdfjsLib.getDocument({ data: typedarray });
        
        const pdf = await loadingTask.promise;
        setPdfDoc(pdf);
        setBookName(file.name);
        setTotalPages(pdf.numPages);
        setCurrentPage(1);
        setScale(1.25); // reset zoom
        showToast('RPG Manual carregado com sucesso!', 'success');
      } catch (err: any) {
        console.error('Erro ao processar PDF:', err);
        showToast('Falha ao abrir PDF. Verifique se o arquivo está corrompido.', 'error');
      }
    };

    fileReader.readAsArrayBuffer(file);
  };

  // Callback when user drags elements & highlights text Layer
  const handleTextSelected = (text: string, rects: TooltipRect[]) => {
    setSelectedText(text);
    setSelectedRects(rects);
    setIsModalOpen(true);
  };

  // Saving a new tooltip to active list & persist state
  const handleSaveTooltip = (payload: { tooltip: string; category: TooltipCategory }) => {
    const newTooltip: TooltipItem = {
      id: `tooltip_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      page: currentPage,
      text: selectedText,
      tooltip: payload.tooltip,
      rects: selectedRects,
      category: payload.category,
      color: CATEGORIES.find(c => c.value === payload.category)?.color || '#64748b',
      createdAt: new Date().toISOString(),
    };

    const updated = [...tooltips, newTooltip];
    setTooltips(updated);

    // Persist to local storage scoped to this book
    if (bookName) {
      const storageKey = `rpg_tooltips_${bookName.replace(/\s+/g, '_')}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }

    setIsModalOpen(false);
    setSelectedText('');
    setSelectedRects([]);
    showToast('Tooltip RPG adicionado com sucesso!');
  };

  // Removing standard tooltips
  const handleDeleteTooltip = (id: string) => {
    const updated = tooltips.filter((item) => item.id !== id);
    setTooltips(updated);

    if (bookName) {
      const storageKey = `rpg_tooltips_${bookName.replace(/\s+/g, '_')}`;
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }
    showToast('Marcador removido com sucesso.', 'info');
  };

  // Download tooltips as JSON file backup
  const handleExportJSON = () => {
    if (tooltips.length === 0) {
      showToast('Nenhum tooltip cadastrado para exportar!', 'error');
      return;
    }

    const payload = {
      bookName: bookName,
      exportedAt: new Date().toISOString(),
      tooltips: tooltips,
    };

    const jsonString = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const cleanBookName = bookName ? bookName.replace(/\.pdf$/i, '') : 'rpg';
    const filename = `${cleanBookName}_tooltips.json`;

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('Backup JSON baixado com sucesso!');
  };

  // Upload JSON backup state
  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const data = JSON.parse(text);
        
        let importedItems: TooltipItem[] = [];

        // Support both direct array format and custom envelope object format
        if (Array.isArray(data)) {
          importedItems = data;
        } else if (data && typeof data === 'object' && Array.isArray(data.tooltips)) {
          importedItems = data.tooltips;
        } else {
          showToast('Formato JSON de tooltips inválido.', 'error');
          return;
        }

        // Deep validation of properties
        const validated = importedItems.filter((item: any) => 
          item &&
          typeof item.page === 'number' &&
          typeof item.text === 'string' &&
          typeof item.tooltip === 'string' &&
          Array.isArray(item.rects)
        );

        if (validated.length === 0) {
          showToast('Nenhuma informação de tooltip válida foi identificada no arquivo.', 'error');
          return;
        }

        // Merge or replace
        setTooltips((prev) => {
          // Avoid duplicating identical IDs
          const prevIds = new Set(prev.map(p => p.id));
          const onlyNew = validated.filter(item => {
            // Give unique IDs if missing
            if (!item.id) item.id = `tooltip_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            return !prevIds.has(item.id);
          });

          const merged = [...prev, ...onlyNew];
          
          if (bookName) {
            const storageKey = `rpg_tooltips_${bookName.replace(/\s+/g, '_')}`;
            localStorage.setItem(storageKey, JSON.stringify(merged));
          }
          
          showToast(`Mesclados ${onlyNew.length} novos tooltips com sucesso!`, 'success');
          return merged;
        });

      } catch (err) {
        console.error(err);
        showToast('Erro ao ler o arquivo JSON. Certifique-se que o arquivo é válido.', 'error');
      }
    };
    reader.readAsText(file);
  };

  // Filter tooltips of CURRENT active page for the viewport highlight layering
  const currentPageTooltips = tooltips.filter((item) => item.page === currentPage);

  return (
    <div className="flex flex-col lg:flex-row h-screen min-h-0 w-screen overflow-hidden bg-stone-950 font-sans text-stone-100 antialiased select-none">
      
      {/* Dynamic Floating Toast Notifications (Safe in iFrames) */}
      {toast && (
        <div className="fixed top-5 right-5 z-50 flex items-center justify-between gap-3 px-4 py-3 rounded-xl border shadow-2xl animate-in fade-in slide-in-from-top-4 duration-300 max-w-sm bg-stone-900 border-amber-500/30">
          <span className="text-xs font-semibold leading-relaxed text-stone-200">
            {toast.message}
          </span>
          <button 
            id="close-toast-btn"
            onClick={() => setToast(null)} 
            className="text-stone-500 hover:text-stone-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Left Navigation and Database Sidebar */}
      <Sidebar
        tooltips={tooltips}
        bookName={bookName}
        totalPages={totalPages}
        currentPage={currentPage}
        onPageChange={setCurrentPage}
        onDeleteTooltip={handleDeleteTooltip}
        onExport={handleExportJSON}
        onImport={handleImportJSON}
        onFileSelect={handleFileSelect}
      />

      {/* Main Viewport panel */}
      <main className="flex-1 flex flex-col min-h-0 min-w-0 bg-stone-950">
        {!isPdfjsAvailable ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-stone-950">
            <div className="animate-spin text-amber-500 mb-4 h-8 w-8 rounded-full border-4 border-t-transparent" />
            <p className="text-stone-400 font-mono text-xs">Iniciando bibliotecas de leitura do grimório...</p>
          </div>
        ) : !pdfDoc ? (
          /* Landing Screen when no PDF is active */
          <div className="flex-1 flex flex-col items-center justify-center p-8 overflow-y-auto">
            <div className="max-w-xl text-center space-y-6">
              {/* Mythical Emblem Shield representation */}
              <div className="mx-auto w-24 h-24 rounded-full bg-linear-to-b from-amber-600/10 to-transparent border border-amber-500/20 flex items-center justify-center text-amber-500 animate-pulse">
                <Flame className="w-12 h-12" />
              </div>

              <div className="space-y-2">
                <h2 className="font-display font-black text-3xl leading-tight tracking-wide text-amber-100 uppercase italic">
                  Grimório Interativo RPG
                </h2>
                <p className="text-sm text-stone-400 max-w-md mx-auto leading-relaxed">
                  Crie fichas de consulta rápida, buffs dinâmicos e referências interativas por cima do seu livro oficial de RPG.
                </p>
              </div>

              {/* Dynamic Drop Zone with Click and drag trigger */}
              <div className="p-1 rounded-2xl bg-linear-to-b from-amber-500/10 to-transparent">
                <button
                  id="landing-pdf-uploader"
                  onClick={() => {
                    const el = document.getElementById('upload-pdf-btn');
                    el?.click();
                  }}
                  className="w-full flex items-center justify-center gap-3 p-5 rounded-2xl bg-stone-900 border border-stone-850 hover:bg-stone-900/60 hover:border-amber-500/30 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer group"
                >
                  <BookOpen className="w-5 h-5 text-amber-500 group-hover:animate-bounce" />
                  <span className="text-xs font-semibold text-stone-200">Selecionar um Livro RPG (.pdf)</span>
                </button>
              </div>

              {/* Disclaimer tip helper */}
              <div className="inline-flex gap-2 items-start justify-center text-left p-3.5 rounded-xl border border-stone-850 bg-stone-900/40 text-xs text-stone-400 max-w-md">
                <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-stone-300">Dica Prática</h4>
                  <p className="leading-relaxed mt-0.5 text-stone-400">
                    Você pode carregar **qualquer PDF** da sua máquina para testar o sistema (apostilas, regras gratuitas, ou até documentos de trabalho!).
                  </p>
                </div>
              </div>

              {/* Core capabilities highlight row */}
              <div className="grid grid-cols-3 gap-3 pt-6 border-t border-stone-900">
                <div className="text-center p-3 rounded-lg bg-stone-950/40 border border-stone-900">
                  <span className="block text-2xl mb-1 text-sky-400">📖</span>
                  <h4 className="text-[11px] font-bold text-stone-300 uppercase leading-none mb-1">Text Selection</h4>
                  <p className="text-[10px] text-stone-500 leading-normal">Selecione o real texto do PDF perfeitamente.</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-stone-950/40 border border-stone-900">
                  <span className="block text-2xl mb-1 text-emerald-400">⚡</span>
                  <h4 className="text-[11px] font-bold text-stone-300 uppercase leading-none mb-1">Hover Popup</h4>
                  <p className="text-[10px] text-stone-500 leading-normal">Passe o mouse por cima do termo e veja as notas explicativas.</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-stone-950/40 border border-stone-900">
                  <span className="block text-2xl mb-1 text-purple-400">💾</span>
                  <h4 className="text-[11px] font-bold text-stone-300 uppercase leading-none mb-1">Exportação</h4>
                  <p className="text-[10px] text-stone-500 leading-normal">Exporte tudo em JSON para usar ou compartilhar.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Viewport container with Loaded Document active */
          <PDFViewport
            pdfDoc={pdfDoc}
            currentPage={currentPage}
            totalPages={totalPages}
            scale={scale}
            onPageChange={setCurrentPage}
            onScaleChange={setScale}
            onTextSelected={handleTextSelected}
            pageTooltips={currentPageTooltips}
          />
        )}
      </main>

      {/* Creation Modal */}
      <TooltipModal
        isOpen={isModalOpen}
        selectedText={selectedText}
        onSave={handleSaveTooltip}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedText('');
          setSelectedRects([]);
        }}
      />
    </div>
  );
}
