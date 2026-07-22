import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import type { Skill } from '../types';

export interface HistoryEntry {
  original: Skill;
  insane?: Skill;
}

interface HistoryContextType {
  skillHistory: HistoryEntry[];
  isHistoryOpen: boolean;
  openHistoryPanel: () => void;
  closeHistoryPanel: () => void;
  addHistoryEntry: (original: Skill) => void;
  updateHistoryEntryWithInsane: (originalId: number, insane: Skill) => void;
  clearHistory: () => void;
  importHistoryEntries: (entries: HistoryEntry[]) => void;
}

const HISTORY_STORAGE_KEY = 'chaos-generator-history-v1';

const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

export const HistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [skillHistory, setSkillHistory] = useState<HistoryEntry[]>(() => {
    try {
      const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      return savedHistory ? JSON.parse(savedHistory) : [];
    } catch (err) {
      console.error("Falha ao carregar histórico do localStorage:", err);
      return [];
    }
  });

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(skillHistory));
    } catch (err) {
      console.error("Falha ao salvar histórico no localStorage:", err);
    }
  }, [skillHistory]);

  const openHistoryPanel = useCallback(() => setIsHistoryOpen(true), []);
  const closeHistoryPanel = useCallback(() => setIsHistoryOpen(false), []);

  const addHistoryEntry = useCallback((original: Skill) => {
    setSkillHistory(prev => [{ original }, ...prev]);
  }, []);

  const updateHistoryEntryWithInsane = useCallback((originalId: number, insane: Skill) => {
    setSkillHistory(prev =>
      prev.map(entry =>
        entry.original.id === originalId
          ? { ...entry, insane }
          : entry
      )
    );
  }, []);

  const clearHistory = useCallback(() => {
    setSkillHistory([]);
  }, []);

  const importHistoryEntries = useCallback((newEntries: HistoryEntry[]) => {
    setSkillHistory(prev => [...newEntries, ...prev]);
  }, []);


  const value = {
    skillHistory,
    isHistoryOpen,
    openHistoryPanel,
    closeHistoryPanel,
    addHistoryEntry,
    updateHistoryEntryWithInsane,
    clearHistory,
    importHistoryEntries,
  };

  return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
};

export const useHistory = (): HistoryContextType => {
  const context = useContext(HistoryContext);
  if (context === undefined) {
    throw new Error('useHistory must be used within a HistoryProvider');
  }
  return context;
};