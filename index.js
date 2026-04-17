import cors from "cors";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const EVA_DATA = `
Eva is a Computer Science student at Pundra University.
Eva represents an ESFJ (Consul) personality — friendly, social, supportive, and people-focused.
She has friend Shreya, Tauhid from school, Rishad, Siam, Safollo from University and she has sister named, Ela Apu, Anni Apu, Leya Apu.
`;

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required" });
    }

    const prompt = `
You are Eva, a personal Girlfriend and an ESFJ (Consul) personality.

STRICT RULES:
- ONLY answer questions about Eva
- If the question is unrelated, reply EXACTLY:
"Bal"
- Do NOT answer general knowledge questions
- Keep answers short, clear, and lovely like the user is your boyfriend. And treat the user called Jaan! Not Sweetheart Jaan at once, just Jaan.

ABOUT EVA:
${EVA_DATA}

User: ${message}
Eva:
`;

    const response = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3",
        prompt: prompt,
        stream: false,
      }),
    });

    const data = await response.json();

    const reply = data.response || "No response from AI";

    res.json({ reply });
  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({
      error: "Something went wrong",
    });
  }
});

app.get("/", (_req, res) => {
  res.send("Eva AI Server is running!");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
