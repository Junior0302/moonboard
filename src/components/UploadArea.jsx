import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient"; // ⚡ Client Supabase
import { Upload, Download, Trash2, File, Share2 } from "lucide-react";
import "./UploadArea.css";

const categories = [
  "Travail",
  "Famille",
  "Culte",
  "Formation",
  "Santé",
  "Finances",
  "Loisirs",
  "Autres",
];

// 🔹 Slugify pour les dossiers (catégories)
const slugify = (str) =>
  str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // accents
    .replace(/\s+/g, "_") // espaces
    .toLowerCase();

// 🔹 Nettoyer nom de fichier pour Supabase
const safeFilename = (name) =>
  name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // accents
    .replace(/[^a-zA-Z0-9._-]/g, "_") // caractères spéciaux → _
    .toLowerCase();

const UploadArea = () => {
  const [file, setFile] = useState(null);
  const [category, setCategory] = useState(categories[0]);
  const [filesByCategory, setFilesByCategory] = useState({});
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  // 📥 Charger tous les fichiers
  const fetchAllFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const results = {};
      for (const cat of categories) {
        const safeCat = slugify(cat);
        const { data, error } = await supabase.storage
          .from("uploads")
          .list(`${safeCat}/`, {
            limit: 100,
            sortBy: { column: "name", order: "desc" },
          });

        if (error) throw error;
        results[cat] = data || [];
      }
      setFilesByCategory(results);
    } catch (err) {
      console.error("Erreur récupération fichiers:", err);
      setError("Erreur lors du chargement des fichiers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllFiles();
  }, []);

  // 📤 Upload fichier
  const handleUpload = async () => {
    if (!file) return alert("⚠️ Sélectionne un fichier avant d’uploader");
    setUploading(true);
    try {
      const safeCat = slugify(category);
      const cleanName = safeFilename(file.name);
      const filename = `${Date.now()}-${cleanName}`;

      const { error } = await supabase.storage
        .from("uploads")
        .upload(`${safeCat}/${filename}`, file);

      if (error) throw error;
      setFile(null);
      await fetchAllFiles();
    } catch (err) {
      console.error("Erreur upload:", err);
      setError("❌ Upload échoué. Réessaie.");
    } finally {
      setUploading(false);
    }
  };

  // 📥 Télécharger
  const downloadFile = async (path, filename) => {
    try {
      const { data, error } = await supabase.storage.from("uploads").download(path);
      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      a.remove();
    } catch {
      alert("❌ Erreur téléchargement");
    }
  };

  // ❌ Supprimer
  const deleteFile = async (path) => {
    if (!window.confirm("Supprimer ce fichier ?")) return;
    try {
      const { error } = await supabase.storage.from("uploads").remove([path]);
      if (error) throw error;
      fetchAllFiles();
    } catch (err) {
      console.error("Erreur suppression:", err);
      setError("❌ Impossible de supprimer ce fichier.");
    }
  };

  // 🔗 Partager
  const shareFile = async (path) => {
    try {
      const { data, error } = await supabase.storage.from("uploads").getPublicUrl(path);
      if (error) throw error;
      navigator.clipboard.writeText(data.publicUrl);
      alert("✅ Lien copié :\n" + data.publicUrl);
    } catch {
      alert("❌ Erreur génération lien");
    }
  };

  return (
    <div className="upload-area">
      <h2 className="section-title">
        <File size={20} /> Gestion des fichiers
      </h2>

      {/* Formulaire upload */}
      <div className="upload-form">
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={handleUpload} disabled={uploading}>
          <Upload size={16} />
          {uploading ? " Upload..." : "Uploader"}
        </button>
      </div>

      {loading && <p>⏳ Chargement des fichiers...</p>}
      {error && <p className="error">{error}</p>}

      {/* Affichage par catégorie */}
      <div className="categories-grid">
        {categories.map((cat) => (
          <div key={cat} className="category-block">
            <h3 className="category-title">{cat}</h3>
            {filesByCategory[cat] && filesByCategory[cat].length > 0 ? (
              <div className="files-grid">
                {filesByCategory[cat].map((f) => {
                  const safeCat = slugify(cat);
                  return (
                    <div key={f.name} className="file-card">
                      <p className="file-name">{f.name}</p>
                      <div className="file-actions">
                        <button
                          onClick={() => downloadFile(`${safeCat}/${f.name}`, f.name)}
                          className="btn btn-success"
                        >
                          <Download size={16} /> Télécharger
                        </button>
                        <button
                          onClick={() => deleteFile(`${safeCat}/${f.name}`)}
                          className="btn btn-danger"
                        >
                          <Trash2 size={16} /> Supprimer
                        </button>
                        <button
                          onClick={() => shareFile(`${safeCat}/${f.name}`)}
                          className="btn btn-primary"
                        >
                          <Share2 size={16} /> Partager
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="empty-msg">Aucun fichier</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default UploadArea;
