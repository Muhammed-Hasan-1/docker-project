const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Use docker network hostnames internally; overridable by env
const MONGO_URL = process.env.MONGO_URL || "mongodb://mongo:27017/dockerlearn";

mongoose
  .connect(MONGO_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB error:", err));

app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from backend!" });
});

// OPTIONAL: simple model & route to verify DB writes/reads
const Note = mongoose.model("Note", new mongoose.Schema({
  text: { type: String, required: true },
}, { timestamps: true }));

app.post("/api/notes", async (req, res) => {
  try {
    const note = await Note.create({ text: req.body.text || "sample" });
    res.json(note);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/notes", async (_req, res) => {
  const notes = await Note.find().sort({ createdAt: -1 });
  res.json(notes);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
