import OpenAI from "openai";

// Allowed origins (add your own frontends here)
const allowedOrigins = [
  /\.thoughtspot\.cloud$/,        // any TS cloud instance
  /\.vercel\.app$/,               // your Vercel hosts
];

function isAllowedOrigin(origin) {
  if (!origin) return false;
  try {
    const hostname = new URL(origin).hostname;
    return allowedOrigins.some(pattern => pattern.test(hostname));
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  const origin = req.headers.origin;

  // -------------------------
  // CORS HEADERS
  // -------------------------
  if (isAllowedOrigin(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }

  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Preflight
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Missing prompt" });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are an expert data analyst." },
        { role: "user", content: prompt },
      ],
      temperature: 0.4,
    });

    const text = completion.choices[0].message.content;

    return res.status(200).json({ text });

  } catch (error) {
    console.error("OpenAI error:", error);

    return res.status(500).json({
      error: "LLM request failed",
      details: error.message,
    });
  }
}
