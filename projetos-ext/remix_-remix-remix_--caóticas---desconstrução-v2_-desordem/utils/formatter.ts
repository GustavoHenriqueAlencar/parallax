import type { Skill, CreatureDetails, StructureDetails, ToolDetails } from '../types';

/**
 * Sanitizes a string to be a valid, clean filename.
 * - Removes accents (e.g., ã -> a)
 * - Replaces non-alphanumeric characters with underscores
 * - Collapses multiple underscores
 * - Converts to lowercase
 * @param name The string to sanitize.
 * @returns A filesystem-friendly string.
 */
export const sanitizeFilename = (name: string): string => {
    if (!name) return 'arquivo_sem_nome';
    // 1. Remove accents
    const withoutAccents = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    // 2. Replace non-alphanumeric with underscore, collapse multiple underscores, and convert to lowercase
    return withoutAccents
        .replace(/[^a-z0-9]/gi, '_')
        .replace(/_{2,}/g, '_') 
        .toLowerCase();
};

// Helper function to capitalize only the first letter of a string.
const capitalize = (str: string): string => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
};


const generateMarkdownBody = (skill: Skill): string => {
    // This helper now simply returns the string, preserving markdown formatting like **
    const getText = (str: string | undefined) => (str || ''); 

    let text = `## ${skill.name} (Classe ${skill.class})\n\n`;
    text += `**Tipo:** ${skill.creationType}\n`;
    text += `**Categorias:** ${skill.categories.join(', ')}\n\n`;

    text += "### Atributos Principais\n";
    text += `- **Custo:** ${getText(skill.cost)}\n`;
    text += `- **Ativação:** ${getText(skill.activation)}\n`;
    text += `- **CD:** ${getText(skill.cd)}\n`;
    text += `- **Alvo:** ${getText(skill.target)}\n`;
    text += `- **Alcance:** ${getText(skill.range)}\n`;
    text += `- **Duração:** ${getText(skill.duration)}\n`;
    if (skill.cooldown) text += `- **Recarga:** ${getText(skill.cooldown)}\n`;
    text += "\n";

    if (skill.isInsane) {
        text += "### Narrativa da Loucura\n";
        text += `${getText(skill.description)}\n\n`;
    } else {
        text += "### Descrição de Cena\n";
        text += `${getText(skill.sceneDescription)}\n\n`;
    }

    if (skill.details && skill.details.length > 0) {
        text += "### Funcionalidades\n";
        skill.details.forEach(d => {
            text += `- ${getText(d)}\n`;
        });
        text += "\n";
    }

    if (skill.creationDetails) {
        switch (skill.creationType) {
            case 'Criatura':
                const creature = skill.creationDetails as CreatureDetails;
                text += "### Dados da Criatura\n";
                text += `- Tamanho: ${getText(creature.size)}, HP: ${getText(creature.hp)}, Dano: ${getText(creature.baseDamage)}, CA: ${getText(creature.ca)}, Stamina: ${getText(creature.stamina)}, CD: ${getText(creature.cd)}, Tolerância: ${getText(creature.tolerance)}\n`;
                if(creature.functionalities && creature.functionalities.length > 0) {
                    text += "**Habilidades da Criatura:**\n"
                    creature.functionalities.forEach(f => text += `- ${getText(f)}\n`)
                }
                break;
            case 'Estrutura':
                const structure = skill.creationDetails as StructureDetails;
                text += "### Atributos da Estrutura\n";
                text += `- Tamanho: ${getText(structure.size)}, HP: ${getText(structure.hp)}, CA: ${getText(structure.ca)}, Tolerância: ${getText(structure.tolerance)}, Duração: ${getText(structure.duration)}\n`;
                break;
            case 'Ferramenta':
                const tool = skill.creationDetails as ToolDetails;
                text += "### Ferramenta Criada\n";
                text += `- **Tipo:** ${getText(tool.toolType)}\n`;
                if (tool.description) text += `- **Propriedades:** ${getText(tool.description)}\n`;
                break;
        }
        text += "\n";
    }

    if (skill.extraAbility) {
        text += "### Habilidade Caótica: " + skill.extraAbility.name + "\n";
        text += `- **Custo Caótico:** ${getText(skill.extraAbility.chaoticCost)}\n`;
        text += `- **Efeito:** ${getText(skill.extraAbility.effect)}\n\n`;
    }

    return text;
};

export const formatSkillAsText = (skill: Skill): string => {
    return generateMarkdownBody(skill);
};

export const formatSkillForObsidian = (skill: Skill): string => {
    const cleanForTag = (str: string) => str.replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();

    const categoriesForTags = skill.categories.map(c => {
        const baseCat = c.startsWith('Aleatório (') ? c.match(/\((.*?)\)/)?.[1] || 'aleatorio' : c;
        return cleanForTag(baseCat);
    });

    const frontmatter = `---
type: 'desconstrucao-v2-creation'
creationType: '${skill.creationType}'
class: ${skill.class}
isInsane: ${!!skill.isInsane}
${skill.isInsane && skill.originalName ? `originalSkill: "[[${sanitizeFilename(skill.originalName)}]]"\n` : ''}
categories:
${skill.categories.map(c => `  - "[[${capitalize(c)}]]"`).join('\n')}
tags:
  - 'desconstrucao'
  - '${cleanForTag(skill.creationType)}'
${categoriesForTags.map(c => `  - '${c}'`).join('\n')}
---

`;
    
    let body = generateMarkdownBody(skill);

    // Replace the plain categories line with the linked version
    const plainCategories = `**Categorias:** ${skill.categories.join(', ')}`;
    const linkedCategories = `**Categorias:** ${skill.categories.map(c => `[[${capitalize(c)}]]`).join(', ')}`;
    body = body.replace(plainCategories, linkedCategories);

    return frontmatter + body;
};