import { useRef } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, MapPin, Users, Trash2, Pencil } from "lucide-react";
import { SportPhoto } from "./SportPhoto";
import useRegistration from "../useRegistration";
import API from "../api";
export function Cover({ t }) {
  return (
    <div className="cover">
      {t.imageUrl ? (
        <img
          alt=""
          src={
            t.imageUrl.startsWith("/uploads")
              ? new URL(t.imageUrl, API.defaults.baseURL).href
              : t.imageUrl
          }
        />
      ) : (
        <SportPhoto sport={t.sport} />
      )}
    </div>
  );
}
export function Facts({ t }) {
  const date = new Date(t.date);
  return (
    <div className="facts">
      <span>
        <CalendarDays />
        {date.toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </span>
      <span>
        <MapPin />
        {t.location || "Location pending"}
      </span>
      <span>
        <Users />
        {t.participantCount ?? 0} registered
      </span>
    </div>
  );
}
export function Registration({ t, refresh }) {
  const { register, busy, error } = useRegistration(t, refresh);
  return (
    register && (
      <>
        <button className="btn" disabled={busy} onClick={register}>
          {busy ? "Registering…" : "Register"}
        </button>
        {error && <small role="alert">{error}</small>}
      </>
    )
  );
}
export default function TournamentCard({ t, edit, refresh, preview }) {
  const dialog = useRef(null);
  const link = "/tournaments/" + t._id;
  const today = new Date().toDateString() === new Date(t.date).toDateString();
  return (
    <article>
      <button
        className="quick"
        aria-label={"Preview " + t.title}
        onClick={() => dialog.current.showModal()}
      >
        <Cover t={t} />
      </button>
      <dialog ref={dialog} aria-label={t.title}>
        <div className="row">
          <h2>{t.title}</h2>
          <button
            className="outline push"
            onClick={() => dialog.current.close()}
          >
            Close
          </button>
        </div>
        <Facts t={t} />
        <p className="description">{t.description}</p>
        <div className="row">
          <Link className="outline" to={link}>
            {edit ? "Details & roster" : "Full details"}
          </Link>
          {!edit && (
            <Registration
              t={t}
              refresh={(count) => {
                dialog.current.close();
                refresh(count);
              }}
            />
          )}
        </div>
      </dialog>
      <div className="info">
        <small>
          {t.sport} ·{" "}
          {today
            ? "Today"
            : new Date(t.date) < new Date()
              ? "Completed"
              : "Upcoming"}
        </small>
        <h3>
          <Link to={link}>{t.title}</Link>
        </h3>
        <Facts t={t} />
      </div>
      <div className="actions row">
        <Link to={link} className="outline">
          {edit ? "Details & roster" : "Details"}
        </Link>
        {edit ? (
          <>
            <button
              className="square"
              aria-label="Edit tournament"
              onClick={() => edit({ mode: "Edit", event: t })}
            >
              <Pencil />
            </button>
            <button
              className="square"
              aria-label="Delete tournament"
              onClick={() => edit({ mode: "Delete", event: t })}
            >
              <Trash2 />
            </button>
          </>
        ) : (
          !preview && <Registration t={t} refresh={refresh} />
        )}
      </div>
    </article>
  );
}
