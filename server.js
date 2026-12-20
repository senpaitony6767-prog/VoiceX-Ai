require("dotenv").config();
const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.ELEVENLABS_API_KEY;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(API_KEY) });
});

app.get("/api/voices", async (_req, res) => {
  if (!API_KEY) return res.status(503).json({ error: "ElevenLabs API key is not configured on the server." });
  try {
    const response = await fetch("https://api.elevenlabs.io/v1/voices", {
      headers: { "xi-api-key": API_KEY }
    });
    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.detail?.message || data.detail || "Could not load voices." });
    res.json({ voices: (data.voices || []).map(v => ({ voice_id: v.voice_id, name: v.name, category: v.category })) });
  } catch (err) {
    res.status(500).json({ error: "Unable to contact ElevenLabs." });
  }
});

app.post("/api/tts", async (req, res) => {
  if (!API_KEY) return res.status(503).json({ error: "ElevenLabs API key is not configured on the server." });

  const { text, voiceId, modelId, stability, similarity, style } = req.body || {};
  if (typeof text !== "string" || !text.trim()) return res.status(400).json({ error: "Please enter some text." });
  if (text.length > 5000) return res.status(400).json({ error: "Please keep each generation under 5,000 characters." });
  if (!voiceId) return res.status(400).json({ error: "Please choose a voice." });

  try {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
      method: "POST",
      headers: {
        "xi-api-key": API_KEY,
        "Content-Type": "application/json",
        "Accept": "audio/mpeg"
      },
      body: JSON.stringify({
        text: text.trim(),
        model_id: modelId || "eleven_multilingual_v2",
        voice_settings: {
          stability: Number.isFinite(Number(stability)) ? Number(stability) : 0.45,
          similarity_boost: Number.isFinite(Number(similarity)) ? Number(similarity) : 0.8,
          style: Number.isFinite(Number(style)) ? Number(style) : 0.2,
          use_speaker_boost: true
        }
      })
    });

    if (!response.ok) {
      let message = "ElevenLabs generation failed.";
      try {
        const data = await response.json();
        message = data.detail?.message || data.detail || message;
      } catch (_) {}
      return res.status(response.status).json({ error: typeof message === "string" ? message : JSON.stringify(message) });
    }

    const audio = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Disposition", 'inline; filename="voicex-ai.mp3"');
    res.send(audio);
  } catch (err) {
    res.status(500).json({ error: "Server error while generating audio." });
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`VoiceX AI running on port ${PORT}`));