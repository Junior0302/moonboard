import { useState, useEffect } from "react";
import { supabase } from "../supabaseClient";
import { PlusSquare, Trash2, CheckCircle2 } from "lucide-react";
import "./Tasks.css";

const Tasks = () => {
  const [title, setTitle] = useState("");
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) setTasks(data || []);
  };

  const addTask = async () => {
    if (!title.trim()) return;
    await supabase.from("tasks").insert([{ title, done: false }]);
    setTitle("");
    fetchTasks();
  };

  const toggleDone = async (task) => {
    await supabase.from("tasks").update({ done: !task.done }).eq("id", task.id);
    fetchTasks();
  };

  const deleteTask = async (id) => {
    await supabase.from("tasks").delete().eq("id", id);
    fetchTasks();
  };

  return (
    <div>
      <h2 className="section-title">
        <CheckCircle2 size={20} /> Tâches
      </h2>

      <div className="tasks-form">
        <input
          placeholder="Nouvelle tâche..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button onClick={addTask} className="btn btn-primary">
          <PlusSquare size={16} /> Ajouter
        </button>
      </div>

      <ul>
        {tasks.map((task) => (
          <li key={task.id} className="task-card">
            <span
              onClick={() => toggleDone(task)}
              className={task.done ? "done" : ""}
            >
              {task.title}
            </span>
            <button
              onClick={() => deleteTask(task.id)}
              className="btn btn-danger"
            >
              <Trash2 size={16} /> Supprimer
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Tasks;
