import { useState, useContext, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  CalendarDays,
  Plus,
  List,
  LayoutGrid,
  ArrowRight,
} from "lucide-react";
import { AuthContext } from "../contexts/AuthContext";
import TournamentCard from "../components/TournamentCard";
import EditModal, { states } from "../components/EditModal";
import { sports } from "../components/SportPhoto";
import API from "../api";

export default function Directory({ manage = false, preview = false }) {
  const { user } = useContext(AuthContext);
  const organizerId = manage ? user.id : null;
  const [params, setParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [version, reload] = useState(0);
  const [action, setAction] = useState(null);
  const [list, setList] = useState(manage);
  const [search, sport, location] = ["q", "sport", "state"].map((k) =>
    preview ? "" : params.get(k) || "",
  );
  const filter = (key) => (e) => {
    const next = new URLSearchParams(params);
    if (e.target.value) next.set(key, e.target.value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  useEffect(() => {
    const controller = new AbortController();
    API.get("/tournaments", {
      signal: controller.signal,
      params: organizerId ? { organizerId, organizerOnly: true } : {},
    })
      .then(({ data }) => {
        setItems(data.sort((a, b) => new Date(a.date) - new Date(b.date)));
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("failed");
      });
    return () => controller.abort();
  }, [organizerId, version]);
  function retry() {
    setStatus("loading");
    reload((v) => v + 1);
  }
  const today = new Date().setHours(0, 0, 0, 0);
  const matches = items.filter((t) =>
    preview
      ? new Date(t.date) >= today
      : t.title.toLowerCase().includes(search.trim().toLowerCase()) &&
        t.sport.toLowerCase().includes(sport.toLowerCase()) &&
        (!location || location === t.location),
  );
  const visible = preview ? matches.slice(0, 3) : matches;
  const filtered = !!(search || sport || location);
  return (
    <section className={"wrap section " + (preview ? "preview" : "directory")}>
      <div className="heading row">
        {preview ? (
          <>
            <h2>Upcoming tournaments</h2>
            <Link className="push inline" to="/tournaments">
              View all <ArrowRight />
            </Link>
          </>
        ) : (
          <>
            <h1>{manage ? "My tournaments" : "Tournaments"}</h1>
            {manage && (
              <button
                className="btn push"
                onClick={() => setAction({ mode: "Create" })}
              >
                <Plus />
                New tournament
              </button>
            )}
          </>
        )}
      </div>
      {!preview && (
        <>
          <div className="filters">
            <div className="search">
              <Search />
              <input
                aria-label="Search tournaments"
                placeholder="Search tournaments"
                type="search"
                value={search}
                onChange={filter("q")}
              />
            </div>
            <input
              list="sports"
              aria-label="Filter by sport"
              placeholder="All sports"
              value={sport}
              onChange={filter("sport")}
            />
            <datalist id="sports">
              {[...new Set([...sports, ...items.map((t) => t.sport)])].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </datalist>
            <select
              aria-label="Filter by state"
              value={location}
              onChange={filter("state")}
            >
              <option value="">All states</option>
              {states.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="tools row">
            <span aria-live="polite">
              {status === "ready" && visible.length + " events"}
            </span>
            {filtered && (
              <button onClick={() => setParams({})}>Clear filters</button>
            )}
            <button
              className="square push"
              aria-label="Grid view"
              aria-pressed={!list}
              onClick={() => setList(false)}
            >
              <LayoutGrid />
            </button>
            <button
              className="square"
              aria-label="List view"
              aria-pressed={list}
              onClick={() => setList(true)}
            >
              <List />
            </button>
          </div>
        </>
      )}
      {status === "loading" ? (
        <div className="empty" role="status">
          Loading tournaments…
        </div>
      ) : status === "failed" ? (
        <div className="empty" role="alert">
          Couldn’t load tournaments.
          <button className="outline" onClick={retry}>
            Try again
          </button>
        </div>
      ) : visible.length ? (
        <div className={list ? "events list" : "events"}>
          {visible.map((t) => (
            <TournamentCard
              key={t._id}
              t={t}
              preview={preview}
              edit={manage ? setAction : null}
              refresh={(count) =>
                setItems((old) =>
                  old.map((item) =>
                    item._id === t._id
                      ? { ...item, participantCount: count }
                      : item,
                  ),
                )
              }
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          <CalendarDays />
          <h3>
            {filtered
              ? "No matching tournaments"
              : manage
                ? "Your first tournament starts here"
                : preview
                  ? "No upcoming tournaments"
                  : "No tournaments yet"}
          </h3>
          <p>
            {filtered
              ? "Try another sport or state."
              : manage
                ? "Create a tournament to start collecting registrations."
                : "New events will appear here when organizers publish them."}
          </p>
          {filtered && (
            <button className="outline" onClick={() => setParams({})}>
              Show all tournaments
            </button>
          )}
        </div>
      )}
      {action && (
        <EditModal
          action={action}
          close={() => setAction(null)}
          saved={() => {
            setAction(null);
            setParams({});
            retry();
          }}
        />
      )}
    </section>
  );
}
