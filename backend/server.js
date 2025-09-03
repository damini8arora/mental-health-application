const express = require("express");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { TextToSpeechClient } = require("@google-cloud/text-to-speech");
const axios = require("axios");
const path = require("path");
const cors = require("cors"); // Import cors

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Enable CORS for all routes
app.use(cors());
app.use(express.json()); // For parsing application/json

// Configure Google Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

// Configure Google Cloud Text-to-Speech API
const ttsClient = new TextToSpeechClient();

app.post("/api/chat-with-avatar", async (req, res) => {
  const { text } = req.body;

  if (!text) {
    return res
      .status(400)
      .json({ error: "Text is required in the request body." });
  }

  try {
    // 1. Call Gemini API
    const result = await model.generateContent(text);
    const response = await result.response;
    const aiTextResponse = response.text();

    // 2. Send AI response text to Text-to-Speech API
    const request = {
      input: { text: aiTextResponse },
      voice: { languageCode: "en-US", ssmlGender: "NEUTRAL" }, // You can customize voice here
      audioConfig: { audioEncoding: "MP3" },
    };

    const [audioResponse] = await ttsClient.synthesizeSpeech(request);
    const audioContent = audioResponse.audioContent.toString("base64"); // Base64 encoded audio

    // 3. Return both AI text response and generated audio data
    res.json({
      aiText: aiTextResponse,
      audioContent: audioContent, // Send as Base64 string
    });
  } catch (error) {
    console.error("Error in chat-with-avatar API:", error);
    res.status(500).json({ error: "Failed to process chat with avatar." });
  }
});

// Serve static files from the frontend build directory in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.resolve(__dirname, "../frontend/dist", "index.html"));
  });
}

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
