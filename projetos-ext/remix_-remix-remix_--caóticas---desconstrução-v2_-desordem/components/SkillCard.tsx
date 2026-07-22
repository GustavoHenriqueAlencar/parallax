
import React, { useState, useRef, forwardRef } from 'react';
import type { Skill, CreatureDetails, StructureDetails, ToolDetails, MasterAid, ChaoticAbility } from '../types';
import { CATEGORY_COLORS, hexToRgb } from '../utils/colors';
import { SkillCardActions } from './SkillCardActions';

interface SkillCardProps {
  skill: Skill;
}

const BoldedText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  
  const parts = text.split('**');

  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          return <strong key={index} className="text-chaos-accent font-bold">{part}</strong>;
        }
        return part;
      })}
    </>
  );
};

const Stat: React.FC<{ label: string; value: string | undefined; isInsane?: boolean }> = ({ label, value, isInsane }) => {
  if (!value) return null;
  return (
    <div className="text-left">
      <p className="text-xs text-chaos-subtext uppercase font-semibold tracking-wider font-mono">{label}</p>
      <p className={`text-sm md:text-base font-bold capitalize ${isInsane ? 'text-chaos-accent' : 'text-chaos-text'}`}>
        <BoldedText text={value} />
      </p>
    </div>
  );
};

const CreatureStats: React.FC<{ details: CreatureDetails, isInsane?: boolean }> = ({ details, isInsane }) => (
    <div className="mt-6">
        <h3 className={`text-xl font-bold border-b pb-1 mb-3 font-mono ${isInsane ? 'border-chaos-accent text-chaos-accent' : 'border-chaos-muted text-chaos-text'}`}>
          &gt; DADOS_DA_CRIATURA
        </h3>
        <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 bg-chaos-bg/50 rounded-md border ${isInsane ? 'border-chaos-accent/50' : 'border-chaos-muted/70'}`}>
            <Stat label="TAMANHO" value={details.size} isInsane={isInsane}/>
            <Stat label="VIDA" value={details.hp} isInsane={isInsane}/>
            <Stat label="DANO_BASE" value={details.baseDamage} isInsane={isInsane}/>
            <Stat label="ESTAMINA" value={details.stamina} isInsane={isInsane}/>
            <Stat label="CD" value={details.cd} isInsane={isInsane}/>
            <Stat label="CA" value={details.ca} isInsane={isInsane}/>
            <Stat label="TOLERANCIA" value={details.tolerance} isInsane={isInsane}/>
        </div>
        {details.functionalities && details.functionalities.length > 0 && (
             <div className="mt-4">
                <h4 className={`text-lg font-bold mb-2 font-mono ${isInsane ? 'text-chaos-accent' : 'text-chaos-text'}`}>&gt; Habilidades_da_Criatura</h4>
                 <ul className="list-none space-y-2 text-chaos-text pl-2">
                  {details.functionalities.map((detail, index) => (
                    <li key={index} className="before:content-['>_'] before:text-chaos-accent before:mr-2">
                      <BoldedText text={detail} />
                    </li>
                  ))}
                </ul>
            </div>
        )}
    </div>
);

const StructureStats: React.FC<{ details: StructureDetails, isInsane?: boolean }> = ({ details, isInsane }) => (
    <div className="mt-6">
        <h3 className={`text-xl font-bold border-b pb-1 mb-3 font-mono ${isInsane ? 'border-chaos-accent text-chaos-accent' : 'border-chaos-muted text-chaos-text'}`}>
          &gt; ATRIBUTOS_DA_ESTRUTURA
        </h3>
        <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4 bg-chaos-bg/50 rounded-md border ${isInsane ? 'border-chaos-accent/50' : 'border-chaos-muted/70'}`}>
            <Stat label="TAMANHO" value={details.size} isInsane={isInsane} />
            <Stat label="VIDA" value={details.hp} isInsane={isInsane} />
            <Stat label="CA" value={details.ca} isInsane={isInsane} />
            <Stat label="TOLERANCIA" value={details.tolerance} isInsane={isInsane} />
            <Stat label="DURACAO" value={details.duration} isInsane={isInsane} />
        </div>
    </div>
);

const ToolInfo: React.FC<{ details: ToolDetails, isInsane?: boolean }> = ({ details, isInsane }) => (
    <div className="mt-6">
        <h3 className={`text-xl font-bold border-b pb-1 mb-3 font-mono ${isInsane ? 'border-chaos-accent text-chaos-accent' : 'border-chaos-muted text-chaos-text'}`}>
          &gt; FERRAMENTA_CRIADA
        </h3>
        <div className={`p-4 bg-chaos-bg/50 rounded-md border ${isInsane ? 'border-chaos-accent/50' : 'border-chaos-muted/70'}`}>
            <Stat label="TIPO" value={details.toolType} isInsane={isInsane} />
             {details.description && (
                <div className="mt-2">
                     <p className="text-xs text-chaos-subtext uppercase font-semibold tracking-wider font-mono">Propriedades</p>
                     <p className="text-sm text-chaos-text"><BoldedText text={details.description} /></p>
                </div>
            )}
        </div>
    </div>
);

const MasterAidSection: React.FC<{ title: string; text: string | undefined }> = ({ title, text }) => {
  if (!text) return null;
  return (
    <div className="mb-3 last:mb-0">
        <h5 className="font-bold text-chaos-text/80 mb-1 text-sm uppercase tracking-wider">{title}</h5>
        <p className="text-chaos-subtext italic text-sm"><BoldedText text={text} /></p>
    </div>
  );
};



const SkillCard = forwardRef<HTMLDivElement, SkillCardProps>(({ skill }, ref) => {
  const isInsane = skill.isInsane;
  const internalCardRef = useRef<HTMLDivElement>(null);

  const [color1, color2] = skill.categories.map(cat => {
    const baseCat = cat.startsWith('Aleatório (') ? 'aleatório' : cat;
    return CATEGORY_COLORS[baseCat.toLowerCase()] || '#f0f';
  });

  const insaneCardClasses = "relative bg-chaos-surface border-2 rounded-md p-6 w-full max-w-2xl mx-auto animate-pulse-insane";
  const insaneCardStyle = {
    '--glow-color': color1,
    '--glow-color-rgb': hexToRgb(color1) || '240, 0, 240',
  } as React.CSSProperties;

  const cardClasses = "bg-chaos-surface shadow-lg shadow-chaos-accent/10 rounded-md p-6 w-full max-w-2xl mx-auto relative";
  const cardStyle = {
      border: '2px solid transparent',
      borderImage: `linear-gradient(90deg, ${color1}, ${color2}) 1`,
      backgroundColor: '#1a1a1a', // chaos-surface
  } as React.CSSProperties;
  
  const innerCardClasses = "p-4 bg-chaos-bg/50 rounded-md border border-chaos-muted/70";

  return (
    <div ref={ref} className={isInsane ? insaneCardClasses : cardClasses} style={isInsane ? insaneCardStyle : cardStyle}>
      <SkillCardActions cardRef={ref as React.RefObject<HTMLDivElement>} skill={skill} />

       {isInsane && (
        <div className="text-center mb-4">
          <p className="text-xl font-bold text-chaos-accent uppercase tracking-widest font-mono glitch-text" data-text="-- CRIAÇÃO INSANA --">-- CRIAÇÃO INSANA --</p>
        </div>
      )}
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-sm font-semibold text-chaos-accent uppercase tracking-widest font-mono">
            {skill.creationType} // ID:{skill.id}
          </p>
          <h2 className={`text-3xl font-bold capitalize font-mono ${isInsane ? 'text-chaos-accent' : 'text-chaos-text'}`}>{skill.name}</h2>
          <div className="flex flex-wrap gap-2 mt-2 items-center">
            {skill.categories.map(cat => (
              <span key={cat} className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-md bg-chaos-muted/30 text-chaos-subtext capitalize border border-chaos-muted">
                {cat}
              </span>
            ))}
            {skill.magnitude && (
              <span className={`text-xs font-mono font-bold inline-block py-1 px-2 uppercase rounded-md border ${
                skill.magnitude === 'Muito Caótico' 
                  ? 'border-purple-500/50 text-purple-400 bg-purple-950/20 animate-pulse' 
                  : 'border-cyan-500/30 text-cyan-400 bg-cyan-950/10'
              }`}>
                {skill.magnitude}
              </span>
            )}
          </div>
          {skill.dictionaryWords && skill.dictionaryWords.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2.5 items-center">
              <span className="text-[10px] font-mono text-chaos-muted uppercase tracking-wider">Palavras do Dicionário:</span>
              {skill.dictionaryWords.map(word => (
                <span key={word} className="text-[10px] font-mono py-0.5 px-1.5 rounded bg-chaos-bg/30 text-chaos-subtext/90 border border-dashed border-chaos-muted/50 lowercase">
                  {word}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="text-right flex-shrink-0 ml-4">
          <p className="text-chaos-subtext text-sm font-mono">CLASSE</p>
          <p className="text-5xl font-bold text-chaos-accent font-mono">{skill.class}</p>
        </div>
      </div>

      <div className={`grid grid-cols-2 gap-4 my-6 ${isInsane ? `p-4 bg-chaos-bg/50 rounded-md border border-chaos-accent/50` : innerCardClasses}`}>
        <Stat label="CD" value={skill.cd} isInsane={isInsane} />
        <Stat label="ALVO" value={skill.target} isInsane={isInsane} />
      </div>

      {skill.creationType === 'Criatura' && skill.creationDetails && <CreatureStats details={skill.creationDetails as CreatureDetails} isInsane={isInsane} />}
      {skill.creationType === 'Estrutura' && skill.creationDetails && <StructureStats details={skill.creationDetails as StructureDetails} isInsane={isInsane} />}
      {skill.creationType === 'Ferramenta' && skill.creationDetails && <ToolInfo details={skill.creationDetails as ToolDetails} isInsane={isInsane} />}
      
      {!isInsane && (skill.creationType === 'Habilidade' || !skill.creationDetails) && skill.details.length > 0 && (
          <div>
            <h3 className="text-xl font-bold border-b border-chaos-muted pb-1 mb-3 text-chaos-text font-mono">&gt; FUNCIONALIDADES</h3>
            <ul className="list-none space-y-2 text-chaos-text">
              {skill.details.map((detail, index) => (
                <li key={index} className="before:content-['>_'] before:text-chaos-accent before:mr-2">
                  <BoldedText text={detail} />
                </li>
              ))}
            </ul>
          </div>
      )}
      
      {isInsane && (
           <div className="mt-6">
            <h3 className="text-xl font-bold border-b-2 border-chaos-accent pb-1 mb-3 text-chaos-accent font-mono">
                &gt; NARRATIVA_DA_LOUCURA
            </h3>
             <div className={`bg-chaos-bg/50 p-4 rounded-md border border-chaos-accent/50`}>
                <p className="text-chaos-text text-base">
                  <BoldedText text={skill.description} />
                </p>
            </div>
          </div>
      )}

      {!isInsane && (
        <div className="mt-6 space-y-4">
            {/* Efeito Principal (Cena do Jogador) */}
            <div className="bg-chaos-bg/40 p-4 rounded-md border border-chaos-muted/40">
                <h4 className="text-xs font-mono uppercase tracking-wider text-chaos-accent mb-1">&gt; EFEITO PRINCIPAL / CENA DO JOGADOR</h4>
                <p className="text-chaos-text text-base"><BoldedText text={skill.sceneDescription} /></p>
            </div>

            {/* Apoio ao Mestre / Efeito de Mesa */}
            {skill.masterAid && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-chaos-bg/40 p-4 rounded-md border border-chaos-muted/40">
                        <h4 className="text-xs font-mono uppercase tracking-wider text-chaos-accent mb-1">&gt; AUXÍLIO AO MESTRE (MESA)</h4>
                        <p className="text-chaos-text text-sm"><BoldedText text={skill.masterAid.efeitoDireto} /></p>
                    </div>
                    <div className="bg-chaos-bg/40 p-4 rounded-md border border-chaos-muted/40">
                        <h4 className="text-xs font-mono uppercase tracking-wider text-chaos-accent mb-1">&gt; ROLOU EFEITO ADICIONAL?</h4>
                        <p className="text-chaos-text text-sm"><BoldedText text={skill.masterAid.houveEfeito} /></p>
                    </div>
                </div>
            )}
        </div>
      )}
    </div>
  );
});

export default SkillCard;
