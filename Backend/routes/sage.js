import express from "express";
import fetch from "node-fetch";

const router = express.Router();

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

function sanitizeHistory(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter(
      (msg) =>
        msg &&
        (msg.role === "user" || msg.role === "assistant") &&
        typeof msg.content === "string"
    )
    .slice(-12)
    .map((msg) => ({ role: msg.role, content: msg.content }));
}

router.post("/chat", async (req, res) => {
  try {
    if (!GROQ_API_KEY) {
      return res.status(500).json({ error: "GROQ_API_KEY is not set." });
    }

    const message = String(req.body?.message || "").trim();
    const history = sanitizeHistory(req.body?.history);

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [
            {
              role: "system",
              content:
                "You are Sage, a helpful botanical assistant for a plant learning app. Keep answers concise and avoid medical advice.",
            },
            ...history,
            { role: "user", content: message },
          ],
          max_tokens: 1024,
          temperature: 0.6,
        }),
      }
    );

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`Groq request failed: ${response.status} ${text}`);
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content;
    if (!reply || typeof reply !== "string") {
      throw new Error("Groq returned empty response.");
    }

    return res.json({ reply });
  } catch (err) {
    console.error("Sage chat error:", err);
    return res.status(500).json({ error: "Failed to generate response." });
  }
});

export default router;
