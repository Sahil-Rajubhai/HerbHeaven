import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import fetch from "node-fetch";
import { EdgeTTS, Constants } from "@andresaya/edge-tts";

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PLANT_JSON_PATH = path.resolve(
  __dirname,
  "../../Frontend/public/plant.json"
);

const AUDIO_ROOT_DIR = path.resolve(__dirname, "../audio");
const AUDIO_DIR = path.join(AUDIO_ROOT_DIR, "plant-narrations");

const GROQ_API_KEY = process.env.GROQ_API_KEY;

const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

// Avoid loading a huge JSON file on every request.
let plantIndexCache = null;
let plantIndexLoadedAt = 0;
const PLANT_CACHE_TTL_MS = 60_000;

// Prevent concurrent generations for the same plant+language.
const inFlight = new Map();

function ensureDirs() {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

function safeTrim(value) {
  return typeof value === "string" ? value.trim() : "";
}

function pickFirstNonEmpty(arr) {
  if (!Array.isArray(arr)) return "";
  for (const item of arr) {
    const s = typeof item === "string" ? item.trim() : "";
    if (s) return s;
  }
  return "";
}

function takeStrings(arr, limit) {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((x) => typeof x === "string" && x.trim().length > 0)
    .slice(0, limit)
    .map((x) => x.trim());
}

function loadPlantIndex() {
  const now = Date.now();
  if (
    plantIndexCache &&
    now - plantIndexLoadedAt < PLANT_CACHE_TTL_MS &&
    Array.isArray(plantIndexCache?.plants)
  ) {
    return plantIndexCache;
  }

  const raw = fs.readFileSync(PLANT_JSON_PATH, "utf-8");
  const parsed = JSON.parse(raw);
  plantIndexCache = parsed;
  plantIndexLoadedAt = now;
  return parsed;
}

function findPlantById(plantId) {
  const data = loadPlantIndex();
  const plants = Array.isArray(data?.plants) ? data.plants : [];
  return plants.find((p) => String(p.plant_id) === String(plantId));
}

function getVoiceForLang(lang) {
  if (lang === "hi") return "hi-IN-SwaraNeural";
  return "en-IN-NeerjaNeural";
}

function buildPromptText(plant, lang) {
  const targetLang = lang === "hi" ? "hi" : "en";

  const name =
    targetLang === "hi"
      ? pickFirstNonEmpty(plant?.common_names_hi)
      : pickFirstNonEmpty(plant?.common_names) || plant?.scientific_name;

  const commonScientific = safeTrim(plant?.scientific_name);
  const family = safeTrim(plant?.family);
  const genus = safeTrim(plant?.genus);

  const description =
    targetLang === "hi"
      ? plant?.description?.size_hi || plant?.description?.size
      : plant?.description?.size;

  const habitat =
    targetLang === "hi"
      ? plant?.habitat_distribution
      : plant?.habitat_distribution;

  const habitatText =
    targetLang === "hi"
      ? {
          native_region: habitat?.native_region_hi || habitat?.native_region,
          preferred_climate:
            habitat?.preferred_climate_hi || habitat?.preferred_climate,
          soil_requirements:
            habitat?.soil_requirements_hi || habitat?.soil_requirements,
          sunlight_needs: habitat?.sunlight_needs_hi || habitat?.sunlight_needs,
        }
      : {
          native_region: habitat?.native_region,
          preferred_climate: habitat?.preferred_climate,
          soil_requirements: habitat?.soil_requirements,
          sunlight_needs: habitat?.sunlight_needs,
        };

  const medicinal = plant?.medicinal_uses || {};
  const medicinalText =
    targetLang === "hi"
      ? {
          part_used: medicinal?.part_used_hi || medicinal?.part_used,
          therapeutic_properties: takeStrings(
            medicinal?.therapeutic_properties_hi,
            6
          ),
          applications_in_ayush: {
            ayurveda: medicinal?.applications_in_ayush?.ayurveda_hi,
            unani: medicinal?.applications_in_ayush?.unani_hi,
            siddha: medicinal?.applications_in_ayush?.siddha_hi,
          },
        }
      : {
          part_used: medicinal?.part_used,
          therapeutic_properties: takeStrings(
            medicinal?.therapeutic_properties,
            6
          ),
          applications_in_ayush: {
            ayurveda: medicinal?.applications_in_ayush?.ayurveda,
            unani: medicinal?.applications_in_ayush?.unani,
            siddha: medicinal?.applications_in_ayush?.siddha,
          },
        };

  const phyto = plant?.phytochemistry || {};
  const phytoText =
    targetLang === "hi"
      ? {
          active_compounds: takeStrings(phyto?.active_compounds_hi, 8),
          health_benefits: takeStrings(phyto?.health_benefits_hi, 6),
          dosage_forms: takeStrings(phyto?.dosage_forms_hi, 6),
        }
      : {
          active_compounds: takeStrings(phyto?.active_compounds, 8),
          health_benefits: takeStrings(phyto?.health_benefits, 6),
          dosage_forms: takeStrings(phyto?.dosage_forms, 6),
        };

  return {
    lang: targetLang,
    name: safeTrim(name) || safeTrim(commonScientific),
    scientific_name: commonScientific,
    family,
    genus,
    description,
    habitat_distribution: habitatText,
    medicinal_uses: medicinalText,
    phytochemistry: phytoText,
  };
}

function normalizeWikiTitle(value) {
  const cleaned = typeof value === "string" ? value.trim() : "";
  if (!cleaned) return "";
  return cleaned.replace(/\s+/g, " ");
}

async function fetchWikipediaSummary(title) {
  const safeTitle = normalizeWikiTitle(title);
  if (!safeTitle) return "";

  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
    safeTitle
  )}`;

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "plant-chat/1.0" },
    });
    if (!response.ok) return "";
    const data = await response.json();
    const extract = typeof data?.extract === "string" ? data.extract : "";
    return extract.slice(0, 1200);
  } catch (err) {
    console.warn("Wikipedia summary fetch failed:", err?.message || err);
    return "";
  }
}

function buildChatSystemPrompt(plantText, wikiSummary, lang) {
  const langName = lang === "hi" ? "Hindi" : "English";
  const externalInfo = wikiSummary
    ? `External reference (Wikipedia summary):\n${wikiSummary}`
    : "External reference (Wikipedia summary): Not available.";

  return [
    "You are a helpful botanical assistant for a plant learning app.",
    `Respond in ${langName}.`,
    "Use the plant JSON and external reference to answer questions.",
    "If a detail is unknown, say you are not sure.",
    "Avoid providing medical advice or dosage guidance.",
    "Keep answers concise unless the user asks for more detail.",
    "",
    "Plant JSON:",
    JSON.stringify(plantText),
    "",
    externalInfo,
  ].join("\n");
}

async function generateNarrationScript(plant, lang) {
  if (!GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY is not set.");
  }
  const plantText = buildPromptText(plant, lang);

  const langName = lang === "hi" ? "Hindi (Devanagari)" : "English";

  const systemPrompt =
    "You are a friendly, calm narrator for a plant learning app. Produce spoken narration text that is easy to understand.";

  const userPrompt = `
Language: ${langName}

Write a single narration script (approx. 45-60 seconds) based on the plant information below.

Rules:
- Output ONLY plain text (no markdown, no headings, no bullet points, no quotes).
- Do NOT add any prefatory/meta line like "Here is...", "Here's...", "Narration script:", or "Sure".
- Use short sentences and a calm educational tone.
- Mention the plant name and scientific name at the start.
- Include: size, habitat (native region/climate), medicinal uses (AYUSH style) and key active compounds.
- End with a brief non-alarming disclaimer: "This is general educational information, not medical advice."

Plant info (JSON):
${JSON.stringify(plantText)}
`.trim();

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
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        max_tokens: 420,
        temperature: 0.6,
      }),
    }
  );

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Groq request failed: ${response.status} ${text}`);
  }

  const data = await response.json();
  const script = data?.choices?.[0]?.message?.content;
  if (!script || typeof script !== "string") {
    throw new Error("Groq returned empty narration script.");
  }

  // Clean common LLM prefatory lines so playback starts directly with plant info.
  const lines = script
    .trim()
    .replace(/\s+\n/g, "\n")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  while (lines.length > 0) {
    const first = lines[0].toLowerCase();
    const isMetaLead =
      first.startsWith("here is") ||
      first.startsWith("here's") ||
      first.startsWith("heres") ||
      first.startsWith("narration script") ||
      first.startsWith("script:") ||
      first.startsWith("sure") ||
      first.startsWith("certainly");
    if (!isMetaLead) break;
    lines.shift();
  }

  return lines.join("\n").trim();
}

router.get("/:plantId/audio", async (req, res) => {
  try {
    const { plantId } = req.params;
    const lang =
      String(req.query.lang || "en").toLowerCase() === "hi" ? "hi" : "en";

    ensureDirs();

    const audioFileName = `${plantId}_${lang}.mp3`;
    const audioPath = path.join(AUDIO_DIR, audioFileName);
    const scriptPath = audioPath.replace(/\.mp3$/, ".txt");

    if (fs.existsSync(audioPath)) {
      res.setHeader("Content-Type", "audio/mpeg");
      // Since we cache by filename, it's effectively immutable.
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      return res.sendFile(audioPath);
    }

    const voiceKey = `${plantId}_${lang}`;
    const pending =
      inFlight.get(voiceKey) ||
      (async () => {
        if (fs.existsSync(audioPath)) return audioPath;

        const plant = findPlantById(plantId);
        if (!plant) {
          const err = new Error("Plant not found.");
          err.statusCode = 404;
          throw err;
        }

        const voiceName = getVoiceForLang(lang);
        const existingScript = fs.existsSync(scriptPath)
          ? await fs.promises.readFile(scriptPath, "utf-8")
          : null;

        let scriptText = existingScript;
        if (!scriptText) {
          scriptText = await generateNarrationScript(plant, lang);
          await fs.promises.writeFile(scriptPath, scriptText, "utf-8");
        }

        const tts = new EdgeTTS();
        await tts.synthesize(scriptText, voiceName, {
          outputFormat: Constants.OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3,
          rate: "0%",
          volume: "95%",
        });
        await tts.toFile(audioPath.replace(/\.mp3$/i, ""));

        return audioPath;
      })();

    inFlight.set(voiceKey, pending);
    let finalAudioPath;
    try {
      finalAudioPath = await pending;
    } finally {
      inFlight.delete(voiceKey);
    }

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    return res.sendFile(finalAudioPath);
  } catch (err) {
    const status = err?.statusCode || 500;
    console.error("Plant audio error:", err);
    return res.status(status).json({
      error: err?.message || "Failed to generate plant audio.",
    });
  }
});

router.post("/:plantId/chat", async (req, res) => {
  try {
    if (!GROQ_API_KEY) {
      return res.status(500).json({ error: "GROQ_API_KEY is not set." });
    }
    const { plantId } = req.params;
    const message = String(req.body?.message || "").trim();
    const lang =
      String(req.body?.lang || "en").toLowerCase() === "hi" ? "hi" : "en";
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const plant = findPlantById(plantId);
    if (!plant) {
      return res.status(404).json({ error: "Plant not found." });
    }

    const plantText = buildPromptText(plant, lang);
    const wikiTitle =
      normalizeWikiTitle(pickFirstNonEmpty(plant?.common_names)) ||
      normalizeWikiTitle(plant?.scientific_name);
    const wikiSummary = await fetchWikipediaSummary(wikiTitle);
    const systemPrompt = buildChatSystemPrompt(plantText, wikiSummary, lang);

    const safeHistory = history
      .filter(
        (msg) =>
          msg &&
          (msg.role === "user" || msg.role === "assistant") &&
          typeof msg.content === "string"
      )
      .slice(-12)
      .map((msg) => ({ role: msg.role, content: msg.content }));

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
            { role: "system", content: systemPrompt },
            ...safeHistory,
            { role: "user", content: message },
          ],
          max_tokens: 800,
          temperature: 0.5,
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
    const status = err?.statusCode || 500;
    console.error("Plant chat error:", err);
    return res.status(status).json({
      error: err?.message || "Failed to generate plant chat response.",
    });
  }
});

export default router;
