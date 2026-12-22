import { useContext, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import API from "../api";
import { Notice } from "./Toast";
import { sports } from "./SportPhoto";
// eslint-disable-next-line react-refresh/only-export-components
export const states =
  "Andhra Pradesh|Arunachal Pradesh|Assam|Bihar|Chhattisgarh|Goa|Gujarat|Haryana|Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Manipur|Meghalaya|Mizoram|Nagaland|Odisha|Punjab|Rajasthan|Sikkim|Tamil Nadu|Telangana|Tripura|Uttar Pradesh|Uttarakhand|West Bengal|Delhi".split(
    "|",
  );

function localDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export default function EditModal({
  action: { event: t = {}, mode },
  close,
  saved,
}) {
  const ref = useRef(null);
  const notify = useContext(Notice);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const remove = mode === "Delete";
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    const data = new FormData(e.currentTarget);
    try {
      const url = "/tournaments";
      if (remove) await API.delete(url + "/" + t._id);
      else {
        if (!data.get("image").size) data.delete("image");
        data.set("date", new Date(data.get("date")).toISOString());
        const options = { headers: { "Content-Type": "multipart/form-data" } };
        if (t._id) await API.put(url + "/" + t._id, data, options);
        else await API.post(url, data, options);
      }
      notify(
        remove
          ? "Tournament deleted"
          : t._id
            ? "Changes saved"
            : "Tournament published",
      );
      saved();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to save changes. Try again.",
      );
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit}>
        <div className="row">
          <h2 id="modal-title">{mode} tournament</h2>
          <button
            type="button"
            className="push"
            aria-label="Close"
            disabled={busy}
            onClick={close}
          >
            <X />
          </button>
        </div>
        {remove ? (
          <p>
            Delete “{t.title}” and all its registrations? This cannot be undone.
          </p>
        ) : (
          <>
            <label>
              Tournament name
              <input
                required
                name="title"
                pattern=".*\S.*"
                defaultValue={t.title}
              />
            </label>
            <div className="pair">
              <label>
                Sport
                <input
                  name="sport"
                  list="choices"
                  defaultValue={t.sport || "Cricket"}
                  required
                  pattern=".*\S.*"
                />
              </label>
              <datalist id="choices">
                {sports.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </datalist>
              <label>
                State
                <select
                  name="location"
                  defaultValue={t.location || ""}
                  required
                >
                  <option value="">Select state</option>
                  {states.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Local date and time
              <input
                required
                type="datetime-local"
                name="date"
                defaultValue={localDate(t.date)}
              />
            </label>
            <label>
              Description
              <textarea
                required={!!t._id}
                rows="3"
                name="description"
                defaultValue={t.description}
              />
            </label>
            <label>
              {t.imageUrl ? "Replace image" : "Event image"} (optional)
              <input name="image" type="file" accept="image/*" />
            </label>
          </>
        )}
        {error && <div role="alert">{error}</div>}
        <div className="row">
          <button
            type="button"
            disabled={busy}
            className="outline push"
            onClick={close}
          >
            Cancel
          </button>
          <button className={remove ? "btn danger" : "btn"} disabled={busy}>
            {busy
              ? "Working…"
              : remove
                ? "Delete"
                : t._id
                  ? "Save changes"
                  : "Publish tournament"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
