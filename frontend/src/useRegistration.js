import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./contexts/AuthContext";
import { Notice } from "./components/Toast";
import API from "./api";
export default function useRegistration(t, refresh) {
  const { user, logout } = useContext(AuthContext);
  const notify = useContext(Notice);
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function register() {
    const login = () => navigate("/login/participant", { state: { tournamentId: t._id } });
    if (!user) return login();
    setBusy(true);
    setError("");
    try {
      const { data } = await API.post("/tournaments/" + t._id + "/register");
      notify("Registered for " + t.title);
      refresh(data.tournament.participantCount);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        return login();
      }
      setError(
        err.response?.data?.message || "Could not register. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return {
    register: user && user.role !== "participant" ? null : register,
    busy,
    error,
  };
}
