import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const PORT = 3000;
const app = express();

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Shared Gemini Client
let ai: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment variables!");
    }
    ai = new GoogleGenAI({
      apiKey: key || "",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Import RPG Sheet using Gemini AI
app.post("/api/import-sheet", async (req, res) => {
  try {
    const { fileData, mimeType } = req.body;
    if (!fileData || !mimeType) {
      return res.status(400).json({ error: "Parâmetros 'fileData' (base64) e 'mimeType' são obrigatórios." });
    }

    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      return res.status(500).json({ 
        error: "O serviço de IA do Gemini não está configurado. Por favor, adicione seu GEMINI_API_KEY no painel 'Settings > Secrets'." 
      });
    }

    const client = getGeminiClient();

    const imagePart = {
      inlineData: {
        mimeType,
        data: fileData,
      },
    };

    const promptText = `
Você é um mestre e especialista em sistemas de RPG (especialmente Ordem Paranormal e sistemas de horror modernos baseados em d20). 
Sua tarefa é analisar a imagem ou PDF da ficha de personagem enviada e extrair TODAS as informações relevantes, preenchendo o schema JSON fornecido.

Por favor, faça o seguinte mapeamento cuidadoso:
1. Mapeie os atributos principais (Agilidade, Vigor, Espírito, Inteligência, Força).
2. Extraia os Status de Vida (HP), Estamina, Sanidade e Mana (se houver), incluindo os valores Atuais, Máximos e Temporários.
3. Extraia as Perícias (skills) com seus valores (total, atual, bônus, temp) e atributo correspondente. Algumas perícias podem ter valores negativos ou positivos, capture com precisão. Mapeie perfeitamente os nomes em português das perícias (Ex: Luta, Iniciativa, Percepção, etc).
4. Mapeie outras informações como: Nome, Idade, Herança, Organização, Raça, Gênero, Classe, Especialidade, Sorte, Dinheiro, Movimento, Afinidade, Aura (Força, Cor, Tipo), Vantagens/Talentos (como "Close combat", "Esperança", "Redenção"), Itens do Inventário e Histórico/História.
5. Se algum valor não estiver presente ou for nulo/vazio, use valores padrão ou nulos.

Retorne obrigatoriamente um JSON que se adapte ao schema de resposta definido.
`;

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [imagePart, { text: promptText }],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Nome do personagem" },
            age: { type: Type.STRING, description: "Idade" },
            heritage: { type: Type.STRING, description: "Herança ou Origem do personagem" },
            organization: { type: Type.STRING, description: "Organização" },
            race: { type: Type.STRING, description: "Raça" },
            gender: { type: Type.STRING, description: "Gênero" },
            className: { type: Type.STRING, description: "Classe do personagem" },
            specialty: { type: Type.STRING, description: "Especialidade" },
            attributes: {
              type: Type.OBJECT,
              properties: {
                agilidade: { type: Type.INTEGER },
                vigor: { type: Type.INTEGER },
                espirito: { type: Type.INTEGER },
                inteligencia: { type: Type.INTEGER },
                forca: { type: Type.INTEGER },
              },
              required: ["agilidade", "vigor", "espirito", "inteligencia", "forca"],
            },
            status: {
              type: Type.OBJECT,
              properties: {
                vida: {
                  type: Type.OBJECT,
                  properties: {
                    atual: { type: Type.INTEGER },
                    max: { type: Type.INTEGER },
                    temp: { type: Type.INTEGER },
                  },
                  required: ["atual", "max", "temp"],
                },
                estamina: {
                  type: Type.OBJECT,
                  properties: {
                    atual: { type: Type.INTEGER },
                    max: { type: Type.INTEGER },
                    temp: { type: Type.INTEGER },
                  },
                  required: ["atual", "max", "temp"],
                },
                sanidade: {
                  type: Type.OBJECT,
                  properties: {
                    atual: { type: Type.INTEGER },
                    max: { type: Type.INTEGER },
                    temp: { type: Type.INTEGER },
                  },
                  required: ["atual", "max", "temp"],
                },
                mana: {
                  type: Type.OBJECT,
                  properties: {
                    atual: { type: Type.INTEGER },
                    max: { type: Type.INTEGER },
                    temp: { type: Type.INTEGER },
                  },
                },
              },
              required: ["vida", "estamina", "sanidade"],
            },
            fixedStatus: {
              type: Type.OBJECT,
              properties: {
                sorte: { type: Type.INTEGER },
                dinheiro: { type: Type.STRING },
                movimento: { type: Type.STRING },
                afinidade: { type: Type.STRING },
              },
            },
            aura: {
              type: Type.OBJECT,
              properties: {
                forca: { type: Type.INTEGER },
                cor: { type: Type.STRING },
                tipo: { type: Type.STRING },
              },
            },
            skills: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  atual: { type: Type.INTEGER },
                  temp: { type: Type.INTEGER },
                  bonus: { type: Type.INTEGER },
                  total: { type: Type.INTEGER },
                },
                required: ["name", "total"],
              },
            },
            talents: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            inventory: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            notes: { type: Type.STRING },
          },
          required: ["name", "attributes", "status", "skills"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Resposta vazia da API do Gemini.");
    }

    const characterData = JSON.parse(resultText);
    res.json(characterData);
  } catch (error: any) {
    console.error("Erro ao importar ficha:", error);
    res.status(500).json({ error: error.message || "Erro interno ao processar a ficha com IA." });
  }
});

// Setup Vite Dev server middleware or Production Static folder serving
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

setupServer();
