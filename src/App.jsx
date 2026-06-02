import { useState, useEffect } from "react";
import axios from "axios";

// Configuration d'axios avec l'URL de ton backend
const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [loading, setLoading] = useState(true);

  // 1. CHARGER les tâches au démarrage (GET)
  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await api.get("/tasks");
      setTasks(response.data);
    } catch (error) {
      console.error("Erreur chargement:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. AJOUTER une tâche (POST)
  const addTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const response = await api.post("/tasks", {
        title: newTitle,
        description: newDescription,
      });
      setTasks([...tasks, response.data]);
      setNewTitle("");
      setNewDescription("");
    } catch (error) {
      console.error("Erreur ajout:", error);
    }
  };

  // 3. METTRE À JOUR le statut (PUT)
  const updateStatus = async (id, currentStatus) => {
    const statusMap = {
      "A faire": "En cours",
      "En cours": "Terminé",
      "Terminé": "Terminé",
    };
    const newStatus = statusMap[currentStatus];

    try {
      const response = await api.put(`/tasks/${id}`, { status: newStatus });
      setTasks(tasks.map(task => task._id === id ? response.data : task));
    } catch (error) {
      console.error("Erreur mise à jour:", error);
    }
  };

  // 4. SUPPRIMER une tâche (DELETE)
  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(tasks.filter(task => task._id !== id));
    } catch (error) {
      console.error("Erreur suppression:", error);
    }
  };

  if (loading) return <div>Chargement des tâches...</div>;

  return (
    <div style={{ padding: "20px", maxWidth: "800px", margin: "0 auto" }}>
      <h1>📋 TaskFlow - Gestion de tâches</h1>

      {/* Formulaire d'ajout */}
      <form onSubmit={addTask} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Titre de la tâche (obligatoire)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          style={{ padding: "8px", marginRight: "10px", width: "200px" }}
        />
        <input
          type="text"
          placeholder="Description (optionnelle)"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          style={{ padding: "8px", marginRight: "10px", width: "200px" }}
        />
        <button type="submit" style={{ padding: "8px 16px" }}>
          ➕ Ajouter
        </button>
      </form>

      {/* Liste des tâches */}
      {tasks.length === 0 ? (
        <p>Aucune tâche pour le moment</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {tasks.map((task) => (
            <li
              key={task._id}
              style={{
                border: "1px solid #ddd",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "5px",
                backgroundColor: task.status === "Terminé" ? "#d4edda" : "#f9f9f9",
              }}
            >
              <strong>{task.title}</strong>
              {task.description && (
                <p style={{ margin: "5px 0", color: "#666" }}>{task.description}</p>
              )}
              <p style={{ margin: "5px 0" }}>
                Statut : <strong>{task.status}</strong>
              </p>
              <div style={{ marginTop: "10px" }}>
                {task.status !== "Terminé" && (
                  <button
                    onClick={() => updateStatus(task._id, task.status)}
                    style={{
                      padding: "5px 10px",
                      marginRight: "10px",
                      backgroundColor: "#007bff",
                      color: "white",
                      border: "none",
                      borderRadius: "3px",
                      cursor: "pointer",
                    }}
                  >
                    ⏩ Avancer
                  </button>
                )}
                <button
                  onClick={() => deleteTask(task._id)}
                  style={{
                    padding: "5px 10px",
                    backgroundColor: "#dc3545",
                    color: "white",
                    border: "none",
                    borderRadius: "3px",
                    cursor: "pointer",
                  }}
                >
                  🗑️ Supprimer
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;