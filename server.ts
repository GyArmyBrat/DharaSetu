import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini client on the server
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API endpoint for Google Search Grounding Chat (using gemini-3.5-flash with search tool)
  app.post("/api/gemini/grounded-chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      // Format chat history for @google/genai if provided
      const contents = [];
      if (history && Array.isArray(history)) {
        for (const h of history) {
          contents.push({
            role: h.role, // 'user' or 'model'
            parts: [{ text: h.text }]
          });
        }
      }
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contents,
        config: {
          tools: [{ googleSearch: {} }]
        }
      });

      const text = response.text || '';
      const groundingMetadata = response.candidates?.[0]?.groundingMetadata || null;

      res.json({ text, groundingMetadata });
    } catch (error: any) {
      console.error("Error in grounded-chat:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // API endpoint for low-latency chat (using gemini-3.1-flash-lite)
  app.post("/api/gemini/fast-chat", async (req, res) => {
    try {
      const { message, history } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required" });
      }

      const contents = [];
      if (history && Array.isArray(history)) {
        for (const h of history) {
          contents.push({
            role: h.role,
            parts: [{ text: h.text }]
          });
        }
      }
      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: contents
      });

      res.json({ text: response.text || '' });
    } catch (error: any) {
      console.error("Error in fast-chat:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // API endpoint for complex land-deed auditing (using gemini-3.1-pro-preview as specified)
  app.post("/api/gemini/analyze-document", async (req, res) => {
    try {
      const { documentText, propertyDetails } = req.body;
      if (!documentText) {
        return res.status(400).json({ error: "Document text is required" });
      }

      const prompt = `You are an expert Indian revenue inspector and land-deed auditor. 
Analyze the following land transfer/deed document text and compare it with the registered property records in our secure blockchain system.

Property Registry Details:
${JSON.stringify(propertyDetails, null, 2)}

Submitted Deed/Document Text:
"${documentText}"

Perform these checks:
1. Owner mismatch: Is the seller in the deed the same as the current registered owner of the plot?
2. Survey/Khasra/Khata No matches: Do the numbers in the deed match the registered property plot?
3. Stamp Duty check: Is the paid/calculated stamp duty correct (typically ~5-7% of property sale price)?
4. Active disputes: Remind the user about any registered court litigations/stays.
5. Overall Cryptographic Validity & Recommended Actions: Recommend whether to approve or reject the mutation based on these checks.

Output your audit report as clean markdown. Keep your tone neutral, professional, and clear.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-pro-preview',
        contents: prompt
      });

      res.json({ text: response.text || '' });
    } catch (error: any) {
      console.error("Error in analyze-document:", error);
      res.status(500).json({ error: error.message || "Internal server error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
