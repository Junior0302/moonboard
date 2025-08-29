import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { Plus, Download, Trash2, NotebookPen } from "lucide-react";
import "./Notes.css";

const categories = ["Travail","Famille","Culte","Formation","Santé","Finances","Loisirs"];

const Notes = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [notes, setNotes] = useState([]);

  useEffect(() => { fetchNotes(); }, []);

  const fetchNotes = async () => {
    const { data } = await supabase.from("notes").select("*").order("created_at", { ascending: false });
    setNotes(data || []);
  };

  const addNote = async () => {
    if (!title || !content) return;
    await supabase.from("notes").insert([{ title, content, category }]);
    setTitle(""); setContent("");
    fetchNotes();
  };

  const deleteNote = async (id) => {
    await supabase.from("notes").delete().eq("id", id);
    fetchNotes();
  };

  const downloadNote = (note) => {
    const blob = new Blob([`${note.title}\n\n${note.content}`], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${note.title}.txt`;
    link.click();
  };

  return (
    <div>
      <h2 className="section-title">
        <NotebookPen size={20} /> Notes
      </h2>

      <div className="notes-form">
        <input placeholder="Titre" value={title} onChange={(e)=>setTitle(e.target.value)} />
        <select value={category} onChange={(e)=>setCategory(e.target.value)}>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <textarea placeholder="Contenu" value={content} onChange={(e)=>setContent(e.target.value)} />
        <button onClick={addNote} className="btn-success">
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {notes.map(note => (
        <div key={note.id} className="note-card">
          <h3>{note.title} <span style={{ color:"#6b7280", fontSize:"14px" }}>({note.category})</span></h3>
          <p>{note.content}</p>
          <div className="actions">
            <button onClick={()=>downloadNote(note)} className="btn-success">
              <Download size={16} /> Télécharger
            </button>
            <button onClick={()=>deleteNote(note.id)} className="btn-danger">
              <Trash2 size={16} /> Supprimer
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Notes;
