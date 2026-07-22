/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Skill, CLASSES_MASTER_DATA } from '../types';
import { calculateSkillCost } from '../utils';
import { Search, Plus, Trash2, Copy, FileUp, FileDown, BookOpen, AlertCircle, Sparkles } from 'lucide-react';

interface SavedSkillsListProps {
  savedSkills: Skill[];
  currentSkill: Skill;
  onSelectSkill: (skill: Skill) => void;
  onDeleteSkill: (id: string) => void;
  onCloneSkill: (skill: Skill) => void;
  onNewSkill: () => void;
  onImportSkills: (skills: Skill[]) => void;
  onNotify: (message: string, type: 'success' | 'info' | 'error') => void;
}

export default function SavedSkillsList({
  savedSkills,
  currentSkill,
  onSelectSkill,
  onDeleteSkill,
  onCloneSkill,
  onNewSkill,
  onImportSkills,
  onNotify,
}: SavedSkillsListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState<number | 'all'>('all');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter skills
  const filteredSkills = savedSkills.filter((s) => {
    const matchesSearch =
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesClass = classFilter === 'all' || s.classLevel === classFilter;
    return matchesSearch && matchesClass;
  });

  // Export to JSON file
  const handleExport = () => {
    if (savedSkills.length === 0) {
      onNotify('Nenhuma habilidade salva para exportar.', 'error');
      return;
    }
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(savedSkills, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'habilidades_rpg_calculadas.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import from JSON file
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target.result as string);
        if (Array.isArray(imported)) {
          // Validate import format minimally
          const validSkills = imported.filter((s) => s && typeof s.name === 'string' && s.id);
          if (validSkills.length > 0) {
            onImportSkills(validSkills);
            onNotify(`${validSkills.length} habilidades importadas com sucesso!`, 'success');
          } else {
            onNotify('Não foram encontradas habilidades válidas no arquivo.', 'error');
          }
        } else {
          onNotify('Formato inválido. O arquivo deve conter uma lista (array) de habilidades.', 'error');
        }
      } catch (err) {
        onNotify('Falha ao ler o arquivo JSON. Certifique-se de que é um JSON válido.', 'error');
      }
    };
    reader.readAsText(file);
    // Reset file input
    e.target.value = '';
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full min-h-[500px]">
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-amber-500" />
          <h2 className="font-bold text-slate-100 text-lg tracking-tight">Grimório de Skills</h2>
        </div>
        <button
          onClick={() => onNewSkill()}
          className="flex items-center gap-1 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 stroke-[3px]" /> Novo
        </button>
      </div>

      {/* Control Actions (Import/Export) */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <button
          onClick={handleExport}
          className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs py-2 rounded-lg border border-slate-700 transition-colors cursor-pointer"
          title="Salvar grimório completo como arquivo local"
        >
          <FileDown className="w-3.5 h-3.5 text-amber-500" />
          Exportar JSON
        </button>
        <button
          onClick={handleImportClick}
          className="flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs py-2 rounded-lg border border-slate-700 transition-colors cursor-pointer"
          title="Importar grimório a partir de arquivo local"
        >
          <FileUp className="w-3.5 h-3.5 text-sky-500" />
          Importar JSON
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".json"
          className="hidden"
        />
      </div>

      {/* Search and Filters */}
      <div className="space-y-2 mb-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar habilidade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-9 pr-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition-colors"
          />
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
        </div>

        {/* Class level filter tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1 max-w-full">
          <button
            onClick={() => setClassFilter('all')}
            className={`px-2.5 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              classFilter === 'all'
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                : 'text-slate-400 hover:bg-slate-800 border border-transparent'
            }`}
          >
            Todas
          </button>
          {[1, 2, 3, 4, 5].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setClassFilter(lvl)}
              className={`px-2 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                classFilter === lvl
                  ? lvl === 5
                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                    : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'text-slate-400 hover:bg-slate-800 border border-transparent'
              }`}
            >
              Cl. {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Skills list scroll pane */}
      <div className="flex-1 overflow-y-auto max-h-[380px] pr-1 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800">
        {filteredSkills.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-6 text-center text-slate-500 bg-slate-950/40 rounded-xl border border-slate-800/40 border-dashed h-40">
            <AlertCircle className="w-6 h-6 text-slate-650 mb-2" />
            <p className="text-xs">Nenhuma habilidade neste grimório.</p>
            {searchTerm || classFilter !== 'all' ? (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setClassFilter('all');
                }}
                className="text-amber-500 text-[10px] mt-1.5 underline hover:text-amber-400"
              >
                Limpar filtros
              </button>
            ) : (
              <span className="text-[10px] text-slate-600 mt-1">Clique em 'Novo' acima para criar uma!</span>
            )}
          </div>
        ) : (
          filteredSkills.map((skill) => {
            const costObj = calculateSkillCost(skill);
            const isSelected = skill.id === currentSkill.id;
            const isCl5 = skill.classLevel === 5;
            
            return (
              <div
                key={skill.id}
                onClick={() => onSelectSkill(skill)}
                className={`group p-3 rounded-xl border transition-all cursor-pointer text-left relative overflow-hidden ${
                  isSelected
                    ? 'bg-gradient-to-r from-slate-850 to-slate-900 border-amber-500/50 shadow-md ring-1 ring-amber-500/20'
                    : 'bg-slate-950/65 border-slate-850 hover:bg-slate-850/45 hover:border-slate-800'
                }`}
              >
                {/* Visual left colored marker */}
                <div
                  className={`absolute left-0 top-0 bottom-0 w-1 ${
                    isCl5 ? 'bg-rose-500' : 'bg-amber-500'
                  }`}
                />

                <div className="pl-1.5">
                  <div className="flex items-start justify-between gap-1.5 mb-1.5">
                    <h3 className="font-bold text-xs text-slate-100 group-hover:text-amber-400 transition-colors truncate">
                      {skill.name || <em className="text-slate-600 font-normal">Habilidade sem nome</em>}
                    </h3>
                    <div className="flex gap-1 shrink-0">
                      {/* Cost design badge */}
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                        isCl5 ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {costObj.finalClampedTotal} PE
                      </span>
                    </div>
                  </div>

                  {/* Summary row */}
                  <p className="text-[10px] text-slate-400 line-clamp-1 mb-2">
                    {skill.description || <span className="italic text-slate-600">Sem descrição.</span>}
                  </p>

                  <div className="flex items-center justify-between text-[9px] text-slate-500">
                    <span className="flex items-center gap-1 font-mono uppercase">
                      Cl. {skill.classLevel}
                    </span>
                    <div className="flex gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onCloneSkill(skill);
                        }}
                        className="p-1 hover:bg-slate-850 rounded text-slate-400 hover:text-sky-400 cursor-pointer"
                        title="Duplicar esta habilidade"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Excluir a habilidade "${skill.name || 'sem nome'}"?`)) {
                            onDeleteSkill(skill.id);
                          }
                        }}
                        className="p-1 hover:bg-slate-850 rounded text-slate-400 hover:text-rose-400 cursor-pointer"
                        title="Excluir esta habilidade"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Little summary indicator */}
      <div className="mt-auto border-t border-slate-800 pt-3 text-[10px] text-slate-500 flex justify-between items-center bg-slate-950 -mx-4 -mb-4 px-4 py-2.5 rounded-b-xl">
        <span>Total salvas: <strong>{savedSkills.length} habilidades</strong></span>
        <span className="flex items-center gap-1 text-[9px] text-zinc-500">
          <Sparkles className="w-3 h-3 text-amber-500/70" /> Grimório Local (Persistente)
        </span>
      </div>
    </div>
  );
}
