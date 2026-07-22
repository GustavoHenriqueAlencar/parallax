import type { ClassData } from './types';

export const CATEGORIES: string[] = ["fogo", "gelo", "gravidade", "sangue", "som", "sombra", "luz", "carne", "vento", "metal", "tempo", "mente", "relâmpago", "areia", "energia", "terra", "vácuo", "alma", "cristal", "caos", "podridão", "morte", "espaço", "dimensão", "sorte", "entidades", "radioativo", "demoniaco", "reflexo", "inversão", "tecnológico", "aleatório"];
export const COST_TYPES: string[] = ["Estamina", "Sanidade", "Vida"];
export const ATTRIBUTES: string[] = ["Força", "Agilidade", "Vigor", "Inteligência", "Espírito", "Carisma"];
export const ACTIVATION_TYPES: string[] = ["Bônus", "Completa", "Comum", "Bônus/Reação"];
export const CONDITIONS: string[] = ["sangramento", "queimadura", "veneno", "atordoamento", "lentidão", "fraqueza", "medo"];
export const TARGET_TYPES: string[] = ["Você Mesmo", "1 Aliado", "1 Inimigo", "Objeto", "Inimigos em Área", "Aliados em Área", "Qualquer Alvo em Foco", "Quaisquer Alvos em Área", "Longo Alcance"];
export const WEAPON_TYPES: string[] = [
    "Espada Longa", "Adaga", "Machado de Batalha", "Arco Curto", "Besta Leve", 
    "Lança", "Escudo Pesado", "Armadura Completa", "Pistola", "Rifle de Precisão", 
    "Granada de Fragmentação", "Katana", "Minigun", "Bazuca", "Escopeta", 
    "Manoplas de Poder", "Canivete Suíço", "Picareta", "Enxada", "Foice", 
    "Martelo de Forja", "Chicote", "Glaive", "Cajado Mágico", "Orbe Flutuante",
    "Revólver", "Submetralhadora", "Lança-Chamas", "Motosserra", "Nunchaku",
    "Bumerangue", "Zarabatana", "Claymore", "Florete", "Cimitarra", "Botas com Lâmina",
    "Elmo com Chifres", "Peitoral de Placas", "Mão biônica"
];
export const BIZARRE_EFFECTS: string[] = [
    "O cabelo do alvo muda para uma cor neon aleatória por 1 hora.",
    "Todos na área ouvem uma música tema cômica sempre que o alvo tenta ser furtivo.",
    "Pequenos e inofensivos patos de borracha materializam-se ao redor do alvo.",
    "A voz do alvo soa como se tivesse inalado hélio por 1d4 rodadas.",
    "O alvo sente uma vontade incontrolável de narrar suas próprias ações em terceira pessoa.",
    "O alvo tropeça no próximo passo que der, independentemente do terreno.",
    "O alvo fica convencido de que é um gênio da dança, mas seus movimentos são terríveis.",
    "Uma nuvem de glitter inofensiva persegue o alvo por 10 minutos.",
    "As sobrancelhas do alvo crescem de forma cômica e descontrolada.",
    "O alvo esquece temporariamente uma palavra extremamente comum, como 'e' ou 'o'."
];

export const STRUCTURE_SIZES = {
    'Minúscula': { cost: 0, hp: 4, ca: 20, tolerance: 0, duration: '1 Rodada' },
    'Pequena': { cost: 0, hp: 8, ca: 16, tolerance: 1, duration: '2 Rodadas' },
    'Média': { cost: 2, hp: 12, ca: 12, tolerance: 2, duration: '4 Rodadas' },
    'Grande': { cost: 4, hp: 24, ca: 8, tolerance: 6, duration: '6 Rodadas' },
    'Colossal': { cost: 8, hp: 50, ca: 4, tolerance: 10, duration: '8 Rodadas' },
};

export const CREATURE_SIZES = {
    'Minúscula': { cost: -1, hp: 2, ca: 18, tolerance: 0, damageMultiplier: 0.5 },
    'Pequena': { cost: 0, hp: 4, ca: 16, tolerance: 0, damageMultiplier: 1 },
    'Média': { cost: 1, hp: 8, ca: 14, tolerance: 2, damageMultiplier: 1.5 },
    'Grande': { cost: 2, hp: 16, ca: 12, tolerance: 4, damageMultiplier: 2 },
    'Colossal': { cost: 4, hp: 32, ca: 10, tolerance: 8, damageMultiplier: 4 },
};

export const CREATURE_CLASS_DATA = [
    { funcs: 2, conds: 1, hp: 4, damage: '2', stamina: 8, cd: 10, cost: 3 },
    { funcs: 3, conds: 2, hp: 8, damage: '2d4', stamina: 16, cd: 12, cost: 5 },
    { funcs: 4, conds: 3, hp: 16, damage: '3d6', stamina: 24, cd: 14, cost: 7 },
    { funcs: 5, conds: 4, hp: 24, damage: '4d8', stamina: 32, cd: 16, cost: 10 },
    { funcs: 6, conds: 4, hp: 32, damage: '5d10', stamina: 48, cd: 18, cost: 15 },
];


export const CLASS_DATA: ClassData[] = [
  // Classe 1
  {
    level: "1+",
    functionalities: 2,
    costBase: 0,
    damagePv: [4, 8],
    healPv: [2, 4],
    damagePe: [2, 4],
    damagePs: [1, 2],
    immobilizationDuration: "1 Turno",
    ampDamage: null,
    ampTempHp: [2, 4],
    ampTempTolerance: null,
    ampHitChance: null,
    duration: "1 Rodada",
    rangeFocus: 4,
    rangeArea: 3,
    cooldownCa: null,
    cooldownSkill: null,
    cdBonus: 0,
  },
  // Classe 2
  {
    level: "4+",
    functionalities: 3,
    costBase: 4,
    damagePv: [8, 14],
    healPv: [4, 8],
    damagePe: [4, 8],
    damagePs: [2, 4],
    immobilizationDuration: "2 Turnos",
    ampDamage: [1, 4],
    ampTempHp: [4, 8],
    ampTempTolerance: [2, 4],
    ampHitChance: [1, 1],
    duration: "2 Rodadas",
    rangeFocus: 6,
    rangeArea: 5,
    cooldownCa: "8 rodadas",
    cooldownSkill: null,
    cdBonus: 2,
  },
  // Classe 3
  {
    level: "8+",
    functionalities: 4,
    costBase: 6,
    damagePv: [14, 24],
    healPv: [8, 16],
    damagePe: [8, 16],
    damagePs: [4, 8],
    immobilizationDuration: "4 Turnos",
    ampDamage: [4, 12],
    ampTempHp: [8, 14],
    ampTempTolerance: [4, 6],
    ampHitChance: [1, 2],
    duration: "4 Rodadas",
    rangeFocus: 8,
    rangeArea: 7,
    cooldownCa: "6 rodadas",
    cooldownSkill: null,
    cdBonus: 4,
  },
  // Classe 4
  {
    level: "16+",
    functionalities: 5,
    costBase: 10,
    damagePv: [24, 38],
    healPv: [16, 30],
    damagePe: [16, 24],
    damagePs: [8, 12],
    immobilizationDuration: "6 Turnos",
    ampDamage: [12, 22],
    ampTempHp: [14, 24],
    ampTempTolerance: [6, 10],
    ampHitChance: [1, 4],
    duration: "6 Rodadas",
    rangeFocus: 10,
    rangeArea: 9,
    cooldownCa: "4 rodadas",
    cooldownSkill: null,
    cdBonus: 8,
  },
  // Classe 5
  {
    level: "Qualquer",
    functionalities: 5,
    costBase: 16,
    damagePv: [38, 56],
    healPv: [30, 48],
    damagePe: [24, 36],
    damagePs: [12, 18],
    immobilizationDuration: "8 Turnos",
    ampDamage: [22, 34],
    ampTempHp: [24, 36],
    ampTempTolerance: [10, 16],
    ampHitChance: [1, 6],
    duration: "8 Rodadas",
    rangeFocus: 12,
    rangeArea: 11,
    cooldownCa: "2 rodadas",
    cooldownSkill: "8 rodadas",
    cdBonus: 16,
  },
];