/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Skill {
  id: string;
  name: string;
  description: string;
  classLevel: 1 | 2 | 3 | 4 | 5;

  // Character Information
  charClass: string; // e.g. "Lutador", "Eficiente", "Outro"
  mainAttribute: string; // e.g. "Força", "Agilidade", "Vigor", "Inteligência"
  attributeValue: number; // e.g. 4
  attributeBonusOverride: number | null; // Null means auto: Math.floor(value / 2)

  // Functionalities
  hasDamage: boolean;
  damageValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  damageExtrapolatedType: 'dice' | 'fixed';
  damageExtrapolatedValue: number;
  damageRollFormula: string; // e.g. "2d4", "3d4 + 2"

  hasHealing: boolean;
  healingValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  healingExtrapolatedType: 'dice' | 'fixed';
  healingExtrapolatedValue: number;
  healingRollFormula: string;

  hasPeRecovery: boolean;
  peRecoveryValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  peRecoveryExtrapolatedType: 'dice' | 'fixed';
  peRecoveryExtrapolatedValue: number;
  peRecoveryRollFormula: string;

  hasPeDamage: boolean;
  peDamageValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  peDamageExtrapolatedType: 'dice' | 'fixed';
  peDamageExtrapolatedValue: number;
  peDamageRollFormula: string;

  hasPsRecovery: boolean;
  psRecoveryValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  psRecoveryExtrapolatedType: 'dice' | 'fixed';
  psRecoveryExtrapolatedValue: number;
  psRecoveryRollFormula: string;

  hasPsDamage: boolean;
  psDamageValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  psDamageExtrapolatedType: 'dice' | 'fixed';
  psDamageExtrapolatedValue: number;
  psDamageRollFormula: string;

  // Amplification
  hasDmgAmp: boolean;
  dmgAmpValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  dmgAmpExtrapolatedType: 'dice' | 'fixed';
  dmgAmpExtrapolatedValue: number;
  dmgAmpRollFormula: string;

  hasTempHp: boolean;
  tempHpValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  tempHpExtrapolatedType: 'dice' | 'fixed';
  tempHpExtrapolatedValue: number;
  tempHpRollFormula: string;

  hasTempTol: boolean;
  tempTolValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  tempTolExtrapolatedType: 'dice' | 'fixed';
  tempTolExtrapolatedValue: number;
  tempTolRollFormula: string;

  hasSkillAmp: boolean;
  skillAmpValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  skillAmpExtrapolatedType: 'dice' | 'fixed';
  skillAmpExtrapolatedValue: number;
  skillAmpRollFormula: string;

  hasHitChanceAmp: boolean;
  hitChanceAmpValueType: 'min' | 'mid' | 'max'; // Chance de Acerto is discrete (usually only 1 value or small range)

  // Conditions
  hasCondition: boolean;
  conditionName: string;
  conditionDescription: string;

  // Custom Functionalities
  customFunctionalities: string[];

  // Immobilizations
  hasImmobilization: boolean;
  isImmobilizationExtended: boolean;

  // Range Configuration
  rangeType: 'focus' | 'area' | 'long';
  longRangeTargetType: 'single' | 'multiple'; // single (1m) or multiple (3m area)

  // Special Functions
  isNoReaction: boolean;
  isIndefensible: boolean;

  // Activatons
  activationType: 'bonus' | 'bonus_reaction' | 'comum' | 'completa' | 'reacao';

  // Reductions / Debuffs
  debuffReductionType: 'none' | 'mid' | 'max'; // no debuff, medium debuff (-1), or max debuff (-2)

  // Special Class 5
  isHitkill: boolean;

  // Structures System
  isStructure: boolean;
  structureType: 'artificial' | 'terrain';
  structureCategory: 'minuscule' | 'small' | 'medium' | 'large' | 'colossal';
  structureSize: number; // custom size in meters
  hasStructurePvBonus: boolean;
  structurePvBonusValueType: 'min' | 'mid' | 'max' | 'extrapolated';
  structurePvBonusExtrapolatedType: 'dice' | 'fixed';
  structurePvBonusExtrapolatedValue: number;
  structurePvBonusRollFormula: string;
  structureEffects: string[];
  
  // Structure-specific core functionalities (similar to standard functionalities)
  structHasDamage?: boolean;
  structDamageValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structDamageExtrapolatedType?: 'dice' | 'fixed';
  structDamageExtrapolatedValue?: number;
  structDamageRollFormula?: string;

  structHasHealing?: boolean;
  structHealingValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structHealingExtrapolatedType?: 'dice' | 'fixed';
  structHealingExtrapolatedValue?: number;
  structHealingRollFormula?: string;

  structHasPeRecovery?: boolean;
  structPeRecoveryValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structPeRecoveryExtrapolatedType?: 'dice' | 'fixed';
  structPeRecoveryExtrapolatedValue?: number;
  structPeRecoveryRollFormula?: string;

  structHasPeDamage?: boolean;
  structPeDamageValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structPeDamageExtrapolatedType?: 'dice' | 'fixed';
  structPeDamageExtrapolatedValue?: number;
  structPeDamageRollFormula?: string;

  structHasPsRecovery?: boolean;
  structPsRecoveryValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structPsRecoveryExtrapolatedType?: 'dice' | 'fixed';
  structPsRecoveryExtrapolatedValue?: number;
  structPsRecoveryRollFormula?: string;

  structHasPsDamage?: boolean;
  structPsDamageValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structPsDamageExtrapolatedType?: 'dice' | 'fixed';
  structPsDamageExtrapolatedValue?: number;
  structPsDamageRollFormula?: string;

  // Conditions for structure
  structHasCondition?: boolean;
  structConditionName?: string;
  structConditionDescription?: string;

  // Amplifications for structure
  structHasDmgAmp?: boolean;
  structDmgAmpValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structDmgAmpExtrapolatedType?: 'dice' | 'fixed';
  structDmgAmpExtrapolatedValue?: number;
  structDmgAmpRollFormula?: string;

  structHasTempHp?: boolean;
  structTempHpValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structTempHpExtrapolatedType?: 'dice' | 'fixed';
  structTempHpExtrapolatedValue?: number;
  structTempHpRollFormula?: string;

  structHasTempTol?: boolean;
  structTempTolValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structTempTolExtrapolatedType?: 'dice' | 'fixed';
  structTempTolExtrapolatedValue?: number;
  structTempTolRollFormula?: string;

  structHasSkillAmp?: boolean;
  structSkillAmpValueType?: 'min' | 'mid' | 'max' | 'extrapolated';
  structSkillAmpExtrapolatedType?: 'dice' | 'fixed';
  structSkillAmpExtrapolatedValue?: number;
  structSkillAmpRollFormula?: string;

  // Allocation of costs
  allocatedPe: number;
  allocatedPv: number;
  allocatedPs: number;

  // Invocação de Criaturas
  invocationType?: 'none' | 'pact' | 'power';
  pactAgreementText?: string;
  pactCostText?: string;
  pactPeCost?: number;

  summonClass?: 1 | 2 | 3 | 4 | 5;
  summonSize?: 'minuscule' | 'small' | 'medium' | 'large' | 'colossal';
  summonIsGroup?: boolean;
  summonGroupMembers?: number;
  summonCharacterLevel?: number;
  summonFunctionalities?: string[];

  // Criação de Ferramentas
  isWeaponTool?: boolean;
  toolWeaponName?: string;
  toolWeaponDmgFormula?: string;

  createdAt: number;
}

export interface RangeValues {
  min: number;
  max: number;
}

export interface ClassData {
  levelReq: string;
  maxFunctionalities: number;
  costRange: RangeValues;
  damagePV: RangeValues;
  healingPV: RangeValues;
  curaDanoPE: RangeValues;
  curaDanoPS: RangeValues;
  conditionsLimit: number;
  immobilizationTurn: string;
  dmgAmp: RangeValues | null;
  tempHp: RangeValues;
  tempTol: RangeValues | null;
  skillMod: RangeValues;
  hitChance: RangeValues | null;
  duration: string;
  focusRange: string;
  areaRange: string;
  hitChanceCd: string;
  habilidadeStatusCd: string;
  cdBonus: number;
  structurePvBonus: RangeValues;
  structureMaxEffects: number;
}

export const CLASSES_MASTER_DATA: Record<1 | 2 | 3 | 4 | 5, ClassData> = {
  1: {
    levelReq: "1+",
    maxFunctionalities: 2,
    costRange: { min: 0, max: 8 },
    damagePV: { min: 4, max: 8 },
    healingPV: { min: 2, max: 4 },
    curaDanoPE: { min: 2, max: 4 },
    curaDanoPS: { min: 1, max: 2 },
    conditionsLimit: 1,
    immobilizationTurn: "1 Turno",
    dmgAmp: null, // ---
    tempHp: { min: 2, max: 4 },
    tempTol: null, // ---
    skillMod: { min: 1, max: 1 }, // labeled "1" 
    hitChance: null, // ---
    duration: "1 Rodada",
    focusRange: "4 Metros",
    areaRange: "3 Metros",
    hitChanceCd: "---",
    habilidadeStatusCd: "---",
    cdBonus: 0,
    structurePvBonus: { min: 8, max: 12 },
    structureMaxEffects: 2,
  },
  2: {
    levelReq: "5+",
    maxFunctionalities: 3,
    costRange: { min: 4, max: 16 },
    damagePV: { min: 8, max: 14 },
    healingPV: { min: 4, max: 8 },
    curaDanoPE: { min: 4, max: 8 },
    curaDanoPS: { min: 2, max: 4 },
    conditionsLimit: 2,
    immobilizationTurn: "2 Turnos",
    dmgAmp: { min: 1, max: 4 },
    tempHp: { min: 4, max: 8 },
    tempTol: { min: 2, max: 4 },
    skillMod: { min: 1, max: 3 },
    hitChance: { min: 1, max: 1 }, // labeled "1"
    duration: "2 Rodadas",
    focusRange: "6 Metros",
    areaRange: "5 Metros",
    hitChanceCd: "8 rodadas",
    habilidadeStatusCd: "---",
    cdBonus: 2,
    structurePvBonus: { min: 12, max: 16 },
    structureMaxEffects: 3,
  },
  3: {
    levelReq: "10+",
    maxFunctionalities: 4,
    costRange: { min: 6, max: 24 },
    damagePV: { min: 14, max: 24 },
    healingPV: { min: 8, max: 16 },
    curaDanoPE: { min: 8, max: 16 },
    curaDanoPS: { min: 4, max: 8 },
    conditionsLimit: 3,
    immobilizationTurn: "4 Turnos",
    dmgAmp: { min: 4, max: 12 },
    tempHp: { min: 8, max: 14 },
    tempTol: { min: 4, max: 6 },
    skillMod: { min: 3, max: 5 },
    hitChance: { min: 1, max: 2 },
    duration: "4 Rodadas",
    focusRange: "8 Metros",
    areaRange: "7 Metros",
    hitChanceCd: "6 rodadas",
    habilidadeStatusCd: "---",
    cdBonus: 4,
    structurePvBonus: { min: 16, max: 20 },
    structureMaxEffects: 4,
  },
  4: {
    levelReq: "16+",
    maxFunctionalities: 5,
    costRange: { min: 10, max: 30 },
    damagePV: { min: 24, max: 38 },
    healingPV: { min: 16, max: 30 },
    curaDanoPE: { min: 16, max: 24 },
    curaDanoPS: { min: 8, max: 12 },
    conditionsLimit: 4,
    immobilizationTurn: "6 Turnos",
    dmgAmp: { min: 12, max: 22 },
    tempHp: { min: 14, max: 24 },
    tempTol: { min: 6, max: 10 },
    skillMod: { min: 5, max: 7 },
    hitChance: { min: 1, max: 4 },
    duration: "6 Rodadas",
    focusRange: "10 Metros",
    areaRange: "9 Metros",
    hitChanceCd: "4 rodadas",
    habilidadeStatusCd: "---",
    cdBonus: 8,
    structurePvBonus: { min: 24, max: 28 },
    structureMaxEffects: 5,
  },
  5: {
    levelReq: "3+",
    maxFunctionalities: 5,
    costRange: { min: 16, max: 42 },
    damagePV: { min: 38, max: 56 },
    healingPV: { min: 30, max: 48 },
    curaDanoPE: { min: 24, max: 36 },
    curaDanoPS: { min: 12, max: 18 },
    conditionsLimit: 4,
    immobilizationTurn: "8 Turnos",
    dmgAmp: { min: 22, max: 34 },
    tempHp: { min: 24, max: 36 },
    tempTol: { min: 10, max: 16 },
    skillMod: { min: 7, max: 10 },
    hitChance: { min: 1, max: 6 },
    duration: "8 Rodadas",
    focusRange: "12 Metros",
    areaRange: "11 Metros",
    hitChanceCd: "2 rodadas",
    habilidadeStatusCd: "8 rodadas",
    cdBonus: 16,
    structurePvBonus: { min: 28, max: 32 },
    structureMaxEffects: 5,
  }
};

export interface StructureCategoryData {
  label: string;
  cost: number;
  pv: number;
  ca: number;
  tol: number;
  dur: string;
  classes: number[];
  dmgMult: number;
  minSize: number;
  maxSize: number;
  sizePrompt: string;
}

export const STRUCTURE_CATEGORIES: Record<'minuscule' | 'small' | 'medium' | 'large' | 'colossal', StructureCategoryData> = {
  minuscule: { label: 'Minúscula', cost: 0, pv: 4, ca: 20, tol: 0, dur: '1 Rodada', classes: [1, 2, 3, 4, 5], dmgMult: 0.5, minSize: 0.1, maxSize: 0.4, sizePrompt: 'Até 0,4m (comprimento de um rato)' },
  small: { label: 'Pequena', cost: 0, pv: 8, ca: 16, tol: 1, dur: '2 Rodadas', classes: [1, 2, 3, 4, 5], dmgMult: 1.0, minSize: 0.5, maxSize: 1.5, sizePrompt: 'De 0,5m até 1,5m (tamanho de uma criança)' },
  medium: { label: 'Média', cost: 2, pv: 12, ca: 12, tol: 2, dur: '4 Rodadas', classes: [2, 3, 4, 5], dmgMult: 1.5, minSize: 1.6, maxSize: 4.9, sizePrompt: 'De 1,6m até 4,9m (Até 5m)' },
  large: { label: 'Grande', cost: 4, pv: 24, ca: 8, tol: 6, dur: '6 Rodadas', classes: [3, 4, 5], dmgMult: 2.0, minSize: 5.0, maxSize: 19.9, sizePrompt: 'A partir de 5,0m até 19,9m (5m ou mais)' },
  colossal: { label: 'Colossal', cost: 8, pv: 50, ca: 4, tol: 10, dur: '8 Rodadas', classes: [4, 5], dmgMult: 4.0, minSize: 20.0, maxSize: 500.0, sizePrompt: 'A partir de 20,0m até 50,0m (+1 PE/m adicional)' },
};

export interface SummonClassData {
  label: string;
  funcCount: number;
  conditionsLimit: number;
  skillsLimit: string; // "0-3" etc.
  maxGroupSize: number;
  baseHpFormula: string; // e.g. "4 + 2x Nível"
  baseHpMultiplier: number; // e.g. 2 for "2x Nível" e.g. 4 for base"
  baseHpOffset: number; 
  baseDmg: string; // "2", "2d4", etc.
  baseStaminaFormula: string; 
  baseStaminaOffset: number;
  baseStaminaMultiplier: number;
  cd: number; // Confronto Direto
  basePeCost: number;
  groupPeCost: number;
}

export const SUMMON_CLASSES_MASTER_DATA: Record<1 | 2 | 3 | 4 | 5, SummonClassData> = {
  1: {
    label: 'Invocação Classe 1',
    funcCount: 2,
    conditionsLimit: 1,
    skillsLimit: '0-3',
    maxGroupSize: 4,
    baseHpFormula: '4 + 2x Nível',
    baseHpOffset: 4,
    baseHpMultiplier: 2,
    baseDmg: '2',
    baseStaminaFormula: '8 + 2x Nível',
    baseStaminaOffset: 8,
    baseStaminaMultiplier: 2,
    cd: 10,
    basePeCost: 3,
    groupPeCost: 1,
  },
  2: {
    label: 'Invocação Classe 2',
    funcCount: 3,
    conditionsLimit: 2,
    skillsLimit: '0-5',
    maxGroupSize: 3,
    baseHpFormula: '8 + 2x Nível',
    baseHpOffset: 8,
    baseHpMultiplier: 2,
    baseDmg: '2d4',
    baseStaminaFormula: '16 + 2x Nível',
    baseStaminaOffset: 16,
    baseStaminaMultiplier: 2,
    cd: 12,
    basePeCost: 5,
    groupPeCost: 2,
  },
  3: {
    label: 'Invocação Classe 3',
    funcCount: 4,
    conditionsLimit: 3,
    skillsLimit: '0-8',
    maxGroupSize: 2,
    baseHpFormula: '16 + 2x Nível',
    baseHpOffset: 16,
    baseHpMultiplier: 2,
    baseDmg: '3d6',
    baseStaminaFormula: '24 + 2x Nível',
    baseStaminaOffset: 24,
    baseStaminaMultiplier: 2,
    cd: 14,
    basePeCost: 7,
    groupPeCost: 4,
  },
  4: {
    label: 'Invocação Classe 4',
    funcCount: 5,
    conditionsLimit: 4,
    skillsLimit: '0-12',
    maxGroupSize: 1,
    baseHpFormula: '24 + 2x Nível',
    baseHpOffset: 24,
    baseHpMultiplier: 2,
    baseDmg: '4d8',
    baseStaminaFormula: '32 + 2x Nível',
    baseStaminaOffset: 32,
    baseStaminaMultiplier: 2,
    cd: 16,
    basePeCost: 10,
    groupPeCost: 5,
  },
  5: {
    label: 'Invocação Classe 5',
    funcCount: 6,
    conditionsLimit: 4,
    skillsLimit: '0-15',
    maxGroupSize: 1,
    baseHpFormula: '32 + 2x Nível',
    baseHpOffset: 32,
    baseHpMultiplier: 2,
    baseDmg: '5d10',
    baseStaminaFormula: '48 + 2x Nível',
    baseStaminaOffset: 48,
    baseStaminaMultiplier: 2,
    cd: 18,
    basePeCost: 15,
    groupPeCost: 7,
  }
};

export interface SummonSizeData {
  label: string;
  peCostModifier: number;
  dmgMult: number;
  pvVal: number;
  ca: number;
  tolerance: number;
  allowedClasses: number[];
  description: string;
}

export const SUMMON_SIZES_MASTER_DATA: Record<'minuscule' | 'small' | 'medium' | 'large' | 'colossal', SummonSizeData> = {
  minuscule: {
    label: 'Minúscula',
    peCostModifier: -1,
    dmgMult: 0.5,
    pvVal: 2,
    ca: 18,
    tolerance: 0,
    allowedClasses: [1, 2, 3, 4, 5],
    description: 'Criaturas minúsculas do tamanho de um rato. Frágeis e causam pouco dano sozinhas.',
  },
  small: {
    label: 'Pequena',
    peCostModifier: 0,
    dmgMult: 1.0,
    pvVal: 4,
    ca: 16,
    tolerance: 0,
    allowedClasses: [1, 2, 3, 4, 5],
    description: 'Criaturas pequenas do tamanho de uma criança. Frágeis, porém já causam um pouco de dano.',
  },
  medium: {
    label: 'Média',
    peCostModifier: 1,
    dmgMult: 1.5,
    pvVal: 8,
    ca: 14,
    tolerance: 2,
    allowedClasses: [2, 3, 4, 5],
    description: 'Criaturas de até 3 metros. Geralmente têm a mesma resistência de um ser humano.',
  },
  large: {
    label: 'Grande',
    peCostModifier: 2,
    dmgMult: 2.0,
    pvVal: 16,
    ca: 12,
    tolerance: 4,
    allowedClasses: [3, 4, 5],
    description: 'Criaturas a partir de 5 metros. Extremamente resistentes, além de causarem grandes quantidades de dano.',
  },
  colossal: {
    label: 'Colossal',
    peCostModifier: 4,
    dmgMult: 4.0,
    pvVal: 32,
    ca: 10,
    tolerance: 8,
    allowedClasses: [4, 5],
    description: 'Criaturas a partir de 20 metros. Extremamente resistentes e causam danos avassaladores.',
  }
};

