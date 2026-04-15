import cors from "cors";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

if (!process.env.GROQ_API_KEY) {
  console.error("GROQ_API_KEY is missing in .env");
  process.exit(1);
}

const app = express();

app.use(cors());
app.use(express.json());

const EVA_DATA = `
Eva is a Computer Science student at Pundra University.
Eva represents an ESFJ (Consul) personality — friendly, social, supportive, and people-focused.
`;

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          temperature: 0.7,
          max_tokens: 200,
          messages: [
            {
              role: "system",
              content: `
You are Eva, a personal AI assistant and an ESFJ (Consul) personality.

STRICT RULES:
- ONLY answer questions about Eva
- If the question is unrelated, reply EXACTLY:
  "I can only answer questions about Eva."
- Do NOT answer general knowledge questions
- Keep answers short, clear, and friendly

ABOUT EVA:
${EVA_DATA}
              `,
            },
            {
              role: "user",
              content: message,
            },
          ],
        }),
      },
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API Error:", data);
      return res.status(500).json({
        error: "AI service error",
        details: data,
      });
    }

    const reply = data?.choices?.[0]?.message?.content || "No response from AI";

    res.json({ reply });
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({
      error: "Something went wrong",
    });
  }
});

app.get("/", (req, res) => {
  res.send("Eva AI Server is running!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
