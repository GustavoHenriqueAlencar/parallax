export type CreationType = 'Habilidade' | 'Criatura' | 'Estrutura' | 'Ferramenta' | 'Fenômeno';

export interface ChaoticAbility {
  name: string;
  chaoticCost: string;
  effect: string;
}

export interface MasterAid {
  efeitoDireto: string;
  houveEfeito: string;
}

export interface CreatureDetails {
  size: string;
  hp: string;
  baseDamage: string;
  stamina: string;
  cd: string;
  ca: string;
  tolerance: string;
  functionalities: string[];
}

export interface StructureDetails {
  size: string;
  hp: string;
  ca: string;
  tolerance: string;
  duration: string;
}

export interface ToolDetails {
  toolType: string;
  description: string;
}

// Internal Application State Type
export interface Skill {
  id: number;
  name: string;
  description: string; // Used exclusively for the full narrative of insane creations.
  masterAid: MasterAid | null; 
  sceneDescription: string;
  class: number;
  cost: string;
  activation: string;
  cd: string;
  range: string;
  duration: string;
  target: string;
  cooldown?: string;
  details: string[]; // For 'Habilidade' type
  categories: string[];
  isInsane?: boolean;
  originalName?: string; // Name of the original skill, if this one is insane
  creationType: CreationType;
  creationDetails: CreatureDetails | StructureDetails | ToolDetails | null;
  extraAbility?: ChaoticAbility;
  dictionaryWords?: string[];
  magnitude?: 'Pouco Caótico' | 'Muito Caótico';
}

// Type representing the data sent TO the AI for generation
export type SkillDataForAI = Omit<Skill, 'id' | 'name' | 'description' | 'masterAid' | 'sceneDescription' | 'isInsane' | 'extraAbility' | 'originalName'>;

// Type representing the exact JSON structure FROM the AI for a normal creation
export interface GeminiApiResponse {
  name: string;
  master_aid: {
    efeito_direto: string;
    houve_efeito: string;
  };
  scene_description: string;
  random_category_choice?: string;
  tool_description?: string;
  free_functionality_description?: string;
}

// Type representing the exact JSON structure FROM the AI for an insane creation
export interface GeminiInsaneApiResponse {
  name: string;
  full_description: string;
  cd: string;
  target: string;
  cost?: string;
  activation?: string;
  range?: string;
  duration?: string;
  cooldown?: string;
  insane_creature_details?: CreatureDetails;
  insane_structure_details?: StructureDetails;
  insane_tool_details?: ToolDetails;
}

export interface GenerationStep {
  step: string;
  result: string;
}

export interface ClassData {
  level: string;
  functionalities: number;
  costBase: number;
  damagePv: [number, number];
  healPv: [number, number];
  damagePe: [number, number];
  damagePs: [number, number];
  immobilizationDuration: string;
  ampDamage: [number, number] | null;
  ampTempHp: [number, number];
  ampTempTolerance: [number, number] | null;
  ampHitChance: [number, number] | null;
  duration: string;
  rangeFocus: number;
  rangeArea: number;
  cooldownCa: string | null;
  cooldownSkill: string | null;
  cdBonus: number;
}