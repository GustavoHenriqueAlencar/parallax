/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CLASSES_MASTER_DATA, STRUCTURE_CATEGORIES } from '../types';
import { Table, Eye, EyeOff, ShieldAlert, Award, Hammer, Sparkles } from 'lucide-react';

export default function ClassReferenceTable() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeSubTab, setActiveSubTab] = useState<'classes' | 'structures'>('classes');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xl mb-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-slate-950 hover:bg-slate-900 transition-colors cursor-pointer text-slate-100"
      >
        <div className="flex items-center gap-2.5">
          <Table className="w-5 h-5 text-amber-500" />
          <span className="font-semibold tracking-tight text-base">Tabela de Referência Oficial do Sistema</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800 px-2.5 py-1 rounded-full">
          {isOpen ? (
            <>
              <EyeOff className="w-3.5 h-3.5" /> Ocultar
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" /> Mostrar
            </>
          )}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="text-xs"
          >
            <div className="p-4 border-t border-slate-800 bg-slate-900/50">
              
              {/* SUB TAB BUTTONS */}
              <div className="flex gap-2 mb-4 bg-slate-950 p-1 rounded-lg border border-slate-800 self-start w-fit">
                <button
                  type="button"
                  onClick={() => setActiveSubTab('classes')}
                  className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer text-xs ${
                    activeSubTab === 'classes'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Métricas de Classes
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSubTab('structures')}
                  className={`px-3 py-1.5 rounded-md font-bold transition-all cursor-pointer text-xs flex items-center gap-1 ${
                    activeSubTab === 'structures'
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Hammer className="w-3.5 h-3.5" /> Métricas de Estruturas
                </button>
              </div>

              {activeSubTab === 'classes' ? (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 text-amber-400 p-3 rounded bg-amber-500/10 border border-amber-500/20">
                    <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="text-[11px] leading-relaxed">
                      <strong>Regra de Extrapolação (Dados):</strong> Ao utilizar dados extras que ultrapassem o dano/cura máximo, o custo da habilidade aumenta em <strong>1 PE para cada 2 pontos extrapolados</strong> (arredondado para cima). Valores fixos não podem extrapolar o limite superior das classes.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left min-w-[700px]">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 font-medium">
                          <th className="py-2.5 px-2">Característica</th>
                          <th className="py-2.5 px-2 text-center text-amber-400 font-bold bg-amber-500/5">Classe 1</th>
                          <th className="py-2.5 px-2 text-center">Classe 2</th>
                          <th className="py-2.5 px-2 text-center">Classe 3</th>
                          <th className="py-2.5 px-2 text-center">Classe 4</th>
                          <th className="py-2.5 px-2 text-center text-rose-400 font-bold bg-rose-500/5">Classe 5</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50 text-slate-300">
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Nível Mínimo</td>
                          <td className="py-2 px-2 text-center font-bold bg-amber-500/5 text-amber-400">1+</td>
                          <td className="py-2 px-2 text-center">5+</td>
                          <td className="py-2 px-2 text-center">10+</td>
                          <td className="py-2 px-2 text-center">16+</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5 text-rose-400 font-bold">3+</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Funcionalidades Máx.</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">2</td>
                          <td className="py-2 px-2 text-center">3</td>
                          <td className="py-2 px-2 text-center">4</td>
                          <td className="py-2 px-2 text-center">5</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">5</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400 text-amber-500">Custo Base (Stamina Mín)</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5 text-amber-500 font-semibold">0</td>
                          <td className="py-2 px-2 text-center font-semibold">4</td>
                          <td className="py-2 px-2 text-center font-semibold">6</td>
                          <td className="py-2 px-2 text-center font-semibold">10</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5 text-rose-500 font-semibold">16</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Média de Dano (PV)</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">4 - 8</td>
                          <td className="py-2 px-2 text-center">8 - 14</td>
                          <td className="py-2 px-2 text-center">14 - 24</td>
                          <td className="py-2 px-2 text-center">24 - 38</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">38 - 56</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Média de Cura (PV)</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">2 - 4</td>
                          <td className="py-2 px-2 text-center">4 - 8</td>
                          <td className="py-2 px-2 text-center">8 - 16</td>
                          <td className="py-2 px-2 text-center">16 - 30</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">30 - 48</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Cura/Dano (PE)</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">2 - 4</td>
                          <td className="py-2 px-2 text-center">4 - 8</td>
                          <td className="py-2 px-2 text-center">8 - 16</td>
                          <td className="py-2 px-2 text-center">16 - 24</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">24 - 36</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Cura/Dano (PS)</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">1 - 2</td>
                          <td className="py-2 px-2 text-center">2 - 4</td>
                          <td className="py-2 px-2 text-center">4 - 8</td>
                          <td className="py-2 px-2 text-center">8 - 12</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">12 - 18</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Condições Máx.</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">1</td>
                          <td className="py-2 px-2 text-center">2</td>
                          <td className="py-2 px-2 text-center">3</td>
                          <td className="py-2 px-2 text-center">4</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">4</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Imobilização Padrão</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">1 Turno</td>
                          <td className="py-2 px-2 text-center">2 Turnos</td>
                          <td className="py-2 px-2 text-center">4 Turnos</td>
                          <td className="py-2 px-2 text-center">6 Turnos</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">8 Turnos</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Aumento de Dano</td>
                          <td className="py-2 px-2 text-center text-slate-500 bg-amber-500/5">---</td>
                          <td className="py-2 px-2 text-center">1 - 4</td>
                          <td className="py-2 px-2 text-center">4 - 12</td>
                          <td className="py-2 px-2 text-center">12 - 22</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">22 - 34</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Vida temp. (PVt)</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">2 - 4</td>
                          <td className="py-2 px-2 text-center">4 - 8</td>
                          <td className="py-2 px-2 text-center">8 - 14</td>
                          <td className="py-2 px-2 text-center">14 - 24</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">24 - 36</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Tolerância temp. (PTt)</td>
                          <td className="py-2 px-2 text-center text-slate-500 bg-amber-500/5">---</td>
                          <td className="py-2 px-2 text-center">2 - 4</td>
                          <td className="py-2 px-2 text-center">4 - 6</td>
                          <td className="py-2 px-2 text-center">6 - 10</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">10 - 16</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Aum./Red. Perícia</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">1</td>
                          <td className="py-2 px-2 text-center">1 - 3</td>
                          <td className="py-2 px-2 text-center">3 - 5</td>
                          <td className="py-2 px-2 text-center">5 - 7</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">7 - 10</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Chance de Acerto (CA)</td>
                          <td className="py-2 px-2 text-center text-slate-500 bg-amber-500/5">---</td>
                          <td className="py-2 px-2 text-center">1</td>
                          <td className="py-2 px-2 text-center">1 - 2</td>
                          <td className="py-2 px-2 text-center">1 - 4</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">1 - 6</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400 font-bold">Duração Base</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">1 Rodada</td>
                          <td className="py-2 px-2 text-center">2 Rodadas</td>
                          <td className="py-2 px-2 text-center">4 Rodadas</td>
                          <td className="py-2 px-2 text-center">6 Rodadas</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">8 Rodadas</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Alcance Foco (un.)</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">4 Metros</td>
                          <td className="py-2 px-2 text-center">6 Metros</td>
                          <td className="py-2 px-2 text-center">8 Metros</td>
                          <td className="py-2 px-2 text-center">10 Metros</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">12 Metros</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Alcance Área (vários)</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5">3 Metros</td>
                          <td className="py-2 px-2 text-center">5 Metros</td>
                          <td className="py-2 px-2 text-center">7 Metros</td>
                          <td className="py-2 px-2 text-center">9 Metros</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5">11 Metros</td>
                        </tr>
                        <tr className="hover:bg-slate-800/30">
                          <td className="py-2 px-2 font-medium text-slate-400">Bônus de CD da Habil.</td>
                          <td className="py-2 px-2 text-center bg-amber-500/5 font-bold text-amber-400">+0</td>
                          <td className="py-2 px-2 text-center font-bold text-sky-400">+2</td>
                          <td className="py-2 px-2 text-center font-bold text-indigo-400">+4</td>
                          <td className="py-2 px-2 text-center font-bold text-purple-400">+8</td>
                          <td className="py-2 px-2 text-center bg-rose-500/5 font-bold text-rose-400">+16</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-col md:flex-row gap-2 justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-3">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      CD Base = 10 + Bônus do Atributo Principal + Bônus de CD por Classe.
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                      Classe 5 é limitada a duas por personagem!
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start gap-2.5 text-amber-400 p-3 rounded bg bg-amber-500/10 border border-amber-500/20">
                    <Hammer className="w-4 h-4 shrink-0 mt-0.5" />
                    <p className="text-[11px] leading-relaxed">
                      <strong>Sobre as Estruturas em Combate (Efeito Gerador vs Efeito Estrutural):</strong> É permitido que uma habilidade crie uma estrutura e, paralelamente, possua funcionalidades próprias (ex: causar dano ao conjurar E a estrutura ativa continuar causando dano ou curando alvos adjacentes subsequentemente).
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left min-w-[750px]">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 font-medium">
                          <th className="py-2.5 px-2">Categoria</th>
                          <th className="py-2.5 px-2 text-center">Tamanho Permitido</th>
                          <th className="py-2.5 px-2 text-center bg-slate-950/20 w-16">PV Base</th>
                          <th className="py-2.5 px-2 text-center w-16">Def (CA)</th>
                          <th className="py-2.5 px-2 text-center w-16">Res (Tol)</th>
                          <th className="py-2.5 px-2 text-center">Duração</th>
                          <th className="py-2.5 px-2 text-center font-bold text-amber-400 bg-amber-500/5">Mult. Dano</th>
                          <th className="py-2.5 px-2 text-center">Custo Base PE</th>
                          <th className="py-2.5 px-2 text-center">Classes Aut.</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/50 text-slate-300">
                        {Object.entries(STRUCTURE_CATEGORIES).map(([key, cat]) => (
                          <tr key={key} className="hover:bg-slate-800/30">
                            <td className="py-3 px-2 font-bold text-amber-400 capitalize">{cat.label}</td>
                            <td className="py-3 px-2 text-center font-mono text-slate-350">{cat.sizePrompt}</td>
                            <td className="py-3 px-2 text-center font-mono text-slate-200 font-bold bg-slate-950/10">{cat.pv} PV</td>
                            <td className="py-3 px-2 text-center font-mono text-slate-300">CA {cat.ca}</td>
                            <td className="py-3 px-2 text-center font-mono text-slate-300">{cat.tol} Tol.</td>
                            <td className="py-3 px-2 text-center text-slate-300">{cat.dur}</td>
                            <td className="py-3 px-2 text-center font-bold text-amber-400 bg-amber-500/5 font-mono">{cat.dmgMult}x</td>
                            <td className="py-3 px-2 text-center text-slate-200 font-mono font-bold">
                              {cat.cost > 0 ? `+${cat.cost} PE` : 'Grátis'}
                            </td>
                            <td className="py-3 px-2 text-center">
                              Cl. {Math.min(...cat.classes)}+
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex flex-col gap-1.5 text-[11px] text-slate-400 border-t border-slate-800 pt-3">
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      <strong>Alcance de Controle (Fórmula):</strong> O alcance de projeção equivale sempre à metade do tamanho da estrutura (arredondado para cima).
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                      <strong>Degradação Natural de Combate:</strong> Ao término da duração base, a estrutura começará a sofrer desgaste natural, perdendo 1d6 de PV por rodada.
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                      <strong>Estruturas Colossais acima de 50 metros:</strong> Para cada metro adicional acima de 50m, o custo final da habilidade aumenta permanentemente em +1 PE (excedente).
                    </span>
                  </div>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
