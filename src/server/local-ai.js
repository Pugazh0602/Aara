import express from "express";
import fetch from "node-fetch";

const app = express();

app.use(express.json());

app.post("/chat", async (req, res) => {
  const { messages } = req.body;

  const prompt = messages
    .map((m) => `${m.role}: ${m.content}`)
    .join("\n");

  const response = await fetch("http://localhost:8080/completion", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      prompt: prompt + "\nassistant:",
      n_predict: 200
    })
  });

  const data = await response.json();

  res.json({
    reply: data.content
  });
});

app.listen(3001, () => {
  console.log("Local AI server running");
});