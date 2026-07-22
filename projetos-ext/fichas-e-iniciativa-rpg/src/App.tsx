import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, Heart, Brain, Trash2, Plus, Sparkles, FileText, 
  Dices, UserPlus, Eye, Edit2, Play, RefreshCw, ChevronRight, 
  ChevronLeft, Skull, PlusCircle, Check, Info, Download, Upload, AlertCircle,
  X, User, SwatchBook, Copy, FileCode, CheckSquare, Dumbbell, Sparkle, Settings, PlaySquare, Flame, ArrowUpDown
} from 'lucide-react';
import { Character, Combatant, Skill, DEFAULT_SKILLS_LIST } from './types';
import { SAMPLE_MONSTERS } from './data/sampleMonsters';
import { rollStandard, rollOrdem, parseAndRoll, DiceRollLog } from './utils/dice';

export default function App() {
  // --- STATE ---
  const [characters, setCharacters] = useState<Character[]>(() => {
    const saved = localStorage.getItem('rpg_characters');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [combatants, setCombatants] = useState<Combatant[]>(() => {
    const saved = localStorage.getItem('rpg_combatants');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeCombat, setActiveCombat] = useState<boolean>(() => {
    return localStorage.getItem('rpg_active_combat') === 'true';
  });

  const [currentTurnIndex, setCurrentTurnIndex] = useState<number>(() => {
    const saved = localStorage.getItem('rpg_current_turn');
    return saved ? parseInt(saved, 10) : 0;
  });

  const [roundCount, setRoundCount] = useState<number>(() => {
    const saved = localStorage.getItem('rpg_round_count');
    return saved ? parseInt(saved, 10) : 1;
  });

  const [diceSystem, setDiceSystem] = useState<'ordem' | 'd20'>(() => {
    const saved = localStorage.getItem('rpg_dice_system');
    return (saved as 'ordem' | 'd20') || 'ordem';
  });

  const [diceLog, setDiceLog] = useState<DiceRollLog[]>(() => {
    const saved = localStorage.getItem('rpg_dice_log');
    return saved ? JSON.parse(saved) : [];
  });

  const [activeTab, setActiveTab] = useState<'roster' | 'combat' | 'diceroller'>('roster');
  
  // Dialog / Edit states
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [editingCharId, setEditingCharId] = useState<string | null>(null);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [isLoadingImport, setIsLoadingImport] = useState<boolean>(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<any | null>(null);

  // Manual Creation/Edit form state
  const [formType, setFormType] = useState<'player' | 'monster'>('player');
  const [formName, setFormName] = useState('');
  const [formAge, setFormAge] = useState('');
  const [formHeritage, setFormHeritage] = useState('');
  const [formOrg, setFormOrg] = useState('');
  const [formRace, setFormRace] = useState('');
  const [formGender, setFormGender] = useState('');
  const [formClass, setFormClass] = useState('');
  const [formSpecialty, setFormSpecialty] = useState('');
  const [formNotes, setFormNotes] = useState('');
  
  const [formAttributes, setFormAttributes] = useState({
    agilidade: 1,
    vigor: 1,
    espirito: 1,
    inteligencia: 1,
    forca: 1
  });

  const [formStatus, setFormStatus] = useState({
    vida: 20,
    estamina: 20,
    sanidade: 20
  });

  // Custom dice builder state
  const [customExpression, setCustomExpression] = useState('1d20 + 2');

  // Interactive roll display state
  const [activeRollResult, setActiveRollResult] = useState<DiceRollLog | null>(null);

  // Loading quotes for import
  const [loadingQuote, setLoadingQuote] = useState('Decifrando aura do personagem...');
  const quotes = [
    'Canalizando dados ritualísticos...',
    'Decifrando aura do personagem...',
    'Transcrevendo atributos paranormais...',
    'Invocando dados ocultistas do Outro Lado...',
    'Sintonizando com o mestre do jogo...',
    'Analisando marcas e heranças na ficha...'
  ];

  // Drag and drop states
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- PERSISTENCE EFFECT ---
  useEffect(() => {
    localStorage.setItem('rpg_characters', JSON.stringify(characters));
  }, [characters]);

  useEffect(() => {
    localStorage.setItem('rpg_combatants', JSON.stringify(combatants));
  }, [combatants]);

  useEffect(() => {
    localStorage.setItem('rpg_active_combat', activeCombat.toString());
  }, [activeCombat]);

  useEffect(() => {
    localStorage.setItem('rpg_current_turn', currentTurnIndex.toString());
  }, [currentTurnIndex]);

  useEffect(() => {
    localStorage.setItem('rpg_round_count', roundCount.toString());
  }, [roundCount]);

  useEffect(() => {
    localStorage.setItem('rpg_dice_system', diceSystem);
  }, [diceSystem]);

  useEffect(() => {
    localStorage.setItem('rpg_dice_log', JSON.stringify(diceLog));
  }, [diceLog]);

  // Loading quote loop
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoadingImport) {
      interval = setInterval(() => {
        const nextQuote = quotes[Math.floor(Math.random() * quotes.length)];
        setLoadingQuote(nextQuote);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [isLoadingImport]);

  // --- ACTIONS ---

  const handleRoll = (name: string, expOrAttr: number | string, isAttributeRoll = false, skillBonus = 0) => {
    let result: { rolls: number[]; total: number };
    let expression = '';

    if (isAttributeRoll) {
      const attrVal = expOrAttr as number;
      if (diceSystem === 'ordem') {
        result = rollOrdem(attrVal, skillBonus);
        expression = `${attrVal}d20 k1 + ${skillBonus}`;
      } else {
        result = rollStandard(1, 20, attrVal + skillBonus);
        expression = `1d20 + ${attrVal + skillBonus}`;
      }
    } else {
      const parsed = parseAndRoll(expOrAttr as string);
      if (!parsed) {
        alert('Expressão de dados inválida. Use ex: 2d6 + 4, d20 - 1.');
        return;
      }
      result = { rolls: parsed.rolls, total: parsed.total };
      expression = expOrAttr as string;
    }

    const logEntry: DiceRollLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toLocaleTimeString(),
      rollName: name,
      expression,
      rolls: result.rolls,
      modifier: skillBonus,
      total: result.total,
      system: diceSystem
    };

    setDiceLog(prev => [logEntry, ...prev.slice(0, 49)]);
    setActiveRollResult(logEntry);
  };

  // Pre-load a Manual Form
  const startManualCreation = (type: 'player' | 'monster') => {
    setFormType(type);
    setFormName('');
    setFormAge('');
    setFormHeritage('');
    setFormOrg('');
    setFormRace(type === 'player' ? 'Humano' : 'Entidade');
    setFormGender('');
    setFormClass('');
    setFormSpecialty('');
    setFormNotes('');
    setFormAttributes({ agilidade: 1, vigor: 1, espirito: 1, inteligencia: 1, forca: 1 });
    setFormStatus({ vida: 20, estamina: 20, sanidade: type === 'player' ? 20 : 0 });
    setEditingCharId(null);
    setIsCreating(true);
  };

  // Pre-load form for editing
  const startEditing = (char: Character) => {
    setFormType(char.type);
    setFormName(char.name);
    setFormAge(char.age || '');
    setFormHeritage(char.heritage || '');
    setFormOrg(char.organization || '');
    setFormRace(char.race || '');
    setFormGender(char.gender || '');
    setFormClass(char.className || '');
    setFormSpecialty(char.specialty || '');
    setFormNotes(char.notes || '');
    setFormAttributes({ ...char.attributes });
    setFormStatus({
      vida: char.status.vida.max,
      estamina: char.status.estamina.max,
      sanidade: char.status.sanidade.max
    });
    setEditingCharId(char.id);
    setIsCreating(true);
  };

  const handleSaveCharacter = () => {
    if (!formName.trim()) {
      alert('O nome do personagem é obrigatório.');
      return;
    }

    const skillsMap: Record<string, Skill> = {};
    DEFAULT_SKILLS_LIST.forEach(s => {
      let attrVal = 0;
      switch (s.attribute) {
        case 'AGI': attrVal = formAttributes.agilidade; break;
        case 'VIG': attrVal = formAttributes.vigor; break;
        case 'FOR': attrVal = formAttributes.forca; break;
        case 'INT': attrVal = formAttributes.inteligencia; break;
        case 'ESP': attrVal = formAttributes.espirito; break;
      }
      skillsMap[s.name] = {
        name: s.name,
        attribute: s.attribute,
        atual: 0,
        temp: 0,
        bonus: 0,
        total: attrVal // Default total corresponds to attribute value as modifier or starting reference
      };
    });

    const newChar: Character = {
      id: editingCharId || crypto.randomUUID(),
      type: formType,
      name: formName,
      age: formAge,
      heritage: formHeritage,
      organization: formOrg,
      race: formRace,
      gender: formGender,
      className: formClass,
      specialty: formSpecialty,
      attributes: { ...formAttributes },
      status: {
        vida: { atual: formStatus.vida, max: formStatus.vida, temp: 0 },
        estamina: { atual: formStatus.estamina, max: formStatus.estamina, temp: 0 },
        sanidade: { atual: formStatus.sanidade, max: formStatus.sanidade, temp: 0 }
      },
      skills: skillsMap,
      talents: formType === 'monster' ? ['Ataque com Garras'] : [],
      inventory: [],
      notes: formNotes
    };

    if (editingCharId) {
      setCharacters(prev => prev.map(c => c.id === editingCharId ? newChar : c));
    } else {
      setCharacters(prev => [...prev, newChar]);
    }

    setIsCreating(false);
    setEditingCharId(null);
  };

  const handleDeleteCharacter = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Tem certeza que deseja excluir este personagem?')) {
      setCharacters(prev => prev.filter(c => c.id !== id));
      setCombatants(prev => prev.filter(cb => cb.characterId !== id));
      if (selectedCharacter?.id === id) setSelectedCharacter(null);
    }
  };

  // Spawn Sample Monster template
  const spawnMonster = (template: Omit<Character, 'id'>) => {
    const spawned: Character = {
      ...template,
      id: crypto.randomUUID(),
      name: `${template.name} #${characters.filter(c => c.name.startsWith(template.name)).length + 1}`
    };
    setCharacters(prev => [...prev, spawned]);
  };

  // AI-Powered Import
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      importFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      importFile(e.target.files[0]);
    }
  };

  const importFile = (file: File) => {
    setIsLoadingImport(true);
    setImportError(null);
    setLoadingQuote('Decifrando aura do personagem...');
    
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64Data = event.target?.result as string;
      const base64Content = base64Data.split(',')[1];
      
      try {
        const response = await fetch('/api/import-sheet', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileData: base64Content,
            mimeType: file.type || 'image/jpeg'
          })
        });
        
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Erro na resposta do servidor.');
        }
        
        setPendingImport(data);
      } catch (err: any) {
        setImportError(err.message || 'Houve um erro no processamento da ficha com IA.');
      } finally {
        setIsLoadingImport(false);
      }
    };
    reader.onerror = () => {
      setImportError('Erro ao ler arquivo local.');
      setIsLoadingImport(false);
    };
    reader.readAsDataURL(file);
  };

  const confirmImport = () => {
    if (!pendingImport) return;

    // Standardize skills mapped from IA
    const skillsMap: Record<string, Skill> = {};
    DEFAULT_SKILLS_LIST.forEach(s => {
      // Find matches in the parsed skills
      const extracted = pendingImport.skills?.find((ps: any) => 
        ps.name?.toLowerCase().trim() === s.name.toLowerCase().trim()
      );
      
      let attrVal = 0;
      switch (s.attribute) {
        case 'AGI': attrVal = pendingImport.attributes?.agilidade || 1; break;
        case 'VIG': attrVal = pendingImport.attributes?.vigor || 1; break;
        case 'FOR': attrVal = pendingImport.attributes?.forca || 1; break;
        case 'INT': attrVal = pendingImport.attributes?.inteligencia || 1; break;
        case 'ESP': attrVal = pendingImport.attributes?.espirito || 1; break;
      }

      skillsMap[s.name] = {
        name: s.name,
        attribute: s.attribute,
        atual: extracted?.atual || 0,
        temp: extracted?.temp || 0,
        bonus: extracted?.bonus || 0,
        total: extracted?.total !== undefined ? extracted.total : attrVal
      };
    });

    const newChar: Character = {
      id: crypto.randomUUID(),
      type: 'player',
      name: pendingImport.name || 'Agente Importado',
      age: pendingImport.age || '',
      heritage: pendingImport.heritage || '',
      organization: pendingImport.organization || '',
      race: pendingImport.race || 'Humano',
      gender: pendingImport.gender || '',
      className: pendingImport.className || '',
      specialty: pendingImport.specialty || '',
      attributes: {
        agilidade: pendingImport.attributes?.agilidade !== undefined ? pendingImport.attributes.agilidade : 1,
        vigor: pendingImport.attributes?.vigor !== undefined ? pendingImport.attributes.vigor : 1,
        espirito: pendingImport.attributes?.espirito !== undefined ? pendingImport.attributes.espirito : 1,
        inteligencia: pendingImport.attributes?.inteligencia !== undefined ? pendingImport.attributes.inteligencia : 1,
        forca: pendingImport.attributes?.forca !== undefined ? pendingImport.attributes.forca : 1,
      },
      status: {
        vida: {
          atual: pendingImport.status?.vida?.atual || pendingImport.status?.vida?.max || 25,
          max: pendingImport.status?.vida?.max || 25,
          temp: pendingImport.status?.vida?.temp || 0
        },
        estamina: {
          atual: pendingImport.status?.estamina?.atual || pendingImport.status?.estamina?.max || 20,
          max: pendingImport.status?.estamina?.max || 20,
          temp: pendingImport.status?.estamina?.temp || 0
        },
        sanidade: {
          atual: pendingImport.status?.sanidade?.atual || pendingImport.status?.sanidade?.max || 13,
          max: pendingImport.status?.sanidade?.max || 13,
          temp: pendingImport.status?.sanidade?.temp || 0
        },
        mana: pendingImport.status?.mana ? {
          atual: pendingImport.status.mana.atual || 0,
          max: pendingImport.status.mana.max || 0,
          temp: 0
        } : undefined
      },
      fixedStatus: {
        sorte: pendingImport.fixedStatus?.sorte || 10,
        dinheiro: pendingImport.fixedStatus?.dinheiro || 'R$ 0',
        movimento: pendingImport.fixedStatus?.movimento || '5m',
        afinidade: pendingImport.fixedStatus?.afinidade || '-'
      },
      aura: {
        forca: pendingImport.aura?.forca || 0,
        cor: pendingImport.aura?.cor || '-',
        tipo: pendingImport.aura?.tipo || '-'
      },
      skills: skillsMap,
      talents: pendingImport.talents || [],
      inventory: pendingImport.inventory || [],
      notes: pendingImport.notes || ''
    };

    setCharacters(prev => [...prev, newChar]);
    setPendingImport(null);
    setIsImporting(false);
    setSelectedCharacter(newChar);
  };

  // --- COMBAT & INITIATIVE ENGINE ---

  const addToCombat = (char: Character) => {
    // Check if already in combat
    const baseInitiativeBonus = char.skills?.['Iniciativa']?.total !== undefined 
      ? char.skills['Iniciativa'].total 
      : (char.type === 'player' ? char.attributes.agilidade : 0);

    const newCombatant: Combatant = {
      id: crypto.randomUUID(),
      characterId: char.id,
      name: char.name,
      type: char.type,
      initiativeRoll: 0,
      initiativeBonus: baseInitiativeBonus,
      currentHp: char.status.vida.atual,
      maxHp: char.status.vida.max,
      tempHp: char.status.vida.temp,
      currentEstamina: char.status.estamina.atual,
      maxEstamina: char.status.estamina.max,
      currentSanidade: char.status.sanidade.atual,
      maxSanidade: char.status.sanidade.max,
      conditions: []
    };

    setCombatants(prev => [...prev, newCombatant]);
  };

  const removeFromCombat = (combatantId: string) => {
    setCombatants(prev => prev.filter(c => c.id !== combatantId));
    // Re-adjust turn index to prevent overflow
    if (currentTurnIndex >= combatants.length - 1 && currentTurnIndex > 0) {
      setCurrentTurnIndex(currentTurnIndex - 1);
    }
  };

  const rollInitiativesForCombat = () => {
    setCombatants(prev => {
      const rolled = prev.map(c => {
        let roll = 0;
        if (diceSystem === 'ordem') {
          // Use Initiative or Agility attribute count
          const char = characters.find(ch => ch.id === c.characterId);
          const agi = char ? char.attributes.agilidade : 1;
          const result = rollOrdem(agi, c.initiativeBonus);
          roll = result.total;
        } else {
          // Standard d20 + bonus
          roll = Math.floor(Math.random() * 20) + 1 + c.initiativeBonus;
        }
        return {
          ...c,
          initiativeRoll: roll
        };
      });

      // Sort by initiative descending
      return rolled.sort((a, b) => b.initiativeRoll - a.initiativeRoll);
    });

    setCurrentTurnIndex(0);
    setRoundCount(1);
    setActiveCombat(true);
  };

  const nextTurn = () => {
    if (combatants.length === 0) return;
    if (currentTurnIndex >= combatants.length - 1) {
      setCurrentTurnIndex(0);
      setRoundCount(r => r + 1);
    } else {
      setCurrentTurnIndex(t => t + 1);
    }
  };

  const prevTurn = () => {
    if (combatants.length === 0) return;
    if (currentTurnIndex === 0) {
      if (roundCount > 1) {
        setCurrentTurnIndex(combatants.length - 1);
        setRoundCount(r => r - 1);
      }
    } else {
      setCurrentTurnIndex(t => t - 1);
    }
  };

  const resetCombat = () => {
    if (confirm('Deseja reiniciar o combate? Isso apagará as rolagens de iniciativa atuais.')) {
      setCombatants(prev => prev.map(c => ({ ...c, initiativeRoll: 0 })));
      setActiveCombat(false);
      setCurrentTurnIndex(0);
      setRoundCount(1);
    }
  };

  const updateCombatantHp = (id: string, amount: number) => {
    setCombatants(prev => prev.map(c => {
      if (c.id === id) {
        const nextHp = Math.min(Math.max(c.currentHp + amount, 0), c.maxHp);
        // Sync back to main character status too for convenience
        setCharacters(chars => chars.map(ch => {
          if (ch.id === c.characterId) {
            return {
              ...ch,
              status: {
                ...ch.status,
                vida: { ...ch.status.vida, atual: nextHp }
              }
            };
          }
          return ch;
        }));
        return { ...c, currentHp: nextHp };
      }
      return c;
    }));
  };

  const updateCombatantSanity = (id: string, amount: number) => {
    setCombatants(prev => prev.map(c => {
      if (c.id === id) {
        const nextSan = Math.min(Math.max(c.currentSanidade + amount, 0), c.maxSanidade);
        setCharacters(chars => chars.map(ch => {
          if (ch.id === c.characterId) {
            return {
              ...ch,
              status: {
                ...ch.status,
                sanidade: { ...ch.status.sanidade, atual: nextSan }
              }
            };
          }
          return ch;
        }));
        return { ...c, currentSanidade: nextSan };
      }
      return c;
    }));
  };

  const toggleCondition = (id: string, condition: string) => {
    setCombatants(prev => prev.map(c => {
      if (c.id === id) {
        const hasCond = c.conditions.includes(condition);
        const nextConds = hasCond 
          ? c.conditions.filter(con => con !== condition) 
          : [...c.conditions, condition];
        return { ...c, conditions: nextConds };
      }
      return c;
    }));
  };

  const updateCombatantInitiative = (id: string, value: number) => {
    setCombatants(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, initiativeRoll: value };
      }
      return c;
    }));
  };

  const sortCombatantsByInitiative = () => {
    setCombatants(prev => [...prev].sort((a, b) => b.initiativeRoll - a.initiativeRoll));
    setCurrentTurnIndex(0);
  };

  // --- DATA IMPORTS/EXPORTS ---

  const exportData = () => {
    const dataStr = JSON.stringify({ characters, diceSystem });
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `campanha_rpg_ficha_export.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleJsonImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.characters && Array.isArray(data.characters)) {
          setCharacters(data.characters);
          if (data.diceSystem) setDiceSystem(data.diceSystem);
          alert(`Sucesso! ${data.characters.length} fichas de RPG importadas.`);
        } else {
          alert('Formato de arquivo JSON inválido.');
        }
      } catch (err) {
        alert('Erro ao ler ou processar o JSON.');
      }
    };
    reader.readAsText(file);
  };

  // --- RENDERS ---

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-gray-100 flex flex-col font-sans selection:bg-[#991b1b] selection:text-white">
      
      {/* HEADER BAR */}
      <header className="border-b border-red-950/40 bg-[#111113] px-6 py-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-[#991b1b] p-2 rounded-lg shadow-lg shadow-red-900/20 border border-red-700">
            <Flame className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-red-500 uppercase font-serif">Fichas & Iniciativa RPG</h1>
            <p className="text-xs text-gray-400">Ambiente de Controle Sobrenatural / Moderno baseado em d20</p>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="flex items-center flex-wrap justify-center gap-3">
          {/* SYSTEM TOGGLE */}
          <div className="bg-black/40 p-1 rounded-lg border border-red-950/60 flex items-center gap-1">
            <button 
              onClick={() => setDiceSystem('ordem')}
              className={`px-3 py-1 text-xs rounded transition-all ${diceSystem === 'ordem' ? 'bg-[#991b1b] text-white font-medium shadow' : 'text-gray-400 hover:text-white'}`}
              title="Rola N dados baseados no Atributo e escolhe o melhor, somando a perícia"
            >
              Atributo em Dados (Ordem)
            </button>
            <button 
              onClick={() => setDiceSystem('d20')}
              className={`px-3 py-1 text-xs rounded transition-all ${diceSystem === 'd20' ? 'bg-[#991b1b] text-white font-medium shadow' : 'text-gray-400 hover:text-white'}`}
              title="Rola 1d20 + Atributo + Perícias"
            >
              d20 Padrão
            </button>
          </div>

          <button 
            onClick={exportData}
            className="flex items-center gap-1 px-3 py-1.5 text-xs rounded border border-gray-800 hover:border-gray-700 bg-black/20 text-gray-300 hover:text-white transition"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar
          </button>
          
          <label className="flex items-center gap-1 px-3 py-1.5 text-xs rounded border border-gray-800 hover:border-gray-700 bg-black/20 text-gray-300 hover:text-white cursor-pointer transition">
            <Upload className="w-3.5 h-3.5" />
            Importar JSON
            <input type="file" accept=".json" onChange={handleJsonImport} className="hidden" />
          </label>
        </div>
      </header>

      {/* CORE WRAPPER */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* MAIN BODY AREA */}
        <main className="flex-1 p-6 flex flex-col gap-6 max-w-7xl w-full mx-auto">
          
          {/* NAVIGATION TABS */}
          <div className="flex border-b border-gray-800/80 gap-1 bg-[#111113]/50 p-1.5 rounded-xl border border-red-950/20">
            <button 
              onClick={() => setActiveTab('roster')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'roster' ? 'bg-red-950/40 text-red-400 border border-red-900/50' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <SwatchBook className="w-4 h-4" />
              Roster & Personagens
            </button>
            <button 
              onClick={() => setActiveTab('combat')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'combat' ? 'bg-red-950/40 text-red-400 border border-red-900/50' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <Skull className="w-4 h-4" />
              Controle de Combate {combatants.length > 0 && <span className="bg-red-600 text-white text-[10px] px-1.5 py-0.5 rounded-full ml-1 font-mono font-bold">{combatants.length}</span>}
            </button>
            <button 
              onClick={() => setActiveTab('diceroller')}
              className={`flex-1 sm:flex-none flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${activeTab === 'diceroller' ? 'bg-red-950/40 text-red-400 border border-red-900/50' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <Dices className="w-4 h-4" />
              Rolador Oculto
            </button>
          </div>

          {/* TAB CONTENTS */}

          {/* 1. ROSTER TAB */}
          {activeTab === 'roster' && (
            <div className="flex flex-col gap-6">
              
              {/* TOP HEADER CONTROLS */}
              <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold font-serif text-white">Roster de Campanha</h2>
                  <p className="text-xs text-gray-400">Adicione investigadores, combatentes e crie hordas de monstros.</p>
                </div>

                <div className="flex items-center flex-wrap gap-2">
                  <button 
                    onClick={() => startManualCreation('player')}
                    className="flex items-center gap-2 px-4 py-2 bg-red-950/40 text-red-400 border border-red-900/40 hover:bg-red-900/30 rounded-lg text-xs font-semibold uppercase transition"
                  >
                    <UserPlus className="w-4 h-4" />
                    Novo Jogador
                  </button>
                  <button 
                    onClick={() => startManualCreation('monster')}
                    className="flex items-center gap-2 px-4 py-2 bg-[#17171a] border border-gray-800 hover:bg-gray-800 text-gray-300 rounded-lg text-xs font-semibold uppercase transition"
                  >
                    <Skull className="w-4 h-4 text-red-600" />
                    Novo Monstro Customizado
                  </button>
                  <button 
                    onClick={() => setIsImporting(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#991b1b] hover:bg-red-700 text-white rounded-lg text-xs font-semibold uppercase shadow-md shadow-red-900/20 transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    Importar Ficha com IA
                  </button>
                </div>
              </div>

              {/* TEMPLATE QUICK SPAWNER MONSTERS */}
              <div className="bg-[#121215]/80 border border-red-950/30 p-4 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Skull className="w-4 h-4 text-red-500" />
                  <h3 className="text-sm font-bold font-serif text-gray-200">Monstros Exemplo de Ordem (Invocação Rápida)</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SAMPLE_MONSTERS.map((mon, i) => (
                    <div key={i} className="bg-black/50 border border-gray-900 rounded-lg p-3 flex flex-col justify-between hover:border-red-950 transition">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs font-bold font-serif text-red-400">{mon.name}</h4>
                          <span className="text-[9px] text-gray-500 uppercase tracking-widest">{mon.className}</span>
                        </div>
                        <p className="text-[10px] text-gray-400 mt-1 line-clamp-2">{mon.notes}</p>
                        <div className="flex items-center gap-2 mt-2 text-[10px]">
                          <span className="text-gray-500">FOR: <strong className="text-red-500">{mon.attributes.forca}</strong></span>
                          <span className="text-gray-500">VIG: <strong className="text-red-500">{mon.attributes.vigor}</strong></span>
                          <span className="text-gray-500">AGI: <strong className="text-red-500">{mon.attributes.agilidade}</strong></span>
                          <span className="text-gray-500">HP: <strong className="text-red-500">{mon.status.vida.max}</strong></span>
                        </div>
                      </div>
                      <button 
                        onClick={() => spawnMonster(mon)}
                        className="mt-3 w-full py-1 bg-red-950/20 hover:bg-red-950/40 border border-red-900/30 text-red-400 hover:text-red-300 rounded text-[10px] font-semibold uppercase tracking-wide transition"
                      >
                        Invocação Rápida
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* LIST ROSTER CHIPS */}
              {characters.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center border-2 border-dashed border-red-950/20 rounded-2xl bg-[#111113]/30">
                  <FileText className="w-12 h-12 text-gray-700 mb-3" />
                  <h3 className="text-lg font-bold text-gray-400 font-serif">Sem Personagens Registrados</h3>
                  <p className="text-xs text-gray-500 max-w-md mt-1">Crie um personagem manualmente, clique nos monstros exemplo ou envie um arquivo de imagem/PDF para importar dados automaticamente via IA!</p>
                  <div className="mt-5 flex gap-2">
                    <button onClick={() => startManualCreation('player')} className="px-4 py-2 bg-red-950/40 border border-red-900/40 text-red-400 rounded-lg text-xs uppercase font-bold hover:bg-red-950/60 transition">Criar Manual</button>
                    <button onClick={() => setIsImporting(true)} className="px-4 py-2 bg-[#991b1b] text-white rounded-lg text-xs uppercase font-bold hover:bg-red-700 transition">Importar por IA</button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* CHARACTERS COLUMN */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between border-b border-gray-900 pb-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-red-500">Investigadores ({characters.filter(c => c.type === 'player').length})</h3>
                    </div>
                    {characters.filter(c => c.type === 'player').map(char => (
                      <div 
                        key={char.id}
                        onClick={() => setSelectedCharacter(char)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${selectedCharacter?.id === char.id ? 'bg-red-950/20 border-red-800' : 'bg-[#111113]/80 border-gray-900 hover:border-red-950/40'}`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-base text-white">{char.name}</h4>
                            <p className="text-xs text-gray-400">{char.className || 'Sem Classe'} • {char.specialty || 'Sem Especialidade'}</p>
                          </div>
                          <div className="flex gap-1">
                            <button 
                              onClick={(e) => { e.stopPropagation(); startEditing(char); }}
                              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                              title="Editar"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); addToCombat(char); }}
                              className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded transition"
                              title="Adicionar à Iniciativa"
                            >
                              <PlaySquare className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={(e) => handleDeleteCharacter(char.id, e)}
                              className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-950/20 rounded transition"
                              title="Excluir"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* MINI GRAPH STATS */}
                        <div className="grid grid-cols-5 gap-1.5 mt-3 text-center text-[10px]">
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">AGI</span><strong className="text-red-400">{char.attributes.agilidade}</strong></div>
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">VIG</span><strong className="text-red-400">{char.attributes.vigor}</strong></div>
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">FOR</span><strong className="text-red-400">{char.attributes.forca}</strong></div>
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">INT</span><strong className="text-red-400">{char.attributes.inteligencia}</strong></div>
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">ESP</span><strong className="text-red-400">{char.attributes.espirito}</strong></div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* MONSTERS/ENEMIES COLUMN */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between border-b border-gray-900 pb-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-widest text-red-500">Inimigos & Criaturas ({characters.filter(c => c.type === 'monster').length})</h3>
                    </div>
                    {characters.filter(c => c.type === 'monster').map(char => (
                      <div 
                        key={char.id}
                        onClick={() => setSelectedCharacter(char)}
                        className={`p-4 rounded-xl border transition-all cursor-pointer ${selectedCharacter?.id === char.id ? 'bg-red-950/20 border-red-800' : 'bg-[#111113]/80 border-gray-900 hover:border-red-950/40'}`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-bold text-base text-red-400 flex items-center gap-1.5">
                              <Skull className="w-4 h-4" />
                              {char.name}
                            </h4>
                            <p className="text-xs text-gray-400">{char.race || 'Criatura'} • HP Máx: {char.status.vida.max}</p>
                          </div>
                          <div className="flex gap-1">
                            <button 
                              onClick={(e) => { e.stopPropagation(); startEditing(char); }}
                              className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded transition"
                              title="Editar"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={(e) => { e.stopPropagation(); addToCombat(char); }}
                              className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded transition"
                              title="Adicionar à Iniciativa"
                            >
                              <PlaySquare className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={(e) => handleDeleteCharacter(char.id, e)}
                              className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-950/20 rounded transition"
                              title="Excluir"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* MINI GRAPH STATS */}
                        <div className="grid grid-cols-5 gap-1.5 mt-3 text-center text-[10px]">
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">AGI</span><strong className="text-red-400">{char.attributes.agilidade}</strong></div>
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">VIG</span><strong className="text-red-400">{char.attributes.vigor}</strong></div>
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">FOR</span><strong className="text-red-400">{char.attributes.forca}</strong></div>
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">INT</span><strong className="text-red-400">{char.attributes.inteligencia}</strong></div>
                          <div className="bg-black/40 p-1 rounded"><span className="block text-gray-500">ESP</span><strong className="text-red-400">{char.attributes.espirito}</strong></div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              )}

              {/* DETAILED MODAL SHEET PREVIEW */}
              {selectedCharacter && (
                <div className="bg-[#121215] border border-red-950/40 rounded-xl p-6 mt-4 relative">
                  <button onClick={() => setSelectedCharacter(null)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                  
                  <div className="border-b border-red-950/30 pb-4 mb-6">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${selectedCharacter.type === 'player' ? 'bg-blue-950 text-blue-400 border border-blue-900' : 'bg-red-950 text-red-400 border border-red-900'}`}>
                        {selectedCharacter.type === 'player' ? 'Jogador' : 'Inimigo'}
                      </span>
                      {selectedCharacter.className && <span className="text-[10px] bg-gray-900 border border-gray-800 text-gray-400 px-2 py-0.5 rounded">{selectedCharacter.className}</span>}
                    </div>
                    <h3 className="text-2xl font-bold font-serif text-white mt-1">{selectedCharacter.name}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Herança: {selectedCharacter.heritage || '-'} | Raça: {selectedCharacter.race || '-'} | Organização: {selectedCharacter.organization || '-'}
                    </p>
                  </div>

                  {/* ATTRIBUTES HEXAGON RENDER */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* STATS & ATTRIBUTES */}
                    <div className="bg-black/30 border border-gray-900 rounded-xl p-4">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-red-500 mb-4 border-b border-gray-900 pb-1">Atributos (Clique para Rolar)</h4>
                      <div className="flex flex-col gap-3">
                        {Object.entries(selectedCharacter.attributes).map(([attr, val]) => (
                          <div 
                            key={attr} 
                            onClick={() => handleRoll(`Atributo: ${attr}`, val as number, true)}
                            className="flex items-center justify-between p-2 rounded bg-[#17171a] border border-gray-800 hover:border-red-900/60 hover:bg-red-950/10 cursor-pointer transition"
                          >
                            <span className="text-xs uppercase text-gray-300 font-semibold">{attr}</span>
                            <div className="flex items-center gap-1">
                              <span className="text-sm font-bold text-white">{val as number}</span>
                              <Dices className="w-3 h-3 text-red-500 opacity-60" />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* STATUS BARS */}
                      <div className="mt-6 flex flex-col gap-3">
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-400">Vida</span>
                            <span className="font-semibold text-white">{selectedCharacter.status.vida.atual}/{selectedCharacter.status.vida.max}</span>
                          </div>
                          <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-gray-800">
                            <div className="bg-red-600 h-full" style={{ width: `${Math.min((selectedCharacter.status.vida.atual / selectedCharacter.status.vida.max) * 100, 100)}%` }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-400">Estamina</span>
                            <span className="font-semibold text-white">{selectedCharacter.status.estamina.atual}/{selectedCharacter.status.estamina.max}</span>
                          </div>
                          <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-gray-800">
                            <div className="bg-blue-600 h-full" style={{ width: `${Math.min((selectedCharacter.status.estamina.atual / selectedCharacter.status.estamina.max) * 100, 100)}%` }}></div>
                          </div>
                        </div>
                        {selectedCharacter.type === 'player' && (
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-gray-400">Sanidade</span>
                              <span className="font-semibold text-white">{selectedCharacter.status.sanidade.atual}/{selectedCharacter.status.sanidade.max}</span>
                            </div>
                            <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden border border-gray-800">
                              <div className="bg-purple-600 h-full" style={{ width: `${Math.min((selectedCharacter.status.sanidade.atual / selectedCharacter.status.sanidade.max) * 100, 100)}%` }}></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* PERÍCIAS (SKILLS) */}
                    <div className="bg-black/30 border border-gray-900 rounded-xl p-4 md:col-span-2">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-red-500 mb-4 border-b border-gray-900 pb-1">Perícias & Treinamentos (Clique para Rolar)</h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[300px] overflow-y-auto pr-1">
                        {(Object.values(selectedCharacter.skills) as Skill[]).map(sk => {
                          let attrVal = 0;
                          switch (sk.attribute) {
                            case 'AGI': attrVal = selectedCharacter.attributes.agilidade; break;
                            case 'VIG': attrVal = selectedCharacter.attributes.vigor; break;
                            case 'FOR': attrVal = selectedCharacter.attributes.forca; break;
                            case 'INT': attrVal = selectedCharacter.attributes.inteligencia; break;
                            case 'ESP': attrVal = selectedCharacter.attributes.espirito; break;
                          }
                          return (
                            <div 
                              key={sk.name}
                              onClick={() => handleRoll(`Perícia: ${sk.name}`, attrVal, true, sk.total)}
                              className="flex justify-between items-center p-1.5 rounded bg-[#17171a] border border-gray-800/80 hover:border-red-950 hover:bg-red-950/5 cursor-pointer transition text-[11px]"
                            >
                              <div className="overflow-hidden text-ellipsis">
                                <span className="block font-medium text-gray-200 truncate">{sk.name}</span>
                                <span className="text-[9px] text-gray-500 uppercase tracking-widest">{sk.attribute}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="font-mono font-bold text-red-400">+{sk.total}</span>
                                <Dices className="w-2.5 h-2.5 text-gray-500" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>

                  {/* TALENTS & BACKGROUND */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 border-t border-gray-900 pt-6">
                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-red-500 mb-2">Talentos, Vantagens & Ativáveis</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {selectedCharacter.talents && selectedCharacter.talents.length > 0 ? (
                          selectedCharacter.talents.map((t, idx) => (
                            <li key={idx} className="text-xs text-gray-300">{t}</li>
                          ))
                        ) : (
                          <li className="text-xs text-gray-500 italic">Nenhum talento adicional listado.</li>
                        )}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-red-500 mb-2">Anotações Paranormais & Lore</h4>
                      <p className="text-xs text-gray-400 leading-relaxed bg-[#17171a] p-3 rounded-lg border border-gray-800">
                        {selectedCharacter.notes || 'Nenhuma informação adicional foi registrada.'}
                      </p>
                    </div>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* 2. COMBAT & INITIATIVE TRACKER */}
          {activeTab === 'combat' && (
            <div className="flex flex-col gap-6">
              
              {/* COMBAT HEADER CONTROLS */}
              <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between border-b border-gray-900 pb-4">
                <div>
                  <h2 className="text-xl font-bold font-serif text-white flex items-center gap-2">
                    <Skull className="w-5 h-5 text-red-600" />
                    Quadro de Combate Ativo
                  </h2>
                  <p className="text-xs text-gray-400">Gere iniciativas automáticas, avance turnos e controle o estado físico dos combatentes.</p>
                </div>

                <div className="flex items-center flex-wrap gap-2">
                  <button 
                    onClick={rollInitiativesForCombat}
                    className="flex items-center gap-1.5 px-4 py-2 bg-red-900/60 hover:bg-red-900/80 border border-red-700 text-white rounded-lg text-xs font-semibold uppercase tracking-wide transition shadow"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Gerar Iniciativas (Rolar d20)
                  </button>
                  <button 
                    onClick={sortCombatantsByInitiative}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#17171a] border border-gray-800 hover:bg-gray-800 text-gray-300 rounded-lg text-xs font-semibold uppercase transition"
                    title="Ordenar combatentes pela rolagem de iniciativa"
                  >
                    <ArrowUpDown className="w-4 h-4 text-red-500" />
                    Ordenar por Iniciativa
                  </button>
                  <button 
                    onClick={resetCombat}
                    className="flex items-center gap-1.5 px-4 py-2 bg-[#17171a] border border-gray-800 hover:bg-gray-800 text-gray-300 rounded-lg text-xs font-semibold uppercase transition"
                  >
                    Resetar Rodadas
                  </button>
                  <button 
                    onClick={() => setCombatants([])}
                    className="flex items-center gap-1.5 px-4 py-2 bg-red-950/25 hover:bg-red-950/50 border border-red-900/20 text-red-500 rounded-lg text-xs font-semibold uppercase transition"
                  >
                    Limpar Arena
                  </button>
                </div>
              </div>

              {/* ACTIVE COMBAT STATUS CARD */}
              {combatants.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-[#121215] border border-red-950/30 rounded-xl p-4">
                  
                  {/* ROUND AND TURN PANEL */}
                  <div className="md:border-r border-red-950/20 pr-4 flex flex-col justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Combate Ativo</span>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="text-3xl font-bold font-mono text-red-500">{roundCount}</span>
                        <span className="text-xs text-gray-400 uppercase tracking-widest font-serif">Rodada</span>
                      </div>
                      <p className="text-[10px] text-gray-400 mt-2">
                        Turno do Personagem: <strong className="text-red-400">{combatants[currentTurnIndex]?.name || '-'}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 mt-4 md:mt-0">
                      <button 
                        onClick={prevTurn}
                        className="flex-1 py-2 bg-black/40 hover:bg-black/60 border border-gray-800 rounded flex justify-center items-center text-gray-300 hover:text-white transition"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={nextTurn}
                        className="flex-1 py-2 bg-[#991b1b] hover:bg-red-700 text-white rounded flex justify-center items-center shadow transition"
                      >
                        Próximo
                        <ChevronRight className="w-4 h-4 ml-1" />
                      </button>
                    </div>
                  </div>

                  {/* ACTIVE COMBATANT CENTRAL HERO PANEL */}
                  <div className="md:col-span-3 flex flex-col md:flex-row gap-4 justify-between items-stretch">
                    {combatants[currentTurnIndex] ? (
                      <div className="flex-1 bg-black/40 p-4 rounded-xl border border-red-950/30 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${combatants[currentTurnIndex].type === 'player' ? 'bg-blue-950 text-blue-400' : 'bg-red-950 text-red-400'}`}>
                              {combatants[currentTurnIndex].type === 'player' ? 'Turno do Jogador' : 'Turno do Monstro'}
                            </span>
                          </div>
                          <h3 className="text-xl font-bold font-serif text-white mt-1.5">{combatants[currentTurnIndex].name}</h3>
                          <div className="flex items-center gap-3 mt-3 text-xs">
                            <span className="text-gray-400">Iniciativa Obtida: <strong className="text-red-400 font-mono text-sm">{combatants[currentTurnIndex].initiativeRoll}</strong></span>
                            <span className="text-gray-400">Modificador: <strong className="text-gray-400 font-mono">+{combatants[currentTurnIndex].initiativeBonus}</strong></span>
                          </div>
                        </div>

                        {/* QUICK ACTIONS FOR ACTIVE TURN OWNER */}
                        <div className="flex flex-wrap gap-2 mt-4">
                          <button 
                            onClick={() => handleRoll(`Ataque: ${combatants[currentTurnIndex].name}`, '1d20 + 5')}
                            className="px-3 py-1 bg-[#1c1c22] border border-gray-800 hover:border-red-900/40 text-xs text-gray-300 rounded transition"
                          >
                            Rolar Ataque Padrão
                          </button>
                          <button 
                            onClick={() => handleRoll(`Dano de Arma: ${combatants[currentTurnIndex].name}`, '1d8 + 3')}
                            className="px-3 py-1 bg-[#1c1c22] border border-gray-800 hover:border-red-900/40 text-xs text-gray-300 rounded transition"
                          >
                            Rolar Dano (1d8+3)
                          </button>
                          <button 
                            onClick={() => updateCombatantHp(combatants[currentTurnIndex].id, -5)}
                            className="px-3 py-1 bg-red-950/20 border border-red-900/30 text-red-400 text-xs rounded transition"
                          >
                            Machucar -5 HP
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex justify-center items-center text-gray-500 italic text-xs">
                        Nenhum combatente ativo no turno.
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* BATTLEBOARD TABLE OF COMBATANTS */}
              {combatants.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-red-950/20 rounded-2xl bg-[#111113]/30">
                  <Skull className="w-12 h-12 text-gray-700 mb-3" />
                  <h3 className="text-lg font-bold text-gray-400 font-serif">A Arena está Vazia</h3>
                  <p className="text-xs text-gray-500 max-w-sm mt-1">Insira investigadores ou inimigos do seu Roster para gerenciar o combate em turnos e rastrear a integridade física deles.</p>
                  <button 
                    onClick={() => { setActiveTab('roster'); }}
                    className="mt-4 px-4 py-2 bg-red-950/40 border border-red-900/40 text-red-400 rounded-lg text-xs uppercase font-bold hover:bg-red-950/60 transition"
                  >
                    Adicionar no Roster
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 uppercase tracking-wider font-semibold border-b border-gray-900 pb-1 px-3">
                    <span>Ordem de Iniciativa</span>
                    <span>Ajustes & Status</span>
                  </div>

                  <div className="flex flex-col gap-2">
                    {combatants.map((c, idx) => {
                      const isActive = activeCombat && idx === currentTurnIndex;
                      return (
                        <div 
                          key={c.id}
                          className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 transition-all ${isActive ? 'bg-red-950/20 border-red-800 ring-1 ring-red-700 shadow-md shadow-red-900/10' : 'bg-[#111113]/80 border-gray-900'}`}
                        >
                          {/* ORDER, NAME, INITIATIVE */}
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono font-bold border ${isActive ? 'bg-red-900 border-red-600 text-white' : 'bg-black/40 border-gray-800 text-gray-400'}`}>
                              {idx + 1}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className={`font-bold font-serif text-sm ${isActive ? 'text-red-400' : 'text-white'}`}>{c.name}</h4>
                                <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded uppercase ${c.type === 'player' ? 'bg-blue-950 text-blue-400' : 'bg-red-950 text-red-400'}`}>
                                  {c.type === 'player' ? 'Player' : 'Monster'}
                                </span>
                              </div>
                              <div className="text-[10px] text-gray-500 flex items-center gap-2 mt-1">
                                <span className="flex items-center gap-1.5">
                                  Iniciativa: 
                                  <input 
                                    type="number"
                                    value={c.initiativeRoll || ''}
                                    onChange={(e) => {
                                      const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                                      updateCombatantInitiative(c.id, val);
                                    }}
                                    className="w-12 h-5 text-center bg-black/50 border border-gray-800 rounded text-[11px] text-white font-mono font-bold focus:border-red-600 focus:outline-none"
                                    placeholder="--"
                                  />
                                </span>
                                <span>Bônus: <strong className="text-gray-500 font-mono">+{c.initiativeBonus}</strong></span>
                              </div>
                            </div>
                          </div>

                          {/* STAT TRACKING / MODIFIER BARS */}
                          <div className="flex-1 flex flex-wrap items-center justify-end gap-4">
                            
                            {/* HP ADJUST */}
                            <div className="bg-black/30 p-2 rounded-lg border border-gray-800 flex items-center gap-3">
                              <div className="text-right">
                                <span className="block text-[9px] text-gray-500 font-bold uppercase">Vida (HP)</span>
                                <span className="text-xs font-mono font-bold text-red-400">{c.currentHp}/{c.maxHp}</span>
                              </div>
                              <div className="flex gap-1">
                                <button onClick={() => updateCombatantHp(c.id, -1)} className="w-6 h-6 rounded bg-red-950/30 border border-red-900/30 text-red-400 hover:bg-red-900/40 text-xs font-bold font-mono">-1</button>
                                <button onClick={() => updateCombatantHp(c.id, -5)} className="w-6 h-6 rounded bg-red-950/30 border border-red-900/30 text-red-400 hover:bg-red-900/40 text-xs font-bold font-mono">-5</button>
                                <button onClick={() => updateCombatantHp(c.id, 5)} className="w-6 h-6 rounded bg-green-950/30 border border-green-900/30 text-green-400 hover:bg-green-900/40 text-xs font-bold font-mono">+5</button>
                              </div>
                            </div>

                            {/* SANITY ADJUST (Players only) */}
                            {c.type === 'player' && (
                              <div className="bg-black/30 p-2 rounded-lg border border-gray-800 flex items-center gap-3">
                                <div className="text-right">
                                  <span className="block text-[9px] text-gray-500 font-bold uppercase">Sanidade</span>
                                  <span className="text-xs font-mono font-bold text-purple-400">{c.currentSanidade}/{c.maxSanidade}</span>
                                </div>
                                <div className="flex gap-1">
                                  <button onClick={() => updateCombatantSanity(c.id, -1)} className="w-6 h-6 rounded bg-purple-950/30 border border-purple-900/30 text-purple-400 hover:bg-purple-900/40 text-xs font-bold font-mono">-1</button>
                                  <button onClick={() => updateCombatantSanity(c.id, 1)} className="w-6 h-6 rounded bg-green-950/30 border border-green-900/30 text-green-400 hover:bg-green-900/40 text-xs font-bold font-mono">+1</button>
                                </div>
                              </div>
                            )}

                            {/* CONDITIONS TOGGLES */}
                            <div className="flex items-center gap-1">
                              {['Sangrando', 'Fraco', 'Atordoado', 'Enlouquecido'].map(cond => {
                                const active = c.conditions.includes(cond);
                                return (
                                  <button 
                                    key={cond}
                                    onClick={() => toggleCondition(c.id, cond)}
                                    className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold border transition-all ${active ? 'bg-red-900/80 border-red-600 text-white' : 'bg-black/40 border-gray-800 text-gray-500 hover:text-gray-300'}`}
                                  >
                                    {cond}
                                  </button>
                                );
                              })}
                            </div>

                            {/* DISCARD */}
                            <button 
                              onClick={() => removeFromCombat(c.id)}
                              className="p-2 text-gray-500 hover:text-red-500 rounded hover:bg-red-950/10 transition"
                              title="Remover da Iniciativa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>

                          </div>

                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

          {/* 3. DICE ROLLER TAB */}
          {activeTab === 'diceroller' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* BUILDER PANEL */}
              <div className="bg-[#121215] border border-red-950/40 rounded-xl p-5 flex flex-col gap-4">
                <h3 className="text-base font-bold font-serif text-white border-b border-red-950/30 pb-2 flex items-center gap-1.5">
                  <Dices className="w-4 h-4 text-red-500" />
                  Invocador de Dados Ocultos
                </h3>

                <div className="flex flex-col gap-2">
                  <label className="text-xs text-gray-400">Expressão do Dado Customizada</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={customExpression}
                      onChange={(e) => setCustomExpression(e.target.value)}
                      placeholder="Ex: 3d6 + 5"
                      className="flex-1 px-3 py-2 bg-black border border-gray-800 rounded-lg text-sm text-white font-mono focus:border-red-900 focus:outline-none"
                    />
                    <button 
                      onClick={() => handleRoll('Manual', customExpression)}
                      className="px-4 py-2 bg-[#991b1b] hover:bg-red-700 text-white rounded-lg text-xs font-bold uppercase transition"
                    >
                      Rolar
                    </button>
                  </div>
                  <span className="text-[10px] text-gray-500 italic">Sintaxe suportada: "2d20 + 3", "d100", "4d6 - 2"</span>
                </div>

                {/* QUICK COMPONENT SHORTCUTS */}
                <div className="border-t border-gray-900 pt-4 mt-2">
                  <span className="block text-xs font-bold text-gray-400 mb-3 uppercase tracking-wider">Atalhos de Dados Clássicos</span>
                  <div className="grid grid-cols-3 gap-2">
                    {['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'].map(d => (
                      <button 
                        key={d}
                        onClick={() => handleRoll(`Dado ${d}`, `1${d}`)}
                        className="py-2.5 bg-[#17171a] border border-gray-800 hover:border-red-900 hover:bg-red-950/10 rounded-lg text-xs font-bold text-gray-300 font-mono transition"
                      >
                        {d.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* HELP CARD */}
                <div className="bg-black/40 border border-red-950/20 p-3 rounded-lg text-xs text-gray-400 flex gap-2">
                  <Info className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                  <p className="leading-relaxed">
                    Sua escolha do sistema influencia as rolagens diretas das fichas. No sistema de <strong>Atributos em Dados (Ordem Paranormal)</strong>, clicar em um Atributo rola essa quantidade em d20s, selecionando o maior.
                  </p>
                </div>
              </div>

              {/* LOGS PANEL */}
              <div className="md:col-span-2 bg-[#121215] border border-red-950/40 rounded-xl p-5 flex flex-col">
                <div className="flex justify-between items-center border-b border-red-950/30 pb-2 mb-4">
                  <h3 className="text-base font-bold font-serif text-white">Log de Rolagens Recentes</h3>
                  <button 
                    onClick={() => setDiceLog([])}
                    className="text-xs text-gray-500 hover:text-red-400 uppercase font-semibold transition"
                  >
                    Limpar Logs
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto max-h-[350px] flex flex-col gap-2.5">
                  {diceLog.length === 0 ? (
                    <div className="h-full flex flex-col justify-center items-center text-center text-gray-600 py-12">
                      <Dices className="w-10 h-10 mb-2 opacity-30" />
                      <span className="text-xs">Nenhum dado rolado nesta sessão.</span>
                    </div>
                  ) : (
                    diceLog.map((log) => (
                      <div key={log.id} className="p-3 rounded-lg bg-black/40 border border-gray-900 flex justify-between items-center hover:border-red-950/30 transition">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-gray-500 font-mono">{log.timestamp}</span>
                            <span className="text-xs font-bold text-red-400">{log.rollName}</span>
                          </div>
                          <div className="text-xs text-gray-300 mt-1 flex items-center gap-1.5 flex-wrap">
                            <span className="text-gray-500 font-mono">{log.expression}:</span>
                            <span className="font-mono bg-[#17171a] px-1.5 py-0.5 rounded border border-gray-800 text-gray-400">
                              [{log.rolls.join(', ')}]
                            </span>
                            {log.modifier !== 0 && <span className="text-gray-500">Mod: {log.modifier > 0 ? `+${log.modifier}` : log.modifier}</span>}
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs text-gray-500 block uppercase">Total</span>
                          <span className="text-xl font-bold font-mono text-white tracking-tight">{log.total}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          )}

        </main>

        {/* SIDEBAR COMPONENT PANEL (Log persistent and direct control) */}
        <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-red-950/30 bg-[#0f0f11] p-6 flex flex-col gap-6">
          
          {/* PERSISTENT DICE LOG SHORTCUT */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-red-500">Acesso Rápido</h3>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => handleRoll('Quick d20', '1d20')}
                className="py-2 bg-black/40 hover:bg-red-950/10 border border-gray-800 hover:border-red-950 text-xs font-mono font-bold text-gray-300 rounded flex items-center justify-center gap-1.5 transition"
              >
                <Dices className="w-3.5 h-3.5 text-red-500" />
                ROLAR D20
              </button>
              <button 
                onClick={() => handleRoll('Quick d6', '1d6')}
                className="py-2 bg-black/40 hover:bg-red-950/10 border border-gray-800 hover:border-red-950 text-xs font-mono font-bold text-gray-300 rounded flex items-center justify-center gap-1.5 transition"
              >
                <Dices className="w-3.5 h-3.5 text-red-500" />
                ROLAR D6
              </button>
            </div>
          </div>

          {/* PERSISTENT ACTIVE ROLL POPUP IN SIDEBAR */}
          {activeRollResult && (
            <div className="bg-red-950/15 border border-red-900/40 p-4 rounded-xl flex flex-col gap-2 animate-fade-in relative">
              <button onClick={() => setActiveRollResult(null)} className="absolute top-2 right-2 text-red-500 hover:text-red-400">
                <X className="w-4 h-4" />
              </button>
              <span className="text-[9px] uppercase font-bold text-red-500 tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-red-500 animate-pulse" />
                Rolagem Ativa
              </span>
              <div>
                <h4 className="text-xs font-bold text-white font-serif">{activeRollResult.rollName}</h4>
                <div className="flex items-baseline gap-1.5 mt-2">
                  <span className="text-3xl font-extrabold font-mono text-white">{activeRollResult.total}</span>
                  <span className="text-[10px] text-gray-400 font-mono">({activeRollResult.expression})</span>
                </div>
                <div className="text-[10px] text-gray-400 mt-2 bg-black/40 p-1.5 rounded font-mono border border-gray-900">
                  Valores obtidos: [{activeRollResult.rolls.join(', ')}]
                </div>
              </div>
            </div>
          )}

          {/* RECENT HISTORIC (MINIFIED FOR SIDEBAR) */}
          <div className="flex-1 flex flex-col gap-3 min-h-[200px]">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-red-500 border-b border-gray-900 pb-1">Sessão Ativa</h3>
            <div className="flex-1 overflow-y-auto max-h-[300px] flex flex-col gap-2">
              <div className="bg-black/20 p-3 rounded-lg border border-gray-900">
                <span className="text-[10px] text-gray-500 font-bold block uppercase">Total de Personagens</span>
                <span className="text-xl font-bold font-mono text-white">{characters.length}</span>
              </div>
              <div className="bg-black/20 p-3 rounded-lg border border-gray-900">
                <span className="text-[10px] text-gray-500 font-bold block uppercase">Sendo Combatidos</span>
                <span className="text-xl font-bold font-mono text-white">{combatants.length}</span>
              </div>
              <div className="bg-black/20 p-3 rounded-lg border border-gray-900">
                <span className="text-[10px] text-gray-500 font-bold block uppercase">Modo de Jogo</span>
                <span className="text-xs text-red-400 font-bold mt-0.5 block">{diceSystem === 'ordem' ? 'Atributo em Dados (OP)' : 'd20 + Atributo / Modificador'}</span>
              </div>
            </div>
          </div>

        </aside>

      </div>

      {/* FOOTER COLOFON */}
      <footer className="border-t border-red-950/20 bg-black/50 py-4 text-center text-[10px] text-gray-600">
        Fichas e Iniciativa RPG • Desenvolvido com IA do Google Gemini • Mestre Sobrenatural Online
      </footer>

      {/* --- DIALOG MODALS --- */}

      {/* 1. MANUAL CREATION / EDIT DIALOG */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#121215] border border-red-950 max-w-lg w-full rounded-2xl p-6 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsCreating(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-lg font-bold font-serif text-white border-b border-red-950/30 pb-2">
              {editingCharId ? 'Editar Personagem' : 'Novo Personagem RPG'}
            </h3>

            {/* FORM FIELD INPUTS */}
            <div className="flex flex-col gap-3">
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block uppercase font-bold">Tipo de Personagem</label>
                  <select 
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as 'player' | 'monster')}
                    className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs focus:border-red-900 focus:outline-none"
                  >
                    <option value="player">Investigador (Jogador)</option>
                    <option value="monster">Monstro / Inimigo</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block uppercase font-bold">Nome do Agente</label>
                  <input 
                    type="text" 
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Nome Completo"
                    className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs focus:border-red-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block uppercase font-bold">Herança / Origem</label>
                  <input 
                    type="text" 
                    value={formHeritage}
                    onChange={(e) => setFormHeritage(e.target.value)}
                    placeholder="Arrependido, etc"
                    className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs focus:border-red-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block uppercase font-bold">Classe</label>
                  <input 
                    type="text" 
                    value={formClass}
                    onChange={(e) => setFormClass(e.target.value)}
                    placeholder="Combate, Ocultista"
                    className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs focus:border-red-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block uppercase font-bold">Especialidade</label>
                  <input 
                    type="text" 
                    value={formSpecialty}
                    onChange={(e) => setFormSpecialty(e.target.value)}
                    placeholder="Adepto, Infiltrador"
                    className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs focus:border-red-900 focus:outline-none"
                  />
                </div>
              </div>

              {/* ATTRIBUTES FOR MANUAL CREATOR */}
              <div className="border-t border-gray-900 pt-3">
                <span className="block text-[10px] text-red-500 uppercase font-extrabold tracking-widest mb-2">Atributos Primários</span>
                <div className="grid grid-cols-5 gap-2 text-center">
                  {['agilidade', 'vigor', 'forca', 'inteligencia', 'espirito'].map(attr => (
                    <div key={attr} className="bg-black/40 p-2 rounded-lg border border-gray-800">
                      <span className="block text-[9px] uppercase text-gray-500 font-bold">{attr.substring(0, 3)}</span>
                      <input 
                        type="number" 
                        value={(formAttributes as any)[attr]}
                        onChange={(e) => setFormAttributes({ ...formAttributes, [attr]: parseInt(e.target.value, 10) || 0 })}
                        className="w-full mt-1 bg-transparent text-center font-bold font-mono text-sm focus:outline-none text-white"
                        min="-1"
                        max="10"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* INTEGRAL VITAL HEALTH VALUES */}
              <div className="border-t border-gray-900 pt-3 grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] text-gray-400 block uppercase font-bold">Vida Máxima</label>
                  <input 
                    type="number" 
                    value={formStatus.vida}
                    onChange={(e) => setFormStatus({ ...formStatus, vida: parseInt(e.target.value, 10) || 0 })}
                    className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs font-mono font-bold focus:border-red-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block uppercase font-bold">Estamina Máxima</label>
                  <input 
                    type="number" 
                    value={formStatus.estamina}
                    onChange={(e) => setFormStatus({ ...formStatus, estamina: parseInt(e.target.value, 10) || 0 })}
                    className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs font-mono font-bold focus:border-red-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 block uppercase font-bold">Sanidade Máxima</label>
                  <input 
                    type="number" 
                    value={formStatus.sanidade}
                    disabled={formType === 'monster'}
                    onChange={(e) => setFormStatus({ ...formStatus, sanidade: parseInt(e.target.value, 10) || 0 })}
                    className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs font-mono font-bold focus:border-red-900 focus:outline-none disabled:opacity-30"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-gray-400 block uppercase font-bold">Anotações / Lore do Combatente</label>
                <textarea 
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="Descreva fraquezas, rituais possuídos, armas carregadas..."
                  className="w-full mt-1 px-3 py-1.5 bg-black border border-gray-800 rounded-lg text-xs focus:border-red-900 focus:outline-none h-16 resize-none text-white"
                />
              </div>

            </div>

            <div className="flex gap-2 justify-end mt-4">
              <button 
                onClick={() => setIsCreating(false)} 
                className="px-4 py-2 bg-black/50 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg text-xs font-bold uppercase transition"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveCharacter} 
                className="px-4 py-2 bg-[#991b1b] hover:bg-red-700 text-white rounded-lg text-xs font-bold uppercase transition"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. FILE IMPORT AI DIALOG */}
      {isImporting && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50">
          <div className="bg-[#121215] border border-red-950 max-w-md w-full rounded-2xl p-6 relative flex flex-col gap-4 text-center">
            <button onClick={() => setIsImporting(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
            
            <h3 className="text-lg font-bold font-serif text-white">Importador de Ficha com IA</h3>
            <p className="text-xs text-gray-400">
              Arraste a foto da ficha do jogador ou envie um arquivo em formato JPEG, PNG ou PDF. Nossa IA do Gemini preencherá todos os dados do jogador de forma automática para você!
            </p>

            {/* ERROR INDICATOR */}
            {importError && (
              <div className="bg-red-950/30 border border-red-900/60 p-3 rounded-xl text-xs text-red-400 flex items-center gap-2 text-left">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p>{importError}</p>
              </div>
            )}

            {/* DRAG AND DROP BOX */}
            {!isLoadingImport ? (
              <div 
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 cursor-pointer flex flex-col items-center justify-center transition ${dragActive ? 'bg-red-950/15 border-red-700' : 'border-red-950/40 hover:border-red-900/60 bg-black/30'}`}
              >
                <Upload className="w-10 h-10 text-red-600 mb-2" />
                <span className="text-xs font-bold text-gray-200">Arraste a Ficha aqui</span>
                <span className="text-[10px] text-gray-500 mt-1">ou clique para selecionar arquivo</span>
                <input 
                  type="file" 
                  ref={fileInputRef}
                  onChange={handleFileSelect} 
                  accept="image/png, image/jpeg, image/jpg, application/pdf" 
                  className="hidden" 
                />
              </div>
            ) : (
              /* LOADING PULSE STATE */
              <div className="py-10 flex flex-col items-center justify-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-red-950 border-t-red-600 animate-spin"></div>
                  <Sparkles className="w-6 h-6 text-red-500 absolute top-5 left-5 animate-pulse" />
                </div>
                <div className="text-xs">
                  <span className="font-bold text-red-500 block uppercase tracking-wider">Análise de IA em Progresso</span>
                  <span className="text-gray-400 mt-1 block italic">{loadingQuote}</span>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 text-xs">
              <button 
                onClick={() => setIsImporting(false)} 
                className="px-4 py-2 bg-black/40 border border-gray-800 text-gray-400 rounded-lg hover:bg-gray-800 transition"
                disabled={isLoadingImport}
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. CONFIRM IMPORT PREVIEW MODAL */}
      {pendingImport && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-[#121215] border border-red-950 max-w-lg w-full rounded-2xl p-6 relative flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold font-serif text-white flex items-center gap-1.5 border-b border-red-950/30 pb-2">
              <CheckSquare className="w-5 h-5 text-green-500" />
              Revisar Importação por IA
            </h3>
            
            <p className="text-xs text-gray-400">
              A IA leu a sua ficha com sucesso! Veja as informações principais mapeadas e confirme a inserção em seu Roster de jogo.
            </p>

            <div className="flex flex-col gap-3 text-xs">
              <div className="bg-black/30 p-3 rounded-lg border border-gray-900 flex flex-col gap-2">
                <div>
                  <span className="text-gray-500 block">Nome Extratado</span>
                  <strong className="text-sm text-white">{pendingImport.name || 'Agente Desconhecido'}</strong>
                </div>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  <div>
                    <span className="text-gray-500 block">Origem/Herança</span>
                    <span className="text-white">{pendingImport.heritage || 'Não identificado'}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Classe / Elemento</span>
                    <span className="text-white">{pendingImport.className || 'Não identificado'}</span>
                  </div>
                </div>
              </div>

              {/* ATTRIBUTES LIST EXTRACTED */}
              <div>
                <span className="text-[10px] text-gray-400 block uppercase font-bold mb-1.5">Atributos Mapeados</span>
                <div className="grid grid-cols-5 gap-2 text-center">
                  <div className="bg-black/40 p-2 rounded border border-gray-900"><span className="block text-[9px] text-gray-500">AGI</span><strong className="text-white">{pendingImport.attributes?.agilidade ?? 1}</strong></div>
                  <div className="bg-black/40 p-2 rounded border border-gray-900"><span className="block text-[9px] text-gray-500">VIG</span><strong className="text-white">{pendingImport.attributes?.vigor ?? 1}</strong></div>
                  <div className="bg-black/40 p-2 rounded border border-gray-900"><span className="block text-[9px] text-gray-500">FOR</span><strong className="text-white">{pendingImport.attributes?.forca ?? 1}</strong></div>
                  <div className="bg-black/40 p-2 rounded border border-gray-900"><span className="block text-[9px] text-gray-500">INT</span><strong className="text-white">{pendingImport.attributes?.inteligencia ?? 1}</strong></div>
                  <div className="bg-black/40 p-2 rounded border border-gray-900"><span className="block text-[9px] text-gray-500">ESP</span><strong className="text-white">{pendingImport.attributes?.espirito ?? 1}</strong></div>
                </div>
              </div>

              {/* SKILLS DETECTED CHIPS */}
              <div>
                <span className="text-[10px] text-gray-400 block uppercase font-bold mb-1">Algumas Perícias Mapeadas ({pendingImport.skills?.length || 0})</span>
                <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-auto bg-black/20 p-2 rounded border border-gray-900">
                  {pendingImport.skills && pendingImport.skills.length > 0 ? (
                    pendingImport.skills.map((sk: any, idx: number) => (
                      <span key={idx} className="bg-gray-900 text-gray-300 text-[10px] px-2 py-0.5 rounded-full border border-gray-800">
                        {sk.name}: <strong className="text-red-400 font-mono">+{sk.total}</strong>
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 italic">Nenhuma perícia identificada ou listada explicitamente.</span>
                  )}
                </div>
              </div>

            </div>

            <div className="flex justify-end gap-2 mt-4 text-xs">
              <button 
                onClick={() => setPendingImport(null)}
                className="px-4 py-2 bg-black/50 border border-gray-800 hover:bg-gray-800 text-gray-400 hover:text-white rounded-lg font-bold uppercase transition"
              >
                Descartar
              </button>
              <button 
                onClick={confirmImport}
                className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold uppercase transition"
              >
                Confirmar & Adicionar Investigador
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
