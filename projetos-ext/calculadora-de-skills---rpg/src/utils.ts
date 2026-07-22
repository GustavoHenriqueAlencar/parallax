/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Skill, CLASSES_MASTER_DATA, ClassData, STRUCTURE_CATEGORIES, 
  SUMMON_CLASSES_MASTER_DATA, SUMMON_SIZES_MASTER_DATA 
} from './types';

export interface CostBreakdown {
  baseCost: number;
  functionalitiesCount: number;
  functionalitiesCost: number;
  valueModifiersCost: number;
  conditionsCost: number;
  immobilizationCost: number;
  rangeCost: number;
  specialFunctionsCost: number;
  activationModifier: number;
  debuffReduction: number;
  preMultiplierTotal: number;
  hasExtendedImmobilization: boolean;
  extendedImmobilizationCost: number;
  finalClampedTotal: number;
  wasClampedToClassMin: boolean;
  classMinimum: number;
  // Structures breakdown
  isStructure: boolean;
  structureBaseCost: number;
  structureCategoryCost: number;
  structurePvBonusCost: number;
  structureEffectsCost: number;
  // Summon & Tool breakdown
  summonCost: number;
  toolCost: number;
}

export function calculateSkillCost(skill: Skill): CostBreakdown {
  const classData: ClassData = CLASSES_MASTER_DATA[skill.classLevel];
  
  // 1. Base Cost (Valor minimo da variação de custo da classe)
  const baseCost = classData.costRange.min;

  // Let's count functionalities and their cost
  // "Cada funcionalidade refere-se a tudo que é funcional ... aumenta o custo em 1."
  let funcCount = 0;
  let valModCost = 0;

  // Helper to add value costs
  function getValueCost(
    active: boolean, 
    type: 'min' | 'mid' | 'max' | 'extrapolated', 
    range: { min: number; max: number } | null,
    extraType: 'dice' | 'fixed',
    extraVal: number
  ): { count: boolean; cost: number } {
    if (!active || !range) return { count: false, cost: 0 };
    
    if (type === 'min') {
      return { count: true, cost: 0 };
    }
    if (type === 'mid') {
      return { count: true, cost: 1 };
    }
    if (type === 'max') {
      return { count: true, cost: 2 };
    }
    if (type === 'extrapolated') {
      if (extraType === 'dice') {
        const excess = extraVal - range.max;
        const penalty = excess > 0 ? Math.ceil(excess / 2) : 0;
        return { count: true, cost: 2 + penalty };
      } else {
        // Fixed cannot extrapolate, so treat as max if >= max, else normally
        if (extraVal >= range.max) {
          return { count: true, cost: 2 };
        } else if (extraVal <= range.min) {
          return { count: true, cost: 0 };
        } else {
          return { count: true, cost: 1 };
        }
      }
    }
    return { count: false, cost: 0 };
  }

  // Damage
  const dmg = getValueCost(skill.hasDamage, skill.damageValueType, classData.damagePV, skill.damageExtrapolatedType, skill.damageExtrapolatedValue);
  if (dmg.count) {
    funcCount++;
    valModCost += dmg.cost;
  }

  // Healing
  const hl = getValueCost(skill.hasHealing, skill.healingValueType, classData.healingPV, skill.healingExtrapolatedType, skill.healingExtrapolatedValue);
  if (hl.count) {
    funcCount++;
    valModCost += hl.cost;
  }

  // PE recovery
  const pe = getValueCost(skill.hasPeRecovery, skill.peRecoveryValueType, classData.curaDanoPE, skill.peRecoveryExtrapolatedType, skill.peRecoveryExtrapolatedValue);
  if (pe.count) {
    funcCount++;
    valModCost += pe.cost;
  }

  // PE damage
  const peDmg = getValueCost(skill.hasPeDamage, skill.peDamageValueType, classData.curaDanoPE, skill.peDamageExtrapolatedType, skill.peDamageExtrapolatedValue);
  if (peDmg.count) {
    funcCount++;
    valModCost += peDmg.cost;
  }

  // PS recovery
  const ps = getValueCost(skill.hasPsRecovery, skill.psRecoveryValueType, classData.curaDanoPS, skill.psRecoveryExtrapolatedType, skill.psRecoveryExtrapolatedValue);
  if (ps.count) {
    funcCount++;
    valModCost += ps.cost;
  }

  // PS damage
  const psDmg = getValueCost(skill.hasPsDamage, skill.psDamageValueType, classData.curaDanoPS, skill.psDamageExtrapolatedType, skill.psDamageExtrapolatedValue);
  if (psDmg.count) {
    funcCount++;
    valModCost += psDmg.cost;
  }

  // Amplification: Damage Amp (only for Class 2+)
  if (skill.classLevel >= 2) {
    const dmgAmp = getValueCost(skill.hasDmgAmp, skill.dmgAmpValueType, classData.dmgAmp, skill.dmgAmpExtrapolatedType, skill.dmgAmpExtrapolatedValue);
    if (dmgAmp.count) {
      funcCount++;
      valModCost += dmgAmp.cost;
    }
  }

  // Amplification: Temporary HP
  const tempHp = getValueCost(skill.hasTempHp, skill.tempHpValueType, classData.tempHp, skill.tempHpExtrapolatedType, skill.tempHpExtrapolatedValue);
  if (tempHp.count) {
    funcCount++;
    valModCost += tempHp.cost;
  }

  // Amplification: Temporary Tolerance (Only class 2+)
  if (skill.classLevel >= 2) {
    const tempTol = getValueCost(skill.hasTempTol, skill.tempTolValueType, classData.tempTol, skill.tempTolExtrapolatedType, skill.tempTolExtrapolatedValue);
    if (tempTol.count) {
      funcCount++;
      valModCost += tempTol.cost;
    }
  }

  // Amplification: Skill Mod (Increase/Reduce Skill check)
  const skillAmp = getValueCost(skill.hasSkillAmp, skill.skillAmpValueType, classData.skillMod, skill.skillAmpExtrapolatedType, skill.skillAmpExtrapolatedValue);
  if (skillAmp.count) {
    funcCount++;
    valModCost += skillAmp.cost;
  }

  // Amplification: Hit Chance (CA) (Class 2+)
  if (skill.classLevel >= 2) {
    const hitAmp = getValueCost(skill.hasHitChanceAmp, skill.hitChanceAmpValueType, classData.hitChance, 'fixed', 0);
    if (hitAmp.count) {
      funcCount++;
      valModCost += hitAmp.cost;
    }
  }

  // Structures logic
  let structureBaseCost = 0;
  let structureCategoryCost = 0;
  let structurePvBonusCost = 0;
  let structureEffectsCost = 0;
  let conditionsCost = 0;

  if (skill.isStructure) {
    // Creating any structure consumes 1 functionality
    funcCount++;
    structureBaseCost = 2; // Adds 2 to the cost

    const catData = STRUCTURE_CATEGORIES[skill.structureCategory];
    if (catData) {
      structureCategoryCost = catData.cost;
      if (skill.structureCategory === 'colossal' && skill.structureSize > 50) {
        // "+1 PE para cada metro adicional acima de 50 metros"
        const extraMeters = Math.max(0, Math.floor(skill.structureSize - 50));
        structureCategoryCost += extraMeters;
      }
    }

    if (skill.structureType === 'artificial') {
      // 1. Structure Damage (PV)
      if (skill.structHasDamage) {
        const sDmg = getValueCost(
          true,
          skill.structDamageValueType || 'min',
          classData.damagePV,
          skill.structDamageExtrapolatedType || 'dice',
          skill.structDamageExtrapolatedValue || 0
        );
        if (sDmg.count) {
          funcCount++;
          valModCost += sDmg.cost;
        }
      }

      // 2. Structure Healing (PV)
      if (skill.structHasHealing) {
        const sHl = getValueCost(
          true,
          skill.structHealingValueType || 'min',
          classData.healingPV,
          skill.structHealingExtrapolatedType || 'dice',
          skill.structHealingExtrapolatedValue || 0
        );
        if (sHl.count) {
          funcCount++;
          valModCost += sHl.cost;
        }
      }

      // 3. Structure PE Recovery
      if (skill.structHasPeRecovery) {
        const sPe = getValueCost(
          true,
          skill.structPeRecoveryValueType || 'min',
          classData.curaDanoPE,
          skill.structPeRecoveryExtrapolatedType || 'dice',
          skill.structPeRecoveryExtrapolatedValue || 0
        );
        if (sPe.count) {
          funcCount++;
          valModCost += sPe.cost;
        }
      }

      // 4. Structure PE Damage
      if (skill.structHasPeDamage) {
        const sPeDmg = getValueCost(
          true,
          skill.structPeDamageValueType || 'min',
          classData.curaDanoPE,
          skill.structPeDamageExtrapolatedType || 'dice',
          skill.structPeDamageExtrapolatedValue || 0
        );
        if (sPeDmg.count) {
          funcCount++;
          valModCost += sPeDmg.cost;
        }
      }

      // 5. Structure PS Recovery
      if (skill.structHasPsRecovery) {
        const sPs = getValueCost(
          true,
          skill.structPsRecoveryValueType || 'min',
          classData.curaDanoPS,
          skill.structPsRecoveryExtrapolatedType || 'dice',
          skill.structPsRecoveryExtrapolatedValue || 0
        );
        if (sPs.count) {
          funcCount++;
          valModCost += sPs.cost;
        }
      }

      // 6. Structure PS Damage
      if (skill.structHasPsDamage) {
        const sPsDmg = getValueCost(
          true,
          skill.structPsDamageValueType || 'min',
          classData.curaDanoPS,
          skill.structPsDamageExtrapolatedType || 'dice',
          skill.structPsDamageExtrapolatedValue || 0
        );
        if (sPsDmg.count) {
          funcCount++;
          valModCost += sPsDmg.cost;
        }
      }

      // 7. Structure Condition Applying (+2 cost, 1 func)
      if (skill.structHasCondition) {
        funcCount++;
        conditionsCost += 2;
      }

      // 8. Structure Amplification: Damage Amp
      if (skill.classLevel >= 2 && skill.structHasDmgAmp) {
        const sDmgAmp = getValueCost(
          true,
          skill.structDmgAmpValueType || 'min',
          classData.dmgAmp,
          skill.structDmgAmpExtrapolatedType || 'dice',
          skill.structDmgAmpExtrapolatedValue || 0
        );
        if (sDmgAmp.count) {
          funcCount++;
          valModCost += sDmgAmp.cost;
        }
      }

      // 9. Structure Amplification: Temporary HP
      if (skill.structHasTempHp) {
        const sTempHp = getValueCost(
          true,
          skill.structTempHpValueType || 'min',
          classData.tempHp,
          skill.structTempHpExtrapolatedType || 'dice',
          skill.structTempHpExtrapolatedValue || 0
        );
        if (sTempHp.count) {
          funcCount++;
          valModCost += sTempHp.cost;
        }
      }

      // 10. Structure Amplification: Temporary Tolerance
      if (skill.classLevel >= 2 && skill.structHasTempTol) {
        const sTempTol = getValueCost(
          true,
          skill.structTempTolValueType || 'min',
          classData.tempTol,
          skill.structTempTolExtrapolatedType || 'dice',
          skill.structTempTolExtrapolatedValue || 0
        );
        if (sTempTol.count) {
          funcCount++;
          valModCost += sTempTol.cost;
        }
      }

      // 11. Structure Amplification: Skill Mod
      if (skill.structHasSkillAmp) {
        const sSkillAmp = getValueCost(
          true,
          skill.structSkillAmpValueType || 'min',
          classData.skillMod,
          skill.structSkillAmpExtrapolatedType || 'dice',
          skill.structSkillAmpExtrapolatedValue || 0
        );
        if (sSkillAmp.count) {
          funcCount++;
          valModCost += sSkillAmp.cost;
        }
      }

      if (skill.hasStructurePvBonus) {
        const pvBonus = getValueCost(
          true,
          skill.structurePvBonusValueType,
          classData.structurePvBonus,
          skill.structurePvBonusExtrapolatedType,
          skill.structurePvBonusExtrapolatedValue
        );
        if (pvBonus.count) {
          funcCount++;
          structurePvBonusCost = pvBonus.cost;
          valModCost += pvBonus.cost;
        }
      }

      if (skill.structureEffects && skill.structureEffects.length > 0) {
        // Enforce the class maximum effects in calculations or display
        const allowedEffectsCount = Math.min(skill.structureEffects.length, classData.structureMaxEffects);
        funcCount += allowedEffectsCount;
        structureEffectsCost = allowedEffectsCount;
      }
    }
  }

  // Conditions
  // "Aplicar condições consome uma funcionalidade, além de acrescentar 2 ao custo, devido a condições sempre serem consideradas estarem em seu máximo."
  if (skill.hasCondition) {
    funcCount++;
    conditionsCost += 2; // Always at max (+2)
  }

  // Custom Functionalities
  if (skill.customFunctionalities && skill.customFunctionalities.length > 0) {
    funcCount += skill.customFunctionalities.length;
  }

  // Special Functions
  // Ações sem Reação: "Consomem uma funcionalidade, e aumentam o custo da habilidade em 2."
  let specialFunctionsCost = 0;
  if (skill.isNoReaction) {
    funcCount++;
    specialFunctionsCost += 2;
  }
  // Ações Indefensáveis: "Consomem uma funcionalidade, e aumentam o custo da habilidade em 4."
  if (skill.isIndefensible) {
    funcCount++;
    specialFunctionsCost += 4;
  }

  // Immobilizations
  // "Imobilizações acrescentam 1 ao custo." (Direct static cost increase, doesn't mention consuming a functionality, but is listed under special category)
  let immobilizationCost = 0;
  if (skill.hasImmobilization) {
    immobilizationCost += 1;
  }

  // Range
  // "Alcance de Área: ... aumenta o custo da habilidade em 1."
  // "Alteração do alcance para longo alcance aumenta o custo da habilidade em 2."
  let rangeCost = 0;
  if (skill.rangeType === 'area') {
    rangeCost = 1;
  } else if (skill.rangeType === 'long') {
    rangeCost = 2;
  }

  // Activations
  // "Completa: ... reduz o custo da habilidade em 3."
  // "Reação: Se quiser que uma habilidade de ativação Bônus também possa ser usada como reação, é só acrescentar a ativação ... e adicionar +2 ao custo total."
  let activationModifier = 0;
  if (skill.activationType === 'completa') {
    activationModifier = -3;
  } else if (skill.activationType === 'bonus_reaction' || skill.activationType === 'reacao') {
    activationModifier = 2;
  }

  // Debuffs / Reductions
  // "máximo de debuff diminui o custo em 2, já o minimo não reduz, além de não consumirem funcionalidade..."
  let debuffReduction = 0;
  if (skill.debuffReductionType === 'mid') {
    debuffReduction = -1;
  } else if (skill.debuffReductionType === 'max') {
    debuffReduction = -2;
  }

  // Summoning mechanics
  let summonCost = 0;
  if (skill.invocationType && skill.invocationType !== 'none') {
    funcCount++; // Consome 1 funcionalidade da habilidade do usuário
    const sumClass = skill.classLevel || skill.summonClass || 1;
    const sumClassData = SUMMON_CLASSES_MASTER_DATA[sumClass];
    if (sumClassData) {
      summonCost += sumClassData.basePeCost;
      if (skill.summonIsGroup && skill.summonGroupMembers && skill.summonGroupMembers > 0) {
        const maxGroup = sumClassData.maxGroupSize;
        const actualAdditional = Math.min(skill.summonGroupMembers, maxGroup);
        summonCost += actualAdditional * sumClassData.groupPeCost;
      }
    }
    const sumSize = skill.summonSize || 'small';
    const sumSizeData = SUMMON_SIZES_MASTER_DATA[sumSize];
    if (sumSizeData) {
      summonCost += sumSizeData.peCostModifier;
    }
  }

  // Weapon Tool mechanics
  let toolCost = 0;
  if (skill.isWeaponTool) {
    funcCount++; // Consome uma funcionalidade
    toolCost += 2; // Aumenta o custo em 2
  }

  // Calculate Functionalities cost (1 per functionality)
  const functionalitiesCost = funcCount;

  // Sum everything prior to immunization multipliers
  let total = baseCost + functionalitiesCost + valModCost + conditionsCost + immobilizationCost + rangeCost + specialFunctionsCost + activationModifier + debuffReduction + structureBaseCost + structureCategoryCost + summonCost + toolCost;

  // Custo mínimo da habilidade check (reductions cannot bring it below the class's minimum)
  // "a redução não pode ser menor que o custo mínimo da habilidade."
  // The absolute minimum cost of a skill is: baseCost + minimum functionality (at least 1 functionality required) = baseCost + 1
  // However, PE minimum must always be at least 1.
  const classMinimum = Math.max(1, baseCost + 1);
  let wasClampedToClassMin = false;
  if (total < classMinimum) {
    total = classMinimum;
    wasClampedToClassMin = true;
  }

  const preMultiplierTotal = total;

  // Immobilization Extended Modifier (+50% rounded up)
  // "As imobilizações possuem um tempo mínimo definido pela habilidade, mas o portador pode prolongar esse período aumentando o custo da habilidade em 50%, Arredondado para cima."
  let extendedImmobilizationCost = 0;
  if (skill.hasImmobilization && skill.isImmobilizationExtended) {
    const multipliedCost = Math.ceil(preMultiplierTotal * 1.5);
    extendedImmobilizationCost = multipliedCost - preMultiplierTotal;
    total = multipliedCost;
  }

  // Guard against any final odd cases below 1
  const finalClampedTotal = Math.max(1, total);

  return {
    baseCost,
    functionalitiesCount: funcCount,
    functionalitiesCost,
    valueModifiersCost: valModCost,
    conditionsCost,
    immobilizationCost,
    rangeCost,
    specialFunctionsCost,
    activationModifier,
    debuffReduction,
    preMultiplierTotal,
    hasExtendedImmobilization: skill.hasImmobilization && skill.isImmobilizationExtended,
    extendedImmobilizationCost,
    finalClampedTotal,
    wasClampedToClassMin,
    classMinimum,
    isStructure: !!skill.isStructure,
    structureBaseCost,
    structureCategoryCost,
    structurePvBonusCost,
    structureEffectsCost,
    summonCost,
    toolCost
  };
}

export function generateRandomId(): string {
  return Math.random().toString(36).substring(2, 9);
}

export function getDefaultSkill(): Skill {
  return {
    id: generateRandomId(),
    name: 'Lança de Fogo',
    description: 'Invoca uma lança flamejante para perfurar e queimar o alvo.',
    classLevel: 1,

    charClass: 'Outro',
    mainAttribute: 'Inteligência',
    attributeValue: 10,
    attributeBonusOverride: null,

    hasDamage: true,
    damageValueType: 'min',
    damageExtrapolatedType: 'dice',
    damageExtrapolatedValue: 8,
    damageRollFormula: '1d4',

    hasHealing: false,
    healingValueType: 'min',
    healingExtrapolatedType: 'dice',
    healingExtrapolatedValue: 4,
    healingRollFormula: '1d4',

    hasPeRecovery: false,
    peRecoveryValueType: 'min',
    peRecoveryExtrapolatedType: 'dice',
    peRecoveryExtrapolatedValue: 4,
    peRecoveryRollFormula: '1d4',

    hasPeDamage: false,
    peDamageValueType: 'min',
    peDamageExtrapolatedType: 'dice',
    peDamageExtrapolatedValue: 4,
    peDamageRollFormula: '1d4',

    hasPsRecovery: false,
    psRecoveryValueType: 'min',
    psRecoveryExtrapolatedType: 'dice',
    psRecoveryExtrapolatedValue: 2,
    psRecoveryRollFormula: '1d2',

    hasPsDamage: false,
    psDamageValueType: 'min',
    psDamageExtrapolatedType: 'dice',
    psDamageExtrapolatedValue: 2,
    psDamageRollFormula: '1d2',

    hasDmgAmp: false,
    dmgAmpValueType: 'min',
    dmgAmpExtrapolatedType: 'dice',
    dmgAmpExtrapolatedValue: 4,
    dmgAmpRollFormula: '1d4',

    hasTempHp: false,
    tempHpValueType: 'min',
    tempHpExtrapolatedType: 'dice',
    tempHpExtrapolatedValue: 4,
    tempHpRollFormula: '1d4',

    hasTempTol: false,
    tempTolValueType: 'min',
    tempTolExtrapolatedType: 'dice',
    tempTolExtrapolatedValue: 4,
    tempTolRollFormula: '1d4',

    hasSkillAmp: false,
    skillAmpValueType: 'min',
    skillAmpExtrapolatedType: 'dice',
    skillAmpExtrapolatedValue: 1,
    skillAmpRollFormula: '1',

    hasHitChanceAmp: false,
    hitChanceAmpValueType: 'min',

    hasCondition: false,
    conditionName: '',
    conditionDescription: '',

    customFunctionalities: [],

    hasImmobilization: false,
    isImmobilizationExtended: false,

    rangeType: 'focus',
    longRangeTargetType: 'single',

    isNoReaction: false,
    isIndefensible: false,

    activationType: 'bonus',

    debuffReductionType: 'none',

    isHitkill: false,

    isStructure: false,
    structureType: 'artificial',
    structureCategory: 'medium',
    structureSize: 3,
    hasStructurePvBonus: false,
    structurePvBonusValueType: 'min',
    structurePvBonusExtrapolatedType: 'dice',
    structurePvBonusExtrapolatedValue: 12,
    structurePvBonusRollFormula: '',
    structureEffects: [],

    structHasDamage: false,
    structDamageValueType: 'min',
    structDamageExtrapolatedType: 'dice',
    structDamageExtrapolatedValue: 8,
    structDamageRollFormula: '',

    structHasHealing: false,
    structHealingValueType: 'min',
    structHealingExtrapolatedType: 'dice',
    structHealingExtrapolatedValue: 4,
    structHealingRollFormula: '',

    structHasPeRecovery: false,
    structPeRecoveryValueType: 'min',
    structPeRecoveryExtrapolatedType: 'dice',
    structPeRecoveryExtrapolatedValue: 4,
    structPeRecoveryRollFormula: '',

    structHasPeDamage: false,
    structPeDamageValueType: 'min',
    structPeDamageExtrapolatedType: 'dice',
    structPeDamageExtrapolatedValue: 4,
    structPeDamageRollFormula: '',

    structHasPsRecovery: false,
    structPsRecoveryValueType: 'min',
    structPsRecoveryExtrapolatedType: 'dice',
    structPsRecoveryExtrapolatedValue: 2,
    structPsRecoveryRollFormula: '',

    structHasPsDamage: false,
    structPsDamageValueType: 'min',
    structPsDamageExtrapolatedType: 'dice',
    structPsDamageExtrapolatedValue: 2,
    structPsDamageRollFormula: '',

    structHasCondition: false,
    structConditionName: '',
    structConditionDescription: '',

    structHasDmgAmp: false,
    structDmgAmpValueType: 'min',
    structDmgAmpExtrapolatedType: 'dice',
    structDmgAmpExtrapolatedValue: 4,
    structDmgAmpRollFormula: '',

    structHasTempHp: false,
    structTempHpValueType: 'min',
    structTempHpExtrapolatedType: 'dice',
    structTempHpExtrapolatedValue: 4,
    structTempHpRollFormula: '',

    structHasTempTol: false,
    structTempTolValueType: 'min',
    structTempTolExtrapolatedType: 'dice',
    structTempTolExtrapolatedValue: 4,
    structTempTolRollFormula: '',

    structHasSkillAmp: false,
    structSkillAmpValueType: 'min',
    structSkillAmpExtrapolatedType: 'dice',
    structSkillAmpExtrapolatedValue: 1,
    structSkillAmpRollFormula: '',

    allocatedPe: 1,
    allocatedPv: 0,
    allocatedPs: 0,

    invocationType: 'none',
    pactAgreementText: '',
    pactCostText: '',
    pactPeCost: 0,

    summonClass: 1,
    summonSize: 'small',
    summonIsGroup: false,
    summonGroupMembers: 0,
    summonCharacterLevel: 1,
    summonFunctionalities: [],

    isWeaponTool: false,
    toolWeaponName: '',
    toolWeaponDmgFormula: '',

    createdAt: Date.now()
  };
}

export function evaluateFormula(formula: string, range: { min: number; max: number } | null): { 
  maxValue: number, 
  isDice: boolean,
  type: 'min' | 'mid' | 'max' | 'extrapolated', 
  penalty: number 
} {
  const result: { 
    maxValue: number;
    isDice: boolean;
    type: 'min' | 'mid' | 'max' | 'extrapolated'; 
    penalty: number;
  } = {
    maxValue: 0,
    isDice: false,
    type: 'min',
    penalty: 0
  };
  
  if (!range) return result;

  const trimmed = formula.trim().toLowerCase();
  if (!trimmed) return result;

  // Normalize string for safety
  const cleanStr = trimmed.replace(/\s+/g, '');
  const match = cleanStr.match(/^(\d+)d(\d+)(?:([+-])(\d+))?$/);

  let maxValue = 0;
  let isDice = false;

  if (match) {
    isDice = true;
    const qty = parseInt(match[1]) || 0;
    const sides = parseInt(match[2]) || 0;
    const sign = match[3];
    const mod = match[4] ? parseInt(match[4]) : 0;

    maxValue = qty * sides;
    if (sign === '+') {
      maxValue += mod;
    } else if (sign === '-') {
      maxValue -= mod;
    }
  } else {
    // Find first sequence of digits
    const digitsOnly = cleanStr.match(/\d+/);
    if (digitsOnly) {
      maxValue = parseInt(digitsOnly[0]) || 0;
    }
  }

  result.maxValue = maxValue;
  result.isDice = isDice;

  if (maxValue <= range.min) {
    result.type = 'min';
    result.penalty = 0;
  } else if (maxValue > range.min && maxValue < range.max) {
    const midpoint = (range.min + range.max) / 2;
    // Heuristically distinguish between mid/max (e.g. if closer to max vs min)
    result.type = maxValue <= midpoint ? 'mid' : 'max';
    result.penalty = 0;
  } else if (maxValue === range.max) {
    result.type = 'max';
    result.penalty = 0;
  } else {
    // Exceeds range.max
    if (isDice) {
      result.type = 'extrapolated';
      result.penalty = Math.ceil((maxValue - range.max) / 2);
    } else {
      // Fixed values cannot exceed the class limit
      result.type = 'max';
      result.maxValue = range.max;
      result.penalty = 0;
    }
  }

  return result;
}
