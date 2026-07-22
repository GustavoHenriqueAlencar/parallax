export interface Skill {
  name: string;
  attribute: 'AGI' | 'VIG' | 'FOR' | 'INT' | 'ESP';
  atual: number;
  temp: number;
  bonus: number;
  total: number;
}

export interface Character {
  id: string;
  type: 'player' | 'monster';
  name: string;
  age?: string;
  heritage?: string; // Herança
  organization?: string; // Organização
  race?: string; // Raça
  gender?: string; // Gênero
  className?: string; // Classe
  specialty?: string; // Especialidade
  
  // Attributes
  attributes: {
    agilidade: number;
    vigor: number;
    espirito: number;
    inteligencia: number;
    forca: number;
  };
  
  // Status
  status: {
    vida: { atual: number; max: number; temp: number };
    estamina: { atual: number; max: number; temp: number };
    sanidade: { atual: number; max: number; temp: number };
    mana?: { atual: number; max: number; temp: number };
  };

  // Status Fixos
  fixedStatus?: {
    sorte?: number;
    dinheiro?: string;
    movimento?: string;
    afinidade?: string;
  };

  // Aura / Combat info
  aura?: {
    forca?: number;
    cor?: string;
    tipo?: string;
  };

  skills: Record<string, Skill>;
  talents?: string[]; // Talentos / Vantagens
  inventory?: string[];
  notes?: string;
}

export interface Combatant {
  id: string; // Unique session ID for each copy in combat
  characterId: string;
  name: string;
  type: 'player' | 'monster';
  initiativeRoll: number;
  initiativeBonus: number;
  currentHp: number;
  maxHp: number;
  tempHp: number;
  currentEstamina: number;
  maxEstamina: number;
  currentSanidade: number;
  maxSanidade: number;
  conditions: string[];
}

export const DEFAULT_SKILLS_LIST = [
  { name: 'Acrobacia', attribute: 'AGI' },
  { name: 'Fugacidade', attribute: 'AGI' },
  { name: 'Iniciativa', attribute: 'AGI' },
  { name: 'Reflexos', attribute: 'AGI' },
  { name: 'Atletismo', attribute: 'VIG' },
  { name: 'Constituição', attribute: 'VIG' },
  { name: 'Resiliência', attribute: 'VIG' },
  { name: 'Armas Brancas', attribute: 'FOR' },
  { name: 'Luta', attribute: 'FOR' },
  { name: 'Armas de Fogo', attribute: 'INT' },
  { name: 'Atualidades', attribute: 'INT' },
  { name: 'Ciências', attribute: 'INT' },
  { name: 'Ocultismo', attribute: 'INT' },
  { name: 'Investigação', attribute: 'INT' },
  { name: 'História', attribute: 'INT' },
  { name: 'Magias', attribute: 'INT' },
  { name: 'Medicina', attribute: 'INT' },
  { name: 'Precisão', attribute: 'INT' },
  { name: 'Tecnologia', attribute: 'INT' },
  { name: 'Carisma', attribute: 'ESP' },
  { name: 'Determinação', attribute: 'ESP' },
  { name: 'Diplomacia', attribute: 'ESP' },
  { name: 'Enganação', attribute: 'ESP' },
  { name: 'Furtividade', attribute: 'ESP' },
  { name: 'Intimidação', attribute: 'ESP' },
  { name: 'Intuição', attribute: 'ESP' },
  { name: 'Percepção', attribute: 'ESP' },
  { name: 'Sobrevivência', attribute: 'ESP' }
] as const;
