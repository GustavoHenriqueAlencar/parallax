/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Skill, CLASSES_MASTER_DATA, STRUCTURE_CATEGORIES, SUMMON_CLASSES_MASTER_DATA, SUMMON_SIZES_MASTER_DATA } from '../types';
import { calculateSkillCost } from '../utils';
import { 
  Dices, Copy, Zap, Heart, Brain, Info, Check, Shield, Move, EyeOff,
  Flame, Sparkles, RefreshCw, AlertTriangle, Hammer
} from 'lucide-react';

interface SkillVisualCardProps {
  skill: Skill;
  onUpdateSkill: (updated: Partial<Skill>) => void;
}

export default function SkillVisualCard({ skill, onUpdateSkill }: SkillVisualCardProps) {
  const [copied, setCopied] = useState(false);
  const [rollResult, setRollResult] = useState<{
    text: string;
    total: number;
    details: string;
  } | null>(null);
  const [isRolling, setIsRolling] = useState(false);

  const costBreakdown = calculateSkillCost(skill);
  const classData = CLASSES_MASTER_DATA[skill.classLevel];

  // 1. Calculate Attribute Bonus
  // "se um personagem tiver 4 em Força, o bônus será 2" -> usually Atributo / 2 or customized
  const autoBonus = Math.floor(skill.attributeValue / 2);
  const finalBonus = skill.attributeBonusOverride !== null ? skill.attributeBonusOverride : autoBonus;
  
  // 2. CD Base
  // "CD começa em 10 para todas. Acrescenta-se bônus do atributo... e Bônus de CD da Classe"
  const finalCD = 10 + finalBonus + classData.cdBonus;

  // 3. Keep cost partitions in bounds when total updates
  const totalCost = costBreakdown.finalClampedTotal;

  useEffect(() => {
    // If allocated PE is greater than totalCost, clamp it
    // Note: stamina (PE) minimum must always be 1
    const partsSum = skill.allocatedPe + skill.allocatedPv + skill.allocatedPs;
    
    if (partsSum !== totalCost || skill.allocatedPe < 1) {
      // Re-distribute safely
      const defaultPe = Math.max(1, totalCost);
      onUpdateSkill({
        allocatedPe: defaultPe,
        allocatedPv: 0,
        allocatedPs: 0
      });
    }
  }, [totalCost, skill.id]);

  const handlePartitionChange = (type: 'pe' | 'pv' | 'ps', value: number) => {
    let intVal = Math.max(0, Math.floor(value));
    
    if (type === 'pe') {
      intVal = Math.max(1, intVal); // Minimum stamina is always 1 PE
      if (intVal > totalCost) intVal = totalCost;
      
      // Calculate remainder
      const remainingForOthers = totalCost - intVal;
      // Balance PV first, then PS
      const newPv = Math.min(remainingForOthers, skill.allocatedPv);
      const newPs = remainingForOthers - newPv;
      
      onUpdateSkill({
        allocatedPe: intVal,
        allocatedPv: newPv,
        allocatedPs: newPs
      });
    } else if (type === 'pv') {
      const maxPv = totalCost - 1; // leave at least 1 PE
      if (intVal > maxPv) intVal = maxPv;
      
      const newPs = totalCost - skill.allocatedPe - intVal;
      if (newPs >= 0) {
        onUpdateSkill({
          allocatedPv: intVal,
          allocatedPs: newPs
        });
      } else {
        // If they exceed, push PE or reduce others
        const newPe = Math.max(1, totalCost - intVal);
        onUpdateSkill({
          allocatedPe: newPe,
          allocatedPv: intVal,
          allocatedPs: 0
        });
      }
    } else { // ps
      const maxPs = totalCost - 1; // leave at least 1 PE
      if (intVal > maxPs) intVal = maxPs;
      
      const newPv = totalCost - skill.allocatedPe - intVal;
      if (newPv >= 0) {
        onUpdateSkill({
          allocatedPs: intVal,
          allocatedPv: newPv
        });
      } else {
        const newPe = Math.max(1, totalCost - intVal);
        onUpdateSkill({
          allocatedPe: newPe,
          allocatedPs: intVal,
          allocatedPv: 0
        });
      }
    }
  };

  // Discord Copy formatter
  const handleCopyDiscord = () => {
    let effectStr = '';
    
    if (skill.hasDamage) {
      const dmgType = skill.damageValueType === 'extrapolated' ? 'Extrapolado' : 
                     skill.damageValueType === 'max' ? 'Máximo' : 
                     skill.damageValueType === 'mid' ? 'Médio' : 'Mínimo';
      effectStr += `• **Dano**: ${skill.damageRollFormula || `${classData.damagePV.min} - ${classData.damagePV.max}`} PV (Tipo: ${dmgType})\n`;
    }
    if (skill.hasHealing) {
      effectStr += `• **Cura**: ${skill.healingRollFormula || 'reconstrução'} PV\n`;
    }
    if (skill.hasPeRecovery) {
      effectStr += `• **Recup. PE**: ${skill.peRecoveryRollFormula}\n`;
    }
    if (skill.hasPsRecovery) {
      effectStr += `• **Recup. Sanidade (PS)**: ${skill.psRecoveryRollFormula}\n`;
    }
    if (skill.hasCondition) {
      effectStr += `• **Condição**: ${skill.conditionName} (${skill.conditionDescription || 'Sempre no máximo'})\n`;
    }
    
    // Custom stuff
    if (skill.customFunctionalities && skill.customFunctionalities.length > 0) {
      skill.customFunctionalities.forEach(cf => {
        effectStr += `• **Efeito Adicional**: ${cf}\n`;
      });
    }

    if (skill.hasImmobilization) {
      effectStr += `• **Imobilização**: Ativo por ${classData.immobilizationTurn}${skill.isImmobilizationExtended ? ' (Tempo Estendido: +50% custo)' : ''}\n`;
    }

    // Structure metadata copy
    if (skill.isStructure) {
      const cat = STRUCTURE_CATEGORIES[skill.structureCategory];
      const structPV = cat ? (cat.pv + (skill.structureType === 'artificial' && skill.hasStructurePvBonus ? skill.structurePvBonusExtrapolatedValue : 0)) : 0;
      const typeLabel = skill.structureType === 'artificial' ? 'Invocação Artificial' : 'Modificação de Terreno';
      
      effectStr += `• **Estrutura (${typeLabel})**: Categoria: ${cat?.label ?? ''} | Tamanho: ${skill.structureSize || 3}m (Alcance: ${Math.ceil((skill.structureSize || 3) / 2)}m)\n`;
      effectStr += `  • *Status*: PV: ${structPV} | CA: ${cat?.ca ?? 10} | Tol.: ${cat?.tol ?? 0} | Duração: ${cat?.dur ?? '1 Rodada'}\n`;
      effectStr += `  • *Desgaste*: Perde 1d6 de PV por rodada ao término do ciclo.\n`;
      if (skill.structureType === 'artificial' && skill.structureEffects && skill.structureEffects.length > 0) {
        skill.structureEffects.forEach((eff, i) => {
          effectStr += `  • *Efeito #${i+1}*: ${eff}\n`;
        });
      }
    }

    // Invocação de Criatura copy
    if (skill.invocationType && skill.invocationType !== 'none') {
      const sLvl = skill.summonClass || skill.classLevel || 1;
      const cD = SUMMON_CLASSES_MASTER_DATA[sLvl];
      const sD = SUMMON_SIZES_MASTER_DATA[skill.summonSize || 'small'];
      if (cD && sD) {
        const charLvl = skill.summonCharacterLevel || 1;
        const finalHp = cD.baseHpOffset + (cD.baseHpMultiplier * charLvl) + sD.pvVal;
        effectStr += `• **Invocação de Criatura de Combate**: Classe: ${sLvl} | Tamanho: ${sD.label}\n`;
        effectStr += `  • *Estatísticas*: PV: ${finalHp} | CA: ${sD.ca} | Tol: ${sD.tolerance} | Dano Estimado: ${cD.baseDmg}${sD.dmgMult !== 1 ? ` x${sD.dmgMult}` : ''}\n`;
        if (skill.summonIsGroup) effectStr += `  • *Modo Grupo*: Convoca total de ${1 + (skill.summonGroupMembers || 0)} criaturas ao local\n`;
        if (skill.summonFunctionalities && skill.summonFunctionalities.length > 0) {
          skill.summonFunctionalities.forEach((cf, i) => {
            effectStr += `  • *Funcionalidade #${i+1}*: ${cf}\n`;
          });
        }
      }
    }

    // Ferramenta copy
    if (skill.isWeaponTool) {
      effectStr += `• **Forja de Ferramenta de Combate**: ${skill.toolWeaponName || 'Ferramenta Rúnica'}\n`;
      effectStr += `  • *Dano Customizado*: ${skill.toolWeaponDmgFormula || 'Customizado'} (Ignora limite médio de classe, permite amplificações)\n`;
    }

    // Special traits
    if (skill.isNoReaction) effectStr += `• *Ação sem Reação* (Sem desvios/esquivas fáceis)\n`;
    if (skill.isIndefensible) effectStr += `• *Ação Indefensável* (Dano imbloqueável)\n`;
    if (skill.isHitkill) effectStr += `• ⚠️ **Habilidade Hitkill** (8 rodadas de Recup., limite 1/personagem)\n`;

    const activationLabel = 
      skill.activationType === 'bonus' ? 'Ação Bônus' :
      skill.activationType === 'bonus_reaction' ? 'Bônus / Reação' :
      skill.activationType === 'comum' ? `Comum (${totalCost}/${Math.max(1, Math.ceil(totalCost/3))} PE)` :
      skill.activationType === 'completa' ? 'Turno Completo' : 'Reação';

    const rangeLabel = 
      skill.rangeType === 'focus' ? `Foco (${classData.focusRange})` :
      skill.rangeType === 'area' ? `Área (${classData.areaRange})` : 
      `Longo Alcance (${skill.longRangeTargetType === 'single' ? '1m' : '3m Área'})`;

    const costAllocationDetails = `${skill.allocatedPe} PE` + 
      (skill.allocatedPv > 0 ? ` + ${skill.allocatedPv} Vida` : '') + 
      (skill.allocatedPs > 0 ? ` + ${skill.allocatedPs} Sanidade` : '');

    const costDisplay = skill.hasImmobilization && skill.isImmobilizationExtended
      ? `${costBreakdown.preMultiplierTotal}/${costBreakdown.finalClampedTotal} PE (Opcional c/ Tempo Estendido)`
      : `${totalCost} PE (${costAllocationDetails})`;

    const textToCopy = `>>> ⚔️ **${skill.name || 'Habilidade Sem Nome'}** (Classe ${skill.classLevel})
*${skill.description || 'Sem descrição'}*

**📐 INFORMAÇÕES TÉCNICAS:**
• **Classe da Habilidade**: Classe ${skill.classLevel} (Nível req.: ${classData.levelReq})
• **Custo Total**: **${costDisplay}**
• **Ativação**: ${activationLabel}
• **Dificuldade (CD)**: **CD ${finalCD}** (com atributo bônus +${finalBonus})
• **Alcance**: ${rangeLabel}
• **Duração Base**: ${classData.duration}

**⚡ EFEITOS E FUNCIONALIDADES:**
${effectStr || '• Nenhuma funcionalidade descrita comercialmente.'}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Dice simulation roller helper
  const rollDice = () => {
    setIsRolling(true);
    setRollResult(null);

    setTimeout(() => {
      // Search for roll formula (primary: damage, secondary: healing, tertiary: PE)
      let activeFormula = '1d20';
      let statName = 'Iniciativa/D20';

      if (skill.hasDamage) {
        activeFormula = skill.damageRollFormula || `1d${classData.damagePV.max}`;
        statName = 'Dano';
      } else if (skill.hasHealing) {
        activeFormula = skill.healingRollFormula || `1d${classData.healingPV.max}`;
        statName = 'Cura';
      } else if (skill.hasPeRecovery) {
        activeFormula = skill.peRecoveryRollFormula || '1d4';
        statName = 'Recup. PE';
      } else if (skill.hasPsRecovery) {
        activeFormula = skill.psRecoveryRollFormula || '1d2';
        statName = 'Recup. PS';
      }

      // Roll parser (e.g. "2d4", "3d6 + 2", "10")
      try {
        const formula = activeFormula.trim().toLowerCase();
        
        // Match standard format: {quantity}d{sides} with optional optional modifier +/- {modifier}
        const diceRegex = /^(\d+)d(\d+)(?:\s*([+-])\s*(\d+))?$/;
        const match = formula.match(diceRegex);

        if (match) {
          const qty = parseInt(match[1]);
          const sides = parseInt(match[2]);
          const sign = match[3];
          const modifier = match[4] ? parseInt(match[4]) : 0;

          const rolls: number[] = [];
          let diceSum = 0;
          for (let i = 0; i < qty; i++) {
            const roll = Math.floor(Math.random() * sides) + 1;
            rolls.push(roll);
            diceSum += roll;
          }

          let total = diceSum;
          if (sign === '+') total += modifier;
          if (sign === '-') total -= modifier;

          const steps = rolls.join(' + ') + (modifier ? ` ${sign} ${modifier}` : '');
          setRollResult({
            text: `${statName}: ${total}`,
            total: total,
            details: `Rola [${formula}] ➔ (${steps})`
          });
        } else {
          // If pure number constant
          const num = parseInt(formula);
          if (!isNaN(num)) {
            setRollResult({
              text: `${statName}: ${num}`,
              total: num,
              details: `Valor Fixo Conforme Habilidade`
            });
          } else {
            // Fallback random between min and max
            const fallbackSides = classData.damagePV.max;
            const fallbackRoll = Math.floor(Math.random() * fallbackSides) + 1;
            setRollResult({
              text: `${statName}: ${fallbackRoll}`,
              total: fallbackRoll,
              details: `Fórmula ilegível. Rolou D${fallbackSides} de contingência.`
            });
          }
        }
      } catch (err) {
        setRollResult({
          text: 'Falha no Lançamento',
          total: 0,
          details: 'Erro de formatação de dado.'
        });
      } finally {
        setIsRolling(false);
      }
    }, 600);
  };

  const getActivationLabel = () => {
    switch(skill.activationType) {
      case 'bonus': return 'Ação Bônus';
      case 'bonus_reaction': return 'Bônus / Reação';
      case 'comum': return 'Comum (Ação Simples)';
      case 'completa': return 'Completa (Turno Inteiro)';
      case 'reacao': return 'Reação (Consome Reação)';
    }
  };

  return (
    <div className="sticky top-6 bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl h-fit">
      
      {/* CARD GOLD RAIL DECORATION */}
      <div className={`h-2.5 w-full bg-gradient-to-r ${
        skill.classLevel === 5 ? 'from-rose-650 via-rose-500 to-amber-600' : 'from-amber-600 via-amber-400 to-amber-700'
      }`} />

      {/* HEADER WITH CLASS INSIGNIA */}
      <div className="p-5 pb-3 bg-slate-900 border-b border-slate-850/60 relative">
        <span className={`text-[9px] font-bold text-slate-100 uppercase tracking-widest px-2 py-0.5 rounded-full absolute top-5 right-5 ${
          skill.classLevel === 5 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
        }`}>
          Classe {skill.classLevel}
        </span>
        
        <h3 className="font-sans font-bold text-xl text-slate-100 tracking-tight leading-none mb-1 mr-20">
          {skill.name || "Habilidade sem Nome"}
        </h3>
        <p className="text-xs text-slate-405 leading-relaxed truncate max-w-[280px]">
          {skill.description || "Insira uma breve descrição sobre este poder..."}
        </p>
      </div>

      <div className="p-5 pb-4 space-y-4 text-xs">
        
        {/* ACTION INFO MATRIX METADATA */}
        <div className="grid grid-cols-2 gap-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800/40">
          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-mono">Dificuldade (CD)</span>
            <span className="font-bold text-slate-100 flex items-center gap-1.5 mt-0.5">
              <Shield className="w-3.5 h-3.5 text-amber-500" />
              CD {finalCD}
              <span className="text-[10px] text-slate-400 font-normal">({10 + classData.cdBonus} + {finalBonus} ATR)</span>
            </span>
          </div>

          <div>
            <span className="text-[10px] text-slate-500 uppercase block font-mono">Ativação</span>
            <span className="font-semibold text-slate-200 block truncate mt-0.5" title={getActivationLabel()}>
              {getActivationLabel()}
            </span>
          </div>

          <div className="pt-2 border-t border-slate-800/50">
            <span className="text-[10px] text-slate-500 uppercase block font-mono">Alcance</span>
            <span className="font-semibold text-slate-200 mt-0.5 flex items-center gap-1 truncate" title={skill.rangeType === 'focus' ? `Foco - ${classData.focusRange}` : `Área - ${classData.areaRange}`}>
              <Move className="w-3 h-3 text-sky-400" />
              {skill.rangeType === 'focus' && `Foco (${classData.focusRange})`}
              {skill.rangeType === 'area' && `Área (${classData.areaRange})`}
              {skill.rangeType === 'long' && `Longo (${skill.longRangeTargetType === 'single' ? '1m' : '3m Área'})`}
            </span>
          </div>

          <div className="pt-2 border-t border-slate-800/50">
            <span className="text-[10px] text-slate-500 uppercase block font-mono">Duração</span>
            <span className="font-semibold text-slate-200 block mt-0.5">
              {classData.duration}
            </span>
          </div>
        </div>

        {/* STRUCTURE PANEL PREVIEW */}
        {!!skill.isStructure && (() => {
          const cat = STRUCTURE_CATEGORIES[skill.structureCategory];
          if (!cat) return null;
          const pvBonus = (skill.structureType === 'artificial' && skill.hasStructurePvBonus) ? skill.structurePvBonusExtrapolatedValue : 0;
          const totalPv = cat.pv + pvBonus;
          const typeLabel = skill.structureType === 'artificial' ? 'Invocação Artificial' : 'Modificação de Terreno';
          
          return (
            <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl space-y-2 animate-fadeIn">
              <div className="flex items-center gap-1.5 border-b border-slate-800 pb-1.5 text-amber-400">
                <Hammer className="w-4 h-4 text-amber-500 shrink-0" />
                <span className="font-extrabold uppercase font-sans text-xs tracking-wider">Estrutura: {cat.label}</span>
                <span className="text-[10px] text-slate-450 ml-auto bg-slate-950 px-2 py-0.5 rounded border border-slate-800 leading-none">
                  {typeLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-350">
                <div className="bg-slate-950 px-2 py-1.5 rounded border border-slate-850/50">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Pontos de Vida (PV)</span>
                  <span className="font-bold text-slate-100 font-mono text-xs">
                    {totalPv} PV {pvBonus > 0 && <span className="text-[9.5px] text-slate-400 font-normal">({cat.pv} + {pvBonus})</span>}
                  </span>
                </div>

                <div className="bg-slate-950 px-2 py-1.5 rounded border border-slate-850/50">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Defesa (CA)</span>
                  <span className="font-bold text-slate-100 font-mono text-xs">CA {cat.ca}</span>
                </div>

                <div className="bg-slate-950 px-2 py-1.5 rounded border border-slate-850/50">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Resistência (Tol.)</span>
                  <span className="font-bold text-slate-100 font-mono text-xs">{cat.tol} Tol.</span>
                </div>

                <div className="bg-slate-950 px-2 py-1.5 rounded border border-slate-850/50">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Duração Base</span>
                  <span className="font-bold text-slate-100 font-mono text-xs">{cat.dur}</span>
                </div>

                <div className="col-span-2 bg-slate-950 px-2 py-1.5 rounded border border-slate-850/50">
                  <span className="text-[9px] text-slate-500 uppercase font-mono block">Tamanho & Alcance de Projeção</span>
                  <span className="font-semibold text-slate-200 text-xs">
                    Comprimento: <strong className="font-mono text-slate-100">{skill.structureSize || 3}m</strong> | Alcance: <strong className="font-mono text-amber-400">{Math.ceil((skill.structureSize || 3) / 2)}m</strong>
                  </span>
                </div>
              </div>

              {skill.structureType === 'artificial' && (
                skill.structHasDamage || 
                skill.structHasHealing || 
                skill.structHasPeRecovery || 
                skill.structHasPeDamage || 
                skill.structHasPsRecovery || 
                skill.structHasPsDamage ||
                skill.structHasCondition ||
                skill.structHasDmgAmp ||
                skill.structHasTempHp ||
                skill.structHasTempTol ||
                skill.structHasSkillAmp
              ) && (
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <span className="text-[10px] text-slate-450 uppercase tracking-wider font-extrabold block mb-1">Funcionalidades Acopladas</span>
                  <div className="space-y-1.5">
                    {skill.structHasDamage && (() => {
                      const orig = skill.structDamageExtrapolatedValue || 0;
                      const mult = cat.dmgMult || 1.0;
                      const finalDmg = Math.ceil(orig * mult);
                      const isDice = skill.structDamageExtrapolatedType === 'dice';
                      return (
                        <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                          <span className="text-slate-300">💥 Dano de Vida (PV):</span>
                          <strong className="font-mono text-amber-400">
                            {finalDmg} PV {isDice && '(Estimado)'} <span className="text-[9px] text-slate-500 font-normal">({orig} x{mult})</span>
                          </strong>
                        </div>
                      );
                    })()}

                    {skill.structHasHealing && (
                      <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                        <span className="text-slate-300">💖 Cura de Vida (PV):</span>
                        <strong className="font-mono text-emerald-400">
                          {skill.structHealingExtrapolatedValue || 0} PV
                        </strong>
                      </div>
                    )}

                    {skill.structHasPeRecovery && (() => {
                      const finalVal = skill.structPeRecoveryExtrapolatedValue || 0;
                      const isDice = skill.structPeRecoveryExtrapolatedType === 'dice';
                      return (
                        <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                          <span className="text-slate-300">⚡ Recuperação de Energia (PE):</span>
                          <strong className="font-mono text-teal-400">
                            {finalVal} PE {isDice && '(Estimado)'}
                          </strong>
                        </div>
                      );
                    })()}

                    {skill.structHasPeDamage && (() => {
                      const orig = skill.structPeDamageExtrapolatedValue || 0;
                      const mult = cat.dmgMult || 1.0;
                      const finalVal = Math.ceil(orig * mult);
                      const isDice = skill.structPeDamageExtrapolatedType === 'dice';
                      return (
                        <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                          <span className="text-slate-300">⚡ Dano de Energia (PE):</span>
                          <strong className="font-mono text-rose-400">
                            {finalVal} PE {isDice && '(Estimado)'} <span className="text-[9px] text-slate-500 font-normal">({orig} x{mult})</span>
                          </strong>
                        </div>
                      );
                    })()}

                    {skill.structHasPsRecovery && (() => {
                      const finalVal = skill.structPsRecoveryExtrapolatedValue || 0;
                      const isDice = skill.structPsRecoveryExtrapolatedType === 'dice';
                      return (
                        <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                          <span className="text-slate-300">🧠 Recuperação de Sanidade (PS):</span>
                          <strong className="font-mono text-teal-400">
                            {finalVal} PS {isDice && '(Estimado)'}
                          </strong>
                        </div>
                      );
                    })()}

                    {skill.structHasPsDamage && (() => {
                      const orig = skill.structPsDamageExtrapolatedValue || 0;
                      const mult = cat.dmgMult || 1.0;
                      const finalVal = Math.ceil(orig * mult);
                      const isDice = skill.structPsDamageExtrapolatedType === 'dice';
                      return (
                        <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                          <span className="text-slate-300">🧠 Dano de Sanidade (PS):</span>
                          <strong className="font-mono text-rose-400">
                            {finalVal} PS {isDice && '(Estimado)'} <span className="text-[9px] text-slate-500 font-normal">({orig} x{mult})</span>
                          </strong>
                        </div>
                      );
                    })()}

                    {skill.structHasCondition && skill.structConditionName && (
                      <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-300">⚠️ Aplica Condição:</span>
                          <strong className="text-amber-500">
                            {skill.structConditionName}
                          </strong>
                        </div>
                        {skill.structConditionDescription && (
                          <div className="text-[9px] text-slate-400 font-normal leading-tight">
                            {skill.structConditionDescription}
                          </div>
                        )}
                      </div>
                    )}

                    {skill.structHasDmgAmp && (
                      <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                        <span className="text-slate-300">📈 Amplificação de Dano:</span>
                        <strong className="font-mono text-amber-300">
                          +{skill.structDmgAmpExtrapolatedValue || 0}
                        </strong>
                      </div>
                    )}

                    {skill.structHasTempHp && (
                      <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                        <span className="text-slate-300">🛡️ Vida Temporária (PV):</span>
                        <strong className="font-mono text-emerald-400">
                          +{skill.structTempHpExtrapolatedValue || 0}
                        </strong>
                      </div>
                    )}

                    {skill.structHasTempTol && (
                      <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                        <span className="text-slate-300">✊ Tolerância Temporária:</span>
                        <strong className="font-mono text-amber-400">
                          +{skill.structTempTolExtrapolatedValue || 0}
                        </strong>
                      </div>
                    )}

                    {skill.structHasSkillAmp && (
                      <div className="text-[11px] bg-slate-950 p-1.5 rounded border border-slate-850/50 flex items-center justify-between">
                        <span className="text-slate-300">🎲 Amplificador de Perícias:</span>
                        <strong className="font-mono text-amber-300">
                          +{skill.structSkillAmpExtrapolatedValue || 0}
                        </strong>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {skill.structureType === 'artificial' && skill.structureEffects && skill.structureEffects.length > 0 && (
                <div className="pt-2 border-t border-slate-800">
                  <span className="text-[10px] text-slate-450 uppercase tracking-wider font-extrabold block mb-1">Efeitos de Combate Ativos</span>
                  <ul className="space-y-1 list-none pl-0">
                    {skill.structureEffects.map((eff, index) => (
                      <li key={index} className="text-[11px] text-slate-300 leading-normal pl-2 border-l-2 border-amber-500/50">
                        {eff}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="text-[9px] text-slate-500 leading-snug italic pt-1 border-t border-slate-800/40">
                *Nota: Perde 1d6 de PV por rodada ao final da duração base.
              </div>
            </div>
          );
        })()}

        {/* SUMMON PANEL PREVIEW */}
        {skill.invocationType && skill.invocationType !== 'none' && (() => {
          const sClass = skill.classLevel || skill.summonClass || 1;
          const sSize = skill.summonSize || 'small';
          const cData = SUMMON_CLASSES_MASTER_DATA[sClass];
          const szData = SUMMON_SIZES_MASTER_DATA[sSize];
          if (!cData || !szData) return null;

          const charLvl = skill.summonCharacterLevel || 1;
          const baseHp = cData.baseHpOffset + (cData.baseHpMultiplier * charLvl);
          const finalHp = baseHp + szData.pvVal;
          const finalStamina = cData.baseStaminaOffset + (cData.baseStaminaMultiplier * charLvl);

          return (
            <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl space-y-2.5 animate-fadeIn">
              <div className="flex items-center gap-1.5 border-b border-slate-800 pb-1.5 text-amber-400">
                <span className="font-extrabold uppercase font-sans text-xs tracking-wider">👾 Criatura de Combate (Classe {sClass})</span>
                {skill.summonIsGroup && (
                  <span className="text-[9px] bg-amber-500/15 text-amber-300 border border-amber-500/20 px-2 py-0.5 rounded leading-none shrink-0 ml-auto font-mono">
                    Grupo (x{1 + (skill.summonGroupMembers || 0)})
                  </span>
                )}
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-350">
                <div className="bg-slate-950 px-2 py-1.5 rounded border border-slate-850/50">
                  <span className="text-[8.5px] text-slate-500 uppercase font-mono block">Vida (PV)</span>
                  <strong className="font-bold text-emerald-400 font-mono text-[11px] block">{finalHp} PV</strong>
                </div>
                <div className="bg-slate-950 px-2 py-1.5 rounded border border-slate-850/50">
                  <span className="text-[8.5px] text-slate-500 uppercase font-mono block">Defesa (CA)</span>
                  <strong className="font-bold text-blue-400 font-mono text-[11px] block">{szData.ca} CA</strong>
                </div>
                <div className="bg-slate-950 px-2 py-1.5 rounded border border-slate-855/50">
                  <span className="text-[8.5px] text-slate-500 uppercase font-mono block">Tolerância</span>
                  <strong className="font-bold text-amber-500 font-mono text-[11px] block">+{szData.tolerance} Tol</strong>
                </div>
                <div className="bg-slate-950 px-2 py-1.5 rounded border border-slate-850/50 col-span-3 flex justify-between items-center text-[10.5px]">
                  <span className="text-slate-400">Dano: <b className="font-mono text-slate-200">{cData.baseDmg}{szData.dmgMult !== 1 && ` x${szData.dmgMult}`}</b></span>
                  <span className="text-slate-400">Estamina: <b className="font-mono text-slate-200">{finalStamina}</b></span>
                  <span className="text-slate-400">CD Confronto: <b className="font-mono text-purple-400">{cData.cd} CD</b></span>
                </div>
              </div>

              {skill.summonFunctionalities && skill.summonFunctionalities.length > 0 && (
                <div className="pt-2 border-t border-slate-800 space-y-1">
                  <span className="text-[9px] text-slate-450 uppercase tracking-wider font-extrabold block">Funcionalidades Acopladas</span>
                  {skill.summonFunctionalities.map((func, i) => (
                    <div key={i} className="text-[10px] bg-slate-950 px-2 py-1 rounded text-slate-300 leading-normal flex items-start gap-1">
                      <span className="text-amber-400 shrink-0 mt-0.5">•</span>
                      <span>{func}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })()}

        {/* WEAPON TOOL PANEL PREVIEW */}
        {!!skill.isWeaponTool && (
          <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-xl space-y-2 animate-fadeIn">
            <div className="flex items-center gap-1.5 border-b border-slate-800 pb-1.5 text-slate-200">
              <span className="font-extrabold uppercase font-sans text-xs tracking-wider">⚔️ Ferramenta de Poder</span>
            </div>
            <p className="text-xs text-slate-350">
              Conjura ou empunha a arma sagrada: <strong className="text-slate-100 font-bold">{skill.toolWeaponName || 'Ferramenta Sem Nome'}</strong>
            </p>
            <div className="bg-slate-950 p-2 rounded border border-slate-850 flex items-center justify-between text-xs">
              <span className="text-slate-450">Dano Específico Customizado:</span>
              <strong className="text-rose-450 font-mono font-bold text-sm tracking-wide">{skill.toolWeaponDmgFormula || 'Não Especificado'}</strong>
            </div>
          </div>
        )}

        {/* ACTIVE ALLOCATION OF COST (PE, PV, PS) */}
        <div>
          <div className="flex items-center justify-between mb-2 select-none">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Distribuição do Custo Custodiado</span>
            <span className="font-mono text-amber-400 font-bold bg-amber-500/10 px-2 py-0.5 rounded text-[11px]">
              {skill.hasImmobilization && skill.isImmobilizationExtended ? (
                <span>Total: {costBreakdown.preMultiplierTotal} a {costBreakdown.finalClampedTotal} PE</span>
              ) : (
                <span>Total: {totalCost} PE</span>
              )}
            </span>
          </div>

          {/* Allocation Sliders in Grid */}
          <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-xl space-y-3.5 shadow-inner">
            
            {/* Stamina / PE Slider */}
            <div>
              <div className="flex justify-between items-center text-[11px] mb-1">
                <span className="text-amber-400 font-bold flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 shrink-0" /> Stamina/Energia (PE)
                </span>
                <span className="font-mono font-bold bg-amber-500/10 text-amber-300 px-1.5 py-0.5 rounded text-[11px]">
                  {skill.allocatedPe}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max={totalCost}
                value={skill.allocatedPe}
                onChange={(e) => handlePartitionChange('pe', parseInt(e.target.value))}
                className="w-full accent-amber-500 h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer"
              />
              <span className="text-[9px] text-slate-500 block mt-0.5">PE mínimo obrigatório é sempre 1.</span>
            </div>

            {/* Health / PV Slider */}
            <div>
              <div className="flex justify-between items-center text-[11px] mb-1">
                <span className="text-rose-450 font-bold flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 shrink-0 text-rose-550" /> Pontos de Vida (PV)
                </span>
                <span className="font-mono font-bold bg-rose-500/10 text-rose-350 px-1.5 py-0.5 rounded text-[11px]">
                  {skill.allocatedPv}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={Math.max(0, totalCost - 1)}
                value={skill.allocatedPv}
                onChange={(e) => handlePartitionChange('pv', parseInt(e.target.value))}
                disabled={totalCost <= 1}
                className="w-full accent-rose-500 h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              />
            </div>

            {/* Sanity / PS Slider */}
            <div>
              <div className="flex justify-between items-center text-[11px] mb-1">
                <span className="text-indigo-400 font-bold flex items-center gap-1">
                  <Brain className="w-3.5 h-3.5 shrink-0 text-indigo-400" /> Sanidade/Mental (PS)
                </span>
                <span className="font-mono font-bold bg-indigo-500/10 text-indigo-300 px-1.5 py-0.5 rounded text-[11px]">
                  {skill.allocatedPs}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={Math.max(0, totalCost - 1)}
                value={skill.allocatedPs}
                onChange={(e) => handlePartitionChange('ps', parseInt(e.target.value))}
                disabled={totalCost <= 1}
                className="w-full accent-indigo-500 h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
              />
            </div>

          </div>
        </div>

        {/* MATHEMATICAL COST LOG/FLOW BREAKDOWN */}
        <div className="bg-slate-950 border border-slate-850 p-3 rounded-lg font-mono text-[10px] text-slate-400 leading-relaxed space-y-1">
          <div className="text-[9px] uppercase text-slate-500 font-bold pb-1 mb-1 border-b border-slate-850/60 flex justify-between items-center">
            <span>Demonstração de Cálculo (Custo)</span>
            <Info className="w-3.5 h-3.5 text-slate-500" />
          </div>
          
          <div className="flex justify-between">
            <span>Custo Mínimo Inicial Classe {skill.classLevel}:</span>
            <span className="text-slate-350 font-semibold">+{costBreakdown.baseCost} PE</span>
          </div>

          <div className="flex justify-between">
            <span>Funcionalidades ({costBreakdown.functionalitiesCount}):</span>
            <span className="text-slate-350">+{costBreakdown.functionalitiesCost} PE</span>
          </div>

          {costBreakdown.isStructure && (
            <>
              <div className="flex justify-between text-amber-500/95 font-semibold">
                <span>Invocação da Estrutura:</span>
                <span>+{costBreakdown.structureBaseCost} PE</span>
              </div>
              {costBreakdown.structureCategoryCost > 0 && (
                <div className="flex justify-between text-amber-500/95 font-semibold">
                  <span>Categoria ({skill.structureCategory}):</span>
                  <span>+{costBreakdown.structureCategoryCost} PE</span>
                </div>
              )}
            </>
          )}

          {costBreakdown.summonCost > 0 && (
            <div className="flex justify-between text-amber-500/95 font-semibold">
              <span>Invocação de Criatura:</span>
              <span>+{costBreakdown.summonCost} PE</span>
            </div>
          )}

          {costBreakdown.toolCost > 0 && (
            <div className="flex justify-between text-slate-350">
              <span>Ferramenta de Poder:</span>
              <span>+{costBreakdown.toolCost} PE</span>
            </div>
          )}

          {costBreakdown.valueModifiersCost > 0 && (
            <div className="flex justify-between">
              <span>Valores (Dano/Cura Extrapolação):</span>
              <span className="text-slate-350">+{costBreakdown.valueModifiersCost} PE</span>
            </div>
          )}

          {costBreakdown.conditionsCost > 0 && (
            <div className="flex justify-between">
              <span>Custos de Condição (+2 em Máximo):</span>
              <span className="text-slate-350">+{costBreakdown.conditionsCost} PE</span>
            </div>
          )}

          {costBreakdown.immobilizationCost > 0 && (
            <div className="flex justify-between">
              <span>Efeito Imobilização/Inibidor:</span>
              <span className="text-slate-350">+{costBreakdown.immobilizationCost} PE</span>
            </div>
          )}

          {costBreakdown.rangeCost > 0 && (
            <div className="flex justify-between">
              <span>Ajuste de Área/Longo Alcance:</span>
              <span className="text-slate-350">+{costBreakdown.rangeCost} PE</span>
            </div>
          )}

          {costBreakdown.specialFunctionsCost > 0 && (
            <div className="flex justify-between">
              <span>Funções Especiais Brutais:</span>
              <span className="text-slate-350">+{costBreakdown.specialFunctionsCost} PE</span>
            </div>
          )}

          {costBreakdown.activationModifier !== 0 && (
            <div className="flex justify-between">
              <span>Modificador de Ativação:</span>
              <span className={costBreakdown.activationModifier > 0 ? 'text-slate-350' : 'text-emerald-400'}>
                {costBreakdown.activationModifier > 0 ? `+${costBreakdown.activationModifier}` : costBreakdown.activationModifier} PE
              </span>
            </div>
          )}

          {costBreakdown.debuffReduction < 0 && (
            <div className="flex justify-between">
              <span>Redução de Custo por Debuffs aplicados:</span>
              <span className="text-emerald-400">{costBreakdown.debuffReduction} PE</span>
            </div>
          )}

          {costBreakdown.wasClampedToClassMin && (
            <div className="text-[9px] text-amber-500/90 italic flex items-center gap-1 py-0.5 leading-snug">
              <AlertTriangle className="w-3 h-3 text-amber-500 shrink-0" />
              Arredondado p/ Mínimo da Classe ({costBreakdown.classMinimum} PE)!
            </div>
          )}

          {costBreakdown.hasExtendedImmobilization && (
            <div className="flex justify-between text-amber-500 pt-0.5 border-t border-slate-900/50">
              <span>Tempo Estendido Imobilização (+50%):</span>
              <span>+{costBreakdown.extendedImmobilizationCost} PE</span>
            </div>
          )}

          <div className="flex justify-between text-amber-400 font-bold border-t border-slate-800/80 pt-1.5 mt-1 text-[11px]">
            <span>Custo Final Calculado:</span>
            <span>
              {skill.hasImmobilization && skill.isImmobilizationExtended ? (
                <span>{costBreakdown.preMultiplierTotal} a {costBreakdown.finalClampedTotal} PE</span>
              ) : (
                <span>{totalCost} PE</span>
              )}
            </span>
          </div>

          {/* Ativação comum split display */}
          {skill.activationType === 'comum' && (
            <div className="bg-amber-500/5 border border-amber-500/10 p-2 rounded mt-2 text-[10px] leading-relaxed text-amber-400/90 font-sans">
              <strong>Preparo Comum (Ativação/Utilização):</strong> Para esta habilidade, consome-se <strong>{totalCost} PE</strong> na invocação padrão, e apenas <strong>{Math.max(1, Math.ceil(totalCost / 3))} PE</strong> nos turnos de efetivação subsequentes.
              <span className="block text-[9px] text-slate-500 mt-1">Dividido como {totalCost}/{Math.max(1, Math.ceil(totalCost/3))} PE.</span>
            </div>
          )}
        </div>

        {/* INTERACTIVE DICE ROLLER SIMULATOR */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Simulador de Confronto</span>
            <Flame className="w-3.5 h-3.5 text-rose-500" />
          </div>

          <div className="flex gap-2">
            <button
              onClick={rollDice}
              disabled={isRolling}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-550 hover:to-amber-650 text-slate-950 font-bold text-xs uppercase tracking-wider py-2 px-3 rounded-lg transition-all cursor-pointer shadow-md disabled:opacity-40"
            >
              <Dices className={`w-4 h-4 ${isRolling ? 'animate-spin' : ''}`} />
              {isRolling ? 'Rolando...' : 'Lançar Dados'}
            </button>
            
            {rollResult && (
              <button
                onClick={() => setRollResult(null)}
                className="px-2.5 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-slate-200 rounded-lg Transition-colors"
                title="Limpar resultado"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {rollResult && (
            <div className="mt-2.5 bg-slate-950 border border-slate-850 p-2.5 rounded-lg text-center animate-pulse">
              <span className="block text-amber-400 font-bold text-sm tracking-wide">
                {rollResult.text}
              </span>
              <span className="block text-[9px] text-slate-550 font-mono mt-0.5">
                {rollResult.details}
              </span>
            </div>
          )}
        </div>

        {/* ONE-CLICK DISCORD EXPORT TOOL */}
        <button
          onClick={handleCopyDiscord}
          className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl shadow-md transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              Copiado para Área de Transferência!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-indigo-200" />
              Copiar Ficha Compacta (Formato Discord)
            </>
          )}
        </button>

      </div>
    </div>
  );
}
