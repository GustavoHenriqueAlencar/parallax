# Histórico de Mudanças (Changelog)

Este arquivo documenta as mudanças feitas na aplicação "Gerador de Habilidades Caóticas – Desconstrução V2: Desordem", registrando cada checkpoint de desenvolvimento desde a sua concepção.

---

## Checkpoint 0: A Ideia Inicial (v0.1.0)

- **Solicitação do Usuário (Resumo):** O usuário solicitou a criação de uma ferramenta web completa para gerar "criações" (habilidades, criaturas, etc.) para um sistema de RPG customizado chamado "Desconstrução V2: Desordem". O pedido foi extremamente detalhado, incluindo:
  - As regras de geração procedural baseadas em rolagens de dados (D100, D20, etc.).
  - Tabelas de dados completas (`CLASS_DATA`, `CATEGORIES`, `COST_TYPES`, etc.) que deveriam ser usadas como base para os cálculos.
  - A necessidade de integrar uma IA (Gemini) para gerar os aspectos criativos (nomes, descrições narrativas, efeitos bônus) com base nos dados técnicos gerados processualmente.
  - A obrigatoriedade de todas as descrições estarem ligadas a um conceito narrativo central: uma "Fenda Caótica".
  - Uma direção de arte clara, com uma estética "cyberpunk", "caótica" e com efeitos visuais de "glitch".
- **Implementação:** Este prompt inicial serviu como o *blueprint* completo para a primeira versão da aplicação. Todos os arquivos e funcionalidades do Checkpoint 1 foram desenvolvidos diretamente para atender a esta especificação detalhada.

---

## Checkpoint 1: O Nascimento do Gerador (v1.0.0)

- **Descrição:** A aplicação foi criada do zero com base na especificação do Checkpoint 0.
  - **Tecnologias:** Frontend construído com React, TypeScript e Tailwind CSS.
  - **Estilo:** CSS customizado para efeitos "glitch" e "neon glow", criando a estética cyberpunk/caótica solicitada.
  - **Core:** Integração com a API Gemini (`@google/genai`) para geração de conteúdo dinâmico.
  - **Funcionalidade Principal:** Geração de "criações" (habilidades, criaturas, estruturas, ferramentas).
    - A geração processual combina rolagens de dados virtuais para determinar categorias, classe de poder, tipo e funcionalidades.
    - A API Gemini é utilizada para criar nomes, descrições narrativas (focadas na "Fenda Caótica") e uma "Habilidade Caótica" bônus.
  - **Modo Insano:** Funcionalidade que transforma uma criação existente em uma versão "insana", mais poderosa e caótica.
  - **UI/UX:**
    - Interface com tema "caótico/glitch".
    - Animações de carregamento detalhadas que mostram o progresso passo a passo da geração.
    - Componente `SkillCard` para exibir de forma clara e estilizada os detalhes das criações.
    - Modal de referência ("Glossário do Caos").
    - Botão para alternar a visualização entre a versão normal e insana.

---

## Checkpoint 2: Adição do Histórico de Mudanças (v1.0.1)

- **Solicitação do Usuário:** "Eu quero que você adicione um arquivo de historico das mudanças que tiveram no codigo, e o que foi escrito pedindo as mudanças de todas as versões anteriores e posteriores do codigo"
- **Implementação:**
  - Criação deste arquivo, `CHANGELOG.md`, para documentar o histórico de desenvolvimento, as solicitações dos usuários e as mudanças implementadas em cada versão.

---

## Checkpoint 3: Refinamento e Atualização do Changelog (v1.0.2)

- **Solicitação do Usuário:** "adicione nesse changelog todas as checkpoint que já tiveram até o momento"
- **Implementação:**
  - O `CHANGELOG.md` foi atualizado para refletir a estrutura de "Checkpoints", tornando o histórico mais claro e adicionando a documentação dos checkpoints anteriores.

---

## Checkpoint 4: Inclusão da Concepção no Histórico (v1.0.3)

- **Solicitação do Usuário:** "Não tem as mudanças que tiveram desde os primeiros prompts que eu pedi?"
- **Implementação:**
  - O `CHANGELOG.md` foi atualizado para incluir o "Checkpoint 0", detalhando o prompt original que deu início ao projeto, garantindo que o histórico esteja completo desde a concepção da ideia.

---

## Checkpoint 5: A Fenda se Torna Central (v1.1.0)

- **Solicitação do Usuário (Resumo):** O usuário solicitou uma grande atualização focada em três pontos:
  1.  **Centralidade da Fenda Caótica:** Reforçar a narrativa de que *todas* as criações (habilidades, criaturas, ferramentas) emanam diretamente da "Fenda Caótica", e não do personagem.
  2.  **Alvos Aleatórios para Todos:** Fazer com que criaturas, estruturas e até mesmo as ferramentas criadas tenham seus alvos de surgimento/efeito determinados aleatoriamente, similar às habilidades. Uma arma poderia surgir na mão de um inimigo, por exemplo.
  3.  **Funcionalidades Expandidas:** Permitir que criaturas e estruturas também possam aplicar condições e outros efeitos, assim como as habilidades.
- **Implementação:**
  - **Reforço Narrativo (IA):** Os prompts da API Gemini foram reescritos em `services/geminiService.ts` para reforçar a regra de que **TUDO** se origina da "Fenda Caótica". As descrições agora devem obrigatoriamente narrar a fenda manifestando o poder, tornando-a a protagonista dos efeitos.
  - **Lógica de Geração:** O arquivo `utils/generator.ts` foi atualizado:
    - **Alvos Aleatórios:** Criaturas, Estruturas e Ferramentas agora têm seus alvos de surgimento/efeito randomizados, aumentando a imprevisibilidade.
    - **Funcionalidades Expandidas:** Criaturas e Estruturas agora são geradas com funcionalidades adicionais, como a capacidade de aplicar condições (ex: veneno, queimadura), alinhando seu comportamento ao das habilidades padrão.

---

## Checkpoint 6: Clarificação do Alvo de Ferramentas (v1.2.0)

- **Solicitação do Usuário:** "As armas geradas, os alvos dela não são os alvos que ela pode acertar, e sim, quem que vai receber a arma. Então se for 1 aliado, vai ser entregue para um aliado aleatório. Se for inimigos, para todos os inimigos, se for objetos, para os objetos, e assim por diante."
- **Implementação:**
  - **Refinamento do Prompt (IA):** O prompt da API Gemini em `services/geminiService.ts` foi atualizado com uma nova regra explícita para criações do tipo "Ferramenta". Essa regra instrui a IA a interpretar o campo "Alvo" como o **destinatário** da arma, e não como o alvo de um ataque. A narrativa gerada agora descreve a "Fenda Caótica" entregando ou forçando a arma no alvo especificado (seja um aliado, inimigo, objeto, etc.), alinhando-se perfeitamente à intenção do usuário.

---

## Checkpoint 7: Implementação do Histórico de Criações (v1.3.0)

- **Solicitação do Usuário:** "Quero agora um botão que vai haver um histórico de todas as habilidades que já foram geradas, incluindo um sub botão para ver a versão insana caso tenha sido clicada na sua criação."
- **Implementação:**
  - **Novo Componente (`HistoryPanel.tsx`):** Criado um painel lateral deslizante para exibir o histórico de criações da sessão. Cada item da lista mostra detalhes da criação (nome, tipo, classe) e um indicador visual se uma versão "insana" existe.
  - **Gerenciamento de Estado (`App.tsx`):**
    - Adicionado um novo estado (`skillHistory`) para armazenar todas as criações geradas.
    - As funções `handleGenerateClick` e `handleInsanityClick` foram atualizadas para popular o histórico automaticamente.
  - **UI/UX (`App.tsx`):**
    - Adicionado um novo ícone e botão "Histórico" ao cabeçalho para abrir o painel.
    - Implementada a funcionalidade "Carregar", que permite ao usuário selecionar uma criação do histórico e exibi-la novamente na tela principal, mantendo o acesso à sua versão normal e insana (se aplicável).
  - **Refatoração:** A lógica de exibição da habilidade em `App.tsx` foi aprimorada para lidar de forma mais clara e robusta com os diferentes estados (habilidade nova, habilidade insana, habilidade carregada do histórico).

---

## Checkpoint 8: Aprimoramento da Criatividade Conceptual da IA (v1.4.0)

- **Solicitação do Usuário:** "Refine a IA para gerar combinações mais criativos dos elementos/conceitos, e a partir da geração, criar os poderes. Exemplo ruim de demoníaco e inversao: runas demoníacas invertidas, inverter gravidade. Exemplo bom de demoníaco e inversao: poderes angelicais, demônios são revertidos as suas formas primordrais."
- **Implementação:**
  - **Revisão dos Prompts (IA):** Os prompts da API Gemini em `services/geminiService.ts` foram significativamente aprimorados com uma nova "Regra de Fusão Conceitual".
  - **Novas Diretrizes:** A IA foi instruída a evitar combinações literais e superficiais. Em vez disso, deve focar em sinergias, conflitos e inversões conceituais entre as categorias sorteadas.
  - **Exemplos Orientadores:** Foram adicionados exemplos claros aos prompts (incluindo os fornecidos pelo usuário) para guiar a IA na geração de efeitos mais profundos e criativos. Por exemplo, a combinação de "demoniaco" e "inversão" agora sugere a criação de poderes "angelicais" ou a reversão de demônios a formas primordrais.
  - **Versão Insana:** A lógica foi estendida ao modo "insano", instruindo a IA a criar fusões paradoxais ou grotescas dos conceitos (ex: "luz que cria escuridão").

---

## Checkpoint 9: Persistência e Animação Aprimorada (v1.5.0)

- **Solicitação do Usuário:** "Faça uma animação mais bonita para a rolagem dos dados, mas que não quebre o layout. Além disso, faça com que o histórico consiga armazenar as habilidades mesmo que recarregue a página, o programa ou haja novas mudanças em futuras versões"
- **Implementação:**
  - **Histórico Persistente (`App.tsx`, `utils/generator.ts`):**
    - O histórico de criações agora é salvo no `localStorage` do navegador. Isso garante que todas as habilidades geradas (incluindo suas versões insanas) permaneçam disponíveis entre sessões e após recarregar a página.
    - O sistema de IDs das criações foi alterado de um contador sequencial para um timestamp (`Date.now()`), garantindo identificadores únicos que funcionam com o histórico persistente.
  - **Animação de Geração Aprimorada (`LoadingAnimation.tsx`, `DiceRollAnimation.tsx`):**
    - O componente de carregamento foi completamente redesenhado.
    - O layout agora usa um grid CSS (`grid-cols-[1fr_auto]`) para separar a descrição da etapa do seu resultado, eliminando completamente os problemas de sobreposição de texto em dispositivos móveis.
    - Foi criado um novo componente, `DiceRollAnimation`, que exibe uma animação de "scramble" de texto antes de revelar o resultado de cada etapa da geração, tornando o processo mais visualmente temático e imersivo.
    - O design dos resultados foi unificado para maior consistência visual.

---

## Checkpoint 10: Refinamento de Poder e Caos (v1.6.0)

- **Solicitação do Usuário (Resumo):** O usuário solicitou duas melhorias na geração de habilidades:
  1.  Fazer com que a "Habilidade Caótica" bônus escale em poder de acordo com a Classe da criação (Classes baixas = poderes mais fracos, Classes altas = poderes mais fortes).
  2.  Na geração de uma "Habilidade" padrão, introduzir a chance de que uma rolagem de "aplicar condição" resulte, em vez disso, em um efeito bizarro, engraçado ou inútil, sem o custo associado a uma condição real.
- **Implementação:**
  - **Escala de Poder da Habilidade Caótica (IA):** O prompt da API Gemini em `services/geminiService.ts` foi atualizado com uma nova "Regra de Escala de Poder". A IA agora é instruída a modular a força e o impacto da "Habilidade Caótica" com base na Classe da criação, com exemplos claros para cada nível de poder (Fraco, Moderado, Cataclísmico).
  - **Condições Bizarras (Geração):**
    - Foi adicionada uma nova lista de "Efeitos Bizarrros" em `constants.ts`.
    - A lógica de geração em `utils/generator.ts` foi modificada. Agora, sempre que a funcionalidade "Condição" é selecionada para uma habilidade, há uma chance de 25% de que ela seja substituída por um "Efeito Bizarro" aleatório. Este efeito não tem o custo adicional de uma condição normal, tornando a geração de habilidades ainda mais imprevisível e caótica.

---

## Checkpoint 11: Controle de Geração (v1.7.0)

- **Solicitação do Usuário:** "Faça uma aba onde eu consiga forçar a classe da habilidade, e um checkbox para definir a quantidade de condições para zero, dessa forma, gerando forçadamente uma habilidade inútil"
- **Implementação:**
  - **Novos Controles de UI (`App.tsx`):**
    - Adicionada uma nova seção de "Controle de Geração" na interface.
    - Inclui botões para forçar a criação para uma Classe específica (1 a 5), substituindo a rolagem aleatória.
    - Adicionado um checkbox "Forçar zero condições (efeitos bizarros)".
  - **Lógica de Geração Aprimorada (`utils/generator.ts`):**
    - A função de geração agora aceita os novos parâmetros para classe e condições.
    - Se o checkbox "Forçar zero condições" estiver ativo, a lógica substitui **100%** das tentativas de aplicar uma "Condição" por um "Efeito Bizarro" aleatório, garantindo a criação de habilidades mais caóticas e menos utilitárias quando desejado.

---

## Checkpoint 12: Refinamento do Caos Inútil (v1.8.0)

- **Solicitação do Usuário:** O usuário reportou que o checkbox "Forçar zero condições" não estava funcionando como esperado e que gostaria que o número de funcionalidades de uma habilidade pudesse ser zero. A intenção é que, se o número de funcionalidades for zero (seja por sorteio ou forçado), a habilidade se torne um efeito puramente bizarro, inútil ou engraçado.
- **Implementação:**
  - **Lógica de Geração Aprimorada (`utils/generator.ts`):**
    - **Funcionalidades podem ser Zero:** A rolagem que determina o número de funcionalidades de uma habilidade foi alterada para permitir um resultado de `0`.
    - **Efeitos Bizarros Garantidos:** Se o número de funcionalidades for `0` (seja por sorteio aleatório ou forçado pelo novo comportamento do checkbox), a habilidade agora é gerada com um único "Efeito Bizarro" aleatório. Isso garante a criação de uma habilidade "inútil" quando desejado.
    - **Checkbox Corrigido:** O checkbox "Forçar zero condições" agora tem uma função mais clara e poderosa: ele força o número de funcionalidades da próxima habilidade a ser `0`, ativando a lógica de efeito bizarro descrito acima. A antiga lógica de "substituir" condições foi removida do checkbox, mas a chance aleatória de 25% de uma condição se tornar um efeito bizarro foi mantida para preservar o caos.

---

## Checkpoint 13: Aprimoramento do Absurdo (v1.9.0)

- **Solicitação do Usuário (Resumo):** O usuário solicitou duas melhorias na mecânica de "Efeitos Bizarros":
  1.  **Contextualização:** Os efeitos bizarros devem ser gerados dinamicamente pela IA e ter relação temática com os elementos/conceitos da criação (ex: vácuo + carne = bola de carne que repete frases).
  2.  **Insanidade Bizarra:** Se uma habilidade original for puramente bizarra, sua versão "insana" deve amplificar a bizarrice, mas adicionando um efeito "levemente útil" cujo poder escala com a classe da habilidade.
- **Implementação:**
  - **Efeitos Bizarros Contextuais (IA e Geração):**
    - A geração de um "Efeito Bizarro" em `utils/generator.ts` agora insere um placeholder (`[GERAR_EFEITO_BIZARRO_CONTEXTUAL]`) em vez de usar uma lista estática.
    - O prompt da API Gemini em `services/geminiService.ts` foi atualizado para detectar esse placeholder. A IA agora é instruída a gerar um efeito bizarro temático e contextual, retornando-o em um novo campo no JSON de resposta.
    - A lógica em `utils/generator.ts` foi atualizada para substituir o placeholder pelo efeito gerado pela IA, tornando cada efeito bizarro único e relevante para a criação.
  - **Insanidade Bizarra (IA e Geração):**
    - A função `generateInsaneVersion` em `utils/generator.ts` agora detecta se a habilidade original é bizarra.
    - O prompt da versão insana em `services/geminiService.ts` foi modificado para incluir uma nova "Regra de Insanidade Bizarra". Se a habilidade original for bizarra, a IA é instruída a amplificar o absurdo, mas a adicionar um efeito secundário "levemente útil", com exemplos claros de como esse poder deve escalar com a classe da criação.

---

## Checkpoint 14: Explicação Detalhada do Processo (v1.10.0)

- **Solicitação do Usuário:** "Modifique o botão da tela inicial que ao ser clicado, abre um modal explicando detalhadamente como a habilidade é gerada. O modal deve cobrir os passos desde a seleção das categorias e classe, passando pelo cálculo das funcionalidades, até a intervenção da IA Gemini na criação de nomes e descrições. Detalhe também como o 'Modo Insano' e as 'Criações Bizarras' funcionam, e mencione o papel central da 'Fenda Caótica' em todo o processo."
- **Implementação:**
  - **Modal 'Como Funciona' Aprimorado (`HowItWorksModal.tsx`):**
    - O conteúdo do modal foi completamente reescrito para ser mais detalhado e informativo.
    - Agora explica claramente o fluxo de geração, separando a parte procedural (sorteios, cálculos) da parte criativa (intervenção da IA).
    - Inclui seções dedicadas para explicar o que são as "Criações Bizarras" e como o "Modo Insano" transforma uma habilidade.
    - Reforça a importância narrativa da "Fenda Caótica" como a origem de todo poder.
  - **Changelog:** Este arquivo foi atualizado para documentar esta mudança.
---

## Checkpoint 15: Feedback Visual e Refatoração Técnica (v1.11.0)

- **Solicitação do Usuário (Resumo):** Implementar melhorias visuais e técnicas, além de modificar as categorias.
  1.  **Feedback Visual Dinâmico:** Fazer a interface reagir visualmente às categorias geradas, como uma borda com gradiente de cores no card de criação.
  2.  **Refatoração do Estado:** Migrar o gerenciamento do estado do histórico (`skillHistory`) para a Context API do React para melhorar a organização do código.
  3.  **Atualização de Categorias:** Remover "conceitos" e adicionar "tecnológico" e "aleatório". A categoria "aleatório" deve dar liberdade total à IA para escolher um conceito e especificá-lo.
- **Implementação:**
  - **Feedback Visual (`SkillCard.tsx`, `index.html`, `utils/colors.ts`):**
    - O card de criação agora tem um feedback visual temático. A versão normal exibe uma borda com um gradiente de cores baseado nas categorias. A versão "insana" tem sua animação de brilho colorida de acordo com a primeira categoria.
    - Para isso, foi criado um mapa de cores para cada categoria e uma função auxiliar para converter cores hex em RGB. A animação CSS foi atualizada para usar variáveis CSS, permitindo a mudança dinâmica de cor.
  - **Refatoração com Context API (`App.tsx`, `index.tsx`, `contexts/HistoryContext.tsx`):**
    - O gerenciamento de estado do histórico de criações foi movido do componente `App` para um `HistoryContext` centralizado.
    - Isso desacoplou a lógica de estado da UI, resultando em um código mais limpo, manutenível e escalável, seguindo as melhores práticas do React.
  - **Atualização de Categorias e IA (`constants.ts`, `services/geminiService.ts`, `utils/generator.ts`):**
    - A lista de categorias foi atualizada conforme solicitado.
    - O prompt da API Gemini foi aprimorado para lidar com a nova categoria "aleatório", instruindo a IA a escolher um conceito concreto e a informar sua escolha através de um novo campo na resposta JSON.
    - A lógica de geração foi atualizada para processar essa resposta e formatar a categoria na UI (ex: "Aleatório (Sonoplastia)").

---

## Checkpoint 16: Diretiva de Documentação (v1.11.1)

- **Solicitação do Usuário:** "Sempre informe na changelog todas as mudanças feitas"
- **Implementação:**
  - O `CHANGELOG.md` foi atualizado para incluir esta diretiva como um novo checkpoint. Esta entrada serve como um registro da instrução para garantir que toda e qualquer alteração futura na aplicação seja devidamente documentada neste arquivo, mantendo a integridade e a transparência do histórico de desenvolvimento.

---

## Checkpoint 17: Alinhamento de Mecânicas de Dano (v1.12.0)

- **Solicitação do Usuário:** "Pode ler novamente o pdf do rpg e me dizer se tem algo mais que possa me sugerir? [...] arrumar questões de mecanicas e valores relacionados as rolagens de dados? Tipo que nem, toda hora que tem uma habilidade, ele fala 2d8 de dano necrotico. [...] só existe dano de sanidade"
- **Implementação:**
  - **Dano Genérico (Geração):** A função de geração de funcionalidades em `utils/generator.ts` foi modificada para não adicionar mais um tipo de dano (ex: "fogo", "sangue") ao lado do valor do dano. Agora, a mecânica gerada é simplesmente "**dano**", deixando a interpretação do tipo para a narrativa, conforme as regras do livro.
  - **Terminologia de Sanidade (IA):** Os prompts da API Gemini em `services/geminiService.ts` foram atualizados com uma regra estrita para usar exclusivamente o termo "**dano de sanidade**", eliminando o uso de termos genéricos como "dano psíquico" ou "dano mental".
  - **Changelog:** Este arquivo foi atualizado para documentar estas mudanças, garantindo que o gerador esteja em total conformidade com a terminologia mecânica do sistema de RPG.

---

## Checkpoint 18: Fusão Conceitual Avançada (v1.13.0)

- **Solicitação do Usuário (Resumo):** O usuário solicitou uma revisão profunda da lógica de fusão conceitual da IA, provendo um exemplo detalhado de uma fusão ideal ("Demoniaco + Inversão" -> "Serafim Invertido"). A IA deve criar uma nova identidade temática, descrever a manifestação da fenda, usar imagética simbólica e evitar estruturas previsíveis.
- **Implementação:**
  - **Reescrita dos Prompts (`services/geminiService.ts`):** Os prompts da API Gemini (tanto para criações normais quanto insanas) foram significativamente reescritos para incorporar uma nova "Regra de Fusão Conceitual Avançada".
  - **Novas Diretrizes Criativas:** A IA agora é explicitamente instruída a:
    - Criar uma nova identidade temática a partir da fusão.
    - Descrever a manifestação física ou espiritual da fenda.
    - Usar simbolismo, paradoxos e evitar clichês como "raio" ou "explosão".
  - **Exemplo como Guia:** O exemplo detalhado do "Serafim Invertido" foi adicionado diretamente ao prompt para servir como um modelo de qualidade que a IA deve seguir (técnica de *few-shot prompting*).
  - **Changelog:** Este arquivo foi atualizado para documentar esta mudança, que eleva o padrão de criatividade e profundidade narrativa das criações geradas.
  
---

## Checkpoint 19: Exportação e Compartilhamento (v1.14.0)

- **Solicitação do Usuário:** "Pode fazer aquilo que você comentou de eu poder baixar as habilidades geradas?"
- **Implementação:**
  - **Novos Ícones e Componente (`SkillCardActions.tsx`):** Foi criado um novo componente para abrigar os botões de ação do card. Foram adicionados ícones para "Download" e "Copiar".
  - **Funcionalidade de Download (.png):** Adicionada a biblioteca `html2canvas` para renderizar o componente `SkillCard` como uma imagem PNG, permitindo que o usuário salve um registro visual da criação. A lógica de captura e download foi implementada em `SkillCardActions.tsx`.
  - **Funcionalidade de Cópia:** Implementada uma função para formatar todos os dados da criação em um texto limpo (estilo Markdown) e copiá-lo para a área de transferência do usuário, facilitando o uso em outras plataformas como Discord ou blocos de notas.
  - **Refatoração do SkillCard (`SkillCard.tsx`):** O componente foi refatorado usando `React.forwardRef` para permitir que o componente de ações tenha acesso ao seu nó DOM para a captura da imagem.
  - **Changelog:** Este arquivo foi atualizado para documentar a adição dessas novas e importantes funcionalidades de usabilidade.

---

## Checkpoint 20: Correção de Posicionamento (v1.14.1)

- **Solicitação do Usuário:** "Faltou o botão de copiar na insana"
- **Implementação:**
  - **Correção de CSS (`SkillCard.tsx`):** Adicionada a classe `relative` da Tailwind CSS ao contêiner principal das criações no modo "Insano". A ausência dessa classe fazia com que os botões de ação ("Copiar" e "Baixar"), que usam posicionamento absoluto, fossem renderizados fora da área visível do card, parecendo ausentes.
  - **Changelog:** Este arquivo foi atualizado para documentar a correção do bug, garantindo que as funcionalidades de exportação e compartilhamento estejam disponíveis em todos os estados da aplicação.

---

## Checkpoint 21: Reinterpretação Conceitual (v1.15.0)

- **Solicitação do Usuário (Resumo):** O usuário forneceu uma nova diretriz criativa, mais profunda, para a fusão de conceitos. A IA deve primeiro "reinterpretar o conceito {conceito2} sob a ótica do conceito {conceito1}", descrevendo a fusão como uma "mutação" ou o "filho" dos dois, onde um redefine a essência do outro.
- **Implementação:**
  - **Aprimoramento do Prompt (`services/geminiService.ts`):** A "Regra de Fusão Conceitual" nos prompts da API Gemini foi novamente reescrita para incorporar este processo de pensamento em dois passos.
    - **Passo 1 (Reinterpretação):** A IA é agora obrigada a primeiro realizar a reinterpretação conceitual.
    - **Passo 2 (Descrição):** A IA deve, então, usar essa reinterpretação como base para descrever a manifestação da fenda.
  - **Exemplo Atualizado:** O exemplo do "Serafim Invertido" foi expandido para incluir a etapa de reinterpretação, servindo como um guia ainda mais claro para a IA.
  - **Lógica Insana:** A mesma lógica de reinterpretação foi aplicada ao prompt do modo insano, com um foco em corrupção e violação de conceitos.
  - **Changelog:** Este arquivo foi atualizado para documentar este refinamento significativo no processo criativo da IA, visando criações com ainda mais profundidade simbólica.
  
---

## Checkpoint 22: Integração com Obsidian (v1.16.0)

- **Solicitação do Usuário:** "Por favor, crie um botão adicional toda vez que gerar um poder novo, incluindo a versão insana, onde eu consiga exportar para o obsidian. Faça também um botão no histórico onde eu já consiga exportar todos de uma vez só."
- **Implementação:**
  - **Exportação para Obsidian (`SkillCardActions.tsx`):**
    - Adicionado um novo botão com o ícone do Obsidian no card de criação.
    - Ao ser clicado, o botão gera um arquivo `.md` (Markdown) contendo todos os detalhes da criação, formatado para o Obsidian.
    - O arquivo inclui um *frontmatter* YAML com metadados (tipo, classe, categorias, tags) para facilitar a organização e busca dentro do Obsidian.
  - **Exportação em Massa (`HistoryPanel.tsx`):**
    - Adicionado um novo botão "Exportar Tudo p/ Obsidian" no painel de histórico.
    - Esta função compila **todas** as criações do histórico (normais e insanas) em um único arquivo `.md`, separando cada uma com divisórias.
    - Permite que o usuário faça um backup completo de sua sessão de criações com um único clique.
  - **Refatoração da Formatação (`utils/formatter.ts`):**
    - A lógica de formatação de texto foi centralizada em um novo arquivo para evitar duplicação de código e facilitar a manutenção.
  - **Changelog:** Este arquivo foi atualizado para documentar as novas funcionalidades, que melhoram drasticamente a capacidade do usuário de salvar, organizar e utilizar as criações geradas.

---

## Checkpoint 23: Gerenciamento Avançado de Histórico (v1.17.0)

- **Solicitação do Usuário (Resumo):** O usuário solicitou a implementação de duas funcionalidades chave para o gerenciamento de dados:
  1.  **Limpar Histórico:** Um botão para apagar todo o histórico de criações da sessão, com uma modal de confirmação para evitar perdas acidentais.
  2.  **Importar de Arquivos:** Uma maneira de importar criações de volta para a aplicação a partir de arquivos `.md` (no formato gerado para o Obsidian), suportando a importação de múltiplos arquivos de uma só vez.
- **Implementação:**
  - **Limpeza de Histórico (`HistoryPanel.tsx`, `ConfirmationModal.tsx`, `HistoryContext.tsx`):**
    - Adicionado um botão "Limpar Histórico" com um ícone de lixeira no painel de histórico.
    - Criado um novo componente reutilizável `ConfirmationModal.tsx` para solicitar a confirmação do usuário antes de ações destrutivas.
    - Implementada a função `clearHistory` no `HistoryContext` que apaga os dados tanto do estado da aplicação quanto do `localStorage`.
  - **Importação de Arquivos (`HistoryPanel.tsx`, `utils/parser.ts`, `HistoryContext.tsx`):**
    - Adicionado um botão "Importar .md" no painel de histórico, que abre um seletor de arquivos permitindo a seleção de múltiplos arquivos `.md`.
    - Criado um novo utilitário, `utils/parser.ts`, com a lógica para ler o conteúdo de um arquivo `.md`, analisar o *frontmatter* YAML e o corpo do texto com expressões regulares, e reconstruir um objeto `Skill` completo.
    - Implementada a função `importHistoryEntries` no `HistoryContext` para adicionar as criações importadas ao topo do histórico existente.
    - O sistema agora informa o usuário sobre o sucesso ou falha da importação.
  - **Changelog:** Este arquivo foi atualizado para documentar essas novas e poderosas funcionalidades de gerenciamento de dados.