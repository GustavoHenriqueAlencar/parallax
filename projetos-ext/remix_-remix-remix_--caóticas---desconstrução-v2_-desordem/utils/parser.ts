import type { Skill, CreationType, CreatureDetails, StructureDetails, ToolDetails } from '../types';

// Helper to extract a single value from the markdown body using a regex.
const extractField = (body: string, regex: RegExp): string => {
    const match = body.match(regex);
    return match ? match[1].trim() : '';
};

// Helper to extract a list of values from the markdown body.
const extractList = (body: string, regex: RegExp, groupIndex: number): string[] => {
    const match = body.match(regex);
    if (!match || typeof match[groupIndex] === 'undefined') {
        return [];
    }
    const listBlock = match[groupIndex];
    // Split the block into lines, filter out any empty lines,
    // and trim whitespace and leading list markers from each line.
    return listBlock.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .map(line => line.replace(/^- /, '').trim());
};

// Helper to extract a YAML list from the frontmatter.
const getYamlList = (yaml: string, block: string): string[] => {
    const regex = new RegExp(`${block}:\\s*\\n([\\s\\S]*?)(?:\\n[^\\s]|$)`);
    const blockMatch = yaml.match(regex);

    if (!blockMatch || !blockMatch[1]) {
        return [];
    }

    const listLines = blockMatch[1].split('\n')
        .map(line => line.trim())
        .filter(line => line.startsWith('- "[[') && line.endsWith(']]"')) // Only parse valid list items
        .map(line => line.replace(/^- "\[\[(.*?)\]\]"$/, '$1')); // Extract content

    return listLines;
};


export const parseObsidianFile = (content: string): Skill | null => {
    try {
        const parts = content.split('---');
        if (parts.length < 3) return null; // Invalid format

        const yaml = parts[1];
        const body = parts[2];

        // --- Basic YAML Parsing ---
        const getYamlValue = (key: string) => (yaml.match(new RegExp(`${key}:\\s*'?(.*?)'?\\n`)) || [])[1]?.trim() || '';
        const getYamlBoolean = (key: string) => getYamlValue(key) === 'true';
        // Now using the dedicated getYamlList function
        const creationType = getYamlValue('creationType') as CreationType;
        const isInsane = getYamlBoolean('isInsane');
        const skillClass = parseInt(getYamlValue('class'), 10) || 1;
        const name = (body.match(/^## (.*?)\s*\(/) || [])[1]?.trim() || 'Nome Desconhecido';
        const categories = getYamlList(yaml, 'categories');
        
        // --- Body Parsing with Regex ---
        const cost = extractField(body, /-\s*\*\*Custo:\*\*\s*(.*)/);
        const activation = extractField(body, /-\s*\*\*Ativação:\*\*\s*(.*)/);
        const cd = extractField(body, /-\s*\*\*CD:\*\*\s*(.*)/);
        const target = extractField(body, /-\s*\*\*Alvo:\*\*\s*(.*)/);
        const range = extractField(body, /-\s*\*\*Alcance:\*\*\s*(.*)/);
        const duration = extractField(body, /-\s*\*\*Duração:\*\*\s*(.*)/);
        const cooldown = extractField(body, /-\s*\*\*Recarga:\*\*\s*(.*)/);
        
        const sceneDescription = extractField(body, /### (?:Descrição de Cena|Narrativa da Loucura)\n([\s\S]*?)\n\n/);
        const details = extractList(body, /### Funcionalidades\n((?:-\s*.*\n?)+)/, 1);
        
        const extraAbilityName = extractField(body, /### Habilidade Caótica: (.*)/);
        const extraAbilityCost = extractField(body, /-\s*\*\*Custo Caótico:\*\*\s*(.*)/);
        const extraAbilityEffect = extractField(body, /-\s*\*\*Efeito:\*\*\s*(.*)/);
        
        let creationDetails: Skill['creationDetails'] = null;
        if(creationType === 'Criatura') {
            const creatureData = extractField(body, /### Dados da Criatura\n-\s*(.*)/);
            const funcs = extractList(body, /\*\*Habilidades da Criatura:\*\*\n((?:-\s*.*\n?)+)/, 1);
            creationDetails = {
                 size: (creatureData.match(/Tamanho: (.*?),/) || [])[1] || '',
                 hp: (creatureData.match(/HP: (.*?),/) || [])[1] || '',
                 baseDamage: (creatureData.match(/Dano: (.*?),/) || [])[1] || '',
                 ca: (creatureData.match(/CA: (.*?),/) || [])[1] || '',
                 stamina: (creatureData.match(/Stamina: (.*?),/) || [])[1] || '',
                 cd: (creatureData.match(/CD: (.*?),/) || [])[1] || '',
                 tolerance: (creatureData.match(/Tolerância: (.*)/) || [])[1] || '',
                 functionalities: funcs
            } as CreatureDetails;
        } else if (creationType === 'Estrutura') {
            const structureData = extractField(body, /### Atributos da Estrutura\n-\s*(.*)/);
            creationDetails = {
                 size: (structureData.match(/Tamanho: (.*?),/) || [])[1] || '',
                 hp: (structureData.match(/HP: (.*?),/) || [])[1] || '',
                 ca: (structureData.match(/CA: (.*?),/) || [])[1] || '',
                 tolerance: (structureData.match(/Tolerância: (.*?),/) || [])[1] || '',
                 duration: (structureData.match(/Duração: (.*)/) || [])[1] || '',
            } as StructureDetails;
        } else if (creationType === 'Ferramenta') {
             creationDetails = {
                toolType: extractField(body, /-\s*\*\*Tipo:\*\*\s*(.*)/),
                description: extractField(body, /-\s*\*\*Propriedades:\*\*\s*(.*)/),
             } as ToolDetails;
        }

        const skill: Skill = {
            id: Date.now() + Math.random(),
            name,
            class: skillClass,
            creationType,
            categories,
            isInsane,
            originalName: isInsane ? getYamlValue('originalSkill').replace(/\[\[|\]\]/g, '') : undefined,
            cost: cost, // No longer re-wrapping as formatter now preserves **
            activation: activation, // No longer re-wrapping as formatter now preserves **
            cd: cd, // No longer re-wrapping as formatter now preserves **
            target: target, // No longer re-wrapping as formatter now preserves **
            range: range, // No longer re-wrapping as formatter now preserves **
            duration: duration, // No longer re-wrapping as formatter now preserves **
            cooldown: cooldown || undefined, // No longer re-wrapping as formatter now preserves **
            description: isInsane ? sceneDescription : '', // No longer re-wrapping as formatter now preserves **
            sceneDescription: sceneDescription, // No longer re-wrapping as formatter now preserves **
            details,
            masterAid: null, // Master aid is not exported, so it can't be imported
            creationDetails,
            extraAbility: extraAbilityName ? {
                name: extraAbilityName,
                chaoticCost: extraAbilityCost, // No longer re-wrapping as formatter now preserves **
                effect: extraAbilityEffect, // No longer re-wrapping as formatter now preserves **
            } : undefined,
        };
        
        return skill;

    } catch (error) {
        console.error("Erro ao parsear arquivo:", error);
        return null;
    }
};