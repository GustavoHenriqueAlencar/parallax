import { CATEGORIES, COST_TYPES, ATTRIBUTES, CLASS_DATA, ACTIVATION_TYPES, CONDITIONS, TARGET_TYPES, WEAPON_TYPES, STRUCTURE_SIZES, CREATURE_SIZES, CREATURE_CLASS_DATA } from '../constants';
import type { Skill, SkillDataForAI, ClassData, CreatureDetails, StructureDetails, ToolDetails, CreationType, GenerationStep, GeminiApiResponse, GeminiInsaneApiResponse } from '../types';
import { generateNameAndDescription, generateInsaneSkillData } from '../services/geminiService';
import { DICTIONARY_WORDS } from './dictionary';

export const CHAOTIC_TARGETS = [
    "Ambiente",
    "Qualquer Objeto na Área",
    "Inimigos",
    "Aliados",
    "Randômico (Decidido no dado pelo Mestre)"
];

const rollDice = (sides: number): number => Math.floor(Math.random() * sides) + 1;
const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const getValueFromRange = (range: [number, number], choice: 1 | 2 | 3): number => {
    if (choice === 1) return range[0]; // Min
    if (choice === 3) return range[1]; // Max
    return Math.floor((range[0] + range[1]) / 2); // Mid
};
const sleep = (ms: number) => new Promise(res => setTimeout(res, ms));

const formatCost = (totalCost: number, activation: string): string => {
    const finalCost = Math.max(1, totalCost);
    
    if (activation === 'Comum') {
        const activationCost = finalCost;
        const useCost = Math.ceil(finalCost / 3);
        return `**${activationCost}/${useCost} PE**`;
    }

    if (finalCost > 10 && Math.random() > 0.6) {
        const types = [...COST_TYPES].sort(() => 0.5 - Math.random()).slice(0, 2);
        const cost1 = Math.ceil(finalCost / 2);
        const cost2 = Math.floor(finalCost / 2);
        return `**${cost1} ${types[0]}** + **${cost2} ${types[1]}**`;
    }
    return `**${finalCost} ${getRandomElement(COST_TYPES)}**`;
};

const getFunctionalityTemplates = (classData: ClassData, categories: string[], skillClass: number) => {
    const templates: { name: string; costMod: number; generator: () => { cost: number; detail: string; }; classMin: number }[] = [
        { name: "Dano", costMod: 0, generator: () => {
            const choice = rollDice(3) as 1 | 2 | 3;
            const value = getValueFromRange(classData.damagePv, choice);
            return { cost: choice - 1, detail: `Causa **${value} de dano**` };
        }, classMin: 1 },
        { name: "Cura", costMod: 0, generator: () => {
            const choice = rollDice(3) as 1 | 2 | 3;
            const value = getValueFromRange(classData.healPv, choice);
            return { cost: choice - 1, detail: `Cura **${value} de vida**` };
        }, classMin: 1 },
        { name: "Condição", costMod: 2, generator: () => ({ cost: 0, detail: `Aplica a condição **'${getRandomElement(CONDITIONS)}'** por **${classData.duration}**` }), classMin: 1 },
        { name: "Efeito Bizarro", costMod: 0, generator: () => ({ cost: 0, detail: `[GERAR_EFEITO_BIZARRO_CONTEXTUAL]` }), classMin: 1 },
        { name: "Imobilização", costMod: 1, generator: () => ({ cost: 0, detail: `Imobiliza o alvo por **${classData.immobilizationDuration}**` }), classMin: 1 },
        { name: "Buff (Temp HP)", costMod: 0, generator: () => {
            const choice = rollDice(3) as 1 | 2 | 3;
            const value = getValueFromRange(classData.ampTempHp, choice);
            return { cost: choice - 1, detail: `Concede **${value} de vida temporária** por **${classData.duration}**` };
        }, classMin: 1 },
        { name: "Debuff", costMod: 0, generator: () => {
            const choice = rollDice(3) as 1 | 2 | 3;
            const debuffValue = choice === 3 ? 2 : 0; // Max debuff reduces cost by 2
            return { cost: -debuffValue, detail: `Reduz um atributo do alvo (CA, Dano ou Vida) por **${classData.duration}**` };
        }, classMin: 1 },
        { name: "Funcionalidade Livre (IA)", costMod: 1, generator: () => ({ cost: 0, detail: "[FUNCIONALIDADE_LIVRE_CRIADA_PELA_IA]" }), classMin: 1 },
        ...(classData.ampDamage ? [{ name: "Buff (Dano)", costMod: 0, generator: () => {
            const choice = rollDice(3) as 1 | 2 | 3;
            const value = getValueFromRange(classData.ampDamage!, choice);
            return { cost: choice - 1, detail: `Aumenta o dano em **+${value}** por **${classData.duration}**` };
        }, classMin: 2 }] : []),
        ...(classData.ampHitChance ? [{ name: "Buff (CA)", costMod: 0, generator: () => {
            const choice = rollDice(3) as 1 | 2 | 3;
            const value = getValueFromRange(classData.ampHitChance!, choice);
            return { cost: choice - 1, detail: `Aumenta a chance de acerto em **+${value}** por **${classData.duration}**` };
        }, classMin: 2 }] : []),
    ];
    return templates.filter(t => skillClass >= t.classMin);
};


const generateCreature = (classData: ClassData, categories: string[], skillClass: number): { details: Partial<SkillDataForAI>, creationDetails: CreatureDetails } => {
    const sizeKeys = Object.keys(CREATURE_SIZES);
    const size = getRandomElement(sizeKeys);
    const sizeData = CREATURE_SIZES[size as keyof typeof CREATURE_SIZES];
    const creatureClassData = CREATURE_CLASS_DATA[skillClass - 1];

    const availableTemplates = getFunctionalityTemplates(classData, categories, skillClass);
    const creatureFunctionalities: string[] = [];
    const numFuncs = Math.max(1, rollDice(creatureClassData.funcs));
    for (let i = 0; i < numFuncs; i++) {
        if (availableTemplates.length > 0) {
            const suitableTemplates = availableTemplates.filter(t => !t.name.includes("Buff (CA)"));
            if (suitableTemplates.length > 0) {
                const template = getRandomElement(suitableTemplates);
                creatureFunctionalities.push(template.generator().detail);
            }
        }
    }

    const creationDetails: CreatureDetails = {
        size,
        hp: `**${creatureClassData.hp + sizeData.hp}**`,
        baseDamage: `**${creatureClassData.damage}**`,
        stamina: `**${creatureClassData.stamina}**`,
        cd: `**${creatureClassData.cd}**`,
        ca: `**${sizeData.ca}**`,
        tolerance: `**${sizeData.tolerance}**`,
        functionalities: creatureFunctionalities.length > 0 ? creatureFunctionalities : ['Nenhuma habilidade especial.'],
    };

    let totalCost = creatureClassData.cost + sizeData.cost;

    const details: Partial<SkillDataForAI> = {
        cost: formatCost(totalCost, 'Comum'),
        cd: '**N/A**',
        details: [`Invoca uma criatura **${size}**.`],
        duration: '**Até ser derrotada**',
        range: '**5 Metros**',
        target: getRandomElement(CHAOTIC_TARGETS),
        activation: getRandomElement(['Completa', 'Comum']),
    };

    return { details, creationDetails };
};

const generateStructure = (classData: ClassData, skillClass: number): { details: Partial<SkillDataForAI>, creationDetails: StructureDetails } => {
    const sizeKeys = Object.keys(STRUCTURE_SIZES);
    const size = getRandomElement(sizeKeys);
    const sizeData = STRUCTURE_SIZES[size as keyof typeof STRUCTURE_SIZES];

    const creationDetails: StructureDetails = {
        size,
        hp: `**${sizeData.hp}**`,
        ca: `**${sizeData.ca}**`,
        tolerance: `**${sizeData.tolerance}**`,
        duration: `**${sizeData.duration}**`,
    };

    let totalCost = classData.costBase + sizeData.cost + 2;
    const generatedDetails = [`Cria uma estrutura **${size}**.`];
    if (skillClass >= 2 && Math.random() > 0.5) { // Structures can apply conditions
        const condition = getRandomElement(CONDITIONS);
        generatedDetails.push(`Aplica **${condition}** em alvos próximos ou que a toquem.`);
        totalCost += 2; // cost for condition
    }

    const details: Partial<SkillDataForAI> = {
        cost: formatCost(totalCost, 'Comum'),
        cd: '**N/A**',
        details: generatedDetails,
        duration: `**${sizeData.duration}**`,
        range: `**${Math.ceil(classData.rangeArea / 2)} Metros**`,
        target: getRandomElement(CHAOTIC_TARGETS),
        activation: getRandomElement(['Completa', 'Comum']),
    };

    return { details, creationDetails };
};

const generateTool = (classData: ClassData): { details: Partial<SkillDataForAI>, creationDetails: ToolDetails } => {
    const toolType = getRandomElement(WEAPON_TYPES);
    const creationDetails: ToolDetails = {
        toolType,
        description: '', // A IA irá gerar esta descrição.
    };

    let totalCost = classData.costBase + 2;

    const details: Partial<SkillDataForAI> = {
        cost: formatCost(totalCost, 'Comum'),
        cd: '**N/A**',
        details: [`Cria uma ferramenta: **${toolType}**.`],
        duration: '**Permanente (até ser destruída)**',
        range: '**Toque**',
        target: getRandomElement(CHAOTIC_TARGETS),
        activation: getRandomElement(['Completa', 'Comum']),
    };

    return { details, creationDetails };
};

// Maps the raw API response to the internal Skill type
const mapApiResponseToSkill = (apiResponse: GeminiApiResponse, skillData: SkillDataForAI): Skill => {
    const finalCategories = [...skillData.categories];
    const aleatorioIndex = finalCategories.indexOf('aleatório');
    if (aleatorioIndex !== -1 && apiResponse.random_category_choice) {
        finalCategories[aleatorioIndex] = `Aleatório (${apiResponse.random_category_choice})`;
    }

    const finalDetails = [...skillData.details];
    const bizarrePlaceholderIndex = finalDetails.findIndex(d => d.includes('[GERAR_'));
    if (bizarrePlaceholderIndex !== -1) {
        finalDetails[bizarrePlaceholderIndex] = apiResponse.scene_description;
    }

    const freeFuncIndex = finalDetails.findIndex(d => d.includes('[FUNCIONALIDADE_LIVRE_'));
    if (freeFuncIndex !== -1) {
        finalDetails[freeFuncIndex] = apiResponse.free_functionality_description || "A IA criou uma habilidade personalizada.";
    }

    const finalCreationDetails = skillData.creationDetails ? JSON.parse(JSON.stringify(skillData.creationDetails)) : null;
    if (skillData.creationType === 'Ferramenta' && apiResponse.tool_description && finalCreationDetails) {
        (finalCreationDetails as ToolDetails).description = apiResponse.tool_description;
    }

    if (skillData.creationType === 'Criatura' && finalCreationDetails && (finalCreationDetails as CreatureDetails).functionalities) {
        const creatureFuncs = (finalCreationDetails as CreatureDetails).functionalities;
        
        const freeIndex = creatureFuncs.findIndex((d: string) => d.includes('[FUNCIONALIDADE_LIVRE_'));
        if (freeIndex !== -1) {
            creatureFuncs[freeIndex] = apiResponse.free_functionality_description || "Habilidade personalizada da criatura.";
        }

        const bizarreIndex = creatureFuncs.findIndex((d: string) => d.includes('[GERAR_'));
        if (bizarreIndex !== -1) {
            creatureFuncs[bizarreIndex] = apiResponse.scene_description || "Efeito bizarro da criatura.";
        }
    }


    return {
        ...skillData,
        id: Date.now(),
        name: apiResponse.name,
        description: '', // This field is for insane skills only.
        masterAid: {
            efeitoDireto: apiResponse.master_aid.efeito_direto,
            houveEfeito: apiResponse.master_aid.houve_efeito,
        },
        sceneDescription: apiResponse.scene_description,
        details: finalDetails,
        categories: finalCategories,
        creationDetails: finalCreationDetails,
    };
};

export const generateNewSkill = async (
    onProgress: (update: GenerationStep) => void, 
    forcedType?: CreationType,
    forcedClass?: number | null,
    forceBizarre?: boolean,
    forcedCategory1?: string,
    forcedCategory2?: string,
    useCanon?: boolean,
    forcedMagnitude?: 'Pouco Caótico' | 'Muito Caótico' | null,
    degenerationLevel?: number
): Promise<Skill> => {
    
    onProgress({ step: 'Consultando o Vazio...', result: 'Buscando palavras do dicionário...' });
    await sleep(700);
    
    const numWords = Math.floor(Math.random() * 10) + 1;
    const getUniqueRandomWords = (count: number): string[] => {
        const shuffled = [...DICTIONARY_WORDS].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    };

    let drawnWords = getUniqueRandomWords(numWords);

    // Force Category 1 if requested
    if (forcedCategory1 && forcedCategory1 !== 'Aleatório') {
        if (!drawnWords.includes(forcedCategory1)) {
            drawnWords[0] = forcedCategory1;
        }
    }
    // Force Category 2 if requested
    if (forcedCategory2 && forcedCategory2 !== 'Aleatório') {
        if (!drawnWords.includes(forcedCategory2)) {
            if (forcedCategory1 && forcedCategory1 !== 'Aleatório' && drawnWords.length > 1) {
                drawnWords[1] = forcedCategory2;
            } else {
                drawnWords[0] = forcedCategory2;
            }
        }
    }

    onProgress({ step: 'Sorteando Dicionário (D10)', result: `Sorteado **${numWords}** palavra(s): **${drawnWords.join(', ')}**` });
    await sleep(900);

    const magnitude = forcedMagnitude || (Math.random() > 0.5 ? 'Muito Caótico' : 'Pouco Caótico');
    onProgress({ step: 'Sorteando Magnitude (D2)', result: `Resultado: **${magnitude}** ${forcedMagnitude ? '(Forçado)' : '(D2)'}` });
    await sleep(700);

    const skillClass = forcedClass ?? rollDice(5);
    onProgress({ step: 'Determinando Classe de Poder', result: `**Classe ${skillClass}** ${forcedClass ? '(Forçado)' : '(D5)'}` });
    await sleep(700);
    const classData = CLASS_DATA[skillClass - 1];

    let baseSkill: Partial<SkillDataForAI> = {};
    let creationDetails: CreatureDetails | StructureDetails | ToolDetails | null = null;
    let creationType: CreationType;
    let resolvedCreationType: CreationType;

    if(forcedType) {
        resolvedCreationType = forcedType;
        onProgress({ step: 'Definindo Tipo de Criação', result: `**${resolvedCreationType}** (Forçado)` });
        await sleep(700);
    } else {
        const creationRoll = rollDice(10);
        onProgress({ step: 'Definindo Tipo de Criação (D10)', result: `Resultado: **${creationRoll}**` });
        await sleep(700);

        if (creationRoll === 10) {
            resolvedCreationType = 'Criatura';
        } else if (creationRoll === 9) {
            resolvedCreationType = 'Estrutura';
        } else if (creationRoll === 8) {
            resolvedCreationType = 'Ferramenta';
        } else if (creationRoll === 6 || creationRoll === 7) {
            resolvedCreationType = 'Fenômeno';
        } else {
            resolvedCreationType = 'Habilidade';
        }
    }

    let isBizarreCreation = forceBizarre || false;
    let numFunctionalitiesForSkill = 0;

    if (resolvedCreationType === 'Habilidade' || resolvedCreationType === 'Fenômeno') {
        numFunctionalitiesForSkill = forceBizarre ? 0 : Math.floor(Math.random() * (classData.functionalities + 1));
        if (numFunctionalitiesForSkill === 0) {
            isBizarreCreation = true;
        }
    } else { // Creature, Structure, Tool
        if (!isBizarreCreation && rollDice(20) === 1) { // 5% random chance if not forced
            isBizarreCreation = true;
            onProgress({ step: 'ANOMALIA_DETECTADA', result: `**CAOS_INESPERADO!**` });
            await sleep(700);
        }
    }

    if (isBizarreCreation) {
        creationType = resolvedCreationType;
        onProgress({ step: 'Tipo de Criação', result: `**${creationType} (Bizarra)**` });
        await sleep(700);

        const activation = getRandomElement(ACTIVATION_TYPES);
        let totalCost = classData.costBase + 1;
        if (activation === 'Completa') totalCost -= 3;
        if (activation === 'Bônus/Reação') totalCost += 2;
        
        const isArea = Math.random() > 0.5;
        const range = isArea ? `**Área: ${classData.rangeArea} Metros**` : `**Foco: ${classData.rangeFocus} Metros**`;
        if (isArea) totalCost += 1;

        const target = getRandomElement(CHAOTIC_TARGETS);

        let bizarrePlaceholder = '[GERAR_EFEITO_BIZARRO_CONTEXTUAL]';
        if (creationType === 'Criatura') {
            bizarrePlaceholder = '[GERAR_CRIATURA_BIZARRA_CONTEXTUAL]';
        } else if (creationType === 'Estrutura') {
            bizarrePlaceholder = '[GERAR_ESTRUTURA_BIZARRA_CONTEXTUAL]';
        } else if (creationType === 'Ferramenta') {
            bizarrePlaceholder = '[GERAR_FERRAMENTA_BIZARRA_CONTEXTUAL]';
        } else if (creationType === 'Fenômeno') {
            bizarrePlaceholder = '[GERAR_FENOMENO_BIZARRO_CONTEXTUAL]';
        }

        baseSkill = {
            cost: formatCost(totalCost, activation),
            cd: '**N/A**',
            details: [bizarrePlaceholder],
            duration: `**${classData.duration}**`,
            range: range,
            target: target,
            activation: activation,
        };
        creationDetails = null;
    } else {
        // NORMAL CREATION PATH
        if (resolvedCreationType === 'Criatura') {
            creationType = 'Criatura';
            onProgress({ step: 'Tipo de Criação', result: `**Criatura**` });
            const result = generateCreature(classData, drawnWords, skillClass);
            baseSkill = result.details;
            creationDetails = result.creationDetails;
        } else if (resolvedCreationType === 'Estrutura') {
            creationType = 'Estrutura';
            onProgress({ step: 'Tipo de Criação', result: `**Estrutura**` });
            const result = generateStructure(classData, skillClass);
            baseSkill = result.details;
            creationDetails = result.creationDetails;
        } else if (resolvedCreationType === 'Ferramenta') {
            creationType = 'Ferramenta';
            onProgress({ step: 'Tipo de Criação', result: `**Ferramenta**` });
            const result = generateTool(classData);
            baseSkill = result.details;
            creationDetails = result.creationDetails;
        } else { // Normal Habilidade or Fenômeno
            creationType = resolvedCreationType;
            onProgress({ step: 'Tipo de Criação', result: `**${creationType}**` });
            await sleep(700);

            const activation = getRandomElement(ACTIVATION_TYPES);
            let totalCost = classData.costBase;
            const details: string[] = [];
            
            onProgress({ step: 'Sorteando Funcionalidades', result: `**${numFunctionalitiesForSkill}** funcionalidade(s)` });
            await sleep(700);
            
            const availableTemplates = getFunctionalityTemplates(classData, drawnWords, skillClass);
            for (let i = 0; i < numFunctionalitiesForSkill && availableTemplates.length > 0; i++) {
                totalCost += 1;
                let template = getRandomElement(availableTemplates);
                
                if (template.name === "Condição" && Math.random() < 0.25) { 
                    const bizarreTemplate = availableTemplates.find(t => t.name === "Efeito Bizarro");
                    if (bizarreTemplate) {
                        template = bizarreTemplate;
                    }
                }

                totalCost += template.costMod;
                const result = template.generator();
                totalCost += result.cost;
                details.push(result.detail);
            }

            if (numFunctionalitiesForSkill > 0) {
                if (skillClass >= 3 && Math.random() > 0.8) {
                    details.push("Esta habilidade é uma **Ação sem Reação**.");
                    totalCost += 2;
                } else if (skillClass >= 4 && Math.random() > 0.8) {
                    details.push("Esta habilidade é uma **Ação Indefensável**.");
                    totalCost += 4;
                }
            }

            if (activation === 'Completa') totalCost -= 3;
            if (activation === 'Bônus/Reação') totalCost += 2;

            const isArea = Math.random() > 0.5;
            let range: string;
            if (isArea) {
                totalCost += 1;
                range = `**Área: ${classData.rangeArea} Metros**`;
            } else {
                range = `**Foco: ${classData.rangeFocus} Metros**`;
            }

            const target = getRandomElement(CHAOTIC_TARGETS);

            onProgress({ step: 'Selecionando Alvo (D5)', result: `**${CHAOTIC_TARGETS.indexOf(target) + 1}. ${target}**` });
            await sleep(700);

            baseSkill = {
                cost: formatCost(totalCost, activation),
                cd: `**CD ${10 + classData.cdBonus} + Bônus de ${getRandomElement(ATTRIBUTES)}**`,
                details: details,
                duration: `**${classData.duration}**`,
                range: range,
                target: target,
                activation: activation,
                cooldown: classData.cooldownCa || classData.cooldownSkill ? `**${classData.cooldownCa || classData.cooldownSkill}**` : undefined,
            };
        }
    }

    onProgress({ step: 'Consultando o Abismo...', result: 'Dando forma à criação...' });

    const skillDataForAI: SkillDataForAI = {
        class: skillClass,
        categories: drawnWords,
        ...baseSkill,
        creationType,
        creationDetails,
        dictionaryWords: drawnWords,
        magnitude,
    } as SkillDataForAI;

    const apiResponse = await generateNameAndDescription(skillDataForAI, useCanon, degenerationLevel);
    
    return mapApiResponseToSkill(apiResponse, skillDataForAI);
};

export const generateInsaneVersion = async (baseSkill: Skill, degenerationLevel?: number): Promise<Skill> => {
    const { id, class: skillClass, categories, creationType, creationDetails, details } = baseSkill;
    
    const isBizarre = details.some(d => d.toLowerCase().includes('[gerar_') || d.toLowerCase().includes('bizarro'));

    const skillDataForAI: SkillDataForAI = {
        class: skillClass,
        categories: categories,
        creationType: creationType,
        creationDetails: creationDetails,
        details: details, 
        cost: '', cd: '', duration: '', range: '', target: '', activation: '',
    };

    const insaneData: GeminiInsaneApiResponse = await generateInsaneSkillData(skillDataForAI, isBizarre, degenerationLevel);

    let newCreationDetails: Skill['creationDetails'] = null;
    if (creationType === 'Criatura' && insaneData.insane_creature_details) {
        newCreationDetails = insaneData.insane_creature_details;
    } else if (creationType === 'Estrutura' && insaneData.insane_structure_details) {
        newCreationDetails = insaneData.insane_structure_details;
    } else if (creationType === 'Ferramenta' && insaneData.insane_tool_details) {
        newCreationDetails = insaneData.insane_tool_details;
    }
    
    return {
        ...baseSkill,
        name: insaneData.name,
        originalName: baseSkill.name,
        details: [], // Insane versions use the narrative description instead
        description: insaneData.full_description, // The insane narrative goes here
        masterAid: null, // No structured aid for insane skills
        sceneDescription: insaneData.full_description,
        cost: '',
        activation: '',
        cd: insaneData.cd,
        target: insaneData.target,
        range: '',
        duration: '',
        cooldown: '',
        isInsane: true,
        creationDetails: newCreationDetails,
        extraAbility: undefined, // Insane skills do not have a separate chaotic ability
    };
};