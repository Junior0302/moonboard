import { File, NotebookPen, CheckSquare, LogOut, X, LayoutDashboard } from "lucide-react";
import "./Sidebar.css";

const Sidebar = ({ setSection, section, open, setOpen }) => {
  const links = [
    { id: "dashboard", label: "Accueil", icon: <LayoutDashboard size={20} /> }, // ✅ ajouté
    { id: "uploads", label: "Fichiers", icon: <File size={20} /> },
    { id: "notes", label: "Notes", icon: <NotebookPen size={20} /> },
    { id: "tasks", label: "Tâches", icon: <CheckSquare size={20} /> },
  ];

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>
      <div className="sidebar-header">
        <span>MoonBoard</span>
        <button className="close-btn" onClick={() => setOpen(false)}>
          <X size={20} />
        </button>
      </div>

      <nav>
        <ul>
          {links.map((link) => (
            <li key={link.id}>
              <button
                onClick={() => {
                  setSection(link.id);
                  setOpen(false);
                }}
                className={section === link.id ? "active" : ""}
              >
                {link.icon} {link.label}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button>
          <LogOut size={18} /> Déconnexion
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
