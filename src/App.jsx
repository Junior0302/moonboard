import { useState } from "react";
import Sidebar from "./components/Sidebar";
import UploadArea from "./components/UploadArea";
import Notes from "./components/Notes";
import Tasks from "./components/Tasks";
import Dashboard from "./components/Dashboard"; // ✅ ajout
import { LayoutDashboard, Menu } from "lucide-react";
import "./index.css";

const App = () => {
  const [section, setSection] = useState("dashboard"); // ✅ démarre sur dashboard
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app">
      {/* Sidebar */}
      <Sidebar
        setSection={setSection}
        section={section}
        open={sidebarOpen}
        setOpen={setSidebarOpen}
      />

      {/* Contenu principal */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <header className="header">
          {/* Bouton menu sur mobile */}
          <button
            className="menu-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            <Menu size={22} />
          </button>

          {/* Icône Dashboard */}
          <LayoutDashboard size={22} style={{ marginRight: "8px" }} />
          MoonBoard
        </header>

        <main className="content">
          {section === "dashboard" && <Dashboard />}   {/* ✅ ajout */}
          {section === "uploads" && <UploadArea />}
          {section === "notes" && <Notes />}
          {section === "tasks" && <Tasks />}
        </main>
      </div>
    </div>
  );
};

export default App;
