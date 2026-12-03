import express from "express";
import dotenv from "dotenv";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();
const app = express();
const port = Number(process.env.PORT || 3000);
const root = path.dirname(fileURLToPath(import.meta.url));
const botToken = process.env.BOT_TOKEN || "";
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

app.use(express.json({ limit: "12mb" }));
app.use(express.static(path.join(root, "public")));

function verifyTelegram(initData) {
  if (!botToken || !initData) return false;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return false;
  params.delete("hash");
  const check = [...params.entries()].sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`).join("\n");
  const secret = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const expected = crypto.createHmac("sha256", secret).update(check).digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(hash, "hex"));
  } catch { return false; }
}

const hits = new Map();
app.use("/api", (req, res, next) => {
  const now = Date.now(), key = req.ip || "unknown";
  let entry = hits.get(key);
  if (!entry || now > entry.until) entry = { count: 0, until: now + 60000 };
  entry.count++; hits.set(key, entry);
  if (entry.count > 30) return res.status(429).json({ error: "សូមសាកល្បងម្ដងទៀតនៅពេលក្រោយ។" });
  next();
});

app.get("/api/health", (_req, res) => res.json({ ok: true, name: "DARO AI VIDEO STUDIO" }));

app.post("/api/generate", async (req, res) => {
  const devMode = process.env.ALLOW_DEV_AUTH === "true" && process.env.NODE_ENV !== "production";
  if (!devMode && !verifyTelegram(req.get("x-telegram-init-data") || "")) {
    return res.status(401).json({ error: "សូមបើកកម្មវិធីតាម Telegram Mini App។" });
  }
  const { apiKey, prompt, language = "km" } = req.body || {};
  if (typeof apiKey !== "string" || !apiKey.trim()) return res.status(400).json({ error: "សូមបញ្ចូល Gemini API Key។" });
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 10000) return res.status(400).json({ error: "សូមបញ្ចូលគំនិតវីដេអូ (អតិបរមា 10,000 តួអក្សរ)។" });
  try {
    const ai = new GoogleGenAI({ apiKey: apiKey.trim() });
    const lang = language === "en" ? "English" : "Khmer";
    const response = await ai.models.generateContent({
      model,
      contents: `Create a short Cambodian animated video plan in ${lang}. Return JSON with keys title, logline, duration_seconds, characters (array), scenes (array of objects with scene, seconds, visual, narration, image_prompt), production_notes. Keep characters visually consistent and Cambodian details respectful. Idea: ${prompt}`,
      config: { responseMimeType: "application/json" }
    });
    let plan;
    try { plan = JSON.parse(response.text || "{}"); }
    catch { plan = { raw: response.text || "" }; }
    res.json({ plan });
  } catch (error) {
    console.error("Gemini request failed:", error?.message || error);
    res.status(502).json({ error: "Gemini មិនអាចបង្កើតបានទេ។ សូមពិនិត្យ API Key និងសាកល្បងម្ដងទៀត។" });
  }
});

app.get("*splat", (_req, res) => res.sendFile(path.join(root, "public", "index.html")));
app.listen(port, () => console.log(`DARO AI VIDEO STUDIO listening on ${port}`));
