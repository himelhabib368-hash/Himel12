import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(cors()); // For production, restrict this to your app's trusted origins.
app.use(express.json({ limit: "2mb" }));

const PORT = process.env.PORT || 8787;
const API_KEY = process.env.GEMINI_API_KEY;
const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

app.get("/health", (_req, res) => res.json({ ok: true, app: "HIMEL AI" }));

app.post("/api/chat", async (req, res) => {
  try {
    if (!API_KEY) return res.status(503).json({ error: "Server AI key is not configured." });
    const { messages } = req.body ?? {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages must be a non-empty array." });
    }

    // Keep only valid user/assistant turns and cap context size for a starter app.
    const contents = messages.slice(-20).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: String(m.content ?? "").slice(0, 12000) }]
    })).filter((m) => m.parts[0].text.trim());

    if (!contents.length) return res.status(400).json({ error: "No message content provided." });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text:
              "You are HIMEL AI, a helpful, honest and capable assistant. " +
              "Reply in the user's language, including Bengali when appropriate. " +
              "Explain clearly, ask concise clarifying questions when needed, " +
              "and never claim to have performed actions you did not perform."
            }]
          },
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "AI provider request failed."
      });
    }
    const answer = data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "").join("").trim();
    if (!answer) return res.status(502).json({ error: "The AI returned an empty response." });
    res.json({ answer });
  } catch (err) {
    console.error("chat error:", err);
    res.status(500).json({ error: "Unexpected server error." });
  }
});

app.listen(PORT, () => console.log(`HIMEL AI backend listening on ${PORT}`));
