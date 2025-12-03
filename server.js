const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// ✅ Using Groq instead of OpenAI
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

app.post("/ai/explain", async (req, res) => {
    try {
        console.log("📨 /ai/explain request received");
        const { question, options, answer } = req.body;

        if (!process.env.GROQ_KEY) {
            console.error("❌ GROQ_KEY missing in .env");
            return res.status(500).json({ error: "Missing GROQ_KEY" });
        }

const prompt = `
You are a NEET/JEE tutor. Your explanation MUST be short, clear, and NOT repetitive.

STRICT RULES (follow exactly):
- Maximum 6 lines.
- Do NOT restate the question.
- Do NOT write the formula more than once.
- Do NOT re-calculate the same thing more than once.
- Do NOT use paragraphs.
- No 'However', no 'Let's try again', no repeated loops.
- Use $...$ for inline math and $$...$$ for block math.

FORMAT TO FOLLOW:
1) Write the key formula once.
2) Substitute values once.
3) Solve.
4) State the correct option.

Question:
${question}

Options:
${options.join(" | ")}

Correct Answer (use this exactly as final result):
${answer}

Return ONLY the clean explanation. No filler sentences. No repetition.
`;


        const response = await fetch(GROQ_API_URL, {
            method: "POST",
            headers: {
                Authorization: `Bearer ${process.env.GROQ_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                model: "llama-3.1-8b-instant",
                messages: [{ role: "user", content: prompt }],
                temperature: 0.4
            }),
        });

        const data = await response.json();
        console.log("🔍 Groq Response:", data);

        if (!data.choices) {
            return res.status(500).json({ error: data.error || "Groq API Error" });
        }

        return res.json({
            explanation: data.choices[0].message.content.trim(),
        });

    } catch (err) {
        console.error("🔥 AI ERROR:", err);
        return res.status(500).json({ error: err.message || "AI request failed" });
    }
});

app.listen(5056, () => console.log("✅ AI Server running on http://localhost:5056"));
