/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON bodies
app.use(express.json());

// Initialize server-side Gemini client securely
// Always set the User-Agent header to 'aistudio-build' in httpOptions for telemetry
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Endpoint 1: Aprimorar descrição narrativa da habilidade
app.post('/api/ai/improve-description', async (req, res) => {
  try {
    const { description } = req.body;
    if (!description || typeof description !== 'string' || !description.trim()) {
      return res.status(400).json({ error: 'Uma descrição válida é necessária.' });
    }

    if (!apiKey) {
      return res.status(500).json({ error: 'Chave GEMINI_API_KEY não configurada no servidor.' });
    }

    const prompt = `Você é um Mestre de RPG veterano especialista em fantasia sombria e mecânicas de jogo.
Melhore a seguinte descrição de habilidade para torná-la altamente estilizada, dramática, imersiva e bem escrita em português, adequada para uma ficha oficial de personagem RPG. 
Mantenha rigorosamente todos os efeitos mecânicos originais e intenções (como quantidades de dano, tipos de projéteis e distâncias).
Tente ser conciso, vigoroso e focado no efeito sensorial imediato. Máximo 2 a 3 linhas.

Descrição original: "${description.trim()}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ text: response.text?.trim() });
  } catch (error: any) {
    console.error('Erro no aprimoramento da descrição:', error);
    res.status(500).json({ error: error.message || 'Erro interno ao processar inteligência artificial.' });
  }
});

// Endpoint 2: Analisar texto de descrição e retornar as configurações estruturadas da skill
app.post('/api/ai/parse-skill', async (req, res) => {
  try {
    const { rawText } = req.body;
    if (!rawText || typeof rawText !== 'string' || !rawText.trim()) {
      return res.status(400).json({ error: 'O texto bruto da habilidade é necessário.' });
    }

    if (!apiKey) {
      return res.status(500).json({ error: 'Chave GEMINI_API_KEY não configurada no servidor.' });
    }

    const systemPrompt = `Você é um motor analítico de regras de RPG. Sua tarefa é analisar a descrição textual de uma habilidade de RPG fornecida e extrair/adivinhar todos os dados estruturados de configuração do nosso sistema de habilidades.

Diretrizes de Classes (Classes 1 a 5):
- Classe 1: Nível 1+. Dano de Vida (PV): 4 a 8. Cura: 2 a 4. Recuperação PE: 2 a 4. Recuperação PS: 1 a 2. Alcance Foco: 4m. Área: 3m. Modificador Perícia: 1. Vida Temp: 2 a 4.
- Classe 2: Nível 5+. Dano de Vida (PV): 8 a 14. Cura: 4 a 8. Recuperação PE: 4 a 8. Recuperação PS: 2 a 4. Alcance Foco: 6m. Área: 5m. Modificador Perícia: 1 a 3. Vida Temp: 4 a 8. Tolerância Temp: 2 a 4.
- Classe 3: Nível 10+. Dano de Vida (PV): 14 a 24. Cura: 8 a 16. Recuperação PE: 8 a 16. Recuperação PS: 4 a 8. Alcance Foco: 8m. Área: 7m. Modificador Perícia: 3 a 5. Vida Temp: 8 a 14. Tolerância Temp: 4 a 6.
- Classe 4: Nível 16+. Dano de Vida (PV): 24 a 38. Cura: 16 a 30. Recuperação PE: 16 a 24. Recuperação PS: 8 a 12. Alcance Foco: 10m. Área: 9m. Modificador Perícia: 5 a 7. Vida Temp: 14 a 24. Tolerância Temp: 6 a 10.
- Classe 5: Nível 3+. Dano de Vida (PV): 38 a 56. Cura: 30 a 48. Recuperação PE: 24 a 36. Recuperação PS: 12 a 18. Alcance Foco: 12m. Área: 11m. Modificador Perícia: 7 a 10. Vida Temp: 24 a 36. Tolerância Temp: 10 a 16.

Algumas correlações lógicas cruciais:
1. "Cria 4 agulhas e as lança 4 metros, causando 2 de dano cada" -> Dano total estimado: 8 (4 * 2). Isso se encaixa no limite máximo de dano de Classe 1 (máximo 8 PV). O alcance de 4 metros se encaixa perfeitamente no Alcance Foco da Classe 1 (4m). Portanto, Classe 1 seria recomendada!
2. "Lança 4 metros" -> Alcance Foco (4m fits Classe 1). "Lança 6 metros" -> Alcance Foco (6m fits Classe 2).
3. Ativações: Se menciona "ação bônus" ou "bônus", use "bonus". "reação", use "reacao". Se for uma contrarresposta instantânea a ataques, "bonus_reaction" ou "reacao". Se requerer canalização ou rodada inteira, "completa". Se for uma ação padrão que se prepara, use "comum".

Extraia os campos em conformidade exata com nossa estrutura de dados.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Analise este texto de habilidade e configure a estrutura de dados JSON apropriada:
"${rawText.trim()}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: [
            'name', 'description', 'classLevel', 'charClass', 'mainAttribute',
            'hasDamage', 'hasHealing', 'hasPeRecovery', 'hasPsRecovery',
            'hasCondition', 'rangeType', 'activationType'
          ],
          properties: {
            name: { type: Type.STRING, description: 'Um nome excelente e evocativo criado caso não tenha sido explicitado' },
            description: { type: Type.STRING, description: 'Descrição textual limpa e polida, resumindo o efeito narrativo de acordo com o texto original' },
            classLevel: { type: Type.INTEGER, description: 'Nível estimado de Classe (1, 2, 3, 4, ou 5) baseado nos patamares das regras' },
            charClass: { type: Type.STRING, description: 'Classe de personagem recomendada: "Lutador", "Eficiente", "Místico" ou "Outro"' },
            mainAttribute: { type: Type.STRING, description: 'Nome do atributo de escala mais provável (ex: "Agilidade", "Força", "Inteligência", "Vigor")' },
            attributeValue: { type: Type.INTEGER, description: 'Valor estimado de atributo de um usuário desta habilidade (ex: 10 a 16)' },
            
            hasDamage: { type: Type.BOOLEAN, description: 'Define se a habilidade causa dano de vida' },
            damageValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max", "extrapolated". Use "max" se o dano estiver no teto da classe, "min" se estiver no piso, ou "extrapolated" se for um valor fora da curva' },
            damageExtrapolatedType: { type: Type.STRING, description: 'Usa "dice" ou "fixed". Padrão é "dice"' },
            damageExtrapolatedValue: { type: Type.INTEGER, description: 'Soma total ou média estimada das rolagens do dano para fins de cálculo' },
            damageRollFormula: { type: Type.STRING, description: 'Fórmula de dados formatada (ex: "2d4", "4x2", "2d6 + 2")' },

            hasHealing: { type: Type.BOOLEAN, description: 'Define se a habilidade cura vida' },
            healingValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max", "extrapolated"' },
            healingExtrapolatedType: { type: Type.STRING, description: 'Usa "dice" ou "fixed"' },
            healingExtrapolatedValue: { type: Type.INTEGER, description: 'Média de cura restaurada' },
            healingRollFormula: { type: Type.STRING, description: 'Fórmula de cura' },

            hasPeRecovery: { type: Type.BOOLEAN, description: 'Define se a habilidade drena ou regenera PE' },
            peRecoveryValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max", "extrapolated"' },
            peRecoveryExtrapolatedValue: { type: Type.INTEGER },
            peRecoveryRollFormula: { type: Type.STRING },

            hasPsRecovery: { type: Type.BOOLEAN, description: 'Define se causa dano ou concede regeneração mental (PS)' },
            psRecoveryValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max", "extrapolated"' },
            psRecoveryExtrapolatedValue: { type: Type.INTEGER },
            psRecoveryRollFormula: { type: Type.STRING },

            hasDmgAmp: { type: Type.BOOLEAN, description: 'Se concede buff de aumento de dano passivo ou ativo' },
            dmgAmpValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max", "extrapolated"' },

            hasTempHp: { type: Type.BOOLEAN, description: 'Se concede pontos de vida temporários (PVt)' },
            tempHpValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max", "extrapolated"' },

            hasTempTol: { type: Type.BOOLEAN, description: 'Se concede tolerância temporária (PTt)' },
            tempTolValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max", "extrapolated"' },

            hasSkillAmp: { type: Type.BOOLEAN, description: 'Se aumenta ou reduz bônus de perícias de alvos' },
            skillAmpValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max", "extrapolated"' },

            hasHitChanceAmp: { type: Type.BOOLEAN, description: 'Se concede chance de acerto (CA)' },
            hitChanceAmpValueType: { type: Type.STRING, description: 'Uma de: "min", "mid", "max"' },

            hasCondition: { type: Type.BOOLEAN, description: 'Se aplica alguma debuff de condição ao alvo' },
            conditionName: { type: Type.STRING, description: 'Nome da condição (ex: "Queimadura", "Sangramento", "Envenenado", etc.)' },
            conditionDescription: { type: Type.STRING, description: 'Descrição do efeito da condição aplicada' },

            customFunctionalities: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: 'Linhas extras de efeitos não classificadas, ex: "Desvia do próximo ataque", "Ignora barreiras físicas"'
            },

            hasImmobilization: { type: Type.BOOLEAN, description: 'Se causa imobilização ou atordoamento no oponente' },
            isImmobilizationExtended: { type: Type.BOOLEAN, description: 'Se solicita explicitamente tempo estendido de imobilização' },

            rangeType: { type: Type.STRING, description: 'Uma de: "focus" (foco corporal ou padrão), "area" (espalha-se em área de vários metros), ou "long" (longas distâncias fora do alcance corporal)' },
            longRangeTargetType: { type: Type.STRING, description: 'Caso "long", define se é "single" (alvo único) ou "multiple" (múltiplos alvos / área longa)' },

            isNoReaction: { type: Type.BOOLEAN, description: 'Efeito: ação sem reação, impossibilitando esquiva' },
            isIndefensible: { type: Type.BOOLEAN, description: 'Efeito: ação indefensável, dano imbloqueável' },

            activationType: { type: Type.STRING, description: 'Uma de: "bonus" (ação bônus), "bonus_reaction" (bônus ou reação), "reacao" (reação pura), "comum" (preparo comum), "completa" (turno completo)' },

            debuffReductionType: { type: Type.STRING, description: 'Se a habilidade impõe auto-debuffs ao usuário para reduzir custo de PE: "none", "mid", "max"' },

            isHitkill: { type: Type.BOOLEAN, description: 'Se é uma habilidade rara de morte instantânea (apenas Classe 5)' }
          }
        }
      }
    });

    const parsedJson = JSON.parse(response.text || '{}');
    res.json(parsedJson);
  } catch (error: any) {
    console.error('Erro na decomposição textual via IA:', error);
    res.status(500).json({ error: error.message || 'Erro ao mapear texto bruto com inteligência artificial.' });
  }
});

// Configure Vite or Static Directory serving
async function initializeServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Calculadora RPG Backend] Rodando com sucesso na porta ${PORT}`);
  });
}

initializeServer();
