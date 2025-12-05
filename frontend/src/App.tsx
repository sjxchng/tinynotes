import { Link, Route, Routes } from "react-router-dom";

function Home() {
  return (
    <div>
      <h2>Welcome 👋</h2>
      <p>
        This is a tiny full-stack React app. Go to the{" "}
        <strong>Notes</strong> page to add and view notes stored in a database.
      </p>
    </div>
  );
}

type Note = {
  _id: string;
  text: string;
  createdAt: string;
};

const API_BASE = "http://localhost:4000";

import { useEffect, useState } from "react";
import axios from "axios";

function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchNotes = async () => {
      setLoading(true);
      try {
        const res = await axios.get<Note[]>(`${API_BASE}/api/notes`);
        setNotes(res.data);
      } catch (err) {
        console.error("Failed to fetch notes", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotes();
  }, []);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    try {
      const res = await axios.post<Note>(`${API_BASE}/api/notes`, { text });
      setNotes((prev) => [res.data, ...prev]);
      setText("");
    } catch (err) {
      console.error("Failed to add note", err);
    }
  };

  return (
    <div>
      <h2>Notes</h2>

      <form onSubmit={handleAddNote} className="note-form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a short note..."
        />
        <button type="submit">Add</button>
      </form>

      {loading && <p>Loading notes...</p>}
      {!loading && notes.length === 0 && <p>No notes yet. Add one!</p>}

      <ul className="note-list">
        {notes.map((note) => (
          <li key={note._id} className="note-item">
            <span>{note.text}</span>
            <span className="note-date">
              {new Date(note.createdAt).toLocaleString()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function App() {
  return (
    <div className="app">
      <nav className="nav">
        <h1 className="logo">Tiny Notes</h1>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/notes">Notes</Link>
        </div>
      </nav>

      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/notes" element={<Notes />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;