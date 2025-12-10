import OpenAI from "openai";

export default async function handler(req, res) {
  // -------------------------
  // 1. CORS HEADERS
  // -------------------------
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader(
    "Access-Control-Allow-Origin",
    req.headers.origin && /\.thoughtspot\.cloud$/.test(
      new URL(req.headers.origin).hostname
    )
      ? req.headers.origin  // allow ONLY ThoughtSpot cloud subdomains dynamically
      : "https://thoughtspot.cloud"
  );
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Preflight (OPTIONS)
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Block all non-POST methods
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Only POST allowed" });
  }

  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({ error: "Missing prompt" });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "You are an expert data analyst." },
        { role: "user", content: prompt }
      ],
      temperature: 0.4
    });

    const text = completion.choices[0].message.content;

    return res.status(200).json({ text });

  } catch (error) {
    console.error("OpenAI error:", error);

    return res.status(500).json({
      error: "LLM request failed",
      details: error.message
    });
  }
}
