/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import SavedSkillsList from './components/SavedSkillsList';
import SkillForm from './components/SkillForm';
import SkillVisualCard from './components/SkillVisualCard';
import ClassReferenceTable from './components/ClassReferenceTable';
import AiSkillPlayground from './components/AiSkillPlayground';
import { Skill } from './types';
import { getDefaultSkill, generateRandomId } from './utils';
import { Swords, ShieldAlert, Sparkles, BookOpen, Layers, CheckCircle, Info, AlertTriangle } from 'lucide-react';

export default function App() {
  // Main view system: manual form builder or generative AI playground
  const [mainView, setMainView] = useState<'manual' | 'ai_generator'>('manual');

  // Custom visual notification/toast system
  const [notification, setNotification] = useState<{
    message: string;
    type: 'success' | 'info' | 'error';
  } | null>(null);

  // Load saved skills from localStorage or populate with high quality examples
  const [savedSkills, setSavedSkills] = useState<Skill[]>(() => {
    const local = localStorage.getItem('rpg_skills_saved');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Defensively filter to only include valid Skill objects
          const valid = parsed.filter(
            (s) => s && typeof s === 'object' && typeof s.id === 'string' && typeof s.name === 'string'
          );
          if (valid.length > 0) return valid;
        }
      } catch (e) {}
    }
    // High-quality defaults
    const s1 = getDefaultSkill();
    s1.id = generateRandomId();
    s1.name = "Impacto Sísmico";
    s1.description = "O herói golpeia o solo rachando a terra em um raio de área, projetando fragmentos esmagadores.";
    s1.classLevel = 2;
    s1.hasDamage = true;
    s1.damageValueType = "max"; // Class 2 damage max is 14
    s1.damageRollFormula = "2d6 + 2";
    s1.rangeType = "area"; // area range: Class 2 is 5m
    s1.charClass = "Lutador";
    s1.mainAttribute = "Força";
    s1.attributeValue = 12;
    s1.allocatedPe = 7;

    const s2 = getDefaultSkill();
    s2.id = generateRandomId();
    s2.name = "Poeira de Cura";
    s2.description = "Prepara uma névoa fluorescente que se espalha para regenerar a energia vital dos combatentes.";
    s2.classLevel = 1;
    s2.hasDamage = false;
    s2.hasHealing = true;
    s2.healingValueType = "mid"; // Class 1 healing is 2-4
    s2.healingRollFormula = "1d4";
    s2.allocatedPe = 1;

    const s3 = getDefaultSkill();
    s3.id = generateRandomId();
    s3.name = "Muralha Glacial";
    s3.description = "Ergue uma imponente barreira de gelo sólido das profundezas da terra para proteger seus aliados, emitindo uma aura fria irritante.";
    s3.classLevel = 2;
    s3.isStructure = true;
    s3.structureType = "artificial";
    s3.structureCategory = "medium";
    s3.structureSize = 6;
    s3.hasStructurePvBonus = true;
    s3.structurePvBonusValueType = "max";
    s3.structurePvBonusExtrapolatedValue = 16;
    s3.structurePvBonusRollFormula = "2d6+4";
    s3.structureEffects = ["Oponentes adjacentes à muralha têm desvantagem em testes de destreza"];
    s3.charClass = "Outro";
    s3.mainAttribute = "Inteligência";
    s3.attributeValue = 14;
    s3.allocatedPe = 7;

    return [s1, s2, s3];
  });

  // Keep track of the active skill being edited
  const [currentSkill, setCurrentSkill] = useState<Skill>(() => {
    return savedSkills[0] || getDefaultSkill();
  });

  // Helper to trigger safe in-app notification toasts
  const showNotification = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setNotification({ message, type });
  };

  // Automatically dismiss notifications after 4 seconds
  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => {
        setNotification(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  // Sync savedSkills list in localStorage smoothly without sandbox block crashes
  useEffect(() => {
    try {
      localStorage.setItem('rpg_skills_saved', JSON.stringify(savedSkills));
    } catch (e) {
      console.warn("Acesso ao localStorage restrito/bloqueado pelo navegador/iframe:", e);
    }
  }, [savedSkills]);

  // Handle updates to the currently drafted skill
  const handleUpdateSkill = (updatedFields: Partial<Skill>) => {
    setCurrentSkill((prev) => {
      const merged = { ...prev, ...updatedFields };
      // Proactively update in-list live sync as well to maintain a smooth real-time saving experience
      setSavedSkills((prevList) =>
        prevList.map((item) => (item.id === prev.id ? merged : item))
      );
      return merged;
    });
  };

  // Select another skill from the card deck
  const handleSelectSkill = (selected: Skill) => {
    setCurrentSkill(selected);
    // Switch view to manual editor automatically to view detail
    setMainView('manual');
  };

  // Delete a skill entirely
  const handleDeleteSkill = (id: string) => {
    setSavedSkills((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      // If we deleted the active one, load the next or a fresh one
      if (currentSkill.id === id) {
        if (filtered.length > 0) {
          setCurrentSkill(filtered[0]);
        } else {
          setCurrentSkill(getDefaultSkill());
        }
      }
      return filtered;
    });
    showNotification("Habilidade removida do Grimório com sucesso.", "info");
  };

  // Duplicates a skill
  const handleCloneSkill = (target: Skill) => {
    const duplicated: Skill = {
      ...target,
      id: generateRandomId(),
      name: `${target.name} (Cópia)`,
      createdAt: Date.now()
    };
    setSavedSkills((prev) => [duplicated, ...prev]);
    setCurrentSkill(duplicated);
    showNotification(`Habilidade "${target.name}" clonada com sucesso!`, 'success');
  };

  // Inserts a clean empty slate template
  const handleNewSkill = () => {
    const fresh = getDefaultSkill();
    fresh.id = generateRandomId();
    fresh.name = "Nova Habilidade";
    fresh.description = "Descreva visualmente como a habilidade atua...";
    fresh.createdAt = Date.now();
    
    // Update active and explicitly prepend/save it to lists so it exists
    setSavedSkills((prev) => [fresh, ...prev]);
    setCurrentSkill(fresh);
    setMainView('manual');
    showNotification("Nova habilidade criada e adicionada ao grimório.", "success");
  };

  // Explicit save action (re-checks or inserts if new)
  const handleSaveSkill = (skillToSave?: any) => {
    // Thoroughly validate if skillToSave belongs to the Skill interface to dodge clicked event objects
    const isRealSkill = skillToSave && 
                        typeof skillToSave === 'object' && 
                        typeof skillToSave.id === 'string' &&
                        'classLevel' in skillToSave &&
                        'name' in skillToSave;

    const finalSkill = isRealSkill ? skillToSave : currentSkill;

    setSavedSkills((prevList) => {
      const exists = prevList.some((s) => s.id === finalSkill.id);
      if (exists) {
        // Already updated on live sync, so just return
        return prevList.map((s) => (s.id === finalSkill.id ? finalSkill : s));
      } else {
        // Add as a new entry
        return [finalSkill, ...prevList];
      }
    });
    
    // Ensure active is set to this saved item
    setCurrentSkill(finalSkill);

    showNotification(`Habilidade "${finalSkill.name || 'Sem nome'}" foi guardada no seu Grimório com sucesso!`, 'success');
  };

  // Action helper when receiving skill structure from AI playground
  const handleLoadFromAiPlayground = (skill: Skill) => {
    setCurrentSkill(skill);
    // Add to list as well
    setSavedSkills((prevList) => {
      const exists = prevList.some((s) => s.id === skill.id);
      if (exists) return prevList;
      return [skill, ...prevList];
    });
    setMainView('manual');
    showNotification(`Habilidade "${skill.name}" carregada no Forjador Manual!`, 'success');
  };

  // Overwrites deck with JSON bulk list
  const handleImportSkills = (importedList: Skill[]) => {
    // Generate fresh ids for imported skills if needed, or maintain
    const processed = importedList.map(item => ({
      ...item,
      id: item.id || generateRandomId(),
      createdAt: item.createdAt || Date.now()
    }));
    setSavedSkills((prev) => [...processed, ...prev]);
    if (processed.length > 0) {
      setCurrentSkill(processed[0]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950">
      
      {/* HEADER SECTION */}
      <header className="border-b border-slate-850/70 bg-slate-900/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-5 md:py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 text-center md:text-left">
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl shadow-inner text-amber-500">
              <Swords className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl text-slate-50 tracking-tight flex items-center gap-2 justify-center md:justify-start">
                Calculadora de Skills <span className="text-amber-500 text-xs px-2.5 py-0.5 bg-amber-500/10 border border-amber-500/25 rounded-md font-sans">v1.2</span>
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Forje e organize habilidades com cálculo dinâmico de PE seguindo as diretrizes oficiais do sistema.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 bg-slate-900 px-4 py-2 rounded-xl border border-slate-800">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-slate-300 font-medium">Auto-Salvamento Habilitado</span>
          </div>
        </div>
      </header>

      {/* WORKSPACE AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 md:py-8 relative">
        
        {/* COLLAPSIBLE REFERENCE GUIDE TABLE */}
        <ClassReferenceTable />

        {/* VIEW NAVIGATION TABS */}
        <div className="flex border-b border-slate-800/80 mb-6 gap-2">
          <button
            onClick={() => setMainView('manual')}
            className={`flex items-center gap-2 px-5 py-3 text-xs md:text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
              mainView === 'manual'
                ? 'border-amber-500 text-amber-500 bg-amber-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Swords className="w-4 h-4 text-amber-500" /> Forjador Manual
          </button>
          
          <button
            onClick={() => setMainView('ai_generator')}
            className={`flex items-center gap-2 px-5 py-3 text-xs md:text-sm font-bold tracking-wide transition-all border-b-2 cursor-pointer ${
              mainView === 'ai_generator'
                ? 'border-indigo-500 text-indigo-450 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-indigo-400/75'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-400" /> Decompor via I.A. 🤖
          </button>
        </div>

        {/* FLOATING TOAST NOTIFICATION CONTAINER */}
        {notification && (
          <div className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-amber-500/30 text-amber-100 px-5 py-4 rounded-xl shadow-2xl flex items-center gap-3 animate-pulse backdrop-blur-md max-w-xs transition-all pointer-events-auto">
            <CheckCircle className="w-5 h-5 text-amber-500 shrink-0" />
            <div className="flex flex-col">
              <span className="text-[11px] font-bold text-slate-200">Grimório RPG</span>
              <p className="text-[10px] text-slate-400 leading-snug">{notification.message}</p>
            </div>
            <button 
              onClick={() => setNotification(null)}
              className="text-slate-500 hover:text-slate-300 ml-auto font-bold text-xs pl-2 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* COLUMN 1: SAVED LIST & ARCHIVES (span 3 out of 12) */}
          <div className="lg:col-span-3 lg:h-[calc(100vh-180px)] lg:sticky lg:top-6">
            <SavedSkillsList
              savedSkills={savedSkills}
              currentSkill={currentSkill}
              onSelectSkill={handleSelectSkill}
              onDeleteSkill={handleDeleteSkill}
              onCloneSkill={handleCloneSkill}
              onNewSkill={handleNewSkill}
              onImportSkills={handleImportSkills}
              onNotify={showNotification}
            />
          </div>

          {/* COLUMN 2/3: MAIN BUILDER SCREEN (span 9 out of 12) */}
          <div className="lg:col-span-9">
            {mainView === 'manual' ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* BUILD EDITOR (Form inputs, span 7 of 9) */}
                <div className="md:col-span-7">
                  <div className="border border-slate-850 bg-slate-900/20 p-4 rounded-xl mb-4 flex items-center gap-3">
                    <Layers className="w-5 h-5 text-indigo-400 shrink-0" />
                    <p className="text-xs text-indigo-200/85 leading-normal">
                      Modifique a classe, as condições e os dados desejados da sua habilidade e observe as alterações de PE atualizarem no card ao lado na velocidade da luz.
                    </p>
                  </div>

                  <SkillForm
                    skill={currentSkill}
                    onUpdateSkill={handleUpdateSkill}
                    onSaveSkill={handleSaveSkill}
                  />
                </div>

                {/* LIVE PREVIEW & COST PARTITION (Card display, span 5 of 9) */}
                <div className="md:col-span-5">
                  <SkillVisualCard
                    skill={currentSkill}
                    onUpdateSkill={handleUpdateSkill}
                  />
                </div>
              </div>
            ) : (
              <AiSkillPlayground
                onSaveSkillToGrimoire={handleSaveSkill}
                onSendToManualBuilder={handleLoadFromAiPlayground}
                onNotify={showNotification}
              />
            )}
          </div>

        </div>
      </main>

      {/* FOOTER METADATA */}
      <footer className="border-t border-slate-900 bg-slate-950 py-5 mt-10">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-3.5">
          <div className="flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-zinc-600" />
            <span>Ferramenta criada para simplificar o cálculo de PE em mesas de RPG autorais.</span>
          </div>
          <div>
            <span>Calculadora de Skills &copy; {new Date().getFullYear()} — Licença Apache-2.0.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
