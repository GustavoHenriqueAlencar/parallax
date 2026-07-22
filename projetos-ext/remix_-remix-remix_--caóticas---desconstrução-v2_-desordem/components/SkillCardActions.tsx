import React, { useState, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { Skill } from '../types';
import { DownloadIcon } from './icons/DownloadIcon';
import { CopyIcon } from './icons/CopyIcon';
import { LoadingSpinner } from './icons/LoadingSpinner';
import { formatSkillAsText, formatSkillForObsidian, sanitizeFilename } from '../utils/formatter';
import { ObsidianIcon } from './icons/ObsidianIcon';

interface SkillCardActionsProps {
  skill: Skill;
  cardRef: React.RefObject<HTMLDivElement>;
}

export const SkillCardActions: React.FC<SkillCardActionsProps> = ({ skill, cardRef }) => {
    const [isDownloading, setIsDownloading] = useState(false);
    const [copyStatus, setCopyStatus] = useState<'IDLE' | 'COPIED'>('IDLE');

    const handleDownloadImage = useCallback(async () => {
        if (!cardRef.current) return;
        setIsDownloading(true);
        try {
            const canvas = await html2canvas(cardRef.current, {
                backgroundColor: '#1a1a1a', // chaos-surface color
                scale: 2, // Higher resolution
            });
            const dataUrl = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = dataUrl;
            link.download = `${sanitizeFilename(skill.name)}.png`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Erro ao baixar a imagem:", error);
        } finally {
            setIsDownloading(false);
        }
    }, [cardRef, skill.name]);

    const handleCopyToClipboard = useCallback(() => {
        const textToCopy = formatSkillAsText(skill);
        navigator.clipboard.writeText(textToCopy).then(() => {
            setCopyStatus('COPIED');
            setTimeout(() => setCopyStatus('IDLE'), 2000);
        }).catch(err => {
            console.error('Falha ao copiar:', err);
        });
    }, [skill]);

    const handleExportToObsidian = useCallback(() => {
        const content = formatSkillForObsidian(skill);
        const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${sanitizeFilename(skill.name)}.md`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [skill]);
    
    const actionButtonClass = "p-2 rounded-full bg-chaos-surface/80 hover:bg-chaos-muted transition-colors duration-200";

    return (
        <div className="absolute top-4 right-4 flex items-center gap-2">
            <button onClick={handleExportToObsidian} title="Exportar para Obsidian (.md)" className={actionButtonClass}>
                <ObsidianIcon className="h-5 w-5 text-chaos-subtext" />
            </button>
            <button onClick={handleCopyToClipboard} title="Copiar como Texto" className={actionButtonClass} disabled={copyStatus === 'COPIED'}>
                {copyStatus === 'COPIED' ? (
                     <span className="text-xs font-mono text-chaos-accent px-2">Copiado!</span>
                ) : (
                    <CopyIcon className="h-5 w-5 text-chaos-subtext" />
                )}
            </button>
            <button onClick={handleDownloadImage} title="Baixar como Imagem" className={actionButtonClass} disabled={isDownloading}>
                {isDownloading ? <LoadingSpinner /> : <DownloadIcon className="h-5 w-5 text-chaos-subtext" />}
            </button>
        </div>
    );
};