import React from 'react';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="border-l-4 border-chaos-accent/50 pl-4 py-2">
    <h3 className="text-xl font-bold font-mono text-chaos-accent mb-2">&gt; {title}</h3>
    <div className="text-chaos-subtext text-sm space-y-2">
        {children}
    </div>
  </div>
);

const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-mono"
      onClick={onClose}
    >
      <div 
        className="bg-chaos-surface border border-chaos-accent rounded-lg shadow-2xl shadow-chaos-accent/30 w-full max-w-3xl max-h-[90vh] overflow-y-auto p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-chaos-text">&gt; COMO_A_FENDA_FUNCIONA?</h2>
          <button 
            onClick={onClose}
            className="text-chaos-subtext hover:text-white transition-colors text-2xl"
            aria-label="Fechar modal"
          >
            [X]
          </button>
        </div>
        
        <div className="space-y-6">
            <p className="text-chaos-text text-base">
                Este gerador é uma fusão de <strong className="text-chaos-accent">regras procedurais</strong> e <strong className="text-chaos-accent">criatividade da IA (Gemini)</strong>. Todo o poder se origina da <strong className="text-chaos-accent">Fenda Caótica</strong>, uma anomalia que mistura conceitos para criar o inesperado.
            </p>

            <Section title="Passo-a-Passo da Geração">
                <p><strong>1. Sorteio das Categorias:</strong> O processo começa sorteando duas categorias aleatórias (ex: 'Fogo' e 'Tempo'). Essa combinação é a alma da criação e guiará a IA.</p>
                <p><strong>2. Definição da Classe:</strong> Uma Classe de 1 a 5 é determinada, definindo o nível de poder. Isso estabelece os valores base para dano, cura, alcance e outros atributos, conforme as tabelas do sistema.</p>
                <p><strong>3. Tipo de Criação:</strong> O sistema define se será uma Habilidade, Criatura, Estrutura ou Ferramenta. Cada tipo tem regras e custos específicos.</p>
                <p><strong>4. Cálculo das Funcionalidades:</strong> Com base na Classe, são adicionadas funcionalidades mecânicas, como 'causar dano', 'aplicar condição' ou 'imobilizar'.</p>
                <p><strong>5. A Mágica da IA:</strong> Todos os dados técnicos gerados (Classe, categorias, funcionalidades, etc.) são enviados à IA Gemini. Ela, então, cria os elementos narrativos: um nome temático, uma descrição de cena que integra os valores mecânicos e a "Habilidade Caótica" bônus.</p>
            </Section>

            <Section title="O Caos e a Loucura">
                <p><strong>Criações Bizarras:</strong> Às vezes, o caos vence a lógica. Uma criação pode ser gerada com zero funcionalidades, resultando em um efeito puramente bizarro, inútil ou cômico, totalmente criado pela IA para ser temático com as categorias sorteadas.</p>
                <p><strong>Modo Insano:</strong> Ao "Abraçar a Loucura", você corrompe a criação atual. A IA reescreve a habilidade, ignorando as regras de balanceamento para criar algo muito mais poderoso, perigoso e com uma narrativa grotesca, mostrando a Fenda Caótica fora de controle.</p>
            </Section>
            
             <p className="text-center text-chaos-text pt-4">
                Use os <strong className="text-chaos-accent">[Controles de Geração]</strong> para guiar o caos e forjar exatamente o que você precisa!
            </p>

        </div>
      </div>
    </div>
  );
};

export default HowItWorksModal;