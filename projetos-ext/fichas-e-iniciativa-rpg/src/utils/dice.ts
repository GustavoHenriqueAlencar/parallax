export interface DiceRollLog {
  id: string;
  timestamp: string;
  characterName?: string;
  rollName: string;
  expression: string;
  rolls: number[];
  modifier: number;
  total: number;
  system: 'd20' | 'ordem';
}

/**
 * Rolls standard N dice with S sides and adds a modifier.
 */
export function rollStandard(count: number, sides: number, modifier: number = 0): { rolls: number[]; total: number } {
  const rolls: number[] = [];
  let sum = 0;
  for (let i = 0; i < count; i++) {
    const roll = Math.floor(Math.random() * sides) + 1;
    rolls.push(roll);
    sum += roll;
  }
  return {
    rolls,
    total: sum + modifier
  };
}

/**
 * Rolls Ordem Paranormal style:
 * Rolls N d20s (where N = attribute value).
 * Keeps the highest roll and adds the skill bonus.
 * If N <= 0, rolls 2 d20s and keeps the LOWEST roll, then adds skill bonus.
 */
export function rollOrdem(attributeValue: number, skillBonus: number = 0): { rolls: number[]; total: number } {
  const diceCount = attributeValue <= 0 ? 2 : attributeValue;
  const rolls: number[] = [];
  
  for (let i = 0; i < diceCount; i++) {
    rolls.push(Math.floor(Math.random() * 20) + 1);
  }
  
  let baseRoll = 0;
  if (attributeValue <= 0) {
    // Keep lowest
    baseRoll = Math.min(...rolls);
  } else {
    // Keep highest
    baseRoll = Math.max(...rolls);
  }
  
  return {
    rolls,
    total: baseRoll + skillBonus
  };
}

/**
 * Parses a simple dice expression like "3d6 + 2" or "d20 - 1" or "4"
 */
export function parseAndRoll(expression: string): { rolls: number[]; total: number; count: number; sides: number; modifier: number } | null {
  const cleanExpr = expression.replace(/\s+/g, '').toLowerCase();
  
  // Regex matches: [count]d[sides][+/-modifier] or just [modifier]
  const diceRegex = /^(\d*)d(\d+)(?:([+-]\d+))?$/;
  const modifierOnlyRegex = /^([+-]?\d+)$/;
  
  const diceMatch = cleanExpr.match(diceRegex);
  if (diceMatch) {
    const count = diceMatch[1] ? parseInt(diceMatch[1], 10) : 1;
    const sides = parseInt(diceMatch[2], 10);
    const modifier = diceMatch[3] ? parseInt(diceMatch[3], 10) : 0;
    
    const { rolls, total } = rollStandard(count, sides, modifier);
    return { rolls, total, count, sides, modifier };
  }
  
  const modMatch = cleanExpr.match(modifierOnlyRegex);
  if (modMatch) {
    const modifier = parseInt(modMatch[1], 10);
    return {
      rolls: [modifier],
      total: modifier,
      count: 0,
      sides: 0,
      modifier
    };
  }
  
  return null;
}
