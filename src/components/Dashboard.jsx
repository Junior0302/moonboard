import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { Download, Trash2, Share2, FileText } from "lucide-react";
import "./Dashboard.css";

const Dashboard = () => {
  const [recentFiles, setRecentFiles] = useState([]);
  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading] = useState(false);

  // 📂 Charger les fichiers (3 plus récents toutes catégories confondues)
  const fetchRecentFiles = async () => {
    try {
      const { data, error } = await supabase
        .from("files")
        .select("*")
        .order("uploaded_at", { ascending: false })
        .limit(3);

      if (error) throw error;
      setRecentFiles(data || []);
    } catch (err) {
      console.error("Erreur fichiers:", err);
    }
  };

  // 📝 Charger les notes (3 plus récentes)
  const fetchRecentNotes = async () => {
    try {
      const { data, error } = await supabase
        .from("notes")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(3);

      if (error) throw error;
      setRecentNotes(data || []);
    } catch (err) {
      console.error("Erreur notes:", err);
    }
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([fetchRecentFiles(), fetchRecentNotes()]).finally(() =>
      setLoading(false)
    );
  }, []);

  // 📥 Télécharger fichier
  const downloadFile = async (f) => {
    try {
      const { data, error } = await supabase.storage
        .from("uploads")
        .download(f.url.replace("uploads/", ""));

      if (error) throw error;
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = f.filename;
      a.click();
      a.remove();
    } catch {
      alert("❌ Erreur téléchargement");
    }
  };

  // ❌ Supprimer fichier
  const deleteFile = async (id) => {
    if (!window.confirm("Supprimer ce fichier ?")) return;
    try {
      await supabase.from("files").delete().eq("id", id);
      fetchRecentFiles();
    } catch (err) {
      console.error("Erreur suppression fichier:", err);
    }
  };

  // 🔗 Partager fichier
  const shareFile = async (f) => {
    const { data } = supabase.storage
      .from("uploads")
      .getPublicUrl(f.url.replace("uploads/", ""));
    navigator.clipboard.writeText(data.publicUrl);
    alert("✅ Lien copié :\n" + data.publicUrl);
  };

  return (
    <div className="dashboard">
      <h2 className="dashboard-title">Tableau de bord</h2>

      {loading && <p>⏳ Chargement...</p>}

      {/* Bloc fichiers récents */}
      <div className="category-block">
        <h3 className="category-title">📂 Fichiers récents</h3>
        {recentFiles.length > 0 ? (
          <div className="cards-grid">
            {recentFiles.map((f) => (
              <div key={f.id} className="card">
                <p className="card-title">{f.filename}</p>
                <p className="card-meta">
                  Ajouté le{" "}
                  {new Date(f.uploaded_at).toLocaleDateString("fr-FR")}
                </p>
                <div className="file-actions">
                  <button
                    onClick={() => downloadFile(f)}
                    className="btn btn-success"
                  >
                    <Download size={14} /> Télécharger
                  </button>
                  <button
                    onClick={() => deleteFile(f.id)}
                    className="btn btn-danger"
                  >
                    <Trash2 size={14} /> Supprimer
                  </button>
                  <button
                    onClick={() => shareFile(f)}
                    className="btn btn-primary"
                  >
                    <Share2 size={14} /> Partager
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-msg">Aucun fichier récent</p>
        )}
      </div>

      {/* Bloc notes récentes */}
      <div className="category-block">
        <h3 className="category-title">📝 Notes récentes</h3>
        {recentNotes.length > 0 ? (
          <div className="cards-grid">
            {recentNotes.map((n) => (
              <div key={n.id} className="card">
                <p className="card-title">{n.title || "Sans titre"}</p>
                <p className="card-meta">{n.content.slice(0, 50)}...</p>
                <p className="card-meta">
                  Ajoutée le{" "}
                  {new Date(n.created_at).toLocaleDateString("fr-FR")}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-msg">Aucune note récente</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
