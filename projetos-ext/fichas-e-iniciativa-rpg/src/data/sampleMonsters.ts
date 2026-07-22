import { Character } from '../types';

export const SAMPLE_MONSTERS: Omit<Character, 'id'>[] = [
  {
    type: 'monster',
    name: 'Zumbi de Sangue',
    className: 'Criatura de Sangue',
    specialty: 'Combatente Físico',
    race: 'Elemento Sangue',
    gender: 'N/A',
    age: 'N/A',
    attributes: {
      agilidade: 1,
      vigor: 2,
      espirito: 0,
      inteligencia: 0,
      forca: 3,
    },
    status: {
      vida: { atual: 45, max: 45, temp: 0 },
      estamina: { atual: 0, max: 0, temp: 0 },
      sanidade: { atual: 0, max: 0, temp: 0 },
    },
    fixedStatus: {
      movimento: '6m',
      sorte: 10,
    },
    skills: {
      'Luta': { name: 'Luta', attribute: 'FOR', atual: 4, temp: 0, bonus: 0, total: 4 },
      'Iniciativa': { name: 'Iniciativa', attribute: 'AGI', atual: 2, temp: 0, bonus: 0, total: 2 },
      'Atletismo': { name: 'Atletismo', attribute: 'VIG', atual: 3, temp: 0, bonus: 0, total: 3 },
      'Percepção': { name: 'Percepção', attribute: 'ESP', atual: 1, temp: 0, bonus: 0, total: 1 },
      'Resiliência': { name: 'Resiliência', attribute: 'VIG', atual: 2, temp: 0, bonus: 0, total: 2 }
    },
    talents: [
      'Mordida Voraz (1d6+3 de dano de Sangue)',
      'Couro Rígido (Mitigação de Dano: 2)'
    ],
    inventory: ['Dentes e Garras Afiadas'],
    notes: 'Criaturas violentas geradas pelo Medo. Atacam qualquer ser vivo próximo na tentativa de se banquetear com seu sangue.'
  },
  {
    type: 'monster',
    name: 'Existência',
    className: 'Criatura de Morte',
    specialty: 'Manipulador Espiritual',
    race: 'Elemento Morte / Conhecimento',
    gender: 'N/A',
    age: 'N/A',
    attributes: {
      agilidade: 3,
      vigor: 1,
      espirito: 3,
      inteligencia: 2,
      forca: 1,
    },
    status: {
      vida: { atual: 30, max: 30, temp: 0 },
      estamina: { atual: 20, max: 20, temp: 0 },
      sanidade: { atual: 0, max: 0, temp: 0 },
    },
    fixedStatus: {
      movimento: '9m (Voo)',
      sorte: 15,
    },
    skills: {
      'Ocultismo': { name: 'Ocultismo', attribute: 'INT', atual: 6, temp: 0, bonus: 0, total: 6 },
      'Iniciativa': { name: 'Iniciativa', attribute: 'AGI', atual: 5, temp: 0, bonus: 0, total: 5 },
      'Furtividade': { name: 'Furtividade', attribute: 'ESP', atual: 8, temp: 0, bonus: 0, total: 8 },
      'Percepção': { name: 'Percepção', attribute: 'ESP', atual: 4, temp: 0, bonus: 0, total: 4 },
      'Intuição': { name: 'Intuição', attribute: 'ESP', atual: 5, temp: 0, bonus: 0, total: 5 }
    },
    talents: [
      'Toque Decrépito (1d4+3 de dano espiritual + perda de 2 estamina)',
      'Intangibilidade Parcial (+50% de chance de desviar de ataques físicos)',
      'Presença Perturbadora (DT15 de Vontade para não perder 1d4 de Sanidade)'
    ],
    inventory: [],
    notes: 'Uma criatura translúcida que sussurra verdades esquecidas e distorce o tempo ao seu redor. Consome a energia vital de suas vítimas lentamente.'
  },
  {
    type: 'monster',
    name: 'Aberração de Carne',
    className: 'Criatura de Sangue',
    specialty: 'Destruidor Gigante',
    race: 'Elemento Sangue / Energia',
    gender: 'N/A',
    age: 'N/A',
    attributes: {
      agilidade: 0,
      vigor: 4,
      espirito: 0,
      inteligencia: 0,
      forca: 4,
    },
    status: {
      vida: { atual: 85, max: 85, temp: 0 },
      estamina: { atual: 0, max: 0, temp: 0 },
      sanidade: { atual: 0, max: 0, temp: 0 },
    },
    fixedStatus: {
      movimento: '4m',
      sorte: 8,
    },
    skills: {
      'Luta': { name: 'Luta', attribute: 'FOR', atual: 7, temp: 0, bonus: 0, total: 7 },
      'Iniciativa': { name: 'Iniciativa', attribute: 'AGI', atual: -1, temp: 0, bonus: 0, total: -1 },
      'Resiliência': { name: 'Resiliência', attribute: 'VIG', atual: 6, temp: 0, bonus: 0, total: 6 },
      'Intimidação': { name: 'Intimidação', attribute: 'ESP', atual: 5, temp: 0, bonus: 0, total: 5 }
    },
    talents: [
      'Golpe de Marreta (2d6+4 de dano físico de impacto)',
      'Fúria Incontrolável (+2 em dano quando HP estiver abaixo de 40)',
      'Regeneração Celular (Recupera 5 HP por rodada se em contato com sangue)'
    ],
    inventory: ['Partes de corpos amalgamadas'],
    notes: 'Um colosso de carne viva pulsante feito do amálgama de vários corpos humanos. Sua força física é devastadora, embora seja extremamente lento.'
  }
];
