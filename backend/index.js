const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion } = require("mongodb");

const app = express();
app.use(cors());
app.use(express.json());

// ----- MongoDB setup (your URI) -----
const uri =
  "mongodb+srv://siwoochung_db_user:xLl11zExgWm5wPHX@cluster0.cfat6bx.mongodb.net/?appName=Cluster0";

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

let notesCollection; // will be initialized after connect

// ----- Routes -----

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/notes", async (req, res) => {
  try {
    if (!notesCollection) {
      return res.status(503).json({ error: "Database not ready yet" });
    }

    const notes = await notesCollection.find().sort({ _id: -1 }).toArray();
    res.json(notes);
  } catch (err) {
    console.error("Error fetching notes:", err);
    res.status(500).json({ error: "Failed to fetch notes" });
  }
});

app.post("/api/notes", async (req, res) => {
  try {
    if (!notesCollection) {
      return res.status(503).json({ error: "Database not ready yet" });
    }

    const { text } = req.body;
    if (!text || text.trim() === "") {
      return res.status(400).json({ error: "Text is required" });
    }

    const result = await notesCollection.insertOne({
      text: text.trim(),
      createdAt: new Date(),
    });

    res.status(201).json({
      insertedId: result.insertedId,
      text: text.trim(),
    });
  } catch (err) {
    console.error("Error inserting note:", err);
    res.status(500).json({ error: "Failed to add note" });
  }
});

// ----- Start server ONLY after DB connects -----

async function start() {
  try {
    console.log("Connecting to your MongoDB Atlas cluster...");
    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log("🎉 SUCCESS: You successfully connected to MongoDB!");

    const db = client.db("apimagination");
    notesCollection = db.collection("notes");

    const PORT = 4000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ ERROR connecting to MongoDB:", err);
    process.exit(1);
  }
}

start();