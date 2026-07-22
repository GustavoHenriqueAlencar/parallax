import React, { useCallback, useRef, useState } from 'react';
import JSZip from 'jszip';
import type { HistoryEntry } from '../contexts/HistoryContext';
import { useHistory } from '../contexts/HistoryContext';
import { EyeIcon } from './icons/EyeIcon';
import { ObsidianIcon } from './icons/ObsidianIcon';
import { TrashIcon } from './icons/TrashIcon';
import { UploadIcon } from './icons/UploadIcon';
import { formatSkillForObsidian, sanitizeFilename } from '../utils/formatter';
import { parseObsidianFile } from '../utils/parser';
import ConfirmationModal from './ConfirmationModal';


interface HistoryPanelProps {
  isOpen: boolean;
  onClose: () => void;
  history: HistoryEntry[];
  onSelectSkill: (entry: HistoryEntry) => void;
}

const HistoryPanel: React.FC<HistoryPanelProps> = ({ isOpen, onClose, history, onSelectSkill }) => {
  const { clearHistory, importHistoryEntries } = useHistory();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

  const handleExportAllToObsidian = useCallback(async () => {
    if (history.length === 0) return;

    const zip = new JSZip();

    history.forEach(entry => {
        const originalContent = formatSkillForObsidian(entry.original);
        const originalFilename = `${sanitizeFilename(entry.original.name)}.md`;
        zip.file(originalFilename, originalContent);

        if (entry.insane) {
            const insaneContent = formatSkillForObsidian(entry.insane);
            let insaneFilename = `${sanitizeFilename(entry.insane.name)}.md`;
            if (insaneFilename === originalFilename) {
                insaneFilename = `${sanitizeFilename(entry.insane.name)}_insane.md`;
            }
            zip.file(insaneFilename, insaneContent);
        }
    });

    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    link.download = `desconstrucao_historico_${timestamp}.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

  }, [history]);

  const handleConfirmClear = () => {
    clearHistory();
    setIsConfirmModalOpen(false);
  };
  
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const promises = Array.from(files).map((file: File) => {
      return new Promise<HistoryEntry | null>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const content = e.target?.result as string;
            const skill = parseObsidianFile(content);
            if (skill) {
              resolve({ original: skill });
            } else {
              resolve(null);
            }
          } catch (err) {
            console.error(`Falha ao parsear o arquivo ${file.name}:`, err);
            resolve(null);
          }
        };
        reader.onerror = () => {
           console.error(`Falha ao ler o arquivo ${file.name}`);
           resolve(null);
        }
        reader.readAsText(file);
      });
    });
    
    const results = await Promise.all(promises);
    const validEntries = results.filter((entry): entry is HistoryEntry => entry !== null);

    if (validEntries.length > 0) {
      importHistoryEntries(validEntries);
      alert(`${validEntries.length} de ${files.length} criações importadas com sucesso!`);
    } else {
      alert(`Nenhuma criação válida encontrada nos arquivos selecionados.`);
    }

    // Reset file input
    if(event.target) event.target.value = '';
  };


  return (
    <>
    <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmClear}
        title="Confirmar Limpeza"
    >
        <p>Você tem certeza que deseja limpar todo o histórico? Esta ação não pode ser desfeita.</p>
    </ConfirmationModal>
    <div 
      className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      onClick={onClose}
    >
      <div 
        className="fixed top-0 right-0 h-full w-full max-w-md bg-chaos-surface border-l-2 border-chaos-accent shadow-2xl shadow-chaos-accent/40 transform transition-transform duration-300 ease-in-out"
        style={{ transform: isOpen ? 'translateX(0)' : 'translateX(100%)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-chaos-muted">
          <h2 className="text-2xl font-bold font-mono text-chaos-text">&gt; HISTÓRICO</h2>
          <button 
            onClick={onClose}
            className="text-chaos-subtext hover:text-white transition-colors text-2xl"
            aria-label="Fechar histórico"
          >
            [X]
          </button>
        </div>
        
        <div className="p-4 border-b border-chaos-muted/50 flex flex-wrap gap-2 justify-center">
            <button onClick={handleImportClick} title="Importar de .md" className="flex items-center gap-2 px-3 py-1 text-xs font-mono bg-chaos-surface border border-chaos-muted hover:border-chaos-accent hover:text-chaos-accent transition-colors rounded-md">
              <UploadIcon className="h-4 w-4" /> <span>Importar .md</span>
            </button>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".md" multiple className="hidden" />
            
            <button onClick={handleExportAllToObsidian} title="Exportar tudo para Obsidian" disabled={history.length === 0} className="flex items-center gap-2 px-3 py-1 text-xs font-mono bg-chaos-surface border border-chaos-muted hover:border-chaos-accent hover:text-chaos-accent transition-colors rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
                <ObsidianIcon className="h-4 w-4" /> <span>Exportar Tudo</span>
            </button>

            <button onClick={() => setIsConfirmModalOpen(true)} title="Limpar Histórico" disabled={history.length === 0} className="flex items-center gap-2 px-3 py-1 text-xs font-mono bg-chaos-surface border border-chaos-muted text-red-500 hover:border-red-500 hover:text-red-400 transition-colors rounded-md disabled:opacity-50 disabled:cursor-not-allowed">
                <TrashIcon className="h-4 w-4" /> <span>Limpar</span>
            </button>
        </div>

        <div className="overflow-y-auto h-[calc(100%-120px)] p-4">
          {history.length === 0 ? (
            <p className="text-chaos-subtext font-mono text-center mt-8">// Nenhuma criação foi forjada ainda.</p>
          ) : (
            <ul className="space-y-3">
              {history.map(entry => (
                <li key={entry.original.id} className="bg-chaos-bg/50 p-3 rounded-md border border-chaos-muted/70 flex justify-between items-center gap-4">
                  <div className="flex-grow">
                    <p className="font-bold font-mono text-chaos-text">{entry.original.name}</p>
                    <div className="flex items-center gap-3 text-xs text-chaos-subtext font-mono">
                      <span>{entry.original.creationType} // Classe {entry.original.class}</span>
                      {entry.insane && (
                        <span title="Versão insana existe" className="text-chaos-accent flex items-center gap-1">
                          <EyeIcon className="h-4 w-4" />
                          INSANA
                        </span>
                      )}
                    </div>
                  </div>
                  <button 
                    onClick={() => onSelectSkill(entry)}
                    className="px-3 py-1 text-sm font-mono bg-chaos-surface border border-chaos-muted hover:border-chaos-accent hover:text-chaos-accent transition-colors rounded-md flex-shrink-0"
                  >
                    Carregar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
    </>
  );
};

export default HistoryPanel;