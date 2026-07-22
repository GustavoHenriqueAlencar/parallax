/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Skill, CLASSES_MASTER_DATA, STRUCTURE_CATEGORIES, SUMMON_CLASSES_MASTER_DATA, SUMMON_SIZES_MASTER_DATA } from '../types';
import { calculateSkillCost, evaluateFormula } from '../utils';
import { 
  Sparkles, Shield, User, HelpCircle, Hammer, Info, Check, Trash2, Plus, 
  ChevronsRight, AlertTriangle, PlayCircle
} from 'lucide-react';

interface SkillFormProps {
  skill: Skill;
  onUpdateSkill: (updated: Partial<Skill>) => void;
  onSaveSkill: () => void;
}

export default function SkillForm({ skill, onUpdateSkill, onSaveSkill }: SkillFormProps) {
  const [customInput, setCustomInput] = useState('');
  const [activeTab, setActiveTab] = useState<'id' | 'funcs' | 'structure' | 'utils' | 'special'>('id');
  const [activeSubTab, setActiveSubTab] = useState<'structure' | 'summon' | 'tool'>('structure');
  const [newSummonFuncInput, setNewSummonFuncInput] = useState('');
  const [useAiDescription, setUseAiDescription] = useState(false);
  const [isImprovingDesc, setIsImprovingDesc] = useState(false);
  const [newEffectInput, setNewEffectInput] = useState('');

  const costBreakdown = calculateSkillCost(skill);
  const classData = CLASSES_MASTER_DATA[skill.classLevel];

  // Helper to upgrade formula input and background sync values
  const handleFormulaChange = (
    prefix: 
      | 'damage' | 'healing' 
      | 'peRecovery' | 'peDamage' 
      | 'psRecovery' | 'psDamage' 
      | 'dmgAmp' | 'tempHp' | 'tempTol' | 'skillAmp' 
      | 'structurePvBonus' | 'structDamage' | 'structHealing' 
      | 'structPeRecovery' | 'structPeDamage' 
      | 'structPsRecovery' | 'structPsDamage'
      | 'structDmgAmp' | 'structTempHp' | 'structTempTol' | 'structSkillAmp',
    formula: string,
    range: { min: number; max: number } | null
  ) => {
    onUpdateSkill({ [`${prefix}RollFormula` as any]: formula });
    if (!range) return;
    const analysis = evaluateFormula(formula, range);
    onUpdateSkill({
      [`${prefix}ValueType` as any]: analysis.type,
      [`${prefix}ExtrapolatedType` as any]: analysis.isDice ? 'dice' : 'fixed',
      [`${prefix}ExtrapolatedValue` as any]: analysis.maxValue,
      [`${prefix}RollFormula` as any]: formula
    } as any);
  };

  const getValidationLabel = (type: 'min' | 'mid' | 'max' | 'extrapolated') => {
    switch (type) {
      case 'min': return 'Mínimo';
      case 'mid': return 'Intermediário';
      case 'max': return 'Máximo';
      case 'extrapolated': return 'Extrapolado';
    }
  };

  // Helper to update deeply in skill state
  const setField = <K extends keyof Skill>(field: K, value: Skill[K]) => {
    onUpdateSkill({ [field]: value });
  };

  const addCustomFunctionality = () => {
    if (!customInput.trim()) return;
    const newList = [...skill.customFunctionalities, customInput.trim()];
    setField('customFunctionalities', newList);
    setCustomInput('');
  };

  const removeCustomFunctionality = (index: number) => {
    const newList = [...skill.customFunctionalities];
    newList.splice(index, 1);
    setField('customFunctionalities', newList);
  };

  // Check if functionalities exceed class guidelines
  const activeFuncsCount = costBreakdown.functionalitiesCount;
  const isFunctionalitiesExceeded = activeFuncsCount > classData.maxFunctionalities;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
      
      {/* TABS SELECTOR */}
      <div className="flex border-b border-slate-800 mb-5 overflow-x-auto gap-1">
        {[
          { id: 'id', label: '1. Identidade e Atributos' },
          { id: 'funcs', label: '2. Funcionalidades (Ações)' },
          { id: 'structure', label: '3. Criações & Invocações' },
          { id: 'utils', label: '4. Alcance e Imobilização' },
          { id: 'special', label: '5. Ativação e Reduções' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-2.5 text-xs font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer -mb-px ${
              activeTab === tab.id
                ? 'border-amber-500 text-amber-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* WARNINGS PANEL */}
      {isFunctionalitiesExceeded && (
        <div className="flex items-start gap-2.5 p-3 rounded-lg border border-amber-500/20 bg-amber-500/5 mb-4 text-amber-400 text-xs leading-relaxed">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" />
          <div>
            <strong>Atenção:</strong> Esta habilidade utiliza <strong>{activeFuncsCount}</strong> de <strong>{classData.maxFunctionalities}</strong> funcionalidades sugeridas para a <strong>Classe {skill.classLevel}</strong>. Ela pode necessitar de autorização especial do Mestre do RPG.
          </div>
        </div>
      )}

      {/* TAB 1: IDENTIDADE E ATRIBUTOS */}
      {activeTab === 'id' && (
        <div className="space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* NAME */}
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Nome da Habilidade</label>
              <input
                type="text"
                placeholder="Ex: Lança de Fogo, Soco Sônico..."
                value={skill.name}
                onChange={(e) => setField('name', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-100 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>

            {/* CLASS SELECTOR */}
            <div>
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Classe da Habilidade (Poder)</label>
              <div className="grid grid-cols-5 gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setField('classLevel', lvl);
                      setField('summonClass', lvl);
                    }}
                    className={`py-2 text-xs font-bold rounded-lg transition-all border cursor-pointer ${
                      skill.classLevel === lvl
                        ? lvl === 5
                          ? 'bg-rose-500 text-slate-950 border-rose-400 font-black scale-105 shadow-md'
                          : 'bg-amber-500 text-slate-950 border-amber-400 font-black scale-105 shadow-md'
                        : 'bg-slate-950 text-slate-450 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* DESCRIPTION */}
          <div>
            <div className="flex justify-between items-center mb-1.5 font-sans">
              <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Descrição / Efeitos Narrativos</label>
              <label className="flex items-center gap-1.5 text-[10px] text-slate-400 hover:text-amber-400 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={useAiDescription}
                  onChange={(e) => setUseAiDescription(e.target.checked)}
                  className="rounded border-slate-800 accent-amber-500 h-3 w-3 cursor-pointer"
                />
                ✨ Melhorar texto com IA
              </label>
            </div>
            
            <div className="relative">
              <textarea
                rows={3}
                placeholder="Descreva visualmente como a habilidade atua..."
                value={skill.description}
                onChange={(e) => setField('description', e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 pr-12 text-xs text-slate-100 focus:outline-none focus:border-amber-500 transition-colors resize-none leading-relaxed"
              />
              
              {useAiDescription && skill.description.trim().length > 0 && (
                <button
                  type="button"
                  disabled={isImprovingDesc}
                  onClick={async () => {
                    if (isImprovingDesc) return;
                    setIsImprovingDesc(true);
                    try {
                      const res = await fetch('/api/ai/improve-description', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ description: skill.description })
                      });
                      const data = await res.json();
                      if (data.text) {
                        setField('description', data.text);
                      } else if (data.error) {
                        alert(`Erro da IA: ${data.error}`);
                      }
                    } catch (err) {
                      alert('Erro de conexão ao servidor de IA.');
                    } finally {
                      setIsImprovingDesc(false);
                    }
                  }}
                  className="absolute bottom-3 right-3 p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-amber-300 transition-all border border-amber-500/20 active:scale-95 cursor-pointer flex items-center justify-center gap-1 text-[9px] font-bold"
                  title="Polir texto com inteligência artificial"
                >
                  {isImprovingDesc ? (
                    <span className="animate-spin inline-block w-3 h-3 border border-amber-400 border-t-transparent rounded-full" />
                  ) : (
                    <>✨ <span>Polir</span></>
                  )}
                </button>
              )}
            </div>
            <p className="text-[9px] text-slate-500 mt-1 leading-normal">
              {useAiDescription 
                ? "Ative a IA de caligrafia! Digite a ideia básica e depois aperte em 'Polir' para deixá-la imersiva."
                : "Mantendo o texto exatamente como foi escrito por você no formato original."}
            </p>
          </div>

          {/* CHARACTER CHARACTERISTICS FOR CD */}
          <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3.5">
            <h4 className="text-xs font-bold text-slate-350 border-b border-slate-900 pb-2 flex items-center gap-2">
              <User className="w-4 h-4 text-amber-500" /> Atributos do Personagem (Cálculo de CD)
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              
              {/* Main character class */}
              <div>
                <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Classe do Personagem</label>
                <select
                  value={skill.charClass}
                  onChange={(e) => setField('charClass', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                >
                  <option value="Lutador">Lutador (Força)</option>
                  <option value="Eficiente">Eficiente (Agilidade)</option>
                  <option value="Mago">Místico (Inteligência)</option>
                  <option value="Outro">Outro (Escolha Livre)</option>
                </select>
              </div>

              {/* Main Attribute used */}
              <div>
                <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Atributo de Vínculo</label>
                <input
                  type="text"
                  placeholder="Ex: Força, Agilidade..."
                  value={skill.mainAttribute}
                  onChange={(e) => setField('mainAttribute', e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                />
              </div>

              {/* Attribute level value */}
              <div>
                <label className="block text-[9px] text-slate-500 uppercase font-semibold mb-1">Valor do Atributo</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={skill.attributeValue}
                  onChange={(e) => setField('attributeValue', parseInt(e.target.value) || 0)}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-slate-200"
                />
              </div>

            </div>

            {/* Custom modifier Override */}
            <div className="flex items-center gap-4 text-xs pt-2 border-t border-slate-900">
              <label className="flex items-center gap-2 cursor-pointer text-slate-350 select-none">
                <input
                  type="checkbox"
                  checked={skill.attributeBonusOverride !== null}
                  onChange={(e) => {
                    if (e.target.checked) setField('attributeBonusOverride', 2);
                    else setField('attributeBonusOverride', null);
                  }}
                  className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 focus:ring-0 cursor-pointer"
                />
                Sobrescrever Bônus Manualmente?
              </label>

              {skill.attributeBonusOverride !== null && (
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-500">Bônus: </span>
                  <input
                    type="number"
                    value={skill.attributeBonusOverride}
                    onChange={(e) => setField('attributeBonusOverride', parseInt(e.target.value) || 0)}
                    className="w-14 bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-center text-amber-400 font-bold"
                  />
                </div>
              )}
            </div>
          </div>

        </div>
      )}

      {/* TAB 2: FUNCIONALIDADES */}
      {activeTab === 'funcs' && (
        <div className="space-y-4">
          
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
            <span className="text-xs font-bold text-slate-300">
              Registrador de Funcionalidades
            </span>
            <span className="text-xs font-semibold px-2 py-1 rounded bg-slate-950 border border-slate-800 text-amber-500">
              {activeFuncsCount} / {classData.maxFunctionalities} funções recomendadas
            </span>
          </div>

          <div className="space-y-3.5 max-h-[480px] overflow-y-auto pr-1">
            
            {/* 1. CAUSAR DANO (PV) */}
            <div className={`p-3 rounded-lg border-2 ${skill.hasDamage ? 'bg-slate-950/40 border-amber-500/35' : 'bg-slate-950/20 border-slate-850/60'}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2.5 font-bold cursor-pointer text-slate-200 text-xs">
                  <input
                    type="checkbox"
                    checked={skill.hasDamage}
                    onChange={(e) => setField('hasDamage', e.target.checked)}
                    className="rounded text-amber-500 accent-amber-500"
                  />
                  Causar Dano de Vida (PV)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Médias: {classData.damagePV.min} a {classData.damagePV.max}</span>
              </div>

              {skill.hasDamage && (
                <div className="space-y-2 mt-2 pt-2 border-t border-slate-900/60 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                      <input
                        type="text"
                        value={skill.damageRollFormula || ''}
                        placeholder={skill.damageValueType === 'max' ? `${classData.damagePV.max}` : `${classData.damagePV.min}`}
                        onChange={(e) => handleFormulaChange('damage', e.target.value, classData.damagePV)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    
                    <div className="shrink-0 pt-4">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('damage', `${classData.damagePV.min}`, classData.damagePV)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor mínimo"
                        >
                          Min ({classData.damagePV.min})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('damage', `${classData.damagePV.max}`, classData.damagePV)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor máximo"
                        >
                          Max ({classData.damagePV.max})
                        </button>
                      </div>
                    </div>
                  </div>

                  {skill.damageRollFormula && (
                    <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                        <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.damageRollFormula, classData.damagePV).maxValue} PV</strong></span>
                        <span className="text-[9px] text-slate-500 italic">({getValidationLabel(evaluateFormula(skill.damageRollFormula, classData.damagePV).type)})</span>
                      </div>
                      {evaluateFormula(skill.damageRollFormula, classData.damagePV).penalty > 0 && (
                        <div className="text-amber-500 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Custo Mecânico: +{evaluateFormula(skill.damageRollFormula, classData.damagePV).penalty} PE
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 2. CURAR (PV) */}
            <div className={`p-3 rounded-lg border-2 ${skill.hasHealing ? 'bg-slate-950/40 border-amber-500/35' : 'bg-slate-950/20 border-slate-850/60'}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2.5 font-bold cursor-pointer text-slate-200 text-xs">
                  <input
                    type="checkbox"
                    checked={skill.hasHealing}
                    onChange={(e) => setField('hasHealing', e.target.checked)}
                    className="rounded text-amber-500 accent-amber-500"
                  />
                  Curar Danos de Vida (PV)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Médias: {classData.healingPV.min} a {classData.healingPV.max}</span>
              </div>

              {skill.hasHealing && (
                <div className="space-y-2 mt-2 pt-2 border-t border-slate-900/60 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                      <input
                        type="text"
                        value={skill.healingRollFormula || ''}
                        placeholder={skill.healingValueType === 'max' ? `${classData.healingPV.max}` : `${classData.healingPV.min}`}
                        onChange={(e) => handleFormulaChange('healing', e.target.value, classData.healingPV)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    
                    <div className="shrink-0 pt-4">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('healing', `${classData.healingPV.min}`, classData.healingPV)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor mínimo"
                        >
                          Min ({classData.healingPV.min})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('healing', `${classData.healingPV.max}`, classData.healingPV)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor máximo"
                        >
                          Max ({classData.healingPV.max})
                        </button>
                      </div>
                    </div>
                  </div>

                  {skill.healingRollFormula && (
                    <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                        <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.healingRollFormula, classData.healingPV).maxValue} PV</strong></span>
                        <span className="text-[9px] text-slate-500 italic">({getValidationLabel(evaluateFormula(skill.healingRollFormula, classData.healingPV).type)})</span>
                      </div>
                      {evaluateFormula(skill.healingRollFormula, classData.healingPV).penalty > 0 && (
                        <div className="text-amber-500 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Custo Mecânico: +{evaluateFormula(skill.healingRollFormula, classData.healingPV).penalty} PE
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. REGENERAÇÃO DE PE */}
            <div className={`p-3 rounded-lg border-2 ${skill.hasPeRecovery ? 'bg-slate-950/40 border-amber-500/35' : 'bg-slate-950/20 border-slate-850/60'}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2.5 font-bold cursor-pointer text-slate-200 text-xs">
                  <input
                    type="checkbox"
                    checked={skill.hasPeRecovery}
                    onChange={(e) => setField('hasPeRecovery', e.target.checked)}
                    className="rounded text-amber-500 accent-amber-500"
                  />
                  Regeneração de Energia (PE)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Sugeridos: {classData.curaDanoPE.min} a {classData.curaDanoPE.max}</span>
              </div>

              {skill.hasPeRecovery && (
                <div className="space-y-2 mt-2 pt-2 border-t border-slate-900/60 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                      <input
                        type="text"
                        value={skill.peRecoveryRollFormula || ''}
                        placeholder={skill.peRecoveryValueType === 'max' ? `${classData.curaDanoPE.max}` : `${classData.curaDanoPE.min}`}
                        onChange={(e) => handleFormulaChange('peRecovery', e.target.value, classData.curaDanoPE)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    
                    <div className="shrink-0 pt-4">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('peRecovery', `${classData.curaDanoPE.min}`, classData.curaDanoPE)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor mínimo"
                        >
                          Min ({classData.curaDanoPE.min})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('peRecovery', `${classData.curaDanoPE.max}`, classData.curaDanoPE)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor máximo"
                        >
                          Max ({classData.curaDanoPE.max})
                        </button>
                      </div>
                    </div>
                  </div>

                  {skill.peRecoveryRollFormula && (
                    <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                        <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.peRecoveryRollFormula, classData.curaDanoPE).maxValue} PE</strong></span>
                        <span className="text-[9px] text-slate-500 italic">({getValidationLabel(evaluateFormula(skill.peRecoveryRollFormula, classData.curaDanoPE).type)})</span>
                      </div>
                      {evaluateFormula(skill.peRecoveryRollFormula, classData.curaDanoPE).penalty > 0 && (
                        <div className="text-amber-500 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Custo Mecânico: +{evaluateFormula(skill.peRecoveryRollFormula, classData.curaDanoPE).penalty} PE
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3B. CAUSAR DANO DE PE */}
            <div className={`p-3 rounded-lg border-2 ${skill.hasPeDamage ? 'bg-slate-950/40 border-amber-500/35' : 'bg-slate-950/20 border-slate-850/60'}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2.5 font-bold cursor-pointer text-slate-200 text-xs">
                  <input
                    type="checkbox"
                    checked={skill.hasPeDamage}
                    onChange={(e) => setField('hasPeDamage', e.target.checked)}
                    className="rounded text-amber-500 accent-amber-500"
                  />
                  Causar Dano de Energia (PE)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Sugeridos: {classData.curaDanoPE.min} a {classData.curaDanoPE.max}</span>
              </div>

              {skill.hasPeDamage && (
                <div className="space-y-2 mt-2 pt-2 border-t border-slate-900/60 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                      <input
                        type="text"
                        value={skill.peDamageRollFormula || ''}
                        placeholder={skill.peDamageValueType === 'max' ? `${classData.curaDanoPE.max}` : `${classData.curaDanoPE.min}`}
                        onChange={(e) => handleFormulaChange('peDamage', e.target.value, classData.curaDanoPE)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    
                    <div className="shrink-0 pt-4">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('peDamage', `${classData.curaDanoPE.min}`, classData.curaDanoPE)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor mínimo"
                        >
                          Min ({classData.curaDanoPE.min})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('peDamage', `${classData.curaDanoPE.max}`, classData.curaDanoPE)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor máximo"
                        >
                          Max ({classData.curaDanoPE.max})
                        </button>
                      </div>
                    </div>
                  </div>

                  {skill.peDamageRollFormula && (
                    <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                        <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.peDamageRollFormula, classData.curaDanoPE).maxValue} PE</strong></span>
                        <span className="text-[9px] text-slate-500 italic">({getValidationLabel(evaluateFormula(skill.peDamageRollFormula, classData.curaDanoPE).type)})</span>
                      </div>
                      {evaluateFormula(skill.peDamageRollFormula, classData.curaDanoPE).penalty > 0 && (
                        <div className="text-amber-500 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Custo Mecânico: +{evaluateFormula(skill.peDamageRollFormula, classData.curaDanoPE).penalty} PE
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 4. REGENERAÇÃO DE PS */}
            <div className={`p-3 rounded-lg border-2 ${skill.hasPsRecovery ? 'bg-slate-950/40 border-amber-500/35' : 'bg-slate-950/20 border-slate-850/60'}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2.5 font-bold cursor-pointer text-slate-200 text-xs">
                  <input
                    type="checkbox"
                    checked={skill.hasPsRecovery}
                    onChange={(e) => setField('hasPsRecovery', e.target.checked)}
                    className="rounded text-amber-500 accent-amber-500"
                  />
                  Regeneração de Sanidade (PS)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Sugeridos: {classData.curaDanoPS.min} a {classData.curaDanoPS.max}</span>
              </div>

              {skill.hasPsRecovery && (
                <div className="space-y-2 mt-2 pt-2 border-t border-slate-900/60 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                      <input
                        type="text"
                        value={skill.psRecoveryRollFormula || ''}
                        placeholder={skill.psRecoveryValueType === 'max' ? `${classData.curaDanoPS.max}` : `${classData.curaDanoPS.min}`}
                        onChange={(e) => handleFormulaChange('psRecovery', e.target.value, classData.curaDanoPS)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    
                    <div className="shrink-0 pt-4">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('psRecovery', `${classData.curaDanoPS.min}`, classData.curaDanoPS)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor mínimo"
                        >
                          Min ({classData.curaDanoPS.min})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('psRecovery', `${classData.curaDanoPS.max}`, classData.curaDanoPS)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor máximo"
                        >
                          Max ({classData.curaDanoPS.max})
                        </button>
                      </div>
                    </div>
                  </div>

                  {skill.psRecoveryRollFormula && (
                    <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                        <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.psRecoveryRollFormula, classData.curaDanoPS).maxValue} PS</strong></span>
                        <span className="text-[9px] text-slate-500 italic">({getValidationLabel(evaluateFormula(skill.psRecoveryRollFormula, classData.curaDanoPS).type)})</span>
                      </div>
                      {evaluateFormula(skill.psRecoveryRollFormula, classData.curaDanoPS).penalty > 0 && (
                        <div className="text-amber-500 font-bold bg-amber-550/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Custo Mecânico: +{evaluateFormula(skill.psRecoveryRollFormula, classData.curaDanoPS).penalty} PE
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 4B. CAUSAR DANO DE PS */}
            <div className={`p-3 rounded-lg border-2 ${skill.hasPsDamage ? 'bg-slate-950/40 border-amber-500/35' : 'bg-slate-950/20 border-slate-850/60'}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2.5 font-bold cursor-pointer text-slate-200 text-xs">
                  <input
                    type="checkbox"
                    checked={skill.hasPsDamage}
                    onChange={(e) => setField('hasPsDamage', e.target.checked)}
                    className="rounded text-amber-500 accent-amber-500"
                  />
                  Causar Dano de Sanidade (PS)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Sugeridos: {classData.curaDanoPS.min} a {classData.curaDanoPS.max}</span>
              </div>

              {skill.hasPsDamage && (
                <div className="space-y-2 mt-2 pt-2 border-t border-slate-900/60 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                      <input
                        type="text"
                        value={skill.psDamageRollFormula || ''}
                        placeholder={skill.psDamageValueType === 'max' ? `${classData.curaDanoPS.max}` : `${classData.curaDanoPS.min}`}
                        onChange={(e) => handleFormulaChange('psDamage', e.target.value, classData.curaDanoPS)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    
                    <div className="shrink-0 pt-4">
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('psDamage', `${classData.curaDanoPS.min}`, classData.curaDanoPS)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor mínimo"
                        >
                          Min ({classData.curaDanoPS.min})
                        </button>
                        <button
                          type="button"
                          onClick={() => handleFormulaChange('psDamage', `${classData.curaDanoPS.max}`, classData.curaDanoPS)}
                          className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors cursor-pointer select-none"
                          title="Inserir valor máximo"
                        >
                          Max ({classData.curaDanoPS.max})
                        </button>
                      </div>
                    </div>
                  </div>

                  {skill.psDamageRollFormula && (
                    <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                      <div className="flex items-center gap-1.5 text-slate-300">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                        <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.psDamageRollFormula, classData.curaDanoPS).maxValue} PS</strong></span>
                        <span className="text-[9px] text-slate-500 italic">({getValidationLabel(evaluateFormula(skill.psDamageRollFormula, classData.curaDanoPS).type)})</span>
                      </div>
                      {evaluateFormula(skill.psDamageRollFormula, classData.curaDanoPS).penalty > 0 && (
                        <div className="text-amber-500 font-bold bg-amber-550/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-500" />
                          Custo Mecânico: +{evaluateFormula(skill.psDamageRollFormula, classData.curaDanoPS).penalty} PE
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 5. APLICAÇÃO DE CONDIÇÕES */}
            <div className={`p-3 rounded-lg border-2 ${skill.hasCondition ? 'bg-slate-950/40 border-amber-500/35' : 'bg-slate-950/20 border-slate-850/60'}`}>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2.5 font-bold cursor-pointer text-slate-200 text-xs">
                  <input
                    type="checkbox"
                    checked={skill.hasCondition}
                    onChange={(e) => setField('hasCondition', e.target.checked)}
                    className="rounded text-amber-500 accent-amber-500"
                  />
                  Aplicar Condições no Alvo (Consome 1 Func., +2 Custo Máx)
                </label>
                <span className="text-[10px] text-slate-500 font-mono">Max: {classData.conditionsLimit} ativas</span>
              </div>

              {skill.hasCondition && (
                <div className="space-y-2 mt-2 pt-2 text-xs border-t border-slate-900/60">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] text-slate-550 mb-1">Escolher Condição Padrão</label>
                      <select
                        value={skill.conditionName}
                        onChange={(e) => setField('conditionName', e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-1 text-slate-200"
                      >
                        <option value="">-- Selecionar Condição --</option>
                        <option value="Queimadura">Queimadura (Dano por fogo)</option>
                        <option value="Envenenado">Envenenado (Debuff/Dano)</option>
                        {skill.classLevel >= 2 ? (
                          <option value="Sangramento">Sangramento (Necessita Classe 2+)</option>
                        ) : (
                          <option value="Sangramento" disabled>Sangramento (Requer Classe 2+)</option>
                        )}
                        <option value="Congelamento">Paralisia ou Congelamento</option>
                        <option value="Customizada">Customizada / Outra</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[9px] text-slate-550 mb-1">Nome/Tipo Manual</label>
                      <input
                        type="text"
                        placeholder="Queimadura, Sangramento..."
                        value={skill.conditionName}
                        onChange={(e) => setField('conditionName', e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-slate-200"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] text-slate-550 mb-1">Duração / Detalhes</label>
                    <input
                      type="text"
                      placeholder="Danos por turno, testes de salvamento..."
                      value={skill.conditionDescription}
                      onChange={(e) => setField('conditionDescription', e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded p-1 text-slate-200"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 6. AMPLIFICAÇÃO (CLASSES ADICIONAIS) */}
            <div className="p-3 bg-slate-950/20 border-2 border-slate-850/60 rounded-lg space-y-4">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Amplificações & Vida Temporária</span>
              
              {/* Temp HP (Available for all classes) */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2.5 cursor-pointer text-slate-200 font-semibold select-none">
                    <input
                      type="checkbox"
                      checked={skill.hasTempHp}
                      onChange={(e) => setField('hasTempHp', e.target.checked)}
                      className="rounded border-slate-800 accent-amber-500 h-4 w-4 shrink-0 cursor-pointer bg-slate-950 focus:ring-0 focus:ring-offset-0"
                    />
                    Garante Vida Temporária (PVt)
                  </label>
                  <span className="text-[10px] text-slate-500 font-mono">Guia Classe: {classData.tempHp.min}-{classData.tempHp.max} PVt</span>
                </div>
                
                {skill.hasTempHp && (
                  <div className="mt-2 pl-6 space-y-2 border-l border-slate-800 transition-all">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                        <input
                          type="text"
                          value={skill.tempHpRollFormula || ''}
                          placeholder={skill.tempHpValueType === 'max' ? `${classData.tempHp.max}` : `${classData.tempHp.min}`}
                          onChange={(e) => handleFormulaChange('tempHp', e.target.value, classData.tempHp)}
                          className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      
                      <div className="shrink-0 pt-4">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleFormulaChange('tempHp', `${classData.tempHp.min}`, classData.tempHp)}
                            className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors"
                            title="Inserir valor mínimo"
                          >
                            Min ({classData.tempHp.min})
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFormulaChange('tempHp', `${classData.tempHp.max}`, classData.tempHp)}
                            className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors"
                            title="Inserir valor máximo"
                          >
                            Max ({classData.tempHp.max})
                          </button>
                        </div>
                      </div>
                    </div>

                    {skill.tempHpRollFormula && (
                      <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                          <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.tempHpRollFormula, classData.tempHp).maxValue} PVt</strong></span>
                          <span className="text-[9px] text-slate-500 italic">({getValidationLabel(evaluateFormula(skill.tempHpRollFormula, classData.tempHp).type)})</span>
                        </div>
                        {evaluateFormula(skill.tempHpRollFormula, classData.tempHp).penalty > 0 && (
                          <div className="text-amber-500 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500" />
                            Custo Mecânico: +{evaluateFormula(skill.tempHpRollFormula, classData.tempHp).penalty} PE
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Dmg Amp (only 2+) */}
              {skill.classLevel >= 2 ? (
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2.5 cursor-pointer text-slate-200 font-semibold select-none">
                      <input
                        type="checkbox"
                        checked={skill.hasDmgAmp}
                        onChange={(e) => setField('hasDmgAmp', e.target.checked)}
                        className="rounded border-slate-800 accent-amber-500 h-4 w-4 shrink-0 cursor-pointer bg-slate-950 focus:ring-0 focus:ring-offset-0"
                      />
                      Aumento de Dano (Músculos/Fúria)
                    </label>
                    <span className="text-[10px] text-slate-500 font-mono">Guia Classe: {classData.dmgAmp?.min}-{classData.dmgAmp?.max} PV</span>
                  </div>
                  
                  {skill.hasDmgAmp && classData.dmgAmp && (
                    <div className="mt-2 pl-6 space-y-2 border-l border-slate-800 transition-all">
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                          <input
                            type="text"
                            value={skill.dmgAmpRollFormula || ''}
                            placeholder={skill.dmgAmpValueType === 'max' ? `${classData.dmgAmp.max}` : `${classData.dmgAmp.min}`}
                            onChange={(e) => handleFormulaChange('dmgAmp', e.target.value, classData.dmgAmp)}
                            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        
                        <div className="shrink-0 pt-4">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleFormulaChange('dmgAmp', `${classData.dmgAmp?.min}`, classData.dmgAmp)}
                              className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors"
                              title="Inserir valor mínimo"
                            >
                              Min ({classData.dmgAmp?.min})
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFormulaChange('dmgAmp', `${classData.dmgAmp?.max}`, classData.dmgAmp)}
                              className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors"
                              title="Inserir valor máximo"
                            >
                              Max ({classData.dmgAmp?.max})
                            </button>
                          </div>
                        </div>
                      </div>

                      {skill.dmgAmpRollFormula && (
                        <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                          <div className="flex items-center gap-1.5 text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                            <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.dmgAmpRollFormula, classData.dmgAmp).maxValue} PV</strong></span>
                            <span className="text-[9px] text-slate-550 italic">({getValidationLabel(evaluateFormula(skill.dmgAmpRollFormula, classData.dmgAmp).type)})</span>
                          </div>
                          {evaluateFormula(skill.dmgAmpRollFormula, classData.dmgAmp).penalty > 0 && (
                            <div className="text-amber-500 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1 font-sans">
                              <AlertTriangle className="w-3 h-3 text-amber-500" />
                              Custo Mecânico: +{evaluateFormula(skill.dmgAmpRollFormula, classData.dmgAmp).penalty} PE
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-[10px] text-slate-600 italic">
                  *Aumento de Dano liberado em Classe 2+
                </div>
              )}

              {/* Temp Tolerance (only 2+) */}
              {skill.classLevel >= 2 ? (
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2.5 cursor-pointer text-slate-200 font-semibold select-none">
                      <input
                        type="checkbox"
                        checked={skill.hasTempTol}
                        onChange={(e) => setField('hasTempTol', e.target.checked)}
                        className="rounded border-slate-800 accent-amber-500 h-4 w-4 shrink-0 cursor-pointer bg-slate-950 focus:ring-0 focus:ring-offset-0"
                      />
                      Tolerância Temporária (PTt)
                    </label>
                    <span className="text-[10px] text-slate-550 font-mono">Guia Classe: {classData.tempTol?.min}-{classData.tempTol?.max} PTt</span>
                  </div>
                  
                  {skill.hasTempTol && classData.tempTol && (
                    <div className="mt-2 pl-6 space-y-2 border-l border-slate-800 transition-all">
                      <div className="flex items-center gap-2">
                        <div className="flex-1">
                          <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                          <input
                            type="text"
                            value={skill.tempTolRollFormula || ''}
                            placeholder={skill.tempTolValueType === 'max' ? `${classData.tempTol.max}` : `${classData.tempTol.min}`}
                            onChange={(e) => handleFormulaChange('tempTol', e.target.value, classData.tempTol)}
                            className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                          />
                        </div>
                        
                        <div className="shrink-0 pt-4">
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleFormulaChange('tempTol', `${classData.tempTol?.min}`, classData.tempTol)}
                              className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors"
                              title="Inserir valor mínimo"
                            >
                              Min ({classData.tempTol?.min})
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFormulaChange('tempTol', `${classData.tempTol?.max}`, classData.tempTol)}
                              className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors"
                              title="Inserir valor máximo"
                            >
                              Max ({classData.tempTol?.max})
                            </button>
                          </div>
                        </div>
                      </div>

                      {skill.tempTolRollFormula && (
                        <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                          <div className="flex items-center gap-1.5 text-slate-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                            <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.tempTolRollFormula, classData.tempTol).maxValue} PTt</strong></span>
                            <span className="text-[9px] text-slate-550 italic">({getValidationLabel(evaluateFormula(skill.tempTolRollFormula, classData.tempTol).type)})</span>
                          </div>
                          {evaluateFormula(skill.tempTolRollFormula, classData.tempTol).penalty > 0 && (
                            <div className="text-amber-500 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-amber-500" />
                              Custo Mecânico: +{evaluateFormula(skill.tempTolRollFormula, classData.tempTol).penalty} PE
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-[10px] text-slate-600 italic">
                  *Tolerância Temporária liberada em Classe 2+
                </div>
              )}

              {/* Aumento/Redução de Perícias */}
              <div>
                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2.5 cursor-pointer text-slate-200 font-semibold select-none">
                    <input
                      type="checkbox"
                      checked={skill.hasSkillAmp}
                      onChange={(e) => setField('hasSkillAmp', e.target.checked)}
                      className="rounded border-slate-800 accent-amber-500 h-4 w-4 shrink-0 cursor-pointer bg-slate-950 focus:ring-0 focus:ring-offset-0"
                    />
                    Aumento/Redução de Perícias (Mod.)
                  </label>
                  <span className="text-[10px] text-slate-550 font-mono">Guia Classe: {classData.skillMod.min}-{classData.skillMod.max} Mod</span>
                </div>
                
                {skill.hasSkillAmp && (
                  <div className="mt-2 pl-6 space-y-2 border-l border-slate-800 transition-all">
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <label className="block text-[9px] text-slate-500 uppercase font-bold mb-1">Fórmula ou Valor Fixo</label>
                        <input
                          type="text"
                          value={skill.skillAmpRollFormula || ''}
                          placeholder={skill.skillAmpValueType === 'max' ? `${classData.skillMod.max}` : `${classData.skillMod.min}`}
                          onChange={(e) => handleFormulaChange('skillAmp', e.target.value, classData.skillMod)}
                          className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-[11px] text-slate-200 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      
                      <div className="shrink-0 pt-4">
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => handleFormulaChange('skillAmp', `${classData.skillMod.min}`, classData.skillMod)}
                            className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors"
                            title="Inserir valor mínimo"
                          >
                            Min ({classData.skillMod.min})
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFormulaChange('skillAmp', `${classData.skillMod.max}`, classData.skillMod)}
                            className="px-2 py-0.5 text-[10px] bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-350 rounded font-medium transition-colors"
                            title="Inserir valor máximo"
                          >
                            Max ({classData.skillMod.max})
                          </button>
                        </div>
                      </div>
                    </div>

                    {skill.skillAmpRollFormula && (
                      <div className="text-[10px] font-mono bg-slate-900/60 p-2 rounded border border-slate-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                          <span>Média/Máx Estimado: <strong className="text-amber-400 font-bold">{evaluateFormula(skill.skillAmpRollFormula, classData.skillMod).maxValue} Mod</strong></span>
                          <span className="text-[9px] text-slate-555 italic">({getValidationLabel(evaluateFormula(skill.skillAmpRollFormula, classData.skillMod).type)})</span>
                        </div>
                        {evaluateFormula(skill.skillAmpRollFormula, classData.skillMod).penalty > 0 && (
                          <div className="text-amber-500 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded text-[9px] flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-500" />
                            Custo Mecânico: +{evaluateFormula(skill.skillAmpRollFormula, classData.skillMod).penalty} PE
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Chance de Acerto CA (only 2+) */}
              {skill.classLevel >= 2 ? (
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label className="flex items-center gap-2.5 cursor-pointer text-slate-205 font-semibold select-none">
                      <input
                        type="checkbox"
                        checked={skill.hasHitChanceAmp}
                        onChange={(e) => setField('hasHitChanceAmp', e.target.checked)}
                        className="rounded border-slate-800 accent-amber-500 h-4 w-4 shrink-0 cursor-pointer bg-slate-950 focus:ring-0"
                      />
                      Chance de Acerto (CA)
                    </label>
                    <span className="text-[10px] text-slate-550 font-mono">Guia Classe: ({classData.hitChance?.min}-{classData.hitChance?.max})</span>
                  </div>
                  {skill.hasHitChanceAmp && (
                    <div className="flex gap-1.5 flex-wrap pl-6 mt-1.5">
                      {['min', 'mid', 'max'].map((id) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setField('hitChanceAmpValueType', id as any)}
                          className={`px-2 py-1 border text-[10px] rounded cursor-pointer transition-all ${
                            skill.hitChanceAmpValueType === id ? 'bg-amber-500/10 text-amber-400 border-amber-500/40 font-bold' : 'bg-slate-950 text-slate-400 border-slate-850 hover:border-slate-800'
                          }`}
                        >
                          {id === 'min' ? 'Mín' : id === 'mid' ? 'Méd' : 'Máx'}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-[10px] text-slate-600 italic">
                  *Chance de Acerto liberada em Classe 2+
                </div>
              )}
            </div>

            {/* 7. CUSTOM CORE ABSTRACT ACTIONS */}
            <div className="p-3 bg-slate-950/20 border-2 border-slate-850/60 rounded-lg">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">Efeitos Abstratos ou Adicionais</span>
              
              <div className="space-y-2">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Ex: Desviar do próximo ataque físico..."
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded p-1.5 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={addCustomFunctionality}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2 py-1.5 rounded text-xs shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {skill.customFunctionalities && skill.customFunctionalities.length > 0 && (
                  <div className="border-t border-slate-850/60 pt-2.5 space-y-1.5">
                    {skill.customFunctionalities.map((cf, index) => (
                      <div key={index} className="flex items-center justify-between gap-2.5 bg-slate-900/50 p-2 rounded border border-slate-850">
                        <span className="text-[11px] text-slate-350">{cf}</span>
                        <button
                          type="button"
                          onClick={() => removeCustomFunctionality(index)}
                          className="text-rose-400 hover:text-rose-300 p-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                 )}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 3: CRIAÇÃO DE ESTRUTURA */}
      {activeTab === 'structure' && (
        <div className="space-y-4">
          
          {/* SUBTAB SELECTOR */}
          <div className="flex bg-slate-950 p-1.5 rounded-lg border border-slate-850 gap-1.5">
            <button
              type="button"
              onClick={() => setActiveSubTab('structure')}
              className={`flex-1 py-1.5 text-center rounded text-[11px] font-bold transition-all cursor-pointer ${
                activeSubTab === 'structure'
                  ? 'bg-amber-500 text-slate-950 font-extrabold shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              🧱 Estrutura de Batalha
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('summon')}
              className={`flex-1 py-1.5 text-center rounded text-[11px] font-bold transition-all cursor-pointer ${
                activeSubTab === 'summon'
                  ? 'bg-amber-500 text-slate-950 font-extrabold shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              👾 Invocação de Criatura
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('tool')}
              className={`flex-1 py-1.5 text-center rounded text-[11px] font-bold transition-all cursor-pointer ${
                activeSubTab === 'tool'
                  ? 'bg-amber-500 text-slate-950 font-extrabold shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
              }`}
            >
              ⚔️ Ferramenta de Poder
            </button>
          </div>

          {activeSubTab === 'structure' && (
            <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <label className="flex items-center gap-2.5 font-bold text-slate-100 text-sm cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={!!skill.isStructure}
                  onChange={(e) => setField('isStructure', e.target.checked)}
                  className="rounded border-slate-800 accent-amber-500 h-4.5 w-4.5 bg-slate-950 focus:ring-0 cursor-pointer text-slate-900"
                />
                Deseja que esta habilidade crie ou modifique uma Estrutura?
              </label>
            </div>

            {!skill.isStructure ? (
              <div className="text-slate-400 text-xs py-2 leading-relaxed">
                <p>
                  As habilidades de criação podem invocar <strong>estruturas artificiais</strong> (como paredes de gelo, fogo ou estátuas mágicas) ou <strong>modificar o terreno</strong> ao redor. 
                </p>
                <p className="mt-1.5 text-slate-500 italic">
                  Ative esta opção para configurar PV, CA, alcance, desgaste e efeitos específicos da sua barreira de combate.
                </p>
              </div>
            ) : (
              <div className="space-y-4 animate-fadeIn">
                {/* TIPO DE ESTRUTURA */}
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Tipo de Estrutura</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setField('structureType', 'artificial');
                      }}
                      className={`p-3 text-left rounded-lg border transition-all cursor-pointer ${
                        skill.structureType === 'artificial'
                          ? 'border-amber-500/50 bg-amber-500/10 text-amber-400 font-bold'
                          : 'bg-slate-950 border-slate-850 text-slate-450 hover:border-slate-800'
                      }`}
                    >
                      <span className="font-bold block text-sm">Invocação Artificial</span>
                      <span className="text-[10px] text-slate-400 block mt-1 leading-normal">
                        Uma construção sólida no campo. Possui PV adicionais, CA, e pode carregar efeitos de dano ou debuffs para o combate.
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setField('structureType', 'terrain');
                      }}
                      className={`p-3 text-left rounded-lg border transition-all cursor-pointer ${
                        skill.structureType === 'terrain'
                          ? 'border-amber-500/50 bg-amber-500/10 text-amber-400 font-bold'
                          : 'bg-slate-950 border-slate-850 text-slate-450 hover:border-slate-800'
                      }`}
                    >
                      <span className="font-bold block text-sm">Modificação de Terreno</span>
                      <span className="text-[10px] text-slate-400 block mt-1 leading-normal">
                        Altera fisicamente o solo (lama, areia movediça, espinhos). 
                        Não pode receber PV adicionais do usuário e não aplica efeitos estritos de combate.
                      </span>
                    </button>
                  </div>
                </div>

                {/* CATEGORIA DA ESTRUTURA */}
                <div>
                  <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Categoria de Tamanho & Status Fixos</label>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-2 text-xs">
                    {(Object.keys(STRUCTURE_CATEGORIES) as Array<keyof typeof STRUCTURE_CATEGORIES>).map((catName) => {
                      const cat = STRUCTURE_CATEGORIES[catName];
                      const isAllowed = cat.classes.includes(skill.classLevel);
                      const isSelected = skill.structureCategory === catName;

                      return (
                        <button
                          key={catName}
                          type="button"
                          onClick={() => {
                            setField('structureCategory', catName);
                            // Auto-align structure size inside standard categories
                            let newSize = skill.structureSize || 3;
                            if (newSize < cat.minSize || newSize > cat.maxSize) {
                              newSize = cat.maxSize;
                            }
                            setField('structureSize', newSize);
                          }}
                          className={`p-2.5 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                            isSelected
                              ? 'border-amber-500 bg-amber-500/15 text-amber-300 font-bold'
                              : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-850'
                          }`}
                        >
                          <div>
                            <span className="font-extrabold text-xs block truncate mb-1">{cat.label}</span>
                            <span className="text-[10px] block text-slate-350 font-semibold leading-tight mb-2 text-amber-400/90">{cat.sizePrompt}</span>
                            <span className="text-[10px] block text-slate-300 font-mono">PV Base: <strong>{cat.pv}</strong></span>
                            <span className="text-[10px] block text-slate-400 font-mono">CA: <strong>{cat.ca}</strong></span>
                            <span className="text-[10px] block text-slate-400 font-mono">Tol.: <strong>{cat.tol}</strong></span>
                            <span className="text-[10px] block text-slate-400 font-mono">Dur.: <strong>{cat.dur}</strong></span>
                          </div>

                          <div className="mt-2.5 pt-1.5 border-t border-slate-850 text-[10px]">
                            {cat.cost > 0 ? (
                              <span className="text-amber-400 font-bold block">+{cat.cost} PE</span>
                            ) : (
                              <span className="text-slate-500 block">Grátis PE</span>
                            )}

                            {!isAllowed ? (
                              <span className="text-rose-400 font-extrabold text-[9px] block leading-tight mt-1 bg-rose-500/10 px-1 py-0.5 rounded text-center">
                                Requer Cl.{Math.min(...cat.classes)}+
                              </span>
                            ) : (
                              <span className="text-emerald-400 font-semibold text-[9px] block leading-tight mt-1 bg-emerald-500/10 px-1 py-0.5 rounded text-center">
                                Permitido
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* TAMANHO & ALCANCE AUTOMÁTICO */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-900">
                  <div>
                    <label className="block text-[10px] text-slate-450 uppercase tracking-wider font-semibold mb-1">
                      Dimensão Total da Estrutura (em Metros)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min={STRUCTURE_CATEGORIES[skill.structureCategory]?.minSize || 0.1}
                        max={STRUCTURE_CATEGORIES[skill.structureCategory]?.maxSize || 500}
                        value={skill.structureSize || 3}
                        onChange={(e) => {
                          const parsed = parseFloat(e.target.value);
                          setField('structureSize', isNaN(parsed) ? 0.1 : parsed);
                        }}
                        onBlur={(e) => {
                          const catData = STRUCTURE_CATEGORIES[skill.structureCategory];
                          if (catData) {
                            let val = parseFloat(e.target.value);
                            if (isNaN(val) || val < catData.minSize) {
                              val = catData.minSize;
                            } else if (val > catData.maxSize) {
                              val = catData.maxSize;
                            }
                            setField('structureSize', parseFloat(val.toFixed(1)));
                          }
                        }}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 block">
                      Dimensões exigidas p/ Categoria <strong>{STRUCTURE_CATEGORIES[skill.structureCategory]?.label}</strong>: {STRUCTURE_CATEGORIES[skill.structureCategory]?.minSize}m a {STRUCTURE_CATEGORIES[skill.structureCategory]?.maxSize}m.
                    </span>

                    <div className="flex gap-1.5 mt-2">
                      <button
                        type="button"
                        onClick={() => setField('structureSize', STRUCTURE_CATEGORIES[skill.structureCategory]?.minSize)}
                        className="bg-slate-900 hover:bg-slate-800 text-[10px] text-amber-500 px-2 py-1 rounded border border-slate-800 font-mono cursor-pointer transition-all"
                      >
                        Mínimo ({STRUCTURE_CATEGORIES[skill.structureCategory]?.minSize}m)
                      </button>
                      <button
                        type="button"
                        onClick={() => setField('structureSize', STRUCTURE_CATEGORIES[skill.structureCategory]?.maxSize)}
                        className="bg-slate-900 hover:bg-slate-800 text-[10px] text-amber-500 px-2 py-1 rounded border border-slate-800 font-mono cursor-pointer transition-all"
                      >
                        Máximo ({STRUCTURE_CATEGORIES[skill.structureCategory]?.maxSize}m)
                      </button>
                    </div>
                  </div>

                  <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-850 flex flex-col justify-center">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Alcance de Controle</span>
                    <span className="text-xl font-bold font-mono text-amber-400 mt-1">
                      {Math.ceil((skill.structureSize || 3) / 2)} Metros
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5 leading-normal text-xs">
                      O alcance de projeção ou área de controle equivale sempre à metade do tamanho da estrutura (arredondado para cima). Ex: {skill.structureSize || 3}m / 2 = {((skill.structureSize || 3) / 2).toFixed(2)}m (Arredondado: {Math.ceil((skill.structureSize || 3) / 2)}m).
                    </span>
                  </div>
                </div>

                {/* DECAY WARNING */}
                <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg text-xs leading-normal text-slate-400">
                  <div className="flex gap-2">
                    <span className="text-amber-400 font-bold shrink-0">⚠️ Degradação Natural:</span>
                    <p className="text-[11px]">
                      Ao término da duração máxima estipulada pela categoria da estrutura (<strong>{STRUCTURE_CATEGORIES[skill.structureCategory]?.dur}</strong>), 
                      ela começará a sofrer desgaste natural de combate, perdendo <strong>1d6 de Vida por rodada (turno)</strong> até colapsar ou ser destruída.
                    </p>
                  </div>
                </div>

                {skill.structureType === 'artificial' && (
                  <div className="space-y-4 border-t border-slate-900 pt-3.5 animate-fadeIn">

                    {/* ENHANCEMENT: STRUCT INTEGRATED FUNCTIONALITIES */}
                    <div className="bg-slate-950/30 p-4 border border-slate-850 rounded-xl space-y-4">
                      <div className="border-b border-slate-900 pb-2 flex justify-between items-center">
                        <div>
                          <label className="block text-xs font-bold text-slate-100 uppercase tracking-wide">
                            Efeitos de Funcionalidade da Estrutura
                          </label>
                          <span className="text-[10px] text-slate-500 mt-0.5 block leading-tight">
                            Define habilidades acopladas à estrutura (Dano, Cura, PE ou PS).
                          </span>
                        </div>
                        <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded text-amber-400 font-mono font-semibold">
                          Multiplicador de Dano: <strong>{STRUCTURE_CATEGORIES[skill.structureCategory]?.dmgMult}x</strong>
                        </span>
                      </div>

                      <div className="space-y-4">
                        {/* 1. DANO PV ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasDamage ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasDamage}
                              onChange={(e) => setField('structHasDamage', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Causar Dano de Vida (PV) através da Estrutura
                          </label>
                          
                          {skill.structHasDamage && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Dano recomendável para Classe {skill.classLevel}:</span>
                                <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {classData.damagePV.min} a {classData.damagePV.max} PV
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Fórmula de Dano (ex: 2d6, 12, etc.)"
                                  value={skill.structDamageRollFormula || ''}
                                  onChange={(e) => handleFormulaChange('structDamage', e.target.value, classData.damagePV)}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structDamage', String(classData.damagePV.min), classData.damagePV)}
                                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer"
                                >
                                  Mín ({classData.damagePV.min})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structDamage', String(classData.damagePV.max), classData.damagePV)}
                                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer"
                                >
                                  Máx ({classData.damagePV.max})
                                </button>
                              </div>

                              {/* Multiplied values representation */}
                              {(() => {
                                const mult = STRUCTURE_CATEGORIES[skill.structureCategory]?.dmgMult || 1.0;
                                const originalVal = skill.structDamageExtrapolatedValue || 0;
                                const multipliedVal = Math.ceil(originalVal * mult);
                                const isDice = skill.structDamageExtrapolatedType === 'dice';
                                return (
                                  <div className="p-2.5 rounded border bg-slate-900 border-slate-850 space-y-1.5 text-[11px] text-slate-300">
                                    <div className="flex justify-between">
                                      <span>Classificação do Custo Basal (Manual):</span>
                                      <strong className="text-amber-400">{getValidationLabel(skill.structDamageValueType || 'min')}</strong>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-850/40 pt-1.5">
                                      <span>Dano Manual Configurado:</span>
                                      <strong className="font-mono text-slate-200">{originalVal} PV</strong>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-850/40 pt-1.5 text-xs text-slate-100 bg-amber-500/5 p-1 rounded">
                                      <span className="font-bold flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> Dano Efetivo x{mult}:</span>
                                      <span className="font-extrabold font-mono text-amber-350">{multipliedVal} PV {isDice && '(Estimado)'}</span>
                                    </div>
                                    <p className="text-[10px] text-slate-500 italic leading-tight mt-1">
                                      Multiplicador de {mult}x aplicado devido ao tamanho {STRUCTURE_CATEGORIES[skill.structureCategory]?.label}. Caso extrapole o limite máximo ({classData.damagePV.max} PV), nenhum acréscimo de custo PE é aplicado.
                                    </p>
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </div>

                        {/* 2. CURA PV ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasHealing ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasHealing}
                              onChange={(e) => setField('structHasHealing', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Curar Pontos de Vida (PV) através da Estrutura
                          </label>

                          {skill.structHasHealing && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Cura recomendável para Classe {skill.classLevel}:</span>
                                <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {classData.healingPV.min} a {classData.healingPV.max} PV
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Fórmula de Cura (ex: 2d4, 8, etc.)"
                                  value={skill.structHealingRollFormula || ''}
                                  onChange={(e) => handleFormulaChange('structHealing', e.target.value, classData.healingPV)}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structHealing', String(classData.healingPV.min), classData.healingPV)}
                                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer"
                                >
                                  Mín ({classData.healingPV.min})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structHealing', String(classData.healingPV.max), classData.healingPV)}
                                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer"
                                >
                                  Máx ({classData.healingPV.max})
                                </button>
                              </div>

                              <div className="p-2.5 rounded border bg-slate-900 border-slate-850 text-[11px] text-slate-300 grid grid-cols-2 gap-2">
                                <div>
                                  <span>Custo:</span>
                                  <strong className="block text-slate-100">{getValidationLabel(skill.structHealingValueType || 'min')}</strong>
                                </div>
                                <div>
                                  <span>Cura Máxima Configurada:</span>
                                  <strong className="block text-slate-100 font-mono">{skill.structHealingExtrapolatedValue || 0} PV</strong>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 3. REGENERAÇÃO DE PE ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasPeRecovery ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasPeRecovery}
                              onChange={(e) => setField('structHasPeRecovery', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Regenerar Energia (PE) através da Estrutura
                          </label>

                          {skill.structHasPeRecovery && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Valor recomendável para Classe {skill.classLevel}:</span>
                                <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {classData.curaDanoPE.min} a {classData.curaDanoPE.max} PE
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Fórmula de PE (ex: 1d6, 6, etc.)"
                                  value={skill.structPeRecoveryRollFormula || ''}
                                  onChange={(e) => handleFormulaChange('structPeRecovery', e.target.value, classData.curaDanoPE)}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structPeRecovery', String(classData.curaDanoPE.min), classData.curaDanoPE)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Mín ({classData.curaDanoPE.min})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structPeRecovery', String(classData.curaDanoPE.max), classData.curaDanoPE)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Máx ({classData.curaDanoPE.max})
                                </button>
                              </div>

                              <div className="p-2.5 rounded border bg-slate-900 border-slate-850 text-[11px] text-slate-350">
                                <div className="flex justify-between">
                                  <span>Custo Basal:</span>
                                  <strong className="text-amber-400">{getValidationLabel(skill.structPeRecoveryValueType || 'min')}</strong>
                                </div>
                                <div className="flex justify-between border-t border-slate-850/40 pt-1.5 mt-1.5">
                                  <span>Regeneração Máxima:</span>
                                  <strong className="font-mono text-slate-200">{skill.structPeRecoveryExtrapolatedValue || 0} PE</strong>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 3B. CAUSAR DANO DE PE ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasPeDamage ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasPeDamage}
                              onChange={(e) => setField('structHasPeDamage', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Causar Dano de Energia (PE) através da Estrutura
                          </label>

                          {skill.structHasPeDamage && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Valor recomendável para Classe {skill.classLevel}:</span>
                                <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {classData.curaDanoPE.min} a {classData.curaDanoPE.max} PE
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Fórmula de Dano de PE (ex: 1d6, 6, etc.)"
                                  value={skill.structPeDamageRollFormula || ''}
                                  onChange={(e) => handleFormulaChange('structPeDamage', e.target.value, classData.curaDanoPE)}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structPeDamage', String(classData.curaDanoPE.min), classData.curaDanoPE)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Mín ({classData.curaDanoPE.min})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structPeDamage', String(classData.curaDanoPE.max), classData.curaDanoPE)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Máx ({classData.curaDanoPE.max})
                                </button>
                              </div>

                              {(() => {
                                const mult = STRUCTURE_CATEGORIES[skill.structureCategory]?.dmgMult || 1.0;
                                const originalVal = skill.structPeDamageExtrapolatedValue || 0;
                                const multipliedVal = Math.ceil(originalVal * mult);
                                const isDice = skill.structPeDamageExtrapolatedType === 'dice';
                                return (
                                  <div className="p-2.5 rounded border bg-slate-900 border-slate-850 space-y-1.5 text-[11px] text-slate-300">
                                    <div className="flex justify-between">
                                      <span>Custo Basal (Cura/Dano PE):</span>
                                      <strong className="text-amber-400">{getValidationLabel(skill.structPeDamageValueType || 'min')}</strong>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-850/40 pt-1.5">
                                      <span>Dano de PE Manual de Base:</span>
                                      <strong className="font-mono text-slate-200">{originalVal} PE</strong>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-850/40 pt-1.5 text-xs text-slate-100 bg-amber-500/5 p-1 rounded">
                                      <span className="font-bold flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> Dano de PE Efetivo x{mult}:</span>
                                      <span className="font-extrabold font-mono text-amber-300">{multipliedVal} PE {isDice && '(Estimado)'}</span>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </div>

                        {/* 4. REGENERAÇÃO DE PS ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasPsRecovery ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasPsRecovery}
                              onChange={(e) => setField('structHasPsRecovery', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Regenerar Sanidade (PS) através da Estrutura
                          </label>

                          {skill.structHasPsRecovery && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Valor recomendável para Classe {skill.classLevel}:</span>
                                <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {classData.curaDanoPS.min} a {classData.curaDanoPS.max} PS
                                </span>
                              </div>

                              <div className="flex gap-2 font-mono">
                                <input
                                  type="text"
                                  placeholder="Fórmula de PS (ex: 1d4, 4, etc.)"
                                  value={skill.structPsRecoveryRollFormula || ''}
                                  onChange={(e) => handleFormulaChange('structPsRecovery', e.target.value, classData.curaDanoPS)}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structPsRecovery', String(classData.curaDanoPS.min), classData.curaDanoPS)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Mín ({classData.curaDanoPS.min})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structPsRecovery', String(classData.curaDanoPS.max), classData.curaDanoPS)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Máx ({classData.curaDanoPS.max})
                                </button>
                              </div>

                              <div className="p-2.5 rounded border bg-slate-900 border-slate-850 text-[11px] text-slate-350">
                                <div className="flex justify-between">
                                  <span>Custo Basal:</span>
                                  <strong className="text-amber-400">{getValidationLabel(skill.structPsRecoveryValueType || 'min')}</strong>
                                </div>
                                <div className="flex justify-between border-t border-slate-850/40 pt-1.5 mt-1.5">
                                  <span>Regeneração Máxima:</span>
                                  <strong className="font-mono text-slate-200">{skill.structPsRecoveryExtrapolatedValue || 0} PS</strong>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 4B. CAUSAR DANO DE PS ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasPsDamage ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasPsDamage}
                              onChange={(e) => setField('structHasPsDamage', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Causar Dano de Sanidade (PS) através da Estrutura
                          </label>

                          {skill.structHasPsDamage && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Valor recomendável para Classe {skill.classLevel}:</span>
                                <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {classData.curaDanoPS.min} a {classData.curaDanoPS.max} PS
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Fórmula de Dano de PS (ex: 1d4, 4, etc.)"
                                  value={skill.structPsDamageRollFormula || ''}
                                  onChange={(e) => handleFormulaChange('structPsDamage', e.target.value, classData.curaDanoPS)}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structPsDamage', String(classData.curaDanoPS.min), classData.curaDanoPS)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Mín ({classData.curaDanoPS.min})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structPsDamage', String(classData.curaDanoPS.max), classData.curaDanoPS)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Máx ({classData.curaDanoPS.max})
                                </button>
                              </div>

                              {(() => {
                                const mult = STRUCTURE_CATEGORIES[skill.structureCategory]?.dmgMult || 1.0;
                                const originalVal = skill.structPsDamageExtrapolatedValue || 0;
                                const multipliedVal = Math.ceil(originalVal * mult);
                                const isDice = skill.structPsDamageExtrapolatedType === 'dice';
                                return (
                                  <div className="p-2.5 rounded border bg-slate-900 border-slate-850 space-y-1.5 text-[11px] text-slate-300">
                                    <div className="flex justify-between">
                                      <span>Custo Basal (Cura/Dano PS):</span>
                                      <strong className="text-amber-400">{getValidationLabel(skill.structPsDamageValueType || 'min')}</strong>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-850/40 pt-1.5">
                                      <span>Dano de PS Manual de Base:</span>
                                      <strong className="font-mono text-slate-200">{originalVal} PS</strong>
                                    </div>
                                    <div className="flex justify-between border-t border-slate-850/40 pt-1.5 text-xs text-slate-100 bg-amber-500/5 p-1 rounded">
                                      <span className="font-bold flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-amber-400" /> Dano de PS Efetivo x{mult}:</span>
                                      <span className="font-extrabold font-mono text-amber-300">{multipliedVal} PS {isDice && '(Estimado)'}</span>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </div>

                        {/* 5. APLICAR CONDIÇÕES ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasCondition ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasCondition}
                              onChange={(e) => setField('structHasCondition', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Aplicar Condições no Alvo através da Estrutura (Consome 1 Func., +2 Custo Máx)
                          </label>

                          {skill.structHasCondition && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div>
                                <label className="block text-[9px] text-slate-500 uppercase font-extrabold mb-1 tracking-wide">Nome da Condição</label>
                                <input
                                  type="text"
                                  placeholder="Ex: Queimadura, Sangramento, Fatigado..."
                                  value={skill.structConditionName || ''}
                                  onChange={(e) => setField('structConditionName', e.target.value)}
                                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                                />
                              </div>
                              <div>
                                <label className="block text-[9px] text-slate-500 uppercase font-extrabold mb-1 tracking-wide">Descrição Mecânica</label>
                                <textarea
                                  placeholder="Descreva o effect dessa condição no alvo de forma resumida..."
                                  value={skill.structConditionDescription || ''}
                                  onChange={(e) => setField('structConditionDescription', e.target.value)}
                                  rows={2}
                                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 resize-none leading-normal"
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 6. AMPLIFICAÇÃO DE DANO ESTRUTURA */}
                        {skill.classLevel >= 2 && classData.dmgAmp && (
                          <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasDmgAmp ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                            <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={!!skill.structHasDmgAmp}
                                onChange={(e) => setField('structHasDmgAmp', e.target.checked)}
                                className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                              />
                              Amplificação de Dano através da Estrutura
                            </label>

                            {skill.structHasDmgAmp && (
                              <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                                <div className="flex justify-between items-center text-[10px] text-slate-400">
                                  <span>Amplificação para Classe {skill.classLevel}:</span>
                                  <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                    {classData.dmgAmp.min} a {classData.dmgAmp.max}
                                  </span>
                                </div>

                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    placeholder="Ex: 2, 1d4..."
                                    value={skill.structDmgAmpRollFormula || ''}
                                    onChange={(e) => handleFormulaChange('structDmgAmp', e.target.value, classData.dmgAmp)}
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleFormulaChange('structDmgAmp', String(classData.dmgAmp?.min || 1), classData.dmgAmp)}
                                    className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none font-bold select-none"
                                  >
                                    Mín ({classData.dmgAmp.min})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleFormulaChange('structDmgAmp', String(classData.dmgAmp?.max || 4), classData.dmgAmp)}
                                    className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                  >
                                    Máx ({classData.dmgAmp.max})
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 7. VIDA TEMPORÁRIA ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasTempHp ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasTempHp}
                              onChange={(e) => setField('structHasTempHp', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Conceder Vida Temporária (PVt) através da Estrutura
                          </label>

                          {skill.structHasTempHp && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Recomendado para Classe {skill.classLevel}:</span>
                                <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {classData.tempHp.min} a {classData.tempHp.max} PVt
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Ex: 1d6, 4, etc..."
                                  value={skill.structTempHpRollFormula || ''}
                                  onChange={(e) => handleFormulaChange('structTempHp', e.target.value, classData.tempHp)}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structTempHp', String(classData.tempHp.min), classData.tempHp)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Mín ({classData.tempHp.min})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structTempHp', String(classData.tempHp.max), classData.tempHp)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Máx ({classData.tempHp.max})
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* 8. TOLERÂNCIA TEMPORÁRIA ESTRUTURA */}
                        {skill.classLevel >= 2 && classData.tempTol && (
                          <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasTempTol ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                            <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={!!skill.structHasTempTol}
                                onChange={(e) => setField('structHasTempTol', e.target.checked)}
                                className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                              />
                              Conceder Tolerância Temporária através da Estrutura
                            </label>

                            {skill.structHasTempTol && (
                              <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                                <div className="flex justify-between items-center text-[10px] text-slate-400">
                                  <span>Recomendado para Classe {skill.classLevel}:</span>
                                  <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                    {classData.tempTol?.min} a {classData.tempTol?.max}
                                  </span>
                                </div>

                                <div className="flex gap-2">
                                  <input
                                    type="text"
                                    placeholder="Ex: 2, 1d2..."
                                    value={skill.structTempTolRollFormula || ''}
                                    onChange={(e) => handleFormulaChange('structTempTol', e.target.value, classData.tempTol)}
                                    className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleFormulaChange('structTempTol', String(classData.tempTol?.min || 1), classData.tempTol)}
                                    className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none font-bold select-none"
                                  >
                                    Mín ({classData.tempTol?.min})
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleFormulaChange('structTempTol', String(classData.tempTol?.max || 2), classData.tempTol)}
                                    className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                  >
                                    Máx ({classData.tempTol?.max})
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        {/* 9. AMPLIFICAÇÃO DE PERÍCIAS ESTRUTURA */}
                        <div className={`p-3.5 rounded-lg border transition-all ${skill.structHasSkillAmp ? 'bg-amber-500/5 border-amber-500/25' : 'bg-slate-950 border-slate-850/65'}`}>
                          <label className="flex items-center gap-2 font-bold text-slate-200 text-xs cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={!!skill.structHasSkillAmp}
                              onChange={(e) => setField('structHasSkillAmp', e.target.checked)}
                              className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 cursor-pointer"
                            />
                            Amplificar/Modificar Perícias através da Estrutura
                          </label>

                          {skill.structHasSkillAmp && (
                            <div className="space-y-3 mt-3 ml-6 text-xs animate-fadeIn">
                              <div className="flex justify-between items-center text-[10px] text-slate-400">
                                <span>Modificador típico para Classe {skill.classLevel}:</span>
                                <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                                  {classData.skillMod.min} a {classData.skillMod.max}
                                </span>
                              </div>

                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Ex: +1, -1, +2, etc..."
                                  value={skill.structSkillAmpRollFormula || ''}
                                  onChange={(e) => handleFormulaChange('structSkillAmp', e.target.value, classData.skillMod)}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500 font-mono"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structSkillAmp', String(classData.skillMod.min), classData.skillMod)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none font-bold select-none"
                                >
                                  Mín ({classData.skillMod.min})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleFormulaChange('structSkillAmp', String(classData.skillMod.max), classData.skillMod)}
                                  className="bg-slate-800 hover:bg-slate-705 text-slate-200 px-2.5 py-1.5 rounded text-[11px] font-mono cursor-pointer font-bold select-none"
                                >
                                  Máx ({classData.skillMod.max})
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* ENHANCEMENT: EXTRA EFFECTS */}
                    <div className="bg-slate-950/30 p-4 border border-slate-850 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-bold text-slate-200 uppercase tracking-wide">
                          Efeitos de Combate da Estrutura
                        </label>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Permitido p/ Classe {skill.classLevel}: <strong>{classData.structureMaxEffects} efeitos</strong>
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-normal">
                        Cada efeito ativo consome 1 funcionalidade da habilidade e aumenta proporcionalmente as complexidades, seguindo as regras oficiais.
                      </p>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Ex: Alvos adjacentes sofrem 1d4 de Queimadura por terno..."
                          value={newEffectInput}
                          onChange={(e) => setNewEffectInput(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newEffectInput.trim()) return;
                            const currentList = skill.structureEffects || [];
                            if (currentList.length >= classData.structureMaxEffects) {
                              alert(`Sua classe limita as estruturas a no máximo ${classData.structureMaxEffects} efeitos.`);
                              return;
                            }
                            setField('structureEffects', [...currentList, newEffectInput.trim()]);
                            setNewEffectInput('');
                          }}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold px-3 py-1.5 rounded text-xs shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4 inline mr-1" /> Adicionar
                        </button>
                      </div>

                      {skill.structureEffects && skill.structureEffects.length > 0 && (
                        <div className="space-y-1.5 border-t border-slate-900 pt-3">
                          {skill.structureEffects.map((eff, index) => (
                            <div key={index} className="flex items-center justify-between gap-3 bg-slate-900 p-2 rounded-lg border border-slate-850">
                              <span className="text-xs text-slate-200 pl-1 font-sans">{eff}</span>
                              <button
                                type="button"
                                onClick={() => {
                                  const currentList = [...(skill.structureEffects || [])];
                                  currentList.splice(index, 1);
                                  setField('structureEffects', currentList);
                                }}
                                className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* ENHANCEMENT: PV BONUS */}
                    <div className="bg-slate-950/30 p-4 border border-slate-850 rounded-xl space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-1.5">
                        <label className="flex items-center gap-2 font-bold text-slate-100 text-xs cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={!!skill.hasStructurePvBonus}
                            onChange={(e) => setField('hasStructurePvBonus', e.target.checked)}
                            className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 focus:ring-0 cursor-pointer"
                          />
                          Adicionar Pontos de Vida (PV) Extras para a Estrutura?
                        </label>
                      </div>

                      {skill.hasStructurePvBonus && (
                        <div className="space-y-3 text-xs animate-fadeIn">
                          <div className="flex justify-between items-center text-[10px] text-slate-400 leading-normal">
                            <span>Variação de PV Adicional recomendada p/ Classe {skill.classLevel}:</span>
                            <span className="font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-semibold">
                              {classData.structurePvBonus.min} a {classData.structurePvBonus.max} PV
                            </span>
                          </div>

                          <div className="flex gap-2 items-center">
                            <input
                              type="text"
                              placeholder="Ex: 5, 2d6, 1d10, etc."
                              value={skill.structurePvBonusRollFormula || ''}
                              onChange={(e) => handleFormulaChange('structurePvBonus', e.target.value, classData.structurePvBonus)}
                              className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-350 focus:outline-none focus:border-amber-500 font-mono"
                            />
                            
                            <button
                              type="button"
                              onClick={() => handleFormulaChange('structurePvBonus', String(classData.structurePvBonus.min), classData.structurePvBonus)}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-2 rounded text-[11px] font-mono cursor-pointer"
                            >
                              Min ({classData.structurePvBonus.min})
                            </button>

                            <button
                              type="button"
                              onClick={() => handleFormulaChange('structurePvBonus', String(classData.structurePvBonus.max), classData.structurePvBonus)}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-2 rounded text-[11px] font-mono cursor-pointer"
                            >
                              Max ({classData.structurePvBonus.max})
                            </button>
                          </div>

                          {/* DYNAMIC SYNC VISUALS */}
                          <div className="p-2.5 rounded-lg border bg-slate-900 border-slate-850 grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                            <div>
                              <span>Classificação de Custo:</span>
                              <strong className={`block text-xs mt-0.5 font-bold ${
                                skill.structurePvBonusValueType === 'min' ? 'text-emerald-400' :
                                skill.structurePvBonusValueType === 'mid' ? 'text-blue-400' :
                                skill.structurePvBonusValueType === 'max' ? 'text-purple-400' : 'text-amber-400'
                              }`}>
                                {getValidationLabel(skill.structurePvBonusValueType)}
                              </strong>
                            </div>

                            <div>
                              <span>Máximo Estimado / Custo PE:</span>
                              <strong className="block text-xs mt-0.5 text-slate-100 font-mono">
                                {skill.structurePvBonusExtrapolatedValue} PV ({costBreakdown.structurePvBonusCost} PE)
                              </strong>
                            </div>
                          </div>

                        </div>
                      )}
                    </div>

                  </div>
                )}

              </div>
            )}
          </div>
          )}

          {/* TAB 3.2: INVOCAÇÃO DE CRIATURA */}
          {activeSubTab === 'summon' && (
            <div className="space-y-4">
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-4 animate-fadeIn">
                
                {/* MODERN CREATURE TOGGLE */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-4 bg-slate-900 border border-slate-800 rounded-xl gap-3 select-none">
                  <div>
                    <span className="font-extrabold text-xs uppercase text-amber-400 tracking-wider block">Invocação de Criatura de Combate</span>
                    <span className="text-[11px] text-slate-350 block mt-1 max-w-xl leading-relaxed">
                      Ative esta opção para conjurar uma criatura em campo. A classe da criatura será idêntica à classe selecionada na habilidade (<strong>Classe {skill.classLevel}</strong>). Consome 1 funcionalidade da habilidade do usuário.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextType = (skill.invocationType || 'none') === 'none' ? 'power' : 'none';
                      setField('invocationType', nextType);
                      setField('summonClass', skill.classLevel);
                    }}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none self-start sm:self-center ${
                      (skill.invocationType || 'none') !== 'none' ? 'bg-amber-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                        (skill.invocationType || 'none') !== 'none' ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* ATIVACAO WARNING */}
                {(skill.invocationType || 'none') !== 'none' && skill.activationType !== 'comum' && skill.activationType !== 'completa' && (
                  <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <strong>Aviso de Regra:</strong> Invocações só podem ter ativação de tipo <strong>Completa</strong> ou <strong>Comum</strong>. Modifique a ativação nas configurações de Ativação da habilidade (Aba 5) para manter a conformidade com as regras oficiais.
                    </div>
                  </div>
                )}

                {/* FORM CRIATURA PROPRIO PODER */}
                {(skill.invocationType || 'none') !== 'none' && (
                  <div className="space-y-4">
                    
                    {/* INFO CLASS & NIVEL */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {/* FIXED CLASSE CRIATURA (LOCKED TO CLASS LEVEL) */}
                      <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-lg flex flex-col justify-between">
                        <div>
                          <label className="block text-[10px] text-slate-450 uppercase tracking-wider font-semibold mb-1">Classe da Criatura</label>
                          <div className="flex flex-col gap-1.5 mt-2">
                            <span className="text-xs font-black text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded w-fit font-mono">
                              Classe {skill.classLevel}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium font-semibold italic flex items-center gap-1">
                              ✓ Sincronizada com a Habilidade
                            </span>
                          </div>
                        </div>
                        <span className="text-[9px] text-slate-500 block leading-tight mt-3">
                          A classe da criatura sempre espelha a classe da habilidade.
                        </span>
                      </div>

                      {/* NÍVEL DO INVOCADOR */}
                      <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-lg flex flex-col justify-between">
                        <div>
                          <label className="block text-[10px] text-slate-450 uppercase tracking-wider font-semibold mb-1">Nível do Personagem (Usuário)</label>
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={skill.summonCharacterLevel || 1}
                            onChange={(e) => setField('summonCharacterLevel', parseInt(e.target.value) || 1)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 mt-2 text-xs text-slate-100 focus:outline-none focus:border-amber-500 font-mono text-center"
                          />
                        </div>
                        <span className="text-[9px] text-slate-500 block leading-tight mt-3">
                          Define os multiplicadores de PV e de Estamina.
                        </span>
                      </div>

                      {/* MODO GRUPO */}
                      <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-lg flex flex-col justify-between">
                        <div>
                          <label className="block text-[10px] text-slate-450 uppercase tracking-wider font-semibold mb-1">Configuração de Grupo</label>
                          <div className="flex flex-col gap-2 mt-2">
                            <label className="flex items-center gap-2 text-xs text-slate-300 font-semibold cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={!!skill.summonIsGroup}
                                onChange={(e) => {
                                  setField('summonIsGroup', e.target.checked);
                                  if (!e.target.checked) setField('summonGroupMembers', 0);
                                }}
                                className="rounded border-slate-850 accent-amber-500 h-4 w-4 shrink-0"
                              />
                              <span>Conjurar em Grupo</span>
                            </label>
                            {skill.summonIsGroup && (
                              <div className="flex items-center justify-between gap-1 bg-slate-950/65 p-1.5 rounded border border-slate-850">
                                <span className="text-[9.5px] text-slate-400 font-bold shrink-0">Extras:</span>
                                <input
                                  type="number"
                                  min="0"
                                  max={SUMMON_CLASSES_MASTER_DATA[skill.classLevel]?.maxGroupSize || 1}
                                  value={skill.summonGroupMembers || 0}
                                  onChange={(e) => {
                                    const maxGr = SUMMON_CLASSES_MASTER_DATA[skill.classLevel]?.maxGroupSize || 1;
                                    let val = parseInt(e.target.value) || 0;
                                    if (val > maxGr) val = maxGr;
                                    setField('summonGroupMembers', val);
                                  }}
                                  className="w-16 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-xs text-slate-100 font-mono focus:outline-none text-center"
                                />
                              </div>
                            )}
                          </div>
                        </div>
                        <span className="text-[9px] text-slate-500 block leading-tight mt-3">
                          {skill.summonIsGroup 
                            ? `Máximo extra: ${SUMMON_CLASSES_MASTER_DATA[skill.classLevel]?.maxGroupSize} criatura(s) para Classe ${skill.classLevel}`
                            : 'Invoca uma única criatura principal.'}
                        </span>
                      </div>
                    </div>

                    {/* TAMANHO CRIATURA */}
                    <div className="space-y-3">
                      <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Tamanho da Criatura (Selecione um)</label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 text-xs">
                        {(Object.keys(SUMMON_SIZES_MASTER_DATA) as Array<keyof typeof SUMMON_SIZES_MASTER_DATA>).map((szName) => {
                          const sizeData = SUMMON_SIZES_MASTER_DATA[szName];
                          const isAllowed = sizeData.allowedClasses.includes(skill.classLevel);
                          const isSelected = (skill.summonSize || 'small') === szName;

                          return (
                            <button
                              key={szName}
                              type="button"
                              onClick={() => {
                                setField('summonSize', szName);
                              }}
                              className={`p-2.5 rounded-lg border text-center transition-all cursor-pointer flex flex-col justify-center items-center gap-1 ${
                                isSelected
                                  ? 'border-amber-500 bg-amber-500/10 text-amber-300 font-bold shadow-sm'
                                  : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                              }`}
                            >
                              <div className="flex items-center gap-1">
                                <span className="font-extrabold text-[11px] uppercase tracking-wider">{sizeData.label}</span>
                                {!isAllowed && (
                                  <span className="text-[8.5px] font-bold text-rose-400 bg-rose-500/10 px-1 py-0.2 rounded leading-none shrink-0" title={`Requer Classe C${Math.min(...sizeData.allowedClasses)}+`}>
                                    ⚠️
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono leading-none text-slate-500 font-semibold">
                                {sizeData.peCostModifier === 0 ? 'Grátis' : `+${sizeData.peCostModifier} PE`}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {/* SELECTED SIZE DETAILS PANEL */}
                      {(() => {
                        const sSize = skill.summonSize || 'small';
                        const sizeData = SUMMON_SIZES_MASTER_DATA[sSize];
                        if (!sizeData) return null;
                        const isAllowed = sizeData.allowedClasses.includes(skill.classLevel);

                        return (
                          <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-xl space-y-3 text-xs animate-fadeIn shadow-inner">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 border-b border-slate-800/85 pb-2">
                              <span className="text-slate-200 font-bold uppercase text-[11px] tracking-wide">
                                Detalhes do Tamanho: <span className="text-amber-400 font-extrabold">{sizeData.label}</span>
                              </span>
                              {!isAllowed ? (
                                <span className="text-[9.5px] bg-rose-500/10 border border-rose-500/25 text-rose-400 px-2.5 py-0.5 rounded font-extrabold uppercase tracking-wide self-start sm:self-auto">
                                  ⚠️ Requer Classe C{Math.min(...sizeData.allowedClasses)} ou superior
                                </span>
                              ) : (
                                <span className="text-[9.5px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded font-extrabold uppercase tracking-wide self-start sm:self-auto">
                                  ✓ Liberado para Classe {skill.classLevel}
                                </span>
                              )}
                            </div>

                            <p className="text-[11px] text-slate-350 leading-relaxed">
                              {sizeData.description}
                            </p>

                            <div className="grid grid-cols-3 gap-2.5 text-center">
                              <div className="bg-slate-950/70 border border-slate-900 px-2 py-2 rounded-lg flex flex-col justify-center">
                                <span className="text-[8.5px] text-slate-500 uppercase font-mono block font-semibold">bônus de vida</span>
                                <strong className="text-emerald-400 font-mono text-[11px] font-extrabold">+{sizeData.pvVal} PV</strong>
                              </div>
                              <div className="bg-slate-950/70 border border-slate-900 px-2 py-2 rounded-lg flex flex-col justify-center">
                                <span className="text-[8.5px] text-slate-500 uppercase font-mono block font-semibold font-semibold">defesa (ca)</span>
                                <strong className="text-blue-400 font-mono text-[11px] font-extrabold">{sizeData.ca} CA</strong>
                              </div>
                              <div className="bg-slate-950/70 border border-slate-900 px-2 py-2 rounded-lg flex flex-col justify-center">
                                <span className="text-[8.5px] text-slate-500 uppercase font-mono block font-semibold font-semibold">tolerância</span>
                                <strong className="text-amber-500 font-mono text-[11px] font-extrabold">+{sizeData.tolerance} Tol</strong>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    {/* STATS PREVIEW FICHA CARD */}
                    {(() => {
                      const sClass = skill.classLevel; // Locked to skill.classLevel
                      const sSize = skill.summonSize || 'small';
                      const cData = SUMMON_CLASSES_MASTER_DATA[sClass];
                      const szData = SUMMON_SIZES_MASTER_DATA[sSize];
                      if (!cData || !szData) return null;

                      const charLvl = skill.summonCharacterLevel || 1;
                      const baseHp = cData.baseHpOffset + (cData.baseHpMultiplier * charLvl);
                      const finalHp = baseHp + szData.pvVal;
                      const dmgExp = cData.baseDmg;
                      const dmgDisplay = szData.dmgMult === 1 ? dmgExp : `(${dmgExp}) x${szData.dmgMult}`;
                      const finalStamina = cData.baseStaminaOffset + (cData.baseStaminaMultiplier * charLvl);
                      const maxActiveSummons = Math.ceil(charLvl / 2);

                      return (
                        <div className="bg-slate-950 border-2 border-amber-500/25 p-4 rounded-xl space-y-3.5 shadow-xl">
                          <div className="border-b border-amber-500/15 pb-2 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 text-xs font-bold text-amber-400 uppercase tracking-wider">
                            <span>📋 Status de Combate da Criatura</span>
                            <span className="text-[9.5px] bg-amber-500/10 px-2 py-0.5 rounded text-amber-300 font-mono lowercase self-start sm:self-center">
                              limite: manter no máximo {maxActiveSummons} criatura(s) em campo
                            </span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                            <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex flex-col justify-center">
                              <span className="text-[9.5px] text-slate-450 block uppercase font-extrabold mb-1">Pontos de Vida</span>
                              <strong className="text-sm font-mono text-emerald-400 block">{finalHp} PV</strong>
                              <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">({baseHp} + {szData.pvVal})</span>
                            </div>

                            <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex flex-col justify-center">
                              <span className="text-[9.5px] text-slate-450 block uppercase font-extrabold mb-1">Defesa (CA)</span>
                              <strong className="text-sm font-mono text-blue-400 block">{szData.ca} CA</strong>
                              <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">conforme tamanho</span>
                            </div>

                            <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex flex-col justify-center">
                              <span className="text-[9.5px] text-slate-450 block uppercase font-extrabold mb-1">Tolerância</span>
                              <strong className="text-sm font-mono text-amber-400 block">+{szData.tolerance} Tol</strong>
                              <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">absorção direta</span>
                            </div>

                            <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex flex-col justify-center">
                              <span className="text-[9.5px] text-slate-450 block uppercase font-extrabold mb-1">Dano Base</span>
                              <strong className="text-sm font-mono text-rose-400 block truncate">{dmgDisplay}</strong>
                              <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">multiplicador x{szData.dmgMult}</span>
                            </div>

                            <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex flex-col justify-center">
                              <span className="text-[9.5px] text-slate-450 block uppercase font-extrabold mb-1">Estamina Base</span>
                              <strong className="text-sm font-mono text-teal-400 block">{finalStamina} Est</strong>
                              <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">({cData.baseStaminaOffset} + {cData.baseStaminaMultiplier}x Nível)</span>
                            </div>

                            <div className="bg-slate-900 border border-slate-850 p-2.5 rounded-lg flex flex-col justify-center">
                              <span className="text-[9.5px] text-slate-450 block uppercase font-extrabold mb-1">Resistência</span>
                              <strong className="text-sm font-mono text-purple-400 block">{cData.cd} CD</strong>
                              <span className="text-[9px] text-slate-500 block leading-tight mt-0.5">para confrontos</span>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* FUNCIONALIDADES DA CRIATURA */}
                    <div className="space-y-3 pt-3 border-t border-slate-900">
                      <div className="flex justify-between items-center text-xs">
                        <div>
                          <label className="block font-bold text-slate-200 uppercase tracking-wide">
                            Funcionalidades da Criatura
                          </label>
                          <span className="text-[10px] text-slate-500 mt-0.5 block leading-tight">
                            Atribua passivas, condições ou ações rúnicas exclusivas da criatura.
                          </span>
                        </div>
                        <span className="text-[11px] bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800 text-amber-400 font-mono font-semibold">
                          Alocadas: <strong>{(skill.summonFunctionalities || []).length} / {SUMMON_CLASSES_MASTER_DATA[skill.classLevel]?.funcCount}</strong>
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Ex: Escamas de Gelo (+2 CA passivo) ou Sopro Gelado (Dano de PS ao custo de Estamina)..."
                          value={newSummonFuncInput}
                          onChange={(e) => setNewSummonFuncInput(e.target.value)}
                          className="flex-1 bg-slate-950 border border-slate-800 rounded p-2 text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (!newSummonFuncInput.trim()) return;
                            const current = skill.summonFunctionalities || [];
                            const limit = SUMMON_CLASSES_MASTER_DATA[skill.classLevel]?.funcCount || 2;
                            if (current.length >= limit) {
                              alert(`Uma criatura de Classe ${skill.classLevel} suporta no máximo ${limit} funcionalidades.`);
                              return;
                            }
                            setField('summonFunctionalities', [...current, newSummonFuncInput.trim()]);
                            setNewSummonFuncInput('');
                          }}
                          className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold px-3 py-2 rounded text-xs shrink-0 cursor-pointer"
                        >
                          <Plus className="w-4 h-4 inline mr-1" /> Adicionar
                        </button>
                      </div>

                      {(skill.summonFunctionalities || []).length > 0 && (
                        <div className="space-y-1.5 border-t border-slate-900 pt-3">
                          {(skill.summonFunctionalities || []).map((eff, index) => (
                            <div key={index} className="flex items-center justify-between gap-3 bg-slate-900 p-2 rounded-lg border border-slate-850">
                              <span className="text-xs text-slate-250 font-medium pl-1 font-sans flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full shrink-0" />
                                {eff}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  const current = [...(skill.summonFunctionalities || [])];
                                  current.splice(index, 1);
                                  setField('summonFunctionalities', current);
                                }}
                                className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer shrink-0"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3.3: CRIAÇÃO DE FERRAMENTA */}
          {activeSubTab === 'tool' && (
            <div className="space-y-4">
              <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-slate-900 pb-2 font-semibold">
                  <label className="flex items-center gap-2.5 font-bold text-slate-100 text-xs cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={!!skill.isWeaponTool}
                      onChange={(e) => setField('isWeaponTool', e.target.checked)}
                      className="rounded border-slate-800 accent-amber-500 h-4.5 w-4.5 bg-slate-950 focus:ring-0 cursor-pointer text-slate-950"
                    />
                    Deseja criar/forjar uma Ferramenta de combate nesta Habilidade?
                  </label>
                </div>

                {!skill.isWeaponTool ? (
                  <div className="text-slate-450 text-xs py-2 leading-relaxed space-y-1.5">
                    <p>
                      Ferramentas de poder (como armas mecânicas, catalisadores arcanos ou armas de cerco) combinam dano físico com as mecânicas da habilidade.
                    </p>
                    <p className="text-slate-500 italic">
                      Habilite esta opção para configurar nome e fórmula de dano específicos da sua arma, acrescendo +2 PE de custo de forma regulamentar.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Nome da Arma / Ferramenta</label>
                        <input
                          type="text"
                          placeholder="Ex: Foice Rúnica, Martelo Sônico..."
                          value={skill.toolWeaponName || ''}
                          onChange={(e) => setField('toolWeaponName', e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-205 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-1.5">Dano Específico da Arma</label>
                        <input
                          type="text"
                          placeholder="Ex: 2d6, 1d12 (ignora limite médio de classe)"
                          value={skill.toolWeaponDmgFormula || ''}
                          onChange={(e) => setField('toolWeaponDmgFormula', e.target.value)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-205 font-mono focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>

                    {/* RESTRIÇÕES WARNING */}
                    {skill.activationType !== 'comum' && skill.activationType !== 'completa' && (
                      <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <strong>Restrição de Ativação:</strong> Ativação de criação de ferramenta só pode ser do tipo <strong>Completa</strong> ou <strong>Comum</strong>. Ajuste o tipo na Aba 5 para manter as regras.
                        </div>
                      </div>
                    )}

                    {/* REGRAS */}
                    <div className="p-3.5 bg-slate-900 border border-slate-855 rounded-lg space-y-2 text-[11px] leading-relaxed text-slate-400">
                      <strong className="text-xs text-slate-200 block font-bold">💡 Regras Especiais de Forja:</strong>
                      <ul className="list-disc pl-4 space-y-1">
                        <li><strong>Consumo de Recurso:</strong> Consome 1 funcionalidade da habilidade do portador (+1 PE).</li>
                        <li><strong>Aumento de Custo:</strong> Adiciona <b className="text-slate-200">+2 PE</b> adicionais ao custo total.</li>
                        <li><strong>Dano Customizado:</strong> A média de dano é desconsiderada, sendo permitidos amplificadores cumulativos como exceção!</li>
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: ALCANCE E IMOBILIZAÇÃO */}
      {activeTab === 'utils' && (
        <div className="space-y-4">
          
          {/* RANGE TYPE SELECTOR */}
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Configuração de Alcance</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setField('rangeType', 'focus')}
                className={`p-3 text-xs rounded-xl border text-left cursor-pointer transition-all ${
                  skill.rangeType === 'focus'
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-400 font-bold'
                    : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                }`}
              >
                <div className="font-bold text-xs">Foco (Standard)</div>
                <div className="text-[10px] text-slate-450 mt-1">Custo: +0 PE</div>
                <div className="text-[11px] text-slate-300 font-mono mt-0.5">Máx: {classData.focusRange}</div>
              </button>

              <button
                type="button"
                onClick={() => setField('rangeType', 'area')}
                className={`p-3 text-xs rounded-xl border text-left cursor-pointer transition-all ${
                  skill.rangeType === 'area'
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-400 font-bold'
                    : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                }`}
              >
                <div className="font-bold text-xs">Àrea (Vários alvos)</div>
                <div className="text-[10px] text-slate-450 mt-1">Custo: +1 PE</div>
                <div className="text-[11px] text-slate-300 font-mono mt-0.5">Máx: {classData.areaRange}</div>
              </button>

              <button
                type="button"
                onClick={() => setField('rangeType', 'long')}
                className={`p-3 text-xs rounded-xl border text-left cursor-pointer transition-all ${
                  skill.rangeType === 'long'
                    ? 'border-amber-500/50 bg-amber-500/10 text-amber-400 font-bold'
                    : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                }`}
              >
                <div className="font-bold text-xs font-bold">Longo Alcance</div>
                <div className="text-[10px] text-slate-450 mt-1">Custo: +2 PE</div>
                <div className="text-[10px] text-slate-500 mt-0.5 italic">Sem contato corporal</div>
              </button>
            </div>
          </div>

          {skill.rangeType === 'long' && (
            <div className="p-3 bg-slate-950/40 border border-slate-850 rounded-xl space-y-1.5 animate-fadeIn">
              <label className="block text-[9px] text-slate-550 uppercase font-semibold">Alvo Tipo de Longo Alcance</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-300">
                  <input
                    type="radio"
                    name="longRangeTargetType"
                    checked={skill.longRangeTargetType === 'single'}
                    onChange={() => setField('longRangeTargetType', 'single')}
                    className="accent-amber-500"
                  />
                  Alvo Único (1 Metro de alcance)
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs text-slate-300">
                  <input
                    type="radio"
                    name="longRangeTargetType"
                    checked={skill.longRangeTargetType === 'multiple'}
                    onChange={() => setField('longRangeTargetType', 'multiple')}
                    className="accent-amber-500"
                  />
                  Múltiplos Alvos (3 Metros de Área)
                </label>
              </div>
            </div>
          )}

          {/* IMMOBILIZATION AND extended time */}
          <div className="bg-slate-950/40 border border-slate-850 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <label className="flex items-center gap-2.5 font-bold text-slate-200 text-xs cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={skill.hasImmobilization}
                  onChange={(e) => setField('hasImmobilization', e.target.checked)}
                  className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 focus:ring-0 cursor-pointer text-slate-900"
                />
                Aplicar Imobilização ou Redução de Ação (+1 Custo PE)
              </label>
            </div>

            {skill.hasImmobilization && (
              <div className="space-y-3.5 text-xs animate-fadeIn">
                <div className="p-2.5 rounded bg-slate-900/50 text-[11px] text-slate-350 flex justify-between items-center border border-slate-850/60">
                  <span>Duração de Imobilização para a Classe {skill.classLevel}:</span>
                  <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded">{classData.immobilizationTurn}</span>
                </div>

                <label className="flex items-start gap-2.5 cursor-pointer p-3.5 bg-amber-500/5 border border-amber-500/10 rounded-lg select-none">
                  <input
                    type="checkbox"
                    checked={skill.isImmobilizationExtended}
                    onChange={(e) => setField('isImmobilizationExtended', e.target.checked)}
                    className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 focus:ring-0 mt-0.5 cursor-pointer text-slate-900"
                  />
                  <div>
                    <span className="font-bold text-amber-400 block mb-0.5">Ativar Tempo Estendido (+50% custo total, arredondado p/ cima)</span>
                    <span className="text-[10px] text-slate-400 block leading-normal">
                      Isso permite prolongar além do tempo obrigatório. <em>Aviso de Habituação:</em> Após 2 utilizações prolongadas no mesmo alvo, ele recebe bônus em defesas, vantagem ou imunidade em 3 sucessos!
                    </span>
                  </div>
                </label>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 4: ATIVAÇÃO E REDUÇÕES */}
      {activeTab === 'special' && (
        <div className="space-y-4">
          
          {/* BRUTAL SPECIAL FUNCTIONS */}
          <div className="bg-slate-950/20 border-2 border-slate-850/60 rounded-xl p-4 space-y-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block border-b border-slate-900 pb-1.5 mb-2">Ações Especiais Brutais</span>

            {/* Ações Sem Reação */}
            <div className="space-y-1">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs font-bold text-slate-200 select-none">
                <input
                  type="checkbox"
                  checked={skill.isNoReaction}
                  onChange={(e) => setField('isNoReaction', e.target.checked)}
                  className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 focus:ring-0 mt-0.5 cursor-pointer text-slate-900"
                />
                <div>
                  <span>Ação sem Reação? (+2 Custo, usa 1 Funcionalidade)</span>
                  <span className="block font-normal text-[10px] text-slate-400 mt-0.5">
                    Previne esquiva/bloqueio normais. Apenas AGI &ge; 10, classe Eficiente, ou habilidade Classe 3+.
                  </span>
                </div>
              </label>
            </div>

            {/* Ações Indefensáveis */}
            <div className="space-y-1 pt-2.5 border-t border-slate-900">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs font-bold text-slate-200 select-none">
                <input
                  type="checkbox"
                  checked={skill.isIndefensible}
                  onChange={(e) => setField('isIndefensible', e.target.checked)}
                  className="rounded border-slate-800 accent-amber-500 h-4 w-4 bg-slate-950 focus:ring-0 mt-0.5 cursor-pointer text-slate-900"
                />
                <div>
                  <span>Ação Indefensável? (+4 Custo, usa 1 Funcionalidade)</span>
                  <span className="block font-normal text-[10px] text-slate-404 mt-0.5">
                    Habilidade imbloqueável e dano irredutível. Apenas FOR &ge; 10, classe Lutador, ou habilidade Classe 4+.
                  </span>
                </div>
              </label>
            </div>
          </div>

          {/* ACTIVATION TYPES */}
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Tipo de Ativação / Gatilho</label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
              
              <button
                type="button"
                onClick={() => setField('activationType', 'bonus')}
                className={`p-2.5 border text-left rounded-lg transition-all cursor-pointer ${
                  skill.activationType === 'bonus' ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' : 'bg-slate-950 border-slate-850 text-slate-400'
                }`}
              >
                <span className="font-bold block">Bônus</span>
                <span className="text-[10px] text-slate-500 block">Rápida execução. Custo de PE normal.</span>
              </button>

              <button
                type="button"
                onClick={() => setField('activationType', 'bonus_reaction')}
                className={`p-2.5 border text-left rounded-lg transition-all cursor-pointer ${
                  skill.activationType === 'bonus_reaction' ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' : 'bg-slate-950 border-slate-850 text-slate-400'
                }`}
              >
                <span className="font-bold block">Bônus / Reação (+2 Custo)</span>
                <span className="text-[10px] text-slate-500 block">Pode ser empunhada instantaneamente ao sofrer ataque.</span>
              </button>

              <button
                type="button"
                onClick={() => setField('activationType', 'reacao')}
                className={`p-2.5 border text-left rounded-lg transition-all cursor-pointer ${
                  skill.activationType === 'reacao' ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' : 'bg-slate-950 border-slate-850 text-slate-400'
                }`}
              >
                <span className="font-bold block">Reação Pura (+2 Custo)</span>
                <span className="text-[10px] text-slate-500 block">Usada exclusivamente em contra-ataques ou desvios imediatos.</span>
              </button>

              <button
                type="button"
                onClick={() => setField('activationType', 'comum')}
                className={`p-2.5 border text-left rounded-lg transition-all cursor-pointer ${
                  skill.activationType === 'comum' ? 'bg-amber-500/10 border-amber-500/40 text-amber-400' : 'bg-slate-950 border-slate-850 text-slate-400'
                }`}
              >
                <span className="font-bold block">Comum (Preparo/Invocação)</span>
                <span className="text-[10px] text-slate-500 block">Prepara e usa. Custo de ativação é total, uso subsequente 1/3 PE.</span>
              </button>

              <button
                type="button"
                onClick={() => setField('activationType', 'completa')}
                className={`p-2.5 border text-left rounded-lg transition-all cursor-pointer md:col-span-2 ${
                  skill.activationType === 'completa' ? 'bg-purple-500/10 border-purple-500/40 text-purple-400' : 'bg-slate-950 border-slate-850 text-slate-400'
                }`}
              >
                <span className="font-bold block">Turno Completo / Complexa (-3 Custo)</span>
                <span className="text-[10px] text-slate-500 block">Necessita de canalização e do turno inteirinho sem mover-se.</span>
              </button>

            </div>
          </div>

          {/* DEBUFF RESISTANCE CUSTO REDUÇÃO */}
          <div>
            <label className="block text-[10px] text-slate-400 uppercase tracking-wider font-semibold mb-2">Redução por Debuff Auto-Aplicações</label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
              {[
                { id: 'none', label: 'Sem Redução', desc: 'Não debufa ninguém [-0 PE]' },
                { id: 'mid', label: 'Redução Média', desc: 'Debuffs medianos de CA/Vida [-1 PE]' },
                { id: 'max', label: 'Redução Máxima', desc: 'Debuff máximo de Atributos [-2 PE]' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setField('debuffReductionType', opt.id as any)}
                  className={`p-2 text-left rounded-lg border cursor-pointer transition-all ${
                    skill.debuffReductionType === opt.id
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400 font-bold'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'
                  }`}
                >
                  <span className="font-bold block text-[11px]">{opt.label}</span>
                  <span className="text-[9px] text-slate-550 block mt-0.5">{opt.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* HITKILL IN CLASS 5 */}
          {skill.classLevel === 5 && (
            <div className="p-3.5 bg-rose-500/5 border border-rose-500/20 rounded-xl space-y-1.5 animate-fadeIn">
              <label className="flex items-center gap-2 font-bold text-rose-450 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={skill.isHitkill}
                  onChange={(e) => setField('isHitkill', e.target.checked)}
                  className="rounded text-rose-500 accent-rose-500"
                />
                ⚠️ Esta é uma Habilidade de "Hitkill"?
              </label>
              <span className="block text-[10px] text-slate-400 leading-normal pl-5">
                Regra Especial: Habilidades de morte instantânea possuem <strong>tempo de recuperação estrito de 8 rodadas</strong> e são <strong>limitadas a apenas uma</strong> por personagem!
              </span>
            </div>
          )}

        </div>
      )}

      {/* FOOTER ACTION BUTTONS */}
      <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between gap-3">
        <span className="text-[10px] text-slate-500 flex items-center">
          *Suas edições são salvas automaticamente em tempo real!
        </span>
        
        <button
          onClick={() => onSaveSkill()}
          className="bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-slate-950 font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-xl cursor-pointer transition-all shadow-md transform hover:scale-[1.02]"
        >
          Salvar no Grimório
        </button>
      </div>

    </div>
  );
}
