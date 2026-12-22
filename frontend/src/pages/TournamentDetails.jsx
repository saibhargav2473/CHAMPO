import { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Cover, Facts, Registration } from "../components/TournamentCard";
import { AuthContext } from "../contexts/AuthContext";
import API from "../api";
export default function Details() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [t, set] = useState(null);
  const [error, fail] = useState("");
  const [roster, show] = useState(null);
  useEffect(() => {
    let live = true;
    const path = "/tournaments/" + id;
    async function load() {
      try {
        const { data } = await API.get(path);
        if (!live) return;
        set(data);
        if (user?.role === "organizer" && user.id === data.organizer?._id) {
          const res = await API.get(path + "/participants");
          if (live) show(res.data);
        }
      } catch {
        if (live) fail("Unable to load tournament information.");
      }
    }
    set(null);
    fail("");
    show(null);
    load();
    return () => {
      live = false;
    };
  }, [id, user]);
  const manage = user?.role === "organizer" && user.id === t?.organizer?._id;
  return (
    <section className="wrap section">
      <Link className="inline" to={manage ? "/organizer" : "/tournaments"}>
        <ArrowLeft /> {manage ? "My tournaments" : "All tournaments"}
      </Link>
      {error && <p role="alert">{error}</p>}
      {!t && !error && <p role="status">Loading tournament…</p>}
      {t && (
        <div className="details">
          <Cover t={t} />
          <div>
            <small>{t.sport}</small>
            <h1>{t.title}</h1>
            <Facts t={t} />
            <p className="description">{t.description}</p>
            <p>
              Organized by <strong>{t.organizer?.name}</strong>
              <br />
              {t.organizer?.email}
            </p>
            <Registration
              t={t}
              refresh={(participantCount) => set({ ...t, participantCount })}
            />
          </div>
        </div>
      )}
      {manage && roster && (
        <>
          <h2>Participants ({roster.length})</h2>
          {roster.length ? (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {roster.map((p) => (
                  <tr key={p._id}>
                    <td>{p.name}</td>
                    <td>{p.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No registrations yet.</p>
          )}
        </>
      )}
    </section>
  );
}
