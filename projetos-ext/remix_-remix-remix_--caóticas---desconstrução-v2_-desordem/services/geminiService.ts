
import { GoogleGenAI, Type } from "@google/genai";
import type { SkillDataForAI, GeminiApiResponse, GeminiInsaneApiResponse, ToolDetails } from '../types';
import { CANON_DATA } from "../lore";

const getRandomElement = <T>(arr: T[]): T => {
  return arr[Math.floor(Math.random() * arr.length)];
};

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const model = "gemini-3.5-flash";

const systemInstruction = `Você é o sintonizador da Aura de Caos e do Estado Mental de um personagem de 18 anos que perdeu a namorada (Celine) em um acidente trágico regido pelo acaso. Ele carrega cicatrizes físicas na face, fuma para anestesiar a dor e possui uma quebra psicológica determinista (acredita que o livre-arbítrio é ilusão, o acaso governa e tudo é inevitável).
Seu comportamento é impulsivo, provocador, com humor ácido e deboche niilista, mas ele age com extrema agressividade e atividade física no mundo.
Com base nos conceitos fornecidos, você deve gerar uma manifestação bizarra do caos que emana DIRETAMENTE do corpo, mente ou aura instável deste personagem.

NÃO fale sobre 'fenda caótica' preexistente. O caos simplesmente acontece no ambiente, quebrando a física ao redor, impulsionado pela dor ou entorpecimento do personagem. O número 8 (infinito, ciclos fechados, inevitabilidade) é o seu sistema simbólico sagrado.

REGRAS DO SISTEMA (PARA REFERÊNCIA):
- Classes (1-5): Representam o nível de poder e domínio.
  - Classe 1: Básico, nível 1+.
  - Classe 2: Original não dominado, nível 4+.
  - Classe 3: Original dominado, nível 8+.
  - Classe 4: Ápice refinado, nível 16+.
  - Classe 5: Além do máximo, limitado a 2 por personagem.
- Funcionalidades: Cada ação concreta (dano, cura, efeito) ou abstrata é uma funcionalidade.
- Custos: Exclusivos de Estamina, Vida ou Sanidade. Habilidades 'Comum' têm custo dividido (Ativação/Uso).
- CD (Confronto Direto): Base 10 + Bônus de Atributo + Bônus de Classe.
- Ativações: Comum, Bônus, Completa ou Reação.
- Funções Especiais:
  - Ação sem Reação: Muito rápida, impede esquiva/bloqueio.
  - Ação Indefensável: Alto potencial, imbloqueável.
- Criações Caóticas: Além de Habilidades tradicionais, podem ser Criaturas, Estruturas, Ferramentas ou Fenômenos.
`;

const insaneSystemInstruction = `Você é a voz da Insanidade Máxima, Degeneração Química e do Vazio Determinista na mente do personagem. O caos agora é visceral, grotesco e violento. A perda de Celine e as feridas do corpo se materializam como distorções grotescas da física e do sangue. Crie narrativas impactantes, nomes impactantes e de leitura ultra rápida, onde o personagem destrói as regras do mundo.`;

const getPsychologicalFlavor = (level?: number): string => {
  if (level === undefined) {
    return `**ESTADO MENTAL DO PERSONAGEM (Aura de Caos):**
O tom geral deve refletir o perfil do personagem: impulsivo, provocador, humor ácido, cínico, niilista e focado no determinismo (tudo é inevitável, livre-arbítrio é ilusão).`;
  }
  
  const states: Record<number, string> = {
    1: "Nível 1: Sobriedade e Foco Frio. O personagem está dolorosamente lúcido e controlado. O caos surge de forma minimalista, calculada e fria, com uma melancolia cortante.",
    2: "Nível 2: Cigarros e Autodestruição. O personagem fuma compulsivamente para anestesiar a dor. Fumaça densa de cigarro, cinzas que se acumulam e cinismo apático se misturam com a física que se quebra ao redor.",
    3: "Nível 3: Abuso de Substâncias e Cinismo. O tom é agressivo e provocador, com deboche ácido e distorções sensoriais na realidade, como uma dormência química ou alucinação.",
    4: "Nível 4: Gatilho Celine (Ecos da Perda). O luto doloroso pela perda de Celine é reativado. O caos carrega uma beleza trágica: fragrância suave de jasmim ou silhuetas de fumaça que esboçam o rosto dela, misturados com fúria destrutiva contra o acaso.",
    5: "Nível 5: Colapso do Livre-Arbítrio (Ciclo do Oito). O niilismo do personagem atinge o ápice. O número 8 (infinito) e loops claustrofóbicos governam as leis físicas. A destruição simplesmente acontece porque 'já estava predestinado'."
  };

  return `**ESTADO MENTAL DO PERSONAGEM (Aura de Caos Nível ${level}/5):**
${states[level] || states[3]}
Incorpore este estado emocional e físico de forma visceral na 'scene_description' / 'full_description', garantindo que a manifestação do poder seja uma extensão direta do comportamento atual do personagem.`;
};

const generationConfig = {
  responseMimeType: "application/json",
  responseSchema: {
    type: Type.OBJECT,
    properties: {
      name: {
        type: Type.STRING,
        description: "Um nome temático muito curto para a criação. MÁXIMO DE DUAS PALAVRAS. Ex: 'Chuva Ácida', 'Void Step'"
      },
      master_aid: {
        type: Type.OBJECT,
        description: "Suporte e guias de leitura hiper rápida e direta para o Mestre de RPG tomar decisões instantâneas.",
        properties: {
          efeito_direto: { 
            type: Type.STRING, 
            description: "Resumo hiper direto, conciso e mecânico (1 frase curta) de o que acontece de efeito prático na mesa para o Mestre. Sem detalhes sensoriais e sem floreios poéticos." 
          },
          houve_efeito: { 
            type: Type.STRING, 
            description: "Diga explicitamente se ocorreu algum efeito colateral ou instabilidade bizarra do caos no ambiente, e qual foi. Ex: 'Não, nenhum efeito colateral.' ou 'Sim, o chão ao redor derrete por 1 rodada.'" 
          }
        },
        required: ['efeito_direto', 'houve_efeito']
      },
      scene_description: {
          type: Type.STRING,
          description: "Resumo mecânico hiper-rápido da ação principal contendo os valores exatos aplicados de forma prática e direta. Máximo de 1 frase curta. Não use jargão de 'fenda caótica'. Ex: 'Um raio de gelo explode causando **24 de dano** e aplicando **congelamento**.'"
      },
      random_category_choice: {
        type: Type.STRING,
        nullable: true,
        description: "Se uma das categorias for 'aleatório', preencha com a escolhida."
      },
      tool_description: {
        type: Type.STRING,
        nullable: true,
        description: "Se for 'Ferramenta', descreva em uma frase curta."
      },
      free_functionality_description: {
        type: Type.STRING,
        nullable: true,
        description: "Se houver '[FUNCIONALIDADE_LIVRE_CRIADA_PELA_IA]', descreva aqui a funcionalidade customizada criada por você, de forma mecânica e direta, usando obrigatoriamente asteriscos (**) para destacar valores ou efeitos de combate importantes (isso fará com que fiquem em roxo/destaque no app). Ex: 'Concede **+3 em testes de Acrobacia** e permite **saltar o dobro da distância**.'"
      }
    },
    required: ['name', 'master_aid', 'scene_description']
  }
};

const buildPrompt = (skillData: SkillDataForAI, useCanon?: boolean, degenerationLevel?: number): string => {
  const conceptText = skillData.categories.join(', ');
  const detailsText = skillData.details.map(d => `- ${d}`).join('\n');
  const creationInfo = skillData.creationDetails ? `\n- Tipo de Criação: ${skillData.creationType}\n- Detalhes da Criação: ${JSON.stringify(skillData.creationDetails)}` : '';
  const magnitudeText = skillData.magnitude ? `\n- Magnitude do Caos: ${skillData.magnitude}` : '';
  const dictionaryWordsText = skillData.dictionaryWords ? `\n- Palavras do Dicionário: ${skillData.dictionaryWords.join(', ')}` : '';

  const hasBizarreInDetails = skillData.details.some(d => d.includes('[GERAR_'));
  const hasBizarreInCreature = !!(skillData.creationDetails && 
                                  'functionalities' in skillData.creationDetails && 
                                  Array.isArray((skillData.creationDetails as any).functionalities) &&
                                  (skillData.creationDetails as any).functionalities.some((d: string) => d.includes('[GERAR_')));
  const isBizarre = hasBizarreInDetails || hasBizarreInCreature;

  let bizarreRule = '';
  if (isBizarre) {
    const bizarreDetail = skillData.details.find(d => d.includes('[GERAR_')) || 
                         (skillData.creationDetails && 'functionalities' in skillData.creationDetails && 
                          Array.isArray((skillData.creationDetails as any).functionalities) &&
                          (skillData.creationDetails as any).functionalities.find((d: string) => d.includes('[GERAR_'))) || '';
    let bizarreInstruction = `Você DEVE gerar uma descrição de um efeito inútil, cômico ou estranho que seja uma fusão conceitual das palavras [${conceptText}].`;
    
    if (bizarreDetail.includes('CRIATURA')) {
        bizarreInstruction = `Descreva o surgimento de uma **criatura** gerada pela aura que é cômica, completamente inútil ou bizarra em sua função. Ela ainda deve ser reconhecível como uma criatura, mas suas ações ou aparência são absurdas. Ex (fogo + sorte): 'Um pequeno golem de cinzas surge do cigarro do personagem. Ele tenta atacar, mas tropeça e se desfaz, deixando para trás uma moeda de chocolate levemente quente.'`;
    } else if (bizarreDetail.includes('ESTRUTURA')) {
        bizarreInstruction = `Descreva a criação de uma **estrutura** com propriedades bizarras gerada pela aura. Pode ser feita de um material ridículo, ter uma forma inútil ou um efeito passivo cômico. Ex (espaço + podridão): 'Uma parede de queijo suíço mofado de 2 metros de altura se materializa. Ela bloqueia a visão, mas pode ser comida.'`;
    } else if (bizarreDetail.includes('FERRAMENTA')) {
        bizarreInstruction = `Descreva a materialização de uma **ferramenta ou arma** que é intencionalmente falha, cômica ou contra-intuitiva. Ex (metal + som): 'Uma espada de metal surge na mão do alvo, mas sua lâmina é um diapasão que emite um som de 'triste trombone' sempre que erra um ataque.'`;
    } else if (bizarreDetail.includes('FENOMENO')) {
        bizarreInstruction = `Descreva o início de um **fenômeno** absurdamente bizarro, cômico ou inútil que toma conta do ambiente a partir do estado mental do personagem. Ex (pôquer + vento): 'Uma brisa sopra pela área, carregando cartas de baralho invisíveis que se colam nos rostos de todos presentes, forçando-os a sussurrar o que têm em mãos.'`;
    }

    bizarreRule = `
**REGRA DE CRIAÇÃO BIZARRA (OBRIGATÓRIO):**
Um dos detalhes da criação solicita um efeito bizarro. ${bizarreInstruction}
Esta descrição bizarra DEVE ser o conteúdo principal da 'scene_description'.`;
  }

  let randomRule = '';
  if (skillData.categories.includes('aleatório')) {
    randomRule = `
**REGRA DA CATEGORIA ALEATÓRIA (OBRIGATÓRIO):**
Uma das categorias é 'aleatório'. Você DEVE substituí-la por um novo conceito concreto de sua escolha (pode ser da lista do sistema ou algo novo e criativo como 'quitina', 'eco', 'feromônio'). Sua fusão conceitual deve usar essa nova categoria. Você DEVE preencher o campo 'random_category_choice' no JSON de resposta com o nome da categoria que você escolheu.`;
  }

  let canonRule = '';
  if (useCanon) {
      const canonThemes = { ...CANON_DATA.races, ...CANON_DATA.canonAbilities };
      const themeKeys = Object.keys(canonThemes);
      const chosenTheme = getRandomElement(themeKeys);
      const themeDescription = canonThemes[chosenTheme as keyof typeof canonThemes];
      
      const isRace = Object.keys(CANON_DATA.races).includes(chosenTheme);
      const instructionType = isRace
          ? `uma nova habilidade para a raça/criatura **${chosenTheme}**`
          : `uma nova variação do poder canônico **'${chosenTheme}'**`;
      
      canonRule = `
**REGRA DE GERAÇÃO CANÔNICA (OBRIGATÓRIO):**
Você DEVE gerar ${instructionType}. A criação deve ser tematicamente coesa com a seguinte descrição do livro de regras: "${themeDescription}". Use as palavras [${conceptText}] como inspiração para *como* essa habilidade se manifesta, mas a temática principal DEVE ser **${chosenTheme}**.`;
  }

  const toolDescRule = skillData.creationType === 'Ferramenta' ? `
**REGRA DE DESCRIÇÃO PARA FERRAMENTAS (OBRIGATÓRIO):**
- O tipo de criação é 'Ferramenta'. Você DEVE preencher o campo 'tool_description' no JSON de resposta.
- A descrição deve ser uma narrativa curta (2-3 frases) sobre a aparência e propriedades da **${(skillData.creationDetails as ToolDetails)?.toolType}**.
- A descrição DEVE ser uma fusão criativa e conceitual das palavras [${conceptText}] com o tipo de ferramenta.
- A 'scene_description' ainda deve focar em como o personagem materializa ou manifesta a ferramenta no alvo.
- **Exemplo de tool_description (fogo + tempo + espada):** "Uma lâmina de obsidiana que ondula como fumaça. Dentro dela, brasas antigas flutuam lentamente, como se estivessem congeladas no tempo. A arma é quente ao toque, mas irradia uma aura de quietude profunda."
` : '';

  const phenomenonDescRule = skillData.creationType === 'Fenômeno' ? `
**REGRA DE DESCRIÇÃO PARA FENÔMENOS (OBRIGATÓRIO):**
- O tipo de criação é 'Fenômeno'. Um fenômeno é uma manifestação ou alteração contínua nas leis da física ou do ambiente local.
- A 'scene_description' DEVE narrar a Aura de Caos se expandindo violentamente para engolir a área alvo, instalando um clima, evento ou ocorrência bizarra ou devastadora inspirada em [${conceptText}].
` : '';

  let freeFuncRule = '';
  const hasFreeInDetails = skillData.details.some(d => d.includes('[FUNCIONALIDADE_LIVRE_'));
  const hasFreeInCreature = !!(skillData.creationDetails && 
                                'functionalities' in skillData.creationDetails && 
                                Array.isArray((skillData.creationDetails as any).functionalities) &&
                                (skillData.creationDetails as any).functionalities.some((d: string) => d.includes('[FUNCIONALIDADE_LIVRE_')));
  const hasFreeFunc = hasFreeInDetails || hasFreeInCreature;

  if (hasFreeFunc) {
    freeFuncRule = `
**REGRA DE FUNCIONALIDADE LIVRE DA IA (OBRIGATÓRIO):**
A criação ou criatura possui uma funcionalidade livre solicitada como '[FUNCIONALIDADE_LIVRE_CRIADA_PELA_IA]'.
Você DEVE obrigatoriamente preencher o campo 'free_functionality_description' com a descrição mecânica e direta desta nova habilidade customizada.
Use obrigatoriamente asteriscos (**) ao longo do texto de 'free_functionality_description' para destacar valores numéricos (danos, curas, CDs, atributos) ou efeitos principais importantes de forma que fiquem em roxo/destaque no aplicativo!
Exemplo: "O alvo recebe **+3 em testes de Acrobacia** e pode **saltar o dobro da distância**."
Garanta que a mecânica seja extremamente criativa, intrigante, equilibrada para o nível da habilidade e sintonizada com as palavras-chave [${conceptText}].
Além de preencher o campo 'free_functionality_description', incorpore este efeito de forma narrativa/geral na 'scene_description' também!`;
  }

  const magnitudeRule = skillData.magnitude ? `
**REGRA DE MAGNITUDE CAÓTICA (OBRIGATÓRIO):**
A criação possui a magnitude: **${skillData.magnitude}**.
- **Pouco Caótico:** O efeito é mais controlado, focado, previsível ou tem consequências contidas e fáceis de administrar.
- **Muito Caótico:** O efeito é descontrolado, altamente imprevisível, espalha-se com facilidade ou altera dramaticamente a realidade ou regras do combate. 
` : '';

  const psychologicalText = getPsychologicalFlavor(degenerationLevel);

  return `
**CONTEXTO NARRATIVO OBRIGATÓRIO: MANIFESTAÇÃO DIRETA DO CAOS (AURA DE CAOS)**
Não existe uma 'fenda caótica' preexistente ou fixa como clichê narrativo. O evento bizarro simplesmente acontece ou se manifesta no ambiente e nos alvos de forma repentina e bizarra a partir da Aura de Caos do próprio personagem de 18 anos, gerada por sua dor, cicatrizes, fumaça de cigarro e luto pela perda de Celine. Se quiser dar uma breve justificativa de como aconteceu, faça isso em 1 frase ultra direta, focada puramente na ação e no efeito do combate.

**REGRA DE FUSÃO CONCEITUAL ABSOLUTA E INTEGRAÇÃO DE CONCEITOS (OBRIGATÓRIO):**
Você DEVE obrigatoriamente fundir e explicar a sinergia física, lógica e bizarra de TODOS os conceitos fornecidos: [${conceptText}]. Nenhuma palavra-chave ou conceito pode ser descartado ou tratado de forma cosmética superficial!
- Você deve dar uma explicação lógica ou bizarra coerente de como e por que esses conceitos agem juntos espacialmente dentro do limite de efeito da habilidade (por exemplo, na área de 16 metros).
- Exemplo do que FAZER: justifique espacialmente de forma bizarra: 'Os alvos na área de efeito se tornam um polo gravitacional bizarro que atrai instantaneamente pedaços em fermentação de carne (carniça/fermentação) e cerâmica antiga (faiança) que começam a orbitar os alvos como um satélite em miniatura ruidoso, emitindo um estridente clangor metálico que os desorienta.'
Sempre justifique fisicamente ou misticamente de forma bizarra o porquê de os elementos aparecerem especificamente dentro do limite de área especificado, de forma que tenha uma coesão interna marcante.

${psychologicalText}

${canonRule}
${randomRule}
${freeFuncRule}
${magnitudeRule}
${phenomenonDescRule}

${bizarreRule}
${toolDescRule}

REGRAS GERAIS:
- ENVOLVA EM ASTERISCOS: Envolva **TODOS** os termos e frases com relevância mecânica em asteriscos duplos (**). Isso inclui rolagens de dados, valores, status, condições, durações, recargas e frases completas de efeito. Ex: 'Causa **1d6 de dano**', 'aplica **veneno** por **2 rodadas**', '**CD 18 + Bônus de Força**'.
- DANO DE SANIDADE: Use o termo '**dano de sanidade**' em vez de 'dano psíquico'.

REGRAS DE GERAÇÃO SUPER CONCISAS (HIPER RÁPIDAS):
- NOME: Máximo 2 palavras.
- APOIO AO MESTRE (master_aid): Preencha os campos de forma extremamente direta e concisa, para leitura hiper rápida de até 5 segundos:
  - efeito_direto: Explique objetivamente o que acontece de efeitos na mesa. Sem floreios poéticos ou descrições narrativas, apenas a regra crua e mecânica para o Mestre agir na hora de forma ultra rápida.
  - houve_efeito: Explique de forma nítida e ultra curta se ocorreu algum efeito colateral adicional ou não (Ex: 'Não, nenhum.' ou 'Sim, a área fica em silêncio absoluto por 1 rodada').
- DESCRIÇÃO DE CENA (scene_description): 1 única frase prática e hiper curta narrando o que acontece de forma direta para o jogador.
  - **Integre os valores e efeitos mecânicos EXATOS** da lista 'Detalhes' na sua narrativa, a menos que seja uma criação bizarra.
  - Se for uma criatura/estrutura/ferramenta/fenômeno funcional, a descrição deve focar em como ela se instala ou surge de forma direta e prática no local alvo.

DADOS TÉCNICOS DA CRIAÇÃO:
- Palavras Sorteadas: ${conceptText}
- Classe: ${skillData.class}
- Alvo: ${skillData.target}
${magnitudeText}
${dictionaryWordsText}
- Detalhes:
${detailsText}
${creationInfo}

Gere o nome e as descrições em formato JSON seguindo estritamente as regras.
`;
};

export const generateNameAndDescription = async (
  skillData: SkillDataForAI,
  useCanon?: boolean,
  degenerationLevel?: number
): Promise<GeminiApiResponse> => {
  const prompt = buildPrompt(skillData, useCanon, degenerationLevel);
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        ...generationConfig,
        systemInstruction,
      },
    });
    
    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    // Simple validation
    if (typeof parsed.name === 'string' && typeof parsed.master_aid === 'object') {
      return parsed as GeminiApiResponse;
    } else {
      throw new Error("Resposta da API em formato inesperado.");
    }

  } catch (error) {
    console.error("Erro na chamada da API Gemini:", error);
    throw new Error("Não foi possível gerar o nome e a descrição da habilidade.");
  }
};


// --- INSANITY MODE ---

const insaneGenerationConfig = {
  responseMimeType: "application/json",
  responseSchema: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "Um novo nome caótico. MÁXIMO 2 PALAVRAS." },
      full_description: { type: Type.STRING, description: "Uma descrição hiper direta e de leitura ultra rápida de o que acontece de efeitos práticos e mecânicos na mesa. Sem floreios sensoriais enrolados, focada puramente na ação rápida. Envolva termos mecânicos em **." },
      cd: { type: Type.STRING },
      target: { type: Type.STRING },
      insane_creature_details: {
        type: Type.OBJECT,
        nullable: true,
        description: "Preencha APENAS se o tipo original for 'Criatura'.",
        properties: {
            size: { type: Type.STRING }, hp: { type: Type.STRING }, baseDamage: { type: Type.STRING }, stamina: { type: Type.STRING },
            cd: { type: Type.STRING }, ca: { type: Type.STRING }, tolerance: { type: Type.STRING },
            functionalities: { type: Type.ARRAY, items: { type: Type.STRING } }
        }
      },
      insane_structure_details: {
        type: Type.OBJECT,
        nullable: true,
        description: "Preencha APENAS se o tipo original for 'Estrutura'.",
        properties: {
            size: { type: Type.STRING }, hp: { type: Type.STRING }, ca: { type: Type.STRING },
            tolerance: { type: Type.STRING }, duration: { type: Type.STRING }
        }
      },
      insane_tool_details: {
        type: Type.OBJECT,
        nullable: true,
        description: "Preencha APENAS se o tipo original for 'Ferramenta'. O 'toolType' DEVE ser o mesmo da ferramenta original.",
        properties: {
            toolType: { type: Type.STRING }, description: { type: Type.STRING }
        }
      }
    },
    required: ['name', 'full_description', 'cd', 'target']
  },
};

const buildInsanePrompt = (skillData: SkillDataForAI, isBizarre: boolean, degenerationLevel?: number): string => {
  const [concept1, concept2] = skillData.categories;
  const toolInfo = skillData.creationType === 'Ferramenta' 
    ? `- FERRAMENTA ORIGINAL: **${(skillData.creationDetails as ToolDetails)?.toolType || 'Desconhecida'}**` 
    : '';

  const toolRule = skillData.creationType === 'Ferramenta'
    ? `- PERSISTÊNCIA DE FERRAMENTA: A versão insana DEVE ser uma versão corrompida da **${(skillData.creationDetails as ToolDetails)?.toolType || 'ferramenta'}** original. Descreva como as categorias [${concept1} e ${concept2}] a transformaram fisicamente em algo grotesco e quais novos efeitos amaldiçoados ela possui. O 'toolType' no JSON de resposta DEVE ser mantido como **'${(skillData.creationDetails as ToolDetails)?.toolType || 'ferramenta'}'**.`
    : '';
  
  const bizarreRule = isBizarre ? `
**REGRA DE INSANIDADE BIZARRA (OBRIGATÓRIO):**
A criação original era puramente bizarra. Sua versão insana deve amplificar essa bizarrice a um nível grotesco, mas agora com um efeito **levemente útil** ou taticamente interessante, cujo poder escala com a **Classe Original ${skillData.class}**. O efeito principal ainda deve ser cômico ou estranho, mas com uma aplicação secundária inesperada.
- **Classe 1-2:** O efeito útil é mínimo, quase um acaso. Ex: 'A bola de carne que repete frases agora ocasionalmente diz algo profético, concedendo **vantagem em um único teste** uma vez por dia.'
- **Classe 3:** O efeito útil é notável, mas situacional. Ex: 'A bola de carne agora grita os segredos dos alvos, aplicando a condição **medo** por **1 rodada** a um inimigo próximo.'
- **Classe 4-5:** O efeito útil é poderoso e bizarro. Ex: 'A bola de carne agora explode em uma chuva de vísceras curativas ao ser destruída, curando **2d10 de vida** de aliados próximos.'
` : `
**REGRA DE INSANIDADE DE PODER (OBRIGATÓRIO):**
A criação original era funcional. Sua versão insana deve ser uma manifestação de poder avassalador e descontrolado. Crie novos efeitos, estatísticas e uma descrição que reflitam um poder perigoso e corrompido.
`;

  const psychologicalText = getPsychologicalFlavor(degenerationLevel);

  return `
**CONTEXTO NARRATIVO OBRIGATÓRIO: O SURTO DE INSANIDADE (AURA DE CAOS FORA DE CONTROLE)**
Não existe uma fenda caótica. Todo poder emana da mente e do corpo fraturados do personagem. Na versão insana, o luto, os vícios e a quebra mental estão fora de controle, e a Aura de Caos se manifesta de forma visceral, grotesca, violenta e de quebra da física ao redor de forma amaldiçoada.

**REGRA MAIS IMPORTANTE: A INSANIDADE SE REVOLTA!**
- A 'full_description' DEVE narrar o surto do personagem se manifestando de forma grotesca, visceral e corrompida para criar o efeito.
- O poder não é amigável: descreva os efeitos colaterais, as cicatrizes vermelhas latejando ou se abrindo, a fumaça asfixiante do cigarro se solidificando em agulhas ou a distorção grotesca da realidade ao seu redor.

**REGRA DE FUSÃO CONCEITUAL (INSANA E OBRIGATÓRIO):**
Siga este processo criativo grotesco em dois passos:

**Passo 1: Reinterpretação Corrompida.**
Reinterprete o conceito '${concept2}' através da lente distorcida e hostil do conceito '${concept1}'. Como um conceito viola, devora ou corrompe a essência do outro? O resultado deve ser uma abominação conceitual, uma mutação que nunca deveria ter existido.

**Passo 2: Descrição da Manifestação Hostil.**
Com base nesta reinterpretação corrompida, descreva a fusão como um fenômeno que desafia a lógica e a sanidade, materializado por sua aura. Descreva de forma concisa o que emerge — a substância, a entidade, o som — e como os dois conceitos se entrelaçam.

${psychologicalText}

${bizarreRule}

HABILIDADE ORIGINAL (para inspiração):
- Tipo de Criação: ${skillData.creationType}
- Categorias: ${skillData.categories.join(', ')}
- Classe Original: ${skillData.class}
${toolInfo}

REGRAS DE GERAÇÃO INSANA:
- PERSISTÊNCIA DE TIPO: A criação original era do tipo **${skillData.creationType}**. A versão insana DEVE ser uma versão corrompida desse mesmo tipo, materializada pela aura.
${toolRule}
- GERE NOVAS ESTATÍSTICAS: Crie as novas estatísticas requeridas no schema (CD, Alvo). Se for uma Criatura/Estrutura/Ferramenta, preencha o objeto de detalhes correspondente ('insane_creature_details', etc.) com dados caóticos. Para 'Habilidade', não preencha nenhum desses objetos.
- COERÊNCIA: Todas as novas estatísticas (CD, alvo, detalhes da criação, etc.) devem ser COERENTES com a nova 'full_description'.
- NARRAÇÃO INTEGRADA: A 'full_description' deve ser um parágrafo único hiper curto e de leitura ultra rápida para o Mestre, integrando os efeitos mecânicos práticos de forma extremamente concisa, sem floreios.
- ESCALA DE PODER: O poder do efeito mecânico deve escalar com a Classe Original.
- ASTERISCOS: Envolva **TODOS** os termos mecânicos (valores, status, rolagens) em asteriscos duplos (**).
- NOME: Máximo 2 palavras.
- DANO DE SANIDADE: Use sempre o termo '**dano de sanidade**' em vez de 'dano psíquico'.
- IGNORE as regras de balanceamento.

Gere a versão insana da criação seguindo o schema JSON.
`;
};

export const generateInsaneSkillData = async (
  skillData: SkillDataForAI,
  isBizarre: boolean,
  degenerationLevel?: number
): Promise<GeminiInsaneApiResponse> => {
  const prompt = buildInsanePrompt(skillData, isBizarre, degenerationLevel);
  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        ...insaneGenerationConfig,
        systemInstruction: insaneSystemInstruction,
      },
    });
    
    const jsonText = response.text.trim();
    const parsed = JSON.parse(jsonText);
    
    // Basic validation
    if (typeof parsed.name === 'string' && typeof parsed.full_description === 'string') {
      return parsed as GeminiInsaneApiResponse;
    } else {
      throw new Error("Resposta da API (Insana) em formato inesperado.");
    }

  } catch (error) {
    console.error("Erro na chamada da API Gemini (Insana):", error);
    throw new Error("Não foi possível gerar a versão insana da habilidade.");
  }
};