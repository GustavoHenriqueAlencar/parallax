

import React from 'react';
import { useState, useRef } from 'react';
import type { Skill, GenerationStep, CreationType } from './types';
import { generateNewSkill, generateInsaneVersion } from './utils/generator';
import SkillCard from './components/SkillCard';
import Button from './components/Button';
import { GithubIcon } from './components/icons/GithubIcon';
import ReferenceModal from './components/ReferenceModal';
import { BookIcon } from './components/icons/BookIcon';
import { EyeIcon } from './components/icons/EyeIcon';
import { EyeOffIcon } from './components/icons/EyeOffIcon';
import { LoadingAnimation } from './components/LoadingAnimation';
import { InsanityLoadingAnimation } from './components/InsanityLoadingAnimation';
import { HistoryIcon } from './components/icons/HistoryIcon';
import HistoryPanel from './components/HistoryPanel';
import { QuestionMarkIcon } from './components/icons/QuestionMarkIcon';
import HowItWorksModal from './components/HowItWorksModal';
import { useHistory, HistoryEntry } from './contexts/HistoryContext';
import { CATEGORIES } from './constants';

const App: React.FC = () => {
  const [currentSkill, setCurrentSkill] = useState<Skill | null>(null);
  const [originalSkill, setOriginalSkill] = useState<Skill | null>(null);
  const [viewingInsane, setViewingInsane] = useState<boolean>(false);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isReferenceOpen, setIsReferenceOpen] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [generationProgress, setGenerationProgress] = useState<GenerationStep[] | null>(null);
  const [batchProgressMessage, setBatchProgressMessage] = useState<string | null>(null);

  // Geração customizada state
  const [forcedClass, setForcedClass] = useState<number | null>(null);
  const [forceBizarre, setForceBizarre] = useState<boolean>(false);
  const [forcedType, setForcedType] = useState<CreationType | 'Aleatório'>('Aleatório');
  const [forcedCategory1, setForcedCategory1] = useState<string>('Aleatório');
  const [forcedCategory2, setForcedCategory2] = useState<string>('Aleatório');
  const [useCanon, setUseCanon] = useState<boolean>(false); // Default to OFF
  const [forcedMagnitude, setForcedMagnitude] = useState<'Aleatório' | 'Pouco Caótico' | 'Muito Caótico'>('Aleatório');
  const [degenerationLevel, setDegenerationLevel] = useState<number>(3);
  const [useDegeneration, setUseDegeneration] = useState<boolean>(false);

  // Geração em lote state
  type QueueItem = { cat1: string; cat2: string };
  const [generationQueue, setGenerationQueue] = useState<QueueItem[]>([]);
  const [queueCategory1, setQueueCategory1] = useState<string>('Aleatório');
  const [queueCategory2, setQueueCategory2] = useState<string>('Aleatório');
  const [activeTab, setActiveTab] = useState<'custom' | 'batch'>('custom');

  const cardRef = useRef<HTMLDivElement>(null);

  const { 
    skillHistory, 
    isHistoryOpen, 
    openHistoryPanel, 
    closeHistoryPanel, 
    addHistoryEntry, 
    updateHistoryEntryWithInsane 
  } = useHistory();

  const headerText = "Gerador de Habilidades Caóticas";

  const runBatchGeneration = async (isFullChaos: boolean) => {
    setIsLoading(true);
    setError(null);
    const total = generationQueue.length;

    for (const [index, item] of generationQueue.entries()) {
      setBatchProgressMessage(`GERANDO EM LOTE (${index + 1}/${total})...`);
      setGenerationProgress([]);
      
      const progressCallback = (update: GenerationStep) => {
          setGenerationProgress(prev => [...(prev || []), update]);
      };

      try {
        const typeToGenerate = forcedType === 'Aleatório' ? undefined : forcedType;
        
        const newSkill = await generateNewSkill(
          progressCallback, 
          typeToGenerate, 
          forcedClass, 
          forceBizarre, 
          item.cat1, 
          item.cat2, 
          useCanon, 
          forcedMagnitude === 'Aleatório' ? null : forcedMagnitude,
          useDegeneration ? degenerationLevel : undefined
        );
        addHistoryEntry(newSkill);

        if (isFullChaos) {
          const insaneSkill = await generateInsaneVersion(newSkill, useDegeneration ? degenerationLevel : undefined);
          updateHistoryEntryWithInsane(newSkill.id, insaneSkill);
          setCurrentSkill(insaneSkill);
          setOriginalSkill(newSkill);
          setViewingInsane(true);
        } else {
          setCurrentSkill(newSkill);
          setOriginalSkill(null);
          setViewingInsane(false);
        }

      } catch (err) {
        console.error(err);
        setError(`Falha ao gerar o item ${index + 1} da fila. Processo interrompido.`);
        break; // Stop batch on error
      }
    }

    setGenerationQueue([]);
    setIsLoading(false);
    setGenerationProgress(null);
    setBatchProgressMessage(null);
  };

  const handleGenerateClick = async () => {
    if (generationQueue.length > 0) {
      await runBatchGeneration(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setOriginalSkill(null);
    setCurrentSkill(null);
    setGenerationProgress([]);

    const progressCallback = (update: GenerationStep) => {
        setGenerationProgress(prev => [...(prev || []), update]);
    };

    try {
      const typeToGenerate = forcedType === 'Aleatório' ? undefined : forcedType;
      const cat1 = forcedCategory1 === 'Aleatório' ? undefined : forcedCategory1;
      const cat2 = forcedCategory2 === 'Aleatório' ? undefined : forcedCategory2;

      const newSkill = await generateNewSkill(
        progressCallback, 
        typeToGenerate, 
        forcedClass, 
        forceBizarre, 
        cat1, 
        cat2, 
        useCanon, 
        forcedMagnitude === 'Aleatório' ? null : forcedMagnitude,
        useDegeneration ? degenerationLevel : undefined
      );
      setCurrentSkill(newSkill);
      setOriginalSkill(null);
      setViewingInsane(false);
      addHistoryEntry(newSkill);
    } catch (err) {
      console.error(err);
      setError("Falha ao gerar habilidade. A API pode estar indisponível. Verifique o console para mais detalhes.");
    } finally {
      setIsLoading(false);
      setGenerationProgress(null);
    }
  };

  const handleGenerateFullChaosClick = async () => {
    if (generationQueue.length > 0) {
      await runBatchGeneration(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    setOriginalSkill(null);
    setCurrentSkill(null);
    setGenerationProgress([]);
    setBatchProgressMessage("GERANDO CAOS TOTAL...");

    const progressCallback = (update: GenerationStep) => {
        setGenerationProgress(prev => [...(prev || []), update]);
    };

    try {
      const typeToGenerate = forcedType === 'Aleatório' ? undefined : forcedType;
      const cat1 = forcedCategory1 === 'Aleatório' ? undefined : forcedCategory1;
      const cat2 = forcedCategory2 === 'Aleatório' ? undefined : forcedCategory2;

      // Generate normal skill
      const newSkill = await generateNewSkill(
        progressCallback, 
        typeToGenerate, 
        forcedClass, 
        forceBizarre, 
        cat1, 
        cat2, 
        useCanon, 
        forcedMagnitude === 'Aleatório' ? null : forcedMagnitude,
        useDegeneration ? degenerationLevel : undefined
      );
      addHistoryEntry(newSkill);
      
      // Immediately generate insane version
      setGenerationProgress(null); // Clear progress for insanity animation
      const insaneSkill = await generateInsaneVersion(newSkill, useDegeneration ? degenerationLevel : undefined);
      updateHistoryEntryWithInsane(newSkill.id, insaneSkill);

      setCurrentSkill(insaneSkill);
      setOriginalSkill(newSkill);
      setViewingInsane(true);

    } catch (err) {
      console.error(err);
      setError("Falha ao gerar o caos total. A API pode estar indisponível.");
    } finally {
      setIsLoading(false);
      setGenerationProgress(null);
      setBatchProgressMessage(null);
    }
  };
  
  const handleInsanityClick = async () => {
    if (!currentSkill) return;
    setIsLoading(true);
    setError(null);
    try {
      const originalForHistory = currentSkill;
      setOriginalSkill(currentSkill);
      const insaneSkill = await generateInsaneVersion(currentSkill, useDegeneration ? degenerationLevel : undefined);
      setCurrentSkill(insaneSkill);
      setViewingInsane(true);
      updateHistoryEntryWithInsane(originalForHistory.id, insaneSkill);
    } catch (err) {
      console.error(err);
      setError("A loucura se recusou a se manifestar. A API pode ter resistido. Verifique o console.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSkillFromHistory = (entry: HistoryEntry) => {
    setCurrentSkill(entry.insane || entry.original);
    setOriginalSkill(entry.insane ? entry.original : null);
    setViewingInsane(!!entry.insane);
    closeHistoryPanel();
  };

  const handleAddToQueue = () => {
    setGenerationQueue(prev => [...prev, { cat1: queueCategory1, cat2: queueCategory2 }]);
  };

  const handleRemoveFromQueue = (indexToRemove: number) => {
    setGenerationQueue(prev => prev.filter((_, index) => index !== indexToRemove));
  };


  const displayedSkill = (originalSkill && !viewingInsane) ? originalSkill : currentSkill;

  const controlButtonBase = "px-3 py-1 text-xs font-mono bg-chaos-surface border rounded-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors";
  const activeControl = "border-chaos-accent text-chaos-accent";
  const inactiveControl = "border-chaos-muted hover:border-chaos-accent hover:text-chaos-accent";
  
  const tabButtonBase = "px-4 py-2 text-sm font-mono transition-colors";
  const activeTabClass = "bg-chaos-surface border-t border-x border-chaos-muted rounded-t-md text-chaos-text";
  const inactiveTabClass = "text-chaos-subtext hover:text-chaos-accent";

  return (
    <div className="min-h-screen bg-chaos-bg flex flex-col items-center p-4 sm:p-8 font-sans">
       <ReferenceModal isOpen={isReferenceOpen} onClose={() => setIsReferenceOpen(false)} />
       <HowItWorksModal isOpen={isHowItWorksOpen} onClose={() => setIsHowItWorksOpen(false)} />
       <HistoryPanel 
        isOpen={isHistoryOpen}
        onClose={closeHistoryPanel}
        history={skillHistory}
        onSelectSkill={handleSelectSkillFromHistory}
      />
      <header className="w-full max-w-4xl text-center mb-8">
        <h1 className="text-4xl sm:text-6xl font-bold text-chaos-text tracking-wider uppercase font-mono glitch-text" data-text={headerText}>
          {headerText}
        </h1>
        <p className="text-lg text-chaos-subtext mt-2 font-mono">_DESCONSTRUÇÃO_V2:DESORDEM</p>
         <div className="flex justify-center items-center gap-6 mt-4">
            <button onClick={() => setIsHowItWorksOpen(true)} className="inline-flex items-center gap-2 text-chaos-subtext hover:text-chaos-accent transition-colors duration-200">
              <QuestionMarkIcon />
              <span>[Como Funciona]</span>
            </button>
            <button onClick={() => setIsReferenceOpen(true)} className="inline-flex items-center gap-2 text-chaos-subtext hover:text-chaos-accent transition-colors duration-200">
              <BookIcon />
              <span>[Glossário]</span>
            </button>
            <button onClick={openHistoryPanel} className="inline-flex items-center gap-2 text-chaos-subtext hover:text-chaos-accent transition-colors duration-200">
              <HistoryIcon />
              <span>[Histórico]</span>
            </button>
        </div>
      </header>

      <main className="w-full max-w-4xl flex flex-col items-center">
        <div className="w-full max-w-sm mb-4 space-y-2">
          <Button onClick={handleGenerateClick} disabled={isLoading}>
            {isLoading ? (batchProgressMessage || 'CONVERSANDO COM O VAZIO...') : '> INVOCAR EFEITO CAÓTICO'}
          </Button>
          <Button onClick={handleGenerateFullChaosClick} disabled={isLoading}>
            {isLoading ? (batchProgressMessage || 'DESINTEGRANDO REALIDADE...') : '> INSTABILIDADE MÁXIMA (CAOS TOTAL)'}
          </Button>
        </div>
        <div className="w-full max-w-xl mb-4 p-3 bg-chaos-surface/50 border border-chaos-muted/50 rounded-md">
           <div className="border-b border-chaos-muted/50 mb-4">
              <nav className="-mb-px flex gap-4" aria-label="Tabs">
                <button onClick={() => setActiveTab('custom')} className={`${tabButtonBase} ${activeTab === 'custom' ? activeTabClass : inactiveTabClass}`}>Geração Customizada</button>
                <button onClick={() => setActiveTab('batch')} className={`${tabButtonBase} ${activeTab === 'batch' ? activeTabClass : inactiveTabClass}`}>
                  Geração em Lote {generationQueue.length > 0 && `(${generationQueue.length})`}
                </button>
              </nav>
            </div>
            {activeTab === 'custom' && (
               <div className="space-y-4">
                 <div>
                    <p className="text-xs text-chaos-subtext font-mono mb-2 text-center">// Forçar Tipo</p>
                    <div className="flex justify-center gap-2 flex-wrap">
                        {(['Aleatório', 'Habilidade', 'Criatura', 'Estrutura', 'Ferramenta', 'Fenômeno'] as const).map(type => (
                          <button key={type} onClick={() => setForcedType(type)} disabled={isLoading} className={`${controlButtonBase} ${forcedType === type ? activeControl : inactiveControl}`}>{type}</button>
                        ))}
                    </div>
                 </div>
                 <div>
                    <p className="text-xs text-chaos-subtext font-mono mb-2 text-center">// Forçar Classe</p>
                    <div className="flex justify-center gap-2 flex-wrap">
                        <button onClick={() => setForcedClass(null)} disabled={isLoading} className={`${controlButtonBase} ${!forcedClass ? activeControl : inactiveControl}`}>Auto</button>
                        {[1, 2, 3, 4, 5].map(c => (
                            <button key={c} onClick={() => setForcedClass(c)} disabled={isLoading} className={`${controlButtonBase} ${forcedClass === c ? activeControl : inactiveControl}`}>{c}</button>
                        ))}
                    </div>
                 </div>
                  <div>
                    <p className="text-xs text-chaos-subtext font-mono mb-2 text-center">// Forçar Magnitude do Caos</p>
                     <div className="flex justify-center gap-2 flex-wrap mb-4">
                         {(['Aleatório', 'Pouco Caótico', 'Muito Caótico'] as const).map(mag => (
                           <button key={mag} onClick={() => setForcedMagnitude(mag)} disabled={isLoading} className={`${controlButtonBase} ${forcedMagnitude === mag ? activeControl : inactiveControl}`}>{mag}</button>
                         ))}
                     </div>
                  </div>
                  <div>
                     <p className="text-xs text-chaos-subtext font-mono mb-2 text-center">// Forçar Palavras-Chave (Dicionário)</p>
                    <div className="flex flex-col sm:flex-row justify-center gap-2">
                      <input
                        type="text"
                        list="category-suggestions"
                        value={forcedCategory1 === 'Aleatório' ? '' : forcedCategory1}
                        onChange={(e) => setForcedCategory1(e.target.value.trim() || 'Aleatório')}
                        placeholder="Palavra 1 (Ex: fogo, morte, etc)"
                        disabled={isLoading}
                        className={`${controlButtonBase} ${forcedCategory1 !== 'Aleatório' ? activeControl : inactiveControl} w-full sm:w-1/2 text-center py-2 bg-chaos-surface rounded-md border border-chaos-muted`}
                      />
                      <input
                        type="text"
                        list="category-suggestions"
                        value={forcedCategory2 === 'Aleatório' ? '' : forcedCategory2}
                        onChange={(e) => setForcedCategory2(e.target.value.trim() || 'Aleatório')}
                        placeholder="Palavra 2 (Ex: tempo, espelho, etc)"
                        disabled={isLoading}
                        className={`${controlButtonBase} ${forcedCategory2 !== 'Aleatório' ? activeControl : inactiveControl} w-full sm:w-1/2 text-center py-2 bg-chaos-surface rounded-md border border-chaos-muted`}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <input 
                        type="checkbox" 
                        id="use-degeneration" 
                        checked={useDegeneration}
                        onChange={(e) => setUseDegeneration(e.target.checked)}
                        className="h-4 w-4 rounded bg-chaos-surface border-chaos-muted text-chaos-accent focus:ring-chaos-accent disabled:opacity-50"
                        disabled={isLoading}
                      />
                      <label htmlFor="use-degeneration" className="text-xs text-chaos-subtext font-mono cursor-pointer select-none">
                        // Influenciar pelo Estado Mental / Aura de Caos (Opcional)
                      </label>
                    </div>
                    {useDegeneration && (
                      <div className="space-y-2 px-4 py-2 bg-chaos-surface/20 border border-chaos-muted/20 rounded-md transition-all duration-200">
                        <div className="flex flex-col sm:flex-row justify-between items-center text-xs font-mono gap-1">
                          <span className="text-chaos-subtext text-[10px]">Sobriedade</span>
                          <span className="font-bold uppercase tracking-wider text-[11px] text-center transition-colors duration-200" style={{
                            color: degenerationLevel === 1 ? '#818cf8' :
                                   degenerationLevel === 2 ? '#a855f7' :
                                   degenerationLevel === 3 ? '#ec4899' :
                                   degenerationLevel === 4 ? '#f43f5e' : '#ef4444'
                          }}>
                            {degenerationLevel === 1 && "∞ Nível 1: Sobriedade e Foco Frio"}
                            {degenerationLevel === 2 && "∞ Nível 2: Cigarros e Autodestruição"}
                            {degenerationLevel === 3 && "∞ Nível 3: Abuso de Substâncias e Cinismo"}
                            {degenerationLevel === 4 && "∞ Nível 4: Gatilho Celine (Ecos da Perda)"}
                            {degenerationLevel === 5 && "∞ Nível 5: Colapso do Livre-Arbítrio"}
                          </span>
                          <span className="text-chaos-subtext text-[10px]">Caos Total</span>
                        </div>
                        <input 
                          type="range" 
                          min="1" 
                          max="5" 
                          step="1"
                          value={degenerationLevel}
                          onChange={(e) => setDegenerationLevel(parseInt(e.target.value))}
                          disabled={isLoading}
                          className="w-full h-1 bg-chaos-muted rounded-lg appearance-none cursor-pointer accent-chaos-accent"
                        />
                      </div>
                    )}
                  </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
                  <div className="flex items-center justify-center gap-2">
                    <input 
                      type="checkbox" 
                      id="bizarre-creation" 
                      checked={forceBizarre}
                      onChange={(e) => setForceBizarre(e.target.checked)}
                      className="h-4 w-4 rounded bg-chaos-surface border-chaos-muted text-chaos-accent focus:ring-chaos-accent disabled:opacity-50"
                      disabled={isLoading}
                    />
                    <label htmlFor="bizarre-creation" className="text-sm font-mono text-chaos-subtext">Forçar criação bizarra</label>
                  </div>
                   <div className="flex items-center justify-center gap-2">
                    <input 
                      type="checkbox" 
                      id="canon-creation" 
                      checked={useCanon}
                      onChange={(e) => setUseCanon(e.target.checked)}
                      className="h-4 w-4 rounded bg-chaos-surface border-chaos-muted text-chaos-accent focus:ring-chaos-accent disabled:opacity-50"
                      disabled={isLoading}
                    />
                    <label htmlFor="canon-creation" className="text-sm font-mono text-chaos-subtext">Geração Canônica</label>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'batch' && (
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-chaos-subtext font-mono mb-2 text-center">// Adicionar Par de Palavras à Fila de Geração</p>
                  <div className="flex flex-col sm:flex-row items-center gap-2">
                    <input
                      type="text"
                      list="category-suggestions"
                      value={queueCategory1 === 'Aleatório' ? '' : queueCategory1}
                      onChange={(e) => setQueueCategory1(e.target.value.trim() || 'Aleatório')}
                      placeholder="Palavra 1 (Ex: vácuo)"
                      disabled={isLoading}
                      className={`${controlButtonBase} w-full text-center py-2 bg-chaos-surface border rounded-md`}
                    />
                    <span className="text-chaos-subtext font-mono">+</span>
                    <input
                      type="text"
                      list="category-suggestions"
                      value={queueCategory2 === 'Aleatório' ? '' : queueCategory2}
                      onChange={(e) => setQueueCategory2(e.target.value.trim() || 'Aleatório')}
                      placeholder="Palavra 2 (Ex: som)"
                      disabled={isLoading}
                      className={`${controlButtonBase} w-full text-center py-2 bg-chaos-surface border rounded-md`}
                    />
                     <button onClick={handleAddToQueue} disabled={isLoading} className={`${controlButtonBase} ${activeControl} w-full sm:w-auto`}>Adicionar</button>
                  </div>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                  {generationQueue.map((item, index) => (
                    <div key={index} className="flex items-center justify-between bg-chaos-bg/50 p-2 rounded-md text-sm">
                      <span className="font-mono text-chaos-text capitalize">{item.cat1} + {item.cat2}</span>
                      <button onClick={() => handleRemoveFromQueue(index)} disabled={isLoading} className="text-red-500 hover:text-red-400 font-bold px-2">X</button>
                    </div>
                  ))}
                  {generationQueue.length === 0 && <p className="text-center text-chaos-subtext text-xs font-mono py-4">// A fila de geração está vazia.</p>}
                </div>
                {generationQueue.length > 0 && (
                  <div className="pt-2 flex flex-col sm:flex-row gap-2">
                    <button
                      onClick={() => runBatchGeneration(false)}
                      disabled={isLoading}
                      className="flex-1 py-2 rounded-md font-mono text-xs bg-cyan-950/40 border border-cyan-500/50 text-cyan-400 hover:bg-cyan-900/30 transition-all font-bold"
                    >
                      &gt; DISPARAR LOTE DE EFEITOS
                    </button>
                    <button
                      onClick={() => runBatchGeneration(true)}
                      disabled={isLoading}
                      className="flex-1 py-2 rounded-md font-mono text-xs bg-purple-950/40 border border-purple-500/50 text-purple-400 hover:bg-purple-900/30 transition-all font-bold"
                    >
                      &gt; DISPARAR LOTE (CAOS INSANO)
                    </button>
                  </div>
                )}
              </div>
            )}
            <datalist id="category-suggestions">
              {CATEGORIES.filter(cat => cat !== 'aleatório').map(cat => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
        </div>
        
        {currentSkill && !originalSkill && !isLoading && (
          <div className="w-full max-w-sm mb-8">
             <Button onClick={handleInsanityClick} disabled={isLoading}>
                {isLoading ? 'CORROMPENDO_REALIDADE...' : '> ABRAÇAR A LOUCURA'}
              </Button>
          </div>
        )}
        
        {originalSkill && !isLoading && (
          <div className="w-full max-w-xl flex justify-center mb-4">
            <div className="inline-flex rounded-md shadow-sm bg-chaos-surface border border-chaos-muted" role="group">
              <button
                type="button"
                onClick={() => setViewingInsane(false)}
                className={`px-4 py-2 text-sm font-medium font-mono rounded-l-lg flex items-center gap-2 transition-colors ${!viewingInsane ? 'bg-chaos-accent text-chaos-surface' : 'hover:bg-chaos-muted/50'}`}
              >
                <EyeIcon />
                VISÃO NORMAL
              </button>
              <button
                type="button"
                onClick={() => setViewingInsane(true)}
                className={`px-4 py-2 text-sm font-medium font-mono rounded-r-lg flex items-center gap-2 transition-colors ${viewingInsane ? 'bg-chaos-accent text-chaos-surface' : 'hover:bg-chaos-muted/50'}`}
              >
                <EyeOffIcon />
                VISÃO INSANA
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-900/50 border border-red-700 text-white px-4 py-3 rounded-md relative w-full max-w-xl font-mono" role="alert">
            <strong className="font-bold">&gt; ERRO_DE_SISTEMA!</strong>
            <span className="block sm:inline ml-2">{error}</span>
          </div>
        )}

        {isLoading && generationProgress && !batchProgressMessage &&(
          <LoadingAnimation progress={generationProgress} />
        )}
        
        {isLoading && !generationProgress && (
          <InsanityLoadingAnimation />
        )}

        {displayedSkill && !isLoading &&(
          <div className="w-full transition-opacity duration-700 ease-in-out">
            <SkillCard ref={cardRef} skill={displayedSkill} />
          </div>
        )}
         {!currentSkill && !isLoading && !error && (
           <div className="text-left p-6 bg-chaos-surface rounded-md w-full max-w-xl shadow-lg mt-4 border border-chaos-muted/50 font-mono">
            <p className="text-lg font-bold text-chaos-text">&gt; INICIALIZANDO_SISTEMA</p>
            <p className="mt-2 text-chaos-subtext">// Use os botões acima para forjar uma nova criação a partir da quebra de causalidade.</p>
          </div>
        )}
      </main>

       <footer className="w-full max-w-4xl mt-12 text-center text-chaos-muted/60 font-mono text-sm">
        <p>Criado com React, TailwindCSS e Gemini API.</p>
        <a href="https://github.com/aieduard" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-chaos-accent transition-colors mt-2">
          <GithubIcon />
          <span>aieduard</span>
        </a>
      </footer>
    </div>
  );
};

export default App;