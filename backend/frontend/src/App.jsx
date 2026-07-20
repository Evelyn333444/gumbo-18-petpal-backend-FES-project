import { useState, useEffect } from "react";
import PetCard from "./PetCard.jsx";

const API = "/api";

export default function App() {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function loadPets() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/pets`);
      if (!res.ok) {
        throw new Error(`API error (${res.status})`);
      }
      const data = await res.json();
      setPets(data);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Could not reach the API. Check that /api/pets is deployed."
          : err.message,
      );
      setPets([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPets();
  }, []);

  async function adopt(id) {
    setPets((prev) =>
      prev.map((p) => (p.id === id ? { ...p, adopted: true } : p)),
    );
    await fetch(`${API}/adopt/${id}`, { method: "POST" });
  }

  async function returnPet(id) {
    setPets((prev) =>
      prev.map((p) => (p.id === id ? { ...p, adopted: false } : p)),
    );
    await fetch(`${API}/return/${id}`, { method: "DELETE" });
  }

  return (
    <div style={{ textAlign: "center", marginBottom: "20px" }}>
      <h1>PetPal Express</h1>

      <button
        onClick={loadPets}
        style={{ padding: "10px 20px", marginBottom: "20px" }}
      >
        Refresh Pets
      </button>

      {loading && <p>Loading pets...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: 20,
          flexWrap: "wrap",
        }}
      >
        {pets.map((pet) => (
          <PetCard
            key={pet.id}
            pet={pet}
            adopt={adopt}
            returnPet={returnPet}
          />
        ))}
      </div>
    </div>
  );
}
