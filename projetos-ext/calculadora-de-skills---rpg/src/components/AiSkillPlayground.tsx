/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Skill, CLASSES_MASTER_DATA } from '../types';
import { getDefaultSkill, generateRandomId } from '../utils';
import SkillVisualCard from './SkillVisualCard';
import { 
  Sparkles, Send, RefreshCw, Layers, ArrowRight, BookOpen, CheckCircle, 
  HelpCircle, Swords, AlertCircle, Info, Flame, ShieldAlert, Heart, Zap, Brain
} from 'lucide-react';

interface AiSkillPlaygroundProps {
  onSaveSkillToGrimoire: (skill: Skill) => void;
  onSendToManualBuilder: (skill: Skill) => void;
  onNotify: (message: string, type: 'success' | 'info' | 'error') => void;
}

const EXAMPLES = [
  {
    title: "Agulha de Sangue (Classe 1)",
    text: "Cria 4 agulhas de sangue e as lança 4 metros, com cada agulha causando 2 de dano perfurante. Ativação como bônus."
  },
  {
    title: "Impacto Terrestre (Classe 2)",
    text: "Espanca o solo provocando um terremoto que racha a terra em área de 5 metros, causando 12 de dano de esmagamento e derrubando os oponentes (condição Caído)."
  },
  {
    title: "Toque Regenerativo (Classe 1)",
    text: "Canaliza energia mística pelas mãos para curar 4 PV de um companheiro adjacente. Alcance focal de 4 metros."
  }
];

export default function AiSkillPlayground({
  onSaveSkillToGrimoire,
  onSendToManualBuilder,
  onNotify
}: AiSkillPlaygroundProps) {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedSkill, setGeneratedSkill] = useState<Skill | null>(null);

  const handleGenerate = async (textToUse: string = inputText) => {
    if (!textToUse.trim()) {
      onNotify('Por favor, digite uma descrição para a sua habilidade.', 'error');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/ai/parse-skill', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rawText: textToUse }),
      });

      if (!response.ok) {
        throw new Error('Falha na resposta do servidor.');
      }

      const data = await response.json();
      
      // Merge with default skill template safely to prevent any missing TypeScript attributes
      const base = getDefaultSkill();
      const merged: Skill = {
        ...base,
        ...data,
        id: generateRandomId(),
        createdAt: Date.now(),
        // Assign default allocations
        allocatedPe: data.allocatedPe || 1,
        allocatedPv: data.allocatedPv || 0,
        allocatedPs: data.allocatedPs || 0,
      };

      setGeneratedSkill(merged);
      onNotify('Habilidade decomposta e estruturada com sucesso pela IA! ✨', 'success');
    } catch (err) {
      console.error(err);
      onNotify('Erro ao solicitar análise do agente de IA. Verifique as configurações.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateGeneratedSkill = (updatedFields: Partial<Skill>) => {
    if (!generatedSkill) return;
    setGeneratedSkill((prev) => prev ? { ...prev, ...updatedFields } : null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* INPUT PANELS AND DOCUMENTATIONS (span 7 out of 12) */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base tracking-tight">Decomposição via Inteligência Artificial</h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Escreva a descrição narrativa livre de sua habilidade e nosso agente fará o cálculo, categorização mecânica e balanceamento automático seguindo o livro de regras.
              </p>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <textarea
              rows={4}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ex: Dispara uma rajada de energia arcana a 8 metros de distância, dividindo-a em 3 feixes que causam 5 de dano de fogo cada..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition-colors placeholder:text-slate-600 resize-none"
            />

            <div className="flex justify-between items-center gap-3">
              <span className="text-[10px] text-slate-500">
                Pressione enviar para mapear os multiplicadores e custos.
              </span>
              
              <button
                onClick={() => handleGenerate()}
                disabled={isLoading}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider px-5 py-2.5 rounded-xl transition-all shadow-md disabled:opacity-40 cursor-pointer"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Analisando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Decompor Habilidade
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Quick Examples Selection */}
          <div className="mt-5 border-t border-slate-800/60 pt-4">
            <h4 className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mb-2">Exemplos Rápidos para Testar:</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {EXAMPLES.map((ex, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setInputText(ex.text);
                    handleGenerate(ex.text);
                  }}
                  className="p-3 bg-slate-950 border border-slate-850 hover:border-indigo-500 rounded-lg text-left transition-colors cursor-pointer text-slate-300 hover:text-indigo-300 text-[11px]"
                >
                  <span className="font-bold block text-slate-100 mb-0.5">{ex.title}</span>
                  <p className="text-slate-450 line-clamp-2 text-[10px] italic leading-normal">
                    {ex.text}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* GUIDES AND HELP AREA */}
        <div className="bg-slate-900/30 border border-slate-850/60 rounded-xl p-4 flex gap-3 text-xs leading-normal">
          <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-slate-400">
            <span className="font-bold text-slate-200 block">Como funciona o algoritmo da IA?</span>
            <p className="text-xs">
              A inteligência artificial lê a sua descrição, identifica os verbos de ação e danos citados (como "derruba o alvo", "cura 8 PV", ou "lança a 4m de distância"), correlaciona-os com as restrições e custos de classe da calculadora RPG e monta a estrutura perfeita de dados.
            </p>
            <p className="text-xs text-slate-500 italic mt-1.5">
              Dica: Você pode reajustar manualmente a distribuição de custos em PE, PV e PS no visualizador do card ao lado direito após a geração!
            </p>
          </div>
        </div>

        {/* PARSED PROPERTIES COMPARISON AREA */}
        {generatedSkill && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xl animate-fade-in space-y-4">
            <h4 className="font-bold text-slate-100 text-sm tracking-tight border-b border-slate-800 pb-2 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" /> Atributos Extraídos Mecanicamente
            </h4>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                <span className="text-[10px] text-slate-500 block">Classe Mecânica</span>
                <span className="font-bold text-slate-200 mt-1 block">Classe {generatedSkill.classLevel}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                <span className="text-[10px] text-slate-500 block">Requisito</span>
                <span className="font-bold text-slate-200 mt-1 block">Nível {CLASSES_MASTER_DATA[generatedSkill.classLevel].levelReq}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                <span className="text-[10px] text-slate-500 block">Ativação</span>
                <span className="font-bold text-slate-200 mt-1 block capitalize">{generatedSkill.activationType}</span>
              </div>
              <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850">
                <span className="text-[10px] text-slate-500 block">Alcance Mecânico</span>
                <span className="font-bold text-slate-200 mt-1 block capitalize">{generatedSkill.rangeType}</span>
              </div>
            </div>

            {/* Structured functionalities checkbox preview */}
            <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-850 space-y-2 text-xs">
              <span className="font-semibold text-slate-400 uppercase tracking-wider text-[9px] block">Funcionalidades Identificadas:</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                {generatedSkill.hasDamage && (
                  <div className="flex items-center gap-1.5 text-rose-400">
                    <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" /> Causa Dano: <strong className="font-mono">{generatedSkill.damageRollFormula || 'Sim'}</strong>
                  </div>
                )}
                {generatedSkill.hasHealing && (
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" /> Concede Cura: <strong className="font-mono">{generatedSkill.healingRollFormula || 'Sim'}</strong>
                  </div>
                )}
                {generatedSkill.hasPeRecovery && (
                  <div className="flex items-center gap-1.5 text-amber-400">
                    <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" /> Recup. Energia (PE)
                  </div>
                )}
                {generatedSkill.hasPsRecovery && (
                  <div className="flex items-center gap-1.5 text-purple-400">
                    <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" /> Recup. Sanidade (PS)
                  </div>
                )}
                {generatedSkill.hasCondition && (
                  <div className="flex items-center gap-1.5 text-sky-400 col-span-2">
                    <CheckCircle className="w-3.5 h-3.5 stroke-[2.5]" /> Aplica Condição: <strong>{generatedSkill.conditionName}</strong>
                    <span className="text-[10px] text-slate-500 truncate">({generatedSkill.conditionDescription})</span>
                  </div>
                )}
                {generatedSkill.customFunctionalities && generatedSkill.customFunctionalities.length > 0 && (
                  <div className="col-span-2 space-y-1 text-slate-350">
                    <span className="font-semibold text-slate-500 block text-[10px]">Outras características:</span>
                    {generatedSkill.customFunctionalities.map((cf, i) => (
                      <div key={i} className="flex items-center gap-1.5 pl-2 border-l border-indigo-500/20">
                        <ArrowRight className="w-3 h-3 text-indigo-400 shrink-0" />
                        <span>{cf}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ACTION DIRECTIVES BAR */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={() => onSendToManualBuilder(generatedSkill)}
                className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-750 text-slate-200 font-bold text-xs py-2.5 px-4 rounded-xl border border-slate-700 transition-colors cursor-pointer"
              >
                <Swords className="w-4 h-4 text-indigo-400" />
                Mandar para o Forjador Manual 📥
              </button>

              <button
                type="button"
                onClick={() => {
                  onSaveSkillToGrimoire(generatedSkill);
                }}
                className="flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider py-2.5 px-5 rounded-xl transition-all shadow-md transform hover:scale-[1.01] cursor-pointer"
              >
                <BookOpen className="w-4 h-4 stroke-[2.5]" />
                Salvar no Grimório diretamente 💾
              </button>
            </div>
          </div>
        )}
      </div>

      {/* STICKY LIVE VISUALIZER CARD COLUMN (span 5 out of 12) */}
      <div className="lg:col-span-5">
        {generatedSkill ? (
          <div>
            <div className="mb-3 text-center lg:text-left">
              <span className="text-[10px] text-indigo-400 font-extrabold uppercase tracking-widest bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full inline-block">
                Visualização do Card de IA
              </span>
            </div>
            <SkillVisualCard
              skill={generatedSkill}
              onUpdateSkill={handleUpdateGeneratedSkill}
            />
          </div>
        ) : (
          <div className="sticky top-6 border border-slate-800 border-dashed rounded-2xl h-[420px] flex flex-col items-center justify-center text-center p-6 bg-slate-900/10 text-slate-500">
            <Layers className="w-10 h-10 text-slate-700 mb-3 animate-pulse" />
            <p className="text-xs font-bold text-slate-400">Aguardando geração de habilidade...</p>
            <p className="text-[10px] text-slate-600 mt-1 max-w-[220px] leading-relaxed">
              Escreva ou selecione um dos exemplos e clique em "Decompor Habilidade" para gerar e carregar o card aqui!
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
